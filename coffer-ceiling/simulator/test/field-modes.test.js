const fs=require('fs');
let js=fs.readFileSync(__dirname+'/page.js','utf8');
js=js.replace("// Start in the new room","globalThis.__T={S,ROOMS,compute,buildLight,draw,setup,FX,applyPreset,PRESETS,setMode,setRoom,resN,totalPx,get powerW(){return powerW},get disp(){return disp},frameOf,get lvs(){return lv},get dims(){return [W,H]}};\n// Start");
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
let bad=0;
for(const rk of ['single','grid']){ T.setRoom(rk); if(rk==='single')T.setup();
 for(const fx of ['blob','ripples2d','aurora','sunbeam','orbit','span']) for(const mode of ['sync','run','each']){
  T.applyPreset(T.PRESETS[0]); T.setMode(mode); T.S.segs.forEach(s=>{s.fx=fx;s.st=null;s.ready=null;}); T.S.field=true; T.S.fmode=process.env.FM||'shared';
  let mx=0,mean=0,cnt=0,var_=0; const snaps=[];
  for(let i=0;i<900;i++){T.S.time+=1/60;T.compute(1/60);
   if(i%150===149){T.buildLight();T.draw(); let sum=0,n=0;T.disp.forEach(d=>{for(let j=0;j<d.length;j++){if(!(d[j]>=0))bad++;sum+=d[j];n++;mx=Math.max(mx,d[j]);}}); snaps.push(sum/n);}
  }
  // spatial variety along output 0
  const d=T.disp[0]; let lo=9,hi=0; for(let j=0;j<d.length;j+=3){const v=d[j]+d[j+1]+d[j+2]; lo=Math.min(lo,v); hi=Math.max(hi,v);}
  console.log(rk.padEnd(6),fx.padEnd(9),mode.padEnd(4),'W',String(Math.round(T.powerW)).padStart(4),'mean',snaps.map(v=>v.toFixed(2)).join(' '),'edge lo/hi',lo.toFixed(2),hi.toFixed(2),'ready',T.S.segs[0].ready===fx||T.S.segs[T.S.sel].ready===fx);
 }}
console.log('bad',bad);
const t1=Date.now();T.setRoom('grid');T.applyPreset(T.PRESETS[0]);T.setMode('each');T.S.segs.forEach(s=>s.fx='ripples2d');for(let i=0;i<100;i++){T.S.time+=1/60;T.compute(1/60);T.buildLight();T.draw();}console.log('ripples each grid ms/frame',(Date.now()-t1)/100);
