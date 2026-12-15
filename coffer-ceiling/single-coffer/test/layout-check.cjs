// Headless Chromium check of wall-to-pixel.html at 320, 375 and 1024 px.
// Needs Playwright and its Chromium: npm i -D playwright && npx playwright install chromium
// Run: node coffer-ceiling/single-coffer/test/layout-check.cjs
// Not a node --test file, because it needs a browser that a plain Node install lacks.
const path = require('path');
const { pathToFileURL } = require('url');

let chromium;
try { ({ chromium } = require('playwright')); } catch {
  console.error('Playwright is not installed. Install it with: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}

const PAGE = pathToFileURL(path.join(__dirname, '..', 'wall-to-pixel.html')).href;
const WIDTHS = [320, 375, 1024];
let bad = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) bad++; };

async function overflow(page) {
  // The page clips sideways overflow on <body>. Lift that so overflow can be measured, then find the widest offender.
  return page.evaluate(() => {
    document.body.style.overflowX = 'visible';
    const w = document.documentElement.clientWidth;
    const sw = document.documentElement.scrollWidth;
    let worst = null;
    if (sw > w) {
      for (const el of document.querySelectorAll('body *')) {
        let p = el.parentElement, scrolls = false;
        while (p) { const ox = getComputedStyle(p).overflowX; if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') { scrolls = true; break; } p = p.parentElement; }
        if (scrolls) continue;
        const r = el.getBoundingClientRect();
        if (r.right > w + 0.5 && (!worst || r.right > worst.right)) worst = { right: Math.round(r.right), tag: el.tagName, id: el.id, cls: el.className && el.className.baseVal === undefined ? el.className : '' };
      }
    }
    document.body.style.overflowX = '';
    return { w, sw, worst };
  });
}

(async () => {
  let browser;
  try { browser = await chromium.launch(); } catch (e) {
    console.error('Chromium could not start: ' + e.message.split('\n')[0]);
    process.exit(2);
  }
  for (const width of WIDTHS) {
    for (const motion of ['no-preference', 'reduce']) {
      const ctx = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: motion, isMobile: width < 500, hasTouch: width < 500 });
      const page = await ctx.newPage();
      const errors = [], remote = [];
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', e => errors.push(e.message));
      page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) remote.push(r.url()); });
      const tag = `${width}px, ${motion} motion:`;

      await page.goto(PAGE);
      await page.waitForTimeout(150);
      const o = await overflow(page);
      check(o.sw <= o.w, `${tag} no sideways overflow (scrollWidth ${o.sw}, viewport ${o.w}${o.worst ? `, widest ${o.worst.tag}#${o.worst.id}.${o.worst.cls} to ${o.worst.right}` : ''})`);

      for (const m of ['cutaway', 'separated', 'assembled']) {
        await page.click(`button[data-layers="${m}"]`);
        const s = await page.evaluate(() => ({ mode: document.getElementById('iso').dataset.layers, pressed: [...document.querySelectorAll('button[data-layers]')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.layers), title: document.getElementById('isoTitle').textContent }));
        check(s.mode === m && s.pressed.join() === m && s.title.includes(m === 'cutaway' ? 'cut away' : m), `${tag} Layers switches to ${m}`);
        if (m === 'separated') { const o2 = await overflow(page); check(o2.sw <= o2.w, `${tag} no sideways overflow when separated`); }
      }

      // Controls meet the 44 px target.
      const small = await page.evaluate(() => [...document.querySelectorAll('#chase button, #chase input:not([type=checkbox]), .cta a')].filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect(); return { id: e.id || e.textContent.trim().slice(0, 20), w: r.width, h: r.height }; }).filter(r => r.w < 43.5 || r.h < 43.5));
      check(small.length === 0, `${tag} controls are at least 44 px (${small.map(s => `${s.id} ${Math.round(s.w)}×${Math.round(s.h)}`).join(', ') || 'all'})`);

      // A direct link opens the inspector with those settings.
      await page.goto(PAGE + '#inspect?at=B&position=41&counts=40,37,40,37&rev=0101');
      await page.waitForTimeout(200);
      const ins = await page.evaluate(() => ({
        pos: document.getElementById('posIn').value,
        readout: document.getElementById('readout').textContent,
        focus: document.activeElement && document.activeElement.id,
        top: Math.round(document.getElementById('chase').getBoundingClientRect().top),
        note: document.getElementById('linkNote').hidden,
      }));
      check(ins.pos === '41' && /Driver\s*37 of 37/.test(ins.readout) && /Bytes\s*181–185/.test(ins.readout), `${tag} #inspect opens position 41 on output 2, driver 37, bytes 181–185`);
      check(ins.focus === 'inspectTitle' && ins.top < 200 && ins.note, `${tag} #inspect scrolls to the figure and focuses it with no warning`);

      // A bad link falls back visibly.
      await page.goto(PAGE + '#inspect?position=999&counts=1,x');
      await page.waitForTimeout(150);
      const fb = await page.evaluate(() => ({ note: document.getElementById('linkNote').hidden ? '' : document.getElementById('linkNote').textContent, pos: document.getElementById('posIn').value }));
      check(fb.note.length > 0 && fb.pos === '45', `${tag} a bad link shows a notice and falls back to position 45`);

      // Run chase: reduced motion shows a still comparison at once; otherwise it plays and pauses just past B.
      await page.goto(PAGE);
      await page.click('#ctaRun');
      await page.waitForTimeout(motion === 'reduce' ? 150 : 2600);
      const run = await page.evaluate(() => ({ pos: document.getElementById('posIn').value, cap: document.getElementById('caption').textContent, prev: document.getElementById('isoPrev').getAttribute('visibility') }));
      check(run.pos === '45' && /Paused just past B|still comparison/.test(run.cap) && run.prev === 'visible', `${tag} Run chase ends paused at 45 with the previous light ringed (${run.cap.slice(0, 60)}…)`);

      check(errors.length === 0, `${tag} no console errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
      check(remote.length === 0, `${tag} no network requests${remote.length ? ': ' + remote.join(' ') : ''}`);
      await page.screenshot({ path: path.join(require('os').tmpdir(), `wall-to-pixel-${width}-${motion}.png`), fullPage: false });
      await ctx.close();
    }
  }
  await browser.close();
  console.log(bad ? `${bad} check(s) failed` : 'All layout checks passed');
  process.exit(bad ? 1 : 0);
})();
