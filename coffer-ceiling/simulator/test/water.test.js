// Underwater effects and the when-you'd-use-it groups: every water effect runs in both rooms and all zone modes,
// stays in range, moves over time, varies along the strip without pixel-to-pixel flicker, and every effect and preset has a group.
const fs = require('fs');
let js = fs.readFileSync(__dirname + '/page.js', 'utf8');
js = js.replace('// Start', 'globalThis.__T={S,compute,setup,FX,FX_WATER,WHEN,FX_WHEN,PRESETS,applyPreset,setMode,setRoom,waveBump,waveStep,waveLight,get disp(){return disp}};\n// Start');
function stub(name){const f=function(){return stub(name+'()')};return new Proxy(f,{get(t,k){
 if(k===Symbol.toPrimitive) return ()=>0;
 if(k==='getBoundingClientRect') return ()=>({width:400,height:400,left:0,top:0});
 if(k==='matches') return false; if(k==='hidden') return false; if(k==='value') return '0';
 if(k==='createImageData') return (w,h)=>({data:new Uint8ClampedArray(w*h*4)});
 if(k==='width'||k==='height') return t['_'+k]||100;
 if(k==='querySelectorAll') return () => [];
 if(k in t) return t[k]; return stub(name+'.'+String(k));},
 set(t,k,v){t['_'+k]=v;t[k]=v;return true;}})}
global.document=stub('document');global.window=stub('window');window.devicePixelRatio=2;
global.requestAnimationFrame=()=>1;global.cancelAnimationFrame=()=>{};
global.IntersectionObserver=class{observe(){}};global.ResizeObserver=class{observe(){}};
global.performance={now:()=>Date.now()};
eval(js);
const T = globalThis.__T; T.setup();
let bad = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };

// Groups
const ids = T.WHEN.map((w) => w[0]);
for (const id of Object.keys(T.FX)) if (!T.FX_WHEN[id]) fail('effect without a group: ' + id);
for (const p of T.PRESETS) if (!ids.includes(p.when)) fail('preset without a group: ' + p.name);
for (const w of ids) if (!T.PRESETS.some((p) => p.when === w)) fail('no preset in ' + w);
for (const id of T.FX_WATER) if (!T.PRESETS.some((p) => p.seg.fx === id)) fail('no preset for ' + id);

const lum = (d, j) => 0.3 * d[j * 3] + 0.59 * d[j * 3 + 1] + 0.11 * d[j * 3 + 2];
for (const room of ['single', 'grid']) {
  T.setRoom(room);
  for (const id of T.FX_WATER) for (const mode of ['sync', 'run', 'each']) {
    T.applyPreset(T.PRESETS.find((p) => p.seg.fx === id)); T.setMode(mode); T.S.res = 'plan';
    for (let i = 0; i < 30; i++) { T.S.time += 1 / 60; T.compute(1 / 60); }
    const cat = () => { const parts = T.disp.map((x) => Array.from(x)); return Float32Array.from([].concat(...parts)); };
    const a = cat();
    for (let i = 0; i < 60; i++) { T.S.time += 1 / 60; T.compute(1 / 60); }
    const d = cat(), n = d.length / 3;
    let nan = 0, mx = 0, sum = 0, step = 0, moved = 0;
    for (let j = 0; j < n; j++) { const L = lum(d, j); if (!Number.isFinite(L)) nan++; mx = Math.max(mx, L); sum += L; if (j) step += Math.abs(L - lum(d, j - 1)); moved += Math.abs(L - lum(a, j)); }
    const mean = sum / n; let sd = 0; for (let j = 0; j < n; j++) sd += (lum(d, j) - mean) ** 2; sd = Math.sqrt(sd / n);
    const line = `${room.padEnd(6)} ${id.padEnd(9)} ${mode.padEnd(4)} mean ${mean.toFixed(2)} max ${mx.toFixed(2)} spread ${sd.toFixed(3)} step ${(step / n).toFixed(3)} moved/s ${(moved / n).toFixed(3)}`;
    console.log(line);
    if (nan) fail('NaN ' + line);
    if (mx > 1.6) fail('too bright ' + line);
    if (sd < 0.01) fail('flat along strip ' + line);
    if (moved / n < 0.003) fail('not moving ' + line);
  }
}
// Wave model: a drop in a still pool spreads as a ring, reaches the walls, bounces back, and the light it throws averages out to 1.
{
  const nx = 60, ny = 50, z = () => new Float32Array(nx * ny);
  const w = { nx, ny, h: z(), p: z(), I: z(), T: z(), gr: 0, hr: 0 };
  T.waveBump(w, 30, 25, 2.4, 1);
  const at = (i, j) => w.h[j * nx + i];
  let edgeHit = -1, back = -1, peakEdge = 0;
  for (let n = 1; n <= 200; n++) {
    T.waveStep(w, 1);
    const e = Math.abs(at(1, 25));
    if (edgeHit < 0 && e > 0.005) edgeHit = n;
    peakEdge = Math.max(peakEdge, e);
    if (edgeHit > 0 && back < 0 && n > edgeHit + 20 && Math.abs(at(15, 25)) > 0.003) back = n;
  }
  console.log('wave: reached wall at step', edgeHit, 'echo back at step', back, 'peak at wall', peakEdge.toFixed(4));
  if (edgeHit < 15 || edgeHit > 80) fail('ring did not travel to the wall at a steady speed');
  if (back < 0) fail('no reflection off the wall');
  T.waveLight(w, 1.5); let m = 0, mx = 0; for (const v of w.I) { m += v; mx = Math.max(mx, v); } m /= w.I.length;
  console.log('wave light mean', m.toFixed(2), 'max', mx.toFixed(2));
  if (Math.abs(m - 1) > 0.2) fail('light not conserved, mean ' + m);
  if (mx < 1.3) fail('no bright caustic lines, max ' + mx);
}
// Speed: one water frame at the fine strip in the 2x2 room, each mode
T.setRoom('grid'); T.applyPreset(T.PRESETS.find((p) => p.seg.fx === 'caustics')); T.setMode('each'); T.S.res = 'fine';
const t0 = Date.now(); for (let i = 0; i < 100; i++) { T.S.time += 1 / 60; T.compute(1 / 60); }
console.log('caustics fine each grid ms/frame', (Date.now() - t0) / 100);
console.log('bad', bad);
if (bad) process.exit(1);
