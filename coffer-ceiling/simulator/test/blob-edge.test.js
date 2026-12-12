const fs=require('fs');
let js=fs.readFileSync(__dirname+'/page.js','utf8');
js=js.replace("// Start in the new room","globalThis.__T={S,ROOMS,compute,buildLight,draw,setup,FX,applyPreset,PRESETS,setMode,setRoom,resN,totalPx,get powerW(){return powerW},get disp(){return disp},get lvs(){return lv},get dims(){return [W,H]}};\n// Start");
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
for(const rk of ['single','grid']){ T.setRoom(rk); if(rk==='single')T.setup();
 for(const [sz,cnt] of [[150,3],[0,1],[255,5]]){
 T.applyPreset(T.PRESETS[0]); T.S.segs[0].size=sz; T.S.segs[0].count=cnt; const fr=[];
 for(let i=0;i<3600;i++){T.S.time+=1/60;T.compute(1/60);
  if(i%120===0){const s=T.S.segs[0];let a=0,t=0;T.disp.forEach(d=>{for(let j=0;j<d.length;j+=3){const c=[d[j],d[j+1],d[j+2]];const da=Math.hypot(...c.map((v,k)=>v/ (T.S.level*T.S.briLv)-s.ca[k])),db=Math.hypot(...c.map((v,k)=>v/(T.S.level*T.S.briLv)-s.cb[k]));if(da<db)a++;t++;}});fr.push((a/t).toFixed(2));}}
 console.log(rk,'size',sz,'n',cnt,'edge share in shape color:',fr.join(' '));
}}
