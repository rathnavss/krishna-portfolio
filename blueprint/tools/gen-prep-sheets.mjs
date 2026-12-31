// Builds public/data/prep-sheets.js: one printable prep sheet for each of the 60 DECA events,
// using only content already in the app (events, blueprints, cards, exams, roleplays, projects).
import fs from 'fs';
import vm from 'vm';

const ROOT = new URL('..', import.meta.url).pathname;
const DATA = ROOT + 'public/data/';
const ctx = vm.createContext({ console });
ctx.window = ctx;
const window = ctx;
for (const f of ['events.js', 'cards-core.js', 'cards-marketing.js', 'cards-finance.js', 'cards-hospitality.js', 'cards-entrepreneurship.js', 'cards-bma.js', 'cards-pfl.js', 'exams-a.js', 'exams-b.js', 'roleplays.js', 'projects.js']) {
  vm.runInContext(fs.readFileSync(DATA + f, 'utf8'), ctx, { filename: f });
}
const EVENTS = window.BP_EVENTS, BP = window.BP_BLUEPRINT, CARDS = window.BP_CARDS, EXAMS = window.BP_EXAMS, RP = window.BP_ROLEPLAYS, PROJECTS = window.BP_PROJECTS, CL = window.BP_CLUSTERS;
const byKey = {}; CL.forEach(c => byKey[c.key] = c);
const codeRe = code => new RegExp('(^|[^A-Za-z0-9])' + code + '([^A-Za-z0-9]|$)');
const trim = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const cut = s.slice(0, n); const i = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf(', '), cut.lastIndexOf(' ')); return (i > n * 0.6 ? cut.slice(0, i) : cut).replace(/[,;:.\s]+$/, '') + '…'; };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const words = s => new Set(String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 3));

function examName(key) { return byKey[key] ? byKey[key].exam : (key === 'core' ? 'Business Administration Core exam' : key); }
function projectFor(e) {
  if (/^VBC/.test(e.code)) { const i = PROJECTS.findIndex(p => /Virtual Business Challenge/.test(p.title)); if (i >= 0) return { i, p: PROJECTS[i] }; }
  const re = codeRe(e.code);
  const i = PROJECTS.findIndex(p => re.test(p.title));
  return i >= 0 ? { i, p: PROJECTS[i] } : null;
}
function roleplaysFor(e) {
  const re = codeRe(e.code);
  let list = RP.filter(r => re.test(r.event));
  // Two marketing individual-series scenarios cover "Any Marketing Individual Series event" with no codes in the label.
  if (e.cluster === 'marketing' && e.kind === 'Roleplay') {
    const generic = RP.filter(r => r.event === 'Any Marketing Individual Series event');
    list = list.concat(generic.filter(g => !list.includes(g)));
  }
  return list;
}

const sheets = {};
for (const e of EVENTS) {
  const proj = projectFor(e);
  const rps = roleplaysFor(e);
  const clusterKey = CARDS[e.cluster] ? e.cluster : (CARDS[e.exam] ? e.exam : 'marketing');
  const bp = BP[clusterKey] || {};
  const topics = Object.keys(bp).sort((a, b) => bp[b] - bp[a]);
  const bankKey = (e.exam && EXAMS[e.exam]) ? e.exam : (EXAMS[e.cluster] ? e.cluster : 'core');
  const bank = EXAMS[bankKey] || [];

  // clusters: career cluster plus exam cluster when it is a different core exam
  const clusters = [{ key: e.cluster, name: byKey[e.cluster] ? byKey[e.cluster].name : e.cluster }];
  if (e.exam && e.exam !== e.cluster) clusters.push({ key: e.exam, name: byKey[e.exam] ? byKey[e.exam].name : e.exam });

  // performance indicators: linked roleplay indicators, then project judge checks, then blueprint focus
  let indicators = [], indicatorSource = 'blueprint';
  if (rps.length) {
    indicatorSource = 'roleplay';
    const seen = new Set();
    for (let round = 0; indicators.length < 5 && round < 6; round++) {
      for (const r of rps) {
        const v = (r.indicators || [])[round];
        if (v && !seen.has(v)) { seen.add(v); indicators.push(v); }
        if (indicators.length >= 5) break;
      }
    }
  } else if (proj) {
    indicatorSource = 'project';
    indicators = proj.p.checks.slice(0, 5);
  }
  if (!indicators.length) {
    indicators = topics.slice(0, 4).map(t => 'Explain how ' + t + ' applies to this event and give one example.');
  }
  if (indicators.length < 4) {
    for (const t of topics) {
      if (indicators.length >= 4) break;
      const line = 'Explain how ' + t + ' applies to this event and give one example.';
      if (!indicators.includes(line)) indicators.push(line);
    }
  }

  // key concepts: cards from the event's cluster deck, ranked by blueprint weight and event words
  const ew = words(e.name + ' ' + e.blurb + ' ' + e.category + ' ' + (e.kind || ''));
  const deck = CARDS[clusterKey] || [];
  const ranked = deck.map((c, i) => {
    const cw = words(c[0] + ' ' + c[1] + ' ' + c[2]);
    let overlap = 0; ew.forEach(w => { if (cw.has(w)) overlap++; });
    const score = (bp[c[2]] || 0) + overlap * 12;
    return { c, i, score, tie: hash(e.code + ':' + i) % 1000 };
  }).sort((a, b) => b.score - a.score || a.tie - b.tie);
  const concepts = [];
  const usedTopics = {};
  for (const x of ranked) {
    if (concepts.length >= 5) break;
    if (usedTopics[x.c[2]] >= 2) continue;
    usedTopics[x.c[2]] = (usedTopics[x.c[2]] || 0) + 1;
    concepts.push({ term: trim(x.c[0], 95), def: trim(x.c[1], 138), topic: x.c[2] });
  }

  // practice questions: up to 2 judge follow-ups from linked roleplays, exam questions, then concept checks
  const questions = [];
  const addQ = (q, a, tag) => {
    q = trim(q, 150); a = trim(a, 165);
    if (!q || !a || questions.some(x => x.q.toLowerCase() === q.toLowerCase())) return;
    questions.push({ q, a, tag });
  };
  if (rps.length) {
    const r = rps[hash(e.code + 'rp') % rps.length] || rps[0];
    for (let i = 0; i < Math.min(2, r.questions.length); i++) {
      addQ(r.questions[i], (r.models && r.models[i]) ? r.models[i] : 'Use the performance indicators above to answer in two or three sentences.', 'Judge follow-up');
    }
  }
  const targetExam = rps.length ? 2 : (proj ? 2 : 3);
  if (bank.length) {
    let start = hash(e.code + ':exam') % bank.length;
    let added = 0;
    for (let k = 0; k < bank.length && added < targetExam; k++) {
      const item = bank[(start + k) % bank.length];
      if (!item || !item.q || !Array.isArray(item.o)) continue;
      let ok = true;
      try { if (!item.o[item.a]) ok = false; } catch (err) { ok = false; }
      if (!ok) continue;
      addQ(item.q, 'Answer: ' + item.o[item.a] + '. ' + (item.e || ''), 'Exam practice');
      added++;
    }
  }
  for (let i = 0; questions.length < 4 && i < deck.length; i++) {
    const c = deck[(hash(e.code + ':concept') + i) % deck.length];
    addQ(c[0], c[1], 'Concept check');
  }
  for (let i = 0; questions.length < 4 && i < indicators.length; i++) {
    addQ('How would you cover this indicator: ' + indicators[i] + '?', 'Name the tactic, say why it fits the scenario and how you would measure it.', 'Performance indicator');
  }

  const rp = rps[0] || null;
  sheets[e.code] = {
    code: e.code, name: e.name, cluster: e.cluster, clusterName: clusters[0].name,
    clusters, exam: e.exam || null, examLabel: e.exam ? examName(e.exam) : 'No exam',
    kind: e.kind, team: e.team, category: e.category, blurb: e.blurb,
    format: {
      rounds: e.rounds, timing: e.timing, judge: e.judge, materials: e.materials, weight: e.weight,
      roleplay: rp ? { id: rp.id, title: rp.title, type: rp.type, persona: rp.persona } : null,
      project: proj ? { index: proj.i, type: proj.p.type, overview: trim(proj.p.overview, 170), sections: proj.p.sections.slice(0, 10) } : null
    },
    indicators, indicatorSource,
    concepts, questions,
    guide: 'DECA Guide 2026-27'
  };
}

fs.writeFileSync(DATA + 'prep-sheets.js', 'window.BP_PREP_SHEETS = ' + JSON.stringify(sheets, null, 0) + ';\n');
const sizes = Object.values(sheets);
console.log('prep sheets:', sizes.length, 'bytes:', fs.statSync(DATA + 'prep-sheets.js').size);
console.log('sources:', sizes.reduce((a, s) => { a[s.indicatorSource] = (a[s.indicatorSource] || 0) + 1; return a; }, {}));
const bad = sizes.filter(s => !s.indicators.length || s.indicators.length < 3 || s.concepts.length < 3 || s.questions.length < 3);
console.log('thin sheets:', bad.length, bad.map(s => s.code).join(' '));
console.log('sample PBM', JSON.stringify(sheets.PBM).slice(0, 900));
