import fs from 'fs';
const root = process.cwd();
let app = fs.readFileSync(root + '/public/app.js', 'utf8');
const rep = (s, a, b, all) => { if (!s.includes(a)) throw new Error('MISSING: ' + a.slice(0, 90)); return all ? s.split(a).join(b) : s.replace(a, b); };

/* ---- 1. splice new conversation judge section ---- */
{
  const startMark = '  function viewJudge(id) {';
  const endMark = '  /* ----- number count-up ----- */';
  const i = app.indexOf(startMark), j = app.indexOf(endMark);
  if (i < 0 || j < 0 || j < i) throw new Error('judge markers missing');
  const block = fs.readFileSync(root + '/tools/judge-v2.js', 'utf8');
  app = app.slice(0, i) + block + app.slice(j);
}

/* ---- 2. reset the judge session when navigating back into the judge route ---- */
app = rep(app, "  let lastViewKey = '';", "  let lastViewKey = '', lastRoot = '';");
app = rep(app, "    lastViewKey = viewKey;\n    window.scrollTo(0, 0);", "    lastViewKey = viewKey;\n    if (root === 'judge' && lastRoot !== 'judge' && judgeSess && judgeSess.result) judgeSess = null;\n    lastRoot = root;\n    window.scrollTo(0, 0);");

/* ---- 3. state: separate drills array ---- */
const BASE_OLD = "const base = { v: 1, cards: {}, exams: [], streak: { count: 0, last: null }, notes: {}, checks: {}, daily: { date: null, cards: 0, exams: 0, roleplays: 0 }, totalDays: 0, pins: [], rpJudge: [], goal: 10, plan: { date: '', minutes: 20 }, planCheck: {} };";
const BASE_NEW = "const base = { v: 1, cards: {}, exams: [], drills: [], streak: { count: 0, last: null }, notes: {}, checks: {}, daily: { date: null, cards: 0, exams: 0, roleplays: 0 }, totalDays: 0, pins: [], rpJudge: [], goal: 10, plan: { date: '', minutes: 20 }, planCheck: {} };";
app = rep(app, BASE_OLD, BASE_NEW, true);
app = rep(app, "      if (!Array.isArray(s.rpJudge)) s.rpJudge = [];\n      s.goal = Math.max(5, Math.min(200, Math.round(Number(s.goal) || 10)));",
  "      if (!Array.isArray(s.rpJudge)) s.rpJudge = [];\n      if (!Array.isArray(s.drills)) s.drills = [];\n      if (Array.isArray(s.exams)) { const dd = s.exams.filter(x => x && x.drill); if (dd.length) { s.drills = s.drills.concat(dd.map(x => { const c = Object.assign({}, x); delete c.drill; return c; })); s.exams = s.exams.filter(x => !(x && x.drill)); } }\n      s.goal = Math.max(5, Math.min(200, Math.round(Number(s.goal) || 10)));");
app = rep(app, "totalDays: 0, pins: state.pins || [], rpJudge: [], goal: state.goal || 10,", "totalDays: 0, pins: state.pins || [], rpJudge: [], drills: [], goal: state.goal || 10,");
app = rep(app, "if (!s.cards && !s.exams && !s.notes && !s.daily && !s.streak && !s.pins && !s.pinned) return null;", "if (!s.cards && !s.exams && !s.drills && !s.notes && !s.daily && !s.streak && !s.pins && !s.pinned) return null;");
app = rep(app, "    if (!Array.isArray(ns.exams)) ns.exams = [];\n    if (!ns.notes || typeof ns.notes !== 'object') ns.notes = {};",
  "    if (!Array.isArray(ns.exams)) ns.exams = [];\n    if (!Array.isArray(ns.drills)) ns.drills = [];\n    { const dd = ns.exams.filter(x => x && x.drill); if (dd.length) { ns.drills = ns.drills.concat(dd.map(x => { const c = Object.assign({}, x); delete c.drill; return c; })); ns.exams = ns.exams.filter(x => !(x && x.drill)); } }\n    if (!ns.notes || typeof ns.notes !== 'object') ns.notes = {};");

/* ---- 4. submitExam: save drills separately, only full mocks count for the daily task ---- */
app = rep(app,
  "    examResult = { cluster: ex.cluster, qs: ex.qs, answers: ex.answers, correct: correct, total: ex.qs.length, pct: pct, secs: used, topics: topics, auto: auto, date: Date.now(), drill: !!ex.drill, drillTopics: ex.drillTopics || null };\n    state.exams.unshift({ cluster: ex.cluster, score: correct, total: ex.qs.length, pct: pct, secs: used, date: Date.now(), topics: topics, drill: !!ex.drill });\n    state.exams = state.exams.slice(0, 60);\n    logActivity('exams', 1);\n    save();",
  "    examResult = { cluster: ex.cluster, qs: ex.qs, answers: ex.answers, correct: correct, total: ex.qs.length, pct: pct, secs: used, topics: topics, auto: auto, date: Date.now(), drill: !!ex.drill, drillTopics: ex.drillTopics || null };\n    if (ex.drill) {\n      state.drills = state.drills || [];\n      state.drills.unshift({ cluster: ex.cluster, score: correct, total: ex.qs.length, pct: pct, secs: used, date: Date.now(), topics: topics });\n      state.drills = state.drills.slice(0, 60);\n    } else {\n      state.exams.unshift({ cluster: ex.cluster, score: correct, total: ex.qs.length, pct: pct, secs: used, date: Date.now(), topics: topics });\n      state.exams = state.exams.slice(0, 60);\n      logActivity('exams', 1);\n    }\n    save();");

fs.writeFileSync(root + '/public/app.js', app);
console.log('app.js patched', app.length);
