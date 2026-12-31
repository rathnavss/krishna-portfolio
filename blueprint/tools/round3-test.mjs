// Round 3 test: offline hardening (v9), roleplay judge (practice + AI swap point), founder footer.
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = process.argv[2] || 'http://localhost:3000/';
const MOCK = 'http://localhost:3001/';
const SWPATH = new URL('../public/sw.js', import.meta.url).pathname;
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

/* ---------- A. footer ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(400);
  const f = await p.evaluate(() => { const el = document.querySelector('footer.site .founder'); return { text: el ? el.textContent.trim() : '', size: el ? parseFloat(getComputedStyle(el).fontSize) : 0, disclaimer: (document.querySelector('footer.site .disclaimer') || {}).textContent || '', links: Array.from(document.querySelectorAll('footer.site a')).map(a => a.getAttribute('href')) }; });
  ok('founder line is at the bottom of the footer', f.text.startsWith('Built by Krishna Rathinavel Pandian, a Rosemount High School DECA member.') && f.text.endsWith('school Wi-Fi does not.'), f.text);
  ok('founder line is small and the DECA notice stays', f.size <= 12 && f.disclaimer.includes('student-made') && f.disclaimer.includes('not an official DECA Inc. product'), f.size + ' ' + f.disclaimer);
  ok('footer links are only the DECA guidelines', f.links.length === 1 && f.links[0].includes('deca.org'), f.links.join(','));
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(300);
  await p.screenshot({ path: 'shots/r3-desktop-footer.png' });
  ok('desktop had no console errors (footer pass)', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ---------- B. offline hardening, iPhone UA, fresh profile ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, userAgent: UA });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', x => { if (x.type() === 'error') errs.push('CONSOLE ' + x.text()); });
  await p.goto(BASE, { waitUntil: 'load' }); await p.waitForSelector('.hero');
  await p.evaluate(() => navigator.serviceWorker.ready);
  let ready = null;
  for (let i = 0; i < 20; i++) {
    await p.waitForTimeout(400);
    ready = await p.evaluate(async () => { const ks = await caches.keys(); const k = ks.find(x => x.indexOf('blueprint-') === 0); if (!k) return null; const c = await caches.open(k); const keys = await c.keys(); const root = await c.match('./'); return { key: k, n: keys.length, urls: keys.map(r => new URL(r.url).pathname), ctrl: !!navigator.serviceWorker.controller, redirected: root ? root.redirected : null, status: root ? root.status : 0 }; });
    if (ready && ready.ctrl && ready.n >= 26) break;
  }
  ok('fresh iPhone profile caches all 26 files in blueprint-v14', !!ready && ready.key === 'blueprint-v14' && ready.n === 26 && ready.ctrl, JSON.stringify(ready && { key: ready.key, n: ready.n, ctrl: ready.ctrl }));
  ok('cache has the root page and offline page, no redirected index.html', ready && ready.urls.includes('/') && ready.urls.includes('/offline.html') && !ready.urls.includes('/index.html') && ready.redirected === false && ready.status === 200, ready && ready.urls.join(','));
  const swSrc = fs.readFileSync(SWPATH, 'utf8');
  ok('service worker no longer uses addAll and wraps redirected responses', !/\.addAll\(/.test(swSrc) && swSrc.includes('blueprint-v14') && swSrc.includes('redirected'));
  const pill1 = await p.locator('#offlinePill').textContent();
  ok('pill shows the ready state while online', pill1.trim() === 'Offline ready', pill1);
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#swStatus'); await p.waitForTimeout(1200);
  const swTxt = await p.locator('#swStatus').textContent();
  ok('Settings shows the saved-for-offline line', swTxt.includes('Saved for offline use: 26 of 26 files') && swTxt.includes('blueprint-v14') && swTxt.includes('opens without a network'), swTxt);
  await ctx.setOffline(true);
  // fresh navigation to / offline
  await p.goto(BASE, { waitUntil: 'load', timeout: 12000 }); await p.waitForSelector('.hero', { timeout: 8000 });
  ok('offline fresh navigation to / loads the app', (await p.locator('.hero h1').textContent()).includes('drawn to scale') && (await p.locator('#offlinePill').textContent()).trim() === 'Offline mode');
  // fresh navigation to hash route offline
  await p.goto(BASE + '#/study', { waitUntil: 'load', timeout: 12000 }); await p.waitForSelector('.hub-card', { timeout: 8000 });
  ok('offline fresh navigation to #/study loads the Study hub', (await p.locator('.hub-card').count()) === 4);
  await p.screenshot({ path: 'shots/r3-390-offline-study.png' });
  // settings offline status while offline
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#swStatus'); await p.waitForTimeout(600);
  const swTxt2 = await p.locator('#swStatus').textContent();
  ok('Settings still says saved for offline while offline', swTxt2.includes('Saved for offline use: 26 of 26 files'), swTxt2);
  const offPage = await p.evaluate(async () => { const k = (await caches.keys()).find(x => x.indexOf('blueprint-') === 0); const c = await caches.open(k); const r = await c.match('./offline.html'); const t = r ? await r.text() : ''; return { ok: !!(r && r.ok), hasText: t.includes('Blueprint is offline') && t.includes('Try Blueprint again') }; });
  ok('offline fallback page is cached and readable', offPage.ok && offPage.hasText, JSON.stringify(offPage));
  // a second tab (like a home-screen app opening separately) works offline too
  const p2 = await ctx.newPage();
  await p2.goto(BASE + '#/today', { waitUntil: 'load', timeout: 12000 }); await p2.waitForSelector('.hero', { timeout: 8000 });
  ok('second offline page load (app-like open) works', (await p2.locator('.hero').count()) === 1);
  await p2.close();
  await ctx.setOffline(false);
  // update prompt when a new worker version takes over
  const original = fs.readFileSync(SWPATH, 'utf8');
  let updated = false;
  try {
    await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(500);
    fs.writeFileSync(SWPATH, original.replace("const CACHE = 'blueprint-v14';", "const CACHE = 'blueprint-v14-uptest';"));
    await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.hero');
    for (let i = 0; i < 16 && !updated; i++) { await p.waitForTimeout(500); updated = await p.locator('#updateBar').evaluate(el => !el.classList.contains('hidden')).catch(() => false); }
    ok('a new cache version triggers the one-time reload prompt', updated && (await p.locator('#updateReload').textContent()) === 'Reload', 'bar visible: ' + updated);
    if (updated) await p.screenshot({ path: 'shots/r3-390-update-prompt.png' });
    let keys2 = [];
    for (let i = 0; i < 12; i++) { await p.waitForTimeout(300); keys2 = await p.evaluate(() => caches.keys()); if (keys2.includes('blueprint-v14-uptest') && !keys2.includes('blueprint-v14')) break; }
    ok('old cache is removed when the new worker activates', keys2.includes('blueprint-v14-uptest') && !keys2.includes('blueprint-v14'), keys2.join(','));
  } finally { fs.writeFileSync(SWPATH, original); }
  ok('iPhone-UA run had no console errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  await ctx.close();
}

/* ---------- C. judge flow (practice judge) ---------- */
const strong = [
  'First, I would cut the $2,000 budget to $500 and focus on the 8,000 current loyalty members, because they already know and like the shop. I would run a double points week and a tasting event, then track sign-ups and repeat visits to measure whether it worked.',
  'If the chain opened in one week, I would move fast: announce a "local week" with free coffee upgrades and a neighborhood tasting night. I would track how many loyalty members come in, because speed matters more than a slow plan.',
  'I would tell customers that our prices are higher because we buy local beans and make drinks by hand, and I would invite them to a free tasting. I would compare our price to the chain, then show the loyalty reward and the service, because value is more than price.'
];
const weak = ['I dont know.', 'Ads.', ''];
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', x => { if (x.type() === 'error') errs.push('CONSOLE ' + x.text()); });
  await p.goto(BASE + '#/roleplay/rp1'); await p.waitForSelector('.acc, .panel'); await p.waitForTimeout(400);
  const rpTxt = await p.locator('#app').textContent();
  ok('scenario page offers the judge and explains the flow', rpTxt.includes('Finish the roleplay and face the judge') && (await p.locator('a[href="#/judge/rp1"]').count()) >= 1);
  await p.locator('a[href="#/judge/rp1"]').first().click(); await p.waitForSelector('#jAns'); await p.waitForTimeout(300);
  const openTxt = await p.locator('#app').textContent();
  ok('judge opens a labelled practice-judge conversation with the bot avatar', openTxt.includes('Practice judge · bot') && openTxt.includes('It is a bot, not a real person') && openTxt.includes('Exchange 1 · 3 to 5') && (await p.locator('.jline.judge .javatar').count()) === 1 && (await p.locator('#jMicNote').textContent()).length > 5);
  await p.screenshot({ path: 'shots/r3-desktop-judge-question.png' });
  await p.fill('#jAns', weak[0]); await p.click('#jNext'); await p.waitForTimeout(300);
  const j2 = await p.locator('.jline.judge').last().innerText();
  ok('a weak answer gets short judge commentary and a reactive follow-up', /too short|short/i.test(j2) && j2.trim().endsWith('?') && (await p.locator('.jline.judge').count()) === 2 && (await p.locator('.jline.judge').last().locator('.javatar').count()) === 1, j2.replace(/\s+/g, ' ').slice(0, 180));
  await drive(p, weak, 6);
  const weakRes = await p.evaluate(() => ({
    score: document.querySelector('.judge-score').textContent.trim(),
    hero: document.querySelector('.panel.hero').textContent,
    rows: Array.from(document.querySelectorAll('.jrow')).length,
    secs: Array.from(document.querySelectorAll('.jsec > .row b')).map(x => x.textContent),
    verdict: Array.from(document.querySelectorAll('.vrow')).map(x => x.textContent.replace(/\s+/g, ' ').trim()),
    fix: document.querySelector('#fixNext') ? document.querySelector('#fixNext').textContent : '',
    strengths: document.querySelectorAll('ul.plain')[0] ? document.querySelectorAll('ul.plain')[0].children.length : 0,
    fixes: document.querySelectorAll('ul.plain')[1] ? document.querySelectorAll('ul.plain')[1].children.length : 0,
    st: JSON.parse(localStorage.getItem('blueprint.v1'))
  }));
  const weakScore = parseInt(weakRes.score, 10);
  ok('weak attempt is labelled Practice judge and not AI', weakRes.hero.includes('Practice judge') && !weakRes.hero.includes('AI judge') && weakRes.hero.toLowerCase().includes('not a real person'), weakRes.hero.slice(0, 120));
  ok('verdict shows the five score rows (opening, questions asked, solution, closing, professionalism) and one fix', weakRes.verdict.length === 5 && ['Opening', 'Questions asked', 'Solution', 'Closing', 'Professionalism'].every((n, i) => weakRes.verdict[i].startsWith(n)) && /One thing to fix next time/.test(weakRes.fix) && weakRes.fix.length > 60, weakRes.verdict.join(' | ').slice(0, 220));
  ok('breakdown follows the DECA 2026-27 rows (5 PIs + 3 solution + 3 competencies + overall)', weakRes.rows === 12 && weakRes.secs.some(x => x.startsWith('Performance indicator')) && weakRes.secs.some(x => x.startsWith('Solution')) && weakRes.secs.some(x => x.startsWith('Career competencies')) && weakRes.secs.some(x => x.startsWith('Overall impression')), weakRes.secs.join(' | '));
  ok('has exactly three strengths and three fixes', weakRes.strengths === 3 && weakRes.fixes === 3, weakRes.strengths + '/' + weakRes.fixes);
  const a0 = weakRes.st.rpJudge[0];
  ok('attempt is saved with score, conversation answers and feedback', weakRes.st.rpJudge.length === 1 && typeof a0.score === 'number' && a0.qa.length >= 3 && a0.qa.length <= 5 && a0.rows.length === 12 && a0.strengths.length === 3 && a0.fixes.length === 3 && a0.mode === 'practice' && a0.convo.length >= 5 && a0.verdict.length === 5, JSON.stringify({ score: a0.score, qa: a0.qa.length, convo: a0.convo.length }));
  ok('saved points add up to the score (out of 100)', Math.round(a0.rows.reduce((n, x) => n + x.points, 0)) === a0.score && a0.rows.reduce((n, x) => n + x.max, 0) === 100, a0.score);
  // strong attempt
  await p.click('#jAgain'); await p.waitForSelector('#jAns'); await p.waitForTimeout(200);
  await drive(p, strong, 6);
  const strongRes = await p.evaluate(() => ({ score: parseInt(document.querySelector('.judge-score').textContent, 10), rows: Array.from(document.querySelectorAll('.jrow')).map(x => x.textContent.replace(/\s+/g, ' ').trim()), st: JSON.parse(localStorage.getItem('blueprint.v1')) }));
  ok('detailed answers score clearly higher than empty answers', strongRes.score > weakScore + 15 && strongRes.score <= 100 && strongRes.score >= 45, weakScore + ' -> ' + strongRes.score);
  ok('second attempt saved and labelled', strongRes.st.rpJudge.length === 2 && strongRes.st.rpJudge[0].score === strongRes.score);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
  await p.screenshot({ path: 'shots/r3-desktop-judge-result.png' });
  // history on roleplay page
  await p.goto(BASE + '#/roleplay'); await p.waitForSelector('#judge-history'); await p.waitForTimeout(300);
  const hist = await p.evaluate(() => ({ n: document.querySelectorAll('#judge-history details.acc').length, chips: Array.from(document.querySelectorAll('#judge-history details.acc summary .chip')).map(x => x.textContent.trim()), first: document.querySelector('#judge-history details.acc summary').textContent }));
  ok('judge history lists both attempts with scores', hist.n === 2 && hist.chips.every(x => /^\d+\/100$/.test(x)) && hist.first.includes('Local coffee shop'), JSON.stringify(hist));
  await p.locator('#judge-history details.acc').first().locator('summary').click(); await p.waitForTimeout(250);
  const histBody = await p.locator('#judge-history details.acc').first().textContent();
  ok('history expands to questions, answers and feedback', histBody.includes('Strengths') && histBody.includes('Fixes') && (histBody.includes('Exchange 1') || histBody.includes('Q1')) && histBody.includes('First, I would cut'));
  await p.evaluate(() => { const el = document.querySelector('#judge-history'); if (el) el.scrollIntoView(); }); await p.waitForTimeout(300);
  await p.screenshot({ path: 'shots/r3-desktop-history.png' });
  await p.reload(); await p.waitForSelector('#judge-history');
  ok('judge history survives a reload', (await p.locator('#judge-history details.acc').count()) === 2);
  // offline judge on another scenario
  await ctx.setOffline(true);
  await p.goto(BASE + '#/judge/rp2'); await p.waitForSelector('#jAns'); await p.waitForTimeout(300);
  await drive(p, strong, 6);
  const offRes = await p.locator('#app').textContent();
  ok('judge works offline with the practice judge and says so', offRes.includes('Practice judge') && offRes.includes('You are offline'));
  await ctx.setOffline(false);
  ok('judge flow had no console errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  await ctx.close();
}

/* ---------- D. AI swap point (mock AI server) ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', x => { if (x.type() === 'error') errs.push('CONSOLE ' + x.text()); });
  await p.goto(MOCK + '#/judge/rp6'); await p.waitForSelector('#jAns'); await p.waitForTimeout(400);
  const q1 = await p.locator('#app').textContent();
  await drive(p, strong, 6);
  const ai = await p.evaluate(() => ({ hero: document.querySelector('.panel.hero').textContent, score: document.querySelector('.judge-score').textContent.trim(), rows: document.querySelectorAll('.jrow').length, comments: Array.from(document.querySelectorAll('.jrow .tiny.muted')).filter(x => x.textContent === 'Mock AI comment').length, st: JSON.parse(localStorage.getItem('blueprint.v1')), over: document.documentElement.scrollWidth + '/' + innerWidth }));
  ok('AI path is used when the server reports a key', ai.hero.includes('AI judge') && ai.hero.includes('mock-ai'), ai.hero.slice(0, 120));
  ok('AI result is shaped to the same 12 rows and saved as an AI attempt', ai.rows === 12 && ai.comments === 12 && ai.st.rpJudge[0].mode === 'ai' && ai.st.rpJudge[0].label.includes('mock-ai') && ai.score.startsWith('79'), JSON.stringify({ rows: ai.rows, c: ai.comments, mode: ai.st.rpJudge[0].mode, score: ai.score }));
  ok('390 judge result has no horizontal overflow', ai.over === '390/390', ai.over);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
  await p.screenshot({ path: 'shots/r3-390-judge-result.png' });
  await p.goto(MOCK + '#/roleplay'); await p.waitForSelector('#judge-history');
  ok('history labels the AI attempt', (await p.locator('#judge-history details.acc').first().textContent()).includes('AI judge'));
  await p.evaluate(() => { const el = document.querySelector('#judge-history'); if (el) el.scrollIntoView(); }); await p.waitForTimeout(250);
  await p.screenshot({ path: 'shots/r3-390-history.png' });
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(300);
  await p.screenshot({ path: 'shots/r3-390-footer.png' });
  ok('AI mock run had no console errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  await ctx.close();
}

console.log(out.join('\n')); console.log('PASS count:', pass, 'FAILURES:', out.filter(x => x.startsWith('FAIL')).length);
await b.close();
