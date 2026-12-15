// Checks examples.html against Cove.html so the examples keep showing the real design system.
// Run: node test/examples.test.js (or test/run.sh). No browser needed; GLSL is not compiled here.
const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');

const dir = path.join(__dirname, '..');
const ex = fs.readFileSync(path.join(dir, 'examples.html'), 'utf8');
const cove = fs.readFileSync(path.join(dir, 'Cove.html'), 'utf8');
let passed = 0;
const ok = (name, fn) => { fn(); passed++; console.log('ok  ' + name); };

// The pure block has no DOM, so it runs in Node.
const pure = ex.slice(ex.indexOf('/* pure:start'), ex.indexOf('/* pure:end */'));
const api = new Function(pure + ';return {spectra,FRAG,SCENES,IDEAS,COLORS,lookUniforms,gainFor,kelvinAt,shade,contrast,labelContrast,scrimAlpha}')();

ok('whole page script parses', () => {
  const script = ex.split('<script>')[1].split('</script>')[0];
  new Function(script);
});

ok('glass tokens match Cove.html', () => {
  const block = s => { const i = s.indexOf('Cove glass'); const j = s.indexOf(':root {', i); return s.slice(j, s.indexOf('}', j) + 1); };
  assert.equal(block(ex), block(cove));
});

ok('old wave shader matches the fallback in Cove.html', () => {
  const start = cove.indexOf('const wave=build(`') + 'const wave=build(`'.length;
  const coveFrag = cove.slice(start, cove.indexOf('`);', start));
  assert.equal(api.FRAG, coveFrag);
});

ok('palettes match Cove.html, scenes and ideas alike', () => {
  const coveSpectra = new Function(cove.slice(cove.indexOf('const spectra='), cove.indexOf('function createPhosphor')) + ';return spectra')();
  assert.deepEqual(api.spectra.concat(api.IDEAS.map(i => i.stops)), coveSpectra);
});

ok('Cove builds in the first three ideas of each group, with the same names, sliders and art IDs', () => {
  const ideaLooks = new Function(cove.slice(cove.indexOf('const IDEA_GROUPS='), cove.indexOf('const limits=')) + ';return ideaLooks')();
  const picked = ['Everyday', 'Company', 'Party', 'Other'].flatMap(g => api.IDEAS.filter(i => i.group === g).slice(0, 3));
  assert.deepEqual(ideaLooks.map(l => l.name), picked.map(i => i.name));
  ideaLooks.forEach((l, n) => {
    const i = picked[n];
    assert.deepEqual([l.art, l.group, l.label, l.lo, l.hi], [i.art, i.group, i.label, i.lo, i.hi], l.name);
    assert.ok(cove.includes(`${l.segs[0].fx}: `) || cove.includes(`${l.segs[0].fx}:`), l.name + ' effect exists');
    const pal = l.segs[0].pal;
    if (pal) assert.ok(new RegExp(`\\b${pal}:\\s*\\{ name:`).test(cove), l.name + ' palette ' + pal + ' exists');
    assert.match(l.tint, /^oklch\([\d.]+% [\d.]+ [\d.]+\)$/);
  });
});

ok('scene names, sliders and ends match Cove.html', () => {
  for (const s of api.SCENES) {
    if (s.art === 6) { assert.match(cove, /outsideLook=\{name:'Outside',label:'Sky match',lo:'Warm white',hi:'True to sky'.*art:6/); continue; }
    assert.ok(cove.includes(`['${s.name}','`) && cove.includes(`','${s.label}','${s.lo}','${s.hi}',`), s.name);
  }
  assert.equal(api.SCENES.length, 7);
  assert.deepEqual(api.SCENES.map(s => s.art).sort(), [0, 1, 2, 3, 4, 5, 6]);
});

ok('30 scene ideas with unique names, stable new art IDs and real Studio effects', () => {
  // Every effect Studio lists, from Cove's FX_MAIN, FX_AUDIO, FX_2D, FX_WATER and FX_FLUID arrays.
  const fxKeys = new Set([...cove.matchAll(/const FX_[A-Z0-9]+ = \[([^\]]*)\]/g)].flatMap(m => m[1].match(/[a-z0-9]+/g)));
  assert.ok(fxKeys.size > 30);
  assert.equal(api.IDEAS.length, 30);
  assert.equal(new Set(api.IDEAS.map(i => i.name)).size, 30);
  api.IDEAS.forEach((idea, i) => {
    assert.equal(idea.art, 7 + i, 'art IDs continue after Cove\'s seven');
    assert.ok(['Everyday', 'Company', 'Party', 'Other'].includes(idea.group), idea.name);
    assert.ok(fxKeys.has(idea.fx), idea.name + ' uses unknown effect ' + idea.fx);
    assert.ok(idea.stops.every(c => /^oklch\([\d.]+% [\d.]+ [\d.]+\)$/.test(c)), idea.name);
    assert.ok(idea.label && idea.lo && idea.hi && idea.lo !== idea.hi, idea.name);
  });
  assert.equal(api.COLORS.length, 37);
});

ok('palette, bend and gain match what Cove renders', () => {
  // Run Cove's own createPhosphor with a mock WebGL API and read the uniforms it sets.
  const src = cove.slice(cove.indexOf('const spectra='), cove.indexOf('const fieldCanvas='));
  const build = new Function('devicePixelRatio', 'ResizeObserver', src + ';return createPhosphor')(2, class { observe() {} });
  const coveUniforms = (art, value, level, sky) => {
    const got = {};
    const gl = new Proxy({
      getShaderParameter: () => true, getProgramParameter: () => true, getUniformLocation: (_, k) => k,
      uniform1f: (k, v) => { got[k] = v; }, uniform3fv: (k, v) => { got[k] = [...v]; }
    }, { get: (o, k) => o[k] || (() => {}) });
    const r = build({ clientWidth: 390, clientHeight: 200, addEventListener() {}, getContext: () => gl });
    r.render(1000, 0, { art, value }, level, sky);
    return got;
  };
  const close = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-9, a + ' vs ' + b));
  const skies = [null, { alt: -26, cloud: 0, storm: false }, { alt: 1, cloud: .5, storm: false }, { alt: 35, cloud: 1, storm: true }];
  let n = 0;
  for (let art = 0; art < 7; art++) for (const value of [0, 25, 50, 88, 100]) for (const sky of skies) for (const level of [.1, .66, 1]) {
    const c = coveUniforms(art, value, level, sky);
    const mine = api.lookUniforms(art, value / 100, sky);
    close(c.a, mine.palette[0]); close(c.b, mine.palette[1]);
    assert.ok(Math.abs(c.bend - mine.bend) < 1e-9);
    assert.ok(Math.abs(c.gain - api.gainFor(level)) < 1e-9);
    n++;
  }
  console.log('    compared ' + n + ' scene, slider, sky and brightness combinations');
});

ok('Daylight readout runs 2700 K to 6500 K in 100 K steps', () => {
  assert.equal(api.kelvinAt(0, [2700, 6500]), 2700);
  assert.equal(api.kelvinAt(.5, [2700, 6500]), 4600);
  assert.equal(api.kelvinAt(1, [2700, 6500]), 6500);
});

ok('CPU port of the shader stays in range and dark at the left edge', () => {
  const px = [0, 0, 0];
  for (let i = 0; i < 2000; i++) {
    const id = i % 37, w = 400, h = 152;
    api.shade(Math.random() * w, Math.random() * h, w, h, api.COLORS[id][0], api.COLORS[id][1], Math.random() * 20, 1.38, 1.4, 5, px);
    assert.ok(px.every(v => Number.isFinite(v) && v >= 0 && v <= 1));
  }
  api.shade(0, 76, 400, 152, [1, 1, 1], [1, 1, 1], .3, 1.38, 1, 5, px);
  assert.deepEqual(px.map(v => +v.toFixed(3)), [.024, .035, .047]);
  assert.ok(Math.abs(api.contrast([1, 1, 1], [0, 0, 0]) - 21) < 1e-9);
  assert.ok(Math.abs(api.scrimAlpha(0) - .929) < 1e-9 && api.scrimAlpha(1) === 0);
});

ok('tile labels stay readable', () => {
  // DESIGN.md targets 4.5:1 for normal text. p5 is the contrast that 95% of the label area meets,
  // before the text shadow, on the static tile. 3:1 is the floor for every scene.
  const rows = [...api.SCENES, ...api.IDEAS].map(s => ({ name: s.name, ...api.labelContrast(s.art) }));
  const low = rows.filter(r => r.p5 < 4.5).map(r => r.name + ' ' + r.p5.toFixed(1));
  rows.forEach(r => assert.ok(r.p5 >= 3, r.name + ' ' + r.p5));
  console.log('    below 4.5:1 on part of the label: ' + (low.join(', ') || 'none'));
});

ok('every absolutely placed canvas is stretched to its box, so it cannot grow from its own pixels', () => {
  const css = ex.slice(ex.indexOf('<style>'), ex.indexOf('</style>'));
  const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(m => ({ sel: m[1].trim(), body: m[2] }));
  const sized = sel => rules.some(r => r.sel.split(',').map(x => x.trim()).some(x => x === sel) && /(^|;)width:/.test(r.body) && /(^|;)height:/.test(r.body));
  const abs = rules.filter(r => /canvas$/.test(r.sel) && /position:absolute/.test(r.body));
  assert.ok(abs.length >= 3);
  for (const r of abs) {
    const first = r.sel.split(' ')[0];
    assert.ok(sized(r.sel) || sized(first + ' canvas'), r.sel + ' needs width and height');
  }
  assert.match(ex, /box=sw\.canvas\.parentElement/, 'paint measures the canvas box');
});

console.log(passed + ' checks passed');
