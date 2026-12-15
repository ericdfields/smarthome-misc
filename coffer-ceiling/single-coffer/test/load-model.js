// Load the mapping model from wall-to-pixel.html. The page keeps it in
// <script id="w2p-model">, a block of pure functions with no DOM access.
const fs = require('fs');
const path = require('path');

const PAGE = path.join(__dirname, '..', 'wall-to-pixel.html');

function modelSource(html = fs.readFileSync(PAGE, 'utf8')) {
  const m = html.match(/<script id="w2p-model">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('No <script id="w2p-model"> block in wall-to-pixel.html');
  return m[1];
}

function loadModel() {
  const module = { exports: {} };
  new Function('module', modelSource())(module);
  return module.exports;
}

module.exports = { PAGE, modelSource, loadModel };
