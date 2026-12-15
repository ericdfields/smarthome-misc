const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('Cove.html','utf8');
const script=html.split('<script>')[1].split('</script>')[0];
new Function(script);
const src=script.slice(script.indexOf('const spectra='),script.indexOf('const fieldCanvas='));
const calls=[],gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getUniformLocation:(_,key)=>key,
 uniform1f:(name,v)=>{assert(Number.isFinite(v));calls.push([name,v])},
 uniform3fv:(name,v)=>assert(v.every(Number.isFinite)),uniform2f:(name,w,h)=>calls.push(['size',w,h]),drawArrays:()=>calls.push(calls.findLast(x=>x[0]==='size')[1]===96?'probe':'draw')},{get:(o,k)=>o[k]||(()=>{})});
const build=new Function('devicePixelRatio','ResizeObserver',src+';return createPhosphor')(2,class{observe(){}});
assert.equal(build({getContext:()=>null}),null)
const renderer=build({clientWidth:390,clientHeight:200,addEventListener(){},getContext:()=>gl});
let now=0;
for(let art=0;art<7;art++){
 renderer.tile({getContext:()=>({drawImage(){}})},art)
 for(const value of [0,50,100])for(const alt of [-30,3,45]){
 renderer.render(now+=50,.05,{art,value},.65,{alt,cloud:.5,storm:true});
 }
}
assert.equal(calls.filter(x=>x==='draw').length,70)
// Each scene draws its own light shape; Outside switches shape with the weather. Every shape is probed once.
const motifs=new Set(calls.filter(x=>x[0]==='motif').map(x=>x[1]));
assert.ok(motifs.size>=8,'only '+motifs.size+' shapes drawn');
assert.equal(calls.filter(x=>x==='probe').length,motifs.size)
const paused=()=>renderer.render(now+=50,0,{art:6,value:80},0,null)
paused();assert.deepEqual(calls.findLast(x=>x[0]==='gain'),['gain',0]);const n=calls.length;paused();assert.equal(n,calls.length)
console.log('JS parses, 7 tiles with their own light shapes, 63 state combinations, pause, power off and missing WebGL passed with mocked drawing API')
