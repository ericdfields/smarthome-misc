// Talking to WLED: the live-color packets, and a read-only look at its settings.
// Checked against the WLED 16.0.1 source: wled00/udp.cpp, FX_fcn.cpp, bus_manager.cpp and cfg.cpp.
const http = require('node:http');

// WLED's own UDP realtime format (https://kno.wled.ge/interfaces/udp-realtime/), protocol 3, DRGBW:
// [3, seconds to wait after the last packet, then red, green, blue, white for each pixel].
const TIMEOUT_S = 2;
function framePacket(bytes) {
  const p = Buffer.allocUnsafe(2 + bytes.length);
  p[0] = 3; p[1] = TIMEOUT_S; p.set(bytes, 2);
  return p;
}
// A wait of zero ends live mode at once, and WLED goes back to what it was showing.
const stopPacket = () => Buffer.from([3, 0]);

function getJson(host, port, url, ms = 4000) {
  return new Promise((ok, fail) => {
    const req = http.get({ host, port, path: url, timeout: ms }, (res) => {
      let t = '';
      res.setEncoding('utf8');
      res.on('data', (d) => (t += d));
      res.on('end', () => { try { if (res.statusCode !== 200) throw new Error('status ' + res.statusCode); ok(JSON.parse(t)); } catch (e) { fail(e); } });
    });
    req.on('timeout', () => req.destroy(new Error('timed out')));
    req.on('error', fail);
  });
}
// Reads only. /json/cfg may be locked by a PIN, so a failure there is not an error.
async function readSettings(host, port) {
  const si = await getJson(host, port, '/json/si');
  const cfg = await getJson(host, port, '/json/cfg').catch(() => null);
  return { si, cfg };
}

// What would stop the stream or spoil the colors. { text, stop } where stop means don't send.
function review({ si, cfg }, pixels) {
  const w = [], add = (stop, text) => w.push({ stop, text });
  const info = si && si.info, state = (si && si.state) || {};
  if (!info || !info.leds) return [{ stop: true, text: 'This address answered, but not like WLED.' }];
  const n = info.leds.count;
  if (n !== pixels) add(false, `WLED is set to ${n} pixels and this run sends ${pixels}. Set the length in Config > LED & Hardware, or pass the right --counts.`);
  if (info.live) add(false, 'WLED is already showing live colors from another sender.');
  if (state.lor) add(true, 'The live override is on, so WLED will ignore the stream. Turn it off in the WLED app, or restart the board.');
  const led = cfg && cfg.hw && cfg.hw.led, live = cfg && cfg.if && cfg.if.live;
  if (live) {
    if (live.en === false) add(true, 'Live data is off. Tick "Receive UDP realtime" in Config > Sync Interfaces.');
    if (live.maxbri) add(true, 'Untick "Force max brightness" in Config > Sync Interfaces. It ignores the WLED brightness slider.');
    if (live.mso) add(false, 'Untick "Use main segment only" in Config > Sync Interfaces, or only that segment changes.');
    if (live['no-gc'] === false) add(false, 'Tick "Disable realtime gamma correction" in Config > Sync Interfaces, or run with --gamma 1. Now it is applied twice.');
    if (live.offset) add(false, `"Realtime LED offset" is ${live.offset} in Config > Sync Interfaces. Set it to 0, or the corners move.`);
  }
  if (led) {
    const outs = led.ins || [];
    if (outs.some((o) => o.type !== 32)) add(false, 'An output is not set to WS2805 RGBCCT in Config > LED & Hardware.');
    if (led.rgbwm < 5 ? led.rgbwm > 0 : outs.some((o) => o.rgbwm)) add(false, 'Set "Auto-calculate white" to None in Config > LED & Hardware, or WLED adds white to the colors.');
  }
  return w;
}

module.exports = { framePacket, stopPacket, readSettings, review };
