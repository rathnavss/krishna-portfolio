import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:3000/';
const b = await chromium.launch({ args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', e => errs.push(e.message));
p.on('console', x => { if (x.type() === 'error') errs.push(x.text()); });
await p.goto(BASE + '#/event/PBM'); await p.waitForSelector('#prepSheetLink'); await p.waitForTimeout(300);
console.log('event link:', await p.locator('#prepSheetLink').getAttribute('href'));
await p.click('#prepSheetLink'); await p.waitForSelector('#prepSheet'); await p.waitForTimeout(300);
const info = await p.evaluate(() => ({
  title: document.querySelector('#prepSheet h1').innerText,
  panels: document.querySelectorAll('#prepSheet .sheet-sec').length,
  pis: document.querySelectorAll('#prepSheet .sheet-list')[0].children.length,
  concepts: document.querySelectorAll('#prepSheet .sheet-concepts dt').length,
  qs: document.querySelectorAll('#prepSheet .sheet-qs li').length,
  btn: document.querySelector('#sheetPrint')?.innerText,
  height: document.querySelector('#prepSheet').getBoundingClientRect().height
}));
console.log('sheet info', JSON.stringify(info));
await p.screenshot({ path: 'shots/r8-sheet-desktop.png', fullPage: true });
const pdf = await p.pdf({ format: 'Letter', printBackground: true });
console.log('pdf bytes', pdf.length, 'pages', (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length);
await p.emulateMedia({ media: 'print' });
const pr = await p.evaluate(() => {
  const vis = s => { const el = document.querySelector(s); return el ? getComputedStyle(el).display : 'missing'; };
  return { topbar: vis('.topbar'), bnav: vis('.bottomnav'), footer: vis('footer.site'), tools: vis('.sheet-tools'), btn: vis('#sheetPrint'), sheet: vis('#prepSheet'), h: document.querySelector('#prepSheet').getBoundingClientRect().height };
});
console.log('print styles', JSON.stringify(pr));
await p.emulateMedia({ media: 'screen' });
// mobile sheet viewport
await p.setViewportSize({ width: 390, height: 844 });
await p.goto(BASE + '#/sheet/PBM'); await p.waitForSelector('#prepSheet'); await p.waitForTimeout(250);
console.log('mobile overflow', await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth));
await p.screenshot({ path: 'shots/r8-sheet-390.png', fullPage: true });
console.log('errors', errs);
await b.close();
