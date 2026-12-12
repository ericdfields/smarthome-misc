// Copy the simulator's <script> into page.js, which the tests load.
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'coffer-cove-simulator.html'), 'utf8');
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error('No <script> block found'); process.exit(1); }
fs.writeFileSync(path.join(__dirname, 'page.js'), m[1]);
console.log('Wrote page.js');
