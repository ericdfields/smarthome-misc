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
T.setRoom('grid'); T.applyPreset(T.PRESETS[0]);
for (const fm of ['shared','coffer']) for (const m of ['sync','each','run']) { T.S.fmode=fm; T.setMode(m); console.log(fm, m, 'bbox?', T.frameOf(T.S.segs[0],0)===T.S.room.bbox); }
