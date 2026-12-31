// Live checks for round 3: offline v9 on a fresh iPhone profile, worker AI routes, judge flow, footer.
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'https://blueprint.freebuff.site/';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const b = await chromium.launch({ args: ['--no-sandbox'] });
const out = []; let pass = 0;
async function drive(p, answers, max = 8) {
  let i = 0;
  for (let g = 0; g < 48; g++) {
    if (await p.locator('#jContinue').count()) { await p.click('#jContinue'); await p.waitForTimeout(300); continue; }
    if (await p.locator('#jScore').count()) { await p.click('#jScore'); await p.waitForSelector('.judge-score', { timeout: 12000 }); await p.waitForTimeout(450); return i; }
    if (await p.locator('#jAns').count()) { if (i >= max) throw new Error('drive: too many answers'); await p.fill('#jAns', answers[i % answers.length]); await p.waitForTimeout(60); await p.click('#jNext'); await p.waitForTimeout(430); i++; continue; }
    await p.waitForTimeout(120);
  }
  throw new Error('drive: stuck');
}
const ok = (n, c, x) => { out.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' — ' + String(x).slice(0, 240) : '')); if (c) pass++; };

// 1. worker routes
{
  const st = await fetch(BASE + 'api/ai-status').then(r => r.json()).catch(e => ({ err: String(e) }));
  ok('live /api/ai-status answers (AI off until a key is added)', st && st.ai === false, JSON.stringify(st));
  const jr = await fetch(BASE + 'api/judge', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ roleplay: { indicators: ['a'] }, qa: [{ q: 'q', a: 'answer' }] }) });
  const jj = await jr.json().catch(() => ({}));
  ok('live /api/judge says AI is not on yet (503)', jr.status === 503 && jj.ai === false && String(jj.error).includes('not turned on'), jr.status + ' ' + JSON.stringify(jj));
  const offp = await fetch(BASE + 'offline.html');
  ok('live /offline.html is served', offp.status === 200 && (await offp.text()).includes('Blueprint is offline'));
}

// 2. fresh iPhone profile: install, offline navigations, settings status
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, userAgent: UA });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', x => { if (x.type() === 'error') errs.push('CONSOLE ' + x.text()); });
  await p.goto(BASE, { waitUntil: 'load' }); await p.waitForSelector('.hero');
  await p.evaluate(() => navigator.serviceWorker.ready);
  let ready = null;
  for (let i = 0; i < 24; i++) {
    await p.waitForTimeout(500);
    ready = await p.evaluate(async () => { const ks = await caches.keys(); const k = ks.find(x => x.indexOf('blueprint-') === 0); if (!k) return null; const c = await caches.open(k); const keys = await c.keys(); const root = await c.match('./'); return { key: k, n: keys.length, urls: keys.map(r => new URL(r.url).pathname), ctrl: !!navigator.serviceWorker.controller, redirected: root ? root.redirected : null }; });
    if (ready && ready.ctrl && ready.n >= 26) break;
  }
  ok('live fresh iPhone profile caches 26 files in blueprint-v14', !!ready && ready.key === 'blueprint-v14' && ready.n === 26 && ready.ctrl, JSON.stringify(ready && { key: ready.key, n: ready.n, ctrl: ready.ctrl }));
  ok('live cache has / and /offline.html, no redirected index.html', ready && ready.urls.includes('/') && ready.urls.includes('/offline.html') && !ready.urls.includes('/index.html') && ready.redirected === false, ready && ready.urls.join(','));
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#swStatus'); await p.waitForTimeout(1200);
  const swTxt = await p.locator('#swStatus').textContent();
  ok('live Settings says saved for offline use', swTxt.includes('Saved for offline use: 26 of 26 files') && swTxt.includes('blueprint-v14'), swTxt);
  await ctx.setOffline(true);
  await p.goto(BASE, { waitUntil: 'load', timeout: 12000 }); await p.waitForSelector('.hero', { timeout: 8000 });
  ok('live offline fresh navigation to / loads the app', (await p.locator('.hero h1').textContent()).includes('drawn to scale') && (await p.locator('#offlinePill').textContent()).trim() === 'Offline mode');
  await p.goto(BASE + '#/study', { waitUntil: 'load', timeout: 12000 }); await p.waitForSelector('.hub-card', { timeout: 8000 });
  ok('live offline fresh navigation to #/study loads the hub', (await p.locator('.hub-card').count()) === 4);
  await p.screenshot({ path: 'shots/r3-live-390-offline-study.png' });
  // offline judge flow
  await p.goto(BASE + '#/judge/rp1'); await p.waitForSelector('#jAns', { timeout: 8000 });
  const ans = ['First, I would cut the budget to $500 and focus on the 8,000 loyalty members because they already visit. I would track repeat visits to measure results.', 'If the chain opened in one week, I would run a local week with free upgrades and compare sign-ups against our goal.', 'I would explain the local beans and invite them to a tasting, because value is more than price.'];
  await drive(p, ans, 6);
  const resTxt = await p.locator('#app').textContent();
  ok('live offline judge works and labels the practice judge', resTxt.includes('Practice judge') && resTxt.includes('You are offline') && (await p.locator('.jrow').count()) === 12 && (await p.locator('ul.plain').first().locator('li').count()) === 3, resTxt.slice(0, 90));
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
  await p.screenshot({ path: 'shots/r3-live-390-judge-offline.png' });
  await ctx.setOffline(false);
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1200);
  ok('live iPhone run had no console errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  await ctx.close();
}

// 3. desktop live: footer + judge history retained
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', x => { if (x.type() === 'error') errs.push('CONSOLE ' + x.text()); });
  await p.goto(BASE + '#/roleplay/rp1'); await p.waitForSelector('a[href="#/judge/rp1"]'); await p.waitForTimeout(300);
  await p.locator('a[href="#/judge/rp1"]').first().click(); await p.waitForSelector('#jAns');
  const ans = ['First, I would cut the $2,000 budget to $500 and focus on the 8,000 loyalty members, and track repeat visits to measure if it worked.', 'If the chain opened in one week, I would run a local tasting week and compare sign-ups with our goal of keeping members.', 'I would explain that we buy local beans and invite the customer to a free tasting, because value is more than price.'];
  await drive(p, ans, 6);
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')));
  ok('live online judge scores and saves the attempt (practice judge, no key yet)', st.rpJudge.length === 1 && st.rpJudge[0].mode === 'practice' && st.rpJudge[0].rows.length === 12 && st.rpJudge[0].qa.length >= 3 && st.rpJudge[0].qa.length <= 5 && Array.isArray(st.rpJudge[0].verdict) && st.rpJudge[0].verdict.length === 5, JSON.stringify({ mode: st.rpJudge[0].mode, score: st.rpJudge[0].score }));
  await p.goto(BASE + '#/roleplay'); await p.waitForSelector('#judge-history');
  ok('live judge history shows the attempt', (await p.locator('#judge-history details.acc').count()) === 1);
  const f = await p.locator('footer.site .founder').textContent();
  ok('live founder line is present', f.trim().startsWith('Built by Krishna Rathinavel Pandian') && f.includes('school Wi-Fi does not.'));
  ok('live desktop run had no console errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  await ctx.close();
}
console.log(out.join('\n')); console.log('PASS count:', pass, 'FAILURES:', out.filter(x => x.startsWith('FAIL')).length);
await b.close();
