// Round 4 test: full theme/surface cascade (6 themes x light/dark/system), daily goal picker, study plan, offline, cache v10.
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = process.argv[2] || 'http://localhost:3000/';
const b = await chromium.launch({ args: ['--no-sandbox'] });
const out = []; let pass = 0;
const ok = (n, c, x) => { out.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' — ' + String(x).slice(0, 260) : '')); if (c) pass++; };
const THEMES = ['blue', 'sage', 'lavender', 'peach', 'mint', 'sky'];
const LIGHT = { blue: 'rgb(242, 246, 251)', sage: 'rgb(238, 243, 236)', lavender: 'rgb(242, 239, 250)', peach: 'rgb(253, 241, 234)', mint: 'rgb(235, 247, 243)', sky: 'rgb(234, 244, 252)' };
const LIGHT_CARD = { blue: 'rgb(255, 255, 255)', sage: 'rgb(251, 253, 250)', lavender: 'rgb(253, 252, 255)', peach: 'rgb(255, 253, 251)', mint: 'rgb(251, 255, 253)', sky: 'rgb(251, 253, 255)' };
const DARK = { blue: 'rgb(11, 22, 35)', sage: 'rgb(13, 23, 20)', lavender: 'rgb(18, 15, 32)', peach: 'rgb(26, 18, 14)', mint: 'rgb(10, 26, 23)', sky: 'rgb(10, 23, 36)' };
const DARK_CARD = { blue: 'rgb(19, 34, 52)', sage: 'rgb(20, 35, 30)', lavender: 'rgb(28, 24, 48)', peach: 'rgb(38, 27, 21)', mint: 'rgb(17, 41, 36)', sky: 'rgb(17, 36, 56)' };
const pad = n => String(n).padStart(2, '0');
const dstr = off => { const d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

const probeFn = () => {
  const rgb = s => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const p = m[1].split(',').map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const txt = c => c ? 'rgb(' + c.r + ', ' + c.g + ', ' + c.b + ')' : 'none';
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b2) => { const l1 = lum(a), l2 = lum(b2); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const res = prop => { const el = document.createElement('span'); el.style.color = 'var(' + prop + ')'; el.style.backgroundColor = 'var(' + prop + ')'; el.style.display = 'none'; document.body.appendChild(el); const cs = getComputedStyle(el); const c = rgb(cs.color); const bg = rgb(cs.backgroundColor); el.remove(); return { color: c, bg: bg }; };
  const h = document.documentElement, d = h.dataset;
  const csBody = getComputedStyle(document.body);
  const panel = document.querySelector('.panel'), topbar = document.querySelector('.topbar'), hero = document.querySelector('.panel.hero') || panel;
  const pcs = panel ? getComputedStyle(panel) : null, tcs = topbar ? getComputedStyle(topbar) : null;
  const mark = document.querySelector('.brand img');
  const gridImg = csBody.backgroundImage || '';
  const gm = /rgba?\(([^)]+)\)/.exec(gridImg);
  const gp = gm ? gm[1].split(',').map(Number) : null;
  const T = res('--text'), M = res('--muted'), BG = res('--bg'), CD = res('--card'), BI = res('--btn-ink'), BB = res('--btn-bg'), TA = res('--top-a'), HA = res('--hero-a');
  return {
    theme: d.theme, mode: d.mode, scheme: getComputedStyle(h).colorScheme,
    bodyBg: csBody.backgroundColor, bodyText: csBody.color, bodyBgVar: txt(BG.bg),
    panelBg: pcs ? pcs.backgroundColor : null, cardVar: txt(CD.bg), topbarImg: tcs ? tcs.backgroundImage : '', topA: txt(TA.color), heroA: txt(HA.color),
    heroBg: getComputedStyle(hero).backgroundImage, gridImg: gridImg.slice(0, 80), gridAlpha: gp ? gp[3] : 0, gridAlpha2: gp && gp.length > 7 ? gp[7] : null,
    mark: mark ? { ok: mark.complete && mark.naturalWidth > 0, vis: getComputedStyle(mark).display !== 'none' && mark.getBoundingClientRect().width > 0 } : null,
    contrast: { textBg: ratio(T.color, BG.bg), textCard: ratio(T.color, CD.bg), mutedCard: ratio(M.color, CD.bg), mutedBg: ratio(M.color, BG.bg), btnInkBtn: ratio(BI.color, BB.bg), whiteHero: ratio({ r: 255, g: 255, b: 255 }, HA.bg), bodyTextBg: ratio(rgb(csBody.color), rgb(csBody.backgroundColor)) }
  };
};

/* ---------- A. theme x mode cascade on desktop and 390px ---------- */
for (const vp of [{ name: 'desktop', width: 1280, height: 900 }, { name: '390', width: 390, height: 844 }]) {
  const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#themePick');
  let combos = 0, bad = [], contrastBad = [], gridBad = [], markBad = [], topBad = [], bodyBad = [], cardBad = [];
  const cases = [];
  for (const th of THEMES) {
    cases.push({ th, pref: 'light', os: 'light', expMode: 'light' });
    cases.push({ th, pref: 'dark', os: 'light', expMode: 'dark' });
    cases.push({ th, pref: 'system', os: 'dark', expMode: 'dark' });
    cases.push({ th, pref: 'system', os: 'light', expMode: 'light' });
  }
  for (const c of cases) {
    await p.emulateMedia({ colorScheme: c.os });
    await p.evaluate(pref => { localStorage.setItem('blueprint.theme.v1', JSON.stringify(pref)); }, { theme: c.th, mode: c.pref, anim: true });
    await p.reload(); await p.waitForSelector('.panel'); await p.waitForTimeout(90);
    const r = await p.evaluate(probeFn);
    combos++;
    const expBg = c.expMode === 'dark' ? DARK[c.th] : LIGHT[c.th];
    const expCard = c.expMode === 'dark' ? DARK_CARD[c.th] : LIGHT_CARD[c.th];
    if (r.theme !== c.th || r.mode !== c.expMode) bad.push(c.th + '/' + c.pref + '/os-' + c.os + ' attrs ' + r.theme + ':' + r.mode);
    if (r.bodyBg !== expBg) bodyBad.push(c.th + '/' + c.pref + '/' + c.os + ' body ' + r.bodyBg + ' != ' + expBg);
    if (r.panelBg !== expCard || r.cardVar !== expCard) cardBad.push(c.th + '/' + c.pref + '/' + c.os + ' panel ' + r.panelBg + ' cardVar ' + r.cardVar + ' != ' + expCard);
    if (!r.topbarImg.includes(r.topA) || !r.topbarImg.includes('gradient')) topBad.push(c.th + '/' + c.pref + '/' + c.os + ' topbar ' + r.topbarImg.slice(0, 90));
    if (!/linear-gradient/.test(r.gridImg) || !(r.gridAlpha >= 0.05)) gridBad.push(c.th + '/' + c.pref + '/' + c.os + ' grid ' + r.gridImg + ' a=' + r.gridAlpha);
    if (!(r.mark && r.mark.ok && r.mark.vis)) markBad.push(c.th + '/' + c.pref + '/' + c.os + ' mark ' + JSON.stringify(r.mark));
    if (r.scheme !== c.expMode) bad.push(c.th + '/' + c.pref + ' color-scheme ' + r.scheme);
    const ct = r.contrast, min = [];
    if (!(ct.textBg >= 7)) min.push('textBg ' + ct.textBg.toFixed(2));
    if (!(ct.textCard >= 7)) min.push('textCard ' + ct.textCard.toFixed(2));
    if (!(ct.bodyTextBg >= 7)) min.push('bodyTextBg ' + ct.bodyTextBg.toFixed(2));
    if (!(ct.mutedCard >= 4.5)) min.push('mutedCard ' + ct.mutedCard.toFixed(2));
    if (!(ct.mutedBg >= 4.5)) min.push('mutedBg ' + ct.mutedBg.toFixed(2));
    if (!(ct.btnInkBtn >= 4.5)) min.push('btnInkBtn ' + ct.btnInkBtn.toFixed(2));
    if (!(ct.whiteHero >= 4.5)) min.push('whiteHero ' + ct.whiteHero.toFixed(2));
    if (min.length) contrastBad.push(c.th + '/' + c.pref + '/' + c.os + ' ' + min.join(', '));
  }
  ok(vp.name + ': all 24 theme x mode combinations applied (' + combos + ')', combos === 24 && bad.length === 0, bad.join(' | '));
  ok(vp.name + ': body background follows theme and mode in every combination', bodyBad.length === 0, bodyBad.join(' | '));
  ok(vp.name + ': panels and cards use the theme + mode card colour in every combination', cardBad.length === 0, cardBad.join(' | '));
  ok(vp.name + ': header gradient follows the theme + mode in every combination', topBad.length === 0, topBad.join(' | '));
  ok(vp.name + ': grid lines stay visible in every combination', gridBad.length === 0, gridBad.join(' | '));
  ok(vp.name + ': blueprint mark loads and is visible in every combination', markBad.length === 0, markBad.join(' | '));
  ok(vp.name + ': contrast passes in every combination (text >=7, muted >=4.5, button >=4.5, hero >=4.5)', contrastBad.length === 0, contrastBad.join(' | '));
  ok(vp.name + ': no console errors across theme pass', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}

/* ---------- B. live switching in Settings (click theme and mode, no reload) + screenshots ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#themePick'); await p.waitForTimeout(300);
  const snap = async () => p.evaluate(() => { const cs = getComputedStyle(document.body),pn = getComputedStyle(document.querySelector('.panel')), tb = getComputedStyle(document.querySelector('.topbar')); return { t: document.documentElement.dataset.theme, m: document.documentElement.dataset.mode, bg: cs.backgroundColor, card: pn.backgroundColor, top: tb.backgroundImage, grid: cs.backgroundImage.slice(0, 60) }; });
  await p.click('#themePick [data-theme="sage"]'); await p.waitForTimeout(150); await p.click('#modePick [data-mode="dark"]'); await p.waitForTimeout(350);
  const a = await snap();
  ok('switch to sage + dark changes body, panel, header and grid at once', a.t === 'sage' && a.m === 'dark' && a.bg === DARK.sage && a.card === DARK_CARD.sage && a.top.includes('rgb(10, 33, 26)') && a.grid.includes('rgba(108, 197, 159'), JSON.stringify(a));
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(150);
  await p.screenshot({ path: 'shots/r4-desktop-sage-dark-settings.png' });
  await p.click('#themePick [data-theme="peach"]'); await p.waitForTimeout(250);
  const c2 = await snap();
  ok('changing theme while dark changes the whole surface to peach dark', c2.t === 'peach' && c2.bg === DARK.peach && c2.card === DARK_CARD.peach && c2.top.includes('rgb(52, 25, 13)'), JSON.stringify(c2));
  await p.click('#modePick [data-mode="system"]'); await p.waitForTimeout(300);
  const c3 = await snap();
  ok('system mode with OS dark gives peach dark surfaces', c3.m === 'dark' && c3.bg === DARK.peach && c3.card === DARK_CARD.peach, JSON.stringify(c3));
  await ctx.close();
}
{
  // screenshots: dark + system with different themes, desktop and 390
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' });
  const p = await ctx.newPage();
  const set = async (theme, mode, route) => {
    await p.goto(BASE + '#/settings'); await p.waitForSelector('#themePick');
    await p.evaluate(pref => localStorage.setItem('blueprint.theme.v1', JSON.stringify(pref)), { theme, mode, anim: true });
    await p.goto(BASE + route); await p.reload(); await p.waitForSelector('.hero, .panel'); await p.waitForTimeout(450);
  };
  await set('blue', 'dark', '#/today'); await p.screenshot({ path: 'shots/r4-desktop-blue-dark-today.png' });
  await set('peach', 'dark', '#/today'); await p.screenshot({ path: 'shots/r4-desktop-peach-dark-today.png' });
  await set('sage', 'system', '#/today'); await p.screenshot({ path: 'shots/r4-desktop-sage-system-dark-today.png' });
  await set('lavender', 'system', '#/today'); await p.screenshot({ path: 'shots/r4-desktop-lavender-system-dark-today.png' });
  await ctx.close();
  const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark', isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p2 = await ctx2.newPage();
  const set2 = async (theme, mode, route) => {
    await p2.goto(BASE + '#/settings'); await p2.waitForSelector('#themePick');
    await p2.evaluate(pref => localStorage.setItem('blueprint.theme.v1', JSON.stringify(pref)), { theme, mode, anim: true });
    await p2.goto(BASE + route); await p2.reload(); await p2.waitForSelector('.hero, .panel'); await p2.waitForTimeout(450);
  };
  await set2('peach', 'system', '#/today'); await p2.screenshot({ path: 'shots/r4-390-peach-system-dark-today.png', fullPage: true });
  await set2('mint', 'dark', '#/today'); await p2.screenshot({ path: 'shots/r4-390-mint-dark-today.png', fullPage: true });
  const c2 = await p2.evaluate(() => ({ t: document.documentElement.dataset.theme, m: document.documentElement.dataset.mode, bg: getComputedStyle(document.body).backgroundColor }));
  ok('390 system dark (peach) then dark (mint) give different dark backgrounds', c2.t === 'mint' && c2.m === 'dark' && c2.bg === DARK.mint, JSON.stringify(c2));
  await ctx2.close();
}

/* ---------- C. daily goal picker ---------- */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(300);
  let txt = await p.locator('#app').innerText();
  let chk = await p.evaluate(() => { const its = Array.from(document.querySelectorAll('.checklist li')); const li = its.find(x => x.textContent.includes('flashcards')); const bar = document.querySelector('.bar.gold span'); return { first: li ? li.innerText.replace(/\s+/g, ' ') : '', checked: li ? li.querySelector('input').checked : null, barW: bar ? bar.style.width : null, today: document.body.innerText.includes('Daily card goal') }; });
  ok('Today defaults to the 10-card goal', chk.first.includes('Review 10 flashcards') && chk.first.includes('0 / 10 today') && chk.checked === false && chk.barW === '0%' && chk.today, JSON.stringify(chk));
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#goalPick'); await p.waitForTimeout(300);
  ok('Settings has the 10 / 20 / 40 / Custom goal picker with 10 selected', (await p.locator('#goalPick button').allInnerTexts()).join(',') === '10,20,40,Custom' && (await p.locator('#goalPick button.on').innerText()) === '10' && !(await p.locator('#goalCustomRow').isVisible()), (await p.locator('#goalPick button').allInnerTexts()).join(','));
  await p.click('#goalPick [data-goal="20"]'); await p.waitForTimeout(300);
  let goal = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')).goal);
  ok('picking 20 saves the goal', goal === 20 && (await p.locator('#goalPick button.on').innerText()) === '20', String(goal));
  await p.goto(BASE + '#/today'); await p.waitForSelector('.checklist'); await p.waitForTimeout(250);
  txt = await p.locator('.checklist li').first().innerText();
  ok('Today shows the 20-card goal in place of 10', txt.includes('Review 20 flashcards') && txt.includes('0 / 20 today'), txt.replace(/\s+/g, ' '));
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#goalPick'); await p.click('#goalPick [data-goal="40"]'); await p.waitForTimeout(250);
  await p.goto(BASE + '#/today'); await p.waitForSelector('.checklist'); await p.waitForTimeout(200);
  txt = await p.locator('.checklist li').first().innerText();
  ok('picking 40 updates Today to 40 cards', txt.includes('Review 40 flashcards') && txt.includes('40 today'), txt.replace(/\s+/g, ' '));
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#goalPick'); await p.click('#goalPick [data-goal="custom"]'); await p.waitForTimeout(200);
  ok('Custom shows the custom input', await p.locator('#goalCustomRow').isVisible() && await p.locator('#goalCustom').isVisible());
  await p.fill('#goalCustom', '35'); await p.click('#goalCustomSave'); await p.waitForTimeout(300);
  goal = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')).goal);
  ok('custom goal 35 saves and shows Custom selected', goal === 35 && (await p.locator('#goalPick button.on').innerText()) === 'Custom' && await p.locator('#goalCustomRow').isVisible(), String(goal));
  await p.reload(); await p.waitForSelector('#goalPick'); await p.waitForTimeout(250);
  ok('custom goal 35 persists after reload', (await p.locator('#goalPick button.on').innerText()) === 'Custom' && (await p.inputValue('#goalCustom')) === '35');
  await p.fill('#goalCustom', '999'); await p.click('#goalCustomSave'); await p.waitForTimeout(250);
  ok('custom goal clamps to 200', (await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')).goal)) === 200);
  await p.fill('#goalCustom', '1'); await p.click('#goalCustomSave'); await p.waitForTimeout(250);
  ok('custom goal clamps to 5', (await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')).goal)) === 5);
  // progress toward the goal on Today
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#goalPick'); await p.click('#goalPick [data-goal="20"]'); await p.waitForTimeout(250);
  await p.evaluate(() => { const k = 'blueprint.v1'; const s = JSON.parse(localStorage.getItem(k)); const d = new Date(); const dk = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); s.daily = { date: dk, cards: 7, exams: 0, roleplays: 0 }; localStorage.setItem(k, JSON.stringify(s)); });
  await p.goto(BASE + '#/today'); await p.reload(); await p.waitForSelector('.checklist'); await p.waitForTimeout(300);
  chk = await p.evaluate(() => { const li = document.querySelector('.checklist li'); const bar = document.querySelector('.bar.gold span'); return { first: li.innerText.replace(/\s+/g, ' '), barW: bar ? bar.style.width : null, barTxt: Array.from(document.querySelectorAll('#app .row.between')).map(x => x.innerText.replace(/\s+/g, ' ')).find(x => x.includes('Daily card goal')) }; });
  ok('Today shows progress toward the goal (7 / 20, 35% bar, task not done yet)', chk.first.includes('7 / 20 today') && chk.barW === '35%' && /7 \/ 20/.test(chk.barTxt || ''), JSON.stringify(chk));
  ok('goal pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await p.screenshot({ path: 'shots/r4-390-today-goal-progress.png', fullPage: true });
  await ctx.close();
}

/* ---------- D. study plan ---------- */
let planCtx;
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  planCtx = ctx;
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
  await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(350);
  let t = await p.locator('#app').innerText();
  ok('default: Today says no conference date is set and links to the plan', t.includes('No conference date set yet.') && t.includes('Set a plan'), t.slice(0, 120));
  await p.goto(BASE + '#/plan'); await p.waitForSelector('.panel'); await p.waitForTimeout(300);
  t = await p.locator('#app').innerText();
  ok('default: plan page shows no conference date yet with a Settings link', t.includes('Plan your prep by conference date') && t.includes('No conference date yet') && (await p.locator('#app a[href="#/settings"]').count()) >= 1 && t.includes('Set my conference date'), t.replace(/\s+/g, ' ').slice(0, 200));
  ok('plan page has no tasks when no date is set', (await p.locator('[data-plan]').count()) === 0);
  await p.screenshot({ path: 'shots/r4-390-plan-empty.png', fullPage: true });
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#planDate'); await p.waitForTimeout(350);
  ok('Settings has the study plan form with empty date and 20 minutes default', (await p.inputValue('#planDate')) === '' && (await p.inputValue('#planMin')) === '20' && (await p.locator('#app').innerText()).includes('No date'), (await p.inputValue('#planDate')) + '/' + (await p.inputValue('#planMin')));
  await p.click('#planSave'); await p.waitForTimeout(250);
  ok('saving without a date asks for a date and saves nothing', (await p.locator('#toast, .toast').first().innerText().catch(() => '')).includes('Choose a conference date') && (await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('blueprint.v1') || '{}'); return (s.plan || {}).date || ''; })) === '', '');
  const in10 = dstr(10);
  await p.fill('#planDate', in10); await p.fill('#planMin', '30'); await p.click('#planSave'); await p.waitForTimeout(400);
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')).plan);
  ok('Settings saves the conference date and minutes', st.date === in10 && st.minutes === 30 && (await p.locator('.chip').filter({ hasText: '10 days left' }).count()) >= 1, JSON.stringify(st));
  await p.screenshot({ path: 'shots/r4-390-settings-plan-goal.png', fullPage: true });
  await p.goto(BASE + '#/plan'); await p.waitForSelector('[data-plan]'); await p.waitForTimeout(350);
  t = await p.locator('#app').innerText();
  ok('plan page shows days left and the conference date', t.includes('10 days until your conference') && t.includes('30 minutes a day') && /Conference: .*30 minutes a day/.test(t.replace(/\s+/g, ' ')), t.replace(/\s+/g, ' ').slice(0, 160));
  let mix = await p.locator('.srow').allInnerTexts();
  ok('30-minute daily mix: 18 cards, one quick exam section, one roleplay (no tips or full mock)', mix.length === 3 && mix[0].includes('Review 18 flashcards') && mix[1].includes('10-question quick exam') && mix[2].includes('Practice one roleplay scenario'), mix.map(x => x.replace(/\s+/g, ' ')).join(' || '));
  let tasks = await p.locator('.checklist li').allInnerTexts();
  ok("today's checklist has the three tasks and links", tasks.length === 3 && tasks[0].includes('Review 18 flashcards') && tasks[1].includes('quick exam') && tasks[2].includes('roleplay') && (await p.locator('.checklist a[href="#/review"]').count()) === 1 && (await p.locator('.checklist a[href^="#/exam/start/"]').count()) === 1 && (await p.locator('.checklist a[href="#/roleplay"]').count()) === 1, tasks.length);
  ok('plan starts with nothing ticked (0 of 3 done)', (await p.locator('#app .chip').filter({ hasText: '0 of 3 done' }).count()) === 1 && (await p.locator('[data-plan]:checked').count()) === 0);
  await p.screenshot({ path: 'shots/r4-390-plan-30min.png', fullPage: true });
  // check-off saves
  await p.locator('.checklist li input[data-plan="exam"]').check(); await p.waitForTimeout(350);
  let pc = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('blueprint.v1')); const ks = Object.keys(s.planCheck || {}); return ks.length ? s.planCheck[ks[ks.length - 1]] : null; });
  ok('ticking a plan task saves it', pc && pc.exam === true, JSON.stringify(pc));
  ok('checklist moves to 1 of 3 done after ticking the exam', (await p.locator('#app .chip').filter({ hasText: '1 of 3 done' }).count()) === 1 && await p.locator('[data-plan="exam"]').isChecked());
  await p.reload(); await p.waitForSelector('[data-plan]'); await p.waitForTimeout(350);
  ok('check-off survives a reload', await p.locator('[data-plan="exam"]').isChecked() && (await p.locator('#app .chip').filter({ hasText: '1 of 3 done' }).count()) === 1);
  await p.locator('.checklist li input[data-plan="rp"]').check(); await p.waitForTimeout(300);
  ok('a second check-off saves (2 of 3 done)', (await p.locator('#app .chip').filter({ hasText: '2 of 3 done' }).count()) === 1);
  // cards task completes from daily progress
  await p.evaluate(() => { const k = 'blueprint.v1'; const s = JSON.parse(localStorage.getItem(k)); const d = new Date(); const dk = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); s.daily = { date: dk, cards: 18, exams: 0, roleplays: 0 }; localStorage.setItem(k, JSON.stringify(s)); });
  await p.reload(); await p.waitForSelector('[data-plan]'); await p.waitForTimeout(350);
  ok('the card task ticks itself at the daily mix target (3 of 3 done)', await p.locator('[data-plan="cards"]').isChecked() && (await p.locator('#app .chip').filter({ hasText: '3 of 3 done' }).count()) === 1);
  // longer days add tips and the full mock
  const setPlan = async (date, min) => { await p.goto(BASE + '#/settings'); await p.waitForSelector('#planDate'); await p.waitForTimeout(250); await p.fill('#planDate', date); await p.fill('#planMin', String(min)); await p.click('#planSave'); await p.waitForTimeout(350); await p.goto(BASE + '#/plan'); await p.waitForSelector('[data-plan]'); await p.waitForTimeout(300); };
  await setPlan(dstr(3), 60);
  mix = await p.locator('.srow').allInnerTexts();
  ok('60-minute mix adds tips and 36 cards (4 tasks)', mix.length === 4 && mix[0].includes('Review 36 flashcards') && mix.some(x => x.includes('Read one tip')) && !mix.some(x => x.includes('25-question')), mix.map(x => x.replace(/\s+/g, ' ')).join(' || '));
  ok('plan says 3 days until the conference', (await p.locator('#app h1').innerText()) === '3 days until your conference');
  await setPlan(dstr(90), 90);
  mix = await p.locator('.srow').allInnerTexts();
  ok('90-minute mix adds the full 25-question mock (5 tasks, 54 cards)', mix.length === 5 && mix[0].includes('Review 54 flashcards') && mix.some(x => x.includes('25-question mock exam')), mix.map(x => x.replace(/\s+/g, ' ')).join(' || '));
  await setPlan(dstr(1), 10);
  t = await p.locator('#app').innerText();
  ok('1 day left reads correctly and 20 minutes gives a warm-up exam', t.includes('1 day until your conference') && t.includes('10 minutes of prep left') && (await p.locator('.srow').allInnerTexts()).some(x => x.includes('five exam questions')), t.replace(/\s+/g, ' ').slice(0, 140));
  await setPlan(dstr(0), 20);
  t = await p.locator('#app').innerText();
  ok('conference day reads "It is conference day"', t.includes('It is conference day') && t.includes('Good luck today'), t.replace(/\s+/g, ' ').slice(0, 140));
  await setPlan(dstr(-2), 20);
  t = await p.locator('#app').innerText();
  ok('past date reads "Your conference date has passed"', t.includes('Your conference date has passed') && t.includes('Update the date in Settings'), t.replace(/\s+/g, ' ').slice(0, 140));
  await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(300);
  ok('Today reflects the plan state (date passed message + Study plan button)', (await p.locator('#app').innerText()).includes('Conference date has passed. Update it in Settings.') && (await p.locator('#app a[href="#/plan"]').count()) >= 1);
  // clear date
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#planClear'); await p.click('#planClear'); await p.waitForTimeout(300);
  ok('Clear date returns to no date and hides the clear button', (await p.inputValue('#planDate')) === '' && (await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')).plan.date)) === '' && (await p.locator('#planClear').count()) === 0 && (await p.locator('#app').innerText()).includes('No date'));
  // Today with an upcoming date
  await p.fill('#planDate', dstr(12)); await p.fill('#planMin', '25'); await p.click('#planSave'); await p.waitForTimeout(300);
  await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(300);
  t = await p.locator('#app').innerText();
  ok('Today shows the countdown to the conference', t.includes('12 days until your conference') && t.includes('Study plan'), t.replace(/\s+/g, ' ').slice(0, 160));
  // backup includes goal and plan
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#settingsBtn').then(() => p.waitForSelector('#btnBackup')).then(() => p.click('#btnBackup'))]);
  const bp = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  ok('backup includes the daily goal, plan and plan ticks', bp.state && bp.state.goal === 10 && bp.state.plan && bp.state.plan.date === dstr(12) && bp.state.plan.minutes === 25 && bp.state.planCheck && typeof bp.state.planCheck === 'object', JSON.stringify(bp.state && { goal: bp.state.goal, plan: bp.state.plan }));
  // offline plan
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(800);
  await ctx.setOffline(true);
  await p.goto(BASE + '#/plan', { waitUntil: 'load', timeout: 12000 }); await p.waitForSelector('[data-plan]', { timeout: 8000 }); await p.waitForTimeout(300);
  t = await p.locator('#app').innerText();
  ok('study plan opens offline with the date, mix and checklist', t.includes('12 days until your conference') && (await p.locator('.srow').count()) >= 3 && (await p.locator('[data-plan]').count()) >= 3, t.replace(/\s+/g, ' ').slice(0, 120));
  await p.locator('.checklist li input[data-plan="rp"]').check(); await p.waitForTimeout(300);
  pc = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('blueprint.v1')); const ks = Object.keys(s.planCheck || {}); return ks.length ? s.planCheck[ks[ks.length - 1]] : null; });
  ok('plan check-off saves while offline', pc && pc.rp === true, JSON.stringify(pc));
  await p.screenshot({ path: 'shots/r4-390-plan-offline.png', fullPage: true });
  await ctx.setOffline(false);
  ok('study plan pass had no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(BASE + '#/settings'); await p.waitForSelector('#planDate');
  await p.evaluate(() => localStorage.setItem('blueprint.theme.v1', JSON.stringify({ theme: 'sky', mode: 'dark', anim: true })));
  await p.evaluate(() => { const k = 'blueprint.v1'; const s = JSON.parse(localStorage.getItem(k) || '{}'); const d = new Date(); d.setDate(d.getDate() + 9); const dk = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); s.goal = 20; s.plan = { date: dk, minutes: 45 }; s.daily = { date: null, cards: 0, exams: 0, roleplays: 0 }; localStorage.setItem(k, JSON.stringify(s)); });
  await p.goto(BASE + '#/plan'); await p.reload(); await p.waitForSelector('[data-plan]'); await p.waitForTimeout(450);
  await p.screenshot({ path: 'shots/r4-desktop-sky-dark-plan.png', fullPage: true });
  const top = await p.evaluate(() => ({ q: localStorage.getItem('blueprint.theme.v1'), plan: JSON.parse(localStorage.getItem('blueprint.v1')).plan }));
  ok('plan page works in dark sky theme on desktop', top.plan.minutes === 45, JSON.stringify(top));
  await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(450);
  await p.screenshot({ path: 'shots/r4-desktop-sky-dark-today-goal.png' });
  await ctx.close();
}

await b.close();
console.log(out.join('\n'));
console.log('\n' + pass + ' passed, ' + (out.length - pass) + ' failed');
process.exit(pass === out.length ? 0 : 1);
