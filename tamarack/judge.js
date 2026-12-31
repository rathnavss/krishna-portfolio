"use strict";

/* Practice judge: offline, rule-based conversation for role-play and interview practice.
   It uses only local scenario judge questions, model answers, keywords, and simple rules.
   It is not a real person and it makes no network calls. */

const JUDGE_STOP = new Set(("a about above after again against all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself yourselves").split(" "));

function judgeEscapeReg(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function judgeKeywordMatch(lowerText, keyword) {
  const key = String(keyword || "").trim().toLowerCase();
  if (!key) return false;
  const core = judgeEscapeReg(key) + (/[a-z]$/i.test(key) ? "s?" : "");
  const re = new RegExp("(^|[^a-z0-9])" + core + "([^a-z0-9]|$)", "i");
  return re.test(lowerText);
}

function judgeJoinPhrases(list) {
  if (!list.length) return "";
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} and ${list[1]}`;
  return `${list.slice(0, -1).join(", ")}, and ${list[list.length - 1]}`;
}

function judgeAnalyze(kind, item, text) {
  const raw = String(text || "").trim();
  const lower = raw.toLowerCase();
  const words = raw.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w));
  const wordCount = words.length;
  const sentenceCount = raw ? raw.split(/[.!?]+/).filter((s) => s.trim().length).length : 0;
  const oneLine = wordCount < 12 || sentenceCount <= 1;
  const hasNumber = /\d/.test(raw) || /\b(two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty|sixty|hundred|thousand|percent|half|dozen|double|triple)\b/i.test(raw);
  const hasMeasure = /\b(measure|measures|measured|measuring|metric|metrics|track|tracking|tracked|percent|percentage|sales|revenue|attendance|survey|surveys|count|counts|rate|roi|return|margin|profit|growth|increase|decrease|data|report|reports|score|feedback|coupon|coupons|redemption|follow[- ]?up|baseline|goal|target|benchmark|break[- ]?even|receipts?|signups?|visits?|orders?|wait time|redeem|redeemed|results?)\b/i.test(lower)
    || /\$\d|\d\s*(%|percent|days?|weeks?|months?|minutes?|hours?|people|customers|orders|stores|bowls?|members?)\b/i.test(lower);
  const audience = /\b(target|audience|customer|customers|shopper|shoppers|families|family|parents|parent|students|student|residents|commuters|gym|gyms|younger|older|seniors|local|neighbors|vendors|members|segment|market|office workers|busy)\b/i.test(lower);
  const closeRole = /\b(thank|thanks|any questions|next steps?|timeline|in summary|to sum|summarize|wrap up|conclude|follow[- ]?up|by (the end|next|monday|week|month))\b/i.test(lower) || /\?\s*$/.test(raw);
  const closeInterview = /\b(result|results|outcome|learned|learn|lesson|improved|increase|increased|decrease|decreased|grew|raised|saved|won|achieved|cut|reduced|now i|since then|next time|so i|because of that)\b/i.test(lower) || hasNumber;
  const hasExample = /\b(when|last|year|during|at work|school|team|project|class|shift|once|after|started|led|helped|organized|volunteer|teacher|coach|teammate|customer|parent)\b/i.test(lower);
  const hasSequence = /\b(first|then|next|after|because|so|finally|before|while|when|started|asked|fixed|told|made|set)\b/i.test(lower);
  const matched = [];
  const pool = (Array.isArray(item && item.keywords) ? item.keywords : []).slice();
  const modelWords = [];
  String((item && item.modelAnswer) || "").toLowerCase().split(/[^a-z0-9-]+/).forEach((w) => {
    if (w.length < 5 || JUDGE_STOP.has(w)) return;
    if (pool.some((k) => String(k).toLowerCase() === w) || modelWords.includes(w)) return;
    modelWords.push(w);
  });
  modelWords.slice(0, 30).forEach((w) => pool.push(w));
  pool.forEach((k) => {
    if (!judgeKeywordMatch(lower, k)) return;
    if (matched.some((m) => m.toLowerCase() === String(k).toLowerCase())) return;
    matched.push(String(k));
  });
  return {
    raw, lower, wordCount, sentenceCount, oneLine, hasNumber, hasMeasure,
    audience: kind === "role" ? audience : true,
    close: kind === "role" ? closeRole : closeInterview,
    hasExample, hasSequence, keywords: matched, pool
  };
}

function judgePhrase(text, pool) {
  const raw = String(text || "").trim();
  const lower = raw.toLowerCase();
  for (const k of pool) {
    if (!judgeKeywordMatch(lower, k)) continue;
    const m = raw.match(new RegExp(judgeEscapeReg(k) + (/[a-z]$/i.test(k) ? "s?" : ""), "i"));
    if (m) {
      const cleaned = m[0].replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "").slice(0, 40);
      if (cleaned) return cleaned;
    }
  }
  const tokens = raw.replace(/[“”"().,;:!?]/g, " ").split(/\s+/).filter(Boolean);
  let run = [];
  for (const token of tokens) {
    if (JUDGE_STOP.has(token.toLowerCase()) || token.length < 3) {
      if (run.length >= 2) break;
      run = [];
      continue;
    }
    run.push(token);
    if (run.length >= 3) break;
  }
  if (run.length >= 2) return run.join(" ").slice(0, 40);
  const trimmed = tokens.slice();
  while (trimmed.length && JUDGE_STOP.has(trimmed[0].toLowerCase())) trimmed.shift();
  while (trimmed.length && JUDGE_STOP.has(trimmed[trimmed.length - 1].toLowerCase())) trimmed.pop();
  const fallback = (trimmed.length ? trimmed.slice(0, 3).join(" ") : tokens.slice(0, 3).join(" ")).replace(/[^A-Za-z0-9%$ -]/g, "").trim().slice(0, 40);
  return fallback || "that point";
}

function judgeReply(kind, item, text, exchangeIndex) {
  const a = judgeAnalyze(kind, item, text);
  const phrase = judgePhrase(text, a.pool);
  const kws = a.keywords.slice(0, 2);
  let strong;
  if (kws.length) {
    strong = kind === "role"
      ? `Strong: you used “${judgeJoinPhrases(kws)}” to stay on the scenario.`
      : `Strong: you built your answer around “${judgeJoinPhrases(kws)}”.`;
  } else if (!a.oneLine) {
    strong = "Strong: you gave a full answer with enough detail to follow.";
  } else {
    strong = "Strong: you answered right away and stayed on the question.";
  }
  const missing = [];
  if (a.oneLine) missing.push("the answer was one line, so add one specific detail or example");
  if (!a.hasNumber) missing.push("you did not use a number");
  if (kind === "role" && !a.hasMeasure) missing.push("you did not say how you would measure success");
  if (kind === "role" && !a.audience) missing.push("you did not name the target audience");
  if (kind !== "role" && !a.hasExample) missing.push("you did not give one specific example");
  if (!a.close) missing.push(kind === "role" ? "you did not close with a thank-you or an invite for questions" : "you did not close with a result or lesson");
  const missingSentence = missing.length
    ? `Missing: ${judgeJoinPhrases(missing)}.`
    : "Missing: nothing big this time; add one sharper number or example to stand out.";
  let followQ = "";
  if (kind === "role") {
    const qs = Array.isArray(item && item.judgeQuestions) ? item.judgeQuestions : [];
    if (exchangeIndex < qs.length) followQ = qs[exchangeIndex];
    else if (!a.hasMeasure) followQ = "what number would you track to show it works?";
    else if (!a.audience) followQ = "which specific group of shoppers would you focus on first?";
    else if (a.oneLine) followQ = "what detail or example can you add to that?";
    else followQ = "what would you cut if the budget or time were halved?";
  } else {
    const type = (item && item.type) || "star";
    if (a.oneLine) followQ = "can you walk me through what you actually did, step by step?";
    else if (!a.hasExample) followQ = "tell me about one specific time that happened.";
    else if (!a.close) followQ = "what result or lesson came out of that?";
    else if (!a.hasNumber) followQ = "what number shows the result?";
    else if (type === "star") followQ = "what would you do differently next time?";
    else if (type === "pitch") followQ = "what proof can you give for that?";
    else if (type === "situational") followQ = "what would you do first?";
    else followQ = "what example shows that?";
  }
  followQ = String(followQ || "").trim();
  if (!/[?]$/.test(followQ)) followQ = followQ.replace(/[.!]+$/, "") + "?";
  return `${strong} ${missingSentence} You mentioned “${phrase}” — ${followQ}`;
}

function judgeSuggestScores(kind, item, conv) {
  const answers = (conv.turns || []).filter((t) => t.role === "student").map((t) => t.text);
  const analyses = answers.map((t) => judgeAnalyze(kind, item, t));
  const n = Math.max(1, analyses.length);
  const avgWords = answers.reduce((s, _, i) => s + analyses[i].wordCount, 0) / n;
  const avgSent = analyses.reduce((s, a) => s + a.sentenceCount, 0) / n;
  const any = (fn) => analyses.some(fn);
  const clamp = (v) => Math.max(1, Math.min(4, Math.round(v)));
  const rubric = kind === "role" ? ROLE_RUBRIC : INTERVIEW_RUBRIC;
  const scores = {};
  const first = analyses[0] || { oneLine: true, wordCount: 0 };
  const last = analyses[analyses.length - 1] || { oneLine: true };
  const kws = analyses.reduce((s, a) => s + a.keywords.length, 0);
  if (kind === "role") {
    const anyQ = answers.reduce((s, a) => s + (a.match(/\?/g) || []).length, 0);
    const openHit = /\b(hello|hi|good (morning|afternoon|evening)|thank you for having me|my goal|my name|i am|i'm)\b/i.test(answers[0] || "");
    scores.opening = clamp(1 + (first.oneLine ? 0 : 1) + ((first.wordCount || 0) >= 25 ? 1 : 0) + (openHit ? 1 : 0));
    scores.questions = clamp(1 + Math.min(3, anyQ));
    scores.solution = clamp(1 + (kws > 0 ? 1 : 0) + (any((a) => a.hasNumber) ? 1 : 0) + ((any((a) => a.hasMeasure) || any((a) => a.audience)) ? 1 : 0));
    const closing = any((a) => a.close);
    scores.closing = clamp(1 + (closing ? 2 : 0) + (closing && !last.oneLine ? 1 : 0));
    scores.professionalism = clamp(1 + (avgWords >= 15 ? 1 : 0) + (avgWords >= 30 ? 1 : 0) + (answers.length >= 3 ? 1 : 0));
  } else {
    const filler = /^\s*(um|uh|well|so|like|yeah|honestly|actually)\b/i.test(answers[0] || "");
    scores.opening = clamp(1 + (first.oneLine ? 0 : 1) + ((first.wordCount || 0) >= 18 ? 1 : 0) + (!filler && !first.oneLine ? 1 : 0));
    scores.examples = clamp(1 + (any((a) => a.hasExample) ? 1 : 0) + (any((a) => a.hasNumber) ? 1 : 0) + (kws >= 2 ? 1 : 0));
    scores.structure = clamp(1 + (avgWords >= 12 ? 1 : 0) + (avgSent >= 2 ? 1 : 0) + (any((a) => a.hasSequence) ? 1 : 0));
    scores.closing = clamp(1 + (any((a) => a.close) ? 1 : 0) + (last.close ? 1 : 0) + (!last.oneLine ? 1 : 0));
    scores.professionalism = clamp(1 + (answers.length >= 3 ? 1 : 0) + (avgWords >= 15 ? 1 : 0) + (avgWords >= 30 ? 1 : 0));
  }
  rubric.forEach((it) => { if (!scores[it.key]) scores[it.key] = 2; });
  const total = rubric.reduce((s, it) => s + scores[it.key], 0);
  const sorted = rubric.slice().sort((a, b) => scores[b.key] - scores[a.key]);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];
  const summary = `You gave ${plural(answers.length, "answer")}. The suggestion is ${total}/${rubricMax(rubric)}: strongest in ${best.label.toLowerCase()}, next focus on ${worst.label.toLowerCase()}. Scores are a suggestion from simple rules, not a grade.`;
  return { scores, total, max: rubricMax(rubric), summary };
}

function currentJudgeItem(kind, conv) {
  if (kind === "role") {
    return DATA.roleplays.find((s) => s.id === conv.scenarioId) || null;
  }
  return DATA.interviewQuestions.find((q) => q.id === conv.questionId) || null;
}

function startJudge(kind) {
  const isRole = kind === "role";
  if (isRole) {
    const ev = EVENTS_BY_ID["food-marketing"];
    const scenario = initRoleScenario(ev);
    runtime.roleJudge = {
      scenarioId: scenario.id,
      active: true,
      turns: [{ role: "judge", text: `I am the ${scenario.judgeRole} for this scenario. ${scenario.judgeQuestions[0] || "Tell me your plan for this scenario."}` }],
      exchanges: 0,
      finished: false,
      verdict: null
    };
    runtime.roleRubric = { scenarioId: scenario.id, open: false, saved: false, scores: {}, note: "", suggested: false, adjusted: false };
  } else {
    const questions = DATA.interviewQuestions || [];
    const q = questions.find((it) => it.id === runtime.interviewQuestionId) || questions[0];
    if (!q) return;
    runtime.interviewJudge = {
      questionId: q.id,
      active: true,
      turns: [{ role: "judge", text: `Thanks for sitting down with me. ${q.question}` }],
      exchanges: 0,
      finished: false,
      verdict: null
    };
    runtime.interviewRubric = { questionId: q.id, open: false, saved: false, scores: {}, note: "", suggested: false, adjusted: false };
  }
  render(false);
  scrollToSelector(`#${kind}-judge`, "start");
}

function sendJudge(kind) {
  const isRole = kind === "role";
  const conv = isRole ? runtime.roleJudge : runtime.interviewJudge;
  if (!conv || !conv.active || conv.finished) return;
  const input = document.getElementById(`${kind}-judge-input`);
  let text = input ? String(input.value || "").trim() : "";
  if (text.length < 1) { showToast("Type a quick answer first."); return; }
  if (text.length > 2000) text = text.slice(0, 2000);
  const item = currentJudgeItem(kind, conv);
  if (!item) return;
  conv.turns.push({ role: "student", text });
  conv.exchanges += 1;
  conv.turns.push({ role: "judge", text: judgeReply(kind, item, text, conv.exchanges) });
  if (conv.exchanges >= 5) {
    finishJudge(kind);
  } else {
    render(false);
    scrollToSelector(`#${kind}-judge`, "start");
  }
}

function finishJudge(kind) {
  const isRole = kind === "role";
  const conv = isRole ? runtime.roleJudge : runtime.interviewJudge;
  if (!conv || !conv.active) return;
  if (conv.finished) { scrollToSelector(`#${kind}-rubric`, "start"); return; }
  if (conv.exchanges < 3) { showToast("Answer at least 3 judge questions first."); return; }
  const item = currentJudgeItem(kind, conv);
  if (!item) return;
  const result = judgeSuggestScores(kind, item, conv);
  conv.verdict = result;
  conv.finished = true;
  const draft = isRole ? roleRubricDraft(item.id) : interviewRubricDraft(item.id);
  draft.open = true;
  draft.saved = false;
  draft.suggested = true;
  draft.adjusted = false;
  draft.scores = Object.assign({}, result.scores);
  draft.note = "";
  render(false);
  scrollToSelector(isRole ? "#role-rubric" : "#interview-rubric", "start");
}

function resetJudge(kind) {
  if (kind === "role") {
    runtime.roleJudge = null;
    runtime.roleRubric = null;
  } else {
    runtime.interviewJudge = null;
    runtime.interviewRubric = null;
  }
  render(false);
  scrollToSelector(`#${kind}-judge`, "start");
}

function judgeAvatarHtml() {
  return `<span class="judge-avatar" aria-hidden="true"><svg viewBox="0 0 48 48" class="ja-svg" focusable="false">
    <circle cx="24" cy="24" r="23" class="ja-bg"/>
    <path d="M6.5 48c1.5-10.5 8.5-15.5 17.5-15.5S40 37.5 41.5 48z" class="ja-suit"/>
    <path d="M19.5 33.5L24 41l4.5-7.5z" class="ja-shirt"/>
    <path d="M22.3 35.1h3.4L24 43.2z" class="ja-tie"/>
    <rect x="21.2" y="27" width="5.6" height="6.5" rx="2.4" class="ja-face"/>
    <circle cx="24" cy="19" r="9.6" class="ja-face"/>
    <path d="M14.4 17.4c.4-6.4 4.6-9.6 9.6-9.6s9.2 3.2 9.6 9.6c-2-2.8-5.2-3.8-9.6-3.8s-7.6 1-9.6 3.8z" class="ja-hair"/>
    <circle cx="20.2" cy="19.6" r="1.25" class="ja-eye"/>
    <circle cx="27.8" cy="19.6" r="1.25" class="ja-eye"/>
    <path d="M20.1 23.4c1.4 1.5 2.7 2.1 3.9 2.1s2.5-.6 3.9-2.1" class="ja-smile"/>
  </svg></span>`;
}

function renderJudgePanel(kind, item, conv) {
  const isRole = kind === "role";
  const label = "Practice judge · not a real person";
  const title = isRole ? "Talk it through with the judge" : "Practice with the practice judge";
  const blurb = isRole
    ? "Type what you would say to the judge. After each answer, the practice judge gives one strong point, one missing piece, and a follow-up that quotes your own words. It uses simple offline rules and the scenario, not a real person or the internet."
    : "Type your answer to this question. After each answer, the practice judge gives one strong point, one missing piece, and a follow-up that quotes your own words. It uses simple offline rules and the question tips, not a real person or the internet.";
  let body = "";
  if (!conv || !conv.active) {
    body = `<div class="judge-start"><button class="btn btn-primary" type="button" data-action="${kind}-judge-start">Start judge chat</button><span class="judge-start-note">3 to 5 answers, then a suggested rubric you can change.</span></div>`;
  } else {
    const turns = conv.turns.map((t) => t.role === "judge"
      ? `<div class="judge-turn judge">${judgeAvatarHtml()}<div class="judge-bubble"><span class="judge-who">${label}</span><p class="judge-text">${esc(t.text)}</p></div></div>`
      : `<div class="judge-turn student"><div class="judge-bubble"><span class="judge-who">You</span><p class="judge-text">${esc(t.text)}</p></div></div>`).join("");
    const counter = `<p class="judge-meta">${conv.finished ? `Verdict ready after ${plural(conv.exchanges, "answer")}.` : `Answer ${conv.exchanges + 1} of 3–5. After 3 answers you can ask for a verdict. At 5 answers the verdict comes on its own.`}</p>`;
    let extra = "";
    if (!conv.finished) {
      const need = Math.max(0, 3 - conv.exchanges);
      extra = `<div class="judge-form">
        <label class="judge-label" for="${kind}-judge-input">Your answer</label>
        <textarea id="${kind}-judge-input" class="judge-input" data-judge-input="${kind}" rows="3" maxlength="2000" placeholder="${isRole ? "Type your answer to the judge…" : "Type your answer to the interviewer…"}"></textarea>
        <div class="judge-actions">
          <button class="btn btn-primary" type="button" data-action="${kind}-judge-send">Send answer</button>
          <button class="btn btn-soft" type="button" data-action="${kind}-judge-verdict"${need ? " disabled" : ""}>Get verdict${need ? ` (${need} more)` : ""}</button>
          <button class="btn btn-soft" type="button" data-action="${kind}-judge-reset">Start over</button>
        </div>
      </div>`;
    } else {
      const v = conv.verdict || { summary: "", total: 0, max: 20 };
      extra = `<div class="judge-verdict" role="status">
        <p class="eyebrow">Practice judge verdict</p>
        <p class="judge-verdict-copy">${esc(v.summary)}</p>
        <p class="judge-suggest-note">Suggested rubric total: ${v.total}/${v.max}. The rows below are filled in as a suggestion. Change any row to your own view, then save.</p>
        <div class="judge-actions">
          <button class="btn btn-primary" type="button" data-action="${kind}-judge-rubric">Adjust the suggested score ↑</button>
          <button class="btn btn-soft" type="button" data-action="${kind}-judge-reset">Start a new chat</button>
        </div>
      </div>`;
    }
    body = `<div class="judge-chat" aria-live="polite">${turns}</div>${counter}${extra}`;
  }
  return `<section class="panel judge-panel" id="${kind}-judge">
    <div class="judge-head"><div><p class="eyebrow">Practice judge</p><h2>${title}</h2></div><span class="judge-pill">${label}</span></div>
    <p class="judge-copy">${esc(blurb)}</p>
    ${body}
  </section>`;
}
