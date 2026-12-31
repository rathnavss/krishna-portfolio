// Offline diagnosis: fresh profile, iPhone UA, chromium + webkit, offline navigation.
import { chromium, webkit } from 'playwright';
const BASE = process.argv[2] || 'https://blueprint.freebuff.site/';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
for (const [name, type] of [['chromium', chromium], ['webkit', webkit]]) {
  console.log('\n==== ' + name + ' ====');
  let browser;
  try { browser = await type.launch({ args: name === 'chromium' ? ['--no-sandbox'] : [] }); }
  catch (e) { console.log('LAUNCH FAIL', e.message.split('\n')[0]); continue; }
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, userAgent: UA });
  const p = await ctx.newPage();
  const bad = [];
  p.on('response', r => { const u = r.url(); if (r.status() >= 400 || (r.status() >= 300 && r.status() < 400)) bad.push(r.status() + ' ' + u); });
  p.on('requestfailed', r => bad.push('FAILED ' + r.url() + ' ' + (r.failure() || {}).errorText));
  p.on('pageerror', e => bad.push('PAGEERR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') bad.push('CONSOLE ' + m.text()); });
  try {
    await p.goto(BASE, { waitUntil: 'load', timeout: 30000 });
    await p.waitForTimeout(3500);
    const sw = await p.evaluate(async () => {
      const out = { supported: 'serviceWorker' in navigator, ctrl: !!(navigator.serviceWorker && navigator.serviceWorker.controller), regs: [] };
      try {
        const rs = await navigator.serviceWorker.getRegistrations();
        out.regs = rs.map(r => ({ scope: r.scope, installing: !!r.installing, waiting: !!r.waiting, active: !!r.active, state: r.active && r.active.state }));
      } catch (e) { out.regErr = String(e); }
      try {
        const keys = await caches.keys(); out.caches = [];
        for (const k of keys) { const c = await caches.open(k); const reqs = await c.keys(); out.caches.push({ k, n: reqs.length, urls: reqs.slice(0, 30).map(r => r.url.replace(location.origin, '')) }); }
      } catch (e) { out.cacheErr = String(e); }
      return out;
    });
    console.log('SW', JSON.stringify(sw, null, 1).slice(0, 1800));
    await p.evaluate(async () => { try { await navigator.serviceWorker.ready; } catch (e) {} });
    await p.waitForTimeout(2500);
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(1500);
    const ctrl2 = await p.evaluate(() => ({ ctrl: !!navigator.serviceWorker.controller, caches: null }));
    console.log('after reload', JSON.stringify(ctrl2));
    await ctx.setOffline(true);
    let root = 'ok', study = 'ok';
    try { await p.goto(BASE, { waitUntil: 'load', timeout: 12000 }); await p.waitForSelector('.hero', { timeout: 6000 }); }
    catch (e) { root = 'FAIL ' + e.message.split('\n')[0]; }
    try { await p.goto(BASE + '#/study', { waitUntil: 'load', timeout: 12000 }); await p.waitForSelector('.hub-card', { timeout: 6000 }); }
    catch (e) { study = 'FAIL ' + e.message.split('\n')[0]; }
    const body = await p.locator('body').textContent().catch(() => '');
    console.log('offline root:', root, '| offline #/study:', study, '| body:', body.replace(/\s+/g, ' ').slice(0, 140));
    console.log('bad responses:', bad.length ? bad.slice(0, 12).join(' || ') : 'none');
  } catch (e) { console.log('ERROR', e.message.split('\n')[0]); console.log('bad:', bad.slice(0, 8).join(' || ')); }
  await browser.close();
}
