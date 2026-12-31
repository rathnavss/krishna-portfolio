// Rebuilds public/data card and exam banks from content/ raw files.
// Merges with the cards/questions already shipped (kept first), removes duplicates,
// validates fields, and writes compact JS data files.
import fs from 'fs';
import vm from 'vm';
import path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'public/data');
const CONTENT = path.join(ROOT, 'content');
const CLUSTERS = ['core', 'marketing', 'finance', 'hospitality', 'entrepreneurship', 'bma', 'pfl'];

// ---------- load what is already shipped ----------
const ctx = { window: {} };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of fs.readdirSync(DATA).filter(f => f.endsWith('.js'))) {
  vm.runInContext(fs.readFileSync(path.join(DATA, f), 'utf8'), ctx, f);
  // reset exam count between files (files append; we only need the final result once)
}
const shippedCards = ctx.BP_CARDS || {};
const shippedExams = ctx.BP_EXAMS || {};

const norm = s => String(s).replace(/\s+/g, ' ').trim();
const key = s => norm(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// ---------- cards ----------
const report = { cards: {}, exams: {} };
for (const c of CLUSTERS) {
  const seen = new Map(); // key -> true
  const out = [];
  const add = (q, a, t, src) => {
    q = norm(q); a = norm(a); t = norm(t);
    if (!q || !a || !t) return;
    const k = key(q);
    if (seen.has(k)) return;
    seen.set(k, true);
    out.push([q, a, t]);
  };
  for (const row of shippedCards[c] || []) add(row[0], row[1], row[2], 'shipped');
  const files = fs.readdirSync(path.join(CONTENT, 'cards')).filter(f => f.startsWith(c + '-') && f.endsWith('.txt')).sort();
  let raw = 0;
  for (const f of files) {
    for (const line of fs.readFileSync(path.join(CONTENT, 'cards', f), 'utf8').split(/\r?\n/)) {
      if (!line.trim()) continue;
      const parts = line.split(' | ');
      if (parts.length !== 3) { console.log('SKIP card line', c, f, line.slice(0, 60)); continue; }
      raw++;
      add(parts[0], parts[1], parts[2], f);
    }
  }
  // second pass: drop near-duplicates that differ only in wording (e.g. 'What is a W-4 form' vs 'What is the W-4 form used for')
  const STOP = new Set('a an the of to in for is are what which how does do you your and or on at by with from be as it that this these those not most more can should would will than into about when who whose if then there their they'.split(' '));
  const toks = s => new Set(norm(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w)));
  const tokArr = out.map(r => toks(r[0]));
  const drop = new Set();
  for (let i = 0; i < out.length; i++) {
    if (drop.has(i)) continue;
    for (let j = i + 1; j < out.length; j++) {
      if (drop.has(j)) continue;
      const A = tokArr[i], B = tokArr[j];
      if (!A.size || !B.size) continue;
      let inter = 0; for (const x of A) if (B.has(x)) inter++;
      const jac = inter / (A.size + B.size - inter);
      const sameAns = out[i][1].toLowerCase().slice(0, 60) === out[j][1].toLowerCase().slice(0, 60);
      if (jac >= 0.78 || (sameAns && jac >= 0.5)) {
        drop.add(j);
        console.log('DEDUPE', c, '|', out[i][0].slice(0, 60), '||', out[j][0].slice(0, 60), '(jac ' + jac.toFixed(2) + (sameAns ? ', same answer' : '') + ')');
      }
    }
  }
  const kept = out.filter((_, i) => !drop.has(i));
  const topics = {};
  for (const r of kept) topics[r[2]] = (topics[r[2]] || 0) + 1;
  report.cards[c] = { shipped: (shippedCards[c] || []).length, raw, kept: kept.length, removed: drop.size, topics: Object.keys(topics).length };
  out.length = 0; out.push(...kept);

  // write as JSON arrays; topic names contain no problematic characters
  const body = 'window.BP_CARDS = window.BP_CARDS || {};\nBP_CARDS.' + c + ' = ' + JSON.stringify(out) + ';\n';
  fs.writeFileSync(path.join(DATA, 'cards-' + c + '.js'), body);
}

// ---------- exams ----------
const examOut = {};
for (const c of CLUSTERS) {
  const seen = new Map();
  const out = [];
  const add = (q, opts, ans, topic, why) => {
    q = norm(q);
    opts = opts.map(norm);
    topic = norm(topic);
    why = norm(why);
    if (!q || opts.length !== 4 || opts.some(o => !o) || !(ans >= 0 && ans <= 3) || !topic || !why) return;
    const k = key(q);
    if (seen.has(k)) return;
    seen.set(k, true);
    out.push([q, opts[0], opts[1], opts[2], opts[3], ans, topic, why]);
  };
  for (const row of shippedExams[c] || []) add(row.q, row.o, row.a, row.t, row.e);
  const files = fs.readdirSync(path.join(CONTENT, 'exams')).filter(f => f.startsWith(c + '-') && f.endsWith('.txt')).sort();
  let raw = 0;
  for (const file of files) {
    const blocks = fs.readFileSync(path.join(CONTENT, 'exams', file), 'utf8').replace(/\r/g, '').split(/^---\s*$/m);
    for (const b of blocks) {
      const lines = b.split('\n').map(l => l.trim()).filter(Boolean);
      if (!lines.length) continue;
      const q = lines.find(l => /^Q:\s?/.test(l));
      const opts = ['A', 'B', 'C', 'D'].map(L => lines.find(l => new RegExp('^' + L + '\\)\\s?').test(l)));
      const ans = lines.find(l => /^ANS:\s?/.test(l));
      const topic = lines.find(l => /^TOPIC:\s?/.test(l));
      const why = lines.find(l => /^WHY:\s?/.test(l));
      if (!q || opts.some(o => !o) || !ans || !topic || !why) { console.log('SKIP exam block', c, (q || lines[0]).slice(0, 50)); continue; }
      raw++;
      const letter = ans.replace(/^ANS:\s?/, '').trim().toUpperCase();
      add(q.replace(/^Q:\s?/, ''), opts.map(o => o.replace(/^[A-D]\)\s?/, '')), 'ABCD'.indexOf(letter), topic.replace(/^TOPIC:\s?/, ''), why.replace(/^WHY:\s?/, ''));
    }
  }
  // shuffle options so the correct letter is not biased by the merge order (deterministic seed)
  let seed = 20261230;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const balanced = out.map(r => {
    const opts = [r[1], r[2], r[3], r[4]];
    const correct = opts[r[5]];
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    return [r[0], opts[0], opts[1], opts[2], opts[3], opts.indexOf(correct), r[6], r[7]];
  });
  examOut[c] = balanced;
  report.exams[c] = { shipped: (shippedExams[c] || []).length, raw, kept: balanced.length };
}

// write two exam files: a = core, marketing, finance, bma ; b = hospitality, entrepreneurship, pfl
const writeExamFile = (name, clusters) => {
  let s = 'window.BP_EXAMS = window.BP_EXAMS || {};\n(function(){\nfunction add(c, t, rows){ BP_EXAMS[c] = (BP_EXAMS[c]||[]).concat(rows.map(function(r){return {q:r[0],o:[r[1],r[2],r[3],r[4]],a:r[5],t:r[6],e:r[7]};})); }\n';
  for (const c of clusters) s += '\nadd("' + c + '", "' + c + '", ' + JSON.stringify(examOut[c]) + ');\n';
  s += '})();\n';
  fs.writeFileSync(path.join(DATA, name), s);
};
writeExamFile('exams-a.js', ['core', 'marketing', 'finance']);
writeExamFile('exams-b.js', ['hospitality', 'entrepreneurship', 'bma', 'pfl']);

const totalCards = Object.values(report.cards).reduce((a, r) => a + r.kept, 0);
const totalExams = Object.values(report.exams).reduce((a, r) => a + r.kept, 0);
console.log(JSON.stringify(report, null, 1));
console.log('TOTAL cards', totalCards, 'exams', totalExams);
