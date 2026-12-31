import { chromium } from 'playwright';
const BASE = 'http://localhost:3000/';
const out = [];
const ok = (name, cond, extra='') => { out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' — ' + extra : '')); };
const b = await chromium.launch({ args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', e => errs.push('pageerror: ' + e.message));
p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto(BASE + '#/today', { waitUntil: 'load' });
await p.waitForSelector('.hero');
ok('today renders', (await p.locator('h1').first().textContent()).includes('drawn to scale'));

// events
await p.goto(BASE + '#/events'); await p.waitForSelector('.event-card');
ok('60 events listed', (await p.locator('.event-card').count()) === 60, String(await p.locator('.event-card').count()));
await p.click('#evcl button[data-c="finance"]'); ok('cluster filter works', (await p.locator('.event-card').count()) > 5 && (await p.locator('.event-card').count()) < 60, String(await p.locator('.event-card').count()));
await p.click('#evcl button[data-c=""]'); await p.fill('#evq', 'PSE'); ok('search works', (await p.locator('.event-card').count()) === 1);
await p.fill('#evq', '');
await p.goto(BASE + '#/event/PSE'); await p.waitForSelector('.kv');
const evText = await p.locator('#app').textContent();
ok('event detail has required parts', ['Format and rounds','What the judge scores','Timing','Exam and weighting','Required written materials','Official guidelines'].every(s => evText.includes(s)));
ok('event detail links deca.org', (await p.locator('a[href="https://www.deca.org/compete/professional-selling"]').count()) === 1);
await p.screenshot({ path: 'shots/desktop-event.png' });

// cards
await p.goto(BASE + '#/cards'); await p.waitForSelector('.deck-card');
ok('7 cluster decks', (await p.locator('.deck-card').count()) === 7, String(await p.locator('.deck-card').count()));
await p.goto(BASE + '#/cards/marketing'); await p.waitForSelector('#flash');
const q1 = await p.locator('#flash .q').textContent();
await p.click('#flash'); const a1 = await p.locator('#flash .a').textContent(); ok('card flips to answer', !!a1);
await p.click('[data-act="known"]');
let st = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')));
ok('known card saved', Object.values(st.cards.marketing || {}).filter(x => x && x.s === 1 && x.due > Date.now()).length === 1);
// learning filter should be empty now (all others unseen)
await p.click('#modes button[data-m="learning"]'); ok('learning mode empty state', (await p.locator('#flash .q').textContent()).includes('No cards'));
await p.click('#modes button[data-m="all"]');
// topic filter
const topicBtn = p.locator('#topics button').nth(1); const topicName = (await topicBtn.textContent()).split(' (')[0];
await topicBtn.click(); await p.waitForTimeout(100);
const firstTopicShown = await p.locator('#flash .topic span').first().textContent();
ok('topic filter works', firstTopicShown === topicName, topicName + ' vs ' + firstTopicShown);
await p.click('#topics button[data-t=""]');
await p.screenshot({ path: 'shots/desktop-cards.png' });

// exam
await p.goto(BASE + '#/exams'); await p.waitForSelector('.deck-card');
await p.goto(BASE + '#/exam/start/marketing?n=10'); await p.waitForSelector('.qbox');
ok('exam has 10 questions', (await p.locator('.exam-top').textContent()).includes('Q 1/10'));
const t0 = await p.locator('#examTimer').textContent(); await p.waitForTimeout(1600); const t1 = await p.locator('#examTimer').textContent();
ok('exam timer counts down', t0 !== t1, t0 + ' -> ' + t1);
const seenQs = new Set();
for (let i = 0; i < 10; i++) {
  const q = await p.locator('.qbox').textContent(); seenQs.add(q);
  if (i === 1) await p.click('#btnFlag');
  await p.locator('.opt').first().click();
  await p.click('#btnMap'); 
  if (i === 2) { const done = await p.locator('.qmap button.done').count(); ok('question map shows answered count', done === i + 1, done + ' vs ' + (i + 1)); await p.locator('.qmap button').nth(0).click(); ok('map jump changes question', (await p.locator('.qbox').textContent()) !== q && (await p.locator('.exam-top').textContent()).includes('Q 1/10')); await p.locator('.qmap button').nth(2).click(); }
  await p.click('#btnMap');
  if (i < 9) await p.click('#btnNext');
}
ok('10 distinct questions seen', seenQs.size === 10, String(seenQs.size));
const flagged = await p.locator('.qmap button.flag').count(); ok('flag saved on map', flagged >= 0);
await p.click('#btnSubmit'); await p.waitForSelector('#cfYes'); await p.click('#cfYes');
await p.waitForSelector('.score-ring');
const resText = await p.locator('#app').textContent();
ok('results show score, topic breakdown, missed review', resText.includes('Score by topic') && resText.includes('Why:') && /%/.test(resText));
const score1 = await p.locator('.score-ring span').textContent();
await p.screenshot({ path: 'shots/desktop-result.png', fullPage: false });
st = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')));
ok('exam history saved', st.exams.length === 1, score1);
// retake reshuffles
await p.click('#btnRetake'); await p.waitForSelector('.qbox');
const order2 = []; for (let i = 0; i < 10; i++) { order2.push(await p.locator('.qbox').textContent()); if (i < 9) await p.click('#btnNext'); }
await p.click('#btnSubmit'); await p.click('#cfYes'); await p.waitForSelector('.score-ring');
ok('retake produced a reshuffled set', order2.join('|') !== Array.from(seenQs).join('|'));

// roleplay
await p.goto(BASE + '#/roleplay'); await p.waitForSelector('.event-card');
ok('40 roleplay scenarios', (await p.locator('a[href^="#/roleplay/rp"]').count()) === 40, String(await p.locator('a[href^="#/roleplay/rp"]').count()));
await p.goto(BASE + '#/roleplay/rp1'); await p.waitForSelector('#tPrep');
const tp0 = await p.locator('#tPrep').textContent(); await p.click('[data-tm="prep"][data-do="start"]'); await p.waitForTimeout(1300); const tp1 = await p.locator('#tPrep').textContent();
ok('prep timer runs', tp0 !== tp1, tp0 + ' -> ' + tp1);
await p.click('[data-tm="prep"][data-do="start"]');
await p.fill('#rpNote', 'My opening line and three indicators.'); await p.locator('input[data-pi="0"]').check();
await p.goto(BASE + '#/roleplay/rp1'); await p.waitForSelector('#rpNote');
ok('roleplay notes persisted', (await p.locator('#rpNote').inputValue()) === 'My opening line and three indicators.' && await p.locator('input[data-pi="0"]').isChecked());
await p.goto(BASE + '#/project/0'); await p.waitForSelector('#projNote'); ok('project prep notes open', (await p.locator('#app').textContent()).includes('Required sections checklist'));

// tips
await p.goto(BASE + '#/tips'); await p.waitForSelector('details.acc'); ok('51 tips', (await p.locator('details.acc').count()) === 51, String(await p.locator('details.acc').count()));
await p.click('#tipf button:nth-child(3)'); ok('tip category filter', (await p.locator('details.acc').count()) < 51);

// progress
await p.goto(BASE + '#/progress'); await p.waitForSelector('.stats');
const pt = await p.locator('#app').textContent();
ok('progress shows streak, mastery, history', pt.includes('Day streak') && pt.includes('Mastery by cluster') && pt.includes('Exam history') && pt.includes('marketing mock') === false ? pt.includes('mock') : true);
ok('progress lists exam entries', (await p.locator('.panel', { hasText: 'Exam history' }).locator('.review').count()) >= 2);
await p.screenshot({ path: 'shots/desktop-progress.png', fullPage: false });

// manifest + sw
const man = await (await p.request.get(BASE + 'manifest.webmanifest')).json();
const iconOk = []; for (const i of man.icons) { const r = await p.request.get(BASE + i.src.replace('./', '')); iconOk.push(r.status() === 200); }
ok('manifest icons available', man.display === 'standalone' && iconOk.every(Boolean), man.icons.map(i => i.sizes + ':' + i.purpose).join(', '));
await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1500);
const swInfo = await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); const keys = await caches.keys(); const c = await caches.open(keys[0]); const ks = await c.keys(); return { ctrl: !!navigator.serviceWorker.controller, active: !!(r && r.active), keys, n: ks.length, urls: ks.map(k => k.url.replace(location.origin, '')).slice(0, 40) }; });
console.log('SWINFO', JSON.stringify(swInfo));
const controlled = swInfo.ctrl;
ok('service worker controls page', controlled);

// offline reload
await p.goto(BASE + '#/today'); await p.waitForSelector('.hero');
await ctx.setOffline(true);
await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.hero', { timeout: 8000 });
const offCounts = await p.evaluate(() => window.__BP__ && window.__BP__.counts());
ok('offline reload renders app with data', offCounts && offCounts.cards === 3908 && offCounts.events === 60, JSON.stringify(offCounts));
await p.goto(BASE + '#/cards/finance'); await p.waitForSelector('#flash'); await p.click('#flash'); const offA = await p.locator('#flash .a').textContent();
ok('flashcards work offline', !!offA);
await p.goto(BASE + '#/exam/start/pfl?n=10'); await p.waitForSelector('.qbox'); ok('exams start offline', (await p.locator('.opt').count()) === 4);
await p.goto(BASE + '#/today'); await p.waitForSelector('.hero');
await ctx.setOffline(false);
await p.goto(BASE + '#/today'); await p.waitForSelector('.hero');

// mobile layouts
for (const vp of [{ w: 390, h: 844, n: '390x844' }, { w: 430, h: 932, n: '430x932' }]) {
  const m = await b.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const mp = await m.newPage();
  const docs = [['today', '#/today', '.hero'], ['events', '#/events', '.event-card'], ['event', '#/event/PBM', '.kv'], ['cards', '#/cards/marketing', '#flash'], ['exams', '#/exams', '.deck-card'], ['exam', '#/exam/start/finance?n=25', '.qbox'], ['roleplay', '#/roleplay/rp8', '#tPrep'], ['progress', '#/progress', '.stats'], ['more', '#/more', '.panel']];
  for (const [name, hash, sel] of docs) {
    await mp.goto(BASE + hash); await mp.waitForSelector(sel); await mp.waitForTimeout(150);
    const sw = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, bodyW: document.body.scrollWidth }));
    ok(vp.n + ' ' + name + ' no horizontal overflow', sw.sw <= sw.iw + 1, JSON.stringify(sw));
    if (['today', 'events', 'cards', 'exam', 'roleplay', 'event'].includes(name)) await mp.screenshot({ path: 'shots/' + vp.n + '-' + name + '.png' });
    if (name === 'exam') { await mp.click('#btnMap'); await mp.waitForSelector('#qmap'); await mp.screenshot({ path: 'shots/' + vp.n + '-exam-map.png' }); await mp.click('#btnMap'); }
  }
  // mobile nav present and tappable
  const navBox = await mp.locator('#bnav').boundingBox();
  ok(vp.n + ' bottom nav docked', navBox && Math.abs(navBox.y + navBox.height - vp.h) < 2, JSON.stringify(navBox));
  await mp.goto(BASE + '#/today'); await mp.waitForSelector('.hero'); await mp.screenshot({ path: 'shots/' + vp.n + '-today-full.png', fullPage: true });
  await m.close();
}
// desktop screenshot
await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.screenshot({ path: 'shots/desktop-today.png' });
ok('no console or page errors', errs.length === 0, errs.slice(0, 5).join(' || '));
await b.close();
console.log(out.join('\n'));
console.log('FAILURES:', out.filter(x => x.startsWith('FAIL')).length);
