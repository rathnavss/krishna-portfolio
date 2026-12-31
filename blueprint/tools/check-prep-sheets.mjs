// Round 7 content check: all 60 events have a complete prep sheet built from app content.
import fs from 'fs'; import vm from 'vm';
const ctx = vm.createContext({ console }); ctx.window = ctx; const window = ctx;
for (const f of ['events.js', 'cards-core.js', 'cards-marketing.js', 'cards-finance.js', 'cards-hospitality.js', 'cards-entrepreneurship.js', 'cards-bma.js', 'cards-pfl.js', 'exams-a.js', 'exams-b.js', 'roleplays.js', 'projects.js', 'prep-sheets.js']) {
  vm.runInContext(fs.readFileSync(new URL('../public/data/' + f, import.meta.url).pathname, 'utf8'), ctx, { filename: f });
}
const E = window.BP_EVENTS, P = window.BP_PREP_SHEETS, errs = [];
const codes = E.map(e => e.code);
if (Object.keys(P).length !== 60) errs.push('sheet count ' + Object.keys(P).length);
for (const e of E) {
  const s = P[e.code];
  if (!s) { errs.push(e.code + ': missing'); continue; }
  if (s.name !== e.name) errs.push(e.code + ': name mismatch');
  if (!s.clusters.length || !s.clusters.some(c => c.key === e.cluster)) errs.push(e.code + ': clusters');
  if (!s.indicators || s.indicators.length < 3) errs.push(e.code + ': indicators');
  if (!s.concepts || s.concepts.length < 3) errs.push(e.code + ': concepts');
  if (!s.questions || s.questions.length < 3) errs.push(e.code + ': questions');
  if (s.questions.some(q => !q.q || !q.a)) errs.push(e.code + ': empty question/answer');
  if (!s.format || !s.format.rounds || !s.format.timing || !s.format.judge) errs.push(e.code + ': format');
  if (!s.examLabel) errs.push(e.code + ': exam label');
  if (s.kind !== e.kind) errs.push(e.code + ': kind');
}
for (const k of Object.keys(P)) if (!codes.includes(k)) errs.push('extra sheet ' + k);
console.log(errs.length ? 'PREP SHEET CHECKS FAIL\n' + errs.join('\n') : 'PREP SHEET CHECKS PASS (' + Object.keys(P).length + ' sheets, sources ' + JSON.stringify(Object.values(P).reduce((a, s) => { a[s.indicatorSource] = (a[s.indicatorSource] || 0) + 1; return a; }, {})) + ')');
process.exit(errs.length ? 1 : 0);
