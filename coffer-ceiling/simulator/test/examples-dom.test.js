// Runs the whole examples.html script against a small fake DOM, with and without WebGL,
// to check that every section builds and the controls respond. It does not render pixels.
const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');

const html = fs.readFileSync(path.join(__dirname, '..', 'examples.html'), 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];
const body = html.slice(html.indexOf('<body>') + 6, html.indexOf('<script>'));

// ---- a fake DOM just big enough for this page ----
class Node {
  constructor(tag) { this.tagName = tag; this.children = []; this.attrs = {}; this.parentElement = null; this._text = ''; this.style = { setProperty: (k, v) => { this.style[k] = v; } }; this.dataset = {}; this.listeners = {}; this.hidden = false; this.clientWidth = 300; this.clientHeight = 150; this.offsetHeight = 600; }
  get className() { return this.attrs.class || ''; } set className(v) { this.attrs.class = v; }
  get id() { return this.attrs.id || ''; }
  get classList() { const n = this; return { toggle(c, on) { const set = new Set(n.className.split(/\s+/).filter(Boolean)); (on ?? !set.has(c)) ? set.add(c) : set.delete(c); n.className = [...set].join(' '); }, contains: c => n.className.split(/\s+/).includes(c) }; }
  setAttribute(k, v) { this.attrs[k] = String(v); if (k.startsWith('data-')) this.dataset[k.slice(5).replace(/-(.)/g, (_, c) => c.toUpperCase())] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  hasAttribute(k) { return k in this.attrs; }
  append(...kids) { for (let k of kids) { if (typeof k === 'string') { const t = new Node('#text'); t._text = k; k = t; } k.parentElement = this; this.children.push(k); } }
  prepend(k) { k.parentElement = this; this.children.unshift(k); }
  replaceChildren() { this.children = []; }
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }
  get textContent() { return this.tagName === '#text' ? this._text : this.children.map(c => c.textContent).join(''); }
  set textContent(v) { this.children = []; if (v !== '') this.append(String(v)); }
  set innerHTML(src) { this.children = []; parse(src, this); }
  get value() { return this.attrs.value ?? ''; } set value(v) { this.attrs.value = String(v); }
  get min() { return this.attrs.min; } get max() { return this.attrs.max; }
  get disabled() { return 'disabled' in this.attrs; } set disabled(v) { v ? this.attrs.disabled = '' : delete this.attrs.disabled; }
  get width() { return this._w || 300; } set width(v) { this._w = v; }
  get height() { return this._h || 150; } set height(v) { this._h = v; }
  getContext(kind, opts) { if (kind === '2d') { draws.spaces.add(opts?.colorSpace || 'srgb'); } if (kind === '2d') return { drawImage: () => { draws.d2++; }, createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }; const g = glFactory(); if (g) glMade.push(g); return g; }
  click() { const ev = { target: this, preventDefault() {} }; if (this.onclick) this.onclick(ev); (this.listeners.click || []).forEach(f => f(ev)); }
  input() { if (this.oninput) this.oninput({ target: this }); }
  *walk() { for (const c of this.children) { if (c.tagName !== '#text') { yield c; yield* c.walk(); } } }
  querySelectorAll(sel) { return [...this.walk()].filter(n => matches(n, sel)); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
}
function parse(src, root) {
  const voids = new Set(['input', 'br', 'img', 'meta']);
  let cur = root;
  for (const m of src.matchAll(/<(\/?)([a-zA-Z0-9]+)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) { if (m[5].trim()) cur.append(m[5]); continue; }
    if (m[1]) { cur = cur.parentElement || root; continue; }
    const n = new Node(m[2].toLowerCase());
    for (const a of m[3].matchAll(/([a-zA-Z-:]+)(?:="([^"]*)")?/g)) n.setAttribute(a[1], a[2] ?? '');
    cur.append(n);
    if (!m[4] && !voids.has(n.tagName)) cur = n;
  }
}
function matchOne(n, part) {
  const m = part.match(/^([a-z0-9]*)((?:[#.][\w-]+)*)((?:\[[^\]]+\])*)$/i);
  if (!m) throw Error('selector ' + part);
  if (m[1] && n.tagName !== m[1]) return false;
  for (const t of m[2].match(/[#.][\w-]+/g) || []) {
    if (t[0] === '#' && n.id !== t.slice(1)) return false;
    if (t[0] === '.' && !n.className.split(/\s+/).includes(t.slice(1))) return false;
  }
  for (const a of m[3].match(/\[[^\]]+\]/g) || []) { const [k, v] = a.slice(1, -1).split('='); if (v === undefined ? !n.hasAttribute(k) : n.getAttribute(k) !== v) return false; }
  return true;
}
function matches(n, sel) {
  const parts = sel.trim().split(/\s+/);
  if (!matchOne(n, parts.at(-1))) return false;
  let p = n.parentElement;
  for (let i = parts.length - 2; i >= 0; i--) { while (p && !matchOne(p, parts[i])) p = p.parentElement; if (!p) return false; p = p.parentElement; }
  return true;
}

let draws, glFactory;
let glMade = [];
function run(withGL, reducedMotion, shapesFail = false, readBack = null, wide = false) {
  draws = { gl: 0, d2: 0, spaces: new Set(), colors: [] };
  glFactory = () => withGL ? new Proxy({ shaderSource(sh, src) { sh.src = src; }, createShader: () => ({}), getShaderParameter: sh => !(shapesFail && /motifLight/.test(sh.src)), readPixels: (x, y, w, h, f, t, px) => { if (readBack != null) px.fill(readBack); }, getProgramParameter: () => true, isContextLost: () => false, getUniformLocation: (_, k) => k, uniform3fv: (k, v) => { if (k === 'a') draws.colors.push([...v]); }, drawArrays: () => { draws.gl++; }, ...(wide ? { drawingBufferColorSpace: 'srgb' } : {}) }, { get: (o, k) => k in o ? o[k] : () => {} }) : null;
  glMade = [];
  const document = new Node('#document');
  const bodyNode = new Node('body'); document.append(bodyNode); parse(body, bodyNode);
  document.createElement = t => new Node(t);
  document.createTextNode = t => { const n = new Node('#text'); n._text = t; return n; };
  document.addEventListener = () => {}; document.hidden = false;
  const observed = [];
  const frames = [];
  const env = {
    document, devicePixelRatio: 2, console: { warn() {}, log: console.log },
    matchMedia: q => ({ matches: /color-gamut/.test(q) ? wide : reducedMotion }),
    IntersectionObserver: class { constructor(cb) { this.cb = cb; } observe(t) { observed.push([this.cb, t]); } },
    ResizeObserver: class { constructor(cb) { this.cb = cb; } observe() {} },
    requestAnimationFrame: f => { frames.push(f); return frames.length; },
    performance: { now: () => 0 }, setTimeout: f => f()
  };
  new Function(...Object.keys(env), script)(...Object.values(env));
  // Make everything visible, then run a few frames.
  for (const [cb, t] of observed) cb([{ target: t, isIntersecting: true }]);
  let now = 0;
  for (let i = 0; i < 4 && frames.length; i++) { const f = frames.shift(); frames.length = 0; f(now += 40); }
  const flush = () => { const f = frames.shift(); frames.length = 0; if (f) f(now += 40); };
  return { document, draws, observed: observed.length, frames, flush, gl: glMade };
}

// With WebGL and motion
const a = run(true, false);
const $ = s => a.document.querySelector(s);
assert.equal($('#total').textContent, '139 examples');
const count = id => $('#' + id + '-h small').textContent;
assert.deepEqual(['wall', 'bright', 'outside', 'ideas', 'states', 'rooms'].map(count),
  ['35 examples', '21 examples', '24 examples', '30 examples', '21 examples', '8 examples']);
assert.equal(a.document.querySelectorAll('.card').length, 30);
assert.equal(a.document.querySelectorAll('.device').length, 8);
assert.ok(a.draws.gl > 150, 'swatches drew ' + a.draws.gl);
assert.ok(a.document.querySelectorAll('.card .tag').every(t => /^Label \d+\.\d:1$/.test(t.textContent)));
console.log('ok  builds 139 examples and draws ' + a.observed + ' swatches through one WebGL context');

// Only about a dozen swatches move at once, as in Cove's real UI
{ const before = a.draws.gl; a.flush(); const moved = a.draws.gl - before;
  assert.ok(moved > 0 && moved <= 12, 'animated ' + moved + ' swatches in one frame');
  console.log('ok  animates ' + moved + ' swatches per frame, the rest hold a still frame'); }

// Light shapes switch
const shaderBtn = $('#shader');
assert.equal(shaderBtn.getAttribute('aria-pressed'), 'true');
assert.equal(shaderBtn.textContent, 'Light shapes');
const shapeNotes = () => a.document.querySelectorAll('.shape').filter(n => !n.hidden).length;
assert.equal(shapeNotes(), 7 + 30, 'shape names show on the 7 scene rows and 30 idea cards');
const before = a.draws.gl;
shaderBtn.click();
a.flush();
assert.equal(shaderBtn.getAttribute('aria-pressed'), 'false');
assert.equal(shaderBtn.textContent, 'Cove today');
assert.equal(shapeNotes(), 0);
assert.ok(a.draws.gl > before, 'switching redraws the swatches');
shaderBtn.click();
a.flush();
assert.equal(shaderBtn.textContent, 'Light shapes');
console.log('ok  Light shapes switch redraws every swatch and hides the shape names in Cove today');

// Idea filter hides other groups
const party = a.document.querySelectorAll('#ideaFilters .pill').find(b => b.textContent === 'Party');
party.click();
assert.equal(a.document.querySelectorAll('.card').filter(c => !c.hidden).length, 7);
console.log('ok  scene idea filter shows the 7 Party ideas');

// Room controls respond
const room = a.document.querySelectorAll('.device')[1];
const pick = name => room.querySelectorAll('.look').find(b => b.textContent === name);
assert.equal(room.querySelector('h3').textContent, 'Outside');
assert.equal(room.querySelector('.ctx').hidden, false);
pick('Daylight').click();
assert.equal(room.querySelector('h3').textContent, 'Daylight');
assert.equal(room.querySelector('.ctx').hidden, true, 'weather row only for Outside');
assert.equal(pick('Daylight').getAttribute('aria-pressed'), 'true');
const macro = room.querySelectorAll('input[type=range]')[1];
macro.value = 100; macro.input();
assert.equal(room.querySelectorAll('output')[1].textContent, '6500 K');
const power = room.querySelector('.power');
power.click();
assert.equal(power.getAttribute('aria-pressed'), 'false');
assert.ok(room.querySelector('.room').classList.contains('off'));
assert.equal(pick('Daylight').getAttribute('aria-pressed'), 'true', 'scene stays selected while off');
const off = a.document.querySelectorAll('.device')[7];
assert.equal(off.querySelector('.power').getAttribute('aria-pressed'), 'false');
console.log('ok  room screens switch scenes, show weather only for Outside, keep the scene when off');

// Without WebGL: CPU fallback draws static swatches, no animation loop
const b = run(false, false);
assert.equal(b.document.querySelector('#total').textContent, '139 examples · static fallback');
assert.equal(b.draws.gl, 0);
assert.ok(b.draws.d2 > 150);
assert.equal(b.document.querySelector('#motion').getAttribute('disabled'), '');
console.log('ok  without WebGL every swatch still draws once with the CPU port');

// If the light-shape shader does not compile on a GPU, the page keeps Cove's shader
const d = run(true, false, true);
const dBtn = d.document.querySelector('#shader');
assert.equal(dBtn.textContent, 'Cove today');
assert.equal(dBtn.getAttribute('disabled'), '');
assert.ok(d.draws.gl > 150);
console.log('ok  a GPU that rejects the light-shape shader still draws with Cove\'s shader');

// A GPU that draws a shape far darker than the CPU copy gets a still CPU frame for it
const e = run(true, false, false, 2);
assert.match(e.document.querySelector('#total').textContent, /^139 examples · \d+ shapes still$/);
assert.match(e.document.querySelector('#total').title, /Flame tongues/);
const moving = e.draws.gl; e.flush();
assert.equal(e.draws.gl, moving, 'shapes on the CPU copy do not animate');
console.log('ok  shapes a GPU draws near black fall back to a still CPU frame and the bar says so');

// A wide-gamut screen draws in Display P3 with widened palettes; an sRGB screen draws as before
const srgb = run(true, false), p3 = run(true, false, false, null, true);
assert.deepEqual([...srgb.draws.spaces], ['srgb']);
assert.deepEqual([...p3.draws.spaces], ['display-p3']);
assert.ok(p3.gl.some(g => g.drawingBufferColorSpace === 'display-p3'));
assert.ok(srgb.gl.every(g => !('drawingBufferColorSpace' in g)));
const sat = c => Math.max(...c) - Math.min(...c);
const avg = list => list.reduce((t, c) => t + sat(c), 0) / list.length;
assert.equal(srgb.draws.colors.length, p3.draws.colors.length);
assert.ok(avg(p3.draws.colors) > avg(srgb.draws.colors), 'P3 palettes are more saturated: ' + avg(p3.draws.colors).toFixed(3) + ' vs ' + avg(srgb.draws.colors).toFixed(3));
assert.ok(p3.draws.colors.flat().every(v => v >= 0 && v <= 1));
assert.match(p3.document.querySelector('.card .dot').getAttribute('style'), /^background:oklch\(/);
console.log('ok  wide-gamut screens draw in Display P3 with widened palettes, sRGB screens as before');

// Reduced motion starts paused
const c = run(true, true);
assert.equal(c.document.querySelector('#motion').getAttribute('aria-pressed'), 'false');
assert.equal(c.frames.length, 0, 'no animation loop with reduced motion');
console.log('ok  reduced motion starts paused with no animation loop');
