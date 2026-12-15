'use strict';
// Static checks: both pages stay self-contained and the trial log takes no files or photos.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const pages = ['sightline-checker.html', 'trial-log.html'];

for (const page of pages) {
  test(page + ' makes no network requests and loads nothing external', () => {
    const html = read(page).replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
    assert.doesNotMatch(html, /https?:\/\//, 'no absolute URLs');
    assert.doesNotMatch(html, /\bfetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import\(/);
    assert.doesNotMatch(html, /<script[^>]*\bsrc=|<link[^>]*\bhref=|@import|:\s*url\(/i);
    assert.doesNotMatch(html, /\bWLED\b|\/json\/state/i, 'nothing talks to the lights');
  });

  test(page + ' is a complete accessible document', () => {
    const html = read(page);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<meta name="viewport"/);
    assert.match(html, /<meta name="color-scheme" content="light dark">/);
    assert.match(html, /<main>/);
    assert.equal((html.match(/<h1>/g) || []).length, 1);
  });
}

test('trial log has no file inputs, uploads or camera capture', () => {
  const html = read('trial-log.html');
  assert.doesNotMatch(html, /type=["']?file|capture=|getUserMedia|FileReader|showOpenFilePicker|FormData/);
});

test('every sightline input has a label', () => {
  const html = read('sightline-checker.html');
  const ids = [...html.matchAll(/<input type="number" id="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 14);
  for (const id of ids) assert.match(html, new RegExp('<label for="' + id + '">'), id);
});

test('README links both pages', () => {
  const readme = read('README.md');
  assert.match(readme, /\(sightline-checker\.html\)/);
  assert.match(readme, /\(trial-log\.html\)/);
});
