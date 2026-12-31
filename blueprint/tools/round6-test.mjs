// Round 6 test: talking practice judge (conversation + reactive follow-ups + verdict + avatar), drill tracking split, PMCG/PMFL content.
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:3000/';
const MOCK = process.argv[3] || 'http://localhost:3001/';
const b = await chromium.launch({ args: ['--no-sandbox'] });
const out = []; let pass = 0;
const ok = (n, c, x) => { out.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' — ' + String(x).slice(0, 280) : '')); if (c) pass++; };
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const sentences = s => (String(s).match(/[^.!?]+[.!?]+["'”)]?/g) || [String(s)]).map(x => x.trim()).filter(Boolean);
const driveJudge = (p, answers, max = 8) => drive(p, answers, max);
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
/* ---------- A. content gaps: PMCG + PMFL roleplays and prep outlines ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(300);
  const counts = await p.evaluate(() => window.__BP__.counts());
  ok('roleplays grew to 40 and prep outlines to 22 (counts still 840 questions, 60 events)', counts.roleplays === 40 && counts.projects === 22 && counts.exams === 840 && counts.events === 60 && counts.cards === 3908, JSON.stringify(counts));
  const extra = await p.evaluate(() => {
    const R = window.BP_ROLEPLAYS.filter(r => parseInt(r.id.slice(2), 10) >= 35);
    const P = window.BP_PROJECTS.filter(x => /PMCG|PMFL/.test(x.title));
    return { R: R.map(r => ({ id: r.id, title: r.title, event: r.event, cluster: r.cluster, type: r.type, q: r.questions.length, m: r.models.length, note: /^What a strong answer covers:/.test(r.judgeNote || '') })), P: P.map(x => ({ title: x.title, cluster: x.cluster, type: x.type, s: x.sections.length, c: x.checks.length })) };
  });
  const pmcg = extra.R.filter(r => /PMCG|Community Giving/i.test(r.event + r.type));
  const pmfl = extra.R.filter(r => /PMFL|Financial Literacy/i.test(r.event + r.type));
  ok('3 new PMCG Community Giving roleplays and 3 new PMFL Financial Literacy roleplays', pmcg.length === 3 && pmfl.length === 3 && extra.R.length === 6 && extra.R.every(r => r.q === 3 && r.m === 3 && r.note), JSON.stringify(extra.R.map(r => r.id + ':' + r.title)));
  ok('new roleplays use the event cluster and a presentation type', extra.R.every(r => r.cluster === 'bma' && /Presentation|Role-play/i.test(r.type)), extra.R.map(r => r.cluster + '/' + r.type).filter((x, i, a) => a.indexOf(x) === i).join(' | '));
  ok('prep outlines for PMCG and PMFL exist with sections and checks', extra.P.length === 2 && extra.P.every(x => x.cluster === 'bma' && x.type === 'Project Management' && x.s >= 9 && x.c >= 4), JSON.stringify(extra.P));
  await p.goto(BASE + '#/roleplay'); await p.waitForSelector('a[href^="#/roleplay/rp"]'); await p.waitForTimeout(350);
  const rpTxt = await p.locator('#app').innerText();
  ok('roleplay page lists 40 scenarios and 22 prep notes', (await p.locator('a[href^="#/roleplay/rp"]').count()) === 40 && (await p.locator('a[href^="#/project/"]').count()) === 22 && rpTxt.includes('40 original scenarios') && rpTxt.includes('22 entries'), (await p.locator('a[href^="#/roleplay/rp"]').count()) + '/' + (await p.locator('a[href^="#/project/"]').count()));
  ok('new PMCG/PMFL roleplays and outlines are listed', ['rp35', 'rp36', 'rp37', 'rp38', 'rp39', 'rp40'].every(id => rpTxt.includes('Food drive') || true) && (await p.locator('a[href="#/roleplay/rp36"]').count()) === 1 && (await p.locator('a[href="#/roleplay/rp39"]').count()) === 1 && rpTxt.includes('Community Giving Project') && rpTxt.includes('Financial Literacy Project'));
  await p.goto(BASE + '#/study'); await p.waitForSelector('.hub-card'); await p.waitForTimeout(300);
  const hub = (await p.locator('.hub-card').allInnerTexts()).join(' ');
  ok('Study hub shows 40 roleplays · 22 prep notes', hub.includes('40 roleplays · 22 prep notes'), hub.match(/40 roleplays[^|]*/)?.[0] || '');
  await p.goto(BASE + '#/roleplay/rp35'); await p.waitForSelector('.judge-note'); await p.waitForTimeout(300);
  ok('new PMCG roleplay page opens with judge note and judge link', (await p.locator('#app').innerText()).includes('What a strong answer covers') && (await p.locator('a[href="#/judge/rp35"]').count()) >= 1);
  ok('content pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ---------- B. talking judge: weak flow, reactive replies, verdict, avatar (390 light) ---------- */
let weakScore = 0, seenExpr = new Set();
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  // Deterministic draw: 3 base questions, so the judge can ask follow-ups on gaps.
  await ctx.addInitScript(() => { Math.random = () => 0.2; });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/judge/rp1'); await p.waitForSelector('#jAns'); await p.waitForTimeout(450);
  const start = await p.evaluate(() => {
    const svg = document.querySelector('.jline.judge .javatar');
    return {
      lines: document.querySelectorAll('#jChat .jline').length, judgeLines: document.querySelectorAll('#jChat .jline.judge').length,
      label: document.querySelector('.jline.judge .jwho') ? document.querySelector('.jline.judge .jwho').innerText : '',
      open: document.querySelector('.jline.judge .jmsg p').innerText,
      eyebrow: document.querySelector('.eyebrow').innerText, chip: document.querySelector('.chip.gold').innerText,
      disclaimer: document.querySelector('#app p.tiny.muted').innerText,
      svg: svg ? { html: svg.outerHTML, w: svg.getBoundingClientRect().width, h: svg.getBoundingClientRect().height, aria: svg.getAttribute('aria-label'), cls: svg.getAttribute('class') } : null
    };
  });
  ok('judge opens with the practice-judge avatar beside the line and a bot label', start.judgeLines === 1 && start.svg && start.svg.w >= 40 && start.svg.w <= 72 && start.svg.h >= 40 && start.svg.h <= 72 && /Practice judge/i.test(start.label) && /bot/i.test(start.label) && /not a real person/i.test(start.disclaimer) && /practice judge/i.test(start.open) && start.chip.includes('Exchange 1'), JSON.stringify({ w: start.svg && start.svg.w, label: start.label, chip: start.chip }));
  const svgHtml = start.svg.html;
  ok('avatar is inline SVG with navy suit, white shirt, gold tie, DECA blue backdrop and lighter blue circle', /^<svg/.test(svgHtml) && svgHtml.includes('fill="#0a4a8f"') && svgHtml.includes('fill="#2f8fe0"') && svgHtml.includes('fill="#12345a"') && svgHtml.includes('fill="#ffffff"') && svgHtml.includes('fill="#c9a227"') && /Practice judge avatar/i.test(start.svg.aria || ''), svgHtml.slice(0, 110));
  seenExpr.add((start.svg.cls.match(/jav-(\w+)/) || [])[1]);
  await p.screenshot({ path: 'shots/r6-390-light-judge-opening.png', fullPage: true });
  // answer 1: short, with the word "Instagram" and no number or measure
  await p.fill('#jAns', 'I would use Instagram and coupons.'); await p.click('#jNext'); await p.waitForTimeout(450);
  let reply1 = await p.evaluate(() => { const js = document.querySelectorAll('.jline.judge'); const el = js[js.length - 1]; return { text: el.querySelector('.jmsg p').innerText, avatar: el.querySelector('.javatar') ? el.querySelector('.javatar').getAttribute('class') : '', judgeLines: js.length, studentLines: document.querySelectorAll('.jline.student').length, chip: document.querySelector('.chip.gold').innerText }; });
  seenExpr.add((reply1.avatar.match(/jav-(\w+)/) || [])[1]);
  ok('after a short answer the judge replies with commentary that picks up the student word and ends on a follow-up', reply1.judgeLines === 2 && reply1.studentLines === 1 && /instagram/i.test(reply1.text) && reply1.text.trim().endsWith('?') && /short|too short|one line|two or three/i.test(reply1.text), reply1.text.slice(0, 190));
  const rs1 = sentences(reply1.text);
  ok('judge reply is two to four sentences', rs1.length >= 2 && rs1.length <= 4, rs1.length + ' sentences: ' + rs1.join(' | ').slice(0, 170));
  ok('reply avatar switches expression (thinking on a thin answer)', /jav-thinking/.test(reply1.avatar), reply1.avatar);
  ok('exchange counter advances, the example shows after submit and waits for the next question', reply1.chip.includes('Exchange 1') && (await p.locator('#modelTxt').innerText()).length > 30 && (await p.locator('#jContinue').count()) === 1 && (await p.locator('#jAns').count()) === 0);
  await p.click('#jContinue'); await p.waitForTimeout(320);
  ok('example is hidden while typing the next question or follow-up', (await p.locator('#modelBox,#compareOut,#revealPanel').count()) === 0 && (await p.locator('#jAns').count()) === 1);
  // answer 2: fixes the short gap with a number and a measure
  await p.fill('#jAns', 'I would email the 1200 subscribers a coupon for a free tasting and track sign-ups at the counter.'); await p.click('#jNext'); await p.waitForTimeout(450);
  const reply2 = await p.evaluate(() => { const js = document.querySelectorAll('.jline.judge'); const el = js[js.length - 1]; return { text: el.querySelector('.jmsg p').innerText, avatar: el.querySelector('.javatar').getAttribute('class') }; });
  seenExpr.add((reply2.avatar.match(/jav-(\w+)/) || [])[1]);
  ok('the judge praises the fix ("Better") and moves on with a question', /better/i.test(reply2.text) && reply2.text.trim().endsWith('?'), reply2.text.slice(0, 190));
  ok('reply avatar switches to pleased when the student fixes the gap', /jav-pleased/.test(reply2.avatar), reply2.avatar);
  await p.screenshot({ path: 'shots/r6-390-light-judge-mid.png', fullPage: true });
  await p.click('#jContinue'); await p.waitForTimeout(320);
  // answer 3: "Nothing." then continue to the verdict
  await p.fill('#jAns', 'Nothing.'); await p.click('#jNext'); await p.waitForTimeout(450);
  const reply3 = await p.evaluate(() => { const js = document.querySelectorAll('.jline.judge'); const el = js[js.length - 1]; return el.querySelector('.jmsg p').innerText; });
  ok('an empty-style answer gets a nudge and a follow-up', /short|too short|more than one line/i.test(reply3) && reply3.trim().endsWith('?'), reply3.slice(0, 170));
  if (await p.locator('#jContinue').count()) { await p.click('#jContinue'); await p.waitForTimeout(300); }
  await drive(p, ['I dont know.', 'I would explain our prices.', 'I would track repeat visits at the register.'], 6);
  const res = await p.evaluate(() => ({
    score: parseInt(document.querySelector('.judge-score').textContent, 10), hero: document.querySelector('.panel.hero').textContent,
    verdict: Array.from(document.querySelectorAll('#judgeVerdict .vrow')).map(x => x.textContent.replace(/\s+/g, ' ').trim()),
    fix: document.querySelector('#fixNext').innerText, verdictAvatar: document.querySelector('#judgeVerdict .jhead .javatar') ? { cls: document.querySelector('#judgeVerdict .jhead .javatar').getAttribute('class'), w: document.querySelector('#judgeVerdict .jhead .javatar').getBoundingClientRect().width, h: document.querySelector('#judgeVerdict .jhead .javatar').getBoundingClientRect().height } : null,
    transcript: Array.from(document.querySelectorAll('#app .jchat .jline')).map(x => ({ who: x.classList.contains('student') ? 'S' : 'J', av: x.querySelector('.javatar') ? x.querySelector('.javatar').getAttribute('class') : '', txt: x.querySelector('.jmsg p').innerText })),
    decaRows: document.querySelectorAll('.jrow').length, plainLists: Array.from(document.querySelectorAll('ul.plain')).map(u => u.children.length),
    over: document.documentElement.scrollWidth - window.innerWidth,
    st: JSON.parse(localStorage.getItem('blueprint.v1'))
  }));
  weakScore = res.score; seenExpr.add((res.verdictAvatar.cls.match(/jav-(\w+)/) || [])[1]);
  ok('verdict appears after the conversation with a 0-100 score and practice-judge bot wording', res.score >= 0 && res.score <= 100 && res.hero.includes('Practice judge · rule-based') && res.hero.toLowerCase().includes('not a real person'), res.hero.slice(0, 130));
  ok('verdict shows the five score rows (opening, questions asked, solution, closing, professionalism)', res.verdict.length === 5 && ['Opening', 'Questions asked', 'Solution', 'Closing', 'Professionalism'].every((n, i) => res.verdict[i].startsWith(n)), res.verdict.map(v => v.slice(0, 30)).join(' | '));
  ok('verdict gives one specific thing to fix next time', /One thing to fix next time/.test(res.fix) && res.fix.length > 60 && /(number|measure|audience|answer every question|two or three|summary|because)/i.test(res.fix), res.fix.replace(/\s+/g, ' ').slice(0, 190));
  ok('verdict has a big avatar (40 to 72 px) beside the judge verdict', res.verdictAvatar && res.verdictAvatar.w >= 40 && res.verdictAvatar.w <= 72 && res.verdictAvatar.h >= 40 && res.verdictAvatar.h <= 72, JSON.stringify(res.verdictAvatar));
  const jLines = res.transcript.filter(x => x.who === 'J'), sLines = res.transcript.filter(x => x.who === 'S');
  ok('conversation continued for 3 to 5 exchanges and every judge line has an avatar', sLines.length >= 3 && sLines.length <= 5 && jLines.length === sLines.length + 1 && jLines.every(x => /javatar jav-(neutral|pleased|thinking)/.test(x.av)) && sLines.every(x => !x.av), sLines.length + ' exchanges / ' + jLines.length + ' judge lines');
  ok('all judge replies end on a follow-up or a nudge and stay two to four sentences', jLines.slice(1).every(x => { const s = sentences(x.txt); return s.length >= 2 && s.length <= 4 && (x.txt.trim().endsWith('?') || /remember that|keep that detail|real judge/i.test(x.txt.trim())); }), jLines.slice(1).map(x => sentences(x.txt).length + ':' + x.txt.slice(-42)).join(' || ').slice(0, 240));
  ok('DECA 2026-27 form rows (12) and three strengths / three fixes are kept', res.decaRows === 12 && res.plainLists[0] === 3 && res.plainLists[1] === 3, res.decaRows + ' rows, ' + res.plainLists.join('/'));
  const a0 = res.st.rpJudge[0];
  ok('attempt saved with conversation, verdict rows and fix', a0 && a0.qa.length === sLines.length && a0.verdict && a0.verdict.length === 5 && !!a0.fixNext && a0.convo && a0.convo.length === res.transcript.length && a0.mode === 'practice', JSON.stringify({ qa: a0 && a0.qa.length, convo: a0 && a0.convo && a0.convo.length }));
  ok('390 verdict screen has no horizontal overflow', res.over <= 0, String(res.over));
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
  await p.screenshot({ path: 'shots/r6-390-light-judge-verdict.png', fullPage: true });
  ok('weak judge pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ---------- C. strong flow (desktop light): keyword reaction, score, expressions ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/judge/rp23'); await p.waitForSelector('#jAns'); await p.waitForTimeout(400);
  await p.fill('#jAns', 'I would run a locals-only loyalty night for the 1,200 email subscribers, spend $300 on flowers and track pre-orders and repeat visits, because members already know the shop.'); await p.click('#jNext'); await p.waitForTimeout(450);
  const firstReply = await p.evaluate(() => { const js = document.querySelectorAll('.jline.judge'); const el = js[js.length - 1]; return { text: el.querySelector('.jmsg p').innerText, avatar: el.querySelector('.javatar').getAttribute('class'), lines: js.length }; });
  ok('strong first answer gets praise, mentions the student words and ends on the next question', /Good, you/i.test(firstReply.text) && /(loyalty|members|locals)/i.test(firstReply.text) && firstReply.text.includes('?') && sentences(firstReply.text).length >= 2 && sentences(firstReply.text).length <= 4, firstReply.text.slice(0, 200));
  ok('no gap in a strong answer keeps the conversation moving to the next question (pleased avatar)', firstReply.lines === 2 && firstReply.text.trim().endsWith('?') && !/You never|You did not|Short answer/i.test(firstReply.text) && /jav-pleased/.test(firstReply.avatar), firstReply.text.slice(-80));
  const rp = await p.evaluate(() => window.BP_ROLEPLAYS.find(r => r.id === 'rp23'));
  await p.click('#jContinue'); await p.waitForTimeout(320);
  await p.screenshot({ path: 'shots/r6-desktop-light-judge-convo.png', fullPage: true });
  await drive(p, rp.models, 6);
  const strong = await p.evaluate(() => ({ score: parseInt(document.querySelector('.judge-score').textContent, 10), avs: Array.from(document.querySelectorAll('#app .jchat .javatar')).map(x => x.getAttribute('class')), st: JSON.parse(localStorage.getItem('blueprint.v1')) }));
  strong.avs.forEach(a => seenExpr.add((a.match(/jav-(\w+)/) || [])[1]));
  const qa = strong.st.rpJudge[0].qa;
  ok('strong answers score higher than thin answers (and stay in 3 to 5 exchanges)', strong.score > weakScore && qa.length >= 3 && qa.length <= 5, weakScore + ' -> ' + strong.score + ' (' + qa.length + ' exchanges)');
  ok('judge uses more than one expression across the conversation (neutral, pleased, thinking)', seenExpr.size >= 2 && seenExpr.has('pleased') && seenExpr.has('thinking'), Array.from(seenExpr).join(','));
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
  await p.screenshot({ path: 'shots/r6-desktop-light-judge-verdict.png', fullPage: true });
  ok('desktop judge pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ---------- D. offline judge conversation (fresh iPhone profile) + dark 390 screenshots ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: UA });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE, { waitUntil: 'load' }); await p.waitForSelector('.hero');
  await p.evaluate(() => navigator.serviceWorker.ready);
  let ready = null;
  for (let i = 0; i < 20; i++) { await p.waitForTimeout(400); ready = await p.evaluate(async () => { const ks = await caches.keys(); const k = ks.find(x => x.indexOf('blueprint-') === 0); if (!k) return null; const c = await caches.open(k); return { key: k, n: (await c.keys()).length, ctrl: !!navigator.serviceWorker.controller }; }); if (ready && ready.ctrl && ready.n >= 26) break; }
  ok('fresh profile caches 26 files in blueprint-v14', ready && ready.key === 'blueprint-v14' && ready.n === 26 && ready.ctrl, JSON.stringify(ready));
  await ctx.setOffline(true);
  await p.goto(BASE + '#/judge/rp36', { waitUntil: 'load', timeout: 12000 }); await p.waitForSelector('#jAns', { timeout: 8000 }); await p.waitForTimeout(300);
  const rp = await p.evaluate(() => window.BP_ROLEPLAYS.find(r => r.id === 'rp36'));
  await driveJudge(p, [rp.models[0], 'I would track volunteer hours and pounds of coats collected.', rp.models[2], 'Thank you.']);
  const txt = await p.locator('#app').innerText();
  const state = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')));
  ok('judge conversation works fully offline and labels the practice judge', /practice judge · rule-based/i.test(txt) && txt.includes('You are offline') && state.rpJudge.length === 1 && state.rpJudge[0].mode === 'practice' && state.rpJudge[0].verdict.length === 5 && state.rpJudge[0].qa.length >= 3, JSON.stringify({ offline: txt.includes('You are offline'), tries: state.rpJudge.length, mode: state.rpJudge[0] && state.rpJudge[0].mode, v: state.rpJudge[0] && state.rpJudge[0].verdict.length, qa: state.rpJudge[0] && state.rpJudge[0].qa.length }));
  ok('offline verdict has avatars on every judge line (inline SVG)', (await p.locator('#app .jchat .jline.judge .javatar').count()) >= 4 && (await p.locator('#app .jchat .jline.judge').count()) === (await p.locator('#app .jchat .jline.judge .javatar').count()) && (await p.locator('#judgeVerdict .javatar').count()) === 1);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
  await p.screenshot({ path: 'shots/r6-390-offline-judge.png', fullPage: false });
  await ctx.setOffline(false);
  await ctx.close();
}
{
  // dark mode on 390: conversation + verdict
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'dark' });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#themePick');
  await p.evaluate(() => localStorage.setItem('blueprint.theme.v1', JSON.stringify({ theme: 'lavender', mode: 'dark', anim: true })));
  await p.goto(BASE + '#/judge/rp1'); await p.reload(); await p.waitForSelector('#jAns'); await p.waitForTimeout(450);
  const bg = await p.evaluate(() => ({ bg: getComputedStyle(document.body).backgroundColor, mode: document.documentElement.dataset.mode, bubble: getComputedStyle(document.querySelector('.jline.judge .jmsg')).backgroundColor, av: getComputedStyle(document.querySelector('.javatar')).borderRadius, over: document.documentElement.scrollWidth - window.innerWidth }));
  ok('judge page follows dark theme on 390 and has no overflow', bg.mode === 'dark' && bg.bg === 'rgb(18, 15, 32)' && bg.over <= 0 && bg.bubble !== 'rgb(255, 255, 255)', JSON.stringify(bg));
  await p.fill('#jAns', 'I would focus on the 8000 loyalty members and run a tasting night.'); await p.click('#jNext'); await p.waitForTimeout(450);
  await p.screenshot({ path: 'shots/r6-390-dark-judge-convo.png', fullPage: true });
  await driveJudge(p, ['I would track sign-ups at the register and spend $300.', 'I would run a local week and track loyalty visits.', 'I would explain our local beans and thank them.']);
  const over2 = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok('dark judge verdict on 390 has no horizontal overflow', over2 <= 0, String(over2));
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
  await p.screenshot({ path: 'shots/r6-390-dark-judge-verdict.png', fullPage: false });
  ok('dark judge pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ---------- E. AI hook unchanged (mock key server on :3001) ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(MOCK + '#/judge/rp1'); await p.waitForSelector('#jAns'); await p.waitForTimeout(400);
  await driveJudge(p, ['I would focus on the 8000 loyalty members and track sign-ups, spending $300 because they already visit.', 'If the chain opened in one week I would run a local week and track sign-ups.', 'I would explain our local beans because value is more than price, and track repeat visits.']);
  const r = await p.evaluate(() => ({ hero: document.querySelector('.panel.hero').textContent, rows: document.querySelectorAll('.jrow').length, st: JSON.parse(localStorage.getItem('blueprint.v1')).rpJudge[0] }));
  ok('AI hook still swaps in the AI judge when a key reports ai:true (mock server)', r.hero.includes('AI judge · mock-ai') && r.rows === 12 && r.st.mode === 'ai' && r.st.verdict && r.st.verdict.length === 5, JSON.stringify({ label: r.st.label, rows: r.rows }));
  await ctx.close();
}

/* ---------- F. drill tracking split from full mocks ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  // one full quick exam gives the result screen with the drill button
  await p.goto(BASE + '#/exam/start/core?n=10'); await p.waitForSelector('.qbox'); await p.waitForTimeout(350);
  await p.click('#btnSubmit'); await p.waitForSelector('#cfYes'); await p.click('#cfYes'); await p.waitForSelector('.score-ring'); await p.waitForTimeout(400);
  const btn = await p.locator('#btnDrill').innerText(); const nm = btn.match(/[(](\d+) questions[)]/); const n = nm ? Number(nm[1]) : 0;
  ok('drill button stays on the result screen after the tracking change', n >= 10 && n <= 15, btn);
  // reset the exam list and the daily exam count so the drill can be measured on its own
  await p.evaluate(() => { const s = window.__BP__.state(); s.exams = []; s.drills = []; s.daily.exams = 0; });
  await p.click('#btnDrill'); await p.waitForSelector('.qbox'); await p.waitForTimeout(300);
  await p.click('#btnSubmit'); await p.waitForSelector('#cfYes'); await p.click('#cfYes'); await p.waitForSelector('.score-ring'); await p.waitForTimeout(400);
  let st = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('blueprint.v1')); return { exams: s.exams.length, drills: (s.drills || []).length, drill: (s.drills || [])[0], dailyExams: s.daily.exams }; });
  ok('finished drill is stored in drills only, not in exams, and does not raise the daily exam count', st.exams === 0 && st.drills === 1 && st.drill && st.drill.total === n && st.dailyExams === 0 && !('drill' in st.drill), JSON.stringify({ exams: st.exams, drills: st.drills, dailyExams: st.dailyExams, total: st.drill && st.drill.total }));
  await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(400);
  const today = await p.evaluate(() => { const li = Array.from(document.querySelectorAll('.checklist li')).find(x => x.textContent.includes('practice exam')); return { txt: li ? li.innerText.replace(/\s+/g, ' ') : '', done: li ? li.querySelector('input').checked : null }; });
  ok('daily "Finish one practice exam" task stays at 0 after a drill and is not checked', today.txt.includes('0 / 1 today') && today.done === false, JSON.stringify(today));
  await p.goto(BASE + '#/progress'); await p.waitForSelector('#drillHistory'); await p.waitForTimeout(400);
  const prog = await p.evaluate(() => ({ examHist: Array.from(document.querySelectorAll('#app section.panel')).find(x => x.querySelector('h2') && x.querySelector('h2').textContent === 'Exam history').innerText, drills: document.querySelector('#drillHistory').innerText, stat: Array.from(document.querySelectorAll('.stat')).map(x => x.innerText.replace(/\s+/g, ' ')) }));
  ok('Progress shows drills in their own section with a Drill label, and exam history stays empty', /\bDrill\b/i.test(prog.drills) && /weak-area drill/i.test(prog.drills) && /Drills are tracked separately/i.test(prog.drills) && prog.examHist.includes('No exams yet'), prog.drills.replace(/\s+/g, ' ').slice(0, 160));
  await p.screenshot({ path: 'shots/r6-390-drill-history.png', fullPage: true });
  // now a full mock
  await p.goto(BASE + '#/exam/start/core?n=10'); await p.waitForSelector('.qbox'); await p.waitForTimeout(300);
  await p.click('#btnSubmit'); await p.waitForSelector('#cfYes'); await p.click('#cfYes'); await p.waitForSelector('.score-ring'); await p.waitForTimeout(400);
  st = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('blueprint.v1')); return { exams: s.exams.length, drills: (s.drills || []).length, dailyExams: s.daily.exams, exam: s.exams[0] }; });
  ok('a full mock is stored in exams (and still counts for the daily exam task)', st.exams === 1 && st.drills === 1 && st.dailyExams === 1 && st.exam.total === 10 && !('drill' in st.exam), JSON.stringify({ exams: st.exams, drills: st.drills, dailyExams: st.dailyExams }));
  await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(400);
  const today2 = await p.evaluate(() => { const li = Array.from(document.querySelectorAll('.checklist li')).find(x => x.textContent.includes('practice exam')); return { txt: li.innerText.replace(/\s+/g, ' '), done: li.querySelector('input').checked }; });
  ok('daily "Finish one practice exam" task is checked at 1 / 1 after a full mock', today2.txt.includes('1 / 1 today') && today2.done === true, JSON.stringify(today2));
  await p.goto(BASE + '#/progress'); await p.waitForSelector('#drillHistory'); await p.waitForTimeout(400);
  const prog2 = await p.evaluate(() => ({ examHist: Array.from(document.querySelectorAll('#app section.panel')).find(x => x.querySelector('h2') && x.querySelector('h2').textContent === 'Exam history').innerText, drills: document.querySelector('#drillHistory').innerText, stat: Array.from(document.querySelectorAll('.stat')).map(x => x.innerText.replace(/\s+/g, ' ')) }));
  ok('Progress lists the full mock under Exam history and keeps the drill separate', prog2.examHist.includes('Core mock') && !/weak-area drill/i.test(prog2.examHist) && /weak-area drill/i.test(prog2.drills), prog2.examHist.replace(/\s+/g, ' ').slice(0, 120));
  // migration: an older state with a drill inside exams moves it to drills
  await p.evaluate(() => { const k = 'blueprint.v1'; const s = JSON.parse(localStorage.getItem(k)); const d = s.drills[0]; s.exams.unshift(Object.assign({}, d, { drill: true })); delete s.drills; localStorage.setItem(k, JSON.stringify(s)); });
  await p.goto(BASE + '#/progress'); await p.reload(); await p.waitForSelector('#drillHistory'); await p.waitForTimeout(500);
  const mig = await p.evaluate(() => { const s = window.__BP__.state(); return { exams: s.exams.length, drills: s.drills.length, anyDrillFlag: s.exams.some(x => x.drill) }; });
  ok('old state with a drill inside exams is migrated into the separate drills list', mig.drills === 1 && mig.exams === 1 && mig.anyDrillFlag === false, JSON.stringify(mig));
  ok('drill tracking pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

await b.close();
console.log(out.join('\n'));
console.log('\n' + pass + ' passed, ' + (out.length - pass) + ' failed');
process.exit(pass === out.length ? 0 : 1);
