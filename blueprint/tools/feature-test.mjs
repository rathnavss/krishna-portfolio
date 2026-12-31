import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:3000/';
const out = [];
const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' — ' + extra : ''));
const b = await chromium.launch({ args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
const p = await ctx.newPage(); const errs = [];
p.on('pageerror', e => errs.push('pageerror: ' + e.message));
p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto(BASE + '#/today', { waitUntil: 'load' }); await p.waitForSelector('.hero');
await p.waitForTimeout(700);

// Top bar
ok('top nav has 4 links', (await p.locator('#topnav a').count()) === 4, (await p.locator('#topnav a').allTextContents()).join('|'));
const ind = await p.evaluate(() => { const i = document.querySelector('#topnav .ind'); const a = document.querySelector('#topnav a.on'); return { w: i.offsetWidth, a: a ? a.textContent : null, op: getComputedStyle(i).opacity, tf: i.style.transform }; });
ok('top bar indicator sits on Today', ind.a === 'Today' && ind.w > 40 && ind.op === '1', JSON.stringify(ind));
ok('settings icon in top bar', (await p.locator('#settingsBtn').count()) === 1 && (await p.locator('#settingsBtn svg').count()) === 1);
ok('header logo + wordmark', (await p.locator('.brand img').getAttribute('src')).includes('icon-96.png') && (await p.locator('.brand .name').textContent()) === 'Blueprint');

// Pinned empty state on Today
ok('Today shows pin prompt', (await p.locator('#app').textContent()).includes('Pin your DECA event'));
await p.click('[data-act="pinpick"]'); await p.waitForSelector('#pinQ');
ok('pin modal lists 60 events', (await p.locator('.pinrow').count()) === 60, String(await p.locator('.pinrow').count()));
await p.fill('#pinQ', 'Professional Selling'); await p.waitForTimeout(100);
const rows = await p.locator('.pinrow').allTextContents();
ok('pin search filters', rows.length >= 1 && rows.length < 10 && rows.every(t => /Selling/i.test(t)), rows.length + ' rows');
await p.locator('.pinrow:has(.code:text-is("PSE"))').click();
await p.click('.modal .btn.block[data-close="1"]');
await p.waitForSelector('.panel.pinned h2'); await p.waitForTimeout(300);
let todayText = await p.locator('#app').textContent();
ok('pinned event shows on Today', todayText.includes('Professional Selling') && todayText.includes('PSE') && todayText.includes('Marketing'), todayText.slice(0, 180));
const pinLinks = await p.evaluate(() => Array.from(document.querySelectorAll('.panel.pinned a.btn')).map(a => a.getAttribute('href')));
ok('pinned event has 4 direct buttons', pinLinks.length === 4 && pinLinks[0].startsWith('#/cards/') && pinLinks[1].startsWith('#/exam/start/') && pinLinks[2].includes('roleplay') && pinLinks[3].includes('tips'), pinLinks.join(' '));
ok('suggested focus follows pinned cluster', (await p.locator('#app').textContent()).includes('pinned event cluster') && (await p.locator('section.panel', { hasText: 'Suggested focus' }).locator('h2').first().textContent()).includes('Marketing'));
let st = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')));
ok('pinned event saved in state', Array.isArray(st.pins) && st.pins.join(',') === 'PSE', JSON.stringify(st.pins));
await p.screenshot({ path: 'shots/new-desktop-pinned.png' });

// Pinned event links work
await p.locator('.panel.pinned a.btn').nth(0).click(); await p.waitForSelector('#flash');
ok('pinned flashcards link opens marketing deck', (await p.locator('h1').first().textContent()).includes('Marketing'));
await p.goto(BASE + '#/today'); await p.waitForSelector('.panel.pinned');
await p.locator('.panel.pinned a.btn').nth(1).click(); await p.waitForSelector('.qbox');
ok('pinned mock exam link starts exam', (await p.locator('.exam-top').textContent()).includes('Q 1/'));
await p.goto(BASE + '#/today'); await p.waitForSelector('.panel.pinned'); await p.waitForTimeout(300);

// Settings via icon
await p.click('#settingsBtn'); await p.waitForSelector('#themePick');
ok('settings page opens from top bar', (await p.locator('h1').first().textContent()).includes('Make Blueprint yours') && (await p.locator('#topnav a.on').count()) === 0);
ok('settings has 6 themes and 3 modes', (await p.locator('#themePick .theme-opt').count()) === 6 && (await p.locator('#modePick button').count()) === 3);
const bg0 = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
await p.click('#themePick [data-theme="sage"]'); await p.waitForTimeout(350);
const sage = await p.evaluate(() => ({ t: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, card: getComputedStyle(document.querySelector('.panel')).backgroundColor, grid: getComputedStyle(document.body).backgroundImage, btn: getComputedStyle(document.querySelector('.btn')).backgroundColor }));
ok('sage theme applies', sage.t === 'sage' && sage.bg !== bg0 && sage.grid.includes('gradient'), JSON.stringify(sage));
await p.screenshot({ path: 'shots/new-desktop-sage.png' });
await p.click('#themePick [data-theme="lavender"]'); await p.waitForTimeout(300);
const lav = await p.evaluate(() => ({ t: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor }));
ok('lavender theme applies', lav.t === 'lavender' && lav.bg !== bg0 && lav.bg !== sage.bg, JSON.stringify(lav));
// dark mode on lavender
await p.click('#modePick [data-mode="dark"]'); await p.waitForTimeout(350);
const dk = await p.evaluate(() => { const cs = getComputedStyle(document.body); const img = document.querySelector('.brand img'); return { m: document.documentElement.dataset.mode, bg: cs.backgroundColor, text: cs.color, grid: cs.backgroundImage, imgOk: img.complete && img.naturalWidth > 0 }; });
ok('dark mode applies with grid and mark', dk.m === 'dark' && dk.bg === 'rgb(18, 15, 32)' && dk.grid.includes('gradient') && dk.imgOk, JSON.stringify(dk));
await p.screenshot({ path: 'shots/new-desktop-dark.png' });
await p.goto(BASE + '#/today'); await p.waitForSelector('.hero'); await p.waitForTimeout(700);
const heroDk = await p.evaluate(() => ({ hero: getComputedStyle(document.querySelector('.hero')).backgroundImage, h1: getComputedStyle(document.querySelector('.hero h1')).color, card: getComputedStyle(document.querySelector('.stat')).backgroundColor, grid: getComputedStyle(document.body).backgroundImage }));
ok('dark Today keeps colored hero, light text and grid', heroDk.hero.includes('gradient') && heroDk.h1 === 'rgb(255, 255, 255)' && heroDk.card === 'rgb(28, 24, 48)' && heroDk.grid.includes('gradient'), JSON.stringify(heroDk));
await p.screenshot({ path: 'shots/new-desktop-dark-today.png' });
await p.goto(BASE + '#/cards/marketing'); await p.waitForSelector('#flash'); await p.waitForTimeout(300);
await p.click('#flash'); await p.waitForTimeout(300);
ok('flashcard answer visible in dark mode', (await p.locator('#flash .a').isVisible()));
await p.screenshot({ path: 'shots/new-desktop-dark-cards.png' });

// persistence before first paint
await p.goto(BASE + '#/settings'); await p.waitForSelector('#themePick');
await p.click('#themePick [data-theme="mint"]'); await p.click('#modePick [data-mode="system"]');
await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(300);
ok('system mode follows dark preference', await p.evaluate(() => document.documentElement.dataset.mode === 'dark'));
await p.emulateMedia({ colorScheme: 'light' }); await p.waitForTimeout(300);
ok('system mode follows light preference', await p.evaluate(() => document.documentElement.dataset.mode === 'light' && document.documentElement.dataset.theme === 'mint'));
// reload and read attributes before app script runs
await p.goto(BASE + '#/today', { waitUntil: 'commit' }); await p.waitForSelector('header.topbar', { timeout: 5000 });
const pre = await p.evaluate(() => ({ t: document.documentElement.dataset.theme, m: document.documentElement.dataset.mode, a: document.documentElement.dataset.anim }));
ok('saved theme applied before app paints', pre.t === 'mint' && pre.m === 'light' && pre.a === 'on', JSON.stringify(pre));
await p.waitForSelector('.hero'); await p.waitForTimeout(500);

// animation toggle
await p.goto(BASE + '#/settings'); await p.waitForSelector('#animTog');
await p.click('#animTog'); await p.waitForTimeout(200);
const off = await p.evaluate(() => ({ a: document.documentElement.dataset.anim, sw: document.querySelector('#animTog').getAttribute('aria-checked'), anim: getComputedStyle(document.querySelector('.panel')).animationName, trans: getComputedStyle(document.querySelector('.btn')).transitionDuration }));
ok('animation toggle turns motion off', off.a === 'off' && off.sw === 'false' && off.anim === 'none', JSON.stringify(off));
let pr = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.theme.v1')));
ok('prefs saved on device', pr.theme === 'mint' && pr.mode === 'system' && pr.anim === false, JSON.stringify(pr));
await p.click('#animTog'); await p.waitForTimeout(150);
ok('animation toggle turns back on', await p.evaluate(() => document.documentElement.dataset.anim === 'on'));

// add a second pin from settings (written event)
await p.locator('section.panel', { hasText: 'Pinned event' }).first().locator('[data-act="pinpick"]').click(); await p.waitForSelector('#pinQ');
await p.fill('#pinQ', 'Business Growth'); await p.waitForTimeout(100);
await p.locator('.pinrow').first().click(); await p.waitForTimeout(300);
await p.click('.modal .btn.block[data-close="1"]'); await p.waitForTimeout(300);
st = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')));
ok('second pin added from settings', st.pins.join(',') === 'PSE,EBG' && (await p.locator('.pinitem').count()) === 2, JSON.stringify(st.pins));
await p.goto(BASE + '#/today'); await p.waitForSelector('.panel.pinned'); await p.waitForTimeout(300);
const pinH2 = await p.locator('.panel.pinned h2').allTextContents(); const focH2 = await p.locator('section.panel', { hasText: 'Suggested focus' }).locator('h2').first().textContent();
ok('Today shows both pinned events and focus follows a pinned cluster', pinH2.length === 2 && pinH2[0].includes('Professional Selling') && pinH2[1].includes('Business Growth') && (focH2.includes('Marketing') || focH2.includes('Entrepreneurship')), pinH2.join(' | ') + ' :: ' + focH2);

// restore blue/light, then unpin both from Today
await p.goto(BASE + '#/settings'); await p.waitForSelector('#themePick');
await p.click('#themePick [data-theme="blue"]'); await p.click('#modePick [data-mode="light"]'); await p.waitForTimeout(300);
await p.goto(BASE + '#/today'); await p.waitForSelector('.panel.pinned'); await p.click('[data-act="unpin"][data-code="PSE"]'); await p.waitForTimeout(400);
st = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')));
ok('unpin one of two works', st.pins.join(',') === 'EBG' && (await p.locator('.panel.pinned').count()) === 1);
await p.click('[data-act="unpin"][data-code="EBG"]'); await p.waitForTimeout(400);
st = await p.evaluate(() => JSON.parse(localStorage.getItem('blueprint.v1')));
ok('unpin last event works', st.pins.length === 0 && (await p.locator('#app').textContent()).includes('Pin your DECA event'));

// bottom tab bar (phone)
const m = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const mp = await m.newPage(); const merrs = [];
mp.on('pageerror', e => merrs.push(e.message)); mp.on('console', x => { if (x.type() === 'error') merrs.push(x.text()); });
await mp.goto(BASE + '#/today'); await mp.waitForSelector('.hero'); await mp.waitForTimeout(600);
const nav = await mp.evaluate(() => { const n = document.querySelector('#bnav'); const r = n.getBoundingClientRect(); const a = Array.from(n.querySelectorAll('a')); return { disp: getComputedStyle(document.querySelector('#topnav')).display, tabs: a.map(x => x.textContent.trim()), on: a.filter(x => x.classList.contains('on')).map(x => x.textContent.trim()), top: r.top, bottom: r.bottom, vh: innerHeight, icoBg: getComputedStyle(a[0].querySelector('.ico')).backgroundColor }; });
ok('phone bottom tab bar shows 5 tabs', nav.disp === 'none' && nav.tabs.join(',') === 'Today,Events,Study,Progress,Settings' && nav.on.join(',') === 'Today', JSON.stringify(nav));
ok('phone bottom bar docked to bottom', Math.abs(nav.bottom - nav.vh) < 1 && nav.icoBg !== 'rgba(0, 0, 0, 0)', JSON.stringify({ b: nav.bottom, vh: nav.vh, ico: nav.icoBg }));
await mp.locator('#bnav a', { hasText: 'Settings' }).click(); await mp.waitForSelector('#themePick'); await mp.waitForTimeout(400);
ok('phone tab bar opens Settings', (await mp.locator('#bnav a.on').textContent()).trim() === 'Settings' && (await mp.locator('h1').first().textContent()).includes('Make Blueprint yours'));
await mp.screenshot({ path: 'shots/new-390-settings.png' });
await mp.click('#themePick [data-theme="peach"]'); await mp.waitForTimeout(300);
await mp.locator('#bnav a', { hasText: 'Today' }).click(); await mp.waitForSelector('.hero'); await mp.waitForTimeout(600);
await mp.screenshot({ path: 'shots/new-390-peach-today.png' });
await mp.locator('#bnav a', { hasText: 'Study' }).click(); await mp.waitForSelector('#hubSearch'); await mp.waitForTimeout(400);
ok('phone Study tab opens flashcards', (await mp.locator('#bnav a.on').textContent()).trim() === 'Study');
await mp.screenshot({ path: 'shots/new-390-study.png' });
// dark + pin on phone
await mp.goto(BASE + '#/settings'); await mp.waitForSelector('#themePick'); await mp.click('#modePick [data-mode="dark"]'); await mp.waitForTimeout(300);
await mp.goto(BASE + '#/today'); await mp.waitForSelector('.hero'); await mp.waitForTimeout(300);
await mp.click('[data-act="pinpick"]'); await mp.waitForSelector('#pinQ'); await mp.locator('.pinrow', { hasText: 'PFA' }).first().click().catch(()=>{});
await mp.fill('#pinQ', 'Personal Financial Literacy'); await mp.waitForTimeout(150); await mp.locator('.pinrow').first().click(); await mp.waitForTimeout(300); await mp.click('.modal .btn.block[data-close="1"]'); await mp.waitForTimeout(700);
await mp.screenshot({ path: 'shots/new-390-dark-pinned.png', fullPage: false });
const ov = await mp.evaluate(() => document.documentElement.scrollWidth + '/' + innerWidth);
ok('390 no horizontal overflow in dark + pinned', ov === '390/390', ov);
ok('phone no console errors', merrs.length === 0, merrs.slice(0, 3).join(' | '));
await m.close();

// 430x932 light
const m2 = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const mp2 = await m2.newPage(); await mp2.goto(BASE + '#/today'); await mp2.waitForSelector('.hero'); await mp2.waitForTimeout(700);
await mp2.screenshot({ path: 'shots/new-430-today.png' });
let ov2 = await mp2.evaluate(() => document.documentElement.scrollWidth + '/' + innerWidth);
await mp2.goto(BASE + '#/settings'); await mp2.waitForSelector('#themePick'); await mp2.waitForTimeout(500);
await mp2.screenshot({ path: 'shots/new-430-settings.png', fullPage: true });
ov2 += ' ' + await mp2.evaluate(() => document.documentElement.scrollWidth + '/' + innerWidth);
ok('430 no horizontal overflow', ov2 === '430/430 430/430', ov2);
await m2.close();

// offline with new cache
await p.goto(BASE + '#/today'); await p.waitForSelector('.hero');
await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(2500); await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.hero');
const swi = await p.evaluate(async () => { const k = await caches.keys(); const c = await caches.open(k[0]); return { keys: k, n: (await c.keys()).length, ctrl: !!navigator.serviceWorker.controller }; });
ok('new cache version active', swi.keys.includes('blueprint-v14') && swi.ctrl, JSON.stringify(swi));
await ctx.setOffline(true); await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.hero', { timeout: 8000 });
const offc = await p.evaluate(() => window.__BP__.counts());
await p.goto(BASE + '#/settings'); await p.waitForSelector('#themePick');
ok('offline reload ok and settings works offline', offc.cards === 3908 && offc.events === 60 && offc.exams === 840 && (await p.locator('#themePick .theme-opt').count()) === 6, JSON.stringify(offc));
await ctx.setOffline(false);
ok('no console or page errors (desktop)', errs.length === 0, errs.slice(0, 4).join(' | '));
console.log(out.join('\n')); console.log('FAILURES:', out.filter(x => x.startsWith('FAIL')).length);
await b.close();
