// Content planning + validation helper for the exam bank growth.
// Usage:
//   node tools/plan-exams.mjs plan
//   node tools/plan-exams.mjs validate <cluster> <batchFile.mjs>
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'public/data');

function load() {
  const ctx = { window: {} }; ctx.window = ctx; vm.createContext(ctx);
  for (const f of ['events', 'exams-a', 'exams-b']) vm.runInContext(fs.readFileSync(path.join(DATA, f + '.js'), 'utf8'), ctx);
  return { E: ctx.BP_EXAMS, BP: ctx.BP_BLUEPRINT };
}
export function targets() {
  const { E, BP } = load(); const out = {};
  for (const c of Object.keys(E)) {
    const bank = E[c], cur = {}; bank.forEach(q => cur[q.t] = (cur[q.t] || 0) + 1);
    const need = Math.max(0, 120 - bank.length);
    const w = BP[c] || {}; const sum = Object.values(w).reduce((a, b) => a + b, 0) || 1;
    const topics = Object.keys(w);
    const target = {}; topics.forEach(t => { target[t] = Math.max(2, Math.round(120 * w[t] / sum)); });
    const order = topics.slice().sort((a, b) => w[b] - w[a]);
    const newCounts = {}; let sumD = 0;
    topics.forEach(t => { const d = Math.max(0, target[t] - (cur[t] || 0)); if (d > 0) { newCounts[t] = d; sumD += d; } });
    // round-robin add or trim in blueprint-weight order until the new questions total exactly 'need'
    let i = 0;
    while (sumD < need) { const t = order[i % order.length]; newCounts[t] = (newCounts[t] || 0) + 1; sumD++; i++; }
    while (sumD > need) { const t = order[order.length - 1 - (i % order.length)]; if (newCounts[t] > 1) { newCounts[t]--; sumD--; } i++; if (i > 2000) break; }
    for (const t of Object.keys(newCounts)) if (!newCounts[t]) delete newCounts[t];
    const newTotal = {}; Object.keys(newCounts).forEach(t => { newTotal[t] = (cur[t] || 0) + newCounts[t]; });
    out[c] = { current: bank.length, need, plan: newCounts, plannedTotal: sumD, totalAfter: bank.length + sumD, target: newTotal };
  }
  return out;
}
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const shingles = (s, n = 4) => { const w = norm(s).split(' '); const set = new Set(); for (let i = 0; i + n <= w.length; i++) set.add(w.slice(i, i + n).join(' ')); if (!set.size) set.add(norm(s)); return set; };
const jac = (a, b) => { let inter = 0; a.forEach(x => { if (b.has(x)) inter++; }); return inter / (a.size + b.size - inter || 1); };

async function validate(cluster, file) {
  const { E, BP } = load();
  const rows = (await import('file://' + path.resolve(file))).default;
  const bank = E[cluster] || [];
  const plan = targets()[cluster]; const errors = [];
  const seenQ = bank.map(q => ({ q: q.q, sh: shingles(q.q) }));
  const seenO = new Set(bank.map(q => norm(q.o.slice().sort().join('|'))));
  const key = {};
  rows.forEach((r, i) => {
    const tag = 'row ' + (i + 1);
    if (!Array.isArray(r) || r.length !== 8) { errors.push(tag + ': must have 8 fields [q,o1,o2,o3,o4,a,t,e]'); return; }
    const [q, o1, o2, o3, o4, a, t, e] = r;
    const opts = [o1, o2, o3, o4];
    if (typeof q !== 'string' || q.trim().length < 20) errors.push(tag + ': question text too short');
    if (!/^[A-D]$/.test(String.fromCharCode(65 + a)) || !Number.isInteger(a) || a < 0 || a > 3) errors.push(tag + ': answer index must be 0-3 (got ' + a + ')');
    opts.forEach((o, k) => { if (typeof o !== 'string' || !o.trim()) errors.push(tag + ': option ' + 'ABCD'[k] + ' empty'); });
    if (new Set(opts.map(o => norm(o))).size !== 4) errors.push(tag + ': options must be four different answers');
    if (typeof e !== 'string' || e.trim().length < 30) errors.push(tag + ': explanation too short');
    if (!(t in (BP[cluster] || {}))) errors.push(tag + ': topic "' + t + '" is not a blueprint topic for ' + cluster);
    if (!(t in plan.plan)) errors.push(tag + ': topic "' + t + '" is not in the planned topic list for this batch (' + Object.keys(plan.plan).join(', ') + ')');
    key[t] = (key[t] || 0) + 1;
    const sh = shingles(q);
    for (const s of seenQ) { const j = jac(sh, s.sh); if (j >= 0.5) { errors.push(tag + ': near-duplicate of existing/batch question (overlap ' + j.toFixed(2) + '): ' + s.q); break; } }
    for (const s of seenQ) { if (norm(s.q) === norm(q)) { errors.push(tag + ': exact duplicate question'); break; } }
    seenQ.push({ q, sh });
    const ok = norm(opts.slice().sort().join('|'));
    if (seenO.has(ok)) errors.push(tag + ': same set of options as another question in the bank');
    seenO.add(ok);
  });
  for (const [t, n] of Object.entries(plan.plan)) if ((key[t] || 0) !== n) errors.push('topic count: ' + t + ' has ' + (key[t] || 0) + ', expected ' + n);
  if (rows.length !== plan.plannedTotal) errors.push('row count ' + rows.length + ' != ' + plan.plannedTotal + ' (need ' + plan.need + ' to reach 120)');
  const dist = [0, 0, 0, 0]; rows.forEach(r => { if (Array.isArray(r) && r[5] >= 0 && r[5] <= 3) dist[r[5]]++; });
  if (rows.length >= 10 && Math.max(...dist) > rows.length * 0.38) errors.push('answer letter spread too uneven: ' + dist.join('/') + ' for A/B/C/D');
  let longest = 0, shorter = 0; rows.forEach(r => { if (Array.isArray(r) && r.length === 8) { const L = [r[1], r[2], r[3], r[4]].map(x => String(x).length); const max = Math.max(...L); if (L[r[5]] === max && max > 1.6 * (L.slice().sort((x, y) => x - y)[1] || 1)) longest++; else shorter++; } });
  if (rows.length >= 10 && longest > rows.length * 0.45) errors.push('correct answer is the longest option too often (' + longest + '/' + rows.length + ')');
  return { cluster, rows: rows.length, topicCounts: key, answerDist: dist, errors, plan };
}

if (process.argv[2] === 'plan' || !process.argv[2]) {
  const T = targets();
  for (const [c, p] of Object.entries(T)) console.log(c, 'current', p.current, 'need', p.need, 'new', JSON.stringify(p.plan), 'total after', p.totalAfter);
} else if (process.argv[2] === 'validate') {
  const r = await validate(process.argv[3], process.argv[4]);
  console.log(JSON.stringify({ cluster: r.cluster, rows: r.rows, answerDist: r.answerDist, topicCounts: r.topicCounts }, null, 1));
  if (r.errors.length) { console.log('ERRORS (' + r.errors.length + '):'); r.errors.slice(0, 40).forEach(e => console.log(' - ' + e)); process.exit(1); }
  console.log('VALID: ' + r.rows + ' questions, all topic counts match, no duplicates or near-duplicates.');
}
