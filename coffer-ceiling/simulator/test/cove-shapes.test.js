// Checks the light shapes in Cove.html: the shapes block matches examples.html word for word,
// each scene draws its own shape, Outside follows the sky as on the examples page, and a shape
// the GPU rejects or draws wrong falls back to the old wave for that scene only.
const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const dir = path.join(__dirname, '..');
const cove = fs.readFileSync(path.join(dir, 'Cove.html'), 'utf8');
const ex = fs.readFileSync(path.join(dir, 'examples.html'), 'utf8');
let passed = 0;
const ok = (name, fn) => { fn(); passed++; console.log('ok  ' + name); };
const block = s => s.slice(s.indexOf('/* shapes:start'), s.indexOf('/* shapes:end */'));
const pure = ex.slice(ex.indexOf('/* pure:start'), ex.indexOf('/* pure:end */'));
const page = new Function(pure + ';return {MOTIFS,SCENES,motifFor,amtFor}')();
const src = cove.slice(cove.indexOf('const spectra='), cove.indexOf('const fieldCanvas='));
const build = new Function('devicePixelRatio', 'ResizeObserver', src + ';return {createPhosphor,MOTIFS}')(2, class { observe() {} });
const { MOTIFS } = build;

// A mock WebGL API that remembers which program draws, and can reject or misdraw chosen shapes.
function mockGl({ reject = [], misdraw = [] } = {}) {
  const draws = [];
  let current = null, size = [0, 0];
  const gl = new Proxy({
    createProgram: () => ({ src: '' }),
    createShader: () => ({}),
    shaderSource: (sh, s) => { sh.src = s; },
    attachShader: (pr, sh) => { pr.src += sh.src; },
    getShaderParameter: sh => !reject.some(fn => sh.src.includes('return ' + fn + '(')),
    getProgramParameter: () => true,
    getUniformLocation: (pr, k) => (k === 'motif' || k === 'amt') && !pr.src.includes('uniform float time,gain,phase,bend,pitch,motif,amt;') ? null : { k, pr },
    useProgram: pr => { current = pr; },
    uniform2f: (_, w, h) => { size = [w, h]; },
    uniform1f: (u, v) => { if (u) current[u.k] = v; },
    readPixels: (x, y, w, h, f, t, px) => px.fill(misdraw.some(fn => current.src.includes('return ' + fn + '(')) ? 255 : 0),
    drawArrays: () => draws.push({ size: [...size], wave: !current.src.includes('motifLight'), motif: current.motif, amt: current.amt })
  }, { get: (o, k) => o[k] || (() => {}) });
  return { gl, draws: () => draws.filter(d => d.size[0] !== 96) };
}
const make = opts => {
  const m = mockGl(opts);
  const r = build.createPhosphor({ clientWidth: 390, clientHeight: 200, width: 300, height: 150, addEventListener() {}, getContext: () => m.gl });
  return { r, draws: m.draws };
};

ok('Cove.html and examples.html share the same light shapes, word for word', () => {
  assert.ok(block(cove).length > 5000);
  assert.equal(block(cove), block(ex));
});

ok('each of Cove\'s seven scenes draws its own shape, in tiles and on the field', () => {
  const { r, draws } = make();
  let now = 0;
  const seen = [];
  for (let art = 0; art < 7; art++) {
    r.tile({ getContext: () => ({ drawImage() {} }) }, art);
    const tile = draws().at(-1);
    assert.ok(!tile.wave, 'tile ' + art + ' uses the old wave');
    assert.equal(tile.motif, page.motifFor(art), 'tile ' + art);
    r.render(now += 50, .05, { art, value: 40 }, .8, { alt: 30, cloud: .2, storm: false });
    const field = draws().at(-1);
    assert.equal(field.motif, page.motifFor(art, { alt: 30, cloud: .2, storm: false }));
    assert.ok(Math.abs(field.amt - page.amtFor(art, .4, { alt: 30, cloud: .2, storm: false })) < 1e-9);
    seen.push(MOTIFS[field.motif]);
  }
  assert.equal(new Set(seen).size, 7, seen.join(', '));
});

ok('Outside follows the sky: sun, stars at night, drifting clouds and rain in a storm', () => {
  const { r, draws } = make();
  let now = 0;
  const skies = [[{ alt: 40, cloud: .1 }, 'sky'], [{ alt: -20, cloud: .1 }, 'sparkle'], [{ alt: 20, cloud: .8 }, 'clouds'], [{ alt: 20, cloud: .5, storm: true }, 'rain']];
  for (const [sky, name] of skies) {
    r.render(now += 50, .05, { art: 6, value: 88 }, .8, sky);
    assert.equal(MOTIFS[draws().at(-1).motif], name, JSON.stringify(sky));
    assert.equal(draws().at(-1).motif, page.motifFor(6, sky));
  }
});

ok('a shape the GPU rejects or draws wrong falls back to the old wave for that scene only', () => {
  const { r, draws } = make({ reject: ['lFlame'], misdraw: ['lCaustic'] });
  const warn = console.warn; console.warn = () => {};
  let now = 0;
  const wave = {};
  for (let art = 0; art < 6; art++) {
    r.render(now += 50, .05, { art, value: 50 }, .8, null);
    wave[page.SCENES.find(s => s.art === art).name] = draws().at(-1).wave;
  }
  console.warn = warn;
  assert.deepEqual(wave, { Daylight: false, Afternoon: false, Hearth: true, 'Low tide': true, Aurora: false, 'After hours': false });
});

ok('the probe runs once per shape, not every frame', () => {
  const m = mockGl();
  let probes = 0;
  const gl = new Proxy({}, { get: (_, k) => k === 'readPixels' ? (...a) => { probes++; return m.gl.readPixels(...a); } : m.gl[k] });
  const r = build.createPhosphor({ clientWidth: 390, clientHeight: 200, width: 300, height: 150, addEventListener() {}, getContext: () => gl });
  let now = 0;
  for (let i = 0; i < 20; i++) r.render(now += 50, .05, { art: 2, value: 50 }, .8, null);
  assert.equal(probes, 1);
});

ok('moving the scene slider eases the shape and bend in, with no jump; a paused preview updates at once', () => {
  const m = mockGl();
  const bends = [];
  const gl = new Proxy({}, { get: (_, k) => k === 'uniform1f' ? (u, v) => { if (u && u.k === 'bend') bends.push(v); m.gl.uniform1f(u, v); } : m.gl[k] });
  const r = build.createPhosphor({ clientWidth: 390, clientHeight: 200, width: 300, height: 150, addEventListener() {}, getContext: () => gl });
  let now = 0;
  for (let i = 0; i < 10; i++) r.render(now += 34, .034, { art: 2, value: 0 }, .8, null);
  const before = m.draws().at(-1).amt;
  assert.equal(before, 0);
  // The slider jumps from 0 to 100 in one input event.
  r.render(now += 34, .034, { art: 2, value: 100 }, .8, null);
  const step = m.draws().at(-1).amt;
  assert.ok(step > 0 && step < .15, 'first frame moved the shape by ' + step);
  let biggest = 0, prev = step;
  for (let i = 0; i < 60; i++) {
    r.render(now += 34, .034, { art: 2, value: 100 }, .8, null);
    const a = m.draws().at(-1).amt;
    biggest = Math.max(biggest, a - prev); prev = a;
  }
  assert.ok(biggest < .15, 'largest step per frame ' + biggest);
  assert.equal(prev, 1, 'settles on the slider value');
  const b = bends.slice(-62);
  for (let i = 1; i < b.length; i++) assert.ok(Math.abs(b[i] - b[i - 1]) < .07, 'bend jumped ' + (b[i] - b[i - 1]));
  // Paused: a new slider value shows at once.
  r.render(now += 34, 0, { art: 2, value: 20 }, .8, null);
  assert.ok(Math.abs(m.draws().at(-1).amt - .2) < 1e-9);
});

console.log(passed + ' checks passed');
