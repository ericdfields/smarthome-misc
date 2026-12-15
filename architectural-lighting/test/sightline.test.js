'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadGlobal } = require('./load');
// Objects from the page's context have that context's prototypes; compare plain copies.
const plain = (x) => JSON.parse(JSON.stringify(x));

const M = loadGlobal('sightline-checker.html', 'sightline-math', 'SightlineMath');
const near = (actual, expected, tol = 1e-6, msg) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${msg || ''} expected ${expected}, got ${actual}`);

const base = () => Object.assign({}, M.DEFAULT_GEOMETRY);
const viewer = (id, eyeHeight) => ({ id, name: id, eyeHeight });
const RANGE = { min: 500, max: 6000 };

test('unit conversion: metric room and cove scales', () => {
  near(M.toMm(2.44, 'room', 'metric'), 2440);
  near(M.toMm(75, 'cove', 'metric'), 75);
  near(M.fromMm(1600, 'room', 'metric'), 1.6);
  assert.equal(M.unitLabel('room', 'metric'), 'm');
  assert.equal(M.unitLabel('cove', 'metric'), 'mm');
});

test('unit conversion: inches for both scales', () => {
  near(M.toMm(96, 'room', 'inches'), 2438.4);
  near(M.toMm(1, 'cove', 'inches'), 25.4);
  near(M.fromMm(25.4, 'cove', 'inches'), 1);
  assert.equal(M.unitLabel('room', 'inches'), 'in');
  assert.equal(M.unitLabel('cove', 'inches'), 'in');
});

test('unit conversion: formatting and input round trip', () => {
  assert.equal(M.formatLength(2440, 'room', 'metric'), '2.44 m');
  assert.equal(M.formatLength(75, 'cove', 'metric'), '75.0 mm');
  assert.equal(M.formatLength(75, 'cove', 'inches'), '2.95 in');
  assert.equal(M.formatLength(2440, 'room', 'inches'), '96.1 in');
  assert.equal(M.formatLength(-0.01, 'cove', 'metric'), '0.0 mm');
  // metric -> inches -> metric stays within display precision
  const inches = M.inputValue(75, 'cove', 'inches');
  assert.equal(inches, 2.95);
  near(M.toMm(inches, 'cove', 'inches'), 75, 0.13);
  assert.equal(M.inputValue(2440, 'room', 'metric'), 2.44);
  assert.throws(() => M.toMm(1, 'room', 'furlongs'));
});

test('sight line height at the lip plane', () => {
  // eye 1600 at 1000 in front of the lip, point 100 behind it at 2300
  near(M.heightAtLip(1600, 1000, { x: -100, y: 2300 }), 1600 + 700 * 1000 / 1100);
  // eye level with the point: the line is flat
  near(M.heightAtLip(2300, 3000, { x: -40, y: 2300 }), 2300);
});

test('sampled distances include both ends of the range', () => {
  const ds = M.sampleDistances({ min: 500, max: 6000 });
  assert.equal(ds[0], 500);
  assert.equal(ds[ds.length - 1], 6000);
  assert.deepEqual(plain(M.sampleDistances({ min: 800, max: 800 })), [800]);
});

test('defaults: strip hidden from standing, seated and stairs', () => {
  const r = M.analyse(base(), M.DEFAULT_VIEWERS, M.DEFAULT_RANGE);
  assert.equal(r.allHidden, true);
  r.viewers.forEach((v) => {
    assert.equal(v.hidden, true, v.id);
    assert.ok(v.margin > 0, v.id);
  });
});

test('visible case: a lip lower than the strip shows it to a standing viewer far away', () => {
  const g = Object.assign(base(), { lipHeight: 2 }); // strip top is 8 above the cove floor
  const r = M.checkViewer(g, viewer('standing', 1600), RANGE);
  assert.equal(r.hidden, false);
  assert.ok(r.margin < 0);
  assert.equal(r.worstDistance, 6000); // looking up: farther away sees more
  assert.equal(r.worstEdge.edge, 'front');
});

test('visible case: a viewer above the cove floor sees in from close up', () => {
  const g = Object.assign(base(), { lipHeight: 10 });
  const r = M.checkViewer(g, viewer('stairs', 2400), RANGE);
  assert.equal(r.hidden, false);
  assert.equal(r.worstDistance, 500); // looking down: closer sees more
  assert.equal(r.worstEdge.edge, 'back');
});

test('minimum lip matches the closed-form worst case (eye below the strip)', () => {
  const g = base();
  const floor = g.ceilingHeight - g.coveDepth;
  const ys = floor + g.stripHeight;
  const eye = 1600;
  const expected = eye + (ys - eye) * RANGE.max / (RANGE.max + g.setback) - floor;
  near(M.checkViewer(g, viewer('standing', eye), RANGE).minLip, expected, 1e-6);
});

test('minimum lip matches the closed-form worst case (eye above the strip)', () => {
  const g = base();
  const floor = g.ceilingHeight - g.coveDepth;
  const ys = floor + g.stripHeight;
  const eye = 2400;
  const back = g.setback + g.stripWidth;
  const expected = eye - (eye - ys) * RANGE.min / (RANGE.min + back) - floor;
  near(M.checkViewer(g, viewer('stairs', eye), RANGE).minLip, expected, 1e-6);
});

test('the reported minimum lip is the boundary between hidden and visible', () => {
  [1200, 1600, 2400].forEach((eye) => {
    const need = M.checkViewer(base(), viewer('v', eye), RANGE).minLip;
    const above = M.checkViewer(Object.assign(base(), { lipHeight: need + 0.01 }), viewer('v', eye), RANGE);
    const below = M.checkViewer(Object.assign(base(), { lipHeight: need - 0.01 }), viewer('v', eye), RANGE);
    assert.equal(above.hidden, true, `eye ${eye} above`);
    assert.equal(below.hidden, false, `eye ${eye} below`);
  });
});

test('no lip needed when the cove floor edge already hides the strip', () => {
  const g = Object.assign(base(), { stripHeight: 0 });
  const r = M.checkViewer(g, viewer('seated', 1200), { min: 500, max: 600 });
  assert.equal(r.noLipNeeded, true);
  assert.equal(r.minLip, 0);
});

test('analyse reports the lip needed for every viewer at once', () => {
  const r = M.analyse(base(), M.DEFAULT_VIEWERS, M.DEFAULT_RANGE);
  const max = Math.max(...r.viewers.map((v) => v.minLip));
  near(r.minLipForAll, max);
});

test('ceiling hit: straight-up strip lands directly above its centre', () => {
  const g = Object.assign(base(), { stripAngle: 0 });
  const r = M.traceRay(g, 0);
  assert.equal(r.hits, 'ceiling');
  near(r.x, -(g.setback + g.stripWidth / 2));
  near(r.y, g.ceilingHeight);
});

test('ceiling hit: default 15 degree tilt lands just behind the lip', () => {
  const g = base();
  const b = M.beam(g);
  const src = { x: -46, y: 2298 };
  assert.deepEqual(plain(b.source), src);
  assert.equal(b.center.hits, 'ceiling');
  near(b.center.x, -46 + 142 * Math.tan(15 * Math.PI / 180));
});

test('rays toward the room can be blocked by the lip', () => {
  const blocked = M.traceRay(base(), 45); // crosses the lip plane at 2344, below the lip top at 2365
  assert.equal(blocked.hits, 'lip');
  near(blocked.y, 2344);
  const clear = M.traceRay(Object.assign(base(), { lipHeight: 40 }), 45);
  assert.equal(clear.hits, 'ceiling');
  near(clear.x, -46 + 142);
});

test('rays toward the wall hit the back wall in a narrow cove', () => {
  const wall = M.traceRay(base(), -45);
  assert.equal(wall.hits, 'wall');
  near(wall.x, -150);
  near(wall.y, 2298 + 104);
  const wide = M.traceRay(Object.assign(base(), { coveWidth: 300 }), -45);
  assert.equal(wide.hits, 'ceiling');
  near(wide.x, -46 - 142);
  assert.equal(M.traceRay(base(), 90).hits, 'none');
});

test('cutoff ray grazes the lip top and sets the edge of the lit band', () => {
  const g = base();
  near(M.cutoffAngle(g), Math.atan2(46, 67) * 180 / Math.PI);
  const b = M.beam(g);
  assert.equal(b.roomEdge.hits, 'lip'); // 75 degrees is blocked
  assert.equal(b.cutoff.hits, 'ceiling');
  near(b.cutoff.x, -46 + 142 * 46 / 67, 1e-3);
  assert.equal(b.ceilingBand.from, -150); // wall-side edge hits the back wall first
  near(b.ceilingBand.to, b.cutoff.x, 1e-3);
});

test('a lip no higher than the strip does not limit the beam', () => {
  const g = Object.assign(base(), { lipHeight: 5 });
  assert.equal(M.cutoffAngle(g), 90);
  const b = M.beam(Object.assign(g, { beamAngle: 180, stripAngle: 10 }));
  assert.equal(b.cutoff.hits, 'none');
  assert.equal(b.ceilingBand.to, Infinity);
});

test('whole beam blocked: no ceiling band', () => {
  const g = Object.assign(base(), { stripAngle: 80, beamAngle: 10, lipHeight: 140 });
  const b = M.beam(g);
  assert.equal(b.center.hits, 'lip');
  assert.equal(b.ceilingBand, null);
});

test('validation catches impossible sections', () => {
  const fields = (errs) => errs.map((e) => e.field);
  const viewers = [{ id: 'standing', field: 'eyeStanding', eyeHeight: 1600 }];
  assert.deepEqual(plain(M.validate(base(), viewers, RANGE)), []);
  assert.ok(fields(M.validate(Object.assign(base(), { lipHeight: 150 }), viewers, RANGE)).includes('lipHeight'));
  assert.ok(fields(M.validate(Object.assign(base(), { coveWidth: 50 }), viewers, RANGE)).includes('coveWidth'));
  assert.ok(fields(M.validate(Object.assign(base(), { stripAngle: 90 }), viewers, RANGE)).includes('stripAngle'));
  assert.ok(fields(M.validate(base(), [{ id: 's', field: 'eyeStairs', eyeHeight: 2500 }], RANGE)).includes('eyeStairs'));
  assert.ok(fields(M.validate(base(), viewers, { min: 3000, max: 1000 })).includes('distMax'));
  assert.ok(fields(M.validate(Object.assign(base(), { setback: NaN }), viewers, RANGE)).includes('setback'));
});
