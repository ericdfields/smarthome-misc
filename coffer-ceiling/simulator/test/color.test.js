// Checks Cove's OKLCH colours: the shared helper is right, every UI colour is written in OKLCH,
// base colours fit sRGB (so every screen shows them as designed), and the wide-gamut versions
// fit Display P3 and are what OK.widen() gives. No browser needed.
const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const dir = path.join(__dirname, '..');
const cove = fs.readFileSync(path.join(dir, 'Cove.html'), 'utf8');
const ex = fs.readFileSync(path.join(dir, 'examples.html'), 'utf8');
let passed = 0;
const ok = (name, fn) => { fn(); passed++; console.log('ok  ' + name); };
const block = s => s.slice(s.indexOf('/* color:start'), s.indexOf('/* color:end */'));
const OK = new Function(block(cove) + ';return OK')();
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, m + ': ' + a + ' vs ' + b);
const hex = c => OK.rgb(c).map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');

ok('Cove.html and examples.html share the same colour helper', () => {
  assert.ok(block(cove).length > 500);
  assert.equal(block(ex), block(cove));
});

ok('the helper matches reference OKLCH values and round-trips 8-bit colours', () => {
  const red = OK.fromHex('ff0000');
  near(red.L, .62796, 1e-4, 'red L'); near(red.C, .25768, 1e-4, 'red C'); near(red.h, 29.234, .01, 'red h');
  const white = OK.fromHex('ffffff');
  near(white.L, 1, 1e-4, 'white L'); near(white.C, 0, 1e-4, 'white C');
  assert.equal(OK.format(OK.fromHex('ffffff')), 'oklch(100% 0 0)');
  // P3 reaches well past sRGB in the greens.
  assert.ok(OK.maxChroma(.7, 150, 'display-p3') > OK.maxChroma(.7, 150, 'srgb') + .05, 'P3 reaches further out than sRGB in the greens');
  let worst = 0, seed = 7;
  for (let i = 0; i < 3000; i++) {
    seed = (seed * 16807) % 2147483647;
    const h = (seed % 0x1000000).toString(16).padStart(6, '0');
    const back = hex(OK.format(OK.fromHex(h)));
    for (let k = 0; k < 6; k += 2) worst = Math.max(worst, Math.abs(parseInt(h.slice(k, k + 2), 16) - parseInt(back.slice(k, k + 2), 16)));
  }
  assert.ok(worst <= 1, 'round trip off by ' + worst + '/255');
});

const styles = s => [...s.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const declarations = s => [...styles(s).matchAll(/\{([^{}]*)\}/g)].map(m => m[1]).join('\n');
ok('every CSS colour is written in OKLCH, with no hex, rgb() or hsl() left', () => {
  for (const [name, s] of [['Cove.html', cove], ['examples.html', ex]]) {
    const left = declarations(s).match(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/g);
    assert.equal(left, null, name + ' still has ' + left);
    assert.ok((declarations(s).match(/oklch\(/g) || []).length > 20, name);
  }
});

const wideBlock = s => { const i = s.indexOf('@media (color-gamut:p3){:root{'); return s.slice(i, s.indexOf('}}', i)); };
const tokens = text => Object.fromEntries([...text.matchAll(/(--[a-z0-9-]+):(oklch\([^)]*\))/g)].map(m => [m[1], m[2]]));
ok('base colours fit sRGB, so they look the same on every screen', () => {
  for (const s of [cove, ex]) {
    const css = styles(s).replace(wideBlock(s), '');
    for (const m of css.matchAll(/oklch\([^)]*\)/g)) assert.ok(OK.inGamut(OK.parse(m[0]), 'srgb', 2e-3), m[0]);
  }
});

ok('wide-gamut tokens are OK.widen() of the base tokens, fit P3 and are more saturated', () => {
  for (const s of [cove, ex]) {
    const root = s.slice(s.indexOf('Cove glass'), s.indexOf('@media (color-gamut:p3)'));
    const base = tokens(root), wide = tokens(wideBlock(s));
    assert.deepEqual(Object.keys(wide).sort(), ['--accent', '--accent-soft', '--focus', '--glow', '--halo', '--warm']);
    for (const [k, v] of Object.entries(wide)) {
      assert.equal(v, OK.css(base[k], true), k);
      const c = OK.parse(v);
      assert.ok(OK.inGamut(c, 'display-p3', 2e-3), k + ' fits P3');
      assert.ok(c.C > OK.parse(base[k]).C, k + ' is more saturated than the base token');
    }
  }
  assert.equal(wideBlock(ex), wideBlock(cove));
});

ok('scene palettes are OKLCH, keep their sRGB look and widen inside P3', () => {
  const spectra = new Function(cove.slice(cove.indexOf('const spectra='), cove.indexOf('/* color:start')) + ';return spectra')();
  // The sRGB values these palettes had before they moved to OKLCH.
  const before = [['ffe09a','a1defe'],['ff7944','ffda83'],['f53318','ffad32'],['15859e','83faff'],['995bff','45ffbf'],['5342e2','ba8bfa'],['ba94ff','66f6ed']];
  assert.equal(spectra.length, 37, 'Cove\'s seven scenes and the 30 scene ideas');
  spectra.forEach((pair, i) => pair.forEach((c, j) => {
    const now = hex(c), was = before[i]?.[j];
    if (was) for (let k = 0; k < 6; k += 2) assert.ok(Math.abs(parseInt(now.slice(k, k + 2), 16) - parseInt(was.slice(k, k + 2), 16)) <= 1, c + ' was #' + was);
    const base = OK.parse(c), wide = OK.widen(base);
    assert.ok(OK.inGamut(base, 'srgb', 2e-3) && OK.inGamut(wide, 'display-p3', 2e-3), c);
    assert.ok(wide.C >= base.C && wide.L === base.L && wide.h === base.h, c);
  }));
  // Every stop gains real colour on a P3 screen, not a rounding error.
  const gain = c => OK.widen(OK.parse(c)).C / OK.parse(c).C;
  // The seven scene palettes each gain real colour. (Some idea blues sit near the P3 edge already.)
  for (const c of spectra.slice(0, 7).flat()) assert.ok(gain(c) > 1.05, c + ' gains ' + gain(c));
});

ok('the shader and tile canvases switch to Display P3 only on a wide-gamut screen', () => {
  assert.match(cove, /if\(wide\)gl\.drawingBufferColorSpace='display-p3'/);
  assert.match(cove, /const wide=wideScreen&&'drawingBufferColorSpace' in gl/);
  assert.match(cove, /getContext\('2d',\{colorSpace:space\}\)/);
  assert.match(cove, /gl\.uniform3fv\(u\.a,toScreen\(s\.palette\[0\]\)\)/);
});

console.log(passed + ' checks passed');
