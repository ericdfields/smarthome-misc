'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadGlobal } = require('./load');
// Objects from the page's context have that context's prototypes; compare plain copies.
const plain = (x) => JSON.parse(JSON.stringify(x));

const T = loadGlobal('trial-log.html', 'trial-log-core', 'TrialLog');

// The prototype template's field labels, read from templates.md.
function templateFields() {
  const md = fs.readFileSync(path.join(__dirname, '..', 'templates.md'), 'utf8');
  const section = md.split(/^## /m).find((s) => s.startsWith('Prototype / experiment'));
  assert.ok(section, 'templates.md has a Prototype / experiment section');
  return section.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2).replace(/:\s*$/, ''));
}

test('fields mirror the prototype template, in order', () => {
  const labels = T.FIELDS.map((f) => f.label);
  assert.deepEqual(plain(labels), templateFields());
  assert.equal(new Set(T.FIELDS.map((f) => f.key)).size, T.FIELDS.length);
});

test('empty export is the template itself', () => {
  const md = T.toMarkdown(T.emptyValues());
  const expected = '## Prototype / experiment\n\n' + templateFields().map((l) => '- ' + l + ':').join('\n') + '\n';
  assert.equal(md, expected);
});

test('export keeps template order whatever order the values come in', () => {
  const values = {};
  [...T.FIELDS].reverse().forEach((f, i) => { values[f.key] = 'value ' + i; });
  const lines = T.toMarkdown(values).split('\n').filter((l) => l.startsWith('- '));
  assert.deepEqual(plain(lines.map((l) => l.slice(2, l.indexOf(':')))), templateFields());
  assert.equal(lines[0], '- Trial ID, date, detail ID, setup and asset IDs: value 7');
  assert.equal(lines[7], '- Result (accept/reject/revise) and next change: value 0');
});

test('multi-line values stay inside their list item', () => {
  const md = T.toMarkdown({ measurements: 'P1 floor: 42 lux\r\nP2 desk: 65 lux\n\nMeter: generic lux meter  ' });
  assert.match(md, /- Measurement points, meter, conditions, baseline and result \(lux\): P1 floor: 42 lux\n  P2 desk: 65 lux\n\n  Meter: generic lux meter\n- Power/);
});

test('unknown keys are ignored by the export and by storage', () => {
  const md = T.toMarkdown({ trial: 'T-01', secret: 'do not export' });
  assert.doesNotMatch(md, /do not export/);
  const cleaned = T.cleanValues({ trial: 'T-01', secret: 'x', power: 5 });
  assert.deepEqual(plain(Object.keys(cleaned)), plain(T.FIELDS.map((f) => f.key)));
  assert.equal(cleaned.power, '');
});

test('export all joins trials, each a full template section', () => {
  const md = T.allToMarkdown([{ values: { trial: 'T-01' } }, { values: { trial: 'T-02' } }]);
  assert.equal((md.match(/^## Prototype \/ experiment$/gm) || []).length, 2);
  assert.ok(md.indexOf('T-01') < md.indexOf('T-02'));
});

test('trial names and file names', () => {
  assert.equal(T.trialName({ trial: 'T-03, 2026-01-31, L01\nmore' }), 'T-03, 2026-01-31, L01');
  assert.equal(T.trialName({ trial: '   ' }), 'Untitled trial');
  assert.equal(T.fileName({ trial: 'T-03, 2026-01-31, L01' }), 'trial-T-03.md');
  assert.equal(T.fileName({ trial: '../../etc/passwd' }), 'trial-etc-passwd.md');
  assert.doesNotMatch(T.fileName({ trial: 'a/b\\c' }), /[\/\\]/);
  assert.equal(T.fileName({}), 'trial-untitled.md');
});

test('privacy warnings flag links, emails, phone numbers and photo files', () => {
  assert.deepEqual(plain(T.privacyWarnings('P1 floor 42 lux, 2700 K, 12.5 W, 41 C after 60 min, cost 38.20')), []);
  assert.deepEqual(plain(T.privacyWarnings('Readings 120 135 140 150')), []);
  assert.ok(T.privacyWarnings('see https://example.com/photo').length === 1);
  assert.ok(T.privacyWarnings('mail someone@example.com').length === 1);
  assert.ok(T.privacyWarnings('call 555-123-4567').length === 1);
  assert.ok(T.privacyWarnings('IMG_1234.HEIC').length === 1);
});

test('stored data is parsed defensively', () => {
  assert.deepEqual(plain(T.parseStore('not json')), []);
  assert.deepEqual(plain(T.parseStore('{"a":1}')), []);
  const trials = T.parseStore(JSON.stringify([{ id: 'a', savedAt: '2026-01-01T00:00:00Z', values: { trial: 'T-01' } }, { nope: 1 }]));
  assert.equal(trials.length, 1);
  assert.equal(trials[0].values.trial, 'T-01');
  assert.equal(trials[0].values.result, '');
});

test('saving a trial again replaces it and moves it to the top', () => {
  let list = [];
  list = T.upsert(list, { id: 'a', values: { trial: 'A' } });
  list = T.upsert(list, { id: 'b', values: { trial: 'B' } });
  list = T.upsert(list, { id: 'a', values: { trial: 'A2' } });
  assert.deepEqual(plain(list.map((t) => t.values.trial)), ['A2', 'B']);
  assert.equal(T.hasContent(T.emptyValues()), false);
  assert.equal(T.hasContent({ hypothesis: 'x' }), true);
});
