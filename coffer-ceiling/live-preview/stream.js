#!/usr/bin/env node
// Play the simulator's effects live on a WLED strip. See README.md. Needs Node 18.3 or later, and no packages.
const dgram = require('node:dgram');
const { parseArgs } = require('node:util');
const { Renderer, scenes, findScene, parseCounts } = require('./renderer');
const { framePacket, stopPacket, readSettings, review } = require('./wled');

const HELP = `Play the simulator's effects live on a WLED strip.

  node stream.js --host <controller address> [options]

  --scene <name>       What to show. Default: Color blob. --list names them all.
  --pattern            Show the corner and direction test in place of a scene.
  --brightness <0-100> Percent, on top of WLED's own slider. Default: 25.
  --counts <a,b,c,d>   Pixels on each side, in strip order. Default: 18,17,18,17.
  --ccw                The strip's arrows run counterclockwise as you look at it.
  --start <A-D>        Corner where the data enters: A top left, B top right, C bottom right, D bottom left.
                       Default: A, or B with --ccw.
  --fps <1-60>         Frames a second. Default: 40.
  --gamma <0.5-3>      Default: 2.2.
  --cycle <seconds>    Move to the next scene of the same kind this often.
  --seconds <n>        Stop by itself after n seconds.
  --check              Read WLED's settings, say what to change, and send no colors.
  --list               Name every scene.

While it runs: n next, p previous, + and - brightness, q stop.`;

function fail(message) { console.error(message); process.exit(1); }

function options() {
  const str = (d) => ({ type: 'string', default: d }), flag = { type: 'boolean', default: false };
  const { values: v } = parseArgs({ options: {
    host: { type: 'string' }, scene: str('Color blob'), pattern: flag, brightness: str('25'), counts: str('18,17,18,17'), ccw: flag, start: { type: 'string' },
    fps: str('40'), gamma: str('2.2'), cycle: { type: 'string' }, seconds: { type: 'string' }, check: flag, list: flag, help: { ...flag, short: 'h' },
    'http-port': str('80'), 'udp-port': str('21324'),
  } });
  const num = (key, lo, hi) => {
    if (v[key] === undefined) return undefined;
    const n = Number(v[key]);
    if (!v[key].trim() || !(n >= lo && n <= hi)) throw new Error(`--${key} must be from ${lo} to ${hi}.`);
    return n;
  };
  const o = { ...v, brightness: num('brightness', 0, 100) / 100, fps: num('fps', 1, 60), gamma: num('gamma', 0.5, 3), cycle: num('cycle', 1, 86400), seconds: num('seconds', 0.1, 86400), httpPort: num('http-port', 1, 65535), udpPort: num('udp-port', 1, 65535) };
  if (v.help || v.list) return o;
  if (!v.host) throw new Error('Pass the controller\'s address with --host. --help shows every option.');
  if (v.start !== undefined) { o.start = v.start.toUpperCase(); if (!/^[A-D]$/.test(o.start)) throw new Error('--start must be A, B, C or D.'); }
  o.counts = parseCounts(v.counts);
  o.scene = findScene(v.scene);
  return o;
}

async function main() {
  let o;
  try { o = options(); } catch (e) { fail(e.message); }
  if (o.help) return console.log(HELP);
  if (o.list) {
    const show = (title, list) => console.log(`${title}\n${list.map((s) => '  ' + s.name).join('\n')}`);
    show('Field effects', scenes().filter((s) => s.field));
    return show('Other scenes', scenes().filter((s) => !s.field));
  }

  const pixels = o.counts.reduce((a, b) => a + b);
  let settings;
  try { settings = await readSettings(o.host, o.httpPort); } catch (e) { fail(`No answer from WLED at that address (${e.code || e.message}). Nothing was sent. Check the address and that this computer is on the same network.`); }
  const notes = review(settings, pixels), { info, state } = settings.si;
  if (info && info.leds) console.log(`WLED ${info.ver}, ${info.leds.count} pixels, slider at ${Math.round((state.bri / 255) * 100)}%.`);
  if (!settings.cfg) console.log('WLED did not share its settings page, so only the pixel count was checked.');
  for (const n of notes) console.log((n.stop ? 'Stop: ' : 'Check: ') + n.text);
  if (notes.some((n) => n.stop)) fail('Nothing was sent.');
  if (o.check) return console.log(notes.length ? 'No colors were sent.' : 'Settings look right. No colors were sent.');

  const r = new Renderer(o);
  const sock = dgram.createSocket('udp4');
  let ending = false, sendError = null, timer, sent = 0;
  const send = (packet) => new Promise((ok) => sock.send(packet, o.udpPort, o.host, (e) => { if (e && !sendError) sendError = e; ok(); }));

  const say = () => {
    const white = !o.pattern && (r.segWhite.some((w) => w > 0) || r.white[r.scene.preset.seg.fx]);
    console.log(o.pattern ? 'Showing the test pattern: red, green, blue and yellow start the four sides, magenta is the last pixel, and a white dot walks along the strip.'
      : `Showing ${r.scene.name}.${white ? ' Its white will look neutral: WLED mixes warm and cool evenly for live colors.' : ''}`);
  };
  if (o.pattern) r.setPattern(); else r.setScene(o.scene);
  const pool = scenes().filter((s) => s.field === o.scene.field);
  let at = pool.indexOf(o.scene);
  const go = (d) => { if (o.pattern) return; at = (at + d + pool.length) % pool.length; r.setScene(pool[at]); say(); };

  const t0 = performance.now(), every = 1000 / o.fps;
  const stop = async (code = 0) => {
    if (ending) return;
    ending = true;
    clearTimeout(timer);
    // Sent three times because UDP can drop a packet. If all are lost, WLED still goes back by itself after 2 seconds.
    for (let k = 0; k < 3; k++) { await send(stopPacket()); await new Promise((ok) => setTimeout(ok, 30)); }
    sock.close();
    if (process.stdin.isTTY) process.stdin.setRawMode(false);
    if (sendError) console.error(`Sending failed (${sendError.code || sendError.message}).`);
    console.log(`Stopped after ${sent} frames, ${(sent / ((performance.now() - t0) / 1000)).toFixed(0)} a second. WLED goes back to what it was showing.`);
    process.exit(sendError ? 1 : code);
  };
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => stop());
  for (const s of ['uncaughtException', 'unhandledRejection']) process.on(s, (e) => { console.error(e); stop(1); });

  if (process.stdin.isTTY) {
    process.stdin.setRawMode(true); process.stdin.setEncoding('utf8');
    process.stdin.on('data', (k) => {
      if (k === 'q' || k === '\u0003') return stop();
      if (k === 'n') go(1);
      if (k === 'p') go(-1);
      if (k === '+' || k === '=' || k === '-') {
        r.brightness = Math.min(1, Math.max(0, r.brightness + (k === '-' ? -0.05 : 0.05)));
        console.log(`Brightness ${Math.round(r.brightness * 100)}%.`);
      }
    });
    console.log('n next, p previous, + and - brightness, q stop.');
  }

  say();
  let last = t0, due = t0, turn = t0;
  const tick = () => {
    if (ending) return;
    if (sendError) return stop(1);
    const now = performance.now();
    if (o.seconds && now - t0 >= o.seconds * 1000) return stop();
    if (o.cycle && now - turn >= o.cycle * 1000) { turn = now; go(1); }
    send(framePacket(r.frame(Math.min(0.05, (now - last) / 1000)))); // the page limits a slow frame the same way
    sent++; last = now;
    due += every;
    if (due < now) due = now; // fell behind: carry on from here, don't rush to catch up
    timer = setTimeout(tick, Math.max(0, due - performance.now()));
  };
  tick();
}

main();
