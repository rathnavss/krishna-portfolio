import fs from 'fs';
let a = fs.readFileSync('public/app.js', 'utf8');
const rep = (x, y, all) => { if (!a.includes(x)) throw new Error('MISSING: ' + x.slice(0, 80)); a = all ? a.split(x).join(y) : a.replace(x, y); };
// --- state ---
rep("pins: [], rpJudge: [], goal: 10, plan:", "pins: [], rpJudge: [], judgeSeen: [], goal: 10, plan:", true);
rep("      if (!Array.isArray(s.drills)) s.drills = [];\n      if (Array.isArray(s.exams))", "      if (!Array.isArray(s.drills)) s.drills = [];\n      if (!Array.isArray(s.judgeSeen)) s.judgeSeen = [];\n      if (Array.isArray(s.exams))");
rep("    if (!Array.isArray(ns.rpJudge)) ns.rpJudge = [];", "    if (!Array.isArray(ns.rpJudge)) ns.rpJudge = [];\n    if (!Array.isArray(ns.judgeSeen)) ns.judgeSeen = [];");
rep("totalDays: 0, pins: state.pins || [], rpJudge: [], drills: [], goal:", "totalDays: 0, pins: state.pins || [], rpJudge: [], judgeSeen: [], drills: [], goal:");
// --- judgeAnalyze signature ---
rep("  function judgeAnalyze(r, q, a, baseIdx) {\n    const text = String(a || '').trim(), words = jWords(text), wc = words.length;\n    const model = baseIdx >= 0 && r.models && r.models[baseIdx] ? r.models[baseIdx] : '';",
  "  function judgeAnalyze(r, q, a, modelText) {\n    const text = String(a || '').trim(), words = jWords(text), wc = words.length;\n    const model = modelText || '';");
// --- judgeNewSess + draw ---
const oldNew = a.slice(a.indexOf("  function judgeNewSess(r) {"), a.indexOf("  function judgeModelFor(r, baseIdx, gap) {"));
if (!oldNew) throw new Error('judgeNewSess not found');
const newSess = `  const JQ_POOL = (window.BP_JUDGE_POOL || []);
  function jqSeenSet() { return new Set(state.judgeSeen || []); }
  function jqMarkSeen(ids) {
    if (!ids || !ids.length) return;
    const cur = (state.judgeSeen || []).filter(x => ids.indexOf(x) < 0);
    state.judgeSeen = cur.concat(ids).slice(-600);
  }
  /* Draw 3 to 5 bank questions for this scenario. Always mixes types (opening first,
     closing last), never repeats inside a session, and favours questions not seen yet. */
  function judgeDraw(r) {
    const seen = jqSeenSet(), seenList = state.judgeSeen || [];
    const all = JQ_POOL.filter(x => x.c === r.cluster);
    const n = 3 + Math.floor(Math.random() * 3);
    const picked = [], used = new Set();
    const score = x => (seen.has(x.id) ? 0 : 100) - (seen.has(x.id) ? seenList.indexOf(x.id) / 700 : 0) + (x.rp === r.id ? 12 : 0) + Math.random() * 8;
    const pick = kind => {
      let cands = all.filter(x => x.k === kind && !used.has(x.id));
      if (!cands.length) cands = all.filter(x => !used.has(x.id));
      if (!cands.length) return null;
      cands.sort((x, y) => score(y) - score(x));
      return cands[Math.floor(Math.random() * Math.min(4, cands.length))];
    };
    const add = x => { if (x && !used.has(x.id)) { used.add(x.id); picked.push(x); } };
    add(pick('opening'));
    const mid = ['probe', 'numbers', 'curveball', 'ethics'];
    for (let i = mid.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = mid[i]; mid[i] = mid[j]; mid[j] = t; }
    for (let i = 0; i < n - 2; i++) add(pick(mid[i % mid.length]));
    add(pick('closing'));
    return picked.slice(0, n);
  }
  function judgeNewSess(r) {
    const pool = judgeDraw(r);
    const qs = pool.map(x => x.q);
    const first = pool[0] || { a: (r.models && r.models[0]) || r.tip || '', k: 'opening', t: '', id: '' };
    const open = 'Hi, I am your practice judge for this scenario. I will play this role: ' + r.persona + '. Ready? ' + (qs[0] || '');
    return {
      rpId: r.id, qs: qs, pool: pool, baseIdx: 0, followUps: 0, currentQ: qs[0] || '', isFollow: false, curGap: '', model: first.a,
      curMeta: { ex: first.a, kind: first.k || 'opening', topic: first.t || '', qid: first.id || '', base: true },
      lines: [{ who: 'judge', text: open, expr: 'neutral' }],
      qa: [], analyses: [], reveal: null, result: null, busy: false
    };
  }
`;
a = a.replace(oldNew, newSess);
// --- judgeSend ---
const s0 = a.indexOf("  function judgeSend(r, raw) {"), s1 = a.indexOf("  function judgeVerdict(r, s, result) {");
if (s0 < 0 || s1 < 0) throw new Error('judgeSend markers');
const newSend = `  function judgeSend(r, raw) {
    const s = judgeSess, a = String(raw || '').trim();
    const prevGap = s.isFollow ? s.curGap : '';
    const meta = s.curMeta || {};
    const exNow = meta.ex || '';
    const an = judgeAnalyze(r, s.currentQ, a, exNow);
    if (prevGap) an.addressed = prevGap === 'short' ? an.wc > 8 : (J_GAP[prevGap] ? J_GAP[prevGap].test(a) : false);
    if (!s.isFollow && meta.qid) { jqMarkSeen([meta.qid]); save(); }
    s.qa.push({ q: s.currentQ, a: a, ex: exNow, kind: meta.kind || 'followup', topic: meta.topic || '', qid: meta.qid || '' });
    s.analyses.push(an);
    s.reveal = { q: s.currentQ, a: a, ex: exNow, kind: meta.kind || 'followup', topic: meta.topic || '' };
    s.lines.push({ who: 'student', text: a || '(no answer)' });
    let gap = judgePickGap(s.currentQ, an);
    if (an.addressed) gap = '';
    const lastBase = s.baseIdx >= s.qs.length - 1;
    const remainingBase = Math.max(0, (s.pool || []).length - 1 - s.baseIdx);
    const canFollow = s.followUps < 2 && s.qa.length < 5 && (s.qa.length + remainingBase < 5);
    let nextQ = '', done = false;
    if (s.qa.length >= 5) done = true;
    else if (!lastBase) {
      if (gap && canFollow && s.qa.length < 4) { s.followUps++; nextQ = judgeFollowUp(an, gap, s.qa.length); s.isFollow = true; s.curGap = gap; }
      else { s.baseIdx++; s.isFollow = false; s.curGap = ''; gap = ''; nextQ = s.qs[s.baseIdx]; }
    } else {
      if (s.qa.length < 4 && canFollow && gap) { s.followUps++; nextQ = judgeFollowUp(an, gap, s.qa.length); s.isFollow = true; s.curGap = gap; }
      else if (s.qa.length < 5 && canFollow && an.wc > 0 && an.wc <= 8) { s.followUps++; nextQ = judgeFollowUp(an, 'short', s.qa.length); s.isFollow = true; s.curGap = 'short'; }
      else done = true;
    }
    const reply = judgeComment(an, gap, nextQ, done, !!an.addressed);
    const expr = done ? (an.wc >= 15 && an.hasNumber ? 'pleased' : 'neutral') : (gap ? 'thinking' : 'pleased');
    s.lines.push({ who: 'judge', text: reply, expr: expr });
    if (done) { s.currentQ = ''; s.done = true; s.curMeta = {}; }
    else if (s.isFollow) {
      s.currentQ = nextQ;
      const fex = judgeModelFor(r, -1, s.curGap) || exNow;
      s.curMeta = { ex: fex, kind: 'followup', topic: meta.topic || '', qid: '', base: false };
      s.model = fex;
    } else {
      s.currentQ = nextQ;
      const it = (s.pool || [])[s.baseIdx] || {};
      const bex = it.a || judgeModelFor(r, s.baseIdx, '');
      s.curMeta = { ex: bex, kind: it.k || 'probe', topic: it.t || '', qid: it.id || '', base: true };
      s.model = bex;
    }
  }
`;
a = a.slice(0, s0) + newSend + a.slice(s1);
// --- viewJudge ---
const v0 = a.indexOf("  function viewJudge(id) {"), v1 = a.indexOf("  async function finishJudge(r) {");
if (v0 < 0 || v1 < 0) throw new Error('viewJudge markers');
const newView = `  function judgeCompareHtml(mine, ex) {
    const ideas = []; jWords(ex || '').forEach(w => { if (w.length > 3 && !J_STOP.has(w) && !/^\\d+$/.test(w) && ideas.indexOf(w) < 0) ideas.push(w); });
    const mw = jWords(mine || ''), mset = new Set(mw);
    if (!mw.length) return 'You sent an empty answer. Read the example answer above, then answer the next question in two or three full sentences.';
    const hit = ideas.filter(w => mset.has(w)), miss = ideas.filter(w => !mset.has(w));
    return 'Your answer has ' + mw.length + ' words and uses <b>' + hit.length + ' of ' + ideas.length + '</b> key ideas from the example.' + (hit.length ? ' You included: ' + esc(hit.slice(0, 8).join(', ')) + '.' : '') + (miss.length ? ' The example also mentions: ' + esc(miss.slice(0, 8).join(', ')) + '.' : '');
  }
  function viewJudge(id) {
    paintNav('roleplay');
    const r = RP.find(x => x.id === id);
    if (!r) { app.innerHTML = '<div class="panel"><h2>Scenario not found</h2><a class="btn" href="#/roleplay">All scenarios</a></div>'; return; }
    if (speechRec) { try { speechRec.stop(); } catch (e) {} speechRec = null; }
    if (!judgeSess || judgeSess.rpId !== r.id) judgeSess = judgeNewSess(r);
    const sess = judgeSess;
    if (sess.result) return renderJudgeResult(r, sess);
    if (sess.busy) {
      app.innerHTML = '<a class="small" href="#/roleplay/' + r.id + '">← Back to scenario</a><section class="panel" style="margin-top:10px;text-align:center"><div class="spinner" style="margin:18px auto"></div><h2>Scoring your answers…</h2><p class="small muted">The practice judge is reading your answers against the DECA role-play evaluation form.</p></section>';
      return;
    }
    const sup = !!speechCtor();
    const exNo = sess.qa.length + 1;
    const meta = sess.curMeta || {};
    const poolN = JQ_POOL.length.toLocaleString('en-US');
    const cl = CL.find(c => c.key === r.cluster);
    const clName = cl ? cl.short : r.cluster;
    const kindTitle = k => k && k !== 'followup' ? k.charAt(0).toUpperCase() + k.slice(1) : 'Follow-up';
    let revealHtml = '';
    if (sess.reveal) {
      const rv = sess.reveal;
      revealHtml = '<div class="panel reveal-panel" id="revealPanel">' +
        '<div class="row between" style="gap:8px"><div class="eyebrow" style="margin:0">After your answer · Exchange ' + sess.qa.length + '</div><span class="chip gray">' + esc(kindTitle(rv.kind)) + '</span></div>' +
        '<p class="tiny muted" style="margin:4px 0 0">You answered: “' + esc(rv.q) + '”</p>' +
        '<div class="model-box" id="modelBox"><div class="row between" style="gap:8px"><span class="chip gold">Example answer</span><span class="tiny muted">One good answer. Not the only right one.</span></div><p class="small" id="modelTxt" style="margin:8px 0 0">' + esc(rv.ex) + '</p></div>' +
        '<div class="tiny muted" style="margin-top:10px;font-weight:700;text-transform:uppercase;letter-spacing:.06em">How your answer compares</div><div class="small" id="compareOut" style="margin-top:3px">' + judgeCompareHtml(rv.a, rv.ex) + '</div></div>';
    }
    let askHtml;
    if (sess.done) {
      askHtml = '<div class="panel" style="margin-top:12px" id="jDone"><div class="tiny muted" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700">Practice judge</div><h2 style="margin:8px 0 6px;font-size:1.15rem">That is all my questions.</h2><p class="small muted" style="margin:0 0 10px">Look over the judge reply, the example answer and the comparison above. Then see your verdict.</p><button class="btn" id="jScore">See my score →</button></div>';
    } else {
      askHtml = '<div class="panel" style="margin-top:12px" id="jAsk">' +
        '<div class="row between" style="gap:8px"><div class="tiny muted" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700">Practice judge asks</div><span class="chip gray">' + esc(kindTitle(meta.kind)) + (meta.topic ? ' · ' + esc(meta.topic) : '') + '</span></div>' +
        '<h2 style="margin:8px 0 10px;font-size:1.2rem">“' + esc(sess.currentQ) + '”</h2>' +
        '<p class="tiny muted" style="margin-bottom:6px">Answer like you are talking to the judge. Two or three full sentences work well. The example answer unlocks after you send your answer.</p>' +
        '<textarea id="jAns" placeholder="Type your answer here…" style="min-height:120px"></textarea>' +
        '<div class="row" style="margin-top:8px">' + (sup ? '<button class="btn sm ghost" id="jMic" type="button">Speak answer</button>' : '') + '<span class="tiny muted" id="jMicNote">' + (sup ? 'Speech uses your browser or phone microphone.' : 'Typed answers only on this browser.') + '</span></div>' +
        '<div class="row between" style="margin-top:12px;align-items:center;gap:10px"><span class="tiny muted">Exchange ' + exNo + ' of 3 to 5</span><button class="btn" id="jNext">' + (sess.qa.length >= 4 ? 'Get my score →' : 'Send answer →') + '</button></div></div>';
    }
    app.innerHTML = '<a class="small" href="#/roleplay/' + r.id + '">← Back to scenario</a>' +
      '<div class="row between" style="margin-top:10px"><div class="eyebrow">Practice judge · bot</div><span class="chip gold">Exchange ' + exNo + ' · 3 to 5</span></div>' +
      '<h1 style="margin:4px 0 6px">' + esc(r.title) + '</h1>' +
      '<p class="tiny muted" style="margin:0 0 4px">Practice judge for ' + GUIDE + '. It is a bot, not a real person. This is study feedback, not an official DECA score.</p>' +
      '<p class="tiny muted" id="jPoolNote" style="margin:0 0 10px">' + poolN + ' practice judge questions · drawing ' + esc(clName) + ' questions you have not seen yet, mixed by type.</p>' +
      '<div class="jchat" id="jChat">' + sess.lines.map(judgeLineHtml).join('') + '</div>' +
      revealHtml + askHtml +
      '<section class="panel"><div class="row between"><h2 style="margin:0">How the judge scores you</h2><span class="chip gray">DECA 2026-27 form</span></div><p class="small muted" style="margin:8px 0 0">Performance indicators (50 points), Solution: unique, practical, effective (24), Career Competencies: critical thinking, communication, decision making (18), and Overall impression (8).</p></section>';
    const ta = $('#jAns');
    if (ta) setTimeout(() => { try { ta.focus(); } catch (e) {} }, 60);
    const nextBtn = $('#jNext');
    if (nextBtn) nextBtn.addEventListener('click', () => {
      const send = ta ? ta.value : '';
      judgeSend(r, send);
      viewJudge(r.id);
      setTimeout(() => { const rv = $('#revealPanel'); if (rv) { try { rv.scrollIntoView({ block: 'center' }); } catch (e) {} } else { const lines = $$('#jChat .jline'); const last = lines[lines.length - 1]; if (last) { try { last.scrollIntoView({ block: 'center' }); } catch (e) {} } } }, 40);
    });
    const scoreBtn = $('#jScore');
    if (scoreBtn) scoreBtn.addEventListener('click', async () => { scoreBtn.disabled = true; await finishJudge(r); });
    const mic = $('#jMic');
    if (mic) mic.addEventListener('click', () => {
      if (!ta) return;
      const Ctor = speechCtor(); if (!Ctor) return;
      if (speechRec) { try { speechRec.stop(); } catch (e) {} return; }
      try {
        const rec = new Ctor(); speechRec = rec; rec.lang = 'en-US'; rec.interimResults = false; rec.continuous = false;
        mic.textContent = 'Listening… tap to stop';
        rec.onresult = ev => { try { const txt = Array.from(ev.results).map(x => x[0].transcript).join(' ').trim(); if (txt) ta.value = (ta.value ? ta.value.replace(/\\s*$/, ' ') : '') + txt; } catch (e) {} };
        rec.onerror = () => { toast('Speech input did not work. Please type your answer.'); };
        rec.onend = () => { speechRec = null; const m = $('#jMic'); if (m) m.textContent = 'Speak answer'; };
        rec.start();
      } catch (e) { speechRec = null; toast('Speech input is not available. Please type your answer.'); }
    });
  }
`;
a = a.slice(0, v0) + newView + a.slice(v1);
// --- result caption ---
rep("using this scenario\\'s questions and example answers.", "using this scenario\\'s judge questions, the question bank and example answers.");
fs.writeFileSync('public/app.js', a);
console.log('app patched', a.length);
