import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:3000/';
const b = await chromium.launch({ args: ['--no-sandbox'] });
const out = [];
const log = (...x) => { out.push(x.join(' ')); };
// 1. all 60 sheets + PDF pages
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(BASE + '#/events'); await p.waitForSelector('.event-card');
  const codes = await p.evaluate(() => window.BP_EVENTS.map(e => e.code));
  const multi = [], bad = [];
  for (const code of codes) {
    await p.goto(BASE + '#/sheet/' + code); await p.waitForSelector('#prepSheet'); await p.waitForTimeout(80);
    const info = await p.evaluate(() => {
      const s = document.querySelector('#prepSheet');
      const txt = s.innerText;
      return { h1: s.querySelector('h1')?.innerText || '', secs: s.querySelectorAll('.sheet-sec').length, pis: s.querySelectorAll('.sheet-list')[0]?.children.length || 0, concepts: s.querySelectorAll('.sheet-concepts dt').length, qs: s.querySelectorAll('.sheet-qs li').length, cl: txt.includes('Clusters:'), btn: !!document.querySelector('#sheetPrint') };
    });
    if (!info.h1 || info.secs !== 4 || info.pis < 3 || info.concepts < 3 || info.qs < 3 || !info.cl || !info.btn) bad.push(code + ':' + JSON.stringify(info));
    const pdf = await p.pdf({ format: 'Letter', printBackground: true });
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    if (pages !== 1) multi.push(code + ':' + pages);
  }
  log('sheets checked', codes.length, 'bad', bad.length, bad.slice(0, 3).join(' | '), 'multi-page', multi.length, multi.slice(0, 8).join(' '));
  await ctx.close();
}
// 2. tap target audit at 390
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const pages = ['#/today', '#/events', '#/event/PBM', '#/cards/marketing', '#/study', '#/review', '#/exams', '#/roleplay', '#/roleplay/rp1', '#/project/0', '#/tips', '#/progress', '#/settings', '#/search', '#/sheet/PBM'];
  const report = {};
  for (const hash of pages) {
    await p.goto(BASE + hash); await p.waitForSelector('#app'); await p.waitForTimeout(350);
    const small = await p.evaluate(() => {
      const out = [];
      const els = document.querySelectorAll('a[href],button,input:not([type=file]),select,textarea,summary,[role="button"],[role="switch"]');
      for (const el of els) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('.hidden') || el.classList.contains('hidden')) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.width < 43.5 || r.height < 43.5) {
          const label = (el.innerText || el.getAttribute('aria-label') || el.id || el.className || el.tagName).toString().replace(/\s+/g, ' ').trim().slice(0, 34);
          out.push((el.tagName + '.' + (el.className || '').toString().split(' ')[0] + '#' + el.id + ' "' + label + '" ' + Math.round(r.width) + 'x' + Math.round(r.height)));
        }
      }
      return Array.from(new Set(out));
    });
    if (small.length) report[hash] = small.slice(0, 12);
  }
  log('small targets:', JSON.stringify(report, null, 1).slice(0, 4000));
  await ctx.close();
}
// 3. a11y checks
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  for (const hash of ['#/today', '#/events', '#/event/PBM', '#/roleplay/rp1', '#/settings', '#/sheet/PBM']) {
    await p.goto(BASE + hash); await p.waitForSelector('#app'); await p.waitForTimeout(250);
    const r = await p.evaluate(() => {
      const svgs = Array.from(document.querySelectorAll('svg'));
      const badSvg = svgs.filter(s => !s.hasAttribute('aria-hidden') && !s.hasAttribute('aria-label') && s.getAttribute('role') !== 'img').length;
      const imgs = Array.from(document.querySelectorAll('img'));
      const badImg = imgs.filter(i => !i.hasAttribute('alt')).length;
      return { svg: svgs.length, badSvg, imgs: imgs.length, badImg };
    });
    log('a11y', hash, JSON.stringify(r));
  }
  // focus ring
  await p.goto(BASE + '#/events'); await p.waitForSelector('.event-card'); await p.waitForTimeout(250);
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
  const f = await p.evaluate(() => { const el = document.activeElement; const cs = getComputedStyle(el); return { tag: el.tagName, cls: el.className, outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor, boxShadow: cs.boxShadow.slice(0, 60) }; });
  log('focus ring:', JSON.stringify(f));
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#themePick'); await p.waitForTimeout(200);
  await p.keyboard.press('Tab');
  // reduced motion
  await ctx.close();
  const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const p2 = await ctx2.newPage();
  await p2.goto(BASE + '#/today'); await p2.waitForSelector('#app'); await p2.waitForTimeout(400);
  const rm = await p2.evaluate(() => ({ anim: document.documentElement.getAttribute('data-anim'), viewAnim: getComputedStyle(document.querySelector('#app')).animationName, cardAnim: document.querySelector('#app > *') ? getComputedStyle(document.querySelector('#app > *')).animationName : '', media: matchMedia('(prefers-reduced-motion: reduce)').matches }));
  log('reduced motion:', JSON.stringify(rm));
  // load metrics
  const nav = await p2.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), res: performance.getEntriesByType('resource').length, bytes: Math.round(performance.getEntriesByType('resource').reduce((a, r) => a + (r.transferSize || r.decodedBodySize || 0), 0)) }; });
  log('load metrics:', JSON.stringify(nav));
  await ctx2.close();
}
await b.close();
console.log(out.join('\n'));
