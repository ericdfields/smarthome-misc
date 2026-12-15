// Release checks from wall-to-pixel-experience.md ("Release checks"), run
// against the model the page uses. Run: node --test coffer-ceiling/single-coffer/test/
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadModel } = require('./load-model');

const W = loadModel();
const plan = W.config();

test('the plan layout matches the brief table', () => {
  assert.deepEqual(plan.counts, [44, 41, 44, 41]);
  assert.deepEqual(plan.rev, [false, true, false, true]);
  assert.deepEqual(plan.starts, [1, 45, 86, 130]);
  assert.equal(plan.total, 170);
  assert.deepEqual(plan.counts.map(n => n * 5), [220, 205, 220, 205]);
  assert.equal(plan.total * 5, 850);
  assert.deepEqual(W.OUTPUTS.map(o => `${o.dataFrom} → ${o.dataTo}`), ['A → B', 'C → B', 'C → D', 'A → D']);
  // The plan's reversal flags are the ones its wiring needs.
  assert.deepEqual(W.wiringRev(), [...plan.rev]);
});

test('all 170 positions map one to one onto output and driver pairs', () => {
  const seen = new Map();
  for (let p = 1; p <= 170; p++) {
    const l = W.locate(p, plan);
    const key = `${l.output}/${l.driver}`;
    assert.ok(!seen.has(key), `${key} reached twice (positions ${seen.get(key)} and ${p})`);
    seen.set(key, p);
    assert.ok(l.driver >= 1 && l.driver <= l.count);
    assert.deepEqual(l.bytes, [5 * l.driver - 4, 5 * l.driver]);
    assert.equal(W.positionOf(l.output, l.driver, plan), p, 'inverse mapping');
    assert.equal(W.litAt(p, plan), p, 'the light appears where the effect writes it');
  }
  assert.equal(seen.size, 170);
  [44, 41, 44, 41].forEach((n, i) => {
    for (let d = 1; d <= n; d++) assert.ok(seen.has(`${i + 1}/${d}`), `output ${i + 1} driver ${d} never reached`);
  });
});

test('one to one also holds for other counts and every reversal setting', () => {
  for (const counts of [[40, 37, 40, 37], [1, 1, 1, 1], [3, 7, 2, 9]]) {
    for (let bits = 0; bits < 16; bits++) {
      const rev = [0, 1, 2, 3].map(i => Boolean(bits & (1 << i)));
      const cfg = W.config(counts, rev);
      const keys = new Set();
      for (let p = 1; p <= cfg.total; p++) {
        const l = W.locate(p, cfg);
        keys.add(`${l.output}/${l.driver}`);
        assert.equal(W.positionOf(l.output, l.driver, cfg), p);
      }
      assert.equal(keys.size, cfg.total);
    }
  }
});

test('the brief\'s freeze points at B', () => {
  const rows = [[44, 1, 44, [216, 220]], [45, 2, 41, [201, 205]], [46, 2, 40, [196, 200]]];
  for (const [p, output, driver, bytes] of rows) {
    const l = W.locate(p, plan);
    assert.equal(l.output, output, `position ${p} output`);
    assert.equal(l.driver, driver, `position ${p} driver`);
    assert.deepEqual(l.bytes, bytes, `position ${p} bytes`);
    assert.equal(l.wledIndex, p - 1);
  }
});

test('the four corner crossings, in both directions', () => {
  const cases = [[44, 45, 'B', 1, 2], [85, 86, 'C', 2, 3], [129, 130, 'D', 3, 4], [170, 1, 'A', 4, 1]];
  for (const [a, b, corner, outA, outB] of cases) {
    assert.equal(W.next(a, plan), b, `${a} steps forward to ${b}`);
    assert.equal(W.prev(b, plan), a, `${b} steps back to ${a}`);
    assert.equal(W.crossing(a, b, plan), corner, `${a} → ${b} crosses ${corner}`);
    assert.equal(W.crossing(b, a, plan), corner, `${b} → ${a} crosses ${corner}`);
    const la = W.locate(a, plan), lb = W.locate(b, plan);
    assert.equal(la.output, outA);
    assert.equal(lb.output, outB);
    assert.equal(la.cwTo, corner);
    assert.equal(lb.cwFrom, corner);
    assert.deepEqual(W.corners(plan)[corner], { before: a, after: b });
  }
  // Drivers on each side of the corner sit at that corner.
  assert.deepEqual([W.locate(44, plan).driver, W.locate(45, plan).driver], [44, 41]);  // B
  assert.deepEqual([W.locate(85, plan).driver, W.locate(86, plan).driver], [1, 1]);    // C, both inputs
  assert.deepEqual([W.locate(129, plan).driver, W.locate(130, plan).driver], [44, 41]); // D, both line ends
  assert.deepEqual([W.locate(170, plan).driver, W.locate(1, plan).driver], [1, 1]);    // A, both inputs
  // Steps inside a side cross nothing.
  assert.equal(W.crossing(45, 46, plan), null);
  assert.equal(W.crossing(1, 3, plan), null);
});

test('counts 40, 37, 40, 37 put position 41 on output 2, driver 37, bytes 181–185', () => {
  const cfg = W.config([40, 37, 40, 37], plan.rev);
  assert.equal(cfg.total, 154);
  const l = W.locate(41, cfg);
  assert.equal(l.output, 2);
  assert.equal(l.driver, 37);
  assert.deepEqual(l.bytes, [181, 185]);
  assert.equal(W.crossing(40, 41, cfg), 'B');
});

test('reversal off on output 2 sends position 45 to driver 1 at C; restoring it returns driver 41 at B', () => {
  const off = W.config(plan.counts, [false, false, false, true]);
  const l = W.locate(45, off);
  assert.equal(l.output, 2);
  assert.equal(l.driver, 1);
  assert.deepEqual(l.bytes, [1, 5]);
  assert.equal(W.litAt(45, off), 85, 'the light shows beside C, the far end of side BC');
  assert.equal(W.crossing(44, W.litAt(45, off), off), null, 'it does not appear next to B');

  const on = W.config(plan.counts, [false, true, false, true]);
  assert.equal(W.locate(45, on).driver, 41);
  assert.equal(W.litAt(45, on), 45, 'the light shows beside B');
});

test('a uniform fill is unchanged by any reversal setting', () => {
  const warm = [0, 0, 0, 200, 30];
  const base = JSON.stringify(W.streams(plan, null, undefined, warm));
  for (let bits = 0; bits < 16; bits++) {
    const rev = [0, 1, 2, 3].map(i => Boolean(bits & (1 << i)));
    assert.equal(JSON.stringify(W.streams(W.config(plan.counts, rev), null, undefined, warm)), base);
  }
  // A single lit group, by contrast, moves when reversal changes.
  const on = W.streams(plan, 45), off = W.streams(W.config(plan.counts, [false, false, false, true]), 45);
  assert.notDeepEqual(on[1], off[1]);
});

test('chase frames carry red in exactly one group', () => {
  const s = W.streams(plan, 45);
  assert.deepEqual(s.map(a => a.length), [220, 205, 220, 205]);
  const nonzero = s.flatMap((a, o) => a.map((v, i) => (v ? [o + 1, i + 1, v] : null)).filter(Boolean));
  assert.deepEqual(nonzero, [[2, 201, 255]], 'byte 201 of output 2 holds red 255');
});

test('counts are positive whole numbers and are never rounded', () => {
  assert.equal(W.checkCount('44').value, 44);
  assert.equal(W.checkCount(' 7 ').value, 7);
  for (const bad of ['', '0', '-3', '40.5', '4e1', 'abc', '1000']) assert.equal(W.checkCount(bad).ok, false, `"${bad}" rejected`);
  assert.match(W.checkCount('40.5').error, /whole number/);
  assert.equal(W.validateCounts(['44', '41', 'x', '41']).errors[0].index, 2);
  assert.throws(() => W.config([44, 41, 0, 41]));
  assert.throws(() => W.locate(171, plan));
  assert.throws(() => W.locate(0, plan));
});

test('the #inspect link round-trips and falls back visibly', () => {
  const ex = W.parseHash('#inspect?at=B&position=45&counts=44,41,44,41&rev=0101');
  assert.equal(ex.matched, true);
  assert.equal(ex.position, 45);
  assert.equal(ex.at, 'B');
  assert.deepEqual(ex.errors, []);
  assert.deepEqual(ex.cfg.counts, [44, 41, 44, 41]);
  assert.deepEqual(ex.cfg.rev, [false, true, false, true]);

  const cfg = W.config([40, 37, 40, 37], [false, false, false, true]);
  const h = W.toHash(41, cfg);
  assert.equal(h, '#inspect?v=1&at=B&position=41&counts=40,37,40,37&rev=0001');
  const back = W.parseHash(h);
  assert.equal(back.position, 41);
  assert.deepEqual(back.cfg.counts, [40, 37, 40, 37]);
  assert.deepEqual(back.cfg.rev, [false, false, false, true]);

  assert.equal(W.parseHash('#wled').matched, false);
  assert.equal(W.parseHash('#inspect').position, 45);
  assert.equal(W.parseHash('#inspect?at=C').position, 86, 'a corner alone opens just past it');

  const bad = W.parseHash('#inspect?position=400&counts=44,41,x,41&rev=01');
  assert.equal(bad.errors.length, 3);
  assert.deepEqual(bad.cfg.counts, [44, 41, 44, 41]);
  assert.deepEqual(bad.cfg.rev, [false, true, false, true]);
  assert.equal(bad.position, 45);
});

test('the settings summary lists every output, marks changes and carries the link', () => {
  const cfg = W.config([40, 37, 40, 37], [false, false, false, true]);
  const url = 'https://example.test/wall-to-pixel.html' + W.toHash(41, cfg);
  const s = W.summary(41, cfg, url);
  assert.match(s, /Output 1 · data A → B · 40 groups \(plan 44, changed\) · positions 1–40 · Reversed off · 200 bytes/);
  assert.match(s, /Output 2 · data C → B · 37 groups \(plan 41, changed\) · positions 41–77 · Reversed off \(plan on, changed\)/);
  assert.match(s, /Output 4 · data A → D · 37 groups \(plan 41, changed\) · positions 118–154 · Reversed on · 185 bytes/);
  assert.match(s, /Inspecting position 41 \(WLED index 40\): output 2, driver 1 of 37, bytes 1–5/);
  assert.match(s, /light appears at position 77/);
  assert.match(s, /do not establish electrical capacity/);
  assert.ok(s.endsWith(url));
  assert.doesNotMatch(W.summary(45, plan), /changed/);
});
