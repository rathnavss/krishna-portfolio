// Round 5 test: content growth (840 exam questions, 34 roleplays, 20 prep outlines), weak-area drill, practice judge example answers + typed compare.
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:3000/';
const b = await chromium.launch({ args: ['--no-sandbox'] });
const out = []; let pass = 0;
const ok = (n, c, x) => { out.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' — ' + String(x).slice(0, 260) : '')); if (c) pass++; };

/* ---------- A. content counts in the UI + data (desktop) ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(300);
  const counts = await p.evaluate(() => window.__BP__.counts());
  ok('exam bank has 840 questions (120 per cluster)', counts.exams === 840, JSON.stringify(counts));
  ok('roleplays 40, projects 22, cards 3908, events 60, tips 51', counts.roleplays === 40 && counts.projects === 22 && counts.cards === 3908 && counts.events === 60 && counts.tips === 51, JSON.stringify(counts));
  await p.goto(BASE + '#/exams'); await p.waitForSelector('.deck-card'); await p.waitForTimeout(300);
  const deckTexts = await p.locator('.deck-card').allInnerTexts();
  ok('all 7 cluster cards show 120 practice questions in the bank', deckTexts.length === 7 && deckTexts.every(t => t.includes('120 practice questions in the bank')), deckTexts.map(t => (t.match(/(\d+) practice/) || [])[1]).join(','));
  await p.screenshot({ path: 'shots/r5-desktop-exams.png' });
  await p.goto(BASE + '#/study'); await p.waitForSelector('.hub-card'); await p.waitForTimeout(300);
  const hub = (await p.locator('.hub-card').allInnerTexts()).join(' || ');
  ok('Study hub shows 840 practice questions and 40 roleplays · 22 prep notes', hub.includes('840 practice questions') && hub.includes('40 roleplays · 22 prep notes'), hub.replace(/\s+/g, ' ').slice(0, 260));
  await p.goto(BASE + '#/roleplay'); await p.waitForSelector('a[href^="#/roleplay/rp"]'); await p.waitForTimeout(300);
  const rpCount = await p.locator('a[href^="#/roleplay/rp"]').count();
  const txt = await p.locator('#app').innerText();
  ok('roleplay page lists 40 scenarios and 22 prep notes', rpCount === 40 && txt.includes('40 original scenarios') && txt.includes('22 entries'), rpCount + ' / ' + txt.slice(0, 90).replace(/\s+/g, ' '));
  ok('new roleplay scenarios appear (rp23 florist, rp33 paycheck, rp34 busy shift)', await p.locator('a[href="#/roleplay/rp23"]').count() === 1 && await p.locator('a[href="#/roleplay/rp33"]').count() === 1 && await p.locator('a[href="#/roleplay/rp34"]').count() === 1 && await p.locator('a[href="#/roleplay/rp34"]').count() === 1);
  ok('new prep outlines appear (BLTDM, EIB, HTPS, PMCG, PMFL) and total 22 project links', await p.locator('a[href^="#/project/"]').count() === 22 && ['BLTDM', 'EIB', 'HTPS', 'PMCG', 'PMFL'].every(k => txt.includes(k)), (await p.locator('a[href^="#/project/"]').count()) + '');
  const rc = await p.evaluate(() => { const m = {}; window.BP_ROLEPLAYS.forEach(r => m[r.cluster] = (m[r.cluster] || 0) + 1); return { m, bad: window.BP_ROLEPLAYS.filter(r => !r.models || r.models.length !== 3 || r.questions.length !== 3).map(r => r.id), newNote: window.BP_ROLEPLAYS.filter(r => parseInt(r.id.slice(2), 10) >= 23).every(r => /^What a strong answer covers:/.test(r.judgeNote || '')) }; });
  ok('all 40 roleplays have 3 questions and 3 model answers', rc.bad.length === 0 && JSON.stringify(rc.m) === JSON.stringify({ marketing: 7, finance: 5, hospitality: 6, entrepreneurship: 5, bma: 11, pfl: 3, core: 3 }), JSON.stringify(rc));
  await p.screenshot({ path: 'shots/r5-desktop-roleplay-list.png' });
  // rp23 detail shows judge note
  await p.goto(BASE + '#/roleplay/rp23'); await p.waitForSelector('.judge-note'); await p.waitForTimeout(300);
  const rp23 = await p.locator('#app').innerText();
  ok('new roleplay page shows the judge note on what a strong answer covers', rp23.includes('What a strong answer covers') && rp23.includes('pre-order offer with a deadline'), rp23.replace(/\s+/g, ' ').slice(0, 120));
  // spot-check cluster topic spread in the data: new rows follow blueprint weighting (largest blueprint topic has the most questions in the bank)
  const topicCheck = await p.evaluate(() => { const BP = window.BP_BLUEPRINT, E = window.BP_EXAMS, res = {}; Object.keys(E).forEach(c => { const cnt = {}; E[c].forEach(q => cnt[q.t] = (cnt[q.t] || 0) + 1); const topBlueprint = Object.keys(BP[c]).sort((a, b) => BP[c][b] - BP[c][a]).slice(0, 2); const topBank = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 2); res[c] = { topBlueprint, topBank, n: E[c].length, byTopic: cnt }; }); return res; });
  ok('each cluster has 120 questions and its top topics match the blueprint heavy areas', Object.values(topicCheck).every(x => x.n === 120 && x.topBank[0] === x.topBlueprint[0]), Object.entries(topicCheck).map(([c, x]) => c + ': top bank ' + x.topBank[0] + ' (' + x.byTopic[x.topBank[0]] + '), blueprint ' + x.topBlueprint[0]).join(' | '));
  ok('desktop content pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ---------- B. drill weak areas (390 phone) ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/exam/start/core?n=10'); await p.waitForSelector('.qbox'); await p.waitForTimeout(350);
  // submit with every question unanswered, so every topic in the attempt is missed
  const qTopics = [];
  for (let i = 0; i < 10; i++) {
    qTopics.push((await p.locator('.panel .tiny.muted').filter({ hasText: 'Topic:' }).first().innerText()).replace('Topic: ', '').trim());
    const next = p.locator('#btnNext'); if (i < 9) { await next.click(); await p.waitForTimeout(120); }
  }
  const weak = Array.from(new Set(qTopics));
  await p.click('#btnSubmit'); await p.waitForSelector('#cfYes'); await p.click('#cfYes');
  await p.waitForSelector('.score-ring'); await p.waitForTimeout(400);
  const resTxt = await p.locator('#app').innerText();
  ok('result screen scores 0/10 when nothing is answered and lists missed questions', resTxt.includes('0 of 10 correct') && resTxt.includes('Review missed questions (10)') && resTxt.includes('0%'), resTxt.replace(/\s+/g, ' ').slice(0, 90));
  const drillBtn = await p.locator('#btnDrill').innerText().catch(() => '');
  const dm = /Drill weak areas \((\d+) questions\)/.exec(drillBtn);
  const n = dm ? Number(dm[1]) : 0;
  ok('result screen shows a Drill weak areas button with 10 to 15 questions', !!dm && n >= 10 && n <= 15, drillBtn + ' | weak topics: ' + weak.join(', '));
  ok('drill note lists only the missed topics and the full retake button stays', resTxt.includes('from only the ' + weak.length + ' topics you missed') && weak.every(t => resTxt.includes(t)) && (await p.locator('#btnRetake').innerText()) === 'Retake with new shuffle', resTxt.replace(/\s+/g, ' ').match(/Drill uses[^.]*\./)?.[0] || '');
  await p.screenshot({ path: 'shots/r5-390-result-drill.png', fullPage: true });
  await p.click('#btnDrill'); await p.waitForSelector('.qbox'); await p.waitForTimeout(350);
  const runTxt = await p.locator('#app').innerText();
  ok('drill starts a short session labelled Weak-area drill with only missed topics shown', runTxt.includes('Weak-area drill') && runTxt.includes('Weak-area drill on:') && runTxt.includes('Q 1/' + n), runTxt.replace(/\s+/g, ' ').slice(0, 120));
  const topicsSeen = [];
  for (let i = 0; i < n; i++) {
    const t = (await p.locator('.panel .tiny.muted').filter({ hasText: 'Topic:' }).first().innerText()).replace('Topic: ', '').trim();
    topicsSeen.push(t);
    if (i < n - 1) { await p.click('#btnNext'); await p.waitForTimeout(100); }
  }
  ok('every drill question belongs to a topic missed in the first attempt', topicsSeen.every(t => weak.includes(t)) && topicsSeen.length === n, 'drill topics: ' + Array.from(new Set(topicsSeen)).join(', '));
  ok('drill question count is the session length on every question (Q ' + n + '/' + n + ')', (await p.locator('.exam-top .chip').innerText()).includes('Q ' + n + '/' + n), await p.locator('.exam-top .chip').innerText());
  // answer one question and submit
  await p.locator('.opt').first().click(); await p.waitForTimeout(150);
  await p.click('#btnSubmit'); await p.waitForSelector('#cfYes'); await p.click('#cfYes');
  await p.waitForSelector('.score-ring'); await p.waitForTimeout(400);
  const rTxt = await p.locator('#app').innerText();
  const hist = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('blueprint.v1')); return { drills: s.drills || [], exams: s.exams || [] }; });
  ok('drill result is labelled weak-area drill and saved in the separate drills list', rTxt.toLowerCase().includes('weak-area drill') && hist.drills.length === 1 && hist.drills[0].total === n && hist.exams.length === 1 && hist.exams[0].total === 10, JSON.stringify({ drills: hist.drills.length, exams: hist.exams.length }));
  ok('drill result still offers a retake of this drill and a drill button for newly missed topics', (await p.locator('#btnRetake').innerText()) === 'Retake this drill' && (await p.locator('#btnDrill').count()) === 1, await p.locator('#btnRetake').innerText());
  await p.click('#btnRetake'); await p.waitForSelector('.qbox'); await p.waitForTimeout(300);
  ok('Retake this drill starts the same drill length and topics again', (await p.locator('#app').innerText()).includes('Weak-area drill') && (await p.locator('.exam-top .chip').innerText()).includes('Q 1/' + n), await p.locator('.exam-top .chip').innerText());
  // full retake still goes back to the full bank
  await p.goto(BASE + '#/exam/result').catch(() => {});
  await p.goto(BASE + '#/exams'); await p.waitForSelector('.deck-card'); await p.waitForTimeout(300);
  await p.locator('.deck-card').first().locator('a', { hasText: '25-question mock' }).click(); await p.waitForSelector('.qbox'); await p.waitForTimeout(300);
  ok('full 25-question mock still starts normally', (await p.locator('.exam-top .chip').innerText()).includes('Q 1/25') && !(await p.locator('#app').innerText()).includes('Weak-area drill'), await p.locator('.exam-top .chip').innerText());
  // exam history line shows the drill label
  await p.goto(BASE + '#/progress'); await p.waitForSelector('#app'); await p.waitForTimeout(400);
  ok('progress drill history shows the drill session with its own label', (await p.locator('#drillHistory').innerText()).includes('weak-area drill') && (await p.locator('#drillHistory').innerText()).includes('Drill'));
  ok('drill pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ---------- C. practice judge: example hidden until after submit ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/judge/rp23'); await p.waitForSelector('#jAns'); await p.waitForTimeout(400);
  ok('example answer and comparison are hidden while answering question 1', (await p.locator('#modelBox,#modelTxt,#compareOut,#jCompare').count()) === 0 && (await p.locator('#jAns').evaluate(el => el.tagName)) === 'TEXTAREA' && (await p.locator('#jAsk h2').innerText()).length > 12);
  await p.screenshot({ path: 'shots/r5-390-judge-hidden.png', fullPage: true });
  await p.fill('#jAns', 'I would call the customer before the promised time and give a new delivery window the same day, then track late deliveries each week.');
  await p.waitForTimeout(200);
  ok('typing does not reveal the example or compare live', (await p.locator('#modelBox,#compareOut').count()) === 0);
  await p.click('#jNext'); await p.waitForTimeout(450);
  ok('after submit the example answer appears with its label and the comparison', (await p.locator('#modelBox .chip').innerText()) === 'Example answer' && (await p.locator('#modelBox').innerText()).includes('One good answer. Not the only right one.') && (await p.locator('#modelTxt').innerText()).length > 60 && /Your answer has \d+ words and uses \d+ of \d+ key ideas/.test(await p.locator('#compareOut').innerText()) && (await p.locator('#jAns').count()) === 0);
  await p.click('#jContinue'); await p.waitForTimeout(320);
  ok('example is hidden again while typing the next question', (await p.locator('#modelBox,#compareOut,#revealPanel').count()) === 0 && (await p.locator('#jAns').count()) === 1);
  let guard = 0;
  while (guard < 12) {
    if (await p.locator('#jContinue').count()) { await p.click('#jContinue'); await p.waitForTimeout(300); guard++; continue; }
    if (await p.locator('#jScore').count()) { await p.click('#jScore'); break; }
    if (await p.locator('#jAns').count()) { await p.fill('#jAns', 'I would add a free bouquet and log the delay so the same route problem does not happen again next week.'); await p.click('#jNext'); await p.waitForTimeout(430); guard++; continue; }
    await p.waitForTimeout(120);
  }
  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(500);
  const rTxt = await p.locator('#app').innerText();
  const attempt = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')).rpJudge[0]);
  ok('finishing the conversation still gives the DECA scoring rows and score out of 100', rTxt.includes('Score breakdown') && rTxt.includes('Performance indicators') && rTxt.includes('Solution') && rTxt.includes('Overall impression') && attempt && attempt.score >= 0 && attempt.score <= 100 && attempt.mode === 'practice', JSON.stringify({ score: attempt && attempt.score, rows: attempt && attempt.rows.length }));
  ok('practice judge label is unchanged (Practice judge · rule-based)', rTxt.toLowerCase().includes('practice judge · rule-based'), rTxt.replace(/\s+/g, ' ').slice(0, 120));
  ok('judge answers saved with the text the student typed and its example', attempt.qa.length >= 3 && attempt.qa.length <= 5 && attempt.qa.every(x => typeof x.a === 'string' && x.a.length > 0 && typeof x.ex === 'string' && x.ex.length > 20), JSON.stringify(attempt.qa.map(x => [x.kind, x.a.length, x.ex.length])));
  ok('judge pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}
/* old roleplay also hides the example on its first question (rp1, desktop) */
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(BASE + '#/judge/rp1'); await p.waitForSelector('#jAns'); await p.waitForTimeout(400);
  ok('existing roleplay rp1 also hides the example while answering question 1', (await p.locator('#modelBox,#compareOut').count()) === 0 && (await p.locator('#jPoolNote').innerText()).includes('practice judge questions'));
  await p.screenshot({ path: 'shots/r5-desktop-judge-hidden.png', fullPage: true });
  await ctx.close();
}

await b.close();
console.log(out.join('\n'));
console.log('\n' + pass + ' passed, ' + (out.length - pass) + ' failed');
process.exit(pass === out.length ? 0 : 1);
