// Headless checks for Cove.html: solar math, the Open-Meteo request, and saved-scene loading.
const fs = require('fs');
const assert = require('assert');
const html = fs.readFileSync(__dirname + '/../Cove.html', 'utf8');
const js = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
const cut = (from, to) => { const a = js.indexOf(from), b = js.indexOf(to, a); assert(a >= 0 && b > a, 'missing ' + from); return js.slice(a, b); };
let bad = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) bad++; };

// 1. Solar altitude for Baltimore against expected values from the NOAA method (within 1 degree; sunrise and sunset sit near -0.8).
const sky = new Function('localStorage', cut('const skyLat', 'const skylab') + 'return {sunAt};')({ getItem: () => null });
const alt = (iso) => sky.sunAt(Date.parse(iso)).alt;
const cases = [
  ['2026-12-15T17:03:00Z', 27.5, 'Dec 15 solar noon'],
  ['2026-06-21T17:08:00Z', 74.2, 'Jun 21 solar noon'],
  ['2026-12-15T12:20:00Z', -0.8, 'Dec 15 sunrise'],
  ['2026-06-21T00:37:00Z', -0.8, 'Jun 20 sunset (UTC next day)'],
  ['2026-03-20T05:00:00Z', -50.6, 'Mar 20 local midnight'],
];
for (const [t, want, name] of cases) { const got = alt(t); check(Math.abs(got - want) < 1, `${name}: ${got.toFixed(1)} deg (expected ${want})`); }
check(sky.sunAt(Date.parse('2026-12-15T14:00:00Z')).am === true, 'Dec 15 9 AM counts as morning');
check(sky.sunAt(Date.parse('2026-12-15T20:00:00Z')).am === false, 'Dec 15 3 PM counts as afternoon');

// 2. Open-Meteo request: shape, validation, throttle, fallback.
async function weatherRun(body, opts = {}) {
  const calls = []; let clock = opts.now || Date.parse('2026-12-15T17:05:00Z');
  const store = {};
  const env = {
    localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } },
    document: { hidden: false },
    activeSky: () => true, refreshSky: () => {},
    fetch: async (url) => { calls.push(url); if (body instanceof Error) throw body; return { ok: true, json: async () => body }; },
    AbortController, setTimeout, clearTimeout,
  };
  const src = cut('const skyLat', 'const skylab') + cut('async function requestWeather', 'function refreshSky')
    .replace('const now=skyClock();', 'const now=clock();') +
    'return {requestWeather,get weather(){return weather},get err(){return weatherError}};';
  const f = new Function(...Object.keys(env), 'clock', src);
  const api = f(...Object.values(env), () => clock);
  await api.requestWeather();
  const first = { weather: api.weather, err: api.err };
  if (opts.retry) { clock += opts.retry; await api.requestWeather(opts.force); }
  return { calls, ...first, store };
}
(async () => {
  const at = Math.floor(Date.parse('2026-12-15T17:00:00Z') / 1000);
  const good = { current: { time: at, interval: 900, weather_code: 95, cloud_cover: 100 } };
  let r = await weatherRun(good);
  check(r.calls.length === 1 && /latitude=39\.29&longitude=-76\.61&current=weather_code,cloud_cover&timeformat=unixtime/.test(r.calls[0]), 'request URL asks for current code and cloud cover in unixtime');
  check(r.weather && r.weather.code === 95 && r.weather.cloud === 1 && !r.err, 'thunderstorm reply is accepted');
  check(Object.keys(r.store).length === 1, 'reply is cached in local storage');
  r = await weatherRun({ current: { ...good.current, time: at - 7200 } });
  check(!r.weather && r.err, 'reply two hours old is rejected');
  r = await weatherRun({ current: { ...good.current, cloud_cover: null } });
  check(!r.weather && r.err, 'reply missing cloud cover is rejected');
  r = await weatherRun({});
  check(!r.weather && r.err, 'empty reply falls back to the solar cycle');
  r = await weatherRun(new Error('offline'));
  check(!r.weather && r.err, 'network failure falls back to the solar cycle');
  r = await weatherRun(good, { retry: 30000, force: true });
  check(r.calls.length === 1, 'Refresh within 60 s sends no second request');
  r = await weatherRun(good, { retry: 61000, force: true });
  check(r.calls.length === 2, 'Refresh after 60 s sends a new request');
  r = await weatherRun(good, { retry: 600000 });
  check(r.calls.length === 1, 'automatic refresh waits 15 minutes after a good reply');

  // 3. Saved scenes: bad entries are dropped, old ones get defaults, Outside is not added twice.
  const FX = { aurora: {}, outside: {}, blob: {} };
  const looksSrc = cut('const limits=', 'S.bri=saved.bri');
  const idea = { name: 'Idea', group: 'Party', ranges: { speed: [0, 255] }, segs: [{ fx: 'aurora' }] };
  const load = (saved) => new Function('FX', 'localStorage', 'baseLooks', 'outsideLook', 'ideaLooks', looksSrc + 'return {looks,chosen};')(FX, { getItem: () => JSON.stringify(saved) }, [{ name: 'Base' }], { name: 'Outside', segs: [{ fx: 'outside' }] }, [idea]);
  const ok = { name: 'Mine', ranges: { speed: [0, 255] }, segs: [{ fx: 'aurora' }], value: 40, mode: 'sync', fmode: 'shared', curve: 'line', zone: 0 };
  r = load({ skyVersion: 1, ideasVersion: 2, looks: [ok, { ...ok, name: 'Ghost', segs: [{ fx: 'gone' }] }], index: 1 });
  check(r.looks.length === 1 && r.looks[0].name === 'Mine' && r.chosen === 0, 'scene with an unknown effect is dropped and the index resets');
  r = load({ skyVersion: 1, ideasVersion: 2, looks: [{ name: 'Old', ranges: { sat: [0, 150] }, segs: [{ fx: 'blob' }] }], index: 0 });
  check(r.looks[0].fmode === 'shared' && r.looks[0].curve === 'line' && r.looks[0].value === 50, 'older scene gets default field, curve and value');
  r = load({ ideasVersion: 2, looks: [ok, { ...ok, name: 'Sky', segs: [{ fx: 'outside' }] }], index: 1 });
  check(r.looks.length === 2 && r.chosen === 1, 'pre-Outside save that already has a sky scene gets no second one');
  r = load({ ideasVersion: 2, looks: [ok], index: 0 });
  check(r.looks[0].name === 'Outside' && r.chosen === 1, 'pre-Outside save gains the Outside scene');
  r = load({ looks: 'junk' });
  check(r.looks.length === 2 && r.looks[0].name === 'Base' && r.looks[1].name === 'Idea', 'corrupt storage falls back to the built-in scenes and ideas');
  // 4. Built-in scene ideas: saves from before them gain the missing ones at the end, once.
  r = load({ skyVersion: 1, looks: [ok, { ...ok, name: 'Two' }], index: 1 });
  check(r.looks.length === 3 && r.looks[2].name === 'Idea' && r.looks[2].group === 'Party' && r.chosen === 1, 'save from before the ideas gains them at the end and keeps its chosen scene');
  check(r.looks[2] !== idea, 'the added idea is a copy, so editing it leaves the built-in one alone');
  r = load({ skyVersion: 1, looks: [ok, { ...ok, name: 'Idea' }], index: 0 });
  check(r.looks.length === 2, 'a save that already has a scene with the idea\'s name gets no second one');
  r = load({ skyVersion: 1, ideasVersion: 1, looks: [ok, { ...ok, name: 'Idea' }], index: 0 });
  check(r.looks.length === 2, 'a save with the first twelve ideas gains only the missing ones');
  r = load({ skyVersion: 1, ideasVersion: 1, looks: [ok], index: 0 });
  check(r.looks.length === 2 && r.looks[1].name === 'Idea', 'a save with the first twelve ideas gains the new ones once');
  const loadWith = (saved, ideas) => new Function('FX', 'localStorage', 'baseLooks', 'outsideLook', 'ideaLooks', looksSrc + 'return {looks,chosen};')(FX, { getItem: () => JSON.stringify(saved) }, [{ name: 'Base' }], { name: 'Outside', segs: [{ fx: 'outside' }] }, ideas);
  r = loadWith({ skyVersion: 1, ideasVersion: 1, looks: [ok], index: 0 }, [{ ...idea, name: 'Candlelight' }, idea]);
  check(r.looks.map(l => l.name).join() === 'Mine,Idea', 'a version 1 save where you removed one of the first twelve does not get it back');
  r = load({ skyVersion: 1, ideasVersion: 2, looks: [ok], index: 0 });
  check(r.looks.length === 1, 'a save from after the ideas, where you removed them, stays as you left it');
  check(/JSON\.stringify\(\{skyVersion:1,ideasVersion:2,looks,/.test(html), 'saving marks the save as having the ideas');

  console.log('bad', bad); process.exit(bad ? 1 : 0);
})();
