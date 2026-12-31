// Round 2 feature test: two pins, study hub, spaced review, global search, backup/restore, offline v8.
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = process.argv[2] || 'http://localhost:3000/';
const b = await chromium.launch({ args: ['--no-sandbox'] });
const out = []; let pass = 0;
const ok = (n, c, x) => { const line = (c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' — ' + String(x).slice(0, 240) : ''); out.push(line); if (c) pass++; };

const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const p = await ctx.newPage(); const errs = [];
p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', x => { if (x.type() === 'error') errs.push('CONSOLE ' + x.text()); });
const getState = (pg) => pg.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1') || '{}'));

// ---- A. old saved data loads (single pinned event + numeric card marks) ----
await p.goto(BASE + '#/today', { waitUntil: 'commit' }); await p.waitForSelector('.hero');
await p.evaluate(() => {
  localStorage.setItem('blueprint.v1', JSON.stringify({ v: 1, cards: { marketing: { 0: 1, 1: 2 } }, exams: [], streak: { count: 2, last: null }, notes: {}, checks: {}, daily: { date: null, cards: 0, exams: 0, roleplays: 0 }, totalDays: 3, pinned: 'PSE' }));
  localStorage.removeItem('blueprint.theme.v1');
});
await p.reload(); await p.waitForSelector('.panel.pinned'); await p.waitForTimeout(900);
let pins1 = await p.locator('.panel.pinned h2').allTextContents();
ok('old single pinned event loads as a pin', pins1.length === 1 && pins1[0].includes('Professional Selling'), pins1.join('|'));
const todayStats = await p.evaluate(() => Array.from(document.querySelectorAll('.stat')).map(x => x.textContent.replace(/\s+/g, ' ').trim()));
ok('old known/learning marks load; one legacy learning card is due', todayStats.some(t => /^1Review due$/i.test(t)) && todayStats.some(t => t.startsWith('1 / 3908')), JSON.stringify(todayStats));

// ---- B. two pinned events ----
await p.locator('[data-act="pinpick"]').first().click(); await p.waitForSelector('#pinQ');
await p.fill('#pinQ', 'Business Growth'); await p.waitForTimeout(150);
ok('pin modal shows the pin count', (await p.locator('#pinCount').textContent()).includes('1 of 2'));
await p.locator('.pinrow:has(.code:text-is("EBG"))').click(); await p.waitForTimeout(300);
ok('modal stays open and shows 2 of 2', (await p.locator('#pinCount').textContent()).includes('2 of 2'));
await p.fill('#pinQ', ''); await p.waitForTimeout(200);
ok('two rows marked pinned and other rows dimmed', (await p.locator('.pinrow.on').count()) === 2 && (await p.locator('.pinrow.dis').count()) > 0); await p.locator('.pinrow:has(.code:text-is("HTPS"))').click(); await p.waitForTimeout(200);
let st = await getState(p);
ok('third pin is blocked', st.pins.join(',') === 'PSE,EBG', JSON.stringify(st.pins));
await p.click('.modal .btn.block[data-close="1"]'); await p.waitForTimeout(500);
const pinTitles = await p.locator('.panel.pinned h2').allTextContents();
ok('Today shows both pinned events', pinTitles.length === 2 && pinTitles[0].includes('Professional Selling') && pinTitles[1].includes('Business Growth Plan'), pinTitles.join(' | '));
const btnSets = await p.evaluate(() => Array.from(document.querySelectorAll('.panel.pinned')).map(s => Array.from(s.querySelectorAll('a.btn')).map(a => a.getAttribute('href'))));
ok('each pinned event has cards, exam, roleplay and tips buttons', btnSets.length === 2 && btnSets.every(s => s.length === 4 && s[0].startsWith('#/cards/') && s[1].startsWith('#/exam/start/') && s[2].includes('#/roleplay') && s[3].includes('#/tips')), JSON.stringify(btnSets));
const foc = (await p.locator('section.panel', { hasText: 'Suggested focus' }).locator('h2').first().textContent()).trim();
ok('suggested focus follows pinned clusters', ['Marketing', 'Entrepreneurship'].includes(foc), foc);
await p.screenshot({ path: 'shots/r2-desktop-two-pins.png' });
await p.click('[data-act="unpin"][data-code="EBG"]'); await p.waitForTimeout(400);
ok('unpin one of two from Today leaves one pin', (await p.locator('.panel.pinned').count()) === 1);
await p.click('[data-act="pinpick"]'); await p.waitForSelector('#pinQ'); await p.fill('#pinQ', 'Business Growth'); await p.waitForTimeout(150);
await p.locator('.pinrow:has(.code:text-is("EBG"))').click(); await p.waitForTimeout(250); await p.click('.modal .btn.block[data-close="1"]'); await p.waitForTimeout(400);
ok('second pin re-added from Today', (await p.locator('.panel.pinned').count()) === 2);
// settings pin list
await p.goto(BASE + '#/settings'); await p.waitForSelector('#themePick'); await p.waitForTimeout(400);
ok('Settings lists both pinned events', (await p.locator('.pinitem').count()) === 2 && (await p.locator('#app').textContent()).includes('2 of 2'));
await p.screenshot({ path: 'shots/r2-desktop-settings.png', fullPage: true });

// ---- C. Study hub ----
await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(300);
await p.locator('#topnav a', { hasText: 'Study' }).click(); await p.waitForSelector('.hub-card'); await p.waitForTimeout(500);
const hub = await p.evaluate(() => ({ url: location.hash, cards: Array.from(document.querySelectorAll('.hub-card')).map(c => ({ t: c.querySelector('h2').textContent, d: c.querySelector('p').textContent, a: c.querySelector('a.btn').getAttribute('href'), btn: c.querySelector('a.btn').textContent })), nav: document.querySelector('#topnav a.on') ? document.querySelector('#topnav a.on').textContent.trim() : '', search: !!document.querySelector('#hubSearch') }));
ok('Study tab opens hub with 4 tool cards', hub.url === '#/study' && hub.cards.length === 4 && hub.cards.map(c => c.t).join('|') === 'Flashcards|Mock exams|Roleplay and prep notes|Tips and tricks' && hub.cards.map(c => c.a).join(',') === '#/cards,#/exams,#/roleplay,#/tips' && hub.cards.every(c => c.d.length > 30 && c.btn.length > 3) && hub.search, JSON.stringify(hub.cards.map(c => c.t)));
ok('top nav marks Study active on the hub', hub.nav === 'Study', hub.nav);
await p.screenshot({ path: 'shots/r2-desktop-hub.png' });
await p.locator('.hub-card a.btn').first().click(); await p.waitForSelector('.deck-card');
ok('hub start button opens flashcards', (await p.locator('h1').first().textContent()).includes('cards across'));

// ---- D. spaced review ----
await p.goto(BASE + '#/cards'); await p.waitForSelector('.deck-card'); await p.waitForTimeout(400);
const cardsTxt = await p.locator('#app').textContent();
ok('Flashcards index shows due banner and review button', cardsTxt.includes('1 card due for review') && (await p.locator('.resume-panel a[href="#/review"]').count()) === 1);
const mkt = await p.locator('.deck-card', { hasText: 'Marketing' }).first().textContent();
ok('Marketing deck shows its due count', /1 due/.test(mkt), mkt.slice(0, 120));
await p.goto(BASE + '#/cards/marketing'); await p.waitForSelector('#flash'); await p.waitForTimeout(300);
const modes = await p.locator('#modes button').allTextContents();
ok('deck has Smart review and Due modes', modes[0] === 'Smart review' && /^Due \(1\)$/.test(modes[1]), modes.join(','));
await p.click('#modes button[data-m="due"]'); await p.waitForTimeout(250);
ok('Due mode shows the one due card', (await p.locator('#app').textContent()).includes('Card 1 of 1'));
await p.click('#flash'); await p.click('[data-act="known"]'); await p.waitForTimeout(300);
st = await getState(p);
let recs = Object.values(st.cards.marketing);
const day = 864e5, now = Date.now();
ok('rating writes spaced review records; known card due tomorrow', recs.every(r => typeof r === 'number' || (r && typeof r === 'object' && r.due > now)) && recs.some(r => r && typeof r === 'object' && r.s === 1 && r.reps === 1 && r.due - now > day * 0.9 && r.due - now < day * 1.1), JSON.stringify(recs));
await p.click('#modes button[data-m="review"]'); await p.waitForTimeout(250);
ok('Smart review fills with new cards when none are due', (await p.locator('#app').textContent()).includes('Card 1 of 20'));
await p.click('#flash'); await p.click('[data-act="known"]'); await p.waitForTimeout(250);
await p.click('#flash'); await p.click('[data-act="learn"]'); await p.waitForTimeout(250);
st = await getState(p); recs = Object.values(st.cards.marketing);
ok('Still learning schedules the card 10 minutes out', recs.some(r => r.s === 2 && r.due > Date.now() && r.due - Date.now() <= 10 * 60e3), JSON.stringify(recs));
const dueNow = await p.evaluate(() => Object.values(JSON.parse(localStorage.getItem('blueprint.v1')).cards.marketing).filter(r => r.due <= Date.now()).length);
ok('no cards are due right after rating', dueNow === 0, dueNow);

// make one card due now, then run the global smart review session
await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('blueprint.v1')); s.cards.marketing[3] = { s: 1, reps: 1, due: Date.now() - 60000, last: Date.now() - 2 * 864e5 }; localStorage.setItem('blueprint.v1', JSON.stringify(s)); });
await p.goto(BASE + '#/today'); await p.reload(); await p.waitForSelector('.hero'); await p.waitForTimeout(900);
const stats2 = await p.evaluate(() => Array.from(document.querySelectorAll('.stat')).map(x => x.textContent.replace(/\s+/g, ' ').trim()));
ok('Today Review due shows the due card', stats2.some(t => /^1Review due$/i.test(t)), JSON.stringify(stats2));
await p.goto(BASE + '#/review'); await p.waitForSelector('#flash'); await p.waitForTimeout(300);
const revTop = await p.locator('#app').textContent();
ok('review session mixes the due card with new ones', revTop.includes('1 due card in this session') && revTop.includes('Card 1 of 20'), revTop.slice(0, 160));
await p.click('#flash'); await p.click('[data-rv="known"]'); await p.waitForTimeout(300);
st = await getState(p);
const r3 = st.cards.marketing[3];
ok('known due card moves to the next step (3 days)', r3 && r3.s === 1 && r3.reps === 2 && r3.due - Date.now() > day * 2.9 && r3.due - Date.now() < day * 3.1, JSON.stringify(r3));
let guard = 0; while ((await p.locator('#rvSkip').count()) && guard++ < 30) { await p.click('#rvSkip'); await p.waitForTimeout(80); }
await p.waitForSelector('#revAgain'); await p.waitForTimeout(300);
const doneTxt = await p.locator('#app').textContent();
ok('review session finishes with a summary', doneTxt.includes('Review session done') && doneTxt.includes('You reviewed 20 cards: 1 known'), doneTxt.slice(0, 200));
await p.screenshot({ path: 'shots/r2-desktop-review-done.png' });

// ---- E. global search ----
await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(300);
await p.click('#searchBtn'); await p.waitForSelector('#srchQ'); await p.waitForTimeout(300);
ok('top bar search opens the search page', (await p.locator('#searchBtn').evaluate(e => e.classList.contains('on'))) && (await p.locator('h1').first().textContent()).includes('Find anything'));
const groupTitles = new Set();
const tryTerms = ['promotion', 'price', 'ethics', 'finance', 'judge', 'dress', 'SEO'];
for (const term of tryTerms) {
  await p.fill('#srchQ', term); await p.waitForTimeout(450);
  const gs = await p.evaluate(() => Array.from(document.querySelectorAll('#sres section.panel')).map(s => ({ h: s.querySelector('h2').textContent, n: s.querySelectorAll('.srow').length })));
  gs.forEach(g => groupTitles.add(g.h));
  if (groupTitles.size >= 4) break;
}
ok('search finds events, exam topics, flashcards and tips', ['Events', 'Exam topics', 'Flashcards', 'Tips'].every(t => groupTitles.has(t)), Array.from(groupTitles).join(','));
await p.fill('#srchQ', 'promotion'); await p.waitForTimeout(450);
const promGroups = await p.evaluate(() => Array.from(document.querySelectorAll('#sres section.panel')).map(s => s.querySelector('h2').textContent + ':' + s.querySelectorAll('.srow').length));
ok('results are grouped with counts', promGroups.length >= 2 && promGroups.every(g => g.split(':')[1] > 0), promGroups.join(' '));
await p.screenshot({ path: 'shots/r2-desktop-search.png' });
await p.locator('#sres .srow[href^="#/event/"]').first().click(); await p.waitForSelector('.kv');
ok('event result opens the event page', (await p.locator('.hero h1').textContent()).length > 3 && (await p.locator('.kv').count()) === 1);
await p.goto(BASE + '#/search?q=promotion'); await p.waitForSelector('#sres .srow'); await p.waitForTimeout(300);
await p.locator('#sres .srow[href^="#/cards/"]').first().click(); await p.waitForSelector('#flash'); await p.waitForTimeout(300);
ok('flashcard result opens the topic deck', (await p.locator('#topics button.on').count()) === 1 && (await p.locator('#topics button.on').textContent()).includes('('), await p.locator('#topics button.on').textContent());
await p.goto(BASE + '#/search?q=promotion'); await p.waitForSelector('#sres .srow'); await p.waitForTimeout(300);
let tipTerm = null; for (const term of ['dress', 'judge', 'time', 'roleplay', 'study']) { await p.fill('#srchQ', term); await p.waitForTimeout(450); if (await p.locator('#sres .srow[href^="#/tips"]').count()) { tipTerm = term; break; } } ok('a search term finds tips', !!tipTerm, tipTerm); await p.locator('#sres .srow[href^="#/tips"]').first().click(); await p.waitForSelector('details.acc'); await p.waitForTimeout(300);
ok('tips result opens filtered tips', (await p.locator('details.acc').count()) > 0 && (await p.locator('details.acc').count()) < 51 && (await p.locator('details.acc[open]').count()) === (await p.locator('details.acc').count()));
let topicHit = null;
for (const term of ['promotion', 'price', 'communication', 'operations', 'marketing', 'finance', 'accounting', 'law', 'management', 'ethics']) {
  await p.goto(BASE + '#/search?q=' + term); await p.waitForSelector('#sres'); await p.waitForTimeout(250);
  if (await p.locator('#sres .srow[href^="#/exam/start/"]').count()) { topicHit = term; break; }
}
if (topicHit) {
  await p.locator('#sres .srow[href^="#/exam/start/"]').first().click(); await p.waitForSelector('.exam-top');
  ok('exam topic result starts a mock exam', (await p.locator('.exam-top').textContent()).includes('Q 1/'), topicHit);
} else ok('exam topic result starts a mock exam', false, 'no topic hit');
// hub search box
await p.goto(BASE + '#/study'); await p.waitForSelector('#hubQ'); await p.fill('#hubQ', 'dress'); await p.locator('#hubSearch button').click(); await p.waitForSelector('#srchQ'); await p.waitForTimeout(300);
ok('Study hub search box opens search results', (await p.locator('#srchQ').inputValue()) === 'dress' && (await p.locator('#sres .srow').count()) > 0);

// ---- F. backup and restore ----
await p.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('blueprint.v1'));
  s.notes = { '0': 'test note' }; s.exams = [{ cluster: 'marketing', date: Date.now(), secs: 300, score: 20, total: 25, pct: 80 }]; s.streak = { count: 4, last: null }; s.totalDays = 9;
  localStorage.setItem('blueprint.v1', JSON.stringify(s));
});
await p.goto(BASE + '#/settings'); await p.reload(); await p.waitForSelector('#btnBackup'); await p.waitForTimeout(300);
await p.click('#themePick [data-theme="sage"]'); await p.waitForTimeout(250);
const [download] = await Promise.all([p.waitForEvent('download'), p.click('#btnBackup')]);
const dlPath = '/tmp/bp-backup.json'; await download.saveAs(dlPath);
ok('backup downloads a dated json file', /^blueprint-backup-\d{4}-\d{2}-\d{2}\.json$/.test(download.suggestedFilename()), download.suggestedFilename());
const back = JSON.parse(fs.readFileSync(dlPath, 'utf8'));
ok('backup holds progress, pins, notes and theme', back.kind === 'blueprint-backup' && back.state && back.state.pins.join(',') === 'PSE,EBG' && back.state.exams.length === 1 && back.state.notes['0'] === 'test note' && back.prefs && back.prefs.theme === 'sage', JSON.stringify({ k: back.kind, pins: back.state && back.state.pins, prefs: back.prefs }));

const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const p2 = await c2.newPage(); const errs2 = [];
p2.on('pageerror', e => errs2.push(e.message)); p2.on('console', x => { if (x.type() === 'error') errs2.push(x.text()); });
await p2.goto(BASE + '#/settings'); await p2.waitForSelector('#restoreFile', { state: 'attached' }); await p2.waitForTimeout(300);
await p2.setInputFiles('#restoreFile', dlPath); await p2.waitForSelector('#cfYes'); await p2.waitForTimeout(200);
ok('restore asks for confirmation first', (await p2.locator('.modal').textContent()).includes('Restore this backup'));
await p2.click('#cfYes'); await p2.waitForTimeout(700);
const r2 = await p2.evaluate(() => ({ st: JSON.parse(localStorage.getItem('blueprint.v1')), pr: JSON.parse(localStorage.getItem('blueprint.theme.v1')), t: document.documentElement.dataset.theme }));
ok('restore brings back progress, pins, notes and theme on a new device', r2.st.pins.join(',') === 'PSE,EBG' && r2.st.exams.length === 1 && r2.st.notes['0'] === 'test note' && r2.st.streak.count === 4 && r2.pr.theme === 'sage' && r2.t === 'sage' && (await p2.locator('.pinitem').count()) === 2, JSON.stringify({ pins: r2.st.pins, pr: r2.pr, t: r2.t }));
await p2.goto(BASE + '#/today'); await p2.waitForSelector('.hero'); await p2.waitForTimeout(900);
ok('restored device shows both pins and stats on Today', (await p2.locator('.panel.pinned').count()) === 2 && (await p2.locator('.stat').count()) === 5);
await p2.screenshot({ path: 'shots/r2-390-restored-sage.png' });
fs.writeFileSync('/tmp/bp-bad.json', '{"hello":"world"}');
await p2.goto(BASE + '#/settings'); await p2.waitForSelector('#restoreFile', { state: 'attached' }); await p2.waitForTimeout(300);
await p2.setInputFiles('#restoreFile', '/tmp/bp-bad.json'); await p2.waitForTimeout(500);
const badTxt = await p2.locator('body').textContent();
ok('invalid backup file is rejected and keeps data', badTxt.includes('not a Blueprint backup') && (await p2.locator('.pinitem').count()) === 2, badTxt.slice(0, 0));
ok('new device had no console errors', errs2.length === 0, errs2.slice(0, 3).join(' | '));
await c2.close();

// reset flow keeps pins
await p.goto(BASE + '#/progress'); await p.waitForSelector('#btnReset'); await p.click('#btnReset'); await p.waitForSelector('#cfReset'); await p.click('#cfReset'); await p.waitForTimeout(600);
st = await getState(p);
ok('reset clears progress and keeps both pins', st.pins.join(',') === 'PSE,EBG' && Object.keys(st.cards).length === 0 && st.exams.length === 0, JSON.stringify({ pins: st.pins, cards: Object.keys(st.cards).length }));

// ---- G. phone layout, dark, offline v8 ----
const m = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const mp = await m.newPage(); const merrs = [];
mp.on('pageerror', e => merrs.push('PAGEERR ' + e.message)); mp.on('console', x => { if (x.type() === 'error') merrs.push('CONSOLE ' + x.text()); });
await mp.goto(BASE + '#/today'); await mp.waitForSelector('.hero'); await mp.waitForTimeout(600);
await mp.locator('#bnav a', { hasText: 'Study' }).click(); await mp.waitForSelector('.hub-card'); await mp.waitForTimeout(500);
ok('phone Study tab opens the hub', (await mp.locator('#bnav a.on').textContent()).trim() === 'Study' && (await mp.locator('.hub-card').count()) === 4);
const ov1 = await mp.evaluate(() => document.documentElement.scrollWidth + '/' + innerWidth);
ok('390 hub has no horizontal overflow', ov1 === '390/390', ov1);
await mp.screenshot({ path: 'shots/r2-390-hub.png' });
await mp.goto(BASE + '#/search?q=promotion'); await mp.waitForSelector('#sres .srow'); await mp.waitForTimeout(500);
const ov2 = await mp.evaluate(() => document.documentElement.scrollWidth + '/' + innerWidth);
ok('390 search has no horizontal overflow', ov2 === '390/390', ov2);
await mp.screenshot({ path: 'shots/r2-390-search.png' });
await mp.goto(BASE + '#/review'); await mp.waitForSelector('#flash'); await mp.waitForTimeout(500);
const ov3 = await mp.evaluate(() => document.documentElement.scrollWidth + '/' + innerWidth);
ok('390 review has no horizontal overflow', ov3 === '390/390', ov3);
await mp.screenshot({ path: 'shots/r2-390-review.png' });
// dark + two pins on phone
await mp.goto(BASE + '#/settings'); await mp.waitForSelector('#themePick'); await mp.click('#modePick [data-mode="dark"]'); await mp.waitForTimeout(300);
await mp.goto(BASE + '#/today'); await mp.waitForSelector('.hero'); await mp.waitForTimeout(700);
await mp.screenshot({ path: 'shots/r2-390-dark-two-pins.png' });
// offline
await mp.evaluate(() => navigator.serviceWorker.ready); await mp.waitForTimeout(2500); await mp.reload({ waitUntil: 'load' }); await mp.waitForSelector('.hero');
const swi = await mp.evaluate(async () => { const k = await caches.keys(); const c = await caches.open(k[0]); return { keys: k, n: (await c.keys()).length, ctrl: !!navigator.serviceWorker.controller }; });
ok('new cache blueprint-v14 is active', swi.keys.includes('blueprint-v14') && swi.ctrl, JSON.stringify(swi));
await m.setOffline(true); await mp.reload({ waitUntil: 'load' }); await mp.waitForSelector('.hero', { timeout: 8000 }); await mp.waitForTimeout(500);
const offc = await mp.evaluate(() => window.__BP__.counts());
await mp.goto(BASE + '#/study'); await mp.waitForSelector('.hub-card'); await mp.waitForTimeout(400);
const offHub = await mp.locator('.hub-card').count();
await mp.goto(BASE + '#/search?q=promotion'); await mp.waitForSelector('#sres .srow'); await mp.waitForTimeout(400);
const offSearch = await mp.locator('#sres .srow').count();
await mp.goto(BASE + '#/review'); await mp.waitForSelector('#flash, #revAgain'); await mp.waitForTimeout(300);
const offReview = await mp.locator('#flash').count();
ok('offline reload ok; hub, search and review work offline', offc.cards === 3908 && offc.events === 60 && offc.exams === 840 && offc.tips === 51 && offHub === 4 && offSearch > 0 && offReview === 1, JSON.stringify({ ...offc, offHub, offSearch, offReview }));
await m.setOffline(false);
ok('phone had no console errors', merrs.length === 0, merrs.slice(0, 4).join(' | '));
await m.close();

ok('desktop had no console errors', errs.length === 0, errs.slice(0, 4).join(' | '));
console.log(out.join('\n')); console.log('PASS count:', pass, 'FAILURES:', out.filter(x => x.startsWith('FAIL')).length);
await b.close();
