// Static checks on wall-to-pixel.html: links kept, nothing fetched, figure parts present.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const { PAGE } = require('./load-model');

const html = fs.readFileSync(PAGE, 'utf8');
const ids = [...html.matchAll(/\sid="([^"$]+)"/g)].map(m => m[1]);

test('every section and its link stays', () => {
  const sections = ['wall', 'supply', 'fuses', 'paths', 'controller', 'wled', 'data', 'pixels', 'mixing', 'together'];
  for (const id of sections) {
    assert.ok(ids.includes(id), `section #${id}`);
    assert.ok(html.includes(`<a href="#${id}">`), `nav link to #${id}`);
  }
  assert.ok(ids.includes('chase'), 'the old #chase anchor now points at the new figure');
});

test('ids are unique', () => {
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(dup, []);
});

test('the page makes no network requests', () => {
  // Any src, href, url() or @import that leaves the page. Plain links to docs would be <a href>, and there are none.
  assert.doesNotMatch(html, /\b(src|href)="(https?:)?\/\//i);
  assert.doesNotMatch(html, /url\(\s*['"]?(https?:)?\/\//i);
  assert.doesNotMatch(html, /@import/i);
  assert.doesNotMatch(html, /\bfetch\(|XMLHttpRequest|new WebSocket|sendBeacon/);
});

test('Run chase and Check my setup sit at the top and link into the figure', () => {
  const header = html.slice(0, html.indexOf('</header>'));
  assert.match(header, /<a class="btn pri" href="#chase" id="ctaRun">Run chase<\/a>/);
  assert.match(header, /<a class="btn" href="#setup" id="ctaSetup">Check my setup<\/a>/);
  assert.ok(ids.includes('setup') && ids.includes('inspect'));
});

test('the isometric figure has its four layers and a three-way Layers control', () => {
  for (const ly of ['ceiling', 'lip', 'strip', 'controller']) assert.match(html, new RegExp(`class="ly" data-ly="${ly}"`), ly);
  for (const m of ['assembled', 'cutaway', 'separated']) assert.match(html, new RegExp(`<button type="button" data-layers="${m}" aria-pressed="(true|false)">`), m);
  assert.match(html, /<svg id="iso"[^>]*role="img"[^>]*aria-labelledby="isoTitle isoDesc"/);
});

test('every inline script parses', () => {
  for (const [, src] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) assert.doesNotThrow(() => new Function(src));
});
