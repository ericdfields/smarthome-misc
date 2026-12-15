// Checks the light shapes in examples.html and Cove.html: the GLSL stays in the scalar subset that
// test/motif-glsl.cjs can port, the JS port matches it, every scene has a shape, and the
// shapes really differ from one another. No browser here, so the GLSL is linted, not compiled.
const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const { glslToJs, motifSource } = require('./motif-glsl.cjs');

const ex = fs.readFileSync(path.join(__dirname, '..', 'examples.html'), 'utf8');
const pure = ex.slice(ex.indexOf('/* pure:start'), ex.indexOf('/* pure:end */'));
const api = new Function(pure + ';return {FRAG,FRAG_MOTIF,MOTIF_GLSL,MOTIFS,MOTIF_NAMES,MOTIF,motifBranches,fragForMotif,SCENES,IDEAS,COLORS,motifFor,amtFor,shade,shadeMotif,labelContrast,lookUniforms}')();
let passed = 0;
const ok = (name, fn) => { fn(); passed++; console.log('ok  ' + name); };

ok('JS port matches the GLSL (rebuild with node test/motif-glsl.cjs --write)', () => {
  const port = ex.match(/\/\* motif-js:start \*\/\n([\s\S]*?)\/\* motif-js:end \*\//)[1];
  assert.equal(port, glslToJs(motifSource(ex)));
  assert.equal(api.MOTIF_GLSL, motifSource(ex));
});

ok('each shape gets its own small program with only its own line', () => {
  const light = api.motifBranches('motifLight'), hue = api.motifBranches('motifHue');
  assert.equal(light.length, api.MOTIFS.length);
  assert.equal(hue.length, api.MOTIFS.length);
  api.MOTIFS.forEach((name, i) => {
    const f = api.fragForMotif(i);
    const body = n => f.slice(f.indexOf('float ' + n + '('), f.indexOf('\n}\n', f.indexOf('float ' + n + '(')));
    assert.equal(body('motifLight').split('return').length, 2, name);
    assert.equal(body('motifHue').split('return').length, 2, name);
    assert.ok(body('motifLight').includes(light[i]) && body('motifHue').includes(hue[i]), name);
    assert.ok(f.includes('void main()') && f.includes('uniform float time,gain,phase,bend,pitch,motif,amt;'));
  });
  assert.match(api.fragForMotif(api.MOTIFS.indexOf('flame')), /return lFlame\(X,y,t,k\);/);
});

const BUILTINS = new Set('sin cos tan exp abs floor fract mod sqrt pow min max mix clamp smoothstep step atan length'.split(' '));
ok('GLSL stays in the scalar subset WebGL 1 accepts', () => {
  const src = api.MOTIF_GLSL;
  assert.doesNotMatch(src, /\b(vec[234]|mat[234]|int\s+\w+\s*=(?!0;))/, 'scalar floats only, ints only as loop counters');
  // Every number is a float literal, apart from the loop bounds.
  const noLoops = src.replace(/for\(int i=0;i<\d+;i\+\+\)/g, '');
  const bare = noLoops.match(/(?<![\w.])\d+(?![\w.])/g);
  assert.equal(bare, null, 'integer literal in float context: ' + bare);
  // Braces and brackets balance.
  for (const [o, c] of [['{', '}'], ['(', ')']]) assert.equal(src.split(o).length, src.split(c).length, o + c);
  // Every call is a builtin or a function declared above it.
  const declared = new Set();
  for (const line of src.split('\n')) {
    const def = line.match(/^float (\w+)\(/);
    const body = def ? line.slice(line.indexOf(')')) : line;
    for (const m of body.matchAll(/\b([a-zA-Z_]\w*)\(/g)) {
      if (m[1] === 'for' || m[1] === 'if' || m[1] === 'float') continue;
      assert.ok(BUILTINS.has(m[1]) || declared.has(m[1]), m[1] + ' used before it is declared');
    }
    if (def) declared.add(def[1]);
  }
  // No GLSL ES 1.0 keywords or reserved words as names.
  const reserved = 'attribute const uniform varying break continue do for while if else in out inout float int void bool true false lowp mediump highp precision invariant discard return mat2 mat3 mat4 vec2 vec3 vec4 ivec2 ivec3 ivec4 bvec2 bvec3 bvec4 sampler2D samplerCube struct asm class union enum typedef template this packed goto switch default inline noinline volatile public static extern external interface flat long short double half fixed unsigned superp input output hvec2 hvec3 hvec4 dvec2 dvec3 dvec4 fvec2 fvec3 fvec4 sampler1D sampler3D sampler1DShadow sampler2DShadow sampler2DRect sampler3DRect sampler2DRectShadow sizeof cast namespace using'.split(' ');
  for (const m of src.matchAll(/\b(?:float|int) (\w+)/g)) assert.ok(!reserved.includes(m[1]) && !m[1].includes('__') && !m[1].startsWith('gl_'), 'reserved name ' + m[1]);
  for (const m of src.matchAll(/,(\w+)=/g)) assert.ok(!reserved.includes(m[1]), 'reserved name ' + m[1]);
  // smoothstep is undefined in GLSL when edge0 >= edge1.
  for (const m of src.matchAll(/smoothstep\((-?[\d.]+),(-?[\d.]+),/g)) assert.ok(+m[1] < +m[2], m[0]);
  // No uniform names reused as locals, and every uniform the main() reads is declared.
  assert.doesNotMatch(src, /float (a|b|size|time|gain|phase|bend|pitch|motif|amt)\b[=,;]/);
  const main = api.FRAG_MOTIF.slice(api.FRAG_MOTIF.lastIndexOf('void main'));
  for (const u of ['size', 'time', 'phase', 'gain', 'bend', 'pitch', 'motif', 'amt']) assert.match(api.FRAG_MOTIF, new RegExp('uniform [^;]*\\b' + u + '\\b'));
  assert.match(main, /motifLight\(motif,x,y,X,t,amt,asp\)/);
});

ok('light-shape shader keeps Cove\'s lattice, palette mix and edge', () => {
  for (const line of ['float dotMask=1.-smoothstep(.19,.43,length(fract(q)-.5));', 'float channel=mod(floor(q.x)+floor(q.y),3.);',
    'float edge=smoothstep(.0,.64,x)*smoothstep(0.,.13,1.-x);', 'vec3 glow=hue*.34+dotMask*rgb*(hue*1.55+.62);',
    'gl_FragColor=vec4(vec3(.024,.035,.047)+edge*light*gain*glow,1.);']) {
    assert.ok(api.FRAG.includes(line) && api.FRAG_MOTIF.includes(line), line);
  }
});

ok('every scene and idea has a light shape, and Outside follows the weather', () => {
  for (const s of [...api.SCENES, ...api.IDEAS]) {
    assert.ok(api.MOTIFS.includes(s.motif), s.name + ' has no shape');
    assert.ok(api.MOTIF_NAMES[s.motif], s.motif + ' has no display name');
  }
  const seven = api.SCENES.map(s => s.motif);
  assert.equal(new Set(seven).size, 7, 'the seven Everyday scenes each get their own shape: ' + seven);
  const at = (sky) => api.MOTIFS[api.motifFor(6, sky)];
  assert.equal(at({ alt: 30, cloud: .2 }), 'sky');
  assert.equal(at({ alt: 30, cloud: 1 }), 'clouds');
  assert.equal(at({ alt: 30, cloud: 1, storm: true }), 'rain');
  assert.equal(at({ alt: -26, cloud: 0 }), 'sparkle');
  for (let id = 0; id < api.COLORS.length; id++) for (const m of [0, .5, 1]) {
    const k = api.amtFor(id, m, { alt: 8, cloud: .3 });
    assert.ok(k >= 0 && k <= 1, 'amt for ' + id);
  }
  assert.equal(api.amtFor(api.IDEAS.find(i => i.name === 'Golden hour').art, .2), .8, 'Golden hour slider runs from high sun to setting');
});

ok('CPU port of every shape stays finite, in range and dark at the left edge', () => {
  const px = [0, 0, 0];
  for (let motif = 0; motif < api.MOTIFS.length; motif++) for (const t of [0, 1.7, 9.3]) for (const k of [0, .5, 1]) {
    for (let fy = 1; fy < 60; fy += 7) for (let fx = 1; fx < 160; fx += 9) {
      api.shadeMotif(motif, fx, fy, 160, 60, [1, .6, .2], [.2, .8, 1], t, 1.6, .8, k, 3, px);
      for (const v of px) assert.ok(Number.isFinite(v) && v >= 0 && v <= 1, api.MOTIFS[motif] + ' out of range');
    }
    api.shadeMotif(motif, .5, 30, 160, 60, [1, 1, 1], [1, 1, 1], t, 1.6, .8, k, 3, px);
    assert.ok(Math.max(...px) < .06, api.MOTIFS[motif] + ' lights the left edge');
  }
});

// Light-field image of a scene, no lattice, used to compare shapes.
function field(fn, W = 60, H = 24) {
  const v = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) v.push(fn((x + .5) / W, (y + .5) / H, W / H));
  return v;
}
function corr(a, b) {
  const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n;
  let sab = 0, saa = 0, sbb = 0;
  for (let i = 0; i < n; i++) { const da = a[i] - ma, db = b[i] - mb; sab += da * db; saa += da * da; sbb += db * db; }
  return sab / Math.sqrt(saa * sbb + 1e-12);
}
ok('the seven Everyday scenes no longer share one shape', () => {
  const t = 1.3;
  const shapes = api.SCENES.map(s => field((x, y, asp) => api.MOTIF.motifLight(api.motifFor(s.art, { alt: 30, cloud: .2 }), x, y, x * asp, t, .5, asp)));
  // The old wave: the same wave for every scene, at the same moment.
  const wave = api.SCENES.map(() => field((x, y) => api.MOTIF.motifLight(0, x, y, x, t, .8, 1)));
  let worst = -1, pair = '';
  for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) {
    const c = Math.abs(corr(shapes[i], shapes[j]));
    if (c > worst) { worst = c; pair = api.SCENES[i].name + ' and ' + api.SCENES[j].name; }
  }
  console.log('    closest pair with light shapes: ' + pair + ', correlation ' + worst.toFixed(2) + ' (old wave: ' + corr(wave[0], wave[1]).toFixed(2) + ')');
  assert.ok(worst < .6, 'shapes too alike: ' + pair + ' ' + worst.toFixed(2));
});

ok('tile labels stay readable with light shapes', () => {
  const low = [];
  for (let id = 0; id < api.COLORS.length; id++) {
    const { p5 } = api.labelContrast(id, api.COLORS, 'motif');
    const name = id < 7 ? api.SCENES.find(s => s.art === id).name : api.IDEAS[id - 7].name;
    assert.ok(p5 >= 3, name + ' label contrast ' + p5.toFixed(2));
    if (p5 < 4.5) low.push(name + ' ' + p5.toFixed(1));
  }
  console.log('    below 4.5:1 on part of the label: ' + (low.join(', ') || 'none'));
});

console.log(passed + ' checks passed');
