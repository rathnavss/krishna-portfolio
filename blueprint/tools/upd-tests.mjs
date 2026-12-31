import fs from 'fs';
const root = process.cwd();
const rep = (s, a, b, all) => { if (!s.includes(a)) throw new Error('MISSING: ' + a.slice(0, 80)); return all ? s.split(a).join(b) : s.replace(a, b); };

/* ---------- round3-live.mjs ---------- */
{
  let t = fs.readFileSync(root + '/tools/round3-live.mjs', 'utf8');
  const loop1 = "  for (let i = 0; i < 3; i++) { await p.fill('#jAns', ans[i]); if (i < 2) { await p.click('#jNext'); await p.waitForTimeout(200); } }\n  await p.click('#jNext'); await p.waitForSelector('.judge-score', { timeout: 8000 }); await p.waitForTimeout(400);";
  const new1 = "  { let i = 0; while (await p.locator('#jAns').count() && i < 6) { await p.fill('#jAns', ans[i % ans.length]); await p.click('#jNext'); await p.waitForTimeout(350); i++; } }\n  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(400);";
  t = rep(t, loop1, new1);
  const loop2 = "  for (let i = 0; i < 3; i++) { await p.fill('#jAns', ans[i]); if (i < 2) { await p.click('#jNext'); await p.waitForTimeout(200); } }\n  await p.click('#jNext'); await p.waitForSelector('.judge-score'); await p.waitForTimeout(500);";
  const new2 = "  { let i = 0; while (await p.locator('#jAns').count() && i < 6) { await p.fill('#jAns', ans[i % ans.length]); await p.click('#jNext'); await p.waitForTimeout(350); i++; } }\n  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(500);";
  t = rep(t, loop2, new2);
  t = rep(t, "st.rpJudge[0].rows.length === 12 && st.rpJudge[0].qa.length === 3,", "st.rpJudge[0].rows.length === 12 && st.rpJudge[0].qa.length >= 3 && st.rpJudge[0].qa.length <= 5 && Array.isArray(st.rpJudge[0].verdict) && st.rpJudge[0].verdict.length === 5,");
  fs.writeFileSync(root + '/tools/round3-live.mjs', t);
  console.log('round3-live updated');
}

/* ---------- round3-test.mjs ---------- */
{
  let t = fs.readFileSync(root + '/tools/round3-test.mjs', 'utf8');
  const a = t.indexOf("  await p.locator('a[href=\"#/judge/rp1\"]').first().click(); await p.waitForSelector('#jAns'); await p.waitForTimeout(300);");
  const b = t.indexOf('  // history on roleplay page');
  if (a < 0 || b < 0 || b < a) throw new Error('round3-test markers');
  const block = `  await p.locator('a[href="#/judge/rp1"]').first().click(); await p.waitForSelector('#jAns'); await p.waitForTimeout(300);
  const openTxt = await p.locator('#app').textContent();
  ok('judge opens a labelled practice-judge conversation with the bot avatar', openTxt.includes('Practice judge · bot') && openTxt.includes('It is a bot, not a real person') && openTxt.includes('Exchange 1 · 3 to 5') && (await p.locator('.jline.judge .javatar').count()) === 1 && (await p.locator('#jMicNote').textContent()).length > 5);
  await p.screenshot({ path: 'shots/r3-desktop-judge-question.png' });
  await p.fill('#jAns', weak[0]); await p.click('#jNext'); await p.waitForTimeout(300);
  const j2 = await p.locator('.jline.judge').last().innerText();
  ok('a weak answer gets short judge commentary and a reactive follow-up', /too short|short/i.test(j2) && j2.trim().endsWith('?') && (await p.locator('.jline.judge').count()) === 2 && (await p.locator('.jline.judge').last().locator('.javatar').count()) === 1, j2.replace(/\\s+/g, ' ').slice(0, 180));
  let guard = 0;
  while (await p.locator('#jAns').count() && guard < 6) { await p.fill('#jAns', weak[guard % 3]); await p.click('#jNext'); await p.waitForTimeout(350); guard++; }
  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(400);
  const weakRes = await p.evaluate(() => ({
    score: document.querySelector('.judge-score').textContent.trim(),
    hero: document.querySelector('.panel.hero').textContent,
    rows: Array.from(document.querySelectorAll('.jrow')).length,
    secs: Array.from(document.querySelectorAll('.jsec > .row b')).map(x => x.textContent),
    verdict: Array.from(document.querySelectorAll('.vrow')).map(x => x.textContent.replace(/\\s+/g, ' ').trim()),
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
  guard = 0;
  while (await p.locator('#jAns').count() && guard < 6) { await p.fill('#jAns', strong[guard % 3]); await p.waitForTimeout(80); await p.click('#jNext'); await p.waitForTimeout(350); guard++; }
  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(400);
  const strongRes = await p.evaluate(() => ({ score: parseInt(document.querySelector('.judge-score').textContent, 10), rows: Array.from(document.querySelectorAll('.jrow')).map(x => x.textContent.replace(/\\s+/g, ' ').trim()), st: JSON.parse(localStorage.getItem('blueprint.v1')) }));
  ok('detailed answers score clearly higher than empty answers', strongRes.score > weakScore + 15 && strongRes.score <= 100 && strongRes.score >= 45, weakScore + ' -> ' + strongRes.score);
  ok('second attempt saved and labelled', strongRes.st.rpJudge.length === 2 && strongRes.st.rpJudge[0].score === strongRes.score);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
  await p.screenshot({ path: 'shots/r3-desktop-judge-result.png' });
`;
  t = t.slice(0, a) + block + t.slice(b);
  fs.writeFileSync(root + '/tools/round3-test.mjs', t);
  console.log('round3-test updated');
}

/* ---------- round5-test.mjs (previous round) ---------- */
{
  let t = fs.readFileSync(root + '/tools/round5-test.mjs', 'utf8');
  t = rep(t, "ok('roleplays 34, projects 20, cards 3908, events 60, tips 51', counts.roleplays === 34 && counts.projects === 20", "ok('roleplays 40, projects 22, cards 3908, events 60, tips 51', counts.roleplays === 40 && counts.projects === 22");
  t = rep(t, "ok('Study hub shows 840 practice questions and 34 roleplays · 20 prep notes', hub.includes('840 practice questions') && hub.includes('34 roleplays · 20 prep notes')", "ok('Study hub shows 840 practice questions and 40 roleplays · 22 prep notes', hub.includes('840 practice questions') && hub.includes('40 roleplays · 22 prep notes')");
  t = rep(t, "ok('roleplay page lists 34 scenarios and 20 prep notes', rpCount === 34 && txt.includes('34 original scenarios') && txt.includes('20 entries')", "ok('roleplay page lists 40 scenarios and 22 prep notes', rpCount === 40 && txt.includes('40 original scenarios') && txt.includes('22 entries')");
  t = rep(t, "ok('new prep outlines appear (BLTDM, EIB, HTPS) and total 20 project links', await p.locator('a[href^=\"#/project/\"]').count() === 20 && ['BLTDM', 'EIB', 'HTPS'].every(k => txt.includes(k))", "ok('new prep outlines appear (BLTDM, EIB, HTPS, PMCG, PMFL) and total 22 project links', await p.locator('a[href^=\"#/project/\"]').count() === 22 && ['BLTDM', 'EIB', 'HTPS', 'PMCG', 'PMFL'].every(k => txt.includes(k))");
  t = rep(t, "ok('all 34 roleplays have 3 questions and 3 model answers; new 12 have judge notes', rc.bad.length === 0 && rc.newNote && JSON.stringify(rc.m) === JSON.stringify({ marketing: 7, finance: 5, hospitality: 6, entrepreneurship: 5, bma: 5, pfl: 3, core: 3 })", "ok('all 40 roleplays have 3 questions and 3 model answers', rc.bad.length === 0 && JSON.stringify(rc.m) === JSON.stringify({ marketing: 7, finance: 5, hospitality: 6, entrepreneurship: 5, bma: 11, pfl: 3, core: 3 })");
  // drill tracking now separate
  t = rep(t, "const hist = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')).exams);\n  ok('drill result is labelled weak-area drill and saved in exam history as a drill', rTxt.toLowerCase().includes('weak-area drill') && hist[0] && hist[0].drill === true && hist[0].total === n && hist[1] && !hist[1].drill && hist[1].total === 10, JSON.stringify(hist.slice(0, 2).map(h => ({ c: h.cluster, t: h.total, d: !!h.drill }))));",
    "const hist = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('blueprint.v1')); return { drills: s.drills || [], exams: s.exams || [] }; });\n  ok('drill result is labelled weak-area drill and saved in the separate drills list', rTxt.toLowerCase().includes('weak-area drill') && hist.drills.length === 1 && hist.drills[0].total === n && hist.exams.length === 0, JSON.stringify({ drills: hist.drills.length, exams: hist.exams.length }));");
  t = rep(t, "ok('progress exam history marks the drill session', (await p.locator('#app').innerText()).includes('weak-area drill'));", "ok('progress drill history shows the drill session with its own label', (await p.locator('#drillHistory').innerText()).includes('weak-area drill') && (await p.locator('#drillHistory').innerText()).includes('Drill'));");
  // replace judge section C
  const a = t.indexOf('/* ---------- C. practice judge: example answers + typed compare ---------- */');
  const b = t.indexOf('/* old roleplay also has a model answer (rp1) on desktop */');
  if (a < 0 || b < 0) throw new Error('round5-test section C markers');
  const block = `/* ---------- C. practice judge: example answers + typed compare (now a conversation) ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/judge/rp23'); await p.waitForSelector('#jAns'); await p.waitForTimeout(400);
  const rp = await p.evaluate(() => window.BP_ROLEPLAYS.find(r => r.id === 'rp23'));
  const m1 = await p.locator('#modelBox').innerText();
  ok('judge question 1 shows a short model answer labelled as an example', (await p.locator('#modelBox .chip').innerText()) === 'Example answer' && m1.includes('One good answer') && (await p.locator('#modelTxt').innerText()) === rp.models[0], m1.replace(/\\s+/g, ' ').slice(0, 150));
  await p.screenshot({ path: 'shots/r5-390-judge-model.png', fullPage: true });
  ok('compare starts with a prompt and the answer box is a typed textarea', (await p.locator('#compareOut').innerText()).includes('Type your answer') && (await p.locator('#jAns').evaluate(el => el.tagName)) === 'TEXTAREA');
  await p.click('#jCompare'); await p.waitForTimeout(150);
  ok('compare with an empty answer asks for an answer first', (await p.locator('#compareOut').innerText()).includes('Type your answer first'));
  await p.fill('#jAns', 'I would call the customer before the promised time and give a new delivery window the same day.');
  await p.click('#jCompare'); await p.waitForTimeout(200);
  let cmp = await p.locator('#compareOut').innerText();
  ok('typing an answer and comparing shows word count and key-idea coverage against the model', /\\d+ words and uses \\d+ of \\d+ key ideas/.test(cmp) && cmp.includes('The example also mentions:'), cmp.slice(0, 150));
  await p.fill('#jAns', rp.models[0]);
  await p.waitForTimeout(250);
  cmp = await p.locator('#compareOut').innerText();
  const m2Words = cmp.match(/uses (\\d+) of (\\d+)/);
  ok('compare updates live and a full model-style answer covers every key idea', m2Words && Number(m2Words[1]) === Number(m2Words[2]) && Number(m2Words[2]) >= 8, cmp.slice(0, 150));
  await p.click('#jNext'); await p.waitForTimeout(400);
  ok('the model answer changes with the judge reply (next exchange has its own example)', (await p.locator('#modelTxt').innerText()) !== rp.models[0] && (await p.locator('#modelTxt').innerText()).length > 40, (await p.locator('#modelTxt').innerText()).slice(0, 80));
  let guard = 0;
  while (await p.locator('#jAns').count() && guard < 6) { await p.fill('#jAns', rp.models[guard % 3]); await p.waitForTimeout(80); await p.click('#jNext'); await p.waitForTimeout(400); guard++; }
  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(500);
  const rTxt = await p.locator('#app').innerText();
  const attempt = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')).rpJudge[0]);
  ok('finishing the conversation still gives the DECA scoring rows and score out of 100', rTxt.includes('Score breakdown') && rTxt.includes('Performance indicators') && rTxt.includes('Solution') && rTxt.includes('Overall impression') && attempt && attempt.score >= 0 && attempt.score <= 100 && attempt.mode === 'practice', JSON.stringify(attempt && { score: attempt.score, mode: attempt.mode, rows: attempt.rows.length }));
  ok('practice judge label is unchanged (Practice judge · rule-based)', rTxt.toLowerCase().includes('practice judge · rule-based'), rTxt.replace(/\\s+/g, ' ').slice(0, 120));
  ok('judge answers saved with the text the student typed', attempt.qa.length >= 3 && attempt.qa.length <= 5 && attempt.qa.every(x => typeof x.a === 'string' && x.a.length > 0));
  ok('judge pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}
`;
  t = t.slice(0, a) + block + t.slice(b);
  fs.writeFileSync(root + '/tools/round5-test.mjs', t);
  console.log('round5-test updated');
}
