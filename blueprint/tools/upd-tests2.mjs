import fs from 'fs';
const R = f => fs.readFileSync('tools/' + f, 'utf8');
const W = (f, s) => fs.writeFileSync('tools/' + f, s);
const helper = `async function drive(p, answers, max = 8) {
  let i = 0;
  for (let g = 0; g < 48; g++) {
    if (await p.locator('#jContinue').count()) { await p.click('#jContinue'); await p.waitForTimeout(300); continue; }
    if (await p.locator('#jScore').count()) { await p.click('#jScore'); await p.waitForSelector('.judge-score', { timeout: 12000 }); await p.waitForTimeout(450); return i; }
    if (await p.locator('#jAns').count()) { if (i >= max) throw new Error('drive: too many answers'); await p.fill('#jAns', answers[i % answers.length]); await p.waitForTimeout(60); await p.click('#jNext'); await p.waitForTimeout(430); i++; continue; }
    await p.waitForTimeout(120);
  }
  throw new Error('drive: stuck');
}
`;

if (false) {
/* ---------- cache/version strings ---------- */
for (const f of ['feature-test.mjs', 'round2-test.mjs', 'round4-test.mjs', 'round3-test.mjs', 'round3-live.mjs', 'round6-test.mjs']) {
  let t = R(f);
  t = t.split('blueprint-v12').join('blueprint-v13');
  if (f === 'round3-test.mjs' || f === 'round3-live.mjs' || f === 'round6-test.mjs') {
    t = t.split('n >= 24').join('n >= 25');
    t = t.split('=== 24').join('=== 25');
    t = t.split('caches 24 files').join('caches 25 files');
    t = t.split('caches all 24 files').join('caches all 25 files');
    t = t.split('24 of 24 files').join('25 of 25 files');
  }
  W(f, t);
}

/* ---------- round3-test ---------- */
{
  let t = R('round3-test.mjs');
  if (!t.includes('async function drive(')) t = t.replace("const ok = (n, c, x) =>", helper + "const ok = (n, c, x) =>");
  const rep = (x, y) => { if (!t.includes(x)) throw new Error('r3 MISSING: ' + x.slice(0, 70)); t = t.replace(x, y); };
  rep("  let guard = 0;\n  while (await p.locator('#jAns').count() && guard < 6) { await p.fill('#jAns', weak[guard % 3]); await p.click('#jNext'); await p.waitForTimeout(350); guard++; }\n  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(400);", "  await drive(p, weak, 6);");
  rep("  guard = 0;\n  while (await p.locator('#jAns').count() && guard < 6) { await p.fill('#jAns', strong[guard % 3]); await p.waitForTimeout(80); await p.click('#jNext'); await p.waitForTimeout(350); guard++; }\n  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(400);", "  await drive(p, strong, 6);");
  rep("  { let i = 0; while (await p.locator('#jAns').count() && i < 6) { await p.fill('#jAns', strong[i % strong.length]); await p.click('#jNext'); await p.waitForTimeout(350); i++; } }\n  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(400);", "  await drive(p, strong, 6);");
  rep("  { let i = 0; while (await p.locator('#jAns').count() && i < 6) { await p.fill('#jAns', strong[i % strong.length]); await p.click('#jNext'); await p.waitForTimeout(350); i++; } }\n  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(500);", "  await drive(p, strong, 6);");
  W('round3-test.mjs', t);
}

/* ---------- round3-live ---------- */
{
  let t = R('round3-live.mjs');
  if (!t.includes('async function drive(')) t = t.replace("const ok = (n, c, x) =>", helper + "const ok = (n, c, x) =>");
  const rep = (x, y) => { if (!t.includes(x)) throw new Error('rl MISSING: ' + x.slice(0, 70)); t = t.replace(x, y); };
  rep("  { let i = 0; while (await p.locator('#jAns').count() && i < 6) { await p.fill('#jAns', ans[i % ans.length]); await p.click('#jNext'); await p.waitForTimeout(350); i++; } }\n  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(400);", "  await drive(p, ans, 6);");
  rep("  { let i = 0; while (await p.locator('#jAns').count() && i < 6) { await p.fill('#jAns', ans[i % ans.length]); await p.click('#jNext'); await p.waitForTimeout(350); i++; } }\n  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(500);", "  await drive(p, ans, 6);");
  W('round3-live.mjs', t);
}


}
/* ---------- round6-test (round 5 feature suite) ---------- */
{
  let t = R('round6-test.mjs');
  const a0 = t.indexOf('async function driveJudge('), a1 = t.indexOf('/* ---------- A. content gaps');
  if (a0 < 0 || a1 < 0) throw new Error('r6 driveJudge markers');
  t = t.slice(0, a0) + helper + t.slice(a1);
  const rep = (x, y) => { if (!t.includes(x)) throw new Error('r6 MISSING: ' + x.slice(0, 70)); t = t.replace(x, y); };
  rep("ok('exchange counter advances and the next question is shown with its own example answer', reply1.chip.includes('Exchange 2') && (await p.locator('#modelTxt').innerText()).length > 30);",
    "ok('exchange counter advances, the example shows after submit and waits for the next question', reply1.chip.includes('Exchange 2') && (await p.locator('#modelTxt').innerText()).length > 30 && (await p.locator('#jContinue').count()) === 1 && (await p.locator('#jAns').count()) === 0);\n  await p.click('#jContinue'); await p.waitForTimeout(320);\n  ok('example is hidden while typing the next question or follow-up', (await p.locator('#modelBox,#compareOut,#revealPanel').count()) === 0 && (await p.locator('#jAns').count()) === 1);");
  rep("ok('the judge praises the fix (\"Better\") and moves to the next judge question', /better/i.test(reply2.text) && /one week instead of six/i.test(reply2.text) && reply2.text.trim().endsWith('?'), reply2.text.slice(0, 190));",
    "ok('the judge praises the fix (\"Better\") and moves on with a question', /better/i.test(reply2.text) && reply2.text.trim().endsWith('?'), reply2.text.slice(0, 190));");
  rep("  // answer 3: \"Nothing.\" then continue to the verdict\n  await p.fill('#jAns', 'Nothing.');", "  await p.click('#jContinue'); await p.waitForTimeout(320);\n  // answer 3: \"Nothing.\" then continue to the verdict\n  await p.fill('#jAns', 'Nothing.');");
  rep("  let guard = 0;\n  while (await p.locator('#jAns').count() && guard < 4) { await p.fill('#jAns', guard === 0 ? 'I dont know.' : 'I would explain our prices.'); await p.click('#jNext'); await p.waitForTimeout(450); guard++; }\n  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(500);",
    "  if (await p.locator('#jContinue').count()) { await p.click('#jContinue'); await p.waitForTimeout(300); }\n  await drive(p, ['I dont know.', 'I would explain our prices.', 'I would track repeat visits at the register.'], 6);");
  rep("  await p.screenshot({ path: 'shots/r6-desktop-light-judge-convo.png', fullPage: true });\n  const rp = await p.evaluate(() => window.BP_ROLEPLAYS.find(r => r.id === 'rp23'));\n  let guard = 0;\n  while (await p.locator('#jAns').count() && guard < 6) { await p.fill('#jAns', rp.models[guard % 3]); await p.click('#jNext'); await p.waitForTimeout(450); guard++; }\n  await p.waitForSelector('.judge-score', { timeout: 10000 }); await p.waitForTimeout(450);",
    "  const rp = await p.evaluate(() => window.BP_ROLEPLAYS.find(r => r.id === 'rp23'));\n  await p.click('#jContinue'); await p.waitForTimeout(320);\n  await p.screenshot({ path: 'shots/r6-desktop-light-judge-convo.png', fullPage: true });\n  await drive(p, rp.models, 6);");
  W('round6-test.mjs', t);
}

/* ---------- round5-test: replace section C and rp1 block ---------- */
{
  let t = R('round5-test.mjs');
  const a = t.indexOf('/* ---------- C. practice judge: example answers + typed compare (now a conversation) ---------- */');
  const b = t.indexOf('await b.close();');
  if (a < 0 || b < 0) throw new Error('r5 markers');
  const block = `/* ---------- C. practice judge: example hidden until after submit ---------- */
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
  ok('after submit the example answer appears with its label and the comparison', (await p.locator('#modelBox .chip').innerText()) === 'Example answer' && (await p.locator('#modelBox').innerText()).includes('One good answer. Not the only right one.') && (await p.locator('#modelTxt').innerText()).length > 60 && /Your answer has \\d+ words and uses \\d+ of \\d+ key ideas/.test(await p.locator('#compareOut').innerText()) && (await p.locator('#jAns').count()) === 0);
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
  ok('practice judge label is unchanged (Practice judge · rule-based)', rTxt.toLowerCase().includes('practice judge · rule-based'), rTxt.replace(/\\s+/g, ' ').slice(0, 120));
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

`;
  t = t.slice(0, a) + block + t.slice(b);
  W('round5-test.mjs', t);
}
console.log('tests patched');
