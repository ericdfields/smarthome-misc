const fs=require('fs');
let js=fs.readFileSync(__dirname+'/page.js','utf8');
// expose internals
js=js.replace("// Start","globalThis.__T={S,compute,buildLight,draw,lv,disp,setup,FX,applyPreset,PRESETS,setMode,get powerW(){return powerW},get lvs(){return lv}};\n// Start");
function stub(name){const f=function(){return stub(name+'()')};return new Proxy(f,{get(t,k){
 if(k===Symbol.toPrimitive) return ()=>0;
 if(k==='getBoundingClientRect') return ()=>({width:400,height:400,left:0,top:0});
 if(k==='matches') return false; if(k==='hidden') return false; if(k==='value') return '0';
 if(k==='createImageData') return (w,h)=>({data:new Uint8ClampedArray(w*h*4)});
 if(k==='width'||k==='height') return t['_'+k]||100;
 if(k in t) return t[k]; return stub(name+'.'+String(k));},
 set(t,k,v){t['_'+k]=v;t[k]=v;return true;}})}
global.document=stub('document');global.window=stub('window');window.devicePixelRatio=2;
global.requestAnimationFrame=()=>1;global.cancelAnimationFrame=()=>{};
global.IntersectionObserver=class{observe(){}};global.ResizeObserver=class{observe(){}};
global.performance={now:()=>Date.now()};
eval(js);
const T=globalThis.__T; T.setup();
function run(name,mode,frames=60){
  const p=T.PRESETS.find(p=>p.name===name); T.applyPreset(p); if(mode) T.setMode(mode);
  for(let i=0;i<frames;i++){T.S.time+=1/60;T.compute(1/60);T.buildLight();T.draw();}
  const stats=T.lvs.map(L=>{let mx=0,sum=0;for(let i=0;i<L.img.data.length;i+=4){const v=Math.max(L.img.data[i],L.img.data[i+1],L.img.data[i+2]);mx=Math.max(mx,v);sum+=v;}return `w${L.w} max${mx|0} mean${(sum/(L.img.data.length/4)).toFixed(1)}`});
  console.log(name.padEnd(12),'W',Math.round(T.powerW),stats.join(' | '));
}
for(const p of T.PRESETS) run(p.name);
for(const r of [60,1]){T.S.res=r; run('Comet loop'); }
T.S.res=240;
for(const fx of Object.keys(T.FX)){T.applyPreset(T.PRESETS[2]);T.S.segs[0].fx=fx;T.S.segs[0].st=null;for(let i=0;i<30;i++){T.S.time+=1/60;T.compute(1/60);T.buildLight();} console.log('fx',fx,'W',Math.round(T.powerW));}
const t0=Date.now();for(let i=0;i<100;i++){T.compute(1/60);T.buildLight();T.draw();}console.log('ms/frame',(Date.now()-t0)/100);
