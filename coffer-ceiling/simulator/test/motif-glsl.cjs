// Turns the scalar GLSL in examples.html's MOTIF_GLSL into the JavaScript port that sits
// between /* motif-js:start */ and /* motif-js:end */. One source keeps the GPU and CPU in step.
// Rebuild the port after editing MOTIF_GLSL:  node test/motif-glsl.cjs --write
const fs = require('fs');
const path = require('path');

function glslToJs(src) {
  return src
    .replace(/^float (\w+)\(([^)]*)\)\{/gm, (m, name, params) => 'function ' + name + '(' + params.replace(/float /g, '') + '){')
    .replace(/for\(int /g, 'for(let ')
    .replace(/float\(/g, '(')
    .replace(/\bfloat /g, 'let ');
}
function motifSource(html) {
  const m = html.match(/const MOTIF_GLSL=`([\s\S]*?)`;/);
  if (!m) throw Error('MOTIF_GLSL not found');
  return m[1];
}
module.exports = { glslToJs, motifSource };

if (require.main === module && process.argv[2] === '--write') {
  const file = path.join(__dirname, '..', 'examples.html');
  const html = fs.readFileSync(file, 'utf8');
  const js = glslToJs(motifSource(html));
  const out = html.replace(/(\/\* motif-js:start \*\/\n)[\s\S]*?(\/\* motif-js:end \*\/)/, (m, a, b) => a + js + b);
  fs.writeFileSync(file, out);
  console.log('Rebuilt the motif JavaScript port');
}
