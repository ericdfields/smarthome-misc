// Load a pure <script id="..."> block from one of the pages into a fresh context, without a browser.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function scriptSource(page, id) {
  const html = fs.readFileSync(path.join(__dirname, '..', page), 'utf8');
  const re = new RegExp('<script id="' + id + '">([\\s\\S]*?)</script>');
  const m = html.match(re);
  if (!m) throw new Error('No <script id="' + id + '"> in ' + page);
  return m[1];
}

function loadGlobal(page, id, name) {
  return vm.runInNewContext(scriptSource(page, id) + '\n;' + name, {}, { filename: page + '#' + id });
}

module.exports = { scriptSource, loadGlobal };
