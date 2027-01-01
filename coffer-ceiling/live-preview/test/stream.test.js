// The command itself, against a fake controller on this computer: a small web server and a UDP socket.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const dgram = require('node:dgram');
const path = require('node:path');
const { spawn } = require('node:child_process');
const CLI = path.join(__dirname, '..', 'stream.js');

async function fake(change = () => {}) {
  const d = {
    si: { state: { on: true, bri: 64, lor: 0 }, info: { brand: 'WLED', ver: '16.0.1', leds: { count: 70, fps: 42 }, live: false } },
    cfg: { hw: { led: { rgbwm: 255, ins: [{ type: 32, len: 70, rgbwm: 0 }] } }, if: { live: { en: true, mso: false, maxbri: false, 'no-gc': true, offset: 0 } }, nw: { ins: [{ ssid: 'SECRET-NETWORK' }] } },
  };
  change(d);
  const got = [], asked = [];
  const web = http.createServer((q, r) => { asked.push(q.method + ' ' + q.url); r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(q.url === '/json/cfg' ? d.cfg : d.si)); });
  const udp = dgram.createSocket('udp4');
  udp.on('message', (m) => got.push({ at: performance.now(), m }));
  await new Promise((ok) => web.listen(0, '127.0.0.1', ok));
  await new Promise((ok) => udp.bind(0, '127.0.0.1', ok));
  const args = ['--host', '127.0.0.1', '--http-port', String(web.address().port), '--udp-port', String(udp.address().port)];
  return { got, asked, args, close: () => { web.close(); udp.close(); } };
}
function run(args, { signal, when } = {}) {
  const p = spawn(process.execPath, [CLI, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; p.stdout.on('data', (b) => (out += b)); p.stderr.on('data', (b) => (out += b));
  let poll;
  if (signal) poll = setInterval(() => { if (when()) { clearInterval(poll); p.kill(signal); } }, 20);
  return new Promise((ok) => p.on('close', (code) => { clearInterval(poll); setTimeout(() => ok({ code, out }), 100); }));
}
const isStop = ({ m }) => m.length === 2 && m[0] === 3 && m[1] === 0;
const frames = (got) => got.filter(({ m }) => m.length === 2 + 70 * 4 && m[0] === 3 && m[1] === 2);

test('streams full frames at the asked rate, then hands the lights back', async () => {
  const f = await fake();
  const { code, out } = await run([...f.args, '--scene', 'Pool caustics', '--seconds', '4', '--fps', '40']);
  f.close();
  const fr = frames(f.got), fps = (fr.length - 1) / ((fr.at(-1).at - fr[0].at) / 1000);
  assert.equal(code, 0, out);
  assert.ok(fps > 37 && fps < 42, 'fps ' + fps);
  assert.ok(isStop(f.got.at(-1)));
  assert.equal(f.got.length, fr.length + f.got.filter(isStop).length, 'nothing else was sent');
  assert.deepEqual([...new Set(f.asked)].sort(), ['GET /json/cfg', 'GET /json/si'], 'only reads settings');
  assert.ok(!out.includes('SECRET-NETWORK'));
});

test('the default is gentle: no channel above a quarter', async () => {
  const f = await fake(); await run([...f.args, '--scene', 'Neon lagoon', '--seconds', '2']); f.close();
  const top = Math.max(...frames(f.got).flatMap(({ m }) => [...m.subarray(2)]));
  assert.ok(top > 5 && top <= 64, 'brightest ' + top);
});

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) test(signal + ' still hands the lights back', async () => {
  const f = await fake();
  const { code } = await run(f.args, { signal, when: () => f.got.length > 20 });
  f.close();
  assert.equal(code, 0); assert.ok(isStop(f.got.at(-1)));
});

test('a stop-worthy setting ends the run before any light data goes out', async () => {
  const f = await fake((d) => { d.cfg.if.live.maxbri = true; });
  const { code, out } = await run([...f.args, '--seconds', '1']); f.close();
  assert.equal(code, 1); assert.match(out, /Force max brightness/); assert.equal(f.got.length, 0);
});

test('a wrong address says so and sends nothing', async () => {
  const f = await fake(); f.close();
  const { code, out } = await run([...f.args, '--seconds', '1']);
  assert.equal(code, 1); assert.match(out, /No answer/); assert.equal(f.got.length, 0);
});

test('--check reads the settings and sends no light data', async () => {
  const f = await fake(); const { code, out } = await run([...f.args, '--check']); f.close();
  assert.equal(code, 0); assert.match(out, /70 pixels/); assert.equal(f.got.length, 0);
});

test('--cycle moves through the field effects', async () => {
  const f = await fake(); const { out } = await run([...f.args, '--cycle', '1', '--seconds', '3.5']); f.close();
  assert.ok((out.match(/^Showing /gm) || []).length >= 3, out);
});

test('bad options are refused before anything is sent', async () => {
  for (const [args, want] of [[[], /--host/], [['--host', 'x', '--brightness', '900'], /brightness/], [['--host', 'x', '--fps', '0'], /fps/], [['--host', 'x', '--start', 'Q'], /start/], [['--host', 'x', '--scene', 'nope'], /No scene/], [['--host', 'x', '--wat'], /wat/]]) {
    const { code, out } = await run(args); assert.equal(code, 1, args.join(' ')); assert.match(out, want); assert.doesNotMatch(out, /at .*\.js:\d+/);
  }
});

test('--list names every scene without an address', async () => {
  const { code, out } = await run(['--list']);
  assert.equal(code, 0); assert.match(out, /Pool caustics/); assert.match(out, /Two-body orbit/);
});
