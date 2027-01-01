// The renderer: which wall each strip pixel shows, white handling, brightness, and every scene.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Renderer, scenes, findScene, layout, parseCounts } = require('../renderer');

const BENCH = [18, 17, 18, 17];
// A probe effect that paints each pixel with its own place on the ceiling: red = left to right, green = top to bottom.
function probe(opts) {
  const r = new Renderer({ counts: BENCH, brightness: 1, gamma: 1, ...opts });
  r.sim.FX.probe = { name: 'Probe', f2d: true, step() {}, at(s, u, v, sx, sy, o, k) { o[k] = u; o[k + 1] = v; o[k + 2] = 0; } };
  r.setScene({ name: 'Probe', preset: { mode: 'sync', bri: 255, seg: { fx: 'probe' } } });
  const px = r.frame(1 / 40);
  return Array.from({ length: px.length / 4 }, (_, i) => ({ u: px[i * 4] / 255, v: px[i * 4 + 1] / 255 }));
}
const wall = ({ u, v }) => (v < 0.02 ? 'AB' : u > 0.98 ? 'BC' : v > 0.98 ? 'CD' : u < 0.02 ? 'DA' : '??');
const runs = (p) => p.map(wall).reduce((a, w) => { const l = a[a.length - 1]; if (l && l[0] === w) l[1]++; else a.push([w, 1]); return a; }, []);

test('the bench strip goes clockwise from A, with its counts on the right walls', () => {
  const p = probe();
  assert.equal(p.length, 70);
  assert.deepEqual(runs(p), [['AB', 18], ['BC', 17], ['CD', 18], ['DA', 17]]);
  assert.ok(p[0].u < 0.05 && p[17].u > 0.95, 'top wall runs left to right');
  assert.ok(p[18].v < 0.06 && p[34].v > 0.94, 'right wall runs top to bottom');
  assert.ok(p[35].u > 0.95 && p[52].u < 0.05, 'bottom wall runs right to left');
  assert.ok(p[53].v > 0.94 && p[69].v < 0.06, 'left wall runs bottom to top');
});

test('a counterclockwise strip keeps its long sides on the long walls', () => {
  const p = probe({ ccw: true });
  assert.deepEqual(runs(p), [['AB', 18], ['DA', 17], ['CD', 18], ['BC', 17]]);
  assert.ok(p[0].u > 0.95 && p[17].u < 0.05, 'top wall runs right to left');
  assert.ok(p[18].v < 0.06 && p[34].v > 0.94, 'left wall runs top to bottom');
});

test('the strip can start at another corner', () => {
  const p = probe({ start: 'C' });
  assert.deepEqual(runs(p), [['CD', 18], ['DA', 17], ['AB', 18], ['BC', 17]]);
  assert.ok(p[0].u > 0.95, 'starts at C, bottom right');
});

test('the installed ring of 170 pixels works too', () => {
  const r = new Renderer({ counts: [44, 41, 44, 41] });
  assert.equal(r.frame(1 / 40).length, 170 * 4);
});

test('a one-dimensional effect runs around the ring in strip order', () => {
  // Comet has one head. Follow its brightest pixel: it should only move forward, or backward with a counterclockwise strip.
  for (const [ccw, sign] of [[false, 1], [true, -1]]) {
    const r = new Renderer({ counts: BENCH, brightness: 1, ccw });
    r.setScene(findScene('Comet loop'));
    let prev = -1, moved = 0;
    for (let f = 0; f < 200; f++) {
      const px = r.frame(1 / 40); let best = 0, at = 0;
      for (let i = 0; i < 70; i++) { const s = px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]; if (s > best) { best = s; at = i; } }
      if (prev >= 0 && f > 40) { let d = at - prev; if (d > 35) d -= 70; if (d < -35) d += 70; if (Math.abs(d) < 4) moved += d; }
      prev = at;
    }
    assert.ok(moved * sign > 15, `ccw ${ccw}: moved ${moved}`);
  }
});

test('white goes to the white channel, not into the colors', () => {
  const r = new Renderer({ counts: BENCH, brightness: 1, gamma: 2.2 });
  r.setScene(findScene('Warm cove'));
  const px = r.frame(1 / 40), want = Math.round(255 * Math.pow(210 / 255, 2.2) * (170 / 255));
  for (let i = 0; i < 70; i++) assert.deepEqual([...px.subarray(i * 4, i * 4 + 4)], [0, 0, 0, want]);
});

test('Breathing white drives the white channel even though its level comes from the effect', () => {
  const r = new Renderer({ counts: BENCH, brightness: 1 });
  r.setScene(findScene('Breathing white'));
  const px = r.frame(1 / 40);
  assert.equal(px[0] + px[1] + px[2], 0);
  assert.ok(px[3] > 50);
});

test('brightness scales the light in a straight line, after gamma', () => {
  const at = (brightness) => { const r = new Renderer({ counts: BENCH, brightness }); r.setScene(findScene('Warm cove')); return r.frame(1 / 40)[3]; };
  assert.ok(Math.abs(at(0.5) - at(1) / 2) <= 1);
  assert.ok(Math.abs(at(0.25) - at(1) / 4) <= 1);
  assert.equal(at(0), 0);
});

test('gamma darkens mid tones and leaves full and zero alone', () => {
  const mid = (gamma) => {
    const r = new Renderer({ counts: BENCH, brightness: 1, gamma });
    r.sim.FX.half = { name: 'Half', f2d: true, step() {}, at(s, u, v, sx, sy, o, k) { o[k] = 0.5; o[k + 1] = 1; o[k + 2] = 0; } };
    r.setScene({ name: 'Half', preset: { mode: 'sync', bri: 255, seg: { fx: 'half' } } });
    return [...r.frame(1 / 40).subarray(0, 3)];
  };
  assert.deepEqual(mid(1), [128, 255, 0]);
  assert.deepEqual(mid(2.2), [55, 255, 0]);
});

test('every field effect in the simulator is offered, and comes first', () => {
  const r = new Renderer({ counts: BENCH });
  const field = Object.keys(r.sim.FX).filter((k) => r.sim.FX[k].f2d);
  const list = scenes();
  assert.equal(field.length, 18);
  for (const fx of field) assert.ok(list.some((s) => s.field && s.preset.seg.fx === fx), fx);
  assert.ok(list.slice(0, 18).every((s) => s.field) && list.slice(18).every((s) => !s.field));
});

test('scenes are found by name or effect id, in any case, and a wrong name says so', () => {
  assert.equal(findScene('pool caustics').preset.seg.fx, 'caustics');
  assert.equal(findScene('ripples2d').name, 'Ripples');
  assert.throws(() => findScene('disco inferno'), /No scene called "disco inferno"/);
});

test('every scene runs for three seconds with sane values, and every field effect lights and moves', () => {
  const r = new Renderer({ counts: BENCH, brightness: 1, gamma: 1 }); // gamma 1 shows the effect's own values
  for (const s of scenes()) {
    r.setScene(s);
    let peak = 0, moved = 0, prev = null;
    for (let f = 0; f < 120; f++) {
      const px = r.frame(1 / 40);
      assert.ok(r.finite, s.name + ' gave a value that is not a number');
      for (let i = 0; i < px.length; i++) { peak = Math.max(peak, px[i]); if (prev) moved += Math.abs(px[i] - prev[i]); }
      prev = Uint8Array.from(px);
    }
    if (s.field) { assert.ok(peak > 10, `${s.name} peak ${peak}`); assert.ok(moved > 50, `${s.name} moved ${moved}`); }
  }
});

test('the test pattern marks the four sides and the last pixel, and its dot follows the strip', () => {
  const r = new Renderer({ counts: BENCH, brightness: 1 });
  r.setPattern();
  const px = Uint8Array.from(r.frame(0)), at = (i) => [...px.subarray(i * 4, i * 4 + 4)].map((v) => (v > 0 ? 1 : 0)).join('');
  assert.deepEqual([at(0), at(18), at(35), at(53), at(69)], ['1000', '0100', '0010', '1100', '1010']);
  const dot = () => { const p = r.frame(0.125); for (let i = 0; i < 70; i++) if (p[i * 4] && p[i * 4 + 1] && p[i * 4 + 2]) return i; return -1; };
  const seen = [dot(), dot(), dot(), dot()];
  assert.ok(seen.every((v, i) => !i || v > seen[i - 1]), String(seen));
});

test('counts must be four whole numbers that fit one packet', () => {
  assert.deepEqual(parseCounts('18,17,18,17'), BENCH);
  for (const bad of ['18,17,18', '18,17,18,0', '18,17,18,x', '100,100,100,100']) assert.throws(() => parseCounts(bad), /counts/, bad);
});

test('layout covers every pixel of every wall once', () => {
  for (const ccw of [false, true]) for (const start of 'ABCD') {
    const { map, sideCounts } = layout({ counts: BENCH, start, ccw });
    assert.equal(new Set(map.map(([s, q]) => s * 1000 + q)).size, 70);
    assert.equal(sideCounts.reduce((a, b) => a + b), 70);
  }
});
