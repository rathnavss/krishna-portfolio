// Whole-bank content checks after the round-4 growth: counts, weighting, uniqueness, schema.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'public/data');
const ctx = { window: {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['events', 'exams-a', 'exams-b', 'roleplays', 'projects']) vm.runInContext(fs.readFileSync(path.join(DATA, f + '.js'), 'utf8'), ctx);
const E = ctx.BP_EXAMS, BP = ctx.BP_BLUEPRINT, R = ctx.BP_ROLEPLAYS, P = ctx.BP_PROJECTS;
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const sh = (s, n = 4) => { const w = norm(s).split(' '), set = new Set(); for (let i = 0; i + n <= w.length; i++) set.add(w.slice(i, i + n).join(' ')); if (!set.size) set.add(norm(s)); return set; };
const jac = (a, b) => { let i = 0; a.forEach(x => { if (b.has(x)) i++; }); return i / (a.size + b.size - i || 1); };
const ORIG = { core: 75, marketing: 75, finance: 75, hospitality: 76, entrepreneurship: 71, bma: 73, pfl: 89 };
const errs = []; let total = 0;
for (const c of Object.keys(E)) {
  const bank = E[c]; total += bank.length;
  const byT = {}; bank.forEach(q => byT[q.t] = (byT[q.t] || 0) + 1);
  if (bank.length < 120) errs.push(c + ': only ' + bank.length + ' questions (< 120)');
  bank.forEach((q, i) => {
    const tag = c + ' #' + (i + 1), isNew = i >= ORIG[c];
    if (isNew && !(q.t in (BP[c] || {}))) errs.push(tag + ': topic "' + q.t + '" not in blueprint for ' + c);
    if (!Array.isArray(q.o) || q.o.length !== 4 || new Set(q.o.map(norm)).size !== 4) errs.push(tag + ': options not 4 distinct');
    if (!Number.isInteger(q.a) || q.a < 0 || q.a > 3) errs.push(tag + ': bad answer index');
    if (isNew && (!q.e || q.e.length < 25)) errs.push(tag + ': explanation too short');
    if (isNew && (!q.q || q.q.length < 15)) errs.push(tag + ': stem too short');
    const w = byT[q.t] || 0, exp = 120 * (BP[c][q.t] || 0) / Object.values(BP[c]).reduce((a, b) => a + b, 0);
    if (w > 0 && BP[c][q.t] && w > exp * 2.2 + 3) errs.push(c + ': topic ' + q.t + ' over-weighted? ' + w + ' questions vs target ~' + exp.toFixed(0));
  });
  const seen = [];
  for (let i = 0; i < bank.length; i++) {
    for (let j = i + 1; j < bank.length; j++) {
      if (norm(bank[i].q) === norm(bank[j].q)) errs.push(c + ': exact duplicate stems #' + (i + 1) + ' / #' + (j + 1));
      const a = sh(bank[i].q), b = sh(bank[j].q);
      const jv = jac(a, b);
      if (jv >= 0.62) errs.push(c + ': near-duplicate pair #' + (i + 1) + ' / #' + (j + 1) + ' (' + jv.toFixed(2) + '): ' + bank[i].q.slice(0, 60) + ' || ' + bank[j].q.slice(0, 60));
    }
  }
  const dist = [0, 0, 0, 0]; bank.forEach(q => dist[q.a]++);
  const maxd = Math.max(...dist) / bank.length;
  const per = Object.entries(byT).sort((a, b) => b[1] - a[1]).map(([t, n]) => t + ' ' + n).join(', ');
  console.log(c.padEnd(15), bank.length, 'A/B/C/D', dist.join('/'), '|', per);
}
console.log('TOTAL exam questions:', total);
// roleplays
const rIds = new Set(); if (R.length !== 40) errs.push('roleplays: expected 40, got ' + R.length);
const rc = {}; R.forEach((r, i) => {
  if (rIds.has(r.id)) errs.push('duplicate roleplay id ' + r.id); rIds.add(r.id);
  rc[r.cluster] = (rc[r.cluster] || 0) + 1;
  ['title', 'persona', 'scenario', 'tip', 'event', 'type'].forEach(k => { if (!r[k] || typeof r[k] !== 'string') errs.push(r.id + ': missing ' + k); });
  if (!Array.isArray(r.questions) || r.questions.length !== 3) errs.push(r.id + ': needs 3 questions');
  if (!Array.isArray(r.models) || r.models.length !== 3 || r.models.some(m => typeof m !== 'string' || m.trim().length < 40)) errs.push(r.id + ': needs 3 model answers (40+ chars)');
  if (!Array.isArray(r.indicators) || r.indicators.length < 3) errs.push(r.id + ': indicators too few');
  if (r.judgeNote !== undefined && !/^What a strong answer covers:/.test(r.judgeNote)) errs.push(r.id + ': judgeNote wording');
  if (i >= 22 && !/^What a strong answer covers:/.test(r.judgeNote || '')) errs.push(r.id + ': new roleplay needs judgeNote');
  if (r.scenario.length < 200) errs.push(r.id + ': scenario short');
});
for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) if (norm(R[i].title) === norm(R[j].title)) errs.push('duplicate roleplay title: ' + R[i].title);
console.log('roleplays', R.length, JSON.stringify(rc), '| with models:', R.filter(r => r.models).length, '| with judgeNote:', R.filter(r => r.judgeNote).length);
// projects
if (P.length !== 22) errs.push('projects: expected 22, got ' + P.length);
const pT = new Set(); P.forEach(p => { if (pT.has(norm(p.title))) errs.push('duplicate project title ' + p.title); pT.add(norm(p.title)); ['title', 'cluster', 'type', 'overview'].forEach(k => { if (!p[k]) errs.push('project missing ' + k + ': ' + p.title); }); if (!Array.isArray(p.sections) || p.sections.length < 6) errs.push('project sections: ' + p.title); if (!Array.isArray(p.checks) || p.checks.length < 3) errs.push('project checks: ' + p.title); });
console.log('projects', P.length, '| clusters:', JSON.stringify(P.reduce((m, p) => (m[p.cluster] = (m[p.cluster] || 0) + 1, m), {})));
if (errs.length) { console.log('\nERRORS (' + errs.length + '):'); errs.slice(0, 60).forEach(e => console.log(' - ' + e)); process.exit(1); }
console.log('\nALL CONTENT CHECKS PASS');
