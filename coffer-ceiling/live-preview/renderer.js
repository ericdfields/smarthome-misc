// Runs the Coffer Cove Simulator's own effects without a browser, and turns each frame into RGBW bytes
// in the order of the real strip. The effects are not copied: they are read from the simulator page.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const PAGE = path.join(__dirname, '..', 'simulator', 'coffer-cove-simulator.html');
const CORNERS = 'ABCD';
const MAX_PIXELS = 367; // the most WLED takes in one DRGBW packet

// A stand-in for the browser: accepts any property or call the page makes while it sets itself up.
function stub() {
  const own = {
    [Symbol.toPrimitive]: () => 0, matches: false, hidden: false, value: '0', width: 100, height: 100, devicePixelRatio: 1,
    getBoundingClientRect: () => ({ width: 400, height: 400, left: 0, top: 0 }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    querySelectorAll: () => [],
  };
  return new Proxy(function () {}, {
    get: (t, k) => (k in own ? own[k] : (own[k] = stub())),
    set: (t, k, v) => { own[k] = v; return true; },
    apply: () => stub(),
  });
}

function swap(js, from, to) {
  if (js.split(from).length !== 2) throw new Error(`The simulator page changed: expected one "${from}". Update live-preview/renderer.js.`);
  return js.replace(from, () => to);
}

function loadSimulator() {
  let js = fs.readFileSync(PAGE, 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
  js = swap(js, '// Start in the new room', 'globalThis.sim = { S, FX, PRESETS, ROOMS, compute, setup, setRoom, applyPreset, get disp() { return disp; } };\n// Start');
  // A side with its own pixel count uses it, in place of the count worked out from its length.
  js = swap(js, 'const resN = (o, res) => (', 'const resN = (o, res) => o.px || (');
  const none = () => {};
  const world = {
    document: stub(), window: stub(), performance, console,
    requestAnimationFrame: () => 1, cancelAnimationFrame: none,
    IntersectionObserver: class { observe() {} }, ResizeObserver: class { observe() {} },
  };
  vm.runInNewContext(js, world, { filename: PAGE });
  return world.sim;
}

// Scenes: every simulator preset, plus each effect that has none. The effects that fill the ceiling come first.
let cached;
function scenes() {
  if (cached) return cached;
  const { FX, PRESETS } = loadSimulator();
  const list = PRESETS.map((p) => ({ name: p.name, preset: p }));
  for (const fx of Object.keys(FX)) if (!PRESETS.some((p) => p.seg.fx === fx)) list.push({ name: FX[fx].name, preset: { name: FX[fx].name, mode: 'sync', bri: 200, seg: { fx } } });
  for (const s of list) s.field = !!FX[s.preset.seg.fx].f2d;
  return (cached = [...list.filter((s) => s.field), ...list.filter((s) => !s.field)]);
}
function findScene(name) {
  const want = name.trim().toLowerCase(), list = scenes();
  const hit = list.find((s) => s.name.toLowerCase() === want) || list.find((s) => s.preset.seg.fx === want);
  if (!hit) throw new Error(`No scene called "${name}". Use --list to see them all.`);
  return hit;
}

function parseCounts(text) {
  const n = String(text).split(',').map(Number);
  if (n.length !== 4 || !n.every((v) => Number.isInteger(v) && v > 0) || n.reduce((a, b) => a + b) > MAX_PIXELS) {
    throw new Error(`--counts needs four whole numbers, like 18,17,18,17, that add up to ${MAX_PIXELS} or less.`);
  }
  return n;
}

// Where each strip pixel sits. counts are in strip order, starting at the data end.
// The simulator's walls are 0 = A to B (top), 1 = B to C (right), 2 = C to D (bottom), 3 = D to A (left), clockwise.
function layout({ counts, start, ccw }) {
  const first = CORNERS.indexOf(start || (ccw ? 'B' : 'A')), sideCounts = [0, 0, 0, 0], map = [];
  counts.forEach((n, k) => {
    const side = ccw ? (first + 7 - k) % 4 : (first + k) % 4;
    sideCounts[side] = n;
    for (let q = 0; q < n; q++) map.push([side, ccw ? n - 1 - q : q]);
  });
  return { sideCounts, map };
}

class Renderer {
  constructor({ counts, start, ccw = false, brightness = 0.25, gamma = 2.2 }) {
    Object.assign(this, { counts, brightness, gamma, finite: true, pattern: false, time: 0 });
    const { sideCounts, map } = layout({ counts, start, ccw });
    this.map = map;
    this.bytes = new Uint8Array(map.length * 4);
    const sim = (this.sim = loadSimulator());
    // The single-coffer room at its real size, so the strip shows the whole ceiling's pattern, scaled down.
    sim.ROOMS.strip = { ...sim.ROOMS.single, key: 'strip', outputs: sim.ROOMS.single.outputs.map((o, i) => ({ ...o, px: sideCounts[i], P: Math.max(o.P, sideCounts[i]) })) };
    sim.setRoom('strip');
    // The page adds white into the picture's red, green and blue. Keep it apart here: the strip has real white LEDs.
    this.white = {};
    for (const [id, fx] of Object.entries(sim.FX)) if (fx.wcct) { this.white[id] = fx.wcct; fx.wcct = () => [0, 2700]; }
    this.setScene(scenes()[0]);
  }

  setScene(scene) {
    this.pattern = false;
    this.scene = scene;
    this.sim.applyPreset(scene.preset);
    this.segWhite = this.sim.S.segs.map((s) => { const w = s.white; s.white = 0; return w; });
    this.level = scene.preset.bri / 255;
  }

  // Walls and direction: the first pixel of each side in red, green, blue and yellow, the last pixel in magenta, one dot walking.
  setPattern() { this.pattern = true; this.time = 0; }

  frame(dt) {
    this.time += dt;
    return this.pattern ? this.patternFrame() : this.sceneFrame(dt);
  }

  sceneFrame(dt) {
    const { S, disp, compute } = this.sim, out = this.bytes;
    S.level = S.briLv = 1; S.bri = 255; // brightness is applied below, after gamma, the way WLED does it
    S.time += dt;
    compute(dt);
    const k = 255 * this.level * this.brightness;
    const byte = (v) => { if (!Number.isFinite(v)) { this.finite = false; return 0; } return Math.round(Math.pow(Math.min(1, Math.max(0, v)), this.gamma) * k); };
    const white = (S.mode === 'each' ? S.segs : S.segs.slice(0, 1)).map((s, i) => { // only segments the page has just computed
      const own = this.white[s.fx];
      if (!own) return byte(this.segWhite[i] / 255);
      s.white = this.segWhite[i]; const w = own(s)[0]; s.white = 0;
      return byte(w / 255);
    });
    this.map.forEach(([side, q], i) => {
      const o = S.room.outputs[side], j = Math.ceil((q * o.P) / o.px) * 3, d = disp[side];
      for (let c = 0; c < 3; c++) out[i * 4 + c] = byte(d[j + c]);
      out[i * 4 + 3] = white[S.mode === 'each' ? side : 0];
    });
    return out;
  }

  patternFrame() {
    const out = this.bytes, n = this.map.length, v = Math.round(255 * this.brightness);
    const put = (i, r, g, b) => out.set([r * v, g * v, b * v, 0], i * 4);
    out.fill(0);
    put((1 + Math.floor(this.time * 8)) % n, 1, 1, 1);
    let at = 0;
    [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0]].forEach((c, k) => { put(at, ...c); at += this.counts[k]; });
    put(n - 1, 1, 0, 1);
    return out;
  }
}

module.exports = { Renderer, scenes, findScene, layout, parseCounts };
