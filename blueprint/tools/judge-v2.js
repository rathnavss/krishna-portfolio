  /* ----- roleplay judge: practice judge conversation bot + DECA form scoring + AI hook ----- */
  let jvSeq = 0;
  /* Flat vector judge avatar drawn inline (works offline). expr: neutral | pleased | thinking */
  function judgeAvatar(expr, size) {
    const e = expr === 'pleased' ? 'pleased' : expr === 'thinking' ? 'thinking' : 'neutral';
    const s = size || 48, cid = 'jvclip' + (++jvSeq);
    let brows, eyes, mouth, extra = '';
    if (e === 'pleased') {
      brows = '<path d="M27.2 23.4 Q30.6 21.6 34 23.2" stroke="#2b2a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M38 23.2 Q41.4 21.6 44.8 23.4" stroke="#2b2a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
      eyes = '<path d="M28.6 29.8 Q31 27 33.4 29.8" stroke="#1c2430" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M38.6 29.8 Q41 27 43.4 29.8" stroke="#1c2430" stroke-width="1.7" fill="none" stroke-linecap="round"/>';
      mouth = '<path d="M30.6 34.6 Q36 40.4 41.4 34.6 Q36 36.8 30.6 34.6 Z" fill="#8a4b38"/>';
      extra = '<circle cx="26.6" cy="33.2" r="1.7" fill="#f29c86" opacity=".55"/><circle cx="45.4" cy="33.2" r="1.7" fill="#f29c86" opacity=".55"/>';
    } else if (e === 'thinking') {
      brows = '<path d="M27.2 24.4 Q30.6 23.4 34 24.8" stroke="#2b2a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M38 22.6 Q41.4 20.6 44.8 22.8" stroke="#2b2a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
      eyes = '<circle cx="30.3" cy="28.7" r="1.7" fill="#1c2430"/><circle cx="40.3" cy="28.4" r="1.7" fill="#1c2430"/>';
      mouth = '<path d="M32.4 36.2 Q36 35 39.8 36.4" stroke="#8a4b38" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
      extra = '<circle cx="58" cy="13.5" r="2" fill="#bfe0fb"/><circle cx="62.5" cy="9" r="1.3" fill="#bfe0fb"/>';
    } else {
      brows = '<path d="M27.4 24.2 Q30.6 23 33.8 24.2" stroke="#2b2a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M38.2 24.2 Q41.4 23 44.6 24.2" stroke="#2b2a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
      eyes = '<circle cx="30.8" cy="29" r="1.8" fill="#1c2430"/><circle cx="41.2" cy="29" r="1.8" fill="#1c2430"/>';
      mouth = '<path d="M31.4 35.4 Q36 38.4 40.6 35.4" stroke="#8a4b38" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
    }
    return '<svg class="javatar jav-' + e + '" viewBox="0 0 72 72" width="' + s + '" height="' + s + '" role="img" aria-label="Practice judge avatar, ' + e + ' expression">' +
      '<defs><clipPath id="' + cid + '"><rect width="72" height="72" rx="16"/></clipPath></defs>' +
      '<g clip-path="url(#' + cid + ')">' +
      '<rect width="72" height="72" fill="#0a4a8f"/>' +
      '<circle cx="36" cy="31" r="23" fill="#2f8fe0"/>' +
      '<path d="M36 31 m-23 0 a23 23 0 0 1 23 -23" stroke="#57b0f2" stroke-width="1.6" fill="none" opacity=".7"/>' +
      '<path d="M8 72 C8 56 21 48.5 36 48.5 C51 48.5 64 56 64 72 Z" fill="#12345a"/>' +
      '<path d="M28 50 L36 63 L44 50 C41 47.8 31 47.8 28 50 Z" fill="#ffffff"/>' +
      '<path d="M26.8 49.4 L20.5 55 L29.5 62 L32.6 52.4 Z" fill="#1b4a7a"/>' +
      '<path d="M45.2 49.4 L51.5 55 L42.5 62 L39.4 52.4 Z" fill="#1b4a7a"/>' +
      '<path d="M34.4 50.6 L37.6 50.6 L39.2 57 L36 66.5 L32.8 57 Z" fill="#c9a227"/>' +
      '<path d="M34.4 50.6 L37.6 50.6 L37 54.2 L35 54.2 Z" fill="#b08a1c"/>' +
      '<rect x="31.4" y="40.4" width="9.2" height="9.4" rx="3.6" fill="#e8b48c"/>' +
      '<ellipse cx="23.2" cy="30.4" rx="2.6" ry="3.2" fill="#f4c7a0"/><ellipse cx="48.8" cy="30.4" rx="2.6" ry="3.2" fill="#f4c7a0"/>' +
      '<ellipse cx="36" cy="29" rx="13" ry="14.6" fill="#f4c7a0"/>' +
      '<path d="M22.6 27.4 C21.6 15 28 11.2 36 11.2 C44 11.2 50.4 15 49.4 27.4 C47 20.4 43 18.8 36 18.8 C29 18.8 25 20.4 22.6 27.4 Z" fill="#2b2a3a"/>' +
      brows + eyes + extra + mouth +
      '</g></svg>';
  }
  const J_GAP = {
    number: /(\d|\$|percent|%|dollar|dollars)/i,
    measure: /(measure|track|metric|survey|count|attendance|sign[- ]?up|signups|sales|revenue|conversion|follow[- ]?up|report|compare|data|result|rate|score|feedback|test|monitor|analy[sz]e|how many|number of)/i,
    audience: /(audience|customer|guest|student|member|target|segment|demograph|community|resident|client|buyer|family|teen|senior|parent|donor|volunteer|participant|user|shopper|traveler|visitor)/i,
    reason: /(because|so that|so |since|which means|that way|reason|in order to|therefore)/i,
    plan: /(first|next|then|would|will|plan|step|week|day|month|timeline|deadline|schedule|start|launch|run)/i
  };
  const J_FILLER = /^(would|could|should|because|about|their|there|these|those|which|using|make|more|than|with|from|have|this|that|they|them|some|like|just|also|into|over|when|what|will|your|very|much|many|most|only|really|thing|things|stuff|want|need|going|gonna|know|think|going|okay|yeah)$/;
  function jUniqueWords(s) { const out = []; jWords(s).forEach(w => { if (w.length > 2 && !J_STOP.has(w) && !J_FILLER.test(w) && !/^\d+$/.test(w) && out.indexOf(w) < 0) out.push(w); }); return out; }
  function judgeNewSess(r) {
    const qs = judgeQuestions(r);
    const open = 'Hi, I am your practice judge for this scenario. I will play the ' + r.persona + ' and ask the questions. Ready? ' + qs[0];
    return {
      rpId: r.id, qs: qs, baseIdx: 0, followUps: 0, currentQ: qs[0], isFollow: false, curGap: '',
      lines: [{ who: 'judge', text: open, expr: 'neutral' }],
      model: (r.models && r.models[0]) || r.tip || '', qa: [], analyses: [], result: null, busy: false
    };
  }
  function judgeModelFor(r, baseIdx, gap) {
    const tests = { number: J_GAP.number, measure: J_GAP.measure, audience: J_GAP.audience, reason: J_GAP.reason, plan: J_GAP.plan };
    if (baseIdx >= 0 && r.models && r.models[baseIdx]) {
      const m = r.models[baseIdx];
      if (!gap) return m;
      const sents = m.match(/[^.!?]+[.!?]+/g) || [m], re = tests[gap];
      if (re) { const f = sents.find(x => re.test(x)); if (f) return f.trim(); }
      return sents[sents.length - 1].trim();
    }
    const re = tests[gap];
    if (re) for (const m of (r.models || []).concat([r.tip || ''])) { const f = (m.match(/[^.!?]+[.!?]+/g) || [m]).find(x => re.test(x)); if (f) return f.trim(); }
    return (r.models && r.models[0]) || r.tip || '';
  }
  function judgeAnalyze(r, q, a, baseIdx) {
    const text = String(a || '').trim(), words = jWords(text), wc = words.length;
    const model = baseIdx >= 0 && r.models && r.models[baseIdx] ? r.models[baseIdx] : '';
    const ideas = jUniqueWords(model).filter(w => w.length > 3);
    const ws = new Set(words);
    const hits = ideas.filter(w => ws.has(w));
    const has = re => re.test(text);
    const gaps = [];
    if (!wc) gaps.push('short');
    else {
      if (wc <= 8) gaps.push('short');
      if (!has(J_GAP.number)) gaps.push('number');
      if (!has(J_GAP.measure)) gaps.push('measure');
      if (!has(J_GAP.audience)) gaps.push('audience');
      if (!has(J_GAP.reason)) gaps.push('reason');
      if (!has(J_GAP.plan)) gaps.push('plan');
    }
    const ctxWords = new Set(jUniqueWords([r.scenario || '', r.tip || '', r.judgeNote || '', q].join(' ') + ' ' + (r.indicators || []).join(' ') + ' ' + model).filter(w => w.length > 3));
    const relevant = words.some(w => w.length > 3 && ctxWords.has(w));
    if (wc && !relevant && hits.length === 0) gaps.unshift('offtopic');
    const kw = hits[0] || jUniqueWords(text).find(w => w.length > 3) || '';
    return { wc, text, hits, ideas, gaps, relevant, kw: kw.replace(/\$/g, ''), hasNumber: wc > 0 && has(J_GAP.number), hasMeasure: wc > 0 && has(J_GAP.measure), sentences: (text.match(/[.!?]+/g) || []).length };
  }
  function judgePickGap(q, an) {
    if (!an.wc) return 'short';
    if (an.gaps.indexOf('offtopic') >= 0) return 'offtopic';
    if (an.wc <= 8) return 'short';
    const ql = String(q || '').toLowerCase();
    if (/how would you (know|measure|track)|measure|whether it worked|how would you tell|proof/.test(ql) && an.gaps.indexOf('measure') >= 0) return 'measure';
    if (/budget|cost|price|pay|charge|how much/.test(ql) && an.gaps.indexOf('number') >= 0) return 'number';
    if (/who\b|audience|target|customers/.test(ql) && an.gaps.indexOf('audience') >= 0) return 'audience';
    if (/why\b/.test(ql) && an.gaps.indexOf('reason') >= 0) return 'reason';
    for (const g of ['number', 'measure', 'audience', 'reason', 'plan']) if (an.gaps.indexOf(g) >= 0) return g;
    return '';
  }
  function judgeFollowUp(an, gap, turn) {
    const kw = an.kw, pick = arr => arr[turn % arr.length];
    if (gap === 'short') return pick([
      kw ? 'You said "' + kw + '". Can you give me two or three full sentences: what would you actually do, and why?' : 'That was too short. Give me two or three full sentences: what would you do first, and why?',
      'Give me more than one line. What is your first step, and what would it cost?'
    ]);
    if (gap === 'number') return pick([
      'You never put a number on it. What would that cost, or how much would it move sales?',
      kw ? 'You mentioned "' + kw + '". Put a number on it: what would that cost, and does it fit the budget?' : 'Put a number on it: what would that cost, and does it fit the budget?'
    ]);
    if (gap === 'measure') return pick([
      'You never said how you would measure it. How would you know it worked?',
      kw ? 'If you try "' + kw + '", what number would you track to prove it worked?' : 'What number would you track to prove it worked?'
    ]);
    if (gap === 'audience') return pick([
      'You did not say who this is for. Which group would you target first, and why them?',
      'Who exactly is this for? Name the group and tell me why they would care.'
    ]);
    if (gap === 'reason') return pick([
      kw ? 'Why would "' + kw + '" work better than what they do now?' : 'Why would that work better than what they do now?',
      'You told me what you would do. Tell me why it would work.'
    ]);
    if (gap === 'plan') return pick([
      kw ? 'What would you do in the first week to make "' + kw + '" happen?' : 'What would you do in the first week to make that happen?',
      'Give me the first three steps, in order.'
    ]);
    return 'Stay with this business: how does that solve the problem I described?';
  }
  function judgeComment(an, gap, nextQ, done, addressed) {
    const kw = an.kw;
    let s1;
    if (!an.wc) s1 = 'I did not hear an answer to that.';
    else if (an.gaps.indexOf('offtopic') >= 0) s1 = kw ? 'I asked about this scenario, and "' + kw + '" does not connect to it.' : 'That did not answer the question I asked.';
    else if (an.wc <= 8) s1 = kw ? 'Short answer. You said "' + kw + '", but I need more.' : 'That was too short to score well.';
    else if (addressed) s1 = kw ? 'Better. Now I have "' + kw + '" and a real detail I can use.' : 'Better. Now I have a real detail I can use.';
    else if (an.hits.length >= 2 && (an.hasNumber || an.hasMeasure)) s1 = 'Good, you named ' + an.hits.slice(0, 2).map(x => '"' + x + '"').join(' and ') + (an.hasNumber ? ' and gave me a number.' : '.');
    else if (an.hits.length >= 1) s1 = 'Good, you mentioned "' + an.hits[0] + '".';
    else if (an.hasNumber && an.hasMeasure) s1 = 'Good, you gave a concrete idea and a way to check it.';
    else s1 = 'All right, I hear your idea.';
    const gapLine = { short: 'You stopped at one line.', number: 'You never put a number on it.', measure: 'You never said how you would measure it.', audience: 'You did not say who this is for.', reason: 'You did not say why that would work.', plan: 'You did not say what the first step would be.', offtopic: 'Stay with the scenario I gave you.' };
    let s2 = '';
    if (gap && gapLine[gap] && !addressed) s2 = gapLine[gap];
    else if (an.wc >= 18 && an.hasNumber && an.hasMeasure) s2 = 'You covered the point and told me how you would check it.';
    else if (an.wc >= 18) s2 = 'You covered the question.';
    let s3;
    if (done) s3 = an.wc >= 15 && an.hasNumber ? 'Keep that detail for the real judge.' : 'Remember that for your next round.';
    else s3 = nextQ;
    return [s1, s2, s3].filter(Boolean).join(' ');
  }
  function judgeLineHtml(ln) {
    if (ln.who === 'student') return '<div class="jline student"><div class="jmsg"><span class="jwho">You</span><p>' + esc(ln.text) + '</p></div></div>';
    return '<div class="jline judge"><span class="jav-wrap">' + judgeAvatar(ln.expr, 48) + '</span><div class="jmsg"><span class="jwho">Practice judge <span class="jtagnote">bot</span></span><p>' + esc(ln.text) + '</p></div></div>';
  }
  function judgeSend(r, raw) {
    const s = judgeSess, a = String(raw || '').trim();
    const prevGap = s.isFollow ? s.curGap : '';
    const an = judgeAnalyze(r, s.currentQ, a, s.isFollow ? -1 : s.baseIdx);
    if (prevGap) an.addressed = prevGap === 'short' ? an.wc > 8 : (J_GAP[prevGap] ? J_GAP[prevGap].test(a) : false);
    s.qa.push({ q: s.currentQ, a: a }); s.analyses.push(an);
    s.lines.push({ who: 'student', text: a || '(no answer)' });
    let gap = judgePickGap(s.currentQ, an);
    if (an.addressed) gap = '';
    const lastBase = s.baseIdx >= s.qs.length - 1, canFollow = s.followUps < 2 && s.qa.length < 5;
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
    if (done) { s.currentQ = ''; s.done = true; }
    else { s.currentQ = nextQ; s.model = s.isFollow ? judgeModelFor(r, -1, s.curGap) : judgeModelFor(r, s.baseIdx, ''); }
  }
  function judgeVerdict(r, s, result) {
    const ans = s.qa.map(x => x.a || ''), n = s.qa.length || 1;
    const wcount = a => jWords(a).length;
    const nonEmpty = ans.filter(a => wcount(a) > 0).length;
    const avgWc = ans.reduce((t, a) => t + wcount(a), 0) / n;
    const cnt = re => ans.filter(a => re.test(a)).length;
    const nums = cnt(J_GAP.number), meas = cnt(J_GAP.measure), why = cnt(J_GAP.reason), aud = cnt(J_GAP.audience), plan = cnt(J_GAP.plan);
    const first = wcount(ans[0] || ''), last = ans[ans.length - 1] || '', lastWc = wcount(last);
    const lastHasClose = /(thank|summary|in summary|overall|in closing|that.s why|next step|final|to wrap)/i.test(last);
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));
    let opening = clamp(5 + (first >= 12 ? 5 : first >= 6 ? 2 : 0) + (first >= 25 ? 2 : 0) + ((aud >= 1 || nums >= 1) ? 2 : 0) + ((aud >= 1 && nums >= 1) ? 1 : 0), 0, 15);
    let asked = clamp(8 + 9 * Math.min(1, avgWc / 28) + 5 * Math.min(1, nonEmpty / n) + 3 * Math.min(1, (aud + nums + why) / 3), 0, 25);
    let sol = clamp(6 + 8 * Math.min(1, nums / Math.max(1, Math.ceil(n / 2))) + 8 * Math.min(1, meas / Math.max(1, Math.ceil(n / 2))) + 4 * Math.min(1, why / 2) + 4 * Math.min(1, plan / 2), 0, 30);
    let closing = clamp(4 + (lastWc >= 12 ? 4 : 0) + (lastHasClose ? 5 : 0) + ((nums >= 1 || meas >= 1) ? 2 : 0), 0, 15);
    let prof = clamp(4 + 6 * (nonEmpty / n) + (avgWc >= 18 ? 3 : 0) + (avgWc >= 30 ? 2 : 0) + (ans.every(a => !a || /[.!?]/.test(a) || a.length > 20) ? 0 : -2), 0, 15);
    const rows = [
      { name: 'Opening', points: opening, max: 15, comment: opening >= 12 ? 'Clear opening with a position and a detail.' : first < 10 ? 'Open with your main recommendation in one full sentence.' : 'Opening works. Add a number or the audience to make it sharper.' },
      { name: 'Questions asked', points: asked, max: 25, comment: nonEmpty < n ? 'Some questions were left blank. Answer every one, even briefly.' : avgWc >= 24 ? 'Answered every question in full.' : 'Answers were on topic but could be fuller.' },
      { name: 'Solution', points: sol, max: 30, comment: sol >= 22 ? 'Practical and measurable.' : meas === 0 ? 'Add how you would measure whether it worked.' : nums === 0 ? 'Add a cost or a target number.' : 'Make the plan more specific.' },
      { name: 'Closing', points: closing, max: 15, comment: closing >= 11 ? 'Strong close with a summary or next step.' : 'Close each answer with a short summary or next step.' },
      { name: 'Professionalism', points: prof, max: 15, comment: prof >= 11 ? 'Calm, complete and professional.' : 'Keep answers complete and professional, even when you are unsure.' }
    ];
    let fixNext;
    if (nonEmpty < n) fixNext = 'Answer every question, even briefly. A blank answer scores zero on that part of the form.';
    else if (nums === 0) fixNext = 'Next time, put a real number on each idea, such as a cost, a budget or a target like "$800" or "40 pre-orders".';
    else if (meas === 0) fixNext = 'Next time, end each idea with how you would measure it, like pre-orders, sign-ups or attendance.';
    else if (aud === 0) fixNext = 'Next time, name the exact audience first, then give your idea. For example: "the 1,200 email subscribers".';
    else if (avgWc < 16) fixNext = 'Next time, answer in two or three full sentences: the action, the reason and the number.';
    else if (!lastHasClose) fixNext = 'Next time, finish with a short summary of your top two ideas and thank the judge.';
    else if (why < Math.ceil(n / 2)) fixNext = 'Next time, add "because" to each recommendation and say why it would work for this business.';
    else if (sol < 24) fixNext = 'Next time, add one more detail the judge can check: a cost, a timeline or a way to measure it.';
    else fixNext = 'Next time, keep the same structure and add one more concrete example to stand out.';
    return { rows: rows, fixNext: fixNext, intro: 'Thank you, that is all my questions. Here is my short verdict from your practice judge.', expr: result.score >= 70 ? 'pleased' : (nonEmpty < n ? 'thinking' : 'neutral') };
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
    const sup = !!speechCtor(), model = sess.model || judgeModelFor(r, sess.isFollow ? -1 : sess.baseIdx, sess.curGap || '');
    const exNo = sess.qa.length + 1;
    app.innerHTML = '<a class="small" href="#/roleplay/' + r.id + '">← Back to scenario</a>' +
      '<div class="row between" style="margin-top:10px"><div class="eyebrow">Practice judge · bot</div><span class="chip gold">Exchange ' + exNo + ' · 3 to 5</span></div>' +
      '<h1 style="margin:4px 0 6px">' + esc(r.title) + '</h1>' +
      '<p class="tiny muted" style="margin:0 0 10px">Practice judge for ' + GUIDE + '. It is a bot, not a real person. This is study feedback, not an official DECA score.</p>' +
      '<div class="jchat" id="jChat">' + sess.lines.map(judgeLineHtml).join('') + '</div>' +
      '<div class="panel" style="margin-top:12px">' +
      '<div class="tiny muted" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700">Practice judge asks</div>' +
      '<h2 style="margin:8px 0 10px;font-size:1.2rem">“' + esc(sess.currentQ) + '”</h2>' +
      '<p class="tiny muted" style="margin-bottom:6px">Answer like you are talking to the judge. Two or three full sentences work well.</p>' +
      '<textarea id="jAns" placeholder="Type your answer here…" style="min-height:120px"></textarea>' +
      '<div class="row" style="margin-top:8px">' + (sup ? '<button class="btn sm ghost" id="jMic" type="button">Speak answer</button>' : '') + '<span class="tiny muted" id="jMicNote">' + (sup ? 'Speech uses your browser or phone microphone.' : 'Typed answers only on this browser.') + '</span></div>' +
      '<div class="model-box" id="modelBox"><div class="row between" style="gap:8px"><span class="chip gold">Example answer</span><span class="tiny muted">One good answer. Not the only right one.</span></div><p class="small" id="modelTxt" style="margin:8px 0 0">' + esc(model) + '</p></div>' +
      '<div class="row" style="margin-top:10px;align-items:center;gap:8px"><button class="btn sm ghost" id="jCompare" type="button">Compare my answer</button><span class="tiny muted" id="compareOut">Type your answer, then compare it with the example.</span></div>' +
      '<div class="row between" style="margin-top:12px;align-items:center;gap:10px"><span class="tiny muted">Exchange ' + exNo + ' of 3 to 5</span><button class="btn" id="jNext">' + (sess.qa.length >= 4 ? 'Get my score' : 'Send answer →') + '</button></div></div>' +
      '<section class="panel"><div class="row between"><h2 style="margin:0">How the judge scores you</h2><span class="chip gray">DECA 2026-27 form</span></div><p class="small muted" style="margin:8px 0 0">Performance indicators (50 points), Solution: unique, practical, effective (24), Career Competencies: critical thinking, communication, decision making (18), and Overall impression (8).</p></section>';
    const ta = $('#jAns');
    const modelIdeas = (function () { const out = []; jWords(model).forEach(w => { if (w.length > 3 && !J_STOP.has(w) && !/^\d+$/.test(w) && out.indexOf(w) < 0) out.push(w); }); return out; })();
    let compared = false;
    const runCompare = () => {
      const el = $('#compareOut'); if (!el) return;
      const mine = jWords(ta.value), mset = new Set(mine);
      if (!mine.length) { el.textContent = 'Type your answer first, then compare it with the example.'; return; }
      const hit = modelIdeas.filter(w => mset.has(w)), miss = modelIdeas.filter(w => !mset.has(w));
      el.innerHTML = 'Your answer has ' + mine.length + ' words and uses <b>' + hit.length + ' of ' + modelIdeas.length + '</b> key ideas from the example.' + (hit.length ? ' You included: ' + esc(hit.slice(0, 8).join(', ')) + '.' : '') + (miss.length ? ' The example also mentions: ' + esc(miss.slice(0, 8).join(', ')) + '.' : '');
    };
    ta.addEventListener('input', () => { if (compared) runCompare(); });
    $('#jCompare').addEventListener('click', () => { compared = true; runCompare(); });
    setTimeout(() => { try { ta.focus(); } catch (e) {} }, 60);
    $('#jNext').addEventListener('click', async () => {
      const send = ta.value;
      judgeSend(r, send);
      if (judgeSess.done) { await finishJudge(r); return; }
      viewJudge(r.id);
      setTimeout(() => { const lines = $$('#jChat .jline'); const last = lines[lines.length - 1]; if (last) { try { last.scrollIntoView({ block: 'center' }); } catch (e) {} } }, 30);
    });
    const mic = $('#jMic');
    if (mic) mic.addEventListener('click', () => {
      const Ctor = speechCtor(); if (!Ctor) return;
      if (speechRec) { try { speechRec.stop(); } catch (e) {} return; }
      try {
        const rec = new Ctor(); speechRec = rec; rec.lang = 'en-US'; rec.interimResults = false; rec.continuous = false;
        mic.textContent = 'Listening… tap to stop';
        rec.onresult = ev => { try { const txt = Array.from(ev.results).map(x => x[0].transcript).join(' ').trim(); if (txt) ta.value = (ta.value ? ta.value.replace(/\s*$/, ' ') : '') + txt; } catch (e) {} };
        rec.onerror = () => { toast('Speech input did not work. Please type your answer.'); };
        rec.onend = () => { speechRec = null; const m = $('#jMic'); if (m) m.textContent = 'Speak answer'; };
        rec.start();
      } catch (e) { speechRec = null; toast('Speech input is not available. Please type your answer.'); }
    });
  }
  async function finishJudge(r) {
    const notes = state.notes['rp:' + r.id] || '';
    const s = judgeSess; s.busy = true; viewJudge(r.id);
    const qa = s.qa.map(x => ({ q: x.q, a: (x.a || '').trim() }));
    const result = await runJudge(r, qa, notes);
    const verdict = judgeVerdict(r, s, result);
    const attempt = { rpId: r.id, title: r.title, cluster: r.cluster, date: Date.now(), score: result.score, points: result.points, mode: result.mode, label: result.label, note: result.note, rows: result.rows, strengths: result.strengths, fixes: result.fixes, qa: qa, verdict: verdict.rows, fixNext: verdict.fixNext, convo: s.lines.map(x => ({ who: x.who, text: x.text, expr: x.expr || '' })) };
    state.rpJudge = state.rpJudge || []; state.rpJudge.unshift(attempt); state.rpJudge = state.rpJudge.slice(0, 40);
    judgeSess = { rpId: r.id, result: attempt, busy: false };
    save(); render();
  }
  function renderJudgeResult(r, sess) {
    const a = sess.result;
    const band = a.score >= 85 ? 'Exemplary' : a.score >= 70 ? 'Proficient' : a.score >= 50 ? 'Developing' : 'Novice';
    const secs = [];
    (a.rows || []).forEach(x => { let g = secs.find(s => s.name === x.section); if (!g) { g = { name: x.section, rows: [], got: 0, max: 0 }; secs.push(g); } g.rows.push(x); g.got += x.points; g.max += x.max; });
    const vExpr = a.score >= 70 ? 'pleased' : 'neutral';
    const convo = a.convo || [];
    app.innerHTML = '<a class="small" href="#/roleplay">← Roleplay and prep</a>' +
      '<section class="panel hero" style="margin-top:10px"><div class="row between" style="gap:10px;align-items:flex-start"><div><div class="eyebrow" style="color:#ffe9a8">' + esc(a.label) + '</div><h1 style="margin:4px 0 2px">' + esc(r.title) + '</h1><p class="small" style="margin:0;opacity:.9">' + band + ' level · practice judge (bot), not a real person</p></div><div class="judge-score" aria-label="Score ' + a.score + ' out of 100">' + a.score + '<span>/100</span></div></div></section>' +
      '<div class="panel guide-panel"><p class="tiny" style="margin:0">' + esc(a.note) + '</p></div>' +
      '<section class="panel" id="judgeVerdict"><div class="jhead"><span class="jav-wrap">' + judgeAvatar(vExpr, 64) + '</span><div><div class="eyebrow" style="margin:0">Practice judge verdict</div><p class="small" style="margin:4px 0 0;font-weight:600">' + esc(a.fixNext ? 'Thank you, that is all my questions. Here is my short verdict from your practice judge.' : 'Here is my short verdict from your practice judge.') + '</p></div></div>' +
      '<div class="vrows">' + (a.verdict || []).map(v => '<div class="vrow"><div class="row between" style="gap:8px"><span class="small" style="font-weight:650">' + esc(v.name) + '</span><span class="small muted" style="white-space:nowrap">' + v.points + ' / ' + v.max + '</span></div><div class="bar gold"><span style="width:' + Math.round(v.points / v.max * 100) + '%"></span></div><div class="tiny muted">' + esc(v.comment) + '</div></div>').join('') + '</div>' +
      '<div class="fix-next" id="fixNext"><b class="small">One thing to fix next time</b><p class="small" style="margin:4px 0 0">' + esc(a.fixNext || 'Add one more specific detail with a number and a way to measure it.') + '</p></div></section>' +
      '<section class="panel"><h2>Your conversation with the practice judge</h2><p class="tiny muted" style="margin-top:0">' + (convo.filter(x => x.who === 'student').length) + ' exchanges. Replies react to what you typed, using this scenario\'s questions and example answers.</p>' +
      '<div class="jchat">' + convo.map(judgeLineHtml).join('') + '</div></section>' +
      '<section class="panel"><h2>Score breakdown</h2><p class="tiny muted" style="margin-top:0">DECA 2026-27 role-play evaluation rows. Points add up to 100.</p>' +
      secs.map(g => '<div class="jsec"><div class="row between"><b class="small">' + esc((g.name || 'Score') + (g.rows.length > 1 ? 's' : '')) + '</b><span class="chip gold">' + Math.round(g.got * 10) / 10 + ' / ' + g.max + '</span></div>' +
        g.rows.map(x => '<div class="jrow"><div class="row between" style="gap:8px"><span class="small" style="font-weight:600">' + esc(x.name) + '</span><span class="small muted" style="white-space:nowrap">' + x.points + ' / ' + x.max + '</span></div><div class="bar gold"><span style="width:' + Math.max(0, Math.min(100, x.score)) + '%"></span></div>' + (x.comment ? '<div class="tiny muted">' + esc(x.comment) + '</div>' : '') + '</div>').join('') + '</div>').join('') +
      '<p class="tiny muted" style="margin:10px 0 0">Levels on the 2026-27 form: Novice, Developing, Proficient, Exemplary.</p></section>' +
      '<div class="grid g2"><section class="panel"><h2>Three strengths</h2><ul class="plain">' + a.strengths.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></section>' +
      '<section class="panel"><h2>Three fixes</h2><ul class="plain">' + a.fixes.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></section></div>' +
      '<section class="panel"><h2>Your answers</h2>' + a.qa.map((x, i) => '<div class="ja"><div class="tiny muted" style="font-weight:700">Exchange ' + (i + 1) + '</div><div class="small" style="font-weight:650;margin:2px 0 4px">' + esc(x.q) + '</div><div class="small muted">' + (x.a ? esc(x.a) : 'Not answered.') + '</div></div>').join('') + '</section>' +
      '<div class="row"><button class="btn" id="jAgain">Try this scenario again</button><a class="btn ghost" href="#/roleplay/' + r.id + '">Back to scenario</a><a class="btn ghost" href="#/roleplay">All roleplays and history</a></div>' +
      '<p class="tiny muted" style="margin-top:10px">Practice judge (bot). Not a real person and not an official DECA score. Saved to your judge history on this device.</p>';
    $('#jAgain').addEventListener('click', () => { judgeSess = judgeNewSess(r); viewJudge(r.id); window.scrollTo(0, 0); });
  }
  function judgeHistoryHtml() {
    const list = state.rpJudge || [];
    if (!list.length) return '';
    return '<section class="panel" id="judge-history"><div class="row between"><h2 style="margin:0">Your judge attempts</h2><span class="chip">' + list.length + '</span></div><p class="small muted">Every finished roleplay with its score, conversation, answers and feedback. Saved on this device and included in your backup file.</p>' +
      '<div class="slist" style="margin-top:6px">' + list.map(a => '<details class="acc" style="margin-top:0"><summary><span style="min-width:0"><span class="small" style="font-weight:650">' + esc(a.title || a.rpId) + '</span><span class="tiny muted" style="display:block;font-weight:500">' + new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' · ' + esc(a.label || (a.mode === 'ai' ? 'AI judge' : 'Practice judge')) + '</span></span><span class="chip ' + (a.score >= 70 ? 'green' : a.score >= 50 ? 'gold' : 'red') + '">' + a.score + '/100</span></summary><div class="body" style="padding:0 16px 14px"><div class="tiny muted" style="margin:2px 0 8px">' + esc(a.note || '') + '</div>' + (a.fixNext ? '<div class="fix-next" style="margin:0 0 10px"><b class="small">One thing to fix next time</b><p class="small" style="margin:4px 0 0">' + esc(a.fixNext) + '</p></div>' : '') + (a.verdict && a.verdict.length ? '<div class="vrows" style="margin-bottom:10px">' + a.verdict.map(v => '<div class="vrow"><div class="row between" style="gap:8px"><span class="small" style="font-weight:600">' + esc(v.name) + '</span><span class="small muted" style="white-space:nowrap">' + v.points + ' / ' + v.max + '</span></div><div class="bar gold"><span style="width:' + Math.round(v.points / v.max * 100) + '%"></span></div></div>').join('') + '</div>' : '') + (a.rows || []).map(x => '<div class="jrow"><div class="row between" style="gap:8px"><span class="small">' + esc(x.name) + '</span><span class="small muted" style="white-space:nowrap">' + x.points + ' / ' + x.max + '</span></div><div class="bar gold"><span style="width:' + Math.max(0, Math.min(100, x.score || 0)) + '%"></span></div></div>').join('') + '<div class="grid g2" style="margin-top:10px"><div><b class="small">Strengths</b><ul class="plain tiny">' + (a.strengths || []).map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></div><div><b class="small">Fixes</b><ul class="plain tiny">' + (a.fixes || []).map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></div></div>' + (a.qa || []).map((x, i) => '<div class="ja"><div class="tiny muted" style="font-weight:700">Exchange ' + (i + 1) + ' · ' + esc(x.q) + '</div><div class="small muted" style="margin-top:2px">' + (x.a ? esc(x.a) : 'Not answered.') + '</div></div>').join('') + '<div class="row" style="margin-top:10px"><a class="btn sm ghost" href="#/judge/' + esc(a.rpId) + '">Practice this scenario again</a></div></div></details>').join('') + '</div></section>';
  }

