// Machine checks for public/data/judge-pool.js: size, tags, uniqueness, coverage, scenario ties.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'public/data');
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['events', 'exams-a', 'exams-b', 'roleplays', 'judge-pool']) vm.runInContext(fs.readFileSync(path.join(DATA, f + '.js'), 'utf8'), ctx);
const BP = ctx.BP_BLUEPRINT, RP = ctx.BP_ROLEPLAYS, P = ctx.BP_JUDGE_POOL;
const KEYS = ['core', 'marketing', 'finance', 'hospitality', 'entrepreneurship', 'bma', 'pfl'];
const KINDS = ['opening', 'probe', 'curveball', 'numbers', 'ethics', 'closing'];
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const sh = s => { const w = norm(s).split(' '), set = new Set(); for (let i = 0; i + 4 <= w.length; i++) set.add(w.slice(i, i + 4).join(' ')); if (!set.size) set.add(norm(s)); return set; };
const jac = (a, b) => { let i = 0; a.forEach(x => { if (b.has(x)) i++; }); return i / (a.size + b.size - i || 1); };
const errs = [];
if (!Array.isArray(P)) { console.log('FAIL: window.BP_JUDGE_POOL is not an array'); process.exit(1); }
if (P.length < 1000) errs.push('pool too small: ' + P.length + ' (< 1000)');
const ids = new Set(), norms = new Map(), rpById = new Map(RP.map(r => [r.id, r]));
const perC = {}, perK = {}, perT = {}, tied = {};
P.forEach((x, i) => {
  const tag = (x && x.id) || ('#' + (i + 1));
  if (!x || typeof x !== 'object') { errs.push(tag + ': not an object'); return; }
  if (!/^jq\d{4}$/.test(x.id || '')) errs.push(tag + ': bad id');
  if (ids.has(x.id)) errs.push(tag + ': duplicate id'); ids.add(x.id);
  if (!KEYS.includes(x.c)) errs.push(tag + ': bad cluster ' + x.c);
  if (!KINDS.includes(x.k)) errs.push(tag + ': bad kind ' + x.k);
  if (!BP[x.c] || !(x.t in BP[x.c])) errs.push(tag + ': topic "' + x.t + '" not in blueprint for ' + x.c);
  perC[x.c] = (perC[x.c] || 0) + 1;
  perK[x.c + '/' + x.k] = (perK[x.c + '/' + x.k] || 0) + 1;
  perT[x.c + '/' + x.t] = (perT[x.c + '/' + x.t] || 0) + 1;
  if (typeof x.q !== 'string') errs.push(tag + ': question missing');
  else {
    const q = x.q;
    if (q.length < 20 || q.length > 230) errs.push(tag + ': question length ' + q.length);
    if (!/^[A-Z0-9$]/.test(q)) errs.push(tag + ': question does not start with a capital: ' + q.slice(0, 30));
    if (!q.endsWith('?')) errs.push(tag + ': question does not end with ?: ' + q.slice(-30));
    if (q.indexOf('  ') >= 0) errs.push(tag + ': double space');
    if (/[{}]/.test(q)) errs.push(tag + ': unfilled slot in question');
    if (/undefined|null|\[object/.test(q)) errs.push(tag + ': broken slot text');
    const nq = norm(q);
    if (norms.has(nq)) errs.push(tag + ': duplicate question text of ' + norms.get(nq));
    norms.set(nq, x.id);
  }
  if (typeof x.a !== 'string' || x.a.length < 50) errs.push(tag + ': example answer missing or short');
  else {
    if (/[{}]/.test(x.a)) errs.push(tag + ': unfilled slot in example answer');
    if (/undefined|null|\[object/.test(x.a)) errs.push(tag + ': broken slot text in example');
    if (!/[.!?]$/.test(x.a.trim())) errs.push(tag + ': example answer has no ending punctuation');
  }
  if (x.rp !== undefined) {
    const r = rpById.get(x.rp);
    if (!r) errs.push(tag + ': rp "' + x.rp + '" does not exist');
    else { if (r.cluster !== x.c) errs.push(tag + ': rp cluster mismatch ' + x.rp + ' ' + r.cluster + ' vs ' + x.c); tied[x.rp] = (tied[x.rp] || 0) + 1; }
  }
});
// per-cluster and per-kind minimums
for (const c of KEYS) {
  const n = perC[c] || 0;
  if (n < 120) errs.push(c + ': only ' + n + ' questions (< 120, too few for many sessions)');
  for (const k of KINDS) { const m = perK[c + '/' + k] || 0; if (m < 12) errs.push(c + '/' + k + ': only ' + m + ' questions (< 12)'); }
  for (const t of Object.keys(BP[c] || {})) { const m = perT[c + '/' + t] || 0; if (m < 3) errs.push(c + '/' + t + ': only ' + m + ' questions (< 3)'); }
}
// scenario ties
const noTie = RP.filter(r => !(tied[r.id] >= 3));
if (noTie.length) errs.push('roleplays with fewer than 3 tied questions: ' + noTie.map(r => r.id).join(', '));
// near-duplicate pairs (4-word shingles, Jaccard)
const sets = P.map(x => sh(x.q || ''));
let maxJ = 0, maxPair = '', pairsOver = 0, minPair = '';
for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
  const jv = jac(sets[i], sets[j]);
  if (jv > maxJ) { maxJ = jv; maxPair = P[i].id + ' / ' + P[j].id; }
  if (jv >= 0.45) { pairsOver++; if (pairsOver <= 8) errs.push('near-duplicate (' + jv.toFixed(2) + ') ' + P[i].id + ' / ' + P[j].id + ': ' + P[i].q.slice(0, 55) + ' || ' + P[j].q.slice(0, 55)); }
}
// example-answer exact duplicates (report only)
const ax = new Map(); let ad = 0;
P.forEach(x => { const n = norm(x.a || ''); if (ax.has(n)) ad++; else ax.set(n, x.id); });
console.log('pool size:', P.length);
console.log('per cluster:', KEYS.map(c => c + ' ' + (perC[c] || 0)).join(' | '));
console.log('per kind (all clusters):', KINDS.map(k => k + ' ' + P.filter(x => x.k === k).length).join(' | '));
for (const c of KEYS) console.log('  ' + c.padEnd(15), KINDS.map(k => k + ' ' + (perK[c + '/' + k] || 0)).join(', '), '| topics covered', Object.keys(BP[c]).filter(t => perT[c + '/' + t]).length + '/' + Object.keys(BP[c]).length);
console.log('scenario-tied questions:', P.filter(x => x.rp).length, 'across', Object.keys(tied).length, 'roleplays');
console.log('max near-duplicate similarity (4-gram Jaccard):', maxJ.toFixed(3), '(' + maxPair + ')', '| pairs >= 0.45:', pairsOver);
console.log('example answers: unique', ax.size, '/', P.length);
if (errs.length) { console.log('\nERRORS (' + errs.length + '):'); errs.slice(0, 60).forEach(e => console.log(' - ' + e)); process.exit(1); }
console.log('\nJUDGE POOL CHECKS PASS');
