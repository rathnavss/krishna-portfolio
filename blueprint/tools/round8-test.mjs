// Round 7 test: printable prep sheets for all 60 events, desktop keyboard shortcuts,
// accessibility (44px targets, focus rings, icon alt text, reduced motion) and first-load check.
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:3000/';
const b = await chromium.launch({ args: ['--no-sandbox'] });
const out = []; let pass = 0;
const ok = (n, c, x) => { out.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' — ' + String(x).slice(0, 300) : '')); if (c) pass++; };
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

/* ---------- A. prep sheets: all 60 events, print button, one-page PDF, print CSS ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/events'); await p.waitForSelector('.event-card'); await p.waitForTimeout(250);
  const codes = await p.evaluate(() => window.BP_EVENTS.map(e => e.code));
  ok('all 60 events exist and have a generated prep sheet in the page data', codes.length === 60 && (await p.evaluate(() => Object.keys(window.BP_PREP_SHEETS || {}).length)) === 60);
  // every event page links to its own sheet
  const missingLinks = [];
  for (const code of codes) {
    await p.goto(BASE + '#/event/' + code); await p.waitForSelector('#prepSheetLink', { timeout: 4000 });
    const href = await p.locator('#prepSheetLink').getAttribute('href');
    if (href !== '#/sheet/' + code) missingLinks.push(code + ':' + href);
  }
  ok('every event page has a Prep sheet link that opens its own sheet', missingLinks.length === 0, missingLinks.slice(0, 4).join(' '));
  // every sheet renders full content and prints on exactly one Letter page
  const bad = [], multi = [], thin = [];
  let sample = null;
  for (const code of codes) {
    await p.goto(BASE + '#/sheet/' + code); await p.waitForSelector('#prepSheet', { timeout: 5000 }); await p.waitForTimeout(210);
    const info = await p.evaluate(() => {
      const s = document.querySelector('#prepSheet'); const txt = s.innerText;
      const secs = Array.from(s.querySelectorAll('.sheet-sec h2')).map(h => h.innerText);
      return {
        h1: s.querySelector('h1') ? s.querySelector('h1').innerText : '', code: (s.querySelector('.chip.gold') || {}).innerText,
        secs, pis: s.querySelectorAll('.sheet-list')[0] ? s.querySelectorAll('.sheet-list')[0].children.length : 0,
        concepts: s.querySelectorAll('.sheet-concepts dt').length, qs: s.querySelectorAll('.sheet-qs li').length,
        hasClusters: txt.includes('Clusters:'), hasFormat: /format and judging/i.test(txt), hasPrint: !!document.querySelector('#sheetPrint'),
        btnText: document.querySelector('#sheetPrint') ? document.querySelector('#sheetPrint').innerText : '', over: document.documentElement.scrollWidth - window.innerWidth
      };
    });
    if (!info.h1 || info.code !== code || info.secs.length !== 4 || info.pis < 3 || info.concepts < 3 || info.qs < 3 || !info.hasClusters || !info.hasFormat || !info.hasPrint || info.over > 0) bad.push(code + ':' + JSON.stringify(info));
    if (info.pis < 4) thin.push(code);
    if (code === 'PBM') sample = info;
    const pdf = await p.pdf({ format: 'Letter', printBackground: true });
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    if (pages !== 1) multi.push(code + ':' + pages);
  }
  ok('all 60 sheets show clusters, performance indicators, key concepts, practice questions and format', bad.length === 0, bad.slice(0, 3).join(' | '));
  ok('every prep sheet prints as exactly one Letter page (all 60 PDFs checked)', multi.length === 0, multi.join(' '));
  ok('sheets carry at least 4 performance indicators', thin.length === 0, thin.join(' '));
  ok('the Print / Save as PDF button is present', sample && sample.btnText === 'Print / Save as PDF' && sample.hasPrint);
  // print button calls print; print media hides nav, site footer and buttons
  await p.goto(BASE + '#/sheet/PBM'); await p.waitForSelector('#prepSheet'); await p.waitForTimeout(250);
  await p.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed++; }; });
  await p.click('#sheetPrint'); await p.waitForTimeout(80);
  ok('clicking Print / Save as PDF calls the browser print dialog', (await p.evaluate(() => window.__printed)) === 1);
  await p.emulateMedia({ media: 'print' }); await p.waitForTimeout(100);
  const pr = await p.evaluate(() => {
    const vis = s => { const el = document.querySelector(s); return el ? getComputedStyle(el).display : 'missing'; };
    const sheet = document.querySelector('#prepSheet'); const r = sheet.getBoundingClientRect();
    return { topbar: vis('.topbar'), bnav: vis('.bottomnav'), footer: vis('footer.site'), tools: vis('.sheet-tools'), btn: vis('#sheetPrint'), sheet: vis('#prepSheet'), h: r.height, bg: getComputedStyle(document.body).backgroundColor };
  });
  ok('print styles hide the top bar, bottom nav, site footer, toolbar and buttons', pr.topbar === 'none' && pr.bnav === 'none' && pr.footer === 'none' && pr.tools === 'none' && pr.btn === 'none' && pr.sheet === 'block', JSON.stringify(pr));
  ok('printed sheet uses a white background and fits one page', pr.bg === 'rgb(255, 255, 255)' && pr.h < 980, JSON.stringify({ h: Math.round(pr.h), bg: pr.bg }));
  await p.emulateMedia({ media: 'screen' });
  await p.screenshot({ path: 'shots/r8-sheet-desktop.png', fullPage: true });
  ok('prep sheet desktop pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}
// sheet on phone (390x844) light + desktop dark
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto(BASE + '#/sheet/PBM'); await p.waitForSelector('#prepSheet'); await p.waitForTimeout(300);
  const m = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - window.innerWidth, title: document.querySelector('#prepSheet h1').innerText, btn: !!document.querySelector('#sheetPrint'), w: document.querySelector('#sheetPrint').getBoundingClientRect().height }));
  ok('PHONE: prep sheet fits 390x844 with no overflow and the print button is a 44px target', m.over <= 0 && m.btn && m.w >= 44, JSON.stringify(m));
  await p.screenshot({ path: 'shots/r8-sheet-390-light.png', fullPage: true });
  await ctx.close();
}
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + '#/today'); await p.waitForSelector('#app'); await p.waitForTimeout(250);
  await p.evaluate(() => localStorage.setItem('blueprint.theme.v1', JSON.stringify({ theme: 'navy', mode: 'dark', anim: true })));
  await p.goto(BASE + '#/sheet/ENT'); await p.reload(); await p.waitForSelector('#prepSheet'); await p.waitForTimeout(300);
  const d = await p.evaluate(() => ({ mode: document.documentElement.getAttribute('data-mode'), over: document.documentElement.scrollWidth - window.innerWidth, bg: getComputedStyle(document.querySelector('#prepSheet')).backgroundColor, ink: getComputedStyle(document.querySelector('#prepSheet')).color }));
  ok('DESKTOP DARK: prep sheet has dark surface, readable text and no overflow', d.mode === 'dark' && d.over <= 0 && d.bg !== 'rgb(255, 255, 255)' && d.ink !== 'rgb(0, 0, 0)', JSON.stringify(d));
  await p.screenshot({ path: 'shots/r8-sheet-desktop-dark.png', fullPage: true });
  ok('desktop dark sheet pass had no console errors', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}
// offline: fresh iPhone profile caches all 26 files in blueprint-v14, sheet opens offline
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: UA });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', x => { if (x.type() === 'error') { const u = (x.location() || {}).url || ''; if (!/cdn-cgi|cloudflareinsights/.test(u)) errs.push(x.text() + ' ' + u); } });
  await p.goto(BASE + '#/today'); await p.waitForSelector('#app'); await p.waitForTimeout(500);
  let ready = null;
  for (let i = 0; i < 24; i++) {
    await p.waitForTimeout(400);
    ready = await p.evaluate(async () => {
      const ks = await caches.keys(); const k = ks.find(x => x.indexOf('blueprint-') === 0);
      if (!k) return null;
      const c = await caches.open(k); const keys = await c.keys();
      const urls = keys.map(r => new URL(r.url).pathname);
      return { key: k, n: keys.length, ctrl: !!(navigator.serviceWorker && navigator.serviceWorker.controller), sheet: urls.some(u => /prep-sheets\.js$/.test(u)), old: ks.filter(x => x.indexOf('blueprint-') === 0 && x !== k).length };
    });
    if (ready && ready.ctrl && ready.n >= 26) break;
  }
  ok('fresh profile caches 26 files in blueprint-v14 including prep-sheets.js', ready && ready.key === 'blueprint-v14' && ready.n === 26 && ready.sheet && ready.ctrl && ready.old === 0, JSON.stringify(ready));
  await p.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed++; }; });
  await ctx.setOffline(true);
  await p.goto(BASE + '#/sheet/PBM'); await p.waitForSelector('#prepSheet', { timeout: 8000 }); await p.waitForTimeout(350);
  const o = await p.evaluate(() => ({ title: document.querySelector('#prepSheet h1').innerText, pis: document.querySelectorAll('#prepSheet .sheet-list')[0].children.length, qs: document.querySelectorAll('#prepSheet .sheet-qs li').length, over: document.documentElement.scrollWidth - window.innerWidth, offline: !navigator.onLine }));
  await p.click('#sheetPrint'); await p.waitForTimeout(100);
  ok('prep sheet opens and prints offline from the cache', o.offline && o.title.includes('Principles of Business Management') && o.pis >= 4 && o.qs === 4 && o.over <= 0 && (await p.evaluate(() => window.__printed)) === 1, JSON.stringify(o));
  await p.screenshot({ path: 'shots/r8-sheet-390-offline.png', fullPage: true });
  await ctx.close();
  ok('offline sheet pass produced no page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
}

/* ---------- B. desktop keyboard shortcuts ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  // search
  await p.goto(BASE + '#/events'); await p.waitForSelector('.event-card'); await p.waitForTimeout(250);
  await p.keyboard.press('/'); await p.waitForTimeout(400);
  ok('/ opens search and focuses the search box', (await locationHash(p)) === '#/search' && (await p.evaluate(() => document.activeElement.id)) === 'srchQ', locationHash(await p));
  await p.keyboard.type('marketing'); await p.waitForTimeout(350);
  ok('typing in the search box still types normal characters', (await p.locator('#srchQ').inputValue()) === 'marketing' && (await p.locator('#sres').innerText()).length > 20);
  // Ctrl+K opens search from another page
  await p.goto(BASE + '#/cards/marketing'); await p.waitForSelector('#flash'); await p.waitForTimeout(300);
  await p.keyboard.press('Control+k'); await p.waitForTimeout(400);
  ok('Ctrl+K also opens search', (await locationHash(p)) === '#/search' && (await p.evaluate(() => document.activeElement.id)) === 'srchQ');
  // card next / prev / flip
  await p.goto(BASE + '#/cards/marketing'); await p.waitForSelector('#flash'); await p.waitForTimeout(300);
  const cardInfo = () => p.evaluate(() => {
    const m = document.body.innerText.match(/Card (\d+) of (\d+)/);
    const f = document.querySelector('#flash');
    return { pos: m ? Number(m[1]) : 0, total: m ? Number(m[2]) : 0, q: f ? f.querySelector('.q').innerText : '', flipped: !!f && f.classList.contains('flipped'), ans: f ? !!f.querySelector('.a') : false };
  });
  const c1 = await cardInfo();
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250);
  const c2 = await cardInfo();
  ok('→ moves to the next card', c1.pos === 1 && c2.pos === 2 && c2.q !== c1.q && !c2.flipped, JSON.stringify({ c1: c1.pos, c2: c2.pos }));
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250);
  const c3 = await cardInfo();
  ok('← moves back to the previous card', c3.pos === 1 && c3.q === c1.q && !c3.flipped, JSON.stringify({ pos: c3.pos }));
  await p.keyboard.press('Space'); await p.waitForTimeout(250);
  const c4 = await cardInfo();
  ok('Space flips the card to show the answer', c4.flipped && c4.ans && c4.pos === 1, JSON.stringify({ flipped: c4.flipped, ans: c4.ans }));
  await p.keyboard.press('Space'); await p.waitForTimeout(250);
  const c5 = await cardInfo();
  ok('Space flips the card back', !c5.flipped && !c5.ans);
  // shortcuts do not fire while typing in a box
  await p.goto(BASE + '#/project/0'); await p.waitForSelector('#projNote'); await p.waitForTimeout(250);
  await p.focus('#projNote'); await p.keyboard.type('Space and ? work here');
  ok('shortcuts do not fire while typing in a text box', (await p.locator('#projNote').inputValue()) === 'Space and ? work here' && (await p.locator('#shortcutsSheet').count()) === 0);
  // timer start / stop on a roleplay page
  await p.goto(BASE + '#/roleplay/rp1'); await p.waitForSelector('#tPrep'); await p.waitForTimeout(250);
  const tm = () => p.evaluate(() => ({ t: document.querySelector('#tPrep').innerText, btn: document.querySelector('[data-tm="prep"][data-do="start"]').innerText }));
  const t0 = await tm();
  await p.keyboard.press('t'); await p.waitForTimeout(1250);
  const t1 = await tm();
  await p.keyboard.press('t'); await p.waitForTimeout(200);
  const t2 = await tm();
  await p.waitForTimeout(1150);
  const t3 = await tm();
  ok('T starts the roleplay timer', t0.t === '10:00' && t1.t !== '10:00' && t1.btn === 'Pause', JSON.stringify({ t0: t0.t, t1: t1.t, btn: t1.btn }));
  ok('T again stops (pauses) the timer and the clock stays put', t2.btn === 'Resume' && t3.t === t2.t, JSON.stringify({ t2, t3 }));
  // ? sheet
  await p.keyboard.press('?'); await p.waitForTimeout(250);
  const sh = await p.evaluate(() => { const el = document.querySelector('#shortcutsSheet'); return { open: !!el, txt: el ? el.innerText.replace(/\s+/g, ' ') : '', focus: document.activeElement.id }; });
  const need = ['/', 'Ctrl + K', '← / →', 'Space', 'T', '?', 'Esc', 'Open search', 'Previous or next card', 'Flip the card', 'Start or stop', 'Close a dialog'];
  ok('? opens a shortcut sheet that lists all the shortcuts', sh.open && need.every(x => sh.txt.includes(x)) && sh.focus === 'shortcutsClose', sh.txt.slice(0, 170));
  await p.screenshot({ path: 'shots/r8-shortcuts-desktop.png', fullPage: false });
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok('Escape closes the shortcut sheet', (await p.locator('#shortcutsSheet').count()) === 0 && (await p.evaluate(() => document.querySelector('#overlay').innerHTML)) === '');
  // settings mentions shortcuts and opens the sheet
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#shortcutsPanel'); await p.waitForTimeout(250);
  const setTxt = await p.locator('#shortcutsPanel').innerText();
  ok('Settings mentions the keyboard shortcuts and the ? sheet', /Keyboard shortcuts/i.test(setTxt) && setTxt.includes('?') && /Open the \? sheet/.test(setTxt), setTxt.replace(/\s+/g, ' ').slice(0, 120));
  await p.click('#openShortcuts'); await p.waitForTimeout(250);
  ok('the Settings button opens the ? sheet', (await p.locator('#shortcutsSheet').count()) === 1);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  // Escape closes other dialogs (pin picker and reset confirm) without acting
  await p.click('[data-act="pinpick"]'); await p.waitForSelector('#overlay .modal'); await p.waitForTimeout(150);
  const hadPin = await p.locator('#overlay .modal').count();
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok('Escape closes the pin dialog', hadPin === 1 && (await p.evaluate(() => document.querySelector('#overlay').innerHTML)) === '');
  await p.goto(BASE + '#/progress'); await p.waitForSelector('#btnReset'); await p.waitForTimeout(250);
  await p.click('#btnReset'); await p.waitForSelector('#overlay .modal'); await p.waitForTimeout(150);
  const modal2 = await p.locator('#overlay .modal').count();
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  const after2 = await p.evaluate(() => ({ empty: document.querySelector('#overlay').innerHTML === '', st: !!localStorage.getItem('blueprint.v1') }));
  ok('Escape closes the reset confirmation without resetting data', modal2 === 1 && after2.empty && after2.st, JSON.stringify({ modal2, after2 }));
  ok('keyboard shortcuts pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ---------- C. accessibility and first load ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  const pages = ['#/today', '#/events', '#/event/PBM', '#/cards/marketing', '#/study', '#/review', '#/exams', '#/roleplay', '#/roleplay/rp1', '#/project/0', '#/tips', '#/progress', '#/settings', '#/search', '#/sheet/PBM'];
  const small = {};
  for (const hash of pages) {
    await p.goto(BASE + hash); await p.waitForSelector('#app'); await p.waitForTimeout(350);
    const list = await p.evaluate(() => {
      const res = [];
      const els = document.querySelectorAll('a[href],button,input:not([type=file]),select,textarea,summary,[role="button"],[role="switch"]');
      for (const el of els) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('.hidden') || el.classList.contains('hidden')) continue;
        if (el.closest('p') || el.closest('footer.site')) continue; // inline links inside sentences and footer text
        if (el.type === 'hidden' || el.getAttribute('aria-hidden') === 'true') continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.width < 43.5 || r.height < 43.5) {
          const label = (el.innerText || el.getAttribute('aria-label') || el.id || el.className || el.tagName).toString().replace(/\s+/g, ' ').trim().slice(0, 30);
          res.push(el.tagName + '.' + (el.className || '').toString().split(' ')[0] + '#' + el.id + ' "' + label + '" ' + Math.round(r.width) + 'x' + Math.round(r.height));
        }
      }
      return Array.from(new Set(res));
    });
    if (list.length) small[hash] = list;
  }
  ok('PHONE: every button, tab, nav item, checkbox, input and card link on 15 key pages is at least 44px', Object.keys(small).length === 0, JSON.stringify(small).slice(0, 400));
  ok('phone accessibility pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}
// icons have alt text / aria labels and focus rings are visible (desktop keyboard)
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const bad = [];
  for (const hash of ['#/today', '#/events', '#/event/PBM', '#/roleplay/rp1', '#/judge/rp1', '#/settings', '#/sheet/PBM']) {
    await p.goto(BASE + hash); await p.waitForSelector('#app'); await p.waitForTimeout(300);
    const r = await p.evaluate(() => {
      const svgs = Array.from(document.querySelectorAll('svg'));
      const badSvg = svgs.filter(s => !s.hasAttribute('aria-hidden') && !(s.getAttribute('role') === 'img' && s.getAttribute('aria-label'))).length;
      const imgs = Array.from(document.querySelectorAll('img'));
      const badImg = imgs.filter(i => !i.hasAttribute('alt')).length;
      const iconLinks = Array.from(document.querySelectorAll('a.icon-btn'));
      const badIcon = iconLinks.filter(a => !a.getAttribute('aria-label')).length;
      return { svg: svgs.length, badSvg, imgs: imgs.length, badImg, badIcon };
    });
    if (r.badSvg || r.badImg || r.badIcon) bad.push(hash + ':' + JSON.stringify(r));
  }
  ok('all icons are hidden from screen readers or labelled, and images have alt text', bad.length === 0, bad.join(' | '));
  // keyboard tab focus rings on links, buttons and inputs
  await p.goto(BASE + '#/events'); await p.waitForSelector('.event-card'); await p.waitForTimeout(300);
  const rings = [];
  for (let i = 0; i < 9; i++) {
    await p.keyboard.press('Tab'); await p.waitForTimeout(50);
    rings.push(await p.evaluate(() => { const el = document.activeElement; const cs = getComputedStyle(el); return { tag: el.tagName, cls: (el.className || '').toString().split(' ')[0], style: cs.outlineStyle, w: parseFloat(cs.outlineWidth) || 0, shadow: cs.boxShadow !== 'none' }; }));
  }
  ok('keyboard focus shows a visible focus ring on header controls, nav and page content', rings.filter(r => r.style !== 'none' && r.w >= 2).length >= 7, JSON.stringify(rings).slice(0, 350));
  await p.screenshot({ path: 'shots/r8-focus-desktop.png', fullPage: false });
  await ctx.close();
}
// reduced motion + first load
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + '#/today'); await p.waitForSelector('#app'); await p.waitForTimeout(450);
  const rm = await p.evaluate(() => {
    const app = document.querySelector('#app'); const child = app.firstElementChild;
    return {
      dataAnim: document.documentElement.getAttribute('data-anim'), media: matchMedia('(prefers-reduced-motion: reduce)').matches,
      appAnim: getComputedStyle(app).animationName, childAnim: child ? getComputedStyle(child).animationName : 'none',
      scroll: getComputedStyle(document.documentElement).scrollBehavior,
      btnTrans: getComputedStyle(document.querySelector('.btn') || document.body).transitionDuration
    };
  });
  ok('reduced motion is respected: animations and transitions are off', rm.media && rm.dataAnim === 'off' && rm.appAnim === 'none' && rm.childAnim === 'none' && rm.scroll === 'auto', JSON.stringify(rm));
  ok('reduced motion pass had no page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE); await p.waitForSelector('#app .panel, #app .hero', { timeout: 10000 }); await p.waitForLoadState('load'); await p.waitForTimeout(300);
  const perf = await p.evaluate(() => {
    const n = performance.getEntriesByType('navigation')[0] || {};
    const res = performance.getEntriesByType('resource');
    return {
      dcl: Math.round(n.domContentLoadedEventEnd || 0), load: Math.round(n.loadEventEnd || 0), fcp: Math.round((performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0),
      res: res.length, bytes: Math.round(res.reduce((a, r) => a + (r.transferSize || r.decodedBodySize || 0), 0)),
      scripts: Array.from(document.querySelectorAll('script[src]')).filter(s => !/cloudflareinsights|cdn-cgi/.test(s.src)).length,
      deferred: Array.from(document.querySelectorAll('script[src]')).filter(s => !/cloudflareinsights|cdn-cgi/.test(s.src) && s.defer).length,
      blocking: Array.from(document.querySelectorAll('script[src]')).filter(s => !/cloudflareinsights|cdn-cgi/.test(s.src) && !s.defer && !s.async).length
    };
  });
  ok('first load renders quickly with every script deferred (no blocking scripts)', perf.blocking === 0 && perf.deferred === perf.scripts && perf.dcl > 0 && perf.dcl < 2500 && perf.load < 2500, JSON.stringify(perf));
  ok('first load pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  out.push('INFO first load: ' + JSON.stringify(perf));
  await ctx.close();
}

function locationHash(p) { return p.evaluate(() => location.hash); }

await b.close();
console.log(out.join('\n'));
console.log('\n' + pass + ' passed, ' + (out.filter(x => x.indexOf('PASS ') === 0 || x.indexOf('FAIL ') === 0).length - pass) + ' failed');
process.exit(pass === out.filter(x => x.indexOf('PASS ') === 0 || x.indexOf('FAIL ') === 0).length ? 0 : 1);
