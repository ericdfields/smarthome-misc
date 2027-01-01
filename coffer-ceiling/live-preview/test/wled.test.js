// Packets and the settings check.
const test = require('node:test');
const assert = require('node:assert/strict');
const { framePacket, stopPacket, review } = require('../wled');

test('a frame is a DRGBW packet: protocol 3, two-second timeout, four bytes a pixel', () => {
  const p = framePacket(Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8]));
  assert.deepEqual([...p], [3, 2, 1, 2, 3, 4, 5, 6, 7, 8]);
});
test('the stop packet has a timeout of zero, which hands the lights back', () => assert.deepEqual([...stopPacket()], [3, 0]));

const good = () => ({
  si: { state: { on: true, bri: 64, lor: 0 }, info: { brand: 'WLED', ver: '16.0.1', leds: { count: 70, fps: 42 }, live: false } },
  cfg: { hw: { led: { rgbwm: 255, cr: false, ins: [{ type: 32, len: 70, rgbwm: 0 }] } }, if: { live: { en: true, mso: false, maxbri: false, 'no-gc': true, offset: 0 } } },
});
const text = (d) => review(d, 70).map((w) => w.text).join('\n');

test('good settings give no warnings', () => assert.deepEqual(review(good(), 70), []));
test('something that is not WLED is a stop', () => { const w = review({ si: { hello: 1 }, cfg: null }, 70); assert.ok(w[0].stop); });
test('settings that could not be read are not reported as wrong', () => { const d = good(); d.cfg = null; assert.deepEqual(review(d, 70), []); });
for (const [what, change, want] of [
  ['too few pixels', (d) => { d.si.info.leds.count = 30; }, /30 pixels.*70/],
  ['wrong strip type', (d) => { d.cfg.hw.led.ins[0].type = 22; }, /WS2805/],
  ['live data off', (d) => { d.cfg.if.live.en = false; }, /Receive UDP realtime/],
  ['override on', (d) => { d.si.state.lor = 2; }, /override/],
  ['forced full brightness', (d) => { d.cfg.if.live.maxbri = true; }, /Force max brightness/],
  ['main segment only', (d) => { d.cfg.if.live.mso = true; }, /Use main segment only/],
  ['double gamma', (d) => { d.cfg.if.live['no-gc'] = false; }, /Disable realtime gamma correction/],
  ['pixel offset', (d) => { d.cfg.if.live.offset = 3; }, /Realtime LED offset/],
  ['automatic white on an output', (d) => { d.cfg.hw.led.ins[0].rgbwm = 1; }, /Auto-calculate white/],
  ['automatic white for all outputs', (d) => { d.cfg.hw.led.rgbwm = 2; }, /Auto-calculate white/],
  ['another sender', (d) => { d.si.info.live = true; }, /already/],
]) test('warns about ' + what, () => { const d = good(); change(d); assert.match(text(d), want); });
test('forced full brightness and a stream that cannot show are stops', () => {
  for (const f of [(d) => { d.cfg.if.live.maxbri = true; }, (d) => { d.cfg.if.live.en = false; }, (d) => { d.si.state.lor = 2; }]) { const d = good(); f(d); assert.ok(review(d, 70).some((w) => w.stop)); }
});
