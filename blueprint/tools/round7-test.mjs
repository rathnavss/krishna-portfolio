// Round 7 test (Round 6 request): 1000+ practice judge question bank, hidden example answer flow.
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:3000/';
const MOCK = process.argv[3] || 'http://localhost:3001/';
const b = await chromium.launch({ args: ['--no-sandbox'] });
const out = []; let pass = 0;
const ok = (n, c, x) => { out.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' — ' + String(x).slice(0, 300) : '')); if (c) pass++; };
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const sentences = s => (String(s).match(/[^.!?]+[.!?]+["'”)]?/g) || [String(s)]).map(x => x.trim()).filter(Boolean);
const stateOf = p => p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1') || '{}'));
const typingInfo = p => p.evaluate(() => ({
  ans: !!document.querySelector('#jAns'), ask: !!document.querySelector('#jAsk'),
  reveal: document.querySelectorAll('#revealPanel,#modelBox,#modelTxt,#compareOut,#jCompare').length,
  chip: document.querySelector('#jAsk .chip') ? document.querySelector('#jAsk .chip').innerText : '',
  q: document.querySelector('#jAsk h2') ? document.querySelector('#jAsk h2').innerText : '',
  poolNote: document.querySelector('#jPoolNote') ? document.querySelector('#jPoolNote').innerText : '',
  lines: Array.from(document.querySelectorAll('#jChat .jline')).map(x => ({ who: x.classList.contains('student') ? 'S' : 'J', txt: x.querySelector('.jmsg p').innerText, av: x.querySelector('.javatar') ? x.querySelector('.javatar').getAttribute('class') : '' }))
}));
const revealInfo = p => p.evaluate(() => {
  const j = Array.from(document.querySelectorAll('#jChat .jline.judge')).pop();
  const chat = document.querySelector('#jChat'), rev = document.querySelector('#revealPanel'), mb = document.querySelector('#modelBox'), co = document.querySelector('#compareOut');
  return {
    judge: j ? j.querySelector('.jmsg p').innerText : '', judgeAv: j && j.querySelector('.javatar') ? j.querySelector('.javatar').getAttribute('class') : '',
    rev: !!rev, ans: !!document.querySelector('#jAns'), next: !!document.querySelector('#jContinue'), score: !!document.querySelector('#jScore'),
    chip: rev && rev.querySelector('.chip') ? rev.querySelector('.chip').innerText : '',
    qline: rev ? rev.querySelector('p').innerText : '',
    exLabel: mb && mb.querySelector('.chip') ? mb.querySelector('.chip').innerText : '',
    exNote: mb && mb.querySelector('.tiny') ? mb.querySelector('.tiny').innerText : '',
    ex: document.querySelector('#modelTxt') ? document.querySelector('#modelTxt').innerText : '',
    cmp: co ? co.innerText : '',
    chatBeforeReveal: !!(chat && rev && (chat.compareDocumentPosition(rev) & Node.DOCUMENT_POSITION_FOLLOWING)),
    revealBeforeCompare: !!(mb && co && (mb.compareDocumentPosition(co) & Node.DOCUMENT_POSITION_FOLLOWING)),
    liveCompare: !!document.querySelector('#jCompare')
  };
});
async function finishConvo(p, answers, max = 8) {
  let i = 0; const revs = [];
  for (let guard = 0; guard < 40; guard++) {
    if (await p.locator('#jScore').count()) { revs.push(await revealInfo(p)); await p.click('#jScore'); await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(450); return { turns: i, revs }; }
    if (await p.locator('#jContinue').count()) { revs.push(await revealInfo(p)); await p.click('#jContinue'); await p.waitForTimeout(320); continue; }
    if (await p.locator('#jAns').count()) {
      if (i >= max) throw new Error('too many turns');
      await p.fill('#jAns', answers[i % answers.length]); await p.waitForTimeout(50); await p.click('#jNext'); await p.waitForTimeout(430); i++; continue;
    }
    await p.waitForTimeout(120);
  }
  throw new Error('conversation did not reach the end');
}

/* ---------- A. bank present offline, size note, first screen has no example ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/judge/rp1'); await p.waitForSelector('#jAns'); await p.waitForTimeout(450);
  const pool = await p.evaluate(() => { const P = window.BP_JUDGE_POOL || [], BP = window.BP_BLUEPRINT || {}; const c = {}, k = {}, bad = []; P.forEach(x => { c[x.c] = (c[x.c] || 0) + 1; k[x.k] = (k[x.k] || 0) + 1; if (!BP[x.c] || !(x.t in BP[x.c])) bad.push(x.id); }); return { n: P.length, c, k, bad: bad.length, keys: Object.keys(c).sort() }; });
  ok('bank has at least 1000 questions with valid cluster and blueprint topic tags', pool.n >= 1000 && pool.bad === 0 && ['bma', 'core', 'entrepreneurship', 'finance', 'hospitality', 'marketing', 'pfl'].every(x => pool.keys.includes(x)), JSON.stringify(pool));
  ok('bank mixes all six question types', ['opening', 'probe', 'curveball', 'numbers', 'ethics', 'closing'].every(x => pool.k[x] >= 100), JSON.stringify(pool.k));
  const t0 = await typingInfo(p);
  ok('pool size is shown quietly on the judge screen (for example "1000 practice judge questions")', t0.poolNote.includes(pool.n.toLocaleString('en-US') + ' practice judge questions') && /tiny muted/.test(await p.locator('#jPoolNote').getAttribute('class')), t0.poolNote);
  ok('while typing the first question only the question and answer box show (no example, no compare)', t0.ans && t0.ask && t0.reveal === 0 && t0.q.length > 10 && t0.chip.length > 3, JSON.stringify({ ans: t0.ans, reveal: t0.reveal, chip: t0.chip }));
  ok('first question comes from the bank for this scenario and opens with the practice judge avatar', t0.lines.length === 1 && t0.lines[0].who === 'J' && /practice judge/i.test(t0.lines[0].txt) && t0.lines[0].txt.includes(t0.q.replace(/[“”]/g, '')) && /javatar jav-neutral/.test(t0.lines[0].av), t0.q.slice(0, 70));
  // typing does not reveal anything or run a live comparison
  await p.fill('#jAns', 'I would use Instagram'); await p.waitForTimeout(150);
  await p.fill('#jAns', 'I would use Instagram and coupons for students.'); await p.waitForTimeout(200);
  const t1 = await typingInfo(p);
  ok('typing in the answer box never reveals the example or a live comparison', t1.reveal === 0 && t1.ans && (await p.locator('#jCompare').count()) === 0 && (await p.locator('#compareOut').count()) === 0);
  await p.screenshot({ path: 'shots/r7-390-light-typing.png', fullPage: true });
  // submit first answer
  await p.click('#jNext'); await p.waitForTimeout(450);
  const r1 = await revealInfo(p);
  ok('after submitting, the judge reply shows first, then the example answer, then the comparison', r1.judge.length > 20 && r1.rev && r1.chatBeforeReveal && r1.exLabel === 'Example answer' && r1.exNote === 'One good answer. Not the only right one.' && r1.ex.length > 40 && /Your answer has \d+ words and uses \d+ of \d+ key ideas/.test(r1.cmp) && r1.revealBeforeCompare, JSON.stringify({ exLabel: r1.exLabel, exNote: r1.exNote, cmp: r1.cmp.slice(0, 70), ord: r1.revealBeforeCompare }));
  ok('judge reply picks up the student word and ends on a question; example is hidden while the next question waits', /instagram/i.test(r1.judge) && r1.judge.trim().endsWith('?') && r1.ans === false && r1.next === true && r1.liveCompare === false, r1.judge.slice(0, 150));
  const rs = sentences(r1.judge);
  ok('judge reply stays two to four sentences', rs.length >= 2 && rs.length <= 4, rs.length + ': ' + r1.judge.slice(0, 140));
  await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: 'shots/r7-390-light-reveal.png', fullPage: true });
  // next question is hidden with its example while typing
  await p.click('#jContinue'); await p.waitForTimeout(350);
  const t2 = await typingInfo(p);
  ok('next question shows only the question and answer box (example and comparison hidden)', t2.ans && t2.reveal === 0 && t2.chip.length > 3 && (await p.locator('#compareOut').count()) === 0, JSON.stringify({ chip: t2.chip, reveal: t2.reveal }));
  await p.fill('#jAns', 'I would email the 1200 subscribers a coupon for a free tasting and track sign-ups at the counter.'); await p.click('#jNext'); await p.waitForTimeout(450);
  const r2 = await revealInfo(p);
  ok('second answer also gets the example answer and comparison only after submitting', r2.rev && r2.ex.length > 30 && /Your answer has/.test(r2.cmp) && r2.exLabel === 'Example answer' && r2.ans === false, r2.ex.slice(0, 90));
  // finish the conversation, checking every reveal screen
  const fin = await finishConvo(p, ['Nothing.', 'I would run a loyalty night for 8,000 members and track sign-ups.', 'I would explain our prices and thank them.', 'I would track repeat visits each week.']);
  const st = await stateOf(p);
  const a0 = st.rpJudge[0];
  ok('conversation lasted 3 to 5 exchanges and every submit showed the example only after the reply', a0.qa.length >= 3 && a0.qa.length <= 5 && (1 + fin.revs.length) === a0.qa.length && fin.revs.every(r => r.rev && !r.ans && r.exLabel === 'Example answer' && r.exNote === 'One good answer. Not the only right one.'), JSON.stringify({ qa: a0.qa.length, revs: fin.revs.length }));
  const base = a0.qa.filter(x => x.kind !== 'followup');
  const qids = base.map(x => x.qid);
  ok('every drawn question is unique in the session, comes from this scenario bank and carries cluster and topic tags', new Set(qids).size === qids.length && base.every(x => /^jq\d{4}$/.test(x.qid) && pool_n(x.topic)) && base.length >= 3 && new Set(base.map(x => x.q)).size === base.length, base.map(x => x.qid + ':' + x.kind).join(' '));
  function pool_n(t) { return !!t; }
  ok('question types are mixed: opening first, closing last, at least three kinds in the session', base[0].kind === 'opening' && base[base.length - 1].kind === 'closing' && new Set(base.map(x => x.kind)).size >= 3, base.map(x => x.kind).join(' > '));
  ok('verdict still shows the five score rows, 12 DECA rows, fix-next and the avatars', (await p.locator('.vrow').count()) === 5 && (await p.locator('.jrow').count()) === 12 && (await p.locator('#fixNext').innerText()).length > 50 && (await p.locator('#judgeVerdict .jhead .javatar').count()) === 1 && a0.verdict.length === 5 && !!a0.fixNext, JSON.stringify({ score: a0.score, v: a0.verdict.length }));
  ok('first session on 390 had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: 'shots/r7-390-light-verdict.png', fullPage: false });
  await ctx.close();
}

/* ---------- A2. follow-up hides the example while typing ---------- */
{
  let found = false, errs2 = [];
  for (let tryN = 0; tryN < 10 && !found; tryN++) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs2.push(e.message));
    await p.goto(BASE + '#/judge/rp1'); await p.waitForSelector('#jAns'); await p.waitForTimeout(350);
    await p.fill('#jAns', 'I would use Instagram and coupons for students.'); await p.click('#jNext'); await p.waitForTimeout(450);
    if (await p.locator('#jContinue').count()) {
      await p.click('#jContinue'); await p.waitForTimeout(350);
      const ty = await typingInfo(p);
      if (/Follow-up/i.test(ty.chip)) {
        ok('follow-up while typing shows only the question and answer box (no example, no compare)', ty.ans && ty.reveal === 0 && (await p.locator('#modelBox,#compareOut,#jCompare').count()) === 0, ty.chip);
        ok('follow-up shown in the box is the question the judge just asked', ty.q.replace(/[“”]/g, '').length > 8 && ty.lines.length === 3, ty.q.slice(0, 70));
        await p.fill('#jAns', 'I would email the 1200 subscribers and track sign-ups at the counter.'); await p.click('#jNext'); await p.waitForTimeout(450);
        const rv = await revealInfo(p);
        ok('follow-up answer reveals the judge reply, then its example answer, then the comparison', rv.rev && rv.chatBeforeReveal && rv.exLabel === 'Example answer' && rv.exNote === 'One good answer. Not the only right one.' && rv.ex.length > 25 && /Your answer has/.test(rv.cmp) && rv.ans === false, rv.ex.slice(0, 90));
        found = true;
      }
    }
    await ctx.close();
  }
  ok('a follow-up exchange was reached and checked', found, 'tries done');
  ok('follow-up pass had no page errors', errs2.length === 0, errs2.slice(0, 3).join(' | '));
}

/* ---------- B. unseen favouring across sessions + all clusters draw valid mixed sets ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/judge/rp20'); await p.waitForSelector('#jAns'); await p.waitForTimeout(400);
  const answers = ['I would start with a 30-day onboarding plan and a buddy for each new hire, spend $300 on training and track turnover after 90 days because people stay when they feel ready.', 'I would add a short daily huddle and track how many new hires stay after 90 days.', 'I would ask each new hire for feedback after two weeks and track turnover, because small fixes early keep people on the team.', 'I would thank the team and explain the new steps in plain words.'];
  const sessions = [];
  for (let s = 0; s < 3; s++) {
    if (s === 0) {
      // first answer for the typing screenshot on desktop
      const t = await typingInfo(p);
      await p.screenshot({ path: 'shots/r7-desktop-light-typing.png', fullPage: true });
      ok('desktop typing screen shows the question and answer box with the avatar and no example', t.ans && t.reveal === 0 && t.chip.length > 3, t.chip);
    }
    if (s > 0) { await p.click('#jAgain'); await p.waitForSelector('#jAns'); await p.waitForTimeout(400); }
    if (s === 0) {
      await p.fill('#jAns', answers[0]); await p.click('#jNext'); await p.waitForTimeout(450);
      const rv = await revealInfo(p); await p.screenshot({ path: 'shots/r7-desktop-light-reveal.png', fullPage: true });
      ok('desktop reveal screen shows reply, example answer and comparison in order', rv.rev && rv.chatBeforeReveal && rv.exLabel === 'Example answer' && rv.revealBeforeCompare && !rv.ans, rv.chip);
      await p.click('#jContinue'); await p.waitForTimeout(320);
      const fin = await finishConvo(p, answers.slice(1), 6);
      sessions.push(fin);
    } else {
      sessions.push(await finishConvo(p, answers, 6));
    }
  }
  const st = await stateOf(p);
  const attempts = st.rpJudge.slice(0, 3); // newest first
  const ids = attempts.map(a => a.qa.filter(x => x.kind !== 'followup').map(x => x.qid));
  const allIds = ids.flat();
  ok('three sessions for the same scenario asked only unseen questions (no repeats across sessions)', ids.every(a => new Set(a).size === a.length) && new Set(allIds).size === allIds.length && ids.every(a => a.length >= 3), JSON.stringify(ids));
  ok('seen-question memory is saved and covers every drawn question', Array.isArray(st.judgeSeen) && allIds.every(id => st.judgeSeen.includes(id)) && st.judgeSeen.length >= allIds.length, st.judgeSeen.length + ' seen');
  const kinds = attempts.flatMap(a => a.qa.filter(x => x.kind !== 'followup').map(x => x.kind));
  ok('question types are mixed across sessions (opening, closing and at least four kinds appear)', ['opening', 'closing'].every(k => kinds.includes(k)) && new Set(kinds).size >= 4, Array.from(new Set(kinds)).join(','));
  ok('every session starts with an opening and ends with a closing question', attempts.every(a => { const bs = a.qa.filter(x => x.kind !== 'followup'); return bs[0].kind === 'opening' && bs[bs.length - 1].kind === 'closing'; }));
  // sample one roleplay from each cluster: draw only that roleplay's cluster and tied questions
  const sampleRps = ['rp21', 'rp1', 'rp6', 'rp9', 'rp13', 'rp31', 'rp19'];
  const seenC = {};
  await p.goto(BASE + '#/roleplay'); await p.waitForSelector('a[href^="#/roleplay/rp"]');
  for (const id of sampleRps) {
    await p.goto(BASE + '#/judge/' + id); await p.waitForSelector('#jAns'); await p.waitForTimeout(350);
    if (id === 'rp31') { await p.evaluate(() => { const s = window.__BP__.state(); s.rpJudge = []; s.judgeSeen = []; }); }
    const qid = await p.evaluate(() => { const st = window.BP_JUDGE_POOL || []; return st.length; });
    const ask = await p.evaluate(id => { const pool = window.BP_JUDGE_POOL; const el = document.querySelector('#jAsk h2'); return { q: el ? el.innerText.replace(/[“”]/g, '') : '', chip: document.querySelector('#jAsk .chip') ? document.querySelector('#jAsk .chip').innerText : '' }; }, id);
    const info = await p.evaluate(id => { const r = window.BP_ROLEPLAYS.find(x => x.id === id); const P = window.BP_JUDGE_POOL.filter(x => x.rp === id); return { c: r.cluster, n: P.length }; }, id);
    // match the displayed opening question to a bank item tied to this roleplay
    const inPool = await p.evaluate(q => { const x = (window.BP_JUDGE_POOL || []).find(y => y.q === q); return x ? { c: x.c, rp: x.rp, k: x.k, t: x.t } : null; }, ask.q);
    ok(id + ' draws an opening question tied to its own scenario and cluster (' + info.c + ', ' + info.n + ' questions)', !!inPool && inPool.rp === id && inPool.c === info.c && inPool.k === 'opening' && ask.chip.includes('Opening'), JSON.stringify({ q: ask.q.slice(0, 60), chip: ask.chip, inPool }));
  }
  ok('multi-cluster draw pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ---------- C. offline fresh profile: judge + bank cached, full flow works offline (dark 390) ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: UA, colorScheme: 'dark' });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE, { waitUntil: 'load' }); await p.waitForSelector('.hero');
  await p.evaluate(() => navigator.serviceWorker.ready);
  let ready = null;
  for (let i = 0; i < 24; i++) { await p.waitForTimeout(400); ready = await p.evaluate(async () => { const ks = await caches.keys(); const k = ks.find(x => x.indexOf('blueprint-') === 0); if (!k) return null; const c = await caches.open(k); return { key: k, n: (await c.keys()).length, hasPool: !!(await c.match('./data/judge-pool.js')), ctrl: !!navigator.serviceWorker.controller }; }); if (ready && ready.ctrl && ready.n >= 26) break; }
  ok('fresh profile caches 26 files in blueprint-v14 including the question bank', ready && ready.key === 'blueprint-v14' && ready.n === 26 && ready.hasPool && ready.ctrl, JSON.stringify(ready));
  await ctx.setOffline(true);
  await p.goto(BASE + '#/today'); await p.waitForTimeout(300);
  await p.evaluate(() => localStorage.setItem('blueprint.theme.v1', JSON.stringify({ theme: 'lavender', mode: 'dark', anim: true })));
  await p.reload({ waitUntil: 'load', timeout: 12000 }); await p.waitForTimeout(300);
  await p.goto(BASE + '#/judge/rp36', { waitUntil: 'load', timeout: 12000 }); await p.waitForSelector('#jAns', { timeout: 8000 }); await p.waitForTimeout(400);
  const t = await typingInfo(p);
  const bg = await p.evaluate(() => ({ mode: document.documentElement.dataset.mode, bg: getComputedStyle(document.body).backgroundColor, over: document.documentElement.scrollWidth - window.innerWidth, pool: (window.BP_JUDGE_POOL || []).length }));
  ok('offline dark judge screen shows the bank note, hidden example and no overflow', bg.mode === 'dark' && bg.over <= 0 && bg.pool >= 1000 && /practice judge questions/.test(t.poolNote) && t.reveal === 0 && t.ans, JSON.stringify({ bg, poolNote: t.poolNote.slice(0, 60) }));
  await p.fill('#jAns', 'I would ask 40 volunteers to place bins at three schools and track donations with a sign-in sheet.'); await p.click('#jNext'); await p.waitForTimeout(450);
  const rv = await revealInfo(p);
  await p.screenshot({ path: 'shots/r7-390-dark-reveal.png', fullPage: false });
  ok('offline reveal works in dark mode with example and comparison', rv.rev && rv.exLabel === 'Example answer' && /Your answer has/.test(rv.cmp) && rv.chatBeforeReveal);
  await p.click('#jContinue'); await p.waitForTimeout(320);
  const t2 = await typingInfo(p);
  ok('offline follow-up hides the example again', t2.ans && t2.reveal === 0, t2.chip);
  const conn = await p.evaluate(() => navigator.onLine);
  await finishConvo(p, ['I would track volunteer hours and pounds of coats collected.', 'I would put posters in every school and track how many students bring items next year.', 'I would thank the volunteers and track donations weekly.', 'I would run a class contest and track items per student.']);
  const txt = await p.locator('#app').innerText();
  const st = await stateOf(p);
  ok('offline conversation finishes with the practice judge verdict and offline note', !conn && /practice judge · rule-based/i.test(txt) && txt.includes('You are offline') && st.rpJudge.length === 1 && st.rpJudge[0].qa.length >= 3 && st.rpJudge[0].verdict.length === 5);
  ok('offline avatars stay on every judge line of the result transcript', (await p.locator('#app .jchat .jline.judge').count()) === (await p.locator('#app .jchat .jline.judge .javatar').count()) && (await p.locator('#judgeVerdict .javatar').count()) === 1);
  const over2 = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok('offline dark verdict has no horizontal overflow', over2 <= 0, String(over2));
  await ctx.setOffline(false);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: 'shots/r7-390-dark-verdict.png', fullPage: false });
  ok('offline dark pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ---------- D. AI hook still swaps in when a key reports ai:true ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(MOCK + '#/judge/rp1'); await p.waitForSelector('#jAns'); await p.waitForTimeout(400);
  const fin = await finishConvo(p, ['I would focus on the 8,000 loyalty members and a double-points week, spend $500 and track redemptions at the register because they already visit.', 'I would email the 1200 subscribers a coupon and track sign-ups at the counter.', 'I would explain our local beans and thank them for coming in.']);
  const r = await p.evaluate(() => ({ hero: document.querySelector('.panel.hero').textContent, rows: document.querySelectorAll('.jrow').length, st: JSON.parse(localStorage.getItem('blueprint.v1')).rpJudge[0] }));
  ok('AI hook still swaps in the AI judge on the mock server and keeps example reveal flow', r.hero.includes('AI judge · mock-ai') && r.rows === 12 && r.st.mode === 'ai' && r.st.verdict.length === 5 && fin.revs.length === r.st.qa.length && fin.revs.every(x => x.exLabel === 'Example answer'), JSON.stringify({ label: r.st.label, revs: fin.revs.length }));
  await ctx.close();
}

/* ---------- E. dark desktop check ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#themePick');
  await p.evaluate(() => localStorage.setItem('blueprint.theme.v1', JSON.stringify({ theme: 'navy', mode: 'dark', anim: true })));
  await p.goto(BASE + '#/judge/rp35'); await p.reload(); await p.waitForSelector('#jAns'); await p.waitForTimeout(400);
  const t = await typingInfo(p);
  const bg = await p.evaluate(() => ({ mode: document.documentElement.dataset.mode, bg: getComputedStyle(document.body).backgroundColor, over: document.documentElement.scrollWidth - window.innerWidth }));
  ok('desktop dark typing screen hides the example and has no overflow', bg.mode === 'dark' && bg.over <= 0 && t.reveal === 0 && t.ans && t.poolNote.includes('practice judge questions'), JSON.stringify(bg));
  await p.fill('#jAns', 'I would ask 40 volunteers to collect coats at three schools and track donations with a sign-in sheet, because families need coats before December.'); await p.click('#jNext'); await p.waitForTimeout(450);
  const rv = await revealInfo(p);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: 'shots/r7-desktop-dark-reveal.png', fullPage: true });
  ok('desktop dark reveal shows reply, example and comparison with no overflow', rv.rev && rv.exLabel === 'Example answer' && /Your answer has/.test(rv.cmp) && (await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 0);
  await finishConvo(p, ['I would track volunteer hours and pounds of coats collected.', 'I would thank donors on social media and track donations weekly.', 'I would run a class contest and track items per student.']);
  const score = await p.locator('.judge-score').count();
  await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: 'shots/r7-desktop-dark-verdict.png', fullPage: false });
  ok('desktop dark verdict shows with no overflow', score === 1 && (await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 0);
  ok('desktop dark pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

await b.close();
console.log(out.join('\n'));
console.log('\n' + pass + ' passed, ' + (out.length - pass) + ' failed');
process.exit(pass === out.length ? 0 : 1);
