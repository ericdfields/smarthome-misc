// The animation plan's looks and the fluid effects: each runs in both rooms and every zone mode, stays in range,
// moves, varies along the strip, and has a preset and a group. Then one check per look for what the plan says
// to evaluate: a seamless wrap, steady brightness, no clipped plateau, no flashes, silence settles, and a fluid
// that stays incompressible and swirls.
const fs = require('fs');
let js = fs.readFileSync(__dirname + '/page.js', 'utf8');
js = js.replace('// Start', 'globalThis.__T={S,AU,compute,setup,FX,FX_WHEN,PRESETS,applyPreset,setMode,setRoom,newSeg,flMake,flPush,flProject,flDiv,flStep,FLUIDS,get disp(){return disp}};\n// Start');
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
const NEW = ['waves', 'breathewhite', 'fireplace', 'clouds', 'orbit3', 'storm', 'bands', 'ink', 'smoke'];
const lum = (d, j) => 0.3 * d[j * 3] + 0.59 * d[j * 3 + 1] + 0.11 * d[j * 3 + 2];
const cat = () => Float32Array.from([].concat(...T.disp.map((x) => Array.from(x))));
const tick = (k, dt = 1 / 60) => { for (let i = 0; i < k; i++) { T.S.time += dt; T.compute(dt); } };
const preset = (id) => T.PRESETS.find((p) => p.seg.fx === id);

for (const id of NEW) {
  if (!T.FX[id]) { fail('missing effect ' + id); continue; }
  if (!T.FX_WHEN[id]) fail('no group for ' + id);
  if (!preset(id)) fail('no preset for ' + id);
}

// Every new look, both rooms, all zone modes.
T.AU.on = true;
for (const room of ['single', 'grid']) {
  T.setRoom(room);
  for (const id of NEW) for (const mode of ['sync', 'run', 'each']) {
    T.applyPreset(preset(id)); T.setMode(mode); T.S.res = 'plan';
    tick(60); const a = cat(); tick(120); const d = cat(), n = d.length / 3;
    let nan = 0, mx = 0, sum = 0, moved = 0;
    for (let j = 0; j < n; j++) { const L = lum(d, j); if (!Number.isFinite(L)) nan++; mx = Math.max(mx, L); sum += L; moved += Math.abs(L - lum(a, j)); }
    const mean = sum / n; let sd = 0; for (let j = 0; j < n; j++) sd += (lum(d, j) - mean) ** 2; sd = Math.sqrt(sd / n);
    const line = `${room.padEnd(6)} ${id.padEnd(12)} ${mode.padEnd(4)} mean ${mean.toFixed(2)} max ${mx.toFixed(2)} spread ${sd.toFixed(3)} moved ${(moved / n).toFixed(4)}`;
    console.log(line);
    if (nan) fail('NaN ' + line);
    if (mx > 1.6) fail('too bright ' + line);
    if (mean < 0.02) fail('too dark ' + line);
    // Breathing white is one color along the strip by design; everything else should vary.
    if (id !== 'breathewhite' && sd < 0.004) fail('flat along strip ' + line);
    if (id !== 'breathewhite' && moved / n < 0.0005) fail('not moving ' + line);
  }
}

// Overlapping waves: a full ring has no seam where its ends meet.
{
  let worst = 0, typical = 0;
  T.setRoom('single'); T.applyPreset(preset('waves')); T.setMode('run'); T.S.res = 'plan';
  for (let k = 0; k < 20; k++) {
    tick(13);
    const d = cat(), m = d.length / 3;
    let st = 0; for (let j = 1; j < m; j++) st = Math.max(st, Math.abs(lum(d, j) - lum(d, j - 1)));
    // In run mode the ring is A-B, B-C, C-D, D-A: the last pixel of D-A sits next to the first of A-B.
    worst = Math.max(worst, Math.abs(lum(d, m - 1) - lum(d, 0))); typical = Math.max(typical, st);
  }
  console.log('waves seam', worst.toFixed(4), 'largest neighbor step', typical.toFixed(4));
  if (worst > typical * 1.5 + 1e-3) fail('waves: seam at A ' + worst);
}

// Breathing white: the temperature swings but the light level holds.
{
  T.setRoom('single'); T.applyPreset(preset('breathewhite'));
  const ks = [], ls = [];
  for (let k = 0; k < 40; k++) { tick(30); const d = cat(), n = d.length / 3; let s = 0; for (let j = 0; j < n; j++) s += lum(d, j); ls.push(s / n); ks.push(T.FX.breathewhite.wcct(T.S.segs[0])[1]); }
  const kr = Math.max(...ks) - Math.min(...ks), lr = (Math.max(...ls) - Math.min(...ls)) / Math.max(...ls);
  console.log('breathing white: temperature range', Math.round(kr), 'K, brightness range', (lr * 100).toFixed(1) + '%');
  if (kr < 800) fail('breathing white barely changes temperature');
  if (lr > 0.03) fail('breathing white pumps brightness ' + lr);
}

// Three-body orbit: where glows overlap the light rolls off; no channel clips flat at 1.
{
  T.setRoom('single'); T.applyPreset(preset('orbit3')); T.S.segs[0].intensity = 255; T.S.res = 'fine';
  let clip = 0, peak = 0;
  for (let k = 0; k < 60; k++) {
    tick(5);
    const s = T.S.segs[0], o = [0, 0, 0];
    for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { T.FX.orbit3.at(s, (x + 0.5) / 40, (y + 0.5) / 40, 1.08, 1, o, 0); const m = Math.max(...o); peak = Math.max(peak, m); if (m >= 0.999) clip++; }
  }
  console.log('three-body peak', peak.toFixed(3), 'clipped samples', clip);
  if (clip) fail('three-body orbit clips to a flat plateau');
  if (peak < 0.6) fail('three-body orbit too dim at the overlap');
}

// Storm: no flashes. Each pixel changes slowly frame to frame, even at full wind and depth.
{
  for (const room of ['single', 'grid']) {
    T.setRoom(room); T.applyPreset(preset('storm')); T.S.segs[0].speed = 255; T.S.segs[0].intensity = 255; T.S.res = 'plan';
    tick(30); let prev = cat(), worst = 0, glows = 0, wasGlow = false;
    for (let k = 0; k < 60 * 40; k++) {
      tick(1); const d = cat(), n = d.length / 3;
      for (let j = 0; j < n; j++) worst = Math.max(worst, Math.abs(lum(d, j) - lum(prev, j)));
      const g = T.S.segs[0].gl.some((e) => e.a > 0.2); if (g && !wasGlow) glows++; wasGlow = g; prev = d;
    }
    console.log('storm', room, 'largest change per frame', worst.toFixed(4), 'glows in 40 s', glows);
    if (worst > 0.03) fail('storm changes too fast (flash) in ' + room);
    if (glows < 6) fail('storm has too few glows in ' + room);
    if (glows > 40 / 1) fail('storm glows too often in ' + room);
  }
}

// Afternoon sun: the top wall stays lit, and the clouds change the light over time.
{
  T.setRoom('single'); T.applyPreset(preset('clouds')); T.S.res = 'plan';
  const avg = (d) => { let s = 0; for (let j = 0; j < d.length / 3; j++) s += lum(d, j); return s / (d.length / 3); };
  let top = 0, bottom = 0, minTop = 9;
  for (let k = 0; k < 120; k++) { tick(30); const t = avg(T.disp[0]), b = avg(T.disp[2]); top += t; bottom += b; minTop = Math.min(minTop, t); }
  console.log('afternoon sun: top wall mean', (top / 120).toFixed(3), 'bottom', (bottom / 120).toFixed(3), 'top minimum', minTop.toFixed(3));
  if (top < bottom * 1.3) fail('sun not favoring the top wall');
}

// Smoothed bands: with the music stopped, the light settles to a steady glow and stops moving.
{
  T.setRoom('single'); T.applyPreset(preset('bands')); T.S.res = 'plan';
  T.AU.on = true; tick(120); const a = cat(); tick(30); const b = cat();
  let mv = 0; for (let j = 0; j < a.length / 3; j++) mv += Math.abs(lum(a, j) - lum(b, j));
  T.AU.on = false; tick(60 * 6); const c = cat(); tick(60); const d = cat(), n = d.length / 3;
  let still = 0, m = 0; for (let j = 0; j < n; j++) { still = Math.max(still, Math.abs(lum(c, j) - lum(d, j))); m += lum(d, j); }
  T.AU.on = true;
  console.log('bands: moved with music', (mv / n).toFixed(4), 'largest change in silence', still.toExponential(2), 'silent level', (m / n).toFixed(3));
  if (mv / n < 0.005) fail('bands do not follow the music');
  if (still > 2e-3) fail('bands keep moving in silence');
  if (m / n < 0.05) fail('bands go dark in silence');
}

// Fluid solver: the pressure solve removes most of the divergence a push creates; swirl survives; dye is carried.
{
  const f = T.flMake(36, 39, 'x');
  T.flPush(f, 10, 20, 2.5, 0.6, 0.2, [1, 0, 0], 1);
  T.flPush(f, 26, 18, 2.5, -0.6, -0.2, [0, 0, 1], 1);
  const before = T.flDiv(f); T.flProject(f, 16); const after = T.flDiv(f);
  console.log('fluid divergence before', before.toFixed(5), 'after projection', after.toFixed(5));
  if (after > before * 0.35) fail('pressure solve leaves too much divergence');
  const s = Object.assign(T.newSeg(), { fx: 'ink', ca: [1, 0.3, 0.1], cb: [0.4, 0.2, 1], intensity: 130, I: 0.5 });
  const cfg = T.FLUIDS.ink;
  let rSum0 = 0; for (const v of f.r) rSum0 += v;
  for (let k = 0; k < 300; k++) T.flStep(f, cfg, s);
  let curl = 0, spread = 0, rSum = 0;
  for (let j = 1; j < f.ny - 1; j++) for (let i = 1; i < f.nx - 1; i++) { const q = j * f.nx + i; curl += Math.abs(f.cu[q]); if (f.r[q] + f.b[q] > 0.05) spread++; rSum += f.r[q]; }
  curl /= (f.nx - 2) * (f.ny - 2);
  let nan = 0; for (const a of [f.u, f.v, f.r, f.g, f.b]) for (const v of a) if (!Number.isFinite(v)) nan++;
  console.log('fluid after 300 steps: mean |curl|', curl.toFixed(4), 'cells with dye', spread, 'of', (f.nx - 2) * (f.ny - 2), 'NaN', nan);
  if (nan) fail('fluid NaN');
  if (curl < 0.002) fail('fluid has no swirl');
  if (spread < 0.3 * (f.nx - 2) * (f.ny - 2)) fail('dye not carried through the coffer');
}

// Speed: the fluid at the fine strip, 2x2 room, each coffer on its own (four solvers).
T.setRoom('grid'); T.applyPreset(preset('ink')); T.setMode('each'); T.S.fmode = 'coffer'; T.S.res = 'fine';
const t0 = Date.now(); tick(100); console.log('ink fine each grid ms/frame', (Date.now() - t0) / 100);
T.S.fmode = 'shared';
console.log('bad', bad);
if (bad) process.exit(1);
