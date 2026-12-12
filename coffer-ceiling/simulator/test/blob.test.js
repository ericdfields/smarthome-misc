const fs=require('fs');
let js=fs.readFileSync(__dirname+'/page.js','utf8');
js=js.replace("// Start in the new room","globalThis.__T={S,ROOMS,compute,buildLight,draw,setup,FX,applyPreset,PRESETS,setMode,setRoom,resN,totalPx,get powerW(){return powerW},get lvs(){return lv},get dims(){return [W,H]}};\n// Start");
function stub(name){const f=function(){return stub(name+'()')};return new Proxy(f,{get(t,k){
 if(k===Symbol.toPrimitive) return ()=>0;
 if(k==='getBoundingClientRect') return ()=>({width:400,height:400,left:0,top:0});
 if(k==='matches') return false; if(k==='hidden') return false; if(k==='value') return '0';
 if(k==='createImageData') return (w,h)=>({data:new Uint8ClampedArray(w*h*4)});
 if(k==='width'||k==='height') return t['_'+k]||100;
 if(k==='firstChild') return stub('fc');
 if(k in t) return t[k]; return stub(name+'.'+String(k));},
 set(t,k,v){t['_'+k]=v;t[k]=v;return true;}})}
global.document=stub('document');global.window=stub('window');window.devicePixelRatio=2;
global.requestAnimationFrame=()=>1;global.cancelAnimationFrame=()=>{};
global.IntersectionObserver=class{observe(){}};global.ResizeObserver=class{observe(){}};
global.performance={now:()=>Date.now()};
eval(js);
const T=globalThis.__T;
for(const rk of ['single','grid']){
 T.setRoom(rk); if(rk==='single') T.setup();
 const room=T.S.room;
 console.log('==',rk,'dims',T.dims,'room',room.w.toFixed(2),room.h.toFixed(2),'lens',room.outputs.map(o=>o.len.toFixed(2)).join(','),'plan px',room.outputs.map(o=>T.resN(o,'plan')).join('+'),'=',T.totalPx(room,'plan'),'fine',T.totalPx(room,'fine'));
 function run(name,mode,frames=60){
  const p=T.PRESETS.find(p=>p.name===name); T.applyPreset(p); if(mode) T.setMode(mode);
  for(let i=0;i<frames;i++){T.S.time+=1/60;T.compute(1/60);T.buildLight();T.draw();}
  const stats=T.lvs.map(L=>{let mx=0,sum=0,bad=0;for(let i=0;i<L.img.data.length;i+=4){const v=Math.max(L.img.data[i],L.img.data[i+1],L.img.data[i+2]);if(!(v>=0))bad++;mx=Math.max(mx,v);sum+=v;}return `${L.w}x${L.h} max${mx|0} mean${(sum/(L.img.data.length/4)).toFixed(1)}${bad?' NaN'+bad:''}`});
  console.log(' ',name.padEnd(12),T.S.mode,'W',Math.round(T.powerW),stats.join(' | '));
 }
 for(const p of T.PRESETS) run(p.name);
 for(const r of ['fine','plain']){T.S.res=r; run('Comet loop'); run('Fireside');}
 T.S.res='plan';
 for(const fx of Object.keys(T.FX)){T.applyPreset(T.PRESETS[3]);T.setMode('each');T.S.segs.forEach(s=>{s.fx=fx;s.st=null});for(let i=0;i<20;i++){T.S.time+=1/60;T.compute(1/60);T.buildLight();} if(!(T.powerW>=0)) console.log('BAD fx',fx);}
 const t0=Date.now();for(let i=0;i<100;i++){T.compute(1/60);T.buildLight();T.draw();}console.log('  ms/frame',(Date.now()-t0)/100);
}
// Blob checks
for(const rk of ['single','grid']){ T.setRoom(rk);
 for(const mode of ['sync','run','each']){ T.applyPreset(T.PRESETS[0]); T.setMode(mode); T.S.field=true;
  const seen=new Set(); let minV=9,maxV=0;
  for(let i=0;i<1800;i++){T.S.time+=1/60;T.compute(1/60);
    if(i%60===0){ T.buildLight(); T.draw(); }
  }
  const s=T.S.segs[0];
  console.log('blob',rk,mode,'W',Math.round(T.powerW),'blobs',s.bl&&s.bl.map(b=>b.x.toFixed(2)+','+b.y.toFixed(2)).join(' '),'ca',s.ca&&s.ca.map(v=>v.toFixed(2)).join('/'));
 }
 // edge variety: sample colors along outputs over time
 T.applyPreset(T.PRESETS[0]); let frac=[];
 for(let i=0;i<600;i++){T.S.time+=1/60;T.compute(1/60); if(i%100===0){const s=T.S.segs[0];let inA=0,tot=0;T.S.room.outputs.forEach(o=>{}); }}
}
const t1=Date.now();T.setRoom('grid');T.applyPreset(T.PRESETS[0]);T.setMode('run');for(let i=0;i<100;i++){T.S.time+=1/60;T.compute(1/60);T.buildLight();T.draw();}console.log('blob ms/frame',(Date.now()-t1)/100);
