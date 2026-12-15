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

ok('the twelve built-in scene ideas each draw their own shape, as on the examples page', () => {
  const { r, draws } = make();
  let now = 0;
  for (const art of [7, 8, 9, 16, 17, 18, 23, 24, 25, 30, 31, 32]) {
    r.tile({ getContext: () => ({ drawImage() {} }) }, art);
    assert.ok(!draws().at(-1).wave, 'tile ' + art + ' uses the old wave');
    assert.equal(draws().at(-1).motif, page.motifFor(art), 'tile ' + art);
    r.render(now += 50, .05, { art, value: 70 }, .8, null);
    assert.equal(draws().at(-1).motif, page.motifFor(art), 'field ' + art);
    assert.ok(Math.abs(draws().at(-1).amt - page.amtFor(art, .7)) < 1e-9, 'field ' + art);
  }
});

// The LED readout that ties the glass field to the simulated lights.
const ledSrc = cove.slice(cove.indexOf('const ledDrive ='), cove.indexOf('/* ---------- Loop'));
const leds = () => new Function(ledSrc + ';return readLeds')();
const strip = (n, fn) => { const d = new Float32Array(n * 3); for (let i = 0; i < n; i++) d.set(fn(i), i * 3); return d; };

ok('the LED readout tells a steady scene from a busy one, and sees dimming and colour', () => {
  const read = leds();
  // Steady: the same warm pixels every frame.
  let st = { prev: null, activity: 0, peak: 0, level: 1, lo: null, hi: null };
  for (let f = 0; f < 60; f++) read([strip(170, () => [.5, .25, 0])], 1 / 30, st);
  assert.ok(st.activity < .01, 'steady activity ' + st.activity);
  assert.ok(st.level > .99, 'steady level ' + st.level);
  assert.deepEqual(st.lo.map(v => +v.toFixed(3)), [1, .5, 0]);
  // Busy: a chase moves one lit pixel in three along the strip each frame.
  const busy = { prev: null, activity: 0, peak: 0, level: 1, lo: null, hi: null };
  for (let f = 0; f < 60; f++) read([strip(170, i => (i + f) % 3 ? [0, 0, 0] : [1, 0, 1])], 1 / 30, busy);
  assert.ok(busy.activity > 20, 'chase activity ' + busy.activity);
  assert.deepEqual(busy.hi.map(v => +v.toFixed(3)), [1, 0, 1], 'brightest colour');
  // Dimming: the whole strip falls to a fifth of its brightness and stays there a moment.
  const dim = { prev: null, activity: 0, peak: 0, level: 1, lo: null, hi: null };
  for (let f = 0; f < 30; f++) read([strip(170, () => [1, .8, .6])], 1 / 30, dim);
  for (let f = 0; f < 30; f++) read([strip(170, () => [.2, .16, .12])], 1 / 30, dim);
  assert.ok(dim.level < .4, 'dimmed level ' + dim.level);
  // All dark: no colours to take, nothing breaks.
  const off = { prev: null, activity: 0, peak: 0, level: 1, lo: null, hi: null };
  read([strip(170, () => [0, 0, 0])], 1 / 30, off);
  assert.equal(off.lo, null); assert.ok(Number.isFinite(off.activity) && Number.isFinite(off.level));
});

ok('with the LED readout, the field moves, dims and colours like the real lights', () => {
  const m = mockGl();
  const got = { time: [], gain: [], a: [] };
  const gl = new Proxy({}, { get: (_, k) =>
    k === 'uniform1f' ? (u, v) => { if (u && got[u.k]) got[u.k].push(v); m.gl.uniform1f(u, v); } :
    k === 'uniform3fv' ? (u, v) => { if (u && got[u.k]) got[u.k].push([...v]); } : m.gl[k] });
  const make2 = () => build.createPhosphor({ clientWidth: 390, clientHeight: 200, width: 300, height: 150, addEventListener() {}, getContext: () => gl });
  const run = (drive, look = { art: 2, value: 50 }) => {
    const r = make2(); for (const k in got) got[k] = [];
    let now = 0; for (let i = 0; i < 31; i++) r.render(now += 34, .034, look, .8, null, drive);
    return { t: got.time.at(-1) - got.time[0], gain: got.gain.at(-1), a: got.a.at(-1) };
  };
  const steady = run({ activity: 0, level: 1, lo: [1, .5, 0], hi: [1, .8, .5] });
  const busy = run({ activity: 8, level: 1, lo: [1, .5, 0], hi: [1, .8, .5] });
  const own = run(undefined);
  assert.ok(steady.t < .06, 'a steady scene barely moves: ' + steady.t);
  assert.ok(busy.t > 10 * steady.t, 'a busy scene moves faster: ' + busy.t + ' vs ' + steady.t);
  assert.ok(own.t > steady.t && own.t < busy.t, 'without a readout the field keeps its own pace');
  const dim = run({ activity: 1, level: .2, lo: [1, .5, 0], hi: [1, .8, .5] });
  assert.ok(dim.gain < .6 * busy.gain, 'dimmed LEDs dim the field');
  const blue = run({ activity: 1, level: 1, lo: [0, 0, 1], hi: [0, 0, 1] });
  assert.ok(blue.a[2] > own.a[2] + .2, 'the field takes colour from the LEDs');
  const sky = { art: 6, value: 80 };
  assert.deepEqual(run({ activity: 1, level: 1, lo: [0, 0, 1], hi: [0, 0, 1] }, sky).a, run(undefined, sky).a, 'Outside keeps the sky colours');
});

ok('the room switcher is a glass radio group, not a select, and works from the keyboard', () => {
  const markup = cove.slice(cove.indexOf('<div id="pickRoom"'), cove.indexOf('</div>', cove.indexOf('<div id="pickRoom"')));
  assert.ok(!/<select id="pickRoom"/.test(cove));
  assert.match(markup, /role="radiogroup" aria-label="Room"/);
  assert.equal((markup.match(/role="radio"/g) || []).length, 2);
  assert.match(markup, /data-key="single" aria-label="Single coffer"/);
  assert.match(markup, /data-key="grid" aria-label="2 × 2 coffers"/);
  assert.ok(!/data-room=/.test(markup), 'Studio\'s room buttons listen on data-room, so the switcher must not use it');
  const js = cove.slice(cove.indexOf('// Room switcher: a radio group'), cove.indexOf("$('#motion').onclick"));
  const btn = key => ({ dataset: { key }, attrs: {}, tabIndex: 0, setAttribute(k, v) { this.attrs[k] = v; }, focus() { focused = key; }, closest() { return this; } });
  let focused = null; const buttons = [btn('single'), btn('grid')];
  const group = { dataset: {}, querySelectorAll: () => buttons };
  const S = { room: { key: 'single' } }, calls = [];
  const $ = q => q === '#pickRoom' ? group : buttons.find(b => b.attrs['aria-checked'] === 'true');
  const api = new Function('$', 'S', 'ROOMS', 'setRoom', 'loadLook', 'keep', 'chosen', js + ';return {showRoom}')($, S, { single: {}, grid: {} },
    k => { S.room = { key: k }; calls.push('room ' + k); }, () => { calls.push('load'); api.showRoom(); }, () => calls.push('keep'), 0);
  api.showRoom();
  assert.deepEqual(buttons.map(b => [b.attrs['aria-checked'], b.tabIndex]), [['true', 0], ['false', -1]]);
  const key = k => { let prevented = false; group.onkeydown({ key: k, preventDefault() { prevented = true; } }); return prevented; };
  assert.ok(key('ArrowRight')); assert.equal(S.room.key, 'grid'); assert.equal(focused, 'grid'); assert.equal(group.dataset.on, 'grid');
  assert.deepEqual(calls, ['room grid', 'load', 'keep']);
  key('ArrowRight'); assert.equal(S.room.key, 'single', 'wraps around');
  key('End'); assert.equal(S.room.key, 'grid'); key('Home'); assert.equal(S.room.key, 'single');
  assert.ok(!key('a'), 'other keys pass through');
  calls.length = 0; group.onclick({ target: buttons[0] }); assert.deepEqual(calls, [], 'choosing the current room does nothing');
  group.onclick({ target: buttons[1] }); assert.equal(S.room.key, 'grid');
  assert.match(cove, /#pickRoom button\{[^}]*min-height:38px/); // 38 px plus the 3 px rim each side: a 44 px target
});

ok('on a phone only the scene list scrolls; the stage and sliders stay put', () => {
  const m = cove.match(/@media\(max-width:899px\) and \(min-height:560px\)\{([\s\S]*?)\n\}/);
  assert.ok(m, 'phone rule present, and only for screens tall enough to hold the fixed part');
  const rule = sel => (m[1].match(new RegExp(sel.replace(/[.#]/g, '\\$&') + '\\{([^}]*)\\}')) || [])[1] || '';
  assert.match(rule('body.daily'), /height:100dvh/); assert.match(rule("body.daily"), /overflow-y:auto/);
  assert.match(rule('body.daily .app'), /min-height:0/);
  assert.match(rule('body.daily #every'), /min-height:0/);
  assert.match(rule('body.daily #deck'), /overflow-y:auto/); assert.match(cove, /body.daily #deck\{min-height:132px\}/); assert.match(rule('body.daily #deck'), /overscroll-behavior:contain/);
  assert.match(rule('body.daily .panel>\\*'), /flex:none/);
});

console.log(passed + ' checks passed');
