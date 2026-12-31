"use strict";

const DATA = window.STUDY_DATA;
const EVENTS = DATA.events;
const EVENTS_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
const STORAGE_KEY = "sprint-hosa-deca-v1";
const APPEARANCE_KEY = "tamarack-appearance";
const THEME_COLORS = { rain: { light: "#1c312c", dark: "#0f1b18" }, deca: { light: "#12233f", dark: "#0b1526" } };

function loadAppearance() {
  const out = { theme: "rain", mode: "light" };
  try {
    const saved = JSON.parse(localStorage.getItem(APPEARANCE_KEY) || "{}") || {};
    if (saved.theme === "rain" || saved.theme === "deca") out.theme = saved.theme;
    if (saved.mode === "light" || saved.mode === "dark" || saved.mode === "system") out.mode = saved.mode;
  } catch (err) { /* storage can be blocked */ }
  return out;
}

let appearance = loadAppearance();

function appearanceDark() {
  if (appearance.mode === "dark") return true;
  if (appearance.mode === "system") return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  return false;
}

function applyAppearance() {
  const dark = appearanceDark();
  const root = document.documentElement;
  root.setAttribute("data-theme", appearance.theme);
  root.setAttribute("data-mode", dark ? "dark" : "light");
  root.setAttribute("data-mode-pref", appearance.mode);
  const meta = document.querySelector('meta[name="theme-color"]');
  const colors = THEME_COLORS[appearance.theme] || THEME_COLORS.rain;
  if (meta) meta.setAttribute("content", colors[dark ? "dark" : "light"]);
}

function saveAppearance() {
  try { localStorage.setItem(APPEARANCE_KEY, JSON.stringify(appearance)); } catch (err) { /* storage can be blocked */ }
}

function setAppearance(patch) {
  appearance = Object.assign({}, appearance, patch);
  saveAppearance();
  applyAppearance();
  render(false);
}

const DAILY_TASKS = [
  { eventId: "medical-assisting", types: ["quiz"], title: "Medical Assisting quick quiz", sub: "10 questions · 5 minutes", href: "#/event/medical-assisting/quiz" },
  { eventId: "biotechnology", types: ["flashcards"], count: 10, title: "Biotech flashcard warm-up", sub: "Review 10 cards · 6 minutes", href: "#/event/biotechnology/flashcards" },
  { eventId: "medical-spelling", types: ["spelling"], title: "Medical spelling drill", sub: "Spell 10 terms · 5 minutes", href: "#/event/medical-spelling/spell" },
  { eventId: "food-marketing", types: ["roleplay", "quiz"], title: "Food Marketing rep", sub: "One role-play or one quiz · 6 minutes", href: "#/event/food-marketing/roleplay" },
  { eventId: "job-interview", types: ["interview"], count: 2, title: "Interview answer practice", sub: "Two answers · 4 minutes", href: "#/event/job-interview/interview" }
];

const EXAM_CONFIGS = {
  "medical-assisting": {
    org: "HOSA", minutes: 60, questions: 50,
    source: "the 2026–27 HOSA Medical Assisting guidelines and standard medical assisting course content",
    topics: [
      { name: "Professionalism", target: 2 },
      { name: "Communication", target: 3 },
      { name: "Anatomy, physiology & terminology", target: 5 },
      { name: "Legal & ethical issues", target: 5 },
      { name: "Office procedures", target: 5 },
      { name: "Insurance & coding", target: 5 },
      { name: "Infection control", target: 5 },
      { name: "Specimens", target: 5 },
      { name: "Diagnostic testing", target: 5 },
      { name: "Clinical procedures & equipment", target: 5 },
      { name: "Physical examinations", target: 5 }
    ]
  },
  "biotechnology": {
    org: "HOSA", minutes: 60, questions: 50,
    source: "the 2026–27 HOSA Biotechnology guidelines and introductory biotechnology course content",
    topics: [
      { name: "Industry practices & careers", target: 2 },
      { name: "Biotechnology in health", target: 2 },
      { name: "Government regulation", target: 2 },
      { name: "Basic laboratory skills", target: 7 },
      { name: "Microbiology & cell culture", target: 6 },
      { name: "DNA structure & analysis", target: 7 },
      { name: "Bacterial transformation", target: 5 },
      { name: "PCR", target: 7 },
      { name: "Protein structure & analysis", target: 7 },
      { name: "Immunological applications", target: 5 }
    ]
  },
  "medical-spelling": {
    org: "HOSA", minutes: 60, questions: 50,
    source: "the 2026–27 HOSA Medical Spelling guidelines, Taber's Cyclopedic Medical Dictionary, and standard medical terminology",
    topics: [
      { name: "Word roots & combining forms", target: 12 },
      { name: "Prefixes", target: 7 },
      { name: "Suffixes", target: 10 },
      { name: "Spelling rules & patterns", target: 6 },
      { name: "Definition matching", target: 8 },
      { name: "Whole medical terms", target: 7 }
    ]
  },
  "food-marketing": {
    org: "DECA", minutes: 75, questions: 100, timeChoices: [60, 75],
    source: "the DECA Food Marketing series blueprint and standard marketing course content",
    topics: [
      { name: "Marketing information & research", target: 12 },
      { name: "Product & service management", target: 12 },
      { name: "Promotion & digital marketing", target: 11 },
      { name: "Selling & customer relations", target: 12 },
      { name: "Pricing & financial analysis", target: 10 },
      { name: "Channels, supply chain & operations", target: 12 },
      { name: "Market planning & economics", target: 11 },
      { name: "Business law, ethics & entrepreneurship", target: 8 },
      { name: "Professional development & emotional intelligence", target: 12 }
    ]
  }
};

const FRAMES = {
  star: { note: "Use STAR: one line of context, then most of your words on your own actions and the result.", fields: [["s", "S", "Situation"], ["t", "T", "Task"], ["a", "A", "Action"], ["r", "R", "Result"]] },
  pitch: { note: "Use three beats: Present, Proof, Plan. Keep it under 60 seconds.", fields: [["s", "1", "Present"], ["t", "2", "Proof"], ["a", "3", "Plan"], ["r", "4", "Result to remember"]] },
  situational: { note: "Show your first step, your reasoning, and the outcome you want.", fields: [["s", "S", "Situation read"], ["t", "R", "Your response"], ["a", "W", "Why it works"], ["r", "O", "Outcome"]] },
  personal: { note: "Make one clear point, prove it, connect it to the role, and close.", fields: [["s", "1", "Main point"], ["t", "2", "Evidence"], ["a", "3", "Connection to role"], ["r", "4", "Close"]] }
};

function freshState() {
  return {
    name: "",
    dates: {},
    cardsKnown: {},
    quizBest: {},
    examBest: {},
    spellBest: {},
    roleReps: 0,
    roleDone: [],
    interviewDone: [],
    skillChecks: {},
    roleNotes: {},
    interviewNotes: {},
    cardReview: {},
    examAttempts: [],
    missedCards: null,
    roleHistory: [],
    interviewHistory: [],
    dailyCards: { date: "", count: 0 },
    dailyQuestions: { date: "", count: 0 },
    goalDays: [],
    plan: { hosaDate: "", decaDate: "", minutes: 25, daysPerWeek: 5, cardGoal: 10, questionGoal: 10, speechRate: "normal" },
    planChecks: { date: "", keys: [] },
    wins: { date: "", keys: [] },
    sessions: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    return Object.assign(freshState(), JSON.parse(raw));
  } catch (err) {
    return freshState();
  }
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) { /* storage can be blocked */ }
}

function freshRuntime() {
  return { deck: {}, quiz: {}, roleScenario: {}, timer: null, iTimer: null, interviewQuestionId: null, spell: null, spellMode: "read", exam: null, examMinutes: {}, examTopicChoice: {}, examAttemptId: null, qotdRevealDate: "", skillFilter: {}, roleRubric: null, roleLogged: false, interviewRubric: null, interviewLogged: false, roleJudge: null, interviewJudge: null, review: null, missedDeck: null, searchQuery: "", searchIndex: null, scrollTarget: "", questionPreview: null, speech: { status: "idle", retries: 0, key: "", watchdog: null, replaceTimer: null, active: false, utterance: null } };
}

let state = loadState();
let runtime = freshRuntime();

function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}
function pad2(n) { return String(n).padStart(2, "0"); }
function todayKey() { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function parseDateKey(key) { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d); }
function daysUntil(key) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((parseDateKey(key) - start) / 86400000);
}
function prettyDate(key) {
  try { return parseDateKey(key).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); } catch (err) { return key; }
}
function relativeDay(key) {
  if (key === todayKey()) return "Today";
  const y = new Date(); y.setDate(y.getDate() - 1);
  const yKey = `${y.getFullYear()}-${pad2(y.getMonth() + 1)}-${pad2(y.getDate())}`;
  if (key === yKey) return "Yesterday";
  return prettyDate(key);
}
function clock(seconds) { const s = Math.max(0, Math.round(seconds)); return `${Math.floor(s / 60)}:${pad2(s % 60)}`; }
function shuffle(list) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function greeting() { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; }
function plural(n, word) { return `${n} ${word}${n === 1 ? "" : "s"}`; }
function addDaysKey(key, days) {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function prefersReducedMotion() {
  return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

/* Spaced review: 1, 3, 7, 16, 35 days after a card is marked known. */
const REVIEW_INTERVALS = [1, 3, 7, 16, 35];

function ensureReviewSchedule() {
  if (!isPlainObject(state.cardReview)) state.cardReview = {};
  let changed = false;
  EVENTS.forEach((ev) => {
    if (!isPlainObject(state.cardReview[ev.id])) { state.cardReview[ev.id] = {}; changed = true; }
    const map = state.cardReview[ev.id];
    (state.cardsKnown[ev.id] || []).forEach((i) => {
      if (!map[i]) { map[i] = { box: 1, due: todayKey(), last: "" }; changed = true; }
    });
  });
  if (changed) saveState();
}

function reviewSummary() {
  ensureReviewSchedule();
  const today = todayKey();
  let due = 0, learning = 0, scheduled = 0, newCards = 0;
  const perEvent = EVENTS.map((ev) => {
    const map = state.cardReview[ev.id] || {};
    let evDue = 0, evLearning = 0, evScheduled = 0;
    Object.keys(map).forEach((k) => {
      const entry = map[k];
      const idx = Number(k);
      if (!entry || !(idx >= 0 && idx < ev.flashcards.length)) return;
      if (entry.box === 0) evLearning += 1;
      if (entry.due && entry.due <= today) evDue += 1;
      else evScheduled += 1;
    });
    const seen = Object.keys(map).length;
    const evNew = Math.max(0, ev.flashcards.length - seen);
    due += evDue; learning += evLearning; scheduled += evScheduled; newCards += evNew;
    return { ev, due: evDue, learning: evLearning, scheduled: evScheduled, new: evNew, total: ev.flashcards.length };
  });
  return { due, learning, scheduled, newCards, perEvent };
}

function gradeCard(ev, cardIndex, known) {
  ensureReviewSchedule();
  const set = new Set(state.cardsKnown[ev.id] || []);
  if (known) set.add(cardIndex); else set.delete(cardIndex);
  state.cardsKnown[ev.id] = Array.from(set).sort((a, b) => a - b);
  const map = state.cardReview[ev.id] || (state.cardReview[ev.id] = {});
  const prev = map[cardIndex];
  if (known) {
    const box = prev ? Math.min(REVIEW_INTERVALS.length, Math.max(0, prev.box || 0) + 1) : 1;
    map[cardIndex] = { box, due: addDaysKey(todayKey(), REVIEW_INTERVALS[box - 1] || 1), last: todayKey() };
  } else {
    map[cardIndex] = { box: 0, due: todayKey(), last: todayKey() };
  }
  return map[cardIndex];
}

function buildReviewQueue(mode) {
  ensureReviewSchedule();
  const today = todayKey();
  if (mode === "new") {
    const fresh = [];
    EVENTS.forEach((ev) => {
      const map = state.cardReview[ev.id] || {};
      ev.flashcards.forEach((_, i) => { if (!map[i]) fresh.push({ eventId: ev.id, cardIndex: i }); });
    });
    return shuffle(fresh).slice(0, 10);
  }
  const due = [];
  EVENTS.forEach((ev) => {
    const map = state.cardReview[ev.id] || {};
    Object.keys(map).forEach((k) => {
      const entry = map[k];
      const idx = Number(k);
      if (!entry || !(idx >= 0 && idx < ev.flashcards.length)) return;
      if (entry.due && entry.due <= today) due.push({ eventId: ev.id, cardIndex: idx, due: entry.due });
    });
  });
  due.sort((a, b) => String(a.due).localeCompare(String(b.due)));
  return due;
}

function startReview(mode) {
  let queue = buildReviewQueue(mode === "new" ? "new" : "due");
  if (!queue.length && mode !== "new") queue = buildReviewQueue("new");
  if (!queue.length) {
    showToast("No cards to review yet. Mark a few cards in any flashcard deck.");
    return;
  }
  runtime.review = { queue, total: queue.length, done: 0, known: 0, learning: 0, requeued: 0, flipped: false, finished: false };
  if (location.hash === "#/review/session") render(true);
  else location.hash = "#/review/session";
}

function answerReview(known) {
  const rv = runtime.review;
  if (!rv || rv.finished || !rv.queue.length) return;
  const item = rv.queue.shift();
  const ev = EVENTS_BY_ID[item.eventId];
  if (!ev) return;
  gradeCard(ev, item.cardIndex, known);
  rv.done += 1;
  if (known) {
    rv.known += 1;
  } else {
    rv.learning += 1;
    if (!item.requeued && rv.requeued < 20) {
      rv.queue.push({ eventId: item.eventId, cardIndex: item.cardIndex, requeued: true });
      rv.requeued += 1;
    }
  }
  rv.flipped = false;
  if (!rv.queue.length) {
    rv.finished = true;
    logSession("review", "review", `Spaced review · ${rv.known} of ${rv.total} easy`);
  }
  render(false);
  scrollToSelector(rv.finished ? ".tool-shell" : ".flashcard", rv.finished ? "start" : "nearest");
}

function animateNumbers(root) {
  if (prefersReducedMotion()) return;
  root.querySelectorAll("[data-count-to]").forEach((el) => {
    const to = Number(el.dataset.countTo);
    if (!Number.isFinite(to)) return;
    const den = el.dataset.countDen != null ? Number(el.dataset.countDen) : null;
    const suffix = el.dataset.countSuffix || "";
    const format = (v) => (den != null ? `${v}/${den}` : `${v}${suffix}`);
    const start = performance.now();
    const dur = 700;
    const step = (now) => {
      if (!el.isConnected) return;
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = format(Math.round(to * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  root.querySelectorAll("[data-ring-to]").forEach((el) => {
    const to = Number(el.dataset.ringTo);
    if (!Number.isFinite(to)) return;
    el.style.setProperty("--p", "0");
    const start = performance.now();
    const dur = 760;
    const step = (now) => {
      if (!el.isConnected) return;
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.style.setProperty("--p", String(Math.round(to * eased)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

function dateChip(ev) {
  const key = state.dates[ev.id];
  if (!key) return "";
  const d = daysUntil(key);
  if (d < 0) return "Date passed";
  if (d === 0) return "Event is today";
  return d === 1 ? "1 day to go" : `${d} days to go`;
}

function ensureEvent(id) { return EVENTS_BY_ID[id]; }

function getTaskInfo(task) {
  const today = todayKey();
  const isCardTask = task.types.length === 1 && task.types[0] === "flashcards";
  const count = isCardTask
    ? (state.dailyCards && state.dailyCards.date === today ? state.dailyCards.count : 0)
    : state.sessions.filter((s) => s.date === today && s.eventId === task.eventId && task.types.includes(s.type)).length;
  const needed = task.count || 1;
  return { count, needed, done: count >= needed, partial: count > 0 && count < needed };
}

function deckTimeLabel(total) {
  if (total >= 45) return "about 1 hour";
  if (total >= 25) return "about 30 minutes";
  return "about 10 minutes";
}

function todayReps() {
  return DAILY_TASKS.reduce((sum, task) => sum + (getTaskInfo(task).done ? 1 : 0), 0);
}

const CARD_GOALS = [5, 10, 15, 20, 30];
const PLAN_MINUTES = [10, 15, 20, 30, 45, 60];
const SPEECH_RATES = { slow: { label: "Slow", rate: 0.6 }, normal: { label: "Normal", rate: 0.8 }, fast: { label: "Fast", rate: 1.0 } };
const RUBRIC_SCORES = [1, 2, 3, 4];
const RUBRIC_SCORE_LABELS = { 1: "Needs work", 2: "Okay", 3: "Strong", 4: "Excellent" };
const ROLE_RUBRIC = [
  { key: "opening", label: "Opening", strong: "Greet the judge, name your role, and state your goal in one clear sentence." },
  { key: "questions", label: "Questions asked", strong: "Ask the judge at least two useful questions about the market, the customer, or the budget." },
  { key: "solution", label: "Solution", strong: "Give two or three ideas that fit the target customer. Add a number or a way to measure each one." },
  { key: "closing", label: "Closing", strong: "Sum up your plan in one line, ask for questions, and thank the judge." },
  { key: "professionalism", label: "Professionalism", strong: "Stay in role the whole time. Keep a steady pace, a clear voice, and confident posture." }
];
const INTERVIEW_RUBRIC = [
  { key: "opening", label: "Opening", strong: "Open with a clear first sentence that answers the question. Do not warm up with filler." },
  { key: "examples", label: "Examples and proof", strong: "Back each claim with one quick, real example from school, work, or activities." },
  { key: "structure", label: "Structure", strong: "Follow the frame for this question type. Keep the situation short and spend most words on your actions." },
  { key: "closing", label: "Closing", strong: "End with a clear result or lesson, and link it back to the role." },
  { key: "professionalism", label: "Professionalism", strong: "Keep steady eye contact, a calm pace, and a firm finish. Stay inside the 90-second limit." }
];
function rubricMax(rubric) { return rubric.length * 4; }
function rubricKeys(rubric) { return rubric.map((it) => it.key); }
function newRubricId() { return "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function planSettings() {
  const p = isPlainObject(state.plan) ? state.plan : {};
  const minutes = PLAN_MINUTES.includes(Number(p.minutes)) ? Number(p.minutes) : 25;
  const cardGoal = CARD_GOALS.includes(Number(p.cardGoal)) ? Number(p.cardGoal) : 10;
  const daysPerWeek = [3, 4, 5, 6, 7].includes(Number(p.daysPerWeek)) ? Number(p.daysPerWeek) : 5;
  const questionGoal = [5, 10, 15, 20, 25].includes(Number(p.questionGoal)) ? Number(p.questionGoal) : 10;
  const speechRate = SPEECH_RATES[p.speechRate] ? p.speechRate : "normal";
  return { hosaDate: typeof p.hosaDate === "string" ? p.hosaDate : "", decaDate: typeof p.decaDate === "string" ? p.decaDate : "", minutes, daysPerWeek, cardGoal, questionGoal, speechRate };
}
function dailyCardCount() {
  return state.dailyCards && state.dailyCards.date === todayKey() ? state.dailyCards.count : 0;
}
function dailyQuestionCount() {
  return state.dailyQuestions && state.dailyQuestions.date === todayKey() ? state.dailyQuestions.count : 0;
}
function countQuestionAnswered() {
  const today = todayKey();
  if (!state.dailyQuestions || state.dailyQuestions.date !== today) state.dailyQuestions = { date: today, count: 0 };
  state.dailyQuestions.count += 1;
  maybeRecordDailyGoal();
  const plan = planSettings();
  if (dailyQuestionCount() >= plan.questionGoal && dailyCardCount() >= plan.cardGoal && recordWin("fullGoal")) showToast(`Daily goal hit: ${plan.cardGoal} cards and ${plan.questionGoal} questions. Small win.`);
  saveState();
}
function maybeRecordDailyGoal() {
  const p = planSettings();
  if (dailyCardCount() < p.cardGoal || dailyQuestionCount() < p.questionGoal) return;
  if (!Array.isArray(state.goalDays)) state.goalDays = [];
  if (!state.goalDays.includes(todayKey())) state.goalDays.push(todayKey());
  state.goalDays = state.goalDays.slice(-60);
}
function goalDaysThisWeek() {
  const edge = new Date(); edge.setHours(0, 0, 0, 0); edge.setDate(edge.getDate() - 6);
  const start = `${edge.getFullYear()}-${pad2(edge.getMonth() + 1)}-${pad2(edge.getDate())}`;
  return (state.goalDays || []).filter((d) => d >= start && d <= todayKey()).length;
}
function recordWin(key) {
  const today = todayKey();
  if (!isPlainObject(state.wins) || state.wins.date !== today) state.wins = { date: today, keys: [] };
  if (!Array.isArray(state.wins.keys)) state.wins.keys = [];
  if (state.wins.keys.includes(key)) return false;
  state.wins.keys.push(key);
  saveState();
  return true;
}
function speechRateValue() {
  return (SPEECH_RATES[planSettings().speechRate] || SPEECH_RATES.normal).rate;
}

function streakDays() {
  const days = new Set(state.sessions.filter((s) => s.type === "exam" || s.type === "review").map((s) => s.date));
  if (!days.size) return 0;
  const cursor = new Date();
  const toKey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  if (!days.has(toKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (days.has(toKey(cursor))) { count++; cursor.setDate(cursor.getDate() - 1); }
  return count;
}

function toolScore(ev) {
  if (!ev.tool) return 0;
  if (ev.tool === "roleplay") return Math.min(1, (state.roleReps || 0) / 3);
  if (ev.tool === "spelling") { const b = state.spellBest[ev.id]; return b && b.total ? b.score / b.total : 0; }
  if (ev.tool === "interview") return Math.min(1, (state.interviewDone || []).length / 6);
  return 0;
}

function getMastery(ev) {
  const quiz = state.quizBest[ev.id];
  const quizPct = quiz && quiz.total ? quiz.score / quiz.total : 0;
  const cardsPct = ev.flashcards.length ? Math.min(1, (state.cardsKnown[ev.id] || []).length / ev.flashcards.length) : 0;
  const cfg = EXAM_CONFIGS[ev.id];
  const exam = state.examBest[ev.id];
  const examPct = exam && exam.total ? exam.score / exam.total : 0;
  if (!ev.tool) {
    if (cfg) return Math.round(quizPct * 25 + cardsPct * 25 + examPct * 50);
    return Math.round(quizPct * 60 + cardsPct * 40);
  }
  if (cfg) return Math.round(quizPct * 20 + cardsPct * 25 + examPct * 35 + toolScore(ev) * 20);
  return Math.round(quizPct * 50 + cardsPct * 30 + toolScore(ev) * 20);
}

function overallReadiness() {
  if (!EVENTS.length) return 0;
  return Math.round(EVENTS.reduce((sum, ev) => sum + getMastery(ev), 0) / EVENTS.length);
}

function getNearestEvent() {
  let best = null;
  EVENTS.forEach((ev) => {
    const key = state.dates[ev.id];
    if (!key) return;
    const d = daysUntil(key);
    if (d >= 0 && (!best || d < best.days)) best = { ev, days: d };
  });
  return best;
}

function logSession(eventId, type, label) {
  state.sessions.push({ date: todayKey(), ts: Date.now(), eventId, type, label });
  if (state.sessions.length > 200) state.sessions = state.sessions.slice(-200);
  saveState();
}

function parseRoute() {
  const raw = (location.hash || "#/today").replace(/^#\/?/, "");
  const parts = raw.split("/").filter(Boolean).map(decodeURIComponent);
  if (parts[0] === "plan") return { name: "plan" };
  if (parts[0] === "progress") return { name: "progress" };
  if (parts[0] === "review") return { name: "review", tab: parts[1] === "session" ? "session" : parts[1] === "missed" ? "missed" : "home" };
  if (parts[0] === "search") return { name: "search" };
  if (parts[0] === "event") {
    const ev = EVENTS_BY_ID[parts[1]];
    if (ev) {
      const tabs = ["overview", "flashcards", "quiz"];
      if (EXAM_CONFIGS[ev.id]) tabs.push("mock");
      const toolTab = ev.tool === "roleplay" ? "roleplay" : ev.tool === "interview" ? "interview" : ev.tool === "spelling" ? "spell" : null;
      if (toolTab) tabs.push(toolTab);
      if (EXAM_CONFIGS[ev.id] && parts[2] === "review") return { name: "event", eventId: ev.id, tab: "review", attemptId: parts[3] || "" };
      const tab = tabs.includes(parts[2]) ? parts[2] : "overview";
      return { name: "event", eventId: ev.id, tab };
    }
  }
  return { name: "today" };
}

function tabLabel(ev, tab) {
  if (tab === "overview") return "Overview";
  if (tab === "flashcards") return "Flashcards";
  if (tab === "quiz") return "Quiz";
  if (tab === "mock") return "Mock exam";
  if (tab === "review") return "Exam review";
  return ev.toolLabel || "Practice";
}

function renderSidebar(route) {
  const root = document.getElementById("sidebar-root");
  const reps = todayReps();
  const nearest = getNearestEvent();
  const review = reviewSummary();
  const navLink = (ev) => {
    const active = route.name === "event" && route.eventId === ev.id;
    return `<a class="nav-link${active ? " active" : ""}" href="#/event/${ev.id}/overview"${active ? ' aria-current="page"' : ""}><span class="nav-emoji">${ev.emoji}</span><span>${esc(ev.name)}</span><span class="nav-badge">${getMastery(ev)}%</span></a>`;
  };
  let nextCard = "";
  if (nearest) {
    const when = nearest.days === 0 ? "Today" : nearest.days === 1 ? "1 day" : `${nearest.days} days`;
    nextCard = `<div class="side-card"><strong>Next up</strong><span class="side-big">${when}</span><div style="margin-top:4px">${esc(nearest.ev.name)}</div><div style="margin-top:8px"><a href="#/progress">Change dates</a></div></div>`;
  } else {
    nextCard = `<div class="side-card"><strong>Make it personal</strong>Add your event dates and see your countdown.<div style="margin-top:8px"><a href="#/progress">Set up your dates</a></div></div>`;
  }
  root.innerHTML = `
    <aside class="sidebar" id="sidebar" aria-label="Main navigation">
      <button class="side-close" type="button" data-action="close-sidebar" aria-label="Close menu">✕</button>
      <a class="brand" href="#/today">
        <span class="brand-mark" aria-hidden="true"><svg class="brand-tree" viewBox="0 0 32 32" focusable="false"><path d="M16 3 20.6 10.5H17.7L23.8 17.3H19.6L26.8 24.7H17.3V29.4H14.7V24.7H5.2L12.4 17.3H8.2L14.3 10.5H11.4Z" fill="currentColor" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg></span>
        <span><span class="brand-name">Tamarack</span><span class="brand-sub">HOSA × DECA prep</span></span>
      </a>
      <a class="side-search" href="#/search"><span aria-hidden="true">🔍</span><span>Search events, cards, questions</span></a>
      <nav class="nav">
        <a class="nav-link${route.name === "today" ? " active" : ""}" href="#/today"${route.name === "today" ? ' aria-current="page"' : ""}><span class="nav-emoji">🏠</span><span>Today</span></a>
        <a class="nav-link${route.name === "review" ? " active" : ""}" href="#/review"${route.name === "review" ? ' aria-current="page"' : ""}><span class="nav-emoji">🔁</span><span>Review</span><span class="nav-badge">${review.due ? `${review.due} due` : "0 due"}</span></a>
        <div class="nav-label">HOSA</div>
        ${EVENTS.filter((e) => e.org === "HOSA").map(navLink).join("")}
        <div class="nav-label">DECA</div>
        ${EVENTS.filter((e) => e.org === "DECA").map(navLink).join("")}
        <div class="nav-label">Track it</div>
        <a class="nav-link${route.name === "plan" ? " active" : ""}" href="#/plan"${route.name === "plan" ? ' aria-current="page"' : ""}><span class="nav-emoji">🗓</span><span>Study plan</span></a>
        <a class="nav-link${route.name === "progress" ? " active" : ""}" href="#/progress"${route.name === "progress" ? ' aria-current="page"' : ""}><span class="nav-emoji">📈</span><span>Progress</span></a>
      </nav>
      <div class="side-foot">
        ${nextCard}
        <div class="side-progress"><span>Today</span><div class="bar"><span style="width:${reps * 20}%"></span></div><span>${reps}/5</span></div>
        <div class="side-brand">Tamarack · HOSA × DECA prep</div>
      </div>
    </aside>`;
}

function homeTaskRow(task) {
  const ev = EVENTS_BY_ID[task.eventId];
  const info = getTaskInfo(task);
  let sub = task.sub;
  if (info.partial) sub = `${info.count} of ${info.needed} done today · ${task.sub}`;
  return `<div class="task-item${info.done ? " done" : ""}" style="--task-soft:${ev.accentSoft}">
    <div class="task-icon" aria-hidden="true">${ev.emoji}</div>
    <div class="task-copy"><span class="task-title">${esc(task.title)}</span><span class="task-sub">${esc(sub)}</span></div>
    ${info.done ? '<span class="done-chip">✓ Done</span>' : `<a class="task-cta" href="${task.href}">Start →</a>`}
  </div>`;
}

function homeEventCard(ev) {
  const mastery = getMastery(ev);
  const known = (state.cardsKnown[ev.id] || []).length;
  const quiz = state.quizBest[ev.id];
  const mock = state.examBest[ev.id];
  const chip = dateChip(ev);
  return `<a class="event-card" href="#/event/${ev.id}/overview" style="--accent:${ev.accent};--accent-soft:${ev.accentSoft};--accent-ink:${ev.accentInk}">
    <div class="event-top">
      <div class="event-emoji" aria-hidden="true">${ev.emoji}</div>
      <div class="event-top-right"><span class="org-chip">${esc(ev.org)}</span>${chip ? `<span class="countdown-chip">${esc(chip)}</span>` : ""}</div>
    </div>
    <h3 class="event-name">${esc(ev.name)}</h3>
    <p class="event-tagline">${esc(ev.tagline)}</p>
    <div class="event-foot">
      <div class="event-meta"><span>${known}/${ev.flashcards.length} cards${mock ? ` · mock ${mock.score}/${mock.total}` : quiz ? ` · quiz ${quiz.score}/${quiz.total}` : ""}</span><span class="event-arrow" aria-hidden="true">→</span></div>
      <div class="bar" aria-label="${mastery}% mastery"><span style="width:${mastery}%"></span></div>
    </div>
  </a>`;
}

function renderHome() {
  const reps = todayReps();
  const streak = streakDays();
  const overall = overallReadiness();
  const review = reviewSummary();
  const name = state.name ? `, ${esc(state.name)}` : "";
  const plan = planSettings();
  const cardToday = dailyCardCount();
  const questionToday = dailyQuestionCount();
  const goalPct = Math.min(100, Math.round(((Math.min(cardToday, plan.cardGoal) / plan.cardGoal) + (Math.min(questionToday, plan.questionGoal) / plan.questionGoal)) * 50));
  const studyPlan = buildPlanItems();
  const goalDays = goalDaysThisWeek();
  const hosaCountdown = plan.hosaDate ? daysUntil(plan.hosaDate) : null;
  const decaCountdown = plan.decaDate ? daysUntil(plan.decaDate) : null;
  const countdowns = [hosaCountdown, decaCountdown].filter((d) => d != null && d >= 0);
  const countdownText = countdowns.length ? `${Math.min(...countdowns)} days to your next conference` : "Set a conference date to start your countdown";
  return `
    <section class="hero">
      <div class="hero-copy">
        <span class="hero-kicker">✦ ${greeting()}${name}</span>
        <h1>Small reps.<br><em>Big wins.</em></h1>
        <p>Your personal prep space for HOSA and DECA. Pick an event, do one focused rep, and watch your readiness grow.</p>
        <div class="hero-actions">
          <a class="btn btn-lime" href="#/event/medical-assisting/quiz">Start a 10-question quiz</a>
          <button class="btn btn-outline-light" type="button" data-action="scroll-plan">See today's plan</button>
        </div>
      </div>
      <div class="hero-side">
        <div class="ring on-dark" data-ring-to="${reps * 20}" style="--p:${reps * 20};--ring-size:166px" role="img" aria-label="${reps} of 5 daily reps done">
          <div class="ring-content"><span class="ring-value" data-count-to="${reps}" data-count-den="5">${reps}/5</span><span class="ring-label">reps today</span></div>
        </div>
        <div>
          <span class="streak-chip" data-streak="${streak}" title="Days in a row with a review session or a mock exam">🔥 ${streak ? `${plural(streak, "day")} streak` : "0-day streak"}</span>
          <div class="hero-side-copy" style="margin-top:9px">Streak counts days in a row with a review or a mock exam. One rep per event. Five small wins make a full day.</div>
        </div>
      </div>
    </section>

    <section class="panel card-goal-strip${cardToday >= plan.cardGoal && questionToday >= plan.questionGoal ? " goal-hit" : ""}" aria-label="Daily study goal">
      <div class="card-goal-copy">
        <p class="eyebrow">Daily goal · ${esc(countdownText)}</p>
        <h2>${cardToday}/${plan.cardGoal} cards · ${questionToday}/${plan.questionGoal} questions${cardToday >= plan.cardGoal && questionToday >= plan.questionGoal ? `<span class="goal-win">✓ Goal hit</span>` : ""}</h2>
        <div class="bar card-goal-bar" role="img" aria-label="${goalPct}% of daily study goal"><span style="width:${goalPct}%"></span></div>
        <p class="setup-note">Goal days this week: ${goalDays}/7. Missed days do not reset it.</p>
      </div>
      <div class="goal-options" role="group" aria-label="Cards per day">
        ${CARD_GOALS.map((g) => `<button class="goal-option${g === plan.cardGoal ? " active" : ""}" type="button" data-action="set-card-goal" data-value="${g}" aria-pressed="${g === plan.cardGoal}">${g}</button>`).join("")}
      </div>
      <div class="goal-options" role="group" aria-label="Questions per day">
        ${[5, 10, 15, 20, 25].map((g) => `<button class="goal-option${g === plan.questionGoal ? " active" : ""}" type="button" data-action="set-question-goal" data-value="${g}" aria-pressed="${g === plan.questionGoal}">${g} Q</button>`).join("")}
      </div>
      <a class="card-goal-link" href="#/plan">Open study plan →</a>
    </section>

    ${renderQuestionOfTheDay()}

    ${(() => { const missed = missedActiveCount(); return `<section class="panel today-missed-strip"><div><p class="eyebrow">Missed-question deck</p><h2>${missed ? `${plural(missed, "question")} to retry` : "Missed deck clear"}</h2><p>${missed ? "Questions from your timed tests are mixed across banks. Get each one right twice to clear it." : "Miss a question in a timed test and it will appear here."}</p></div><span class="pill today-missed-count">${missed}</span>${missed ? `<a class="btn btn-primary btn-sm" href="#/review/missed">Retry missed questions →</a>` : `<a class="btn btn-soft btn-sm" href="#/review/missed">Open missed deck</a>`}</section>`; })()}

    <div class="section-head">
      <div><p class="eyebrow">Your lineup</p><h2 class="section-title">Five events. One game plan.</h2><p class="section-sub">Every event has a playbook, flashcards, and a quiz. Written events add a full-length mock exam, and DECA events add a timed practice room.</p></div>
      <a class="section-link" href="#/progress">View progress →</a>
    </div>
    <section class="event-grid" aria-label="Your events">
      ${EVENTS.map(homeEventCard).join("")}
      <a class="progress-card" href="#/progress">
        <div class="progress-card-top"><span class="eyebrow">Overall readiness</span></div>
        <div class="ring on-dark" data-ring-to="${overall}" style="--p:${overall};--ring-size:84px;--ring-color:var(--lime)">
          <div class="ring-content"><span class="ring-value" data-count-to="${overall}" data-count-suffix="%" style="font-size:25px">${overall}%</span></div>
        </div>
        <div><h3>See the whole picture.</h3><p>Mastery, quiz scores, practice reps, and recent activity.</p></div>
        <span class="progress-card-link">Open progress →</span>
      </a>
    </section>

    <section class="panel review-strip" aria-label="Spaced review">
      <div class="review-strip-copy">
        <p class="eyebrow">Spaced review</p>
        <h2>${review.due ? `${plural(review.due, "card")} due today` : "Review queue is clear"}</h2>
        <p>${review.due ? "Do your due cards now. Each known card moves further out, so you review less over time." : "Cards come back on schedule. You can still learn new cards now."}</p>
      </div>
      <div class="review-strip-actions">
        <a class="btn btn-primary" href="#/review">${review.due ? `Start review · ${review.due} due` : "Open review"} →</a>
        <span class="pill">${review.scheduled} scheduled · ${review.newCards} new</span>
      </div>
    </section>

    <div class="section-head" id="daily-plan">
      <div><p class="eyebrow">Today's game plan</p><h2 class="section-title">A few minutes each. That is it.</h2><p class="section-sub">Do them in any order. Each finished rep checks itself off and builds your streak.</p></div>
      <span class="plan-head-count">${studyPlan.items.filter((it) => it.done).length} of ${studyPlan.items.length} done today</span>
    </div>
    <section class="home-two-col">
      <div class="panel">
        <div class="plan-list">${studyPlan.items.map((it) => `<div class="plan-item${it.done ? " done" : ""}">${it.auto ? `<span class="check-box plan-box" aria-hidden="true">${it.done ? "✓" : ""}</span>` : `<button class="plan-check-btn" type="button" data-action="toggle-plan" data-plan-key="${esc(it.key)}" aria-pressed="${it.done}" aria-label="Mark ${esc(it.title)} as done"><span class="check-box" aria-hidden="true">${it.done ? "✓" : ""}</span></button>`}<div class="plan-copy"><strong>${esc(it.title)}</strong><span>${esc(it.sub)}</span></div>${it.done ? '<span class="done-chip">✓ Done</span>' : `<a class="task-cta" href="${it.href}">Start →</a>`}</div>`).join("")}</div>
      </div>
      <aside class="panel">
        <p class="eyebrow">The Tamarack loop</p>
        <h2>Learn. Recall. Perform.</h2>
        <p class="loop-intro" style="margin-top:8px">Each event follows the same simple loop, so you always know your next step.</p>
        <div class="loop-step"><span class="loop-num">1</span><div><strong>Learn the playbook</strong><span>Read the format, blueprint, and high-yield notes in Overview.</span></div></div>
        <div class="loop-step"><span class="loop-num">2</span><div><strong>Recall it fast</strong><span>Flip flashcards and take the quiz until the basics are automatic.</span></div></div>
        <div class="loop-step"><span class="loop-num">3</span><div><strong>Perform under time</strong><span>Take the timed mock exam for written events, then sharpen your role-play, interview, and spelling skills.</span></div></div>
        <div class="loop-cta"><a class="btn btn-soft btn-block" href="#/progress">Open my progress</a></div>
      </aside>
    </section>`;
}

function slugSkill(value) {
  return String(value || "skill").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "skill";
}

function eventSkillItems(ev) {
  if (ev.checklist && Array.isArray(ev.checklist.items) && ev.checklist.items.length) return ev.checklist.items;
  if (Array.isArray(ev.skills) && ev.skills.length) return ev.skills.map((it) => ({ key: slugSkill(it.label), label: it.label, detail: it.detail }));
  const rubric = ev.tool === "roleplay" ? ROLE_RUBRIC : ev.tool === "interview" ? INTERVIEW_RUBRIC : [];
  return rubric.map((it) => ({ key: it.key, label: it.label, detail: it.strong }));
}

function skillRating(eventId, key) {
  const src = state.skillChecks && state.skillChecks[eventId];
  if (isPlainObject(src) && ["notyet", "shaky", "solid"].includes(src[key])) return src[key];
  return Array.isArray(src) && src.includes(key) ? "solid" : "notyet";
}

function skillReadiness(ev) {
  const items = eventSkillItems(ev);
  if (!items.length) return 0;
  const score = items.reduce((sum, it) => sum + ({ notyet: 0, shaky: 50, solid: 100 }[skillRating(ev.id, it.key)] || 0), 0);
  return Math.round(score / items.length);
}

function renderSkillChecklist(ev) {
  const items = eventSkillItems(ev);
  if (!items.length) return "";
  const shakyOnly = !!(runtime.skillFilter && runtime.skillFilter[ev.id]);
  const filtered = shakyOnly ? items.filter((it) => skillRating(ev.id, it.key) === "shaky") : items;
  const ready = skillReadiness(ev);
  const rated = items.filter((it) => skillRating(ev.id, it.key) !== "notyet").length;
  const title = ev.checklist && ev.checklist.title ? ev.checklist.title : `${ev.name} skill checklist`;
  const note = ev.checklist && ev.checklist.note ? ev.checklist.note : "Use the scoring guidance already in this event as a practice checklist. Rate each item honestly.";
  return `<section class="panel checklist-panel skill-check-panel">
    <div class="checklist-head"><div><p class="eyebrow">Self-rated skills</p><h2>${esc(title)}</h2><p class="section-sub">${esc(note)}</p></div>
      <div class="skill-readiness" role="img" aria-label="${ready}% skill readiness"><div class="ring" style="--p:${ready};--ring-size:76px"><div class="ring-content"><span class="ring-value">${ready}%</span><span class="ring-label">solid</span></div></div><span>${rated}/${items.length} rated</span></div>
    </div>
    <div class="skill-filter-row"><span class="tiny">Filter checklist</span><button class="btn btn-soft btn-sm" type="button" data-action="skill-filter-shaky" data-event-id="${ev.id}" aria-pressed="${shakyOnly}">${shakyOnly ? "Showing shaky · Show all" : "Show shaky only"}</button></div>
    <div class="skill-rating-list">${filtered.length ? filtered.map((it) => { const rating = skillRating(ev.id, it.key); return `<div class="skill-rating-row" data-skill-state="${rating}"><div class="check-copy"><strong>${esc(it.label)}</strong><span>${esc(it.detail)}</span></div><label class="skill-rating-field"><span class="sr-only">Self-rating for ${esc(it.label)}</span><select data-skill-rating data-event-id="${ev.id}" data-skill-key="${esc(it.key)}" aria-label="Self-rating for ${esc(it.label)}"><option value="notyet"${rating === "notyet" ? " selected" : ""}>Not yet</option><option value="shaky"${rating === "shaky" ? " selected" : ""}>Shaky</option><option value="solid"${rating === "solid" ? " selected" : ""}>Solid</option></select></label></div>`; }).join("") : `<p class="activity-empty">No shaky skills right now. Choose Show all to review the full checklist.</p>`}</div>
  </section>`;
}

function renderOverview(ev) {
  const toolTab = ev.tool === "roleplay" ? "roleplay" : ev.tool === "interview" ? "interview" : ev.tool === "spelling" ? "spell" : null;
  const examCfg = EXAM_CONFIGS[ev.id];
  const checklistHtml = renderSkillChecklist(ev);
  const topicHtml = ev.topics.map((t) => `
    <div class="topic">
      <div class="topic-top"><span class="topic-name">${esc(t.name)}</span>${t.weight != null ? `<span class="topic-weight">${t.weight}%</span>` : ""}</div>
      <p>${esc(t.detail)}</p>
    </div>`).join("");
  return `<div class="overview-stack">
    <section class="panel">
      <div class="panel-head">
        <div><p class="eyebrow">Event format</p><h2>How it runs</h2></div>
        <p class="format-note">${esc(ev.formatLabel)}</p>
      </div>
      <p class="tiny" style="margin-bottom:0">${esc(ev.formatNote)}</p>
      <div class="format-grid">${ev.format.map((step, i) => `<div class="format-step"><span class="format-num">${i + 1}</span><div><strong>${esc(step.label)}</strong><p>${esc(step.text)}</p></div></div>`).join("")}</div>
    </section>

    ${ev.scoring ? `<div class="overview-cols overview-cols-even">
      <section class="panel">
        <p class="eyebrow">Judging</p><h2>${esc(ev.scoring.title)}</h2>
        <p class="section-sub" style="margin-top:6px">${esc(ev.scoring.note)}</p>
        <ul class="score-list">${ev.scoring.items.map((it) => `<li><strong>${esc(it.label)}</strong><span>${esc(it.detail)}</span></li>`).join("")}</ul>
      </section>
      <section class="panel mistakes-panel">
        <p class="eyebrow">Common mistakes</p><h2>Lose fewer points</h2>
        <p class="section-sub" style="margin-top:6px">Fix these habits in practice before game day.</p>
        <ul class="mistakes-list">${(ev.mistakes || []).map((m) => `<li><span aria-hidden="true">!</span><span>${esc(m)}</span></li>`).join("")}</ul>
      </section>
    </div>` : ""}

    ${ev.skills ? `<div class="overview-cols">
      <section class="panel">
        <p class="eyebrow">Skills and materials</p><h2>What you need to show</h2>
        <ul class="score-list skill-list">${ev.skills.map((it) => `<li><strong>${esc(it.label)}</strong><span>${esc(it.detail)}</span></li>`).join("")}</ul>
        ${ev.materials ? `<h3 class="mini-head">Bring or use</h3><ul class="materials-list">${ev.materials.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
      </section>
      ${checklistHtml}
    </div>` : ""}

    <div class="overview-cols">
      <section class="panel">
        <p class="eyebrow">Blueprint</p><h2>What to study</h2>
        <p class="section-sub" style="margin-top:6px">${ev.topics.some((t) => t.weight != null) ? "Weights come from the current official test plan or exam blueprint." : "The test can pull from any of these areas, so build a wide base."}</p>
        <div class="topic-grid">${topicHtml}</div>
      </section>
      <aside class="panel tips-panel">
        <p class="eyebrow">Coach's corner</p><h2>Score higher on game day</h2>
        <ul class="tips-list">${ev.tips.map((tip) => `<li><span class="tip-check" aria-hidden="true">✓</span><span>${esc(tip)}</span></li>`).join("")}</ul>
        <a class="btn btn-lime btn-block" href="#/event/${ev.id}/quiz">Quiz me now</a>
      </aside>
    </div>

    <section class="panel">
      <p class="eyebrow">High-yield notes</p><h2>The stuff worth remembering</h2>
      <div class="notes-grid">${ev.notes.map((n) => `<div class="note-card"><h3>${esc(n.title)}</h3><ul>${n.items.map((it) => `<li>${esc(it)}</li>`).join("")}</ul></div>`).join("")}</div>
    </section>

    <section class="next-cta">
      <div><h2>Ready for the next rep?</h2><p>${examCfg ? "Take a full-length mock exam under time, then review every miss." : "Start with the flashcards, then test yourself with the quiz."}</p></div>
      <div class="next-cta-actions">
        ${examCfg ? `<a class="btn btn-primary" href="#/event/${ev.id}/mock">Start mock exam →</a><a class="btn btn-outline" href="#/event/${ev.id}/quiz">Take the 10-question quiz</a>` : `<a class="btn btn-primary" href="#/event/${ev.id}/quiz">Take the quiz →</a>`}
        ${toolTab ? `<a class="btn btn-outline" href="#/event/${ev.id}/${toolTab}">Open ${esc(ev.toolLabel)} →</a>` : examCfg ? "" : `<a class="btn btn-outline" href="#/event/${ev.id}/flashcards">Review flashcards</a>`}
      </div>
    </section>
  </div>`;
}

function initDeck(ev) {
  if (!runtime.deck[ev.id]) runtime.deck[ev.id] = { order: ev.flashcards.map((_, i) => i), index: 0, flipped: false, finished: false };
  return runtime.deck[ev.id];
}

function renderFlashcards(ev) {
  const deck = initDeck(ev);
  const total = ev.flashcards.length;
  const knownList = state.cardsKnown[ev.id] || [];
  const knownCount = knownList.length;
  if (deck.finished) {
    const pct = total ? Math.round((knownCount / total) * 100) : 0;
    return `<div class="tool-shell">
      <div class="panel complete-card">
        <div class="ring" data-ring-to="${pct}" style="--p:${pct};--ring-size:142px;--ring-color:${ev.accent}" role="img" aria-label="${knownCount} of ${total} cards marked known"><div class="ring-content"><span class="ring-value" data-count-to="${knownCount}" data-count-den="${total}">${knownCount}/${total}</span><span class="ring-label">known</span></div></div>
        <h2>Deck complete.</h2>
        <p>You went through all ${total} cards and marked ${knownCount} as known. The ones you missed are waiting in the next round.</p>
        <div class="complete-actions">
          <button class="btn btn-primary" type="button" data-action="restart-deck" data-event-id="${ev.id}">Review again</button>
          <button class="btn btn-outline" type="button" data-action="shuffle-deck" data-event-id="${ev.id}">Shuffle the deck</button>
          <a class="btn btn-soft" href="#/event/${ev.id}/quiz">Take the quiz →</a>
        </div>
      </div>
    </div>`;
  }
  const cardIndex = deck.order[deck.index];
  const card = ev.flashcards[cardIndex];
  const isKnown = knownList.includes(cardIndex);
  const pct = Math.round((deck.index / total) * 100);
  return `<div class="tool-shell">
    <div class="tool-top">
      <div><p class="eyebrow">Flashcards</p><h2>Flip. Recall. Be honest.</h2><p>${total} cards in this deck · ${deckTimeLabel(total)} to finish. Say the answer out loud before you flip.</p></div>
      <div class="tool-actions"><span class="pill">${knownCount}/${total} known</span><button class="btn btn-soft btn-sm" type="button" data-action="shuffle-deck" data-event-id="${ev.id}">⇄ Shuffle</button></div>
    </div>
    <div class="deck-progress"><span>Card ${deck.index + 1} of ${total}</span><div class="bar"><span style="width:${pct}%"></span></div></div>
    <button class="flashcard" type="button" data-action="flip-card" aria-label="Flashcard ${deck.index + 1} of ${total}. ${deck.flipped ? "Showing definition for " + esc(card.term) + ". Click to see the term." : "Click to reveal the definition of " + esc(card.term) + "."}">
      <div class="flashcard-inner${deck.flipped ? " is-flipped" : ""}">
        <div class="flashcard-face face-front">
          ${isKnown ? '<span class="known-badge">✓ Known</span>' : ""}
          <p class="face-label">Term</p>
          <p class="face-term">${esc(card.term)}</p>
          <span class="face-hint">Click or press Space to flip ↻</span>
        </div>
        <div class="flashcard-face face-back">
          <p class="face-label">Definition</p>
          <p class="face-term">${esc(card.term)}</p>
          <p class="face-def">${esc(card.definition)}</p>
          <span class="face-hint">Click to see the term again ↻</span>
        </div>
      </div>
    </button>
    <div class="deck-actions">
      <button class="btn btn-learning" type="button" data-action="card-learning" data-event-id="${ev.id}">Still learning</button>
      <button class="btn btn-known" type="button" data-action="card-known" data-event-id="${ev.id}">Got it ✓</button>
    </div>
    <div class="deck-speak-row">
      <button class="btn btn-soft btn-sm speech-btn" type="button" data-action="card-hear" data-event-id="${ev.id}" data-idle-label="🔊 Hear this card" data-card-index="${cardIndex}" aria-live="polite"><span class="speech-btn-label">${esc(speechButtonText("🔊 Hear this card"))}</span></button>
      <span class="spell-listen-note speech-hint" role="status">${esc(speechHintText())}</span>
    </div>
    <p class="deck-footnote">Got it schedules the card 1, 3, 7, 16, then 35 days out. Still learning brings it back today in Review.</p>
  </div>`;
}

function initQuiz(ev) {
  if (!runtime.quiz[ev.id]) runtime.quiz[ev.id] = { index: 0, selected: null, answers: [], finished: false };
  return runtime.quiz[ev.id];
}

function renderQuiz(ev) {
  const quiz = initQuiz(ev);
  const total = ev.quiz.length;
  const best = state.quizBest[ev.id];
  if (quiz.finished) {
    const score = quiz.answers.filter(Boolean).length;
    const pct = Math.round((score / total) * 100);
    const msg = pct >= 90 ? "You own this material. Do one more rep tomorrow to keep it sharp." : pct >= 70 ? "Strong work. Review the misses, then try again for a higher best." : "Good start. Review the flashcards, then come back for another round.";
    return `<div class="tool-shell">
      <div class="panel complete-card result-card">
        <div class="ring" data-ring-to="${pct}" style="--p:${pct};--ring-size:146px;--ring-color:${ev.accent}" role="img" aria-label="Score ${score} out of ${total}"><div class="ring-content"><span class="ring-value" data-count-to="${score}" data-count-den="${total}">${score}/${total}</span><span class="ring-label">${pct}%</span></div></div>
        <h2>${pct >= 90 ? "Brilliant." : pct >= 70 ? "Solid round." : "Round one is done."}</h2>
        <p>${msg}${best ? ` Best so far: ${best.score}/${best.total}.` : ""}</p>
        <div class="complete-actions">
          <button class="btn btn-primary" type="button" data-action="quiz-restart" data-event-id="${ev.id}">Try again</button>
          <a class="btn btn-outline" href="#/event/${ev.id}/flashcards">Review flashcards</a>
          <a class="btn btn-soft" href="#/event/${ev.id}/overview">Back to overview</a>
        </div>
      </div>
    </div>`;
  }
  const q = ev.quiz[quiz.index];
  const selected = quiz.selected;
  const answered = selected !== null;
  const optionsHtml = q.options.map((opt, i) => {
    let cls = "option";
    if (answered) {
      if (i === q.answer) cls += " correct";
      else if (i === selected) cls += " wrong";
      else cls += " dim";
    }
    return `<button class="${cls}" type="button" data-action="quiz-answer" data-event-id="${ev.id}" data-index="${i}"${answered ? " disabled" : ""}><span class="option-letter">${String.fromCharCode(65 + i)}</span><span>${esc(opt)}</span></button>`;
  }).join("");
  const pct = Math.round((quiz.answers.length / total) * 100);
  let feedback = "";
  if (answered) {
    const good = selected === q.answer;
    feedback = `<div class="feedback ${good ? "good" : "bad"}" role="status"><strong>${good ? "✓ Correct." : `Not quite. The answer is ${String.fromCharCode(65 + q.answer)}.`}</strong><p>${esc(q.why)}</p></div>`;
  }
  return `<div class="tool-shell quiz-shell">
    <div class="quiz-top">
      <div><p class="eyebrow">Quiz</p><h2>${esc(ev.name)} check-in</h2><p>One question at a time. The explanation appears right away.</p></div>
      <span class="pill">${best ? `Best ${best.score}/${best.total}` : "No score yet"}</span>
    </div>
    <div class="quiz-progress"><div class="bar"><span style="width:${pct}%"></span></div></div>
    <section class="panel quiz-card">
      <p class="q-count">Question ${quiz.index + 1} of ${total}</p>
      <h3 class="question-text">${esc(q.q)}</h3>
      <div class="options">${optionsHtml}</div>
      ${feedback}
      ${answered ? `<div class="quiz-actions"><button class="btn btn-primary" type="button" data-action="quiz-next" data-event-id="${ev.id}">${quiz.index === total - 1 ? "See my score →" : "Next question →"}</button></div>` : ""}
    </section>
  </div>`;
}

function renderEventPage(ev, tab, attemptId) {
  const tabs = ["overview", "flashcards", "quiz"];
  if (EXAM_CONFIGS[ev.id]) tabs.push("mock");
  if (ev.tool === "roleplay") tabs.push("roleplay");
  if (ev.tool === "interview") tabs.push("interview");
  if (ev.tool === "spelling") tabs.push("spell");
  let body = "";
  if (tab === "overview") body = renderOverview(ev);
  else if (tab === "flashcards") body = renderFlashcards(ev);
  else if (tab === "quiz") body = renderQuiz(ev);
  else if (tab === "mock") body = renderMockExam(ev);
  else if (tab === "review") body = renderExamReview(ev, attemptId);
  else if (tab === "roleplay") body = renderRoleplay(ev);
  else if (tab === "interview") body = renderInterview(ev);
  else if (tab === "spell") body = renderSpell(ev);
  const chip = dateChip(ev);
  const initial = ev.name.trim().charAt(0).toUpperCase();
  return `
    <a class="breadcrumb" href="#/today">← Today</a>
    <section class="event-hero" style="--accent:${ev.accent};--accent-soft:${ev.accentSoft};--accent-ink:${ev.accentInk}">
      <div class="event-hero-top">
        <span class="pill" style="background:rgba(255,255,255,.55)">${esc(ev.org)}</span>
        ${chip ? `<span class="countdown-chip">${esc(chip)}</span>` : `<span class="pill" style="background:rgba(255,255,255,.55)">${getMastery(ev)}% ready</span>`}
      </div>
      <div class="event-title-row">
        <div>
          <h1 class="event-title">${esc(ev.name)}</h1>
          <p class="event-blurb">${esc(ev.blurb)}</p>
        </div>
        <div class="event-hero-emoji" aria-hidden="true">${ev.emoji}</div>
      </div>
      <div class="event-meta-row">
        <span class="meta-chip">${ev.flashcards.length} flashcards</span>
        <span class="meta-chip">${ev.quiz.length} quiz questions</span>
        ${EXAM_CONFIGS[ev.id] ? `<span class="meta-chip">${EXAM_CONFIGS[ev.id].questions}-question mock exam</span>` : ""}
        ${ev.tool ? `<span class="meta-chip">${esc(ev.toolLabel)} practice</span>` : ""}
        <span class="meta-chip">${getMastery(ev)}% mastery</span>
        <button class="event-sheet-btn" type="button" data-action="print-sheet" data-event-id="${ev.id}">🖨 Save one-page sheet</button>
      </div>
    </section>
    <nav class="tabbar" aria-label="${esc(ev.name)} sections">
      ${tabs.map((t) => `<a class="tab${t === tab ? " active" : ""}" href="#/event/${ev.id}/${t}"${t === tab ? ' aria-current="page"' : ""}>${esc(tabLabel(ev, t))}</a>`).join("")}
    </nav>
    <div class="tab-content" style="--accent:${ev.accent};--accent-soft:${ev.accentSoft};--accent-ink:${ev.accentInk}">${body}</div>`;
}

function initRoleScenario(ev) {
  if (runtime.roleScenario[ev.id] == null) {
    runtime.roleScenario[ev.id] = Math.floor(Math.random() * DATA.roleplays.length);
  }
  return DATA.roleplays[runtime.roleScenario[ev.id]];
}

function timerStatus(timer) {
  if (timer.running) {
    return timer.phase === "prep" ? "Read the scenario. Jot an outline. Do not write a full script." : "Stay in role. Hit all five performance indicators.";
  }
  if (timer.remaining === 0) {
    return timer.phase === "prep" ? "Prep time is up. Switch to the presentation." : "Time is up. Wrap up and thank the judge.";
  }
  return timer.phase === "prep" ? "10 minutes to plan. Use the five indicators as your outline." : "Up to 10 minutes with the judge. You may use your notes.";
}

function timerButtonLabel(timer) {
  if (timer.running) return "Pause";
  if (timer.remaining === 0) return "Time";
  if (timer.remaining === timer.total) return timer.phase === "prep" ? "Start prep" : "Start presenting";
  return "Resume";
}

function roleRubricDraft(scenarioId) {
  if (!runtime.roleRubric || runtime.roleRubric.scenarioId !== scenarioId) runtime.roleRubric = { scenarioId, open: false, saved: false, scores: {}, note: "", suggested: false, adjusted: false };
  return runtime.roleRubric;
}

function interviewRubricDraft(questionId) {
  if (!runtime.interviewRubric || runtime.interviewRubric.questionId !== questionId) runtime.interviewRubric = { questionId, open: false, saved: false, scores: {}, note: "", suggested: false, adjusted: false };
  return runtime.interviewRubric;
}

function renderRubricPanel(opts) {
  const draft = opts.draft;
  const complete = opts.rubric.every((it) => RUBRIC_SCORES.includes(Number(draft.scores[it.key])));
  const total = opts.rubric.reduce((sum, it) => sum + (Number(draft.scores[it.key]) || 0), 0);
  const rows = opts.rubric.map((it) => {
    const picked = Number(draft.scores[it.key]) || 0;
    const buttons = RUBRIC_SCORES.map((n) => `<button class="rubric-score-btn${picked === n ? " active" : ""}" type="button" data-action="rubric-rate" data-kind="${opts.kind}" data-key="${it.key}" data-score="${n}" aria-pressed="${picked === n}" aria-label="${esc(it.label)}: ${n} of 4, ${RUBRIC_SCORE_LABELS[n]}"><strong>${n}</strong><span>${RUBRIC_SCORE_LABELS[n]}</span></button>`).join("");
    return `<div class="rubric-row">
      <div class="rubric-row-copy"><strong>${esc(it.label)}</strong><span>Strong answer: ${esc(it.strong)}</span></div>
      <div class="rubric-scale" role="group" aria-label="Score for ${esc(it.label)}">${buttons}</div>
    </div>`;
  }).join("");
  return `<section class="panel rubric-panel" id="${opts.kind}-rubric">
    <div class="panel-head"><div><p class="eyebrow">${esc(opts.eyebrow)}</p><h2>${esc(opts.title)}</h2></div><span class="pill">${total}/${rubricMax(opts.rubric)}</span></div>
    <p class="section-sub" style="margin-top:6px">${esc(opts.sub)}</p>
    ${draft.suggested ? `<p class="rubric-suggest-note">Practice judge suggestion: these rows were filled from simple offline rules. Change any row to your own view before you save.</p>` : ""}
    <div class="rubric-rows">${rows}</div>
    <div class="rubric-note"><label for="rubric-note-${opts.kind}">Quick note (optional)</label><textarea id="rubric-note-${opts.kind}" data-rubric-note="${opts.kind}" placeholder="One thing to keep. One thing to fix next time." maxlength="400">${esc(draft.note || "")}</textarea></div>
    <div class="rubric-actions">
      <button class="btn btn-primary" type="button" data-action="save-rubric" data-kind="${opts.kind}" data-event-id="${esc(opts.eventId)}"${complete ? "" : " disabled"}>Save score (${total}/${rubricMax(opts.rubric)})</button>
      <button class="btn btn-soft" type="button" data-action="rubric-clear" data-kind="${opts.kind}">Clear</button>
      <span class="rubric-hint">${draft.suggested ? (draft.adjusted ? "Adjusted from the practice judge suggestion." : "Practice judge suggestion. Change any row to your own view, then save.") : (complete ? "Saved to your history on this device." : "Score all five rows to save.")}</span>
    </div>
  </section>`;
}

function rubricHistoryHtml(kind, limit) {
  const list = (kind === "role" ? state.roleHistory : state.interviewHistory) || [];
  if (!list.length) return "";
  const sorted = list.slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const max = sorted[0].max || 20;
  const avg = Math.round(sorted.reduce((sum, e) => sum + (e.total || 0), 0) / sorted.length);
  const rows = sorted.slice(0, limit || 5).map((e) => `<li><div class="rubric-history-copy"><strong>${esc(e.title)}</strong><span>${relativeDay(e.date)}${e.note ? ` · ${esc(e.note)}` : ""}</span></div><span class="rubric-history-score">${e.total}/${e.max || max}</span></li>`).join("");
  return `<section class="panel rubric-history">
    <div class="panel-head"><div><p class="eyebrow">Self-score history</p><h2>${kind === "role" ? "Role-play scores" : "Interview scores"}</h2></div><span class="pill">Avg ${Math.round((avg / max) * 100)}% · ${sorted.length} saved</span></div>
    <ul class="rubric-history-list">${rows}</ul>
  </section>`;
}

function renderRoleplay(ev) {
  const scenario = initRoleScenario(ev);
  const timer = runtime.timer;
  const notes = state.roleNotes[scenario.id] || "";
  const draft = roleRubricDraft(scenario.id);
  const judge = runtime.roleJudge && runtime.roleJudge.scenarioId === scenario.id ? runtime.roleJudge : null;
  const pct = timer.total ? Math.round((timer.remaining / timer.total) * 100) : 0;
  const phaseLabel = timer.phase === "prep" ? "Prep time" : "Present to judge";
  const ringColor = timer.phase === "prep" ? "var(--lime)" : "var(--river)";
  const doneCount = (state.roleDone || []).length;
  return `<div class="tool-shell" style="max-width:1120px">
    <div class="tool-top">
      <div><p class="eyebrow">Food Marketing role-play</p><h2>Role-play arena</h2><p>${esc(ev.toolBlurb)}</p></div>
      <div class="tool-actions"><span class="pill">${doneCount}/${DATA.roleplays.length} scenarios tried</span></div>
    </div>
    <div class="roleplay-grid">
      <div class="roleplay-main">
        <section class="panel scenario-card">
          <div class="scenario-head"><span class="scenario-tag">${esc(scenario.tag)}</span><button class="btn btn-soft btn-sm" type="button" data-action="draw-scenario" data-event-id="${ev.id}">⇄ Draw another</button></div>
          <h2>${esc(scenario.title)}</h2>
          <div class="role-grid">
            <div class="role-box"><span>You are</span><strong>${esc(scenario.role)}</strong></div>
            <div class="role-box"><span>The judge is</span><strong>${esc(scenario.judgeRole)}</strong></div>
          </div>
          <p class="scenario-text">${esc(scenario.scenario)}</p>
          <div class="task-box">
            <h3>Your task</h3>
            <p>${esc(scenario.task)}</p>
            <ol class="indicator-list">${scenario.indicators.map((item) => `<li>${esc(item)}</li>`).join("")}</ol>
          </div>
          <p class="watchout"><strong>Watch out:</strong> ${esc(scenario.watchOut)}</p>
        </section>
        <section class="panel notes-panel">
          <div class="panel-head" style="margin-bottom:6px"><div><p class="eyebrow">Prep notes</p><h2 style="font-size:25px">Your outline for this scenario</h2></div><span class="pill">Saved automatically</span></div>
          <textarea class="notes-area" data-role-note="${scenario.id}" placeholder="Target customer…
1. Idea + why it fits…
2. Idea + why it fits…
How I will measure it…" aria-label="Prep notes for ${esc(scenario.title)}">${esc(notes)}</textarea>
        </section>
      </div>
      <aside class="timer-card" aria-label="Role-play timer and scorecard">
        <p class="eyebrow">Role-play timer</p>
        <span class="timer-phase" id="timer-phase">${phaseLabel}</span>
        <div class="ring on-dark timer-ring" id="timer-ring" style="--p:${pct};--ring-color:${ringColor}"><div class="ring-content"><span class="ring-value" id="timer-display">${clock(timer.remaining)}</span><span class="ring-label">${timer.phase === "prep" ? "to prepare" : "to present"}</span></div></div>
        <p class="timer-status" id="timer-status" aria-live="polite">${timerStatus(timer)}</p>
        <div class="timer-controls">
          <button class="btn btn-lime" id="timer-toggle" type="button" data-action="timer-toggle">${timerButtonLabel(timer)}</button>
          <button class="btn btn-outline-light" type="button" data-action="timer-reset">Reset</button>
        </div>
        <button class="timer-skip" id="timer-skip" type="button" data-action="timer-skip"${timer.phase === "present" ? " hidden" : ""}>Skip to presentation →</button>
        <button class="btn btn-lime btn-block timer-score" type="button" data-action="role-finish">Finish timer &amp; score</button>
        <button class="btn btn-outline-light btn-block timer-log" type="button" data-action="log-roleplay" data-event-id="${ev.id}">Log this rep ✓</button>
        <div class="timer-divider"></div>
        <h3 class="side-title">Questions the judge may ask</h3>
        <ul class="judge-list">${scenario.judgeQuestions.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>
        <div class="timer-divider"></div>
        <h3 class="side-title">What scores points</h3>
        <ul class="rubric-list">
          <li>Answer all five performance indicators.</li>
          <li>Name a clear target market.</li>
          <li>Quantify at least two ideas.</li>
          <li>Stay in role from start to finish.</li>
          <li>Invite questions and thank the judge.</li>
        </ul>
      </aside>
    </div>
    <div class="judge-wrap">${renderJudgePanel("role", scenario, judge)}</div>
    ${draft.open ? renderRubricPanel({ kind: "role", rubric: ROLE_RUBRIC, draft, eventId: ev.id, eyebrow: "Role-play self-score", title: "Score your rep", sub: "Rate yourself after the timer. 1 = needs work, 4 = excellent. Each row shows what a strong answer includes." }) : ""}
    ${rubricHistoryHtml("role", 6)}
  </div>`;
}

function notePlaceholder(type, key) {
  const map = {
    star: { s: "Where and when? One or two lines.", t: "What were you responsible for?", a: "What did you do? Start with 'I'.", r: "What changed? Add a number or lesson." },
    pitch: { s: "Who are you now?", t: "Proof: a strength plus a quick example.", a: "Why this role? What will you bring?", r: "One detail you want them to remember." },
    situational: { s: "Read the situation back in one line.", t: "What would you do first?", a: "Why is that the right move?", r: "What outcome do you want?" },
    personal: { s: "Your main point in one line.", t: "A quick piece of evidence.", a: "How it connects to this role.", r: "Your closing sentence." }
  };
  return (map[type] && map[type][key]) || "Write a few keywords or one sentence.";
}

function renderInterview(ev) {
  const questions = DATA.interviewQuestions;
  const done = state.interviewDone || [];
  if (!runtime.interviewQuestionId || !questions.some((q) => q.id === runtime.interviewQuestionId)) runtime.interviewQuestionId = questions[0].id;
  const idx = questions.findIndex((q) => q.id === runtime.interviewQuestionId);
  const q = questions[idx];
  const frame = FRAMES[q.type] || FRAMES.star;
  const saved = state.interviewNotes[q.id] || {};
  const isDone = done.includes(q.id);
  const timer = runtime.iTimer;
  const iDraft = interviewRubricDraft(q.id);
  const judge = runtime.interviewJudge && runtime.interviewJudge.questionId === q.id ? runtime.interviewJudge : null;
  const pct = timer && timer.total ? Math.round((timer.remaining / timer.total) * 100) : 100;
  const qList = questions.map((item, i) => `<button class="q-btn${item.id === q.id ? " active" : ""}" type="button" data-action="select-question" data-id="${item.id}"${item.id === q.id ? ' aria-current="true"' : ""}><span class="q-num">${pad2(i + 1)}</span><span>${esc(item.question)}</span>${done.includes(item.id) ? '<span class="q-check" aria-label="Practiced">✓</span>' : ""}</button>`).join("");
  const fields = frame.fields.map(([key, letter, label]) => `
    <div class="star-field">
      <label for="note-${q.id}-${key}"><span class="frame-letter">${letter}</span>${esc(label)}</label>
      <textarea id="note-${q.id}-${key}" data-interview-qid="${q.id}" data-note-key="${key}" placeholder="${esc(notePlaceholder(q.type, key))}">${esc(saved[key] || "")}</textarea>
    </div>`).join("");
  return `<div class="tool-shell" style="max-width:1120px">
    <div class="tool-top">
      <div><p class="eyebrow">DECA Job Interview</p><h2>Interview practice room</h2><p>${esc(ev.toolBlurb)}</p></div>
      <div class="tool-actions"><span class="pill">${done.length}/${questions.length} practiced</span></div>
    </div>
    <div class="interview-grid">
      <aside class="panel q-bank" aria-label="Interview question bank">
        <div class="q-bank-head"><h2>Question bank</h2><span class="pill">${questions.length}</span></div>
        <div class="q-list">${qList}</div>
      </aside>
      <section class="panel question-card">
        <div class="q-meta"><span class="q-category">${esc(q.category)}</span><span class="q-progress">Question ${idx + 1} of ${questions.length}</span></div>
        <h2 class="q-title">${esc(q.question)}</h2>
        <p class="q-why">${esc(q.why)}</p>
        <div class="itimer">
          <div class="itimer-row">
            <span class="itimer-display" id="itimer-display">${clock(timer ? timer.remaining : 90)}</span>
            <span class="itimer-status" id="itimer-status" aria-live="polite">${timer ? interviewTimerStatus(timer) : "90 seconds to answer out loud. Start when you are ready."}</span>
            <div class="itimer-actions">
              <button class="btn btn-primary btn-sm" id="itimer-toggle" type="button" data-action="itimer-toggle">${timer && timer.running ? "Pause" : "Start"}</button>
              <button class="btn btn-soft btn-sm" type="button" data-action="itimer-reset">Reset</button>
              <button class="btn btn-soft btn-sm" type="button" data-action="interview-finish">Finish &amp; score</button>
            </div>
          </div>
          <div class="itimer-progress"><div class="bar"><span id="itimer-bar" style="width:${pct}%"></span></div></div>
        </div>
        <p class="frame-note">${esc(frame.note)}</p>
        <div class="star-grid">${fields}</div>
        <div class="q-tips"><h3>How to make this answer strong</h3><ul>${q.tips.map((tip) => `<li>${esc(tip)}</li>`).join("")}</ul></div>
        <div class="q-actions">
          <button class="btn btn-soft" type="button" data-action="interview-next">Next question →</button>
          <button class="btn ${isDone ? "btn-outline" : "btn-primary"}" type="button" data-action="interview-practice" data-id="${q.id}"${isDone ? " disabled" : ""}>${isDone ? "Practiced ✓" : "Mark as practiced"}</button>
        </div>
      </section>
    </div>
    <div class="judge-wrap">${renderJudgePanel("interview", q, judge)}</div>
    ${iDraft.open ? renderRubricPanel({ kind: "interview", rubric: INTERVIEW_RUBRIC, draft: iDraft, eventId: "job-interview", eyebrow: "Interview self-score", title: "Score your answer", sub: "Rate yourself after the 90-second timer. 1 = needs work, 4 = excellent. Each row shows what a strong answer includes." }) : ""}
    ${rubricHistoryHtml("interview", 6)}
  </div>`;
}

function interviewTimerStatus(timer) {
  if (timer.remaining === 0) return "Time. Wrap up your answer and stop talking.";
  if (timer.running) return "Answer out loud. Use your notes only as a quick glance.";
  if (timer.remaining < timer.total) return "Paused. Take a breath and continue when ready.";
  return "90 seconds to answer out loud. Start when you are ready.";
}

function startSpellRound() {
  const terms = shuffle(DATA.spellTerms).slice(0, 10);
  runtime.spell = { terms, index: 0, value: "", checked: false, correct: null, results: [], score: 0, finished: false };
  return runtime.spell;
}

function initSpell() {
  if (!runtime.spell) startSpellRound();
  return runtime.spell;
}

function autoSpeakSpell() {
  const sp = runtime.spell;
  if (runtime.spellMode !== "listen" || !sp || sp.finished || sp.checked) return;
  const term = sp.terms[sp.index];
  if (term) speakTerm(term.word);
}

function renderSpell(ev) {
  const sp = initSpell();
  const total = sp.terms.length;
  const best = state.spellBest[ev.id];
  const listen = runtime.spellMode === "listen";
  if (sp.finished) {
    const pct = total ? Math.round((sp.score / total) * 100) : 0;
    const missed = sp.terms.filter((_, i) => sp.results[i] === false);
    const msg = pct >= 90 ? "Superb. Those word parts are sticking." : pct >= 70 ? "Nice work. Review the misses, then run a fresh round." : "Good practice. Say each missed word in syllables, then try again.";
    return `<div class="tool-shell spell-shell">
      <div class="panel complete-card spell-result">
        <div class="ring" data-ring-to="${pct}" style="--p:${pct};--ring-size:146px;--ring-color:${ev.accent}" role="img" aria-label="Spelling score ${sp.score} out of ${total}"><div class="ring-content"><span class="ring-value" data-count-to="${sp.score}" data-count-den="${total}">${sp.score}/${total}</span><span class="ring-label">${pct}%</span></div></div>
        <h2>${pct >= 90 ? "Word wizard." : pct >= 70 ? "Strong spelling." : "Round complete."}</h2>
        <p>${msg}${best ? ` Best so far: ${best.score}/${best.total}.` : ""}</p>
        ${missed.length ? `<div class="spell-missed"><h3>Review these</h3><ul>${missed.map((m) => `<li><strong>${esc(m.word)}</strong> — ${esc(m.definition)} <em>${esc(m.tip)}</em></li>`).join("")}</ul></div>` : ""}
        <div class="complete-actions">
          <button class="btn btn-primary" type="button" data-action="spell-restart">New 10-term round</button>
          <a class="btn btn-outline" href="#/event/${ev.id}/quiz">Take the quiz</a>
          <a class="btn btn-soft" href="#/event/${ev.id}/flashcards">Review flashcards</a>
        </div>
      </div>
    </div>`;
  }
  const term = sp.terms[sp.index];
  const dots = sp.terms.map((_, i) => {
    if (i === sp.index && sp.checked) return `<span class="spell-dot ${sp.correct ? "done" : "missed"}" title="Term ${i + 1}"></span>`;
    if (i === sp.index) return `<span class="spell-dot current" title="Current term"></span>`;
    if (i < sp.index) return `<span class="spell-dot ${sp.results[i] ? "done" : "missed"}" title="Term ${i + 1}"></span>`;
    return `<span class="spell-dot" title="Term ${i + 1}"></span>`;
  }).join("");
  let feedback = "";
  if (sp.checked) {
    feedback = listen
      ? `<div class="spell-feedback${sp.correct ? "" : " wrong"}" role="status">
          <strong>${sp.correct ? "✓ Correct!" : "Not quite."}</strong>
          ${sp.correct ? "" : `<p>You typed <strong>${esc(sp.value || "—")}</strong>. The correct spelling is <strong>${esc(term.word)}</strong>.</p>`}
          <p>${esc(term.definition)}</p>
          <p>${esc(term.tip)}</p>
        </div>`
      : `<div class="spell-feedback${sp.correct ? "" : " wrong"}" role="status">
          <strong>${sp.correct ? "✓ Correct!" : "Not quite."}</strong>
          ${sp.correct ? `<p>${esc(term.tip)}</p>` : `<p>You typed <strong>${esc(sp.value || "—")}</strong>. The correct spelling is:</p><p><span class="correct-word">${esc(term.word)}</span></p><p>${esc(term.tip)}</p>`}
        </div>`;
  }
  return `<div class="tool-shell spell-shell">
    <div class="tool-top">
      <div><p class="eyebrow">Medical Spelling</p><h2>Spell drill</h2><p>${esc(ev.toolBlurb)}</p></div>
      <div class="tool-actions"><span class="pill">${best ? `Best ${best.score}/${best.total}` : "No score yet"}</span></div>
    </div>
    <section class="panel spell-card">
      <div class="spell-card-top"><span class="spell-count">Term ${sp.index + 1} of ${total}</span><span class="spell-score">${sp.score} correct</span></div>
      <div class="spell-mode-tabs" role="group" aria-label="Spelling mode">
        <button class="spell-mode-btn${!listen ? " active" : ""}" type="button" data-action="spell-mode" data-mode="read" aria-pressed="${!listen}">Read the term</button>
        <button class="spell-mode-btn${listen ? " active" : ""}" type="button" data-action="spell-mode" data-mode="listen" aria-pressed="${listen}">Hear the word</button>
      </div>
      <p class="spell-prompt">${listen ? "Listen and spell" : "Definition"}</p>
      ${listen
        ? (sp.checked ? `<h2 class="spell-definition">${esc(term.word)}</h2>` : `<p class="spell-listen-only">Tap the speaker to hear the word, then type it below. The word and its definition stay hidden until you check your answer.</p>`)
        : `<h2 class="spell-definition">${esc(term.definition)}</h2>`}
      <div class="spell-listen-row">
        <button class="btn btn-soft btn-sm speech-btn" type="button" data-action="spell-hear" data-idle-label="${listen ? "🔊 Hear the word" : "🔊 Hear the term"}" aria-live="polite"><span class="speech-btn-label">${esc(speechButtonText(listen ? "🔊 Hear the word" : "🔊 Hear the term"))}</span></button>
        <span class="spell-listen-note speech-hint" role="status">${esc(speechHintText())}</span>
      </div>
      <div class="spell-input-row">
        <input class="spell-input${sp.checked ? (sp.correct ? " correct" : " wrong") : ""}" id="spell-input" type="text" value="${esc(sp.value)}" placeholder="Type the term" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type the medical term"${sp.checked ? " disabled" : ""}>
        ${sp.checked
          ? `<button class="btn btn-primary" type="button" data-action="spell-next">${sp.index === total - 1 ? "See my score →" : "Next term →"}</button>`
          : `<button class="btn btn-primary" type="button" data-action="spell-check"${!sp.value.trim() ? " disabled" : ""}>Check spelling</button>`}
      </div>
      ${feedback}
      <div class="spell-progress-dots" aria-label="Drill progress">${dots}</div>
    </section>
  </div>`;
}

function daysText(d) {
  return d > 1 ? `${d} days left` : d === 1 ? "1 day left" : d === 0 ? "It is today" : "The date has passed";
}

function nextOrgEventDate(org) {
  const list = EVENTS.filter((ev) => ev.org === org && state.dates && state.dates[ev.id])
    .map((ev) => ({ ev, key: state.dates[ev.id], days: daysUntil(state.dates[ev.id]) }))
    .filter((x) => x.days >= 0)
    .sort((a, b) => a.days - b.days);
  return list[0] || null;
}

function planOrgDateInfo(org, key) {
  const next = nextOrgEventDate(org);
  if (key) {
    const d = daysUntil(key);
    if (d >= 0) return { label: `${org} conference`, org, state: d === 0 ? "today" : "set", days: d, text: daysText(d), sub: prettyDate(key) };
    if (next) return { label: `Next ${org} date`, org, state: next.days === 0 ? "today" : "set", days: next.days, text: daysText(next.days), sub: `${prettyDate(next.key)} · ${next.ev.name} · conference date passed` };
    return { label: `${org} conference`, org, state: "passed", days: null, text: "Conference date passed", sub: `${prettyDate(key)} · add your next date in Progress` };
  }
  if (next) return { label: `Next ${org} date`, org, state: next.days === 0 ? "today" : "set", days: next.days, text: daysText(next.days), sub: `${prettyDate(next.key)} · ${next.ev.name}` };
  return { label: `${org} conference`, org, state: "empty", days: null, text: `No ${org} date set yet`, sub: "Add it in Progress → Your setup." };
}

function buildPlanItems() {
  const today = todayKey();
  const plan = planSettings();
  const due = reviewSummary().due;
  const cardCount = dailyCardCount();
  const hasSession = (types, eventId) => state.sessions.some((s) => s.date === today && types.includes(s.type) && (!eventId || s.eventId === eventId));
  const manual = state.planChecks && state.planChecks.date === today && Array.isArray(state.planChecks.keys) ? state.planChecks.keys : [];
  const weakest = EVENTS.slice().sort((a, b) => getMastery(a) - getMastery(b))[0];
  const toolEv = EVENTS.filter((e) => e.tool).sort((a, b) => getMastery(a) - getMastery(b))[0];
  const examEv = EVENTS.filter((e) => EXAM_CONFIGS[e.id]).sort((a, b) => getMastery(a) - getMastery(b))[0];
  const toolTab = toolEv ? (toolEv.tool === "roleplay" ? "roleplay" : toolEv.tool === "interview" ? "interview" : "spell") : "";
  const daysList = [planOrgDateInfo("HOSA", plan.hosaDate), planOrgDateInfo("DECA", plan.decaDate)].map((x) => x.days).filter((d) => d != null);
  const nearestDays = daysList.length ? Math.min(...daysList) : null;
  const items = [];
  items.push({ key: "cards", title: `Flip ${plural(plan.cardGoal, "flashcard")}`, sub: `${cardCount} of ${plan.cardGoal} done today. Any event counts.`, href: `#/event/${weakest.id}/flashcards`, est: Math.max(3, Math.ceil(plan.cardGoal * 0.4)), done: cardCount >= plan.cardGoal, auto: cardCount >= plan.cardGoal });
  const extra = [];
  if (due > 0) extra.push({ key: "review", title: `Clear ${plural(due, "due card")}`, sub: "Spaced review keeps old cards fresh.", href: "#/review", est: Math.max(2, Math.min(10, Math.ceil(due * 0.5))), done: hasSession(["review"], "review"), auto: hasSession(["review"], "review") });
  const questionEvent = EVENTS.filter((e) => e.quiz && e.quiz.length).sort((a, b) => getMastery(a) - getMastery(b))[0] || weakest;
  const questionType = EXAM_CONFIGS[questionEvent.id] ? "mock" : "quiz";
  const questionHref = questionType === "mock" ? `#/event/${questionEvent.id}/mock` : `#/event/${questionEvent.id}/quiz`;
  extra.push({ key: "quiz", title: `${plan.questionGoal} questions: ${questionEvent.name}`, sub: `Practice questions from your lowest-mastery event. Goal: ${plan.questionGoal} today.`, href: questionHref, est: Math.max(5, Math.ceil(plan.questionGoal * 0.6)), done: hasSession(["quiz", "exam"]), auto: hasSession(["quiz", "exam"]) });
  if (toolEv && ["roleplay", "interview"].includes(toolEv.tool)) extra.push({ key: "tool", title: `${toolEv.toolLabel}: ${toolEv.name}`, sub: toolEv.tool === "roleplay" ? "One timed scenario, start to finish." : "One interview answer out loud.", href: `#/event/${toolEv.id}/${toolTab}`, est: 6, done: hasSession(["roleplay", "interview"], toolEv.id), auto: hasSession(["roleplay", "interview"], toolEv.id) });
  if (examEv && (plan.minutes >= 40 || (nearestDays != null && nearestDays <= 21))) extra.push({ key: "mock", title: `Mock exam: ${examEv.name}`, sub: "Full length under time, then review every miss.", href: `#/event/${examEv.id}/mock`, est: 25, done: hasSession(["exam"]), auto: hasSession(["exam"]) });
  extra.push({ key: "notes", title: `High-yield notes: ${weakest.name}`, sub: "Read one note section and say it out loud.", href: `#/event/${weakest.id}/overview`, est: 5, done: false, auto: false });
  const checklistEv = EVENTS.find((e) => e.checklist);
  if (checklistEv) extra.push({ key: "checklist", title: `Skill checklist: ${checklistEv.name}`, sub: "Rehearse a skill and tick each step in Overview.", href: `#/event/${checklistEv.id}/overview`, est: 5, done: false, auto: false });
  let est = items[0].est;
  extra.forEach((it) => { if (est + it.est <= plan.minutes + 2) { items.push(it); est += it.est; } });
  if (items.length === 1 && extra.length) { items.push(extra[0]); est += extra[0].est; }
  items.forEach((it) => { if (!it.auto && manual.includes(it.key)) it.done = true; });
  return { items, minutes: plan.minutes, est, cardCount, goal: plan.cardGoal, due, questionCount: dailyQuestionCount(), questionGoal: plan.questionGoal };
}

function scheduledEvent(offset) {
  const ranked = EVENTS.slice().sort((a, b) => getMastery(a) - getMastery(b));
  const weighted = ranked.flatMap((ev, i) => Array(i < Math.ceil(ranked.length / 2) ? 2 : 1).fill(ev));
  return weighted[Math.abs(offset) % weighted.length];
}
function renderPlanWeek() {
  const plan = planSettings();
  const rows = [];
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const future = [plan.hosaDate, plan.decaDate].filter((d) => d && daysUntil(d) >= 0).map(daysUntil);
  const conferenceDays = future.length ? Math.min(...future) : 14;
  const totalDays = Math.max(1, conferenceDays + 1);
  let studyIndex = 0;
  for (let i = 0; i < totalDays; i++) {
    const date = new Date(start); date.setDate(start.getDate() + i);
    const weekday = (date.getDay() + 6) % 7;
    const studyDays = Array.from({ length: plan.daysPerWeek }, (_, n) => Math.floor(n * 7 / plan.daysPerWeek));
    if (!studyDays.includes(weekday)) continue;
    const ev = scheduledEvent(studyIndex++);
    const task = ev.tool === "roleplay" ? "cards · questions · role-play" : ev.tool === "interview" ? "cards · questions · interview" : "cards · questions";
    const key = `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
    rows.push(`<div class="plan-day-row${i === 0 ? " today" : ""}"><strong>${i === 0 ? "Today" : esc(prettyDate(key))}</strong><span>${ev.emoji} ${esc(ev.name)}</span><small>${task}</small></div>`);
  }
  const shown = rows.slice(0, plan.daysPerWeek * 2);
  const later = rows.slice(shown.length);
  return shown.join("") + (later.length ? `<details class="plan-schedule-more"><summary>Show ${later.length} more study days through the conference</summary><div class="plan-calendar">${later.join("")}</div></details>` : "");
}

function renderPlan() {
  const plan = planSettings();
  const built = buildPlanItems();
  const doneCount = built.items.filter((i) => i.done).length;
  const hosa = planOrgDateInfo("HOSA", plan.hosaDate);
  const deca = planOrgDateInfo("DECA", plan.decaDate);
  return `<header class="page-head"><p class="eyebrow">Study plan</p><h1 class="page-title">Know what to do today.</h1><p class="page-sub">Your conference dates and daily minutes turn into a short list. Check off each step as you go. Change your dates, minutes, card goal, and speech rate in Progress.</p></header>
    <section class="plan-dates">
      ${[hosa, deca].map((x) => `<div class="plan-date-card${x.state === "empty" ? " empty" : x.state === "passed" ? " passed" : ""}"><p class="eyebrow">${esc(x.label)}</p><strong>${esc(x.text)}</strong><span>${esc(x.sub)}</span></div>`).join("")}
      <div class="plan-date-card plan-time-card"><p class="eyebrow">Daily time</p><strong>${plan.minutes} minutes</strong><span>Card goal: ${plan.cardGoal} cards</span></div>
    </section>
    <div class="overview-cols overview-cols-plan">
      <section class="panel plan-today">
        <div class="checklist-head">
          <div><p class="eyebrow">Today's plan</p><h2>${doneCount} of ${built.items.length} done</h2></div>
          <span class="pill">About ${built.est} min</span>
        </div>
        <p class="section-sub" style="margin-top:6px">A ${built.minutes}-minute plan built from your progress today. Auto checks come from your reps. Tick the others yourself.</p>
        <div class="checklist plan-list">
          ${built.items.map((it) => `<div class="plan-item${it.done ? " done" : ""}">
            ${it.auto ? `<span class="check-box plan-box" aria-hidden="true">${it.done ? "✓" : ""}</span>` : `<button class="plan-check-btn" type="button" data-action="toggle-plan" data-plan-key="${esc(it.key)}" aria-pressed="${it.done}" aria-label="Mark ${esc(it.title)} as done"><span class="check-box" aria-hidden="true">${it.done ? "✓" : ""}</span></button>`}
            <div class="plan-copy"><strong>${esc(it.title)}</strong><span>${esc(it.sub)}</span></div>
            ${it.done ? '<span class="done-chip">✓ Done</span>' : `<a class="task-cta" href="${it.href}">Start →</a>`}
          </div>`).join("")}
        </div>
      </section>
      <aside class="panel">
        <p class="eyebrow">Plan settings</p><h2>Make the plan fit</h2>
        <p class="section-sub" style="margin-top:6px">Conference dates, minutes a day, daily card goal, and speech rate live in Progress.</p>
        <div class="plan-links"><a class="btn btn-primary btn-block" href="#/progress">Open settings →</a><button class="btn btn-soft btn-block" type="button" data-action="plan-reset-checks">Clear today's manual checks</button></div>
        <div class="plan-tip">${built.due > 0 ? `${plural(built.due, "review card")} ${built.due === 1 ? "is" : "are"} due today.` : "No review cards are due today. Flip new cards instead."}</div>
      </aside>
    </div>`;
}

function togglePlanCheck(key) {
  const today = todayKey();
  if (!state.planChecks || state.planChecks.date !== today || !Array.isArray(state.planChecks.keys)) state.planChecks = { date: today, keys: [] };
  const at = state.planChecks.keys.indexOf(key);
  if (at >= 0) state.planChecks.keys.splice(at, 1); else state.planChecks.keys.push(key);
  saveState();
  render(false);
}

function printSheetSections(ev) {
  const scoring = ev.scoring && Array.isArray(ev.scoring.items)
    ? { note: ev.scoring.note || "", items: ev.scoring.items.map((it) => ({ label: it.label, detail: it.detail })) }
    : ev.tool === "roleplay"
      ? { note: "DECA role-play judges score the five performance indicators in the scenario plus how you present and close.", items: ROLE_RUBRIC.map((it) => ({ label: it.label, detail: it.strong })) }
      : ev.tool === "interview"
        ? { note: "DECA Job Interview judges score your answer, your examples, and your professional presence.", items: INTERVIEW_RUBRIC.map((it) => ({ label: it.label, detail: it.strong })) }
        : null;
  const materials = Array.isArray(ev.materials) && ev.materials.length
    ? ev.materials
    : ev.tool === "roleplay"
      ? ["Prep notes and timer in Tamarack.", "Paper and pen for a short outline, per your conference list.", "One drawn scenario with its five performance indicators."]
      : ev.tool === "interview"
        ? ["Your resume and portfolio if your conference requires them.", "Professional dress that fits DECA guidelines.", "A 90-second timer in Tamarack."]
        : [];
  const checklist = ev.checklist && Array.isArray(ev.checklist.items)
    ? { title: ev.checklist.title, items: ev.checklist.items.map((it) => it.label) }
    : ev.tool === "roleplay"
      ? { title: "Role-play self-check", items: ROLE_RUBRIC.map((it) => `${it.label}: ${it.strong}`) }
      : ev.tool === "interview"
        ? { title: "Interview self-check", items: INTERVIEW_RUBRIC.map((it) => `${it.label}: ${it.strong}`) }
        : null;
  const tips = (ev.tips || []).slice(0, 6);
  return { scoring, materials, checklist, tips };
}

function printSheetHtml(ev) {
  const s = printSheetSections(ev);
  const formatHtml = ev.format.map((step, i) => `<li><strong>${i + 1}. ${esc(step.label)}</strong> ${esc(step.text)}</li>`).join("");
  return `<header class="ps-head"><p class="ps-org">${esc(ev.org)} · ${esc(ev.formatLabel || "")}</p><h1>${esc(ev.name)}</h1><p class="ps-tag">${esc(ev.tagline)}</p><p class="ps-byline">Tamarack one-page event sheet · ${esc(ev.org)}</p></header>
  <div class="ps-sections">
  <section class="ps-section ps-format"><h2>Format and timing</h2>${ev.formatNote ? `<p class="ps-note">${esc(ev.formatNote)}</p>` : ""}<ol>${formatHtml}</ol></section>
  ${s.scoring ? `<section class="ps-section"><h2>What is scored</h2>${s.scoring.note ? `<p class="ps-note">${esc(s.scoring.note)}</p>` : ""}<ul class="ps-list">${s.scoring.items.map((it) => `<li><strong>${esc(it.label)}</strong> — ${esc(it.detail)}</li>`).join("")}</ul></section>` : ""}
  ${s.materials.length ? `<section class="ps-section"><h2>Materials</h2><ul class="ps-list">${s.materials.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></section>` : ""}
  ${s.checklist ? `<section class="ps-section"><h2>Checklist · ${esc(s.checklist.title)}</h2><ul class="ps-list ps-check">${s.checklist.items.map((it) => `<li>☐ ${esc(it)}</li>`).join("")}</ul></section>` : ""}
  ${s.tips.length ? `<section class="ps-section"><h2>Top tips</h2><ul class="ps-list">${s.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
  </div>
  <footer class="ps-foot">Made with Tamarack · Practice questions and notes are original study aids. Confirm details in your official ${esc(ev.org)} guidelines.</footer>`;
}

function printEventSheet(eventId) {
  const ev = EVENTS_BY_ID[eventId];
  if (!ev) return;
  const old = document.getElementById("print-sheet");
  if (old) old.remove();
  const sheet = document.createElement("div");
  sheet.id = "print-sheet";
  sheet.className = "print-sheet";
  sheet.innerHTML = printSheetHtml(ev);
  document.body.appendChild(sheet);
  document.body.classList.add("printing-sheet");
  let cleaned = false;
  let fallback = null;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (fallback) clearTimeout(fallback);
    document.body.classList.remove("printing-sheet");
    const node = document.getElementById("print-sheet");
    if (node) node.remove();
    window.removeEventListener("afterprint", cleanup);
  };
  window.addEventListener("afterprint", cleanup);
  if (typeof window.print !== "function") {
    cleanup();
    showToast("Printing is not available in this browser.");
    return;
  }
  try {
    window.print();
  } catch (err) {
    cleanup();
    showToast("Could not open the print dialog.");
    return;
  }
  fallback = setTimeout(cleanup, 180000);
}

function renderProgress() {
  const overall = overallReadiness();
  const plan = planSettings();
  const cardsKnown = EVENTS.reduce((sum, ev) => sum + (state.cardsKnown[ev.id] || []).length, 0);
  const cardsTotal = EVENTS.reduce((sum, ev) => sum + ev.flashcards.length, 0);
  const quizzesTaken = EVENTS.filter((ev) => state.quizBest[ev.id]).length;
  const mockEvents = EVENTS.filter((ev) => EXAM_CONFIGS[ev.id]);
  const mockTaken = mockEvents.filter((ev) => state.examBest[ev.id]).length;
  const activeDays = new Set(state.sessions.map((s) => s.date)).size;
  const missedCount = missedActiveCount();
  const heroCopy = overall >= 80 ? "You are in strong shape. Keep sharp with timed reps." : overall >= 45 ? "Momentum is building. Finish the next rep on your list." : overall > 0 ? "Good start. A few more reps will move every bar." : "Your readiness starts at zero. Pick any event and do one rep.";

  const eventCards = EVENTS.map((ev) => {
    const mastery = getMastery(ev);
    const skillPct = skillReadiness(ev);
    const quiz = state.quizBest[ev.id];
    const mock = state.examBest[ev.id];
    const known = (state.cardsKnown[ev.id] || []).length;
    let stat;
    if (ev.tool === "roleplay") stat = { label: "Role-play reps", value: `${state.roleReps || 0} logged` };
    else if (ev.tool === "spelling") { const b = state.spellBest[ev.id]; stat = { label: "Spell drill best", value: b ? `${b.score}/${b.total}` : "Not yet" }; }
    else if (ev.tool === "interview") stat = { label: "Interview practice", value: `${(state.interviewDone || []).length} answers` };
    else stat = { label: "Event date", value: state.dates[ev.id] ? prettyDate(state.dates[ev.id]) : "Not set" };
    const toolTab = ev.tool === "roleplay" ? "roleplay" : ev.tool === "interview" ? "interview" : ev.tool === "spelling" ? "spell" : "overview";
    const linkTab = EXAM_CONFIGS[ev.id] ? "mock" : toolTab;
    const linkLabel = EXAM_CONFIGS[ev.id] ? "Open mock exam" : ev.tool ? `Open ${ev.toolLabel}` : "Keep going";
    return `<section class="panel progress-event" style="--accent:${ev.accent};--accent-soft:${ev.accentSoft};--accent-ink:${ev.accentInk}">
      <div class="pe-top"><div class="pe-emoji" aria-hidden="true">${ev.emoji}</div><div class="pe-title"><strong>${esc(ev.name)}</strong><span>${esc(ev.org)}</span></div><div class="pe-score"><strong>${mastery}%</strong><span>mastery</span></div><div class="pe-skill-ring" role="img" aria-label="${skillPct}% skill readiness"><div class="ring" style="--p:${skillPct};--ring-size:48px"><div class="ring-content"><span class="ring-value">${skillPct}%</span></div></div><span>skills</span></div></div>
      <div class="pe-bar-row"><div class="bar"><span style="width:${mastery}%"></span></div><span>${mastery >= 80 ? "Strong" : mastery >= 40 ? "Building" : "Getting started"}</span></div>
      <div class="pe-stats">
        <div class="pe-stat"><span>Quiz best</span><strong>${quiz ? `${quiz.score}/${quiz.total}` : "Not yet"}</strong></div>
        <div class="pe-stat"><span>Cards known</span><strong>${known}/${ev.flashcards.length}</strong></div>
        ${EXAM_CONFIGS[ev.id] ? `<div class="pe-stat"><span>Mock exam best</span><strong>${mock ? `${mock.score}/${mock.total}` : "Not yet"}</strong></div>` : ""}
        <div class="pe-stat"><span>${esc(stat.label)}</span><strong>${esc(stat.value)}</strong></div>
      </div>
      <a class="pe-link" href="#/event/${ev.id}/${linkTab}">${esc(linkLabel)} →</a>
    </section>`;
  }).join("");

  const sessions = (state.sessions || []).slice().sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 8);
  const activityHtml = sessions.length ? sessions.map((s) => {
    const ev = EVENTS_BY_ID[s.eventId] || { emoji: "📘", name: "Study", accentSoft: "rgba(22,33,58,.06)" };
    return `<div class="activity-item"><div class="activity-icon" style="--accent-soft:${ev.accentSoft}" aria-hidden="true">${ev.emoji}</div><div class="activity-copy"><strong>${esc(s.label || "Study rep")}</strong><span>${esc(ev.name)} · ${esc(relativeDay(s.date))}</span></div></div>`;
  }).join("") : `<p class="activity-empty">No reps yet. Finish a quiz, a mock exam, a flashcard round, or a practice drill and it will show up here.</p>`;

  const attempts = (state.examAttempts || []).slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const attemptRows = attempts.slice(0, 12).map((a) => {
    const aev = EVENTS_BY_ID[a.eventId];
    if (!aev) return "";
    const pct = a.total ? Math.round((a.score / a.total) * 100) : 0;
    const missed = a.total - a.score;
    return `<li class="attempt-row"><div class="attempt-copy"><strong>${esc(aev.name)}</strong><span>${a.label ? `${esc(a.label)} · ` : ""}${relativeDay(a.date)} · ${a.score}/${a.total} · ${pct}%${a.timeUsedSeconds != null ? ` · ${clock(a.timeUsedSeconds)} used` : ""}${missed ? ` · ${missed} missed` : " · all correct"}${a.retryOf && !a.label ? " · retry" : ""}</span></div><a class="attempt-link" href="#/event/${a.eventId}/review/${esc(a.id)}">Review →</a></li>`;
  }).join("");
  const weak = weakTopicsAcrossAttempts(5);
  const weakRows = weak.map((t) => {
    const wev = EVENTS_BY_ID[t.eventId];
    const tone = t.pct >= 80 ? "strong" : t.pct >= 60 ? "mid" : "weak";
    return `<li class="weak-row"><div class="weak-copy"><strong>${esc(t.topic)}</strong><span>${wev ? `${esc(wev.name)} · ` : ""}${t.correct}/${t.total} correct across ${plural(t.attempts, "attempt")}</span></div><span class="weak-pct ${tone}">${t.pct}%</span></li>`;
  }).join("");
  const selfScores = [
    ...(state.roleHistory || []).map((e) => ({ ...e, kind: "Role-play" })),
    ...(state.interviewHistory || []).map((e) => ({ ...e, kind: "Interview" }))
  ].sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 8);
  const selfRows = selfScores.map((e) => `<li class="attempt-row"><div class="attempt-copy"><strong>${e.kind} · ${esc(e.title)}</strong><span>${relativeDay(e.date)}${e.note ? ` · ${esc(e.note)}` : ""}</span></div><span class="self-score-total">${e.total}/${e.max || 20}</span></li>`).join("");

  const dateFields = EVENTS.map((ev) => `<div class="field"><label for="date-${ev.id}">${ev.emoji} ${esc(ev.name)}</label><input id="date-${ev.id}" type="date" data-event-date="${ev.id}" value="${esc(state.dates[ev.id] || "")}"></div>`).join("");

  return `<header class="page-head"><p class="eyebrow">Track it</p><h1 class="page-title">Your progress</h1><p class="page-sub">Mastery blends your best quiz score, the cards you know, your mock exam best, and your practice reps. It is a guide, not a grade.</p></header>
    <section class="progress-hero">
      <div class="ring on-dark" data-ring-to="${overall}" style="--p:${overall};--ring-size:168px" role="img" aria-label="Overall readiness ${overall}%"><div class="ring-content"><span class="ring-value" data-count-to="${overall}" data-count-suffix="%">${overall}%</span><span class="ring-label">event-ready</span></div></div>
      <div>
        <h2>${overall}% ready for game day.</h2>
        <p>${heroCopy}</p>
        <div class="stat-grid">
          <div class="stat"><strong data-count-to="${cardsKnown}" data-count-den="${cardsTotal}">${cardsKnown}/${cardsTotal}</strong><span>Cards known</span></div>
          <div class="stat"><strong data-count-to="${mockTaken}" data-count-den="${mockEvents.length}">${mockTaken}/${mockEvents.length}</strong><span>Mock exams taken</span></div>
          <div class="stat"><strong data-count-to="${quizzesTaken}" data-count-den="${EVENTS.length}">${quizzesTaken}/${EVENTS.length}</strong><span>Quizzes taken</span></div>
          <div class="stat"><strong data-count-to="${state.sessions.length}">${state.sessions.length}</strong><span>Practice reps</span></div>
          <div class="stat"><strong data-count-to="${activeDays}">${activeDays}</strong><span>Active days</span></div>
          <div class="stat"><strong data-count-to="${missedCount}">${missedCount}</strong><span>Missed cards</span></div>
        </div>
      </div>
    </section>
    <div class="section-head"><div><p class="eyebrow">By event</p><h2 class="section-title">Where to focus next</h2></div></div>
    <section class="progress-grid">${eventCards}</section>
    <div class="section-head"><div><p class="eyebrow">Mock exam history</p><h2 class="section-title">Attempts and weak topics</h2><p class="section-sub">Every attempt is saved on this device. Open one to review every question, or retry only the ones you missed.</p></div></div>
    <div class="overview-cols exam-history-cols">
      <section class="panel attempts-panel">
        <div class="panel-head"><div><p class="eyebrow">Past attempts</p><h2>Saved mock exams</h2></div><span class="pill">${attempts.length} saved</span></div>
        ${attempts.length ? `<ul class="attempt-list">${attemptRows}</ul>${attempts.length > 12 ? '<p class="tiny">Showing the 12 newest attempts.</p>' : ""}` : '<p class="activity-empty">No mock exam attempts yet. Finish a mock exam and it will be saved here with a full review.</p>'}
        ${missedCount ? `<p class="exam-attempts-link"><a href="#/review/missed">Retry missed · ${plural(missedCount, "card")} →</a></p>` : `<p class="exam-attempts-link"><a href="#/review">Missed-question deck</a></p>`}
      </section>
      <section class="panel weak-panel">
        <div class="panel-head"><div><p class="eyebrow">Across attempts</p><h2>Weakest topics</h2></div>${weak.length ? `<span class="pill">${weak.length} to watch</span>` : ""}</div>
        ${weak.length ? `<ul class="weak-list">${weakRows}</ul><p class="exam-next-note">Percentages combine every saved attempt. Start with the lowest topic, then retake the exam.</p>` : '<p class="activity-empty">Take a mock exam to see which topics need the most work.</p>'}
        <button class="btn btn-primary btn-sm" type="button" data-action="focus-weakest">Focus on my weakest →</button>
      </section>
    </div>
    ${selfRows ? `<div class="section-head"><div><p class="eyebrow">Self-scored reps</p><h2 class="section-title">Role-play and interview scores</h2></div></div><section class="panel self-score-panel"><ul class="attempt-list">${selfRows}</ul></section>` : ""}
    <div class="section-head"><div><p class="eyebrow">Appearance</p><h2 class="section-title">Theme and mode</h2><p class="section-sub">Pick a look for Tamarack. It saves on this device, applies before the page paints, and works offline.</p></div></div>
    <section class="panel appearance-panel">
      <div class="appearance-group">
        <p class="eyebrow">Theme</p>
        <div class="theme-options" role="radiogroup" aria-label="Theme">
          <button class="theme-option${appearance.theme === "rain" ? " active" : ""}" type="button" role="radio" aria-checked="${appearance.theme === "rain"}" data-action="set-theme" data-value="rain">
            <span class="theme-swatch swatch-rain" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="theme-option-copy"><strong>After rain</strong><span>Mint, sage, and soft river tones.</span></span>
            <span class="theme-check" aria-hidden="true">✓</span>
          </button>
          <button class="theme-option${appearance.theme === "deca" ? " active" : ""}" type="button" role="radio" aria-checked="${appearance.theme === "deca"}" data-action="set-theme" data-value="deca">
            <span class="theme-swatch swatch-deca" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="theme-option-copy"><strong>DECA blue &amp; gold</strong><span>Deep navy, clear blue, and warm gold.</span></span>
            <span class="theme-check" aria-hidden="true">✓</span>
          </button>
        </div>
      </div>
      <div class="appearance-group">
        <p class="eyebrow">Mode</p>
        <div class="mode-options" role="radiogroup" aria-label="Mode">
          <button class="mode-option${appearance.mode === "light" ? " active" : ""}" type="button" role="radio" aria-checked="${appearance.mode === "light"}" data-action="set-mode" data-value="light">Light</button>
          <button class="mode-option${appearance.mode === "dark" ? " active" : ""}" type="button" role="radio" aria-checked="${appearance.mode === "dark"}" data-action="set-mode" data-value="dark">Dark</button>
          <button class="mode-option${appearance.mode === "system" ? " active" : ""}" type="button" role="radio" aria-checked="${appearance.mode === "system"}" data-action="set-mode" data-value="system">System</button>
        </div>
        <p class="appearance-note">${appearance.mode === "system" ? `System follows your device setting. Right now it is ${appearanceDark() ? "dark" : "light"}.` : appearance.mode === "dark" ? "Dark uses deep backgrounds and keeps the theme accents." : "Light uses soft backgrounds with deep ink."} The top status bar color follows your choice.</p>
      </div>
    </section>
    <div class="section-head"><div><p class="eyebrow">Your setup</p><h2 class="section-title">Make it yours</h2><p class="section-sub">Add your name and event dates. Everything stays on this device.</p></div></div>
    <div class="home-two-col">
      <section class="panel">
        <div class="panel-head"><div><p class="eyebrow">Recent activity</p><h2>Your last reps</h2></div></div>
        <div class="activity-list">${activityHtml}</div>
      </section>
      <section class="panel">
        <div class="panel-head"><div><p class="eyebrow">Profile</p><h2>Name and dates</h2></div></div>
        <div class="setup-grid">
          <div class="field full"><label for="profile-name">First name or nickname</label><input id="profile-name" type="text" maxlength="24" value="${esc(state.name)}" placeholder="What should Tamarack call you?" autocomplete="off"></div>
          ${dateFields}
        </div>
        <div class="settings-block">
          <p class="eyebrow">Study plan and speech</p>
          <div class="setup-grid">
            <div class="field"><label for="plan-hosa-date">🩺 HOSA conference date</label><input id="plan-hosa-date" type="date" data-plan-date="hosaDate" value="${esc(plan.hosaDate)}"></div>
            <div class="field"><label for="plan-deca-date">🛒 DECA conference date</label><input id="plan-deca-date" type="date" data-plan-date="decaDate" value="${esc(plan.decaDate)}"></div>
            <div class="field"><label for="plan-days">Days per week</label><select id="plan-days" data-plan-days>${[3, 4, 5, 6, 7].map((d) => `<option value="${d}"${d === plan.daysPerWeek ? " selected" : ""}>${d} days</option>`).join("")}</select></div>
            <div class="field"><label for="plan-minutes">Minutes a day</label><select id="plan-minutes" data-plan-minutes>${PLAN_MINUTES.map((m) => `<option value="${m}"${m === plan.minutes ? " selected" : ""}>${m} minutes</option>`).join("")}</select></div>
            <div class="field"><label>Daily card goal</label><div class="goal-options" role="group" aria-label="Daily card goal">${CARD_GOALS.map((g) => `<button class="goal-option${g === plan.cardGoal ? " active" : ""}" type="button" data-action="set-card-goal" data-value="${g}" aria-pressed="${g === plan.cardGoal}">${g}</button>`).join("")}</div></div>
          </div>
          <div class="field speech-rate-field"><label>Speech rate for “Hear the term”</label><div class="speech-rate-options" role="group" aria-label="Speech rate">${Object.keys(SPEECH_RATES).map((k) => `<button class="mode-option${plan.speechRate === k ? " active" : ""}" type="button" data-action="set-speech-rate" data-value="${k}" aria-pressed="${plan.speechRate === k}">${SPEECH_RATES[k].label}</button>`).join("")}</div></div>
          <p class="setup-note">Plan and speech settings save on this device and travel in backups. Event dates above stay separate from the HOSA and DECA conference dates.</p>
        </div>
        <p class="setup-note">Saved automatically on this device. Dates are optional and only drive your countdowns.</p>
        <div class="reset-row">
          <p>Resetting clears quiz scores, mock exam bests, card mastery, practice logs, and notes. Your name and dates stay.</p>
          <button class="btn btn-danger btn-sm" type="button" data-action="reset-progress">Reset progress</button>
        </div>
      </section>
    </div>
    <div class="section-head"><div><p class="eyebrow">Keep it safe</p><h2 class="section-title">Backup and restore</h2><p class="section-sub">Save your progress before you switch devices or clear your browser. Restore it any time, even from an old Shamrock backup.</p></div></div>
    <section class="panel backup-panel">
      <div class="backup-grid">
        <div class="backup-col">
          <p class="eyebrow">Save</p>
          <h2>Save a backup</h2>
          <p class="backup-copy">One file holds everything: quiz scores, mock exam bests, card review schedule, practice logs, notes, your name, and dates.</p>
          <div class="backup-actions">
            <button class="btn btn-primary btn-sm" type="button" data-action="download-backup">Download backup</button>
            <button class="btn btn-soft btn-sm" type="button" data-action="copy-backup">Copy backup</button>
          </div>
          <p class="backup-tip"><strong>On iPhone:</strong> Download backup opens the share sheet. Choose <em>Save to Files</em>. If the share sheet does not open, use Copy backup and paste it into Notes.</p>
          <p class="backup-last">${lastBackupLabel()}</p>
        </div>
        <div class="backup-col">
          <p class="eyebrow">Restore</p>
          <h2>Restore a backup</h2>
          <p class="backup-copy">Pick your backup file, or paste backup text from Notes or another file. Your name, dates, and all study progress come back. Old Shamrock backups still work.</p>
          <div class="backup-actions">
            <button class="btn btn-outline btn-sm" type="button" data-action="restore-backup-file">Choose backup file</button>
            <input id="backup-file" class="backup-file-input" type="file" accept=".json,application/json,text/plain" tabindex="-1" aria-hidden="true">
          </div>
          <div class="field backup-paste">
            <label for="backup-text">Or paste backup text</label>
            <textarea id="backup-text" rows="3" placeholder="Paste your Tamarack backup here"></textarea>
          </div>
          <button class="btn btn-outline btn-sm" type="button" data-action="restore-backup-text">Restore from text</button>
          <p class="backup-tip">Restoring replaces your current progress on this device. The backup only contains Tamarack study data.</p>
        </div>
      </div>
    </section>`;
}

function footerHtml() {
  return `<footer class="site-footer">
    <div class="site-footer-main">
      <p class="site-footer-credit">Built by Krishna Rathinavel Pandian, a Rosemount High School student in DECA and HOSA. He made it to keep DECA and HOSA prep in one calm place, with everything working offline on a phone.</p>
      <details class="site-footer-note">
        <summary>About Tamarack</summary>
        <p>HOSA and DECA belong to their own organizations. This app is a personal study tool and is not affiliated with them. Your progress, notes, and settings stay on this device. Use Backup in Progress to move them to another device.</p>
      </details>
    </div>
    <nav class="site-footer-links" aria-label="Footer links">
      <a href="#/review">Review</a>
      <a href="#/progress">Progress</a>
      <a href="#/progress" data-action="footer-backup">Backup</a>
    </nav>
  </footer>`;
}

/* Spaced review page and session */
function renderReviewHome() {
  const summary = reviewSummary();
  const rows = summary.perEvent.map((r) => `<a class="review-row" href="#/event/${r.ev.id}/flashcards" style="--accent:${r.ev.accent};--accent-soft:${r.ev.accentSoft};--accent-ink:${r.ev.accentInk}">
      <span class="review-row-emoji" aria-hidden="true">${r.ev.emoji}</span>
      <span class="review-row-main"><strong>${esc(r.ev.name)}</strong><span>${r.due ? `${plural(r.due, "card")} due today` : "Nothing due"} · ${r.new} new · ${r.scheduled} scheduled</span></span>
      <span class="review-row-num">${r.due ? `<em>${r.due}</em>` : "✓"}</span>
    </a>`).join("");
  const missedActive = missedActiveCards();
  const missedByEvent = EVENTS.map((ev) => ({ ev, n: missedActive.filter((c) => c.eventId === ev.id).length })).filter((x) => x.n > 0);
  const missedRows = missedByEvent.map((x) => `<div class="missed-event-row" style="--accent:${x.ev.accent};--accent-soft:${x.ev.accentSoft};--accent-ink:${x.ev.accentInk}"><span class="missed-event-emoji" aria-hidden="true">${x.ev.emoji}</span><div class="missed-event-copy"><strong>${esc(x.ev.name)}</strong><span>${plural(x.n, "missed card")} waiting</span></div></div>`).join("");
  return `<header class="page-head"><p class="eyebrow">Spaced review</p><h1 class="page-title">Review</h1><p class="page-sub">Cards come back on a schedule: 1, 3, 7, 16, and 35 days after you mark them known. Missed test questions are grouped across banks and clear after two correct retries.</p></header>
  <section class="progress-hero review-hero">
    <div class="ring on-dark" data-ring-to="${summary.due ? 100 : 0}" style="--p:${summary.due ? 100 : 0};--ring-size:168px" role="img" aria-label="${plural(summary.due, "card")} due today"><div class="ring-content"><span class="ring-value" data-count-to="${summary.due}">${summary.due}</span><span class="ring-label">${summary.due === 1 ? "card due" : "cards due"}</span></div></div>
    <div>
      <h2>${summary.due ? `${plural(summary.due, "card")} ready to review.` : "All caught up."}</h2>
      <p>${summary.due ? "Flip each card, say the answer out loud, then rate it. Known cards wait longer. Hard cards come back soon." : "No cards are due right now. Learn a few new cards to keep moving."}</p>
      <div class="review-actions">
        ${summary.due ? `<button class="btn btn-lime" type="button" data-action="review-start" data-mode="due">Start review · ${summary.due} due</button>` : ""}
        ${summary.newCards ? `<button class="btn ${summary.due ? "btn-outline-light" : "btn-lime"}" type="button" data-action="review-start" data-mode="new">Learn ${Math.min(10, summary.newCards)} new cards</button>` : ""}
      </div>
      <div class="review-facts"><span><strong>${summary.due}</strong> due today</span><span><strong>${summary.learning}</strong> still learning</span><span><strong>${summary.scheduled}</strong> scheduled</span><span><strong>${summary.newCards}</strong> new</span></div>
    </div>
  </section>
  <div class="section-head"><div><p class="eyebrow">Missed test questions</p><h2 class="section-title">One deck across your question banks</h2><p class="section-sub">Timed-test misses join the same deck across events. Each question needs two correct retries to clear; a wrong retry resets its streak.</p></div></div>
  <section class="panel missed-deck-panel" id="missed-deck-panel">
    <div class="panel-head"><div><p class="eyebrow">Missed-question deck</p><h2>${missedActive.length ? `${plural(missedActive.length, "card")} to retry` : "Nothing missed"}</h2></div><span class="pill">${missedActive.length ? `${missedActive.length} waiting` : "Clear"}</span></div>
    ${missedActive.length ? `<div class="missed-event-grid">${missedRows}</div><div class="review-actions"><button class="btn btn-primary" type="button" data-action="missed-start">Retry missed · ${plural(missedActive.length, "card")}</button></div>` : `<p class="section-sub">No missed mock exam questions right now. Finish a mock exam and any wrong answer will show up here as a card.</p>`}
  </section>
  <div class="section-head"><div><p class="eyebrow">By event</p><h2 class="section-title">Your card queues</h2></div><a class="section-link" href="#/today">Back to Today →</a></div>
  <section class="panel review-list-panel"><div class="review-rows">${rows}</div></section>`;
}

function renderReviewSession() {
  const rv = runtime.review;
  if (!rv) {
    return `<div class="tool-shell"><div class="panel complete-card"><h2>No review in progress.</h2><p>Start a review session to see your due cards and new cards.</p><div class="complete-actions"><a class="btn btn-primary" href="#/review">Open review</a><a class="btn btn-soft" href="#/today">Back to Today</a></div></div></div>`;
  }
  if (rv.finished) {
    const total = rv.total;
    const pct = total ? Math.round((rv.known / total) * 100) : 0;
    const summary = reviewSummary();
    return `<div class="tool-shell"><div class="panel complete-card">
      <div class="ring" data-ring-to="${pct}" style="--p:${pct};--ring-size:142px" role="img" aria-label="${rv.known} of ${total} cards marked known"><div class="ring-content"><span class="ring-value" data-count-to="${rv.known}" data-count-den="${total}">${rv.known}/${total}</span><span class="ring-label">known</span></div></div>
      <h2>Review done.</h2>
      <p>You marked ${rv.known} of ${total} cards as known. ${summary.due ? `${plural(summary.due, "card")} still due today.` : "Your due queue is clear."} Known cards return at 1, 3, 7, 16, and 35 days.</p>
      <div class="complete-actions">
        ${summary.due ? `<button class="btn btn-primary" type="button" data-action="review-start" data-mode="due">Review ${plural(summary.due, "due card")}</button>` : `<button class="btn btn-primary" type="button" data-action="review-start" data-mode="new">Learn 10 new cards</button>`}
        <a class="btn btn-outline" href="#/review">Back to review</a>
        <a class="btn btn-soft" href="#/today">Today</a>
      </div>
    </div></div>`;
  }
  const item = rv.queue[0];
  const ev = EVENTS_BY_ID[item.eventId];
  if (!ev) { rv.queue.shift(); return renderReviewSession(); }
  const card = ev.flashcards[item.cardIndex];
  const remaining = rv.done + rv.queue.length;
  const pct = remaining ? Math.round((rv.done / remaining) * 100) : 100;
  return `<div class="tool-shell review-shell" style="--accent:${ev.accent};--accent-soft:${ev.accentSoft};--accent-ink:${ev.accentInk}">
    <div class="tool-top">
      <div><p class="eyebrow">Spaced review</p><h2>Recall it, then rate it.</h2><p>${esc(ev.name)}${item.requeued ? " · back for another try" : ""}. Say the answer out loud before you flip.</p></div>
      <div class="tool-actions"><span class="pill">${rv.done} done · ${rv.queue.length} left</span><a class="btn btn-soft btn-sm" href="#/review">Exit</a></div>
    </div>
    <div class="deck-progress"><span>Card ${rv.done + 1} of ${remaining}</span><div class="bar"><span style="width:${pct}%"></span></div></div>
    <button class="flashcard" type="button" data-action="flip-card" aria-label="Review card. ${rv.flipped ? "Showing the definition. Click to see the term again." : "Click to reveal the definition of " + esc(card.term) + "."}">
      <div class="flashcard-inner${rv.flipped ? " is-flipped" : ""}">
        <div class="flashcard-face face-front">
          <span class="known-badge">${esc(ev.org)} · ${item.requeued ? "Back again" : item.due ? "Due card" : "New card"}</span>
          <p class="face-label">Term</p>
          <p class="face-term">${esc(card.term)}</p>
          <span class="face-hint">Click or press Space to flip ↻</span>
        </div>
        <div class="flashcard-face face-back">
          <p class="face-label">Definition</p>
          <p class="face-term">${esc(card.term)}</p>
          <p class="face-def">${esc(card.definition)}</p>
          <span class="face-hint">Click to see the term again ↻</span>
        </div>
      </div>
    </button>
    <div class="deck-actions">
      <button class="btn btn-learning" type="button" data-action="review-learning">Still learning</button>
      <button class="btn btn-known" type="button" data-action="review-known">Got it ✓</button>
    </div>
    <p class="deck-footnote">Got it moves this card to the next review day: 1, 3, 7, 16, then 35 days. Still learning brings it back later in this session.</p>
  </div>`;
}

/* Global search */
function buildSearchIndex() {
  if (runtime.searchIndex) return runtime.searchIndex;
  const events = [], cards = [], tips = [], questions = [];
  EVENTS.forEach((ev) => {
    events.push({ ev, text: `${ev.name} ${ev.org} ${ev.tagline} ${ev.blurb}` });
    ev.flashcards.forEach((c, i) => cards.push({ ev, i, term: c.term, definition: c.definition, text: `${c.term} ${c.definition}` }));
    ev.tips.forEach((t) => tips.push({ ev, text: t }));
    const bank = examBank(ev.id);
    bank.forEach((q, i) => questions.push({ ev, i, topic: q.topic, q: q.q, options: q.options, why: q.why, answer: q.answer, text: `${q.q} ${(q.options || []).join(" ")} ${q.topic} ${q.why || ""}` }));
  });
  runtime.searchIndex = { events, cards, tips, questions };
  return runtime.searchIndex;
}

function searchAll(query) {
  const q = String(query || "").trim().toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);
  if (!terms.length) return { terms: [], events: [], cards: [], tips: [], questions: [] };
  const match = (haystack) => { const h = String(haystack || "").toLowerCase(); return terms.every((t) => h.includes(t)); };
  const idx = buildSearchIndex();
  return {
    terms,
    events: idx.events.filter((x) => match(x.text)).slice(0, 6),
    cards: idx.cards.filter((x) => match(x.text)).slice(0, 12),
    questions: idx.questions.filter((x) => match(x.text)).slice(0, 10),
    tips: idx.tips.filter((x) => match(x.text)).slice(0, 8)
  };
}

function highlightMatch(text, terms) {
  const s = String(text || "");
  if (!terms || !terms.length) return esc(s);
  const lower = s.toLowerCase();
  const ranges = [];
  terms.forEach((t) => {
    let pos = 0;
    while (t && (pos = lower.indexOf(t, pos)) !== -1) { ranges.push([pos, pos + t.length]); pos += t.length; }
  });
  if (!ranges.length) return esc(s);
  ranges.sort((a, b) => a[0] - b[0]);
  const merged = [];
  ranges.forEach((r) => {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  });
  let out = "", cursor = 0;
  merged.forEach(([a, b]) => {
    out += esc(s.slice(cursor, a)) + `<mark>${esc(s.slice(a, b))}</mark>`;
    cursor = b;
  });
  return out + esc(s.slice(cursor));
}

function renderSearchResults(query) {
  const res = searchAll(query);
  const q = String(query || "").trim();
  if (!res.terms.length) {
    const chips = ["HIPAA", "vital signs", "mitosis", "PCR", "interview", "STAR"];
    return `<div class="search-empty"><p class="search-hint">Search all of Tamarack in one place.</p><p class="tiny">Find events, flashcards, exam questions, and coach tips.</p><div class="search-chips">${chips.map((c) => `<button class="search-chip" type="button" data-action="search-chip" data-query="${esc(c)}">${esc(c)}</button>`).join("")}</div></div>`;
  }
  const total = res.events.length + res.cards.length + res.questions.length + res.tips.length;
  if (!total) {
    return `<div class="search-empty"><p class="search-hint">No matches for “${esc(q)}”.</p><p class="tiny">Try a shorter word, or check the spelling.</p></div>`;
  }
  const group = (title, count, html) => `<section class="search-group"><div class="search-group-head"><h2>${title}</h2><span class="pill">${count}</span></div><div class="search-items">${html}</div></section>`;
  let html = `<p class="search-count" role="status">${total} ${total === 1 ? "result" : "results"} for “${esc(q)}”</p>`;
  if (res.events.length) {
    html += group("Events", res.events.length, res.events.map((r) => `<a class="search-item" href="#/event/${r.ev.id}/overview" style="--accent-soft:${r.ev.accentSoft}"><span class="search-item-icon" aria-hidden="true">${r.ev.emoji}</span><span class="search-item-copy"><strong>${highlightMatch(r.ev.name, res.terms)}</strong><span class="search-snippet">${highlightMatch(r.ev.tagline, res.terms)}</span><em>${esc(r.ev.org)} · Open overview →</em></span></a>`).join(""));
  }
  if (res.cards.length) {
    html += group("Cards", res.cards.length, res.cards.map((r) => `<button class="search-item" type="button" data-action="open-card" data-event-id="${r.ev.id}" data-card-index="${r.i}" style="--accent-soft:${r.ev.accentSoft}"><span class="search-item-icon" aria-hidden="true">🃏</span><span class="search-item-copy"><strong>${highlightMatch(r.term, res.terms)}</strong><span class="search-snippet">${highlightMatch(r.definition, res.terms)}</span><em>${esc(r.ev.name)} · Open card →</em></span></button>`).join(""));
  }
  if (res.questions.length) {
    html += group("Exam questions", res.questions.length, res.questions.map((r) => `<button class="search-item" type="button" data-action="open-question" data-event-id="${r.ev.id}" data-question-index="${r.i}" style="--accent-soft:${r.ev.accentSoft}"><span class="search-item-icon" aria-hidden="true">❓</span><span class="search-item-copy"><strong>${highlightMatch(r.q, res.terms)}</strong><span class="search-snippet">${esc(r.topic)} · View answer and explanation</span><em>${esc(r.ev.name)} · Open question →</em></span></button>`).join(""));
  }
  if (res.tips.length) {
    html += group("Tips", res.tips.length, res.tips.map((r) => `<a class="search-item" href="#/event/${r.ev.id}/overview" data-action="search-tip" data-event-id="${r.ev.id}" style="--accent-soft:${r.ev.accentSoft}"><span class="search-item-icon" aria-hidden="true">💡</span><span class="search-item-copy"><span class="search-snippet tip-text">${highlightMatch(r.text, res.terms)}</span><em>${esc(r.ev.name)} · Coach's corner →</em></span></a>`).join(""));
  }
  return html;
}

function renderSearch() {
  const q = runtime.searchQuery || "";
  return `<header class="page-head"><p class="eyebrow">Search</p><h1 class="page-title">Find anything.</h1><p class="page-sub">Search every event, flashcard term and definition, exam question, and coach tip in one place. Tap a result to open it.</p></header>
  <div class="search-box">
    <span class="search-box-icon" aria-hidden="true">🔍</span>
    <input id="global-search" class="search-input" type="search" placeholder="Search cards, questions, tips" value="${esc(q)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Search events, flashcards, exam questions, and tips">
    <button class="search-clear" type="button" data-action="search-clear" aria-label="Clear search"${q ? "" : " hidden"}>×</button>
  </div>
  <div id="search-results" class="search-results">${renderSearchResults(q)}</div>`;
}

function updateSearchResults() {
  const box = document.getElementById("search-results");
  if (box) box.innerHTML = renderSearchResults(runtime.searchQuery || "");
}

/* Mock exam */
function examBank(eventId) {
  return (DATA.examBanks && DATA.examBanks[eventId]) || [];
}

function timedQuestionCount(eventId, mode) {
  const size = examBank(eventId).length;
  return mode === "all" ? size : Math.min(25, size);
}

function startTimedPractice(eventId, mode) {
  const cfg = EXAM_CONFIGS[eventId];
  const bank = examBank(eventId);
  if (!cfg || !bank.length) { showToast("This practice test is not ready yet."); return; }
  const count = timedQuestionCount(eventId, mode);
  const picked = shuffle(bank.map((q, i) => ({ q, i }))).slice(0, count);
  const items = picked.map(({ q, i }) => examItemFromBank(i, q));
  const minutes = Math.max(5, Math.ceil(examMinutesFor(eventId) * count / cfg.questions));
  runtime.questionPreview = null;
  launchExam(eventId, items, minutes, { mode: "timed", label: `Timed practice · ${mode === "all" ? "all" : count} questions` });
}

function questionOfTheDay() {
  const d = new Date();
  const date = `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
  const list = EVENTS.filter((ev) => EXAM_CONFIGS[ev.id]).flatMap((ev) => examBank(ev.id).map((q, index) => ({ eventId: ev.id, q, index })));
  if (!list.length) return { date, item: null };
  const [year, month, day] = date.split("-").map(Number);
  const index = ((year * 372 + month * 31 + day) % list.length + list.length) % list.length;
  return { date, item: list[index] };
}

function renderQuestionOfTheDay() {
  const daily = questionOfTheDay();
  if (!daily.item) return "";
  const { eventId, q } = daily.item;
  const ev = EVENTS_BY_ID[eventId];
  const revealed = runtime.qotdRevealDate === daily.date;
  return `<section class="panel qotd-panel" aria-label="Question of the day" style="--accent:${ev.accent};--accent-soft:${ev.accentSoft};--accent-ink:${ev.accentInk}">
    <div class="panel-head"><div><p class="eyebrow">Question of the day · ${esc(prettyDate(daily.date))}</p><h2>${esc(ev.name)}</h2></div><span class="pill">Same question today</span></div>
    <h3 class="qotd-question">${esc(q.q)}</h3>
    <ol class="qotd-options">${q.options.map((option, i) => `<li class="${revealed && i === q.answer ? "correct" : ""}">${String.fromCharCode(65 + i)}. ${esc(option)}</li>`).join("")}</ol>
    ${revealed ? `<div class="qotd-answer"><strong>Answer: ${String.fromCharCode(65 + q.answer)}.</strong> ${esc(q.options[q.answer])}<p>${esc(q.why)}</p></div>` : `<button class="btn btn-primary btn-sm" type="button" data-action="qotd-reveal" data-date="${daily.date}">Reveal answer</button>`}
  </section>`;
}

function examMinutesFor(eventId) {
  const cfg = EXAM_CONFIGS[eventId];
  if (!cfg) return 0;
  const picked = runtime.examMinutes ? runtime.examMinutes[eventId] : null;
  return cfg.timeChoices && cfg.timeChoices.includes(picked) ? picked : cfg.minutes;
}

function buildExamItems(cfg, bank) {
  const used = new Set();
  const picked = [];
  cfg.topics.forEach((t) => {
    const pool = shuffle(bank.map((q, i) => ({ q, i })).filter((x) => x.q.topic === t.name && !used.has(x.i)));
    pool.slice(0, t.target).forEach((x) => { used.add(x.i); picked.push(x); });
  });
  const spare = shuffle(bank.map((q, i) => ({ q, i })).filter((x) => !used.has(x.i)));
  const want = Math.min(cfg.questions, bank.length);
  while (picked.length < want && spare.length) {
    const x = spare.pop();
    used.add(x.i);
    picked.push(x);
  }
  return shuffle(picked).slice(0, cfg.questions).map(({ q, i }) => examItemFromBank(i, q));
}

function examItemFromBank(bankIndex, q) {
  const shuffled = shuffle(q.options.map((text, idx) => ({ text, idx })));
  return {
    bankIndex,
    topic: q.topic,
    q: q.q,
    options: shuffled.map((o) => o.text),
    order: shuffled.map((o) => o.idx),
    answer: shuffled.findIndex((o) => o.idx === q.answer),
    why: q.why
  };
}

function launchExam(eventId, items, minutes, extra) {
  const bank = examBank(eventId);
  const totalSeconds = minutes * 60;
  runtime.exam = Object.assign({
    eventId,
    items,
    index: 0,
    answers: Array(items.length).fill(null),
    flags: Array(items.length).fill(false),
    minutes,
    totalSeconds,
    remaining: totalSeconds,
    running: true,
    endsAt: Date.now() + totalSeconds * 1000,
    interval: null,
    finished: false,
    score: null,
    topicStats: [],
    timeUsedSeconds: null,
    bankSize: bank.length
  }, extra || {});
  const targetHash = `#/event/${eventId}/mock`;
  if (location.hash.indexOf(`#/event/${eventId}/review`) === 0) {
    location.hash = targetHash;
    return;
  }
  render(false);
  scrollToSelector(".exam-shell");
}

function startExam(eventId) {
  const ev = EVENTS_BY_ID[eventId];
  const cfg = EXAM_CONFIGS[eventId];
  const bank = examBank(eventId);
  if (!ev || !cfg || !bank.length) { showToast("This mock exam is not ready yet."); return; }
  const items = buildExamItems(cfg, bank);
  if (!items.length) { showToast("No questions are available for this exam."); return; }
  launchExam(eventId, items, examMinutesFor(eventId));
}

function renderTimedAttemptHistory(eventId) {
  const attempts = (state.examAttempts || []).filter((a) => a.eventId === eventId).sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 5);
  if (!attempts.length) return `<p class="activity-empty">Timed test attempts will appear here.</p>`;
  return `<ul class="attempt-list">${attempts.map((a) => {
    const pct = a.total ? Math.round(a.score / a.total * 100) : 0;
    const label = a.label || (a.mode === "full" ? "Full mock exam" : `${a.mode || "Practice"} attempt`);
    return `<li class="attempt-row"><div class="attempt-copy"><strong>${esc(label)}</strong><span>${esc(relativeDay(a.date))} · ${a.score}/${a.total} · ${pct}% · ${clock(a.timeUsedSeconds || 0)} used</span></div><a class="attempt-link" href="#/event/${eventId}/review/${esc(a.id)}">Review →</a></li>`;
  }).join("")}</ul>`;
}

function startRetryMissed(eventId, attemptId) {
  const ev = EVENTS_BY_ID[eventId];
  const cfg = EXAM_CONFIGS[eventId];
  const bank = examBank(eventId);
  if (!ev || !cfg || !bank.length) { showToast("This mock exam is not ready yet."); return; }
  const attempts = (state.examAttempts || []).filter((a) => a.eventId === eventId).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const attempt = attempts.find((a) => a.id === attemptId) || attempts[0];
  if (!attempt) { showToast("No saved attempt to retry yet."); return; }
  const missed = [];
  attempt.items.forEach((it) => {
    const q = bank[it.b];
    if (!q) return;
    const order = Array.isArray(it.o) ? it.o : q.options.map((_, j) => j);
    const correct = order.indexOf(q.answer);
    const given = Number.isInteger(it.g) ? it.g : -1;
    if (given !== correct) missed.push([it.b, q]);
  });
  if (!missed.length) { showToast("You did not miss any question in that attempt."); return; }
  const items = missed.map(([b, q]) => examItemFromBank(b, q));
  const minutes = Math.max(5, Math.ceil(examMinutesFor(eventId) * items.length / attempt.items.length));
  runtime.questionPreview = null;
  launchExam(eventId, items, minutes, { retryOf: attempt.id, retryTotal: attempt.items.length, mode: "retry", label: attempt.label ? `Retry of missed: ${attempt.label}` : "Retry of missed questions" });
}

function weakTopicsForEvent(eventId, limit) {
  const cfg = EXAM_CONFIGS[eventId];
  const map = new Map();
  (state.examAttempts || []).filter((a) => a.eventId === eventId).forEach((a) => {
    attemptTopicStats(a).forEach((t) => {
      if (!map.has(t.topic)) map.set(t.topic, { topic: t.topic, correct: 0, total: 0 });
      const x = map.get(t.topic);
      x.correct += t.correct;
      x.total += t.total;
    });
  });
  const ranked = Array.from(map.values())
    .map((x) => ({ ...x, pct: x.total ? Math.round((x.correct / x.total) * 100) : 0 }))
    .filter((x) => x.total > 0)
    .sort((a, b) => a.pct - b.pct || b.total - a.total);
  if (ranked.length) return { topics: ranked.slice(0, limit || 2).map((x) => x.topic), fromAttempts: true };
  return { topics: (cfg ? cfg.topics : []).slice(0, limit || 2).map((t) => t.name), fromAttempts: false };
}

function startTopicPractice(eventId, choice) {
  const ev = EVENTS_BY_ID[eventId];
  const cfg = EXAM_CONFIGS[eventId];
  const bank = examBank(eventId);
  if (!ev || !cfg || !bank.length) { showToast("This mock exam is not ready yet."); return; }
  let items = [];
  let label = "";
  let mode = "topic";
  if (choice === "weak") {
    const weak = weakTopicsForEvent(eventId, 2);
    const topics = weak.topics;
    const target = 12;
    const per = Math.floor(target / topics.length);
    let picked = [];
    topics.forEach((name, idx) => {
      const count = per + (idx < target % topics.length ? 1 : 0);
      picked = picked.concat(shuffle(bank.map((q, i) => ({ q, i })).filter((x) => x.q.topic === name)).slice(0, count));
    });
    picked = shuffle(picked).slice(0, target);
    items = picked.map(({ q, i }) => examItemFromBank(i, q));
    label = weak.fromAttempts ? `Weakest topics: ${topics.join(", ")}` : `Starter topics: ${topics.join(", ")}`;
    mode = "weak";
  } else {
    const topic = cfg.topics.some((t) => t.name === choice) ? choice : "";
    if (!topic) { showToast("Pick a topic first."); return; }
    const pool = bank.map((q, i) => ({ q, i })).filter((x) => x.q.topic === topic);
    const picked = shuffle(pool).slice(0, 12);
    if (picked.length < 10) { showToast("This topic needs more questions before a short exam works."); return; }
    items = picked.map(({ q, i }) => examItemFromBank(i, q));
    label = `Topic: ${topic}`;
  }
  if (items.length < 10) { showToast("Not enough questions for a short exam on those topics."); return; }
  const minutes = Math.max(5, Math.ceil(examMinutesFor(eventId) * items.length / cfg.questions));
  runtime.questionPreview = null;
  launchExam(eventId, items, minutes, { mode, label });
}

function startWeakestFocus() {
  const weakest = weakTopicsAcrossAttempts(1)[0];
  if (weakest && EXAM_CONFIGS[weakest.eventId]) {
    startTopicPractice(weakest.eventId, weakest.topic);
    return;
  }
  const event = EVENTS.filter((ev) => EXAM_CONFIGS[ev.id]).sort((a, b) => getMastery(a) - getMastery(b))[0];
  if (event) startTopicPractice(event.id, "weak");
}

function syncExamRemaining() {
  const ex = runtime.exam;
  if (!ex) return 0;
  if (ex.finished || !ex.running) return ex.remaining;
  ex.remaining = Math.max(0, Math.ceil((ex.endsAt - Date.now()) / 1000));
  return ex.remaining;
}

function finalizeExam(auto) {
  const ex = runtime.exam;
  if (!ex || ex.finished) return;
  if (ex.running) syncExamRemaining();
  ex.finished = true;
  ex.running = false;
  if (ex.interval) { clearInterval(ex.interval); ex.interval = null; }
  const ev = EVENTS_BY_ID[ex.eventId];
  const cfg = EXAM_CONFIGS[ex.eventId];
  let score = 0;
  ex.items.forEach((item, i) => { if (ex.answers[i] === item.answer) score += 1; });
  ex.score = score;
  ex.timeUsedSeconds = Math.max(0, ex.totalSeconds - ex.remaining);
  ex.topicStats = cfg.topics.map((tp) => {
    const indexes = ex.items.map((item, i) => item.topic === tp.name ? i : -1).filter((i) => i >= 0);
    const correct = indexes.filter((i) => ex.answers[i] === ex.items[i].answer).length;
    return {
      topic: tp.name,
      correct,
      total: indexes.length,
      pct: indexes.length ? Math.round((correct / indexes.length) * 100) : 0
    };
  }).filter((t) => t.total > 0);
  state.examBest = state.examBest || {};
  const prev = state.examBest[ex.eventId];
  const better = ex.mode !== "timed" && (!prev || score > prev.score || (score === prev.score && ex.timeUsedSeconds < prev.timeUsedSeconds));
  if (better) {
    state.examBest[ex.eventId] = {
      score,
      total: ex.items.length,
      date: todayKey(),
      timeUsedSeconds: ex.timeUsedSeconds,
      minutes: ex.minutes
    };
  }
  const attempt = {
    id: "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    eventId: ex.eventId,
    date: todayKey(),
    ts: Date.now(),
    score,
    total: ex.items.length,
    minutes: ex.minutes,
    timeUsedSeconds: ex.timeUsedSeconds,
    retryOf: ex.retryOf || "",
    mode: ["retry", "topic", "weak", "timed"].includes(ex.mode) ? ex.mode : (ex.retryOf ? "retry" : "full"),
    label: typeof ex.label === "string" ? ex.label.slice(0, 160) : "",
    items: ex.items.map((item, i) => ({
      b: item.bankIndex,
      o: Array.isArray(item.order) ? item.order.slice() : item.options.map((_, j) => j),
      g: Number.isInteger(ex.answers[i]) ? ex.answers[i] : -1
    }))
  };
  const attempts = Array.isArray(state.examAttempts) ? state.examAttempts.slice() : [];
  attempts.push(attempt);
  const keep = new Set(attempts.filter((a) => a.eventId === ex.eventId).slice(-20).map((a) => a.id));
  state.examAttempts = attempts.filter((a) => a.eventId !== ex.eventId || keep.has(a.id)).slice(-80);
  runtime.examAttemptId = attempt.id;
  addMissedCardsFromExam(ex);
  logSession(ex.eventId, "exam", `${ev.name} ${ex.mode === "timed" ? "timed test" : "mock exam"} · ${score}/${ex.items.length}`);
  if (auto) showToast("Time is up. Your exam was submitted.");
}

function autoSubmitExam() {
  const ex = runtime.exam;
  if (!ex || ex.finished) return;
  if (ex.interval) { clearInterval(ex.interval); ex.interval = null; }
  finalizeExam(true);
  render(false);
  scrollToSelector(".exam-shell");
}

function updateExamTimerUI() {
  const ex = runtime.exam;
  if (!ex) return;
  const el = document.getElementById("exam-timer");
  if (!el) return;
  el.textContent = clock(ex.remaining);
  const box = document.getElementById("exam-clock");
  const label = document.getElementById("exam-timer-label");
  if (box) {
    box.classList.toggle("low", ex.remaining <= 300);
    box.classList.toggle("critical", ex.remaining <= 60);
    box.setAttribute("aria-label", `Time left ${clock(ex.remaining)}`);
  }
  if (label) label.textContent = ex.remaining <= 300 ? "Time is low" : "Time left";
}

function startExamTick() {
  const ex = runtime.exam;
  if (!ex || ex.finished || !ex.running) return;
  if (!document.getElementById("exam-timer")) return;
  if (ex.interval) { clearInterval(ex.interval); ex.interval = null; }
  const tick = () => {
    const cur = runtime.exam;
    if (!cur || cur !== ex || cur.finished) {
      if (ex.interval) { clearInterval(ex.interval); ex.interval = null; }
      return;
    }
    syncExamRemaining();
    if (ex.remaining <= 0) { autoSubmitExam(); return; }
    updateExamTimerUI();
  };
  updateExamTimerUI();
  ex.interval = setInterval(tick, 250);
}

function answerExam(optionIndex) {
  const ex = runtime.exam;
  if (!ex || ex.finished) return;
  const item = ex.items[ex.index];
  if (!item || !(optionIndex >= 0 && optionIndex < item.options.length)) return;
  if (ex.answers[ex.index] == null) countQuestionAnswered();
  ex.answers[ex.index] = optionIndex;
  render(false);
}

function toggleExamFlag() {
  const ex = runtime.exam;
  if (!ex || ex.finished) return;
  ex.flags[ex.index] = !ex.flags[ex.index];
  render(false);
}

function moveExam(delta) {
  const ex = runtime.exam;
  if (!ex || ex.finished) return;
  const next = Math.min(ex.items.length - 1, Math.max(0, ex.index + delta));
  if (next === ex.index) return;
  ex.index = next;
  render(false);
  scrollToSelector(".exam-card");
}

function jumpExam(index) {
  const ex = runtime.exam;
  if (!ex || ex.finished || !(index >= 0 && index < ex.items.length)) return;
  ex.index = index;
  render(false);
  scrollToSelector(".exam-card");
}

function submitExam() {
  const ex = runtime.exam;
  if (!ex || ex.finished) return;
  const unanswered = ex.answers.filter((a) => a === null).length;
  const msg = unanswered
    ? `Submit now? ${unanswered} unanswered ${unanswered === 1 ? "question counts" : "questions count"} as wrong.`
    : "Submit your exam and see your score?";
  if (!window.confirm(msg)) return;
  finalizeExam(false);
  render(false);
  scrollToSelector(".exam-shell");
}

function setExamMinutes(eventId, minutes) {
  const cfg = EXAM_CONFIGS[eventId];
  if (!cfg || !cfg.timeChoices || !cfg.timeChoices.includes(minutes)) return;
  runtime.examMinutes[eventId] = minutes;
  render(false);
}

function renderQuestionPreview(ev, cfg, bank, q, idx) {
  const letters = ["A", "B", "C", "D"];
  return `<div class="exam-shell"><section class="panel exam-preview">
    <div class="tool-top">
      <div><p class="eyebrow">From the question bank</p><h2>${esc(ev.name)} · ${esc(q.topic)}</h2><p>Practice question ${idx + 1} of ${bank.length} in the ${esc(ev.org)} mock exam bank.</p></div>
      <div class="tool-actions"><span class="pill">${esc(cfg.org)} mock exam</span></div>
    </div>
    <p class="q-count">Answer and explanation</p>
    <h3 class="question-text">${esc(q.q)}</h3>
    <div class="options">${q.options.map((opt, j) => `<div class="option preview-option${j === q.answer ? " correct" : ""}"><span class="option-letter">${letters[j]}</span><span>${esc(opt)}</span></div>`).join("")}</div>
    <div class="feedback good" role="status"><strong>✓ Correct answer is ${letters[q.answer]}.</strong><p>${esc(q.why)}</p></div>
    <div class="exam-card-actions">
      <button class="btn btn-soft" type="button" data-action="close-question">← Back to mock exam</button>
      <button class="btn btn-primary" type="button" data-action="exam-start" data-event-id="${ev.id}">Start a full mock exam</button>
    </div>
  </section></div>`;
}

function renderMockExam(ev) {
  const cfg = EXAM_CONFIGS[ev.id];
  const bank = examBank(ev.id);
  if (!cfg || !bank.length) {
    return `<div class="tool-shell"><div class="panel"><h2>Mock exam not ready</h2><p class="tiny">The question bank for this event is not loaded.</p></div></div>`;
  }
  const preview = runtime.questionPreview && runtime.questionPreview.eventId === ev.id ? runtime.questionPreview : null;
  if (preview) {
    const q = bank[preview.index];
    if (q) return renderQuestionPreview(ev, cfg, bank, q, preview.index);
  }
  const ex = runtime.exam;
  if (ex && ex.eventId === ev.id) {
    if (ex.finished) return renderExamResult(ev, cfg);
    return renderExamActive(ev, cfg);
  }
  return renderExamLanding(ev, cfg, bank);
}

function renderExamLanding(ev, cfg, bank) {
  const best = state.examBest[ev.id];
  const minutes = examMinutesFor(ev.id);
  const bestPct = best ? Math.round((best.score / best.total) * 100) : 0;
  const rawChoice = runtime.examTopicChoice && runtime.examTopicChoice[ev.id] ? runtime.examTopicChoice[ev.id] : "weak";
  const choice = rawChoice === "weak" || cfg.topics.some((t) => t.name === rawChoice) ? rawChoice : "weak";
  const weakInfo = weakTopicsForEvent(ev.id, 2);
  const weakOptionLabel = weakInfo.fromAttempts ? "My weakest topics" : "My weakest topics (starter mix)";
  const topicOptions = cfg.topics.map((t) => {
    const n = bank.filter((q) => q.topic === t.name).length;
    return `<option value="${esc(t.name)}"${choice === t.name ? " selected" : ""}>${esc(t.name)} (${n} questions)</option>`;
  }).join("");
  const weakNote = weakInfo.fromAttempts
    ? `From your saved attempts on this event, your weakest topics right now are ${weakInfo.topics.join(" and ")}. Progress updates this list after every attempt.`
    : "No saved attempts for this event yet, so the starter mix uses the first blueprint topics. Take a full mock exam to get your own weak-topic mix.";
  const blueprintHtml = cfg.topics.map((t) => `<li><span>${esc(t.name)}</span><strong>${t.target}</strong></li>`).join("");
  const timeHtml = cfg.timeChoices ? `
    <div class="exam-time-choice" role="group" aria-label="Time limit">
      <span class="exam-time-label">Time limit</span>
      <div class="exam-time-buttons">
        ${cfg.timeChoices.map((m) => `<button class="exam-time-btn${minutes === m ? " active" : ""}" type="button" data-action="exam-time" data-event-id="${ev.id}" data-minutes="${m}" aria-pressed="${minutes === m}">${m} minutes</button>`).join("")}
      </div>
      <p class="exam-time-note">DECA exam windows vary by conference. Pick the time your advisor gave you. Default is 75 minutes.</p>
    </div>` : "";
  return `<div class="exam-shell">
    <div class="tool-top">
      <div><p class="eyebrow">${esc(cfg.org)} mock exam</p><h2>${esc(ev.name)} mock exam</h2><p>${cfg.questions} questions · ${minutes} minutes · drawn from a ${bank.length}-question bank</p></div>
      <div class="tool-actions"><span class="pill">${best ? `Best ${best.score}/${best.total} · ${bestPct}%` : "No attempt yet"}</span></div>
    </div>
    <section class="panel exam-start-panel">
      <div class="exam-start-copy">
        <p class="eyebrow">Exam room</p>
        <h2>Practice like it counts.</h2>
        <p class="exam-intro">You get one question at a time, but you can jump around in the question map. There are no hints until you submit. When the timer hits zero, your answers submit automatically.</p>
        <ul class="exam-rules-list">
          <li><strong>${cfg.questions} questions</strong> pulled at random from a ${bank.length}-question bank.</li>
          <li><strong>Every blueprint topic</strong> is covered in proportion to the real exam.</li>
          <li><strong>Flag questions</strong> you want to revisit. Change any answer before you submit.</li>
          <li><strong>${minutes} minutes</strong> on the clock once you start.</li>
        </ul>
        ${timeHtml}
        <div class="exam-start-actions">
          <button class="btn btn-primary" type="button" data-action="exam-start" data-event-id="${ev.id}">Start ${cfg.questions}-question exam</button>
          <a class="btn btn-soft" href="#/event/${ev.id}/quiz">Warm up with the 10-question quiz</a>
        </div>
        ${best ? `<p class="exam-best-note">Your best: <strong>${best.score}/${best.total}</strong> (${bestPct}%)${best.timeUsedSeconds != null ? ` · ${clock(best.timeUsedSeconds)} used` : ""}${best.date ? ` · ${relativeDay(best.date)}` : ""}. Every attempt draws a fresh mix.</p>` : ""}
        ${(state.examAttempts || []).some((a) => a.eventId === ev.id) ? `<p class="exam-attempts-link"><a href="#/event/${ev.id}/review">Review a past attempt →</a></p>` : ""}
        <p class="exam-source-note">Practice questions are original items written for Tamarack from ${esc(cfg.source)}. They are not official exam questions.</p>
      </div>
      <aside class="exam-blueprint">
        <h3>Topic blueprint</h3>
        <p class="exam-blueprint-note">How many questions each topic adds to your exam.</p>
        <ul class="exam-blueprint-list">${blueprintHtml}</ul>
      </aside>
    </section>
    <section class="panel exam-topic-panel">
      <div class="panel-head"><div><p class="eyebrow">Practice by topic</p><h2>Short exam on one topic</h2></div><span class="pill">10–12 questions</span></div>
      <p class="section-sub" style="margin-top:6px">Pick one blueprint topic, or let your Progress data choose your weakest topics. A short exam is saved as an attempt with its topic label, and it opens the full review.</p>
      <div class="exam-topic-controls">
        <label class="exam-topic-label" for="exam-topic-select">Topic</label>
        <select id="exam-topic-select" class="exam-topic-select" data-exam-topic="${ev.id}" aria-label="Choose a topic for a short exam">
          <option value="weak"${choice === "weak" ? " selected" : ""}>${esc(weakOptionLabel)}</option>
          ${topicOptions}
        </select>
        <button class="btn btn-primary btn-sm" type="button" data-action="exam-practice-topic" data-event-id="${ev.id}">Start short exam</button>
      </div>
      <p class="exam-topic-note">${esc(weakNote)}</p>
    </section>
    <section class="panel timed-test-panel">
      <div class="panel-head"><div><p class="eyebrow">Timed practice test</p><h2>Choose your test length</h2></div><span class="pill">Countdown · score · review</span></div>
      <p class="section-sub">One question at a time, with a countdown. Finish for a percent score, weakest topics, and a review of every missed question.</p>
      <div class="timed-test-actions">
        <button class="btn btn-primary" type="button" data-action="timed-start" data-event-id="${ev.id}" data-mode="25">Start 25 questions</button>
        <button class="btn btn-soft" type="button" data-action="timed-start" data-event-id="${ev.id}" data-mode="all">Use all ${bank.length} questions</button>
      </div>
      <div class="timed-history"><div class="panel-head"><div><p class="eyebrow">On this device</p><h3>Recent attempts</h3></div></div>${renderTimedAttemptHistory(ev.id)}</div>
    </section>
  </div>`;
}

function renderExamActive(ev, cfg) {
  const ex = runtime.exam;
  const total = ex.items.length;
  const i = ex.index;
  const item = ex.items[i];
  const selected = ex.answers[i];
  const answeredCount = ex.answers.filter((a) => a !== null).length;
  const flaggedCount = ex.flags.filter(Boolean).length;
  const pct = Math.round((answeredCount / total) * 100);
  const leftover = ex.remaining;
  const clockClass = `exam-clock${leftover <= 300 ? " low" : ""}${leftover <= 60 ? " critical" : ""}`;
  const optionsHtml = item.options.map((opt, j) => `<button class="option exam-option${selected === j ? " selected" : ""}" type="button" data-action="exam-answer" data-index="${j}" aria-pressed="${selected === j}"><span class="option-letter">${String.fromCharCode(65 + j)}</span><span>${esc(opt)}</span></button>`).join("");
  const mapHtml = ex.items.map((_, k) => {
    const cls = ["exam-map-btn"];
    if (ex.answers[k] !== null) cls.push("answered");
    if (ex.flags[k]) cls.push("flagged");
    if (k === i) cls.push("current");
    const stateText = `${ex.answers[k] !== null ? ", answered" : ", unanswered"}${ex.flags[k] ? ", flagged" : ""}`;
    return `<button class="${cls.join(" ")}" type="button" data-action="exam-jump" data-index="${k}" aria-label="Question ${k + 1}${stateText}"${k === i ? ' aria-current="true"' : ""}>${k + 1}</button>`;
  }).join("");
  return `<div class="exam-shell exam-wide">
    <div class="panel exam-status">
      <div class="exam-status-copy"><p class="eyebrow">${esc(cfg.org)} ${ex.mode === "timed" ? "timed practice" : "mock exam"}</p><h2>${esc(ev.name)}</h2><p class="exam-status-sub">${total} questions · ${ex.minutes} minutes · ${ex.bankSize}-question bank</p></div>
      <div class="${clockClass}" id="exam-clock" role="timer" aria-live="off" aria-label="Time left ${clock(leftover)}"><span class="exam-clock-label" id="exam-timer-label">${leftover <= 300 ? "Time is low" : "Time left"}</span><span class="exam-clock-value" id="exam-timer">${clock(leftover)}</span></div>
      <button class="btn btn-primary btn-sm exam-top-submit" type="button" data-action="exam-submit">Submit</button>
    </div>
    <div class="exam-layout">
      <section class="panel exam-card">
        <div class="exam-card-head">
          <div><p class="q-count">Question ${i + 1} of ${total}</p><span class="exam-topic-tag">${esc(item.topic)}</span></div>
          <button class="exam-flag-btn${ex.flags[i] ? " active" : ""}" type="button" data-action="exam-flag" aria-pressed="${ex.flags[i]}">${ex.flags[i] ? "⚑ Flagged" : "⚐ Flag for review"}</button>
        </div>
        <div class="bar exam-progress-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <p class="exam-progress-note">${answeredCount} of ${total} answered · ${flaggedCount} flagged</p>
        <h3 class="question-text exam-question">${esc(item.q)}</h3>
        <div class="exam-speak-row">
          <button class="btn btn-soft btn-sm speech-btn" type="button" data-action="exam-hear" data-hint="exam" data-idle-label="🔊 Hear question" aria-live="polite"><span class="speech-btn-label">${esc(speechButtonText("🔊 Hear question", "exam"))}</span></button>
          <span class="spell-listen-note speech-hint" data-hint="exam" role="status">${esc(speechHintText("exam"))}</span>
        </div>
        <div class="options exam-options">${optionsHtml}</div>
        <div class="exam-card-actions">
          <button class="btn btn-outline" type="button" data-action="exam-prev"${i === 0 ? " disabled" : ""}>← Previous</button>
          ${i === total - 1 ? `<button class="btn btn-primary" type="button" data-action="exam-submit">Submit exam</button>` : `<button class="btn btn-primary" type="button" data-action="exam-next">Next →</button>`}
        </div>
      </section>
      <aside class="panel exam-map-panel" aria-label="Question map">
        <div class="exam-map-head"><div><p class="eyebrow">Question map</p><h3>Jump anywhere</h3></div><span class="pill">${answeredCount}/${total}</span></div>
        <div class="exam-map">${mapHtml}</div>
        <div class="exam-map-legend"><span><i class="dot answered"></i>Answered</span><span><i class="dot flagged"></i>Flagged</span><span><i class="dot current"></i>Current</span></div>
        <p class="exam-map-note">Unanswered questions score as wrong. You can submit at any time.</p>
        <button class="btn btn-primary btn-block" type="button" data-action="exam-submit">Submit exam</button>
      </aside>
    </div>
  </div>`;
}

function renderExamResult(ev, cfg) {
  const ex = runtime.exam;
  const total = ex.items.length;
  const score = ex.score;
  const pct = total ? Math.round((score / total) * 100) : 0;
  const missed = ex.items.map((item, i) => ({ item, i })).filter(({ item, i }) => ex.answers[i] !== item.answer);
  const best = ex.mode === "timed" ? null : state.examBest[ev.id];
  const weakest = ex.topicStats.slice().sort((a, b) => a.pct - b.pct || b.total - a.total).filter((t) => t.pct < 80).slice(0, 3);
  const message = pct >= 90 ? "You are exam-ready. Keep sharp with one timed retake before game day." : pct >= 75 ? "Strong work. Review the misses and lock in the weaker topics." : pct >= 60 ? "The basics are there. Use the topic report to target your review." : "This is a useful baseline. Review every miss below, then retake after you study.";
  const heading = pct >= 90 ? "Exam ready." : pct >= 75 ? "Strong exam." : pct >= 60 ? "Getting there." : "Good diagnostic.";
  const bestNote = best && best.score > score ? `<p class="exam-best-note exam-result-best">Your best is still ${best.score}/${best.total} from ${relativeDay(best.date)}.</p>` : "";
  const topicHtml = ex.topicStats.map((t) => {
    const tone = t.pct >= 80 ? "strong" : t.pct >= 60 ? "mid" : "weak";
    return `<div class="topic-score ${tone}">
      <div class="topic-score-top"><span class="topic-score-name">${esc(t.topic)}</span><span class="topic-score-num">${t.correct}/${t.total} · ${t.pct}%</span></div>
      <div class="bar topic-score-bar"><span style="width:${t.pct}%"></span></div>
      ${t.pct < 70 ? '<span class="topic-flag">Focus here</span>' : ""}
    </div>`;
  }).join("");
  const focusHtml = weakest.length
    ? `<ul class="exam-focus-list">${weakest.map((t) => `<li><strong>${esc(t.topic)}</strong><span>${t.correct}/${t.total} correct · ${t.pct}%</span></li>`).join("")}</ul><p class="exam-next-note">Review the misses below, then run the matching flashcard deck or 10-question quiz.</p>`
    : `<p class="exam-next-note">You scored 80% or higher in every topic. Review any missed questions below, then retake the exam to stay sharp.</p>`;
  const reviewHtml = missed.length
    ? `<div class="review-list">${missed.map(({ item, i }) => {
        const given = ex.answers[i];
        const qNo = i + 1;
        const optsHtml = item.options.map((opt, j) => {
          let cls = "review-option";
          if (j === item.answer) cls += " correct";
          else if (j === given) cls += " wrong";
          const tag = j === item.answer ? "<em>Correct answer</em>" : j === given ? "<em>Your answer</em>" : "";
          return `<div class="${cls}"><span class="option-letter">${String.fromCharCode(65 + j)}</span><div><span class="review-option-text">${esc(opt)}</span>${tag}</div></div>`;
        }).join("");
        const givenLine = given === null
          ? `<strong>You left this blank.</strong> Unanswered questions count as wrong.`
          : `<strong>You chose ${String.fromCharCode(65 + given)}.</strong> The correct answer is ${String.fromCharCode(65 + item.answer)}.`;
        return `<article class="review-item">
          <div class="review-top"><span class="review-num">Question ${qNo}</span><span class="review-topic">${esc(item.topic)}</span></div>
          <h3 class="review-q">${esc(item.q)}</h3>
          <div class="review-options">${optsHtml}</div>
          <p class="review-given">${givenLine}</p>
          <div class="review-why"><strong>Why ${String.fromCharCode(65 + item.answer)} is right</strong><p>${esc(item.why)}</p></div>
        </article>`;
      }).join("")}</div>`
    : `<p class="exam-review-empty">You answered every question correctly. Retake the exam later with a fresh mix to keep it fresh.</p>`;
  return `<div class="exam-shell">
    <div class="panel complete-card result-card exam-result-card">
      <div class="ring" style="--p:${pct};--ring-size:146px;--ring-color:${ev.accent}" role="img" aria-label="Score ${score} out of ${total}"><div class="ring-content"><span class="ring-value">${score}/${total}</span><span class="ring-label">${pct}%</span></div></div>
      <h2>${heading}</h2>
      <p>${message}</p>
      ${bestNote}
      <div class="exam-result-facts">
        <span><strong>${score}</strong> correct</span>
        <span><strong>${missed.length}</strong> missed</span>
        <span><strong>${clock(ex.timeUsedSeconds)}</strong> used of ${ex.minutes} min</span>
        <span><strong>${ex.bankSize}</strong> question bank</span>
      </div>
      ${ex.retryOf ? `<p class="exam-retry-note">This was a retry of ${ex.retryTotal || "the"} questions you missed. Saved as a new attempt.</p>` : (ex.label ? `<p class="exam-retry-note">${ex.mode === "timed" ? esc(ex.label) : `Short practice · ${esc(ex.label)}`}. Saved as a new attempt with a full review.</p>` : "")}
      <div class="complete-actions">
        ${runtime.examAttemptId ? `<a class="btn btn-primary" href="#/event/${ev.id}/review/${esc(runtime.examAttemptId)}">Open full review →</a>` : ""}
        ${missed.length ? `<button class="btn btn-outline" type="button" data-action="exam-retry-missed" data-event-id="${ev.id}" data-attempt-id="${esc(runtime.examAttemptId || "")}">Retry only the ${missed.length} I missed</button>` : ""}
        ${missed.length ? `<button class="btn btn-soft" type="button" data-action="scroll-review">Review missed (${missed.length}) ↓</button>` : ""}
        <button class="btn btn-soft" type="button" data-action="exam-close-result">Practice a topic →</button>
        <button class="btn btn-soft" type="button" data-action="exam-start" data-event-id="${ev.id}">Retake with a fresh mix</button>
        <a class="btn btn-soft" href="#/event/${ev.id}/overview">Back to overview</a>
      </div>
    </div>
    <div class="exam-result-grid">
      <section class="panel">
        <div class="panel-head"><div><p class="eyebrow">Score report</p><h2>By topic</h2></div><span class="pill">${score}/${total} · ${pct}%</span></div>
        <div class="topic-score-list">${topicHtml}</div>
      </section>
      <aside class="panel exam-next-panel">
        <p class="eyebrow">Focus next</p><h2>${weakest.length ? "Start with these topics" : "Nice balance."}</h2>
        ${focusHtml}
        <div class="exam-next-actions"><a class="btn btn-soft btn-block" href="#/event/${ev.id}/flashcards">Review flashcards</a><a class="btn btn-soft btn-block" href="#/event/${ev.id}/quiz">Take the 10-question quiz</a></div>
      </aside>
    </div>
    <section class="panel exam-review" id="exam-review">
      <div class="panel-head"><div><p class="eyebrow">Missed-question review</p><h2>${missed.length ? `${missed.length} to review` : "Nothing missed"}</h2></div>${missed.length ? `<span class="pill">${missed.length} missed</span>` : `<span class="pill">All correct</span>`}</div>
      ${reviewHtml}
    </section>
  </div>`;
}

function attemptView(attempt) {
  const bank = examBank(attempt.eventId);
  const out = [];
  (attempt.items || []).forEach((it, i) => {
    const q = bank[it.b];
    if (!q) return;
    const order = Array.isArray(it.o) && it.o.length === q.options.length ? it.o : q.options.map((_, j) => j);
    const options = order.map((j) => q.options[j]);
    const correct = order.indexOf(q.answer);
    const given = Number.isInteger(it.g) && it.g >= 0 && it.g < options.length ? it.g : -1;
    out.push({ n: i + 1, q: q.q, topic: q.topic, why: q.why, options, correct, given, ok: given === correct });
  });
  return out;
}

function attemptTopicStats(attempt) {
  const view = attemptView(attempt);
  const map = new Map();
  view.forEach((v) => {
    if (!map.has(v.topic)) map.set(v.topic, { topic: v.topic, correct: 0, total: 0 });
    const t = map.get(v.topic);
    t.total += 1;
    if (v.ok) t.correct += 1;
  });
  return Array.from(map.values()).map((t) => ({ topic: t.topic, correct: t.correct, total: t.total, pct: t.total ? Math.round((t.correct / t.total) * 100) : 0 }));
}

function weakTopicsAcrossAttempts(limit) {
  const map = new Map();
  (state.examAttempts || []).forEach((a) => {
    attemptTopicStats(a).forEach((t) => {
      const key = `${a.eventId}|${t.topic}`;
      if (!map.has(key)) map.set(key, { eventId: a.eventId, topic: t.topic, correct: 0, total: 0, attempts: 0 });
      const x = map.get(key);
      x.correct += t.correct;
      x.total += t.total;
      x.attempts += 1;
    });
  });
  return Array.from(map.values())
    .map((x) => ({ ...x, pct: x.total ? Math.round((x.correct / x.total) * 100) : 0 }))
    .filter((x) => x.total > 0)
    .sort((a, b) => a.pct - b.pct || b.total - a.total)
    .slice(0, limit || 5);
}

function missedKey(eventId, b) { return `${eventId}|${b}`; }

function deriveMissedFromAttempts(attempts) {
  const out = [];
  const seen = new Set();
  const list = (attempts || []).slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
  list.forEach((a) => {
    const bank = examBank(a.eventId);
    if (!bank.length) return;
    (a.items || []).forEach((it) => {
      const q = bank[it.b];
      if (!q) return;
      const order = Array.isArray(it.o) && it.o.length === q.options.length ? it.o : q.options.map((_, j) => j);
      const correct = order.indexOf(q.answer);
      const given = Number.isInteger(it.g) ? it.g : -1;
      if (given === correct) return;
      const key = missedKey(a.eventId, it.b);
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ eventId: a.eventId, b: it.b, ts: a.ts || 0, missed: 1, correctStreak: 0, cleared: false, clearedAt: "", lastDate: a.date || "" });
    });
  });
  return out;
}

function ensureMissedDeck() {
  if (!Array.isArray(state.missedCards)) {
    state.missedCards = deriveMissedFromAttempts(state.examAttempts);
    saveState();
  }
  return state.missedCards;
}

function missedActiveCards() {
  ensureMissedDeck();
  const seen = new Set();
  return state.missedCards.filter((c) => {
    if (!c || c.cleared) return false;
    const bank = examBank(c.eventId);
    if (!bank[c.b]) return false;
    const key = missedKey(c.eventId, c.b);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => (b.ts || 0) - (a.ts || 0));
}

function missedActiveCount() { return missedActiveCards().length; }

function addMissedCardsFromExam(ex) {
  ensureMissedDeck();
  const bank = examBank(ex.eventId);
  if (!bank.length) return 0;
  const now = Date.now();
  const date = todayKey();
  const map = new Map(state.missedCards.map((c) => [missedKey(c.eventId, c.b), c]));
  let added = 0;
  ex.items.forEach((item, i) => {
    if (ex.answers[i] === item.answer) return;
    const key = missedKey(ex.eventId, item.bankIndex);
    const prev = map.get(key);
    if (prev) {
      prev.missed = (Number(prev.missed) || 1) + 1;
      prev.ts = now;
      prev.lastDate = date;
      prev.correctStreak = 0;
      prev.cleared = false;
      prev.clearedAt = "";
    } else {
      const entry = { eventId: ex.eventId, b: item.bankIndex, ts: now, missed: 1, correctStreak: 0, cleared: false, clearedAt: "", lastDate: date };
      state.missedCards.push(entry);
      map.set(key, entry);
    }
    added += 1;
  });
  saveState();
  return added;
}

function startMissedDeck() {
  const active = missedActiveCards();
  const queue = active.map((c) => ({ eventId: c.eventId, b: c.b, requeued: false }));
  runtime.missedDeck = { queue, total: queue.length, done: 0, known: 0, learning: 0, requeued: 0, answered: false, answerIndex: null, lastCorrect: null, currentCleared: false, finished: false };
  if (!queue.length) {
    showToast("No missed questions to retry yet.");
    if (location.hash === "#/review/missed") render(true);
    else location.hash = "#/review/missed";
    return;
  }
  if (location.hash === "#/review/missed") render(true);
  else location.hash = "#/review/missed";
}

function answerMissedQuestion(answerIndex) {
  const rv = runtime.missedDeck;
  if (!rv || rv.finished || !rv.queue.length || rv.answered) return;
  const item = rv.queue[0];
  const entry = ensureMissedDeck().find((c) => c.eventId === item.eventId && c.b === item.b);
  const q = examBank(item.eventId)[item.b];
  if (!q || !Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= q.options.length) return;
  const correct = answerIndex === q.answer;
  rv.answered = true;
  rv.answerIndex = answerIndex;
  rv.lastCorrect = correct;
  rv.currentCleared = false;
  if (entry) {
    entry.correctStreak = correct ? (Number(entry.correctStreak) || 0) + 1 : 0;
    if (entry.correctStreak >= 2) {
      entry.correctStreak = 2;
      entry.cleared = true;
      entry.clearedAt = todayKey();
      rv.currentCleared = true;
      rv.known += 1;
    }
  }
  if (!correct) {
    rv.learning += 1;
  }
  saveState();
  render(false);
}

function continueMissedCard() {
  const rv = runtime.missedDeck;
  if (!rv || rv.finished || !rv.queue.length || !rv.answered) return;
  const item = rv.queue.shift();
  rv.done += 1;
  if (!rv.currentCleared) {
    rv.queue.push({ eventId: item.eventId, b: item.b, requeued: true });
    rv.requeued += 1;
  }
  rv.answered = false;
  rv.answerIndex = null;
  rv.lastCorrect = null;
  rv.currentCleared = false;
  if (!rv.queue.length) {
    rv.finished = true;
    logSession("review", "review", `Missed questions · ${rv.known} of ${rv.total} cleared`);
  }
  render(false);
  scrollToSelector(rv.finished ? ".tool-shell" : ".missed-card", rv.finished ? "start" : "nearest");
}

function renderMissedDeck() {
  const rv = runtime.missedDeck;
  if (!rv || (!rv.finished && !rv.queue.length)) {
    const active = missedActiveCards();
    return `<div class="tool-shell"><div class="panel complete-card missed-empty">
      <p class="eyebrow">Missed-question deck</p>
      <h2>${active.length ? `${plural(active.length, "missed card")} ready to retry.` : "No missed questions right now."}</h2>
      <p>${active.length ? "Answer each question. Get it right twice to clear it; a wrong answer resets its streak." : "Missed questions from your timed tests across banks land here. Get each one right twice to clear it."}</p>
      <div class="complete-actions">${active.length ? `<button class="btn btn-primary" type="button" data-action="missed-start">Retry missed · ${plural(active.length, "card")}</button>` : `<a class="btn btn-primary" href="#/review">Back to review</a>`}<a class="btn btn-soft" href="#/review">Review</a><a class="btn btn-soft" href="#/today">Today</a></div>
    </div></div>`;
  }
  if (rv.finished) {
    const total = rv.total;
    const pct = total ? Math.round((rv.known / total) * 100) : 0;
    const left = missedActiveCount();
    return `<div class="tool-shell"><div class="panel complete-card">
      <div class="ring" data-ring-to="${pct}" style="--p:${pct};--ring-size:142px" role="img" aria-label="${rv.known} of ${total} missed cards cleared"><div class="ring-content"><span class="ring-value" data-count-to="${rv.known}" data-count-den="${total}">${rv.known}/${total}</span><span class="ring-label">cleared</span></div></div>
      <h2>Missed cards done.</h2>
      <p>You cleared ${rv.known} of ${rv.total} missed questions. ${left ? `${plural(left, "card")} still waiting in your missed deck.` : "Your missed deck is clear. If you miss a question again on a later exam, it comes back as a card."}</p>
      <div class="complete-actions">
        ${left ? `<button class="btn btn-primary" type="button" data-action="missed-restart">Retry missed · ${plural(left, "card")}</button>` : `<a class="btn btn-primary" href="#/review">Back to review</a>`}
        <a class="btn btn-outline" href="#/review">Review</a>
        <a class="btn btn-soft" href="#/today">Today</a>
      </div>
    </div></div>`;
  }
  const item = rv.queue[0];
  const ev = EVENTS_BY_ID[item.eventId];
  const bank = examBank(item.eventId);
  const q = ev && bank[item.b];
  if (!q) { rv.queue.shift(); return renderMissedDeck(); }
  const pct = rv.total ? Math.round((rv.known / rv.total) * 100) : 100;
  const letters = ["A", "B", "C", "D"];
  const answerLetter = letters[q.answer] || "A";
  const choices = q.options.map((option, i) => {
    let cls = "missed-choice";
    if (rv.answered && i === q.answer) cls += " correct";
    else if (rv.answered && i === rv.answerIndex) cls += " wrong";
    return `<button class="${cls}" type="button" data-action="missed-answer" data-answer-index="${i}"${rv.answered ? " disabled" : ""}><span>${letters[i]}</span>${esc(option)}</button>`;
  }).join("");
  return `<div class="tool-shell review-shell" style="--accent:${ev.accent};--accent-soft:${ev.accentSoft};--accent-ink:${ev.accentInk}">
    <div class="tool-top">
      <div><p class="eyebrow">Missed-question deck</p><h2>Try the ones you missed.</h2><p>${esc(ev.name)} · ${esc(q.topic)}${item.requeued ? " · back again" : ""}. Get this question right twice to clear it.</p></div>
      <div class="tool-actions"><span class="pill">${rv.known}/${rv.total} cleared · ${rv.queue.length} waiting</span><a class="btn btn-soft btn-sm" href="#/review">Exit</a></div>
    </div>
    <div class="deck-progress"><span>${rv.known} cleared of ${rv.total}</span><div class="bar"><span style="width:${pct}%"></span></div></div>
    <section class="panel missed-card">
      <span class="known-badge">${esc(ev.org)} · ${esc(q.topic)} · ${Number(state.missedCards.find((c) => c.eventId === ev.id && c.b === item.b)?.correctStreak) || 0}/2 correct</span>
      <h3 class="missed-question">${esc(q.q)}</h3>
      <div class="missed-choices">${choices}</div>
      ${rv.answered ? `<div class="missed-answer-feedback ${rv.lastCorrect ? "correct" : "wrong"}"><strong>${rv.currentCleared ? "Correct twice · card cleared." : rv.lastCorrect ? "Correct · get it right once more to clear it." : "Not quite · the correct-answer streak reset."}</strong><p>${answerLetter}. ${esc(q.options[q.answer])} · ${esc(q.why)}</p></div><button class="btn btn-primary" type="button" data-action="missed-next">${rv.currentCleared ? "Next question →" : "Continue →"}</button>` : ""}
    </section>
  </div>`;
}

function renderExamReview(ev, attemptId) {
  const cfg = EXAM_CONFIGS[ev.id];
  const attempts = (state.examAttempts || []).filter((a) => a.eventId === ev.id).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const attempt = attempts.find((a) => a.id === attemptId) || attempts[0];
  if (!cfg || !attempt) {
    return `<div class="exam-shell"><section class="panel"><p class="eyebrow">Exam review</p><h2>No saved attempt yet.</h2><p class="section-sub">Take a mock exam and your attempt will be saved here, question by question.</p><div class="exam-card-actions"><a class="btn btn-primary" href="#/event/${ev.id}/mock">Open mock exam</a></div></section></div>`;
  }
  const view = attemptView(attempt);
  const score = view.filter((v) => v.ok).length;
  const total = view.length;
  const missed = total - score;
  const pct = total ? Math.round((score / total) * 100) : 0;
  const letters = ["A", "B", "C", "D"];
  const stats = attemptTopicStats(attempt).sort((a, b) => a.pct - b.pct || b.total - a.total);
  const listHtml = view.map((v) => {
    const optsHtml = v.options.map((opt, j) => {
      let cls = "review-option";
      if (j === v.correct) cls += " correct";
      else if (j === v.given) cls += " wrong";
      const tag = j === v.correct ? "<em>Correct answer</em>" : j === v.given ? "<em>Your answer</em>" : "";
      return `<div class="${cls}"><span class="option-letter">${letters[j]}</span><div><span class="review-option-text">${esc(opt)}</span>${tag}</div></div>`;
    }).join("");
    const givenLine = v.given < 0 ? "<strong>You left this blank.</strong> Unanswered questions count as wrong." : v.ok ? `<strong>You chose ${letters[v.given]}.</strong> That is correct.` : `<strong>You chose ${letters[v.given]}.</strong> The correct answer is ${letters[v.correct]}.`;
    return `<article class="review-item ${v.ok ? "is-correct" : "is-missed"}" data-review-n="${v.n}">
      <div class="review-top"><span class="review-num">Question ${v.n}</span><span class="review-topic">${esc(v.topic)}</span><span class="review-status ${v.ok ? "ok" : "miss"}">${v.ok ? "✓ Correct" : "✗ Missed"}</span></div>
      <h3 class="review-q">${esc(v.q)}</h3>
      <div class="review-options">${optsHtml}</div>
      <p class="review-given">${givenLine}</p>
      <div class="review-why"><strong>Why ${letters[v.correct]} is right</strong><p>${esc(v.why)}</p></div>
    </article>`;
  }).join("");
  const statsHtml = stats.map((t) => {
    const tone = t.pct >= 80 ? "strong" : t.pct >= 60 ? "mid" : "weak";
    return `<div class="topic-score ${tone}"><div class="topic-score-top"><span class="topic-score-name">${esc(t.topic)}</span><span class="topic-score-num">${t.correct}/${t.total} · ${t.pct}%</span></div><div class="bar topic-score-bar"><span style="width:${t.pct}%"></span></div></div>`;
  }).join("");
  return `<div class="exam-shell">
    <section class="panel exam-review-head">
      <div class="tool-top">
        <div><p class="eyebrow">Exam review · ${esc(ev.org)} mock exam</p><h2>${esc(ev.name)}</h2><p>Attempt from ${relativeDay(attempt.date)}${attempt.label ? ` · ${esc(attempt.label)}` : ""} · ${score}/${total} correct · ${pct}% · ${clock(attempt.timeUsedSeconds || 0)} used of ${attempt.minutes} min${attempt.retryOf && !attempt.label ? " · retry of missed questions" : ""}</p></div>
        <div class="tool-actions"><span class="pill">Saved attempt</span></div>
      </div>
      <div class="exam-review-actions">
        ${missed ? `<button class="btn btn-primary" type="button" data-action="exam-retry-missed" data-event-id="${ev.id}" data-attempt-id="${esc(attempt.id)}">Retry only the ones I missed (${missed})</button>` : ""}
        ${missed ? `<button class="btn btn-soft" type="button" data-action="missed-start">Retry missed as cards</button>` : ""}
        <button class="btn btn-outline" type="button" data-action="exam-start" data-event-id="${ev.id}">Retake full exam</button>
        <a class="btn btn-soft" href="#/event/${ev.id}/mock">← Open mock exam</a>
        <a class="btn btn-soft" href="#/progress">All attempts</a>
      </div>
      <p class="exam-review-summary">Every question from this attempt is below, with your answer, the right answer, and the explanation. ${missed ? "Missed questions are marked ✗." : "You got every question right."}</p>
      ${statsHtml ? `<div class="topic-score-list exam-review-topics">${statsHtml}</div>` : ""}
    </section>
    <section class="panel exam-review" id="exam-review">
      <div class="panel-head"><div><p class="eyebrow">All ${total} questions</p><h2>${score} right · ${missed} missed</h2></div><span class="pill">${pct}%</span></div>
      <div class="review-list">${listHtml}</div>
    </section>
  </div>`;
}

function newRoleTimer() { return { phase: "prep", remaining: 600, total: 600, running: false, interval: null }; }
function newInterviewTimer(questionId) { return { remaining: 90, total: 90, running: false, interval: null, questionId }; }

function cleanupTimers() {
  ["timer", "iTimer"].forEach((key) => {
    const t = runtime[key];
    if (t && t.interval) { clearInterval(t.interval); t.interval = null; }
    if (t) t.running = false;
  });
  if (runtime.exam && runtime.exam.interval) { clearInterval(runtime.exam.interval); runtime.exam.interval = null; }
}

function prepareTimersForRoute(route) {
  if (route.name !== "event") return;
  if (route.tab === "mock") {
    const ex = runtime.exam;
    if (ex && ex.eventId === route.eventId && !ex.finished) {
      if (ex.running) syncExamRemaining();
      if (ex.running && ex.remaining <= 0) finalizeExam(true);
    }
  }
  if (route.tab === "roleplay" && !runtime.timer) runtime.timer = newRoleTimer();
  if (route.tab === "interview") {
    const questions = DATA.interviewQuestions;
    if (!runtime.interviewQuestionId || !questions.some((q) => q.id === runtime.interviewQuestionId)) runtime.interviewQuestionId = questions[0].id;
    if (!runtime.iTimer || runtime.iTimer.questionId !== runtime.interviewQuestionId) runtime.iTimer = newInterviewTimer(runtime.interviewQuestionId);
  }
}

let animTimeout = null;
let toastTimeout = null;
function showToast(message) {
  const root = document.getElementById("toast-root");
  if (!root) return;
  root.innerHTML = `<div class="toast" role="status">${esc(message)}</div>`;
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { root.innerHTML = ""; }, 3000);
}

function scrollToSelector(selector, block) {
  setTimeout(() => {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: block || "start" });
  }, 30);
}

function closeSidebar() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebar-overlay");
  if (sidebar) sidebar.classList.remove("open");
  if (overlay) overlay.classList.remove("show");
}

function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebar-overlay");
  if (!sidebar) return;
  const open = !sidebar.classList.contains("open");
  sidebar.classList.toggle("open", open);
  if (overlay) overlay.classList.toggle("show", open);
}

function render(scrollTop) {
  cleanupTimers();
  stopSpeech(false);
  const route = parseRoute();
  prepareTimersForRoute(route);
  renderSidebar(route);
  const main = document.getElementById("main");
  if (route.name === "today") {
    main.innerHTML = renderHome();
    document.title = "Today · Tamarack";
  } else if (route.name === "plan") {
    main.innerHTML = renderPlan();
    document.title = "Study plan · Tamarack";
  } else if (route.name === "progress") {
    main.innerHTML = renderProgress();
    document.title = "Progress · Tamarack";
  } else if (route.name === "review") {
    main.innerHTML = route.tab === "session" ? renderReviewSession() : route.tab === "missed" ? renderMissedDeck() : renderReviewHome();
    document.title = `${route.tab === "session" ? "Review session" : route.tab === "missed" ? "Missed cards" : "Review"} · Tamarack`;
  } else if (route.name === "search") {
    main.innerHTML = renderSearch();
    document.title = "Search · Tamarack";
  } else {
    const ev = EVENTS_BY_ID[route.eventId];
    main.innerHTML = renderEventPage(ev, route.tab, route.attemptId);
    document.title = `${tabLabel(ev, route.tab)} · ${ev.name} · Tamarack`;
  }
  if (route.name === "event" && route.tab === "mock") startExamTick();
  main.innerHTML += footerHtml();
  closeSidebar();
  const pendingTarget = runtime.scrollTarget;
  if (scrollTop) {
    if (pendingTarget) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    else window.scrollTo(0, 0);
  }
  main.classList.remove("anim");
  if (animTimeout) { clearTimeout(animTimeout); animTimeout = null; }
  if (scrollTop && !prefersReducedMotion() && !pendingTarget) {
    void main.offsetWidth;
    main.classList.add("anim");
    animateNumbers(main);
    animTimeout = setTimeout(() => { main.classList.remove("anim"); animTimeout = null; }, 950);
  }
  if (route.name === "search") {
    const input = document.getElementById("global-search");
    if (input) {
      input.focus({ preventScroll: true });
      try { input.setSelectionRange(input.value.length, input.value.length); } catch (err) { /* search inputs vary by browser */ }
    }
  }
  if (pendingTarget) {
    runtime.scrollTarget = "";
    setTimeout(() => {
      const target = document.querySelector(pendingTarget);
      if (target) target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    }, 60);
  }
}

function logSessionOnce(eventId, type, label) {
  const exists = state.sessions.some((s) => s.date === todayKey() && s.eventId === eventId && s.type === type);
  if (!exists) logSession(eventId, type, label);
  else saveState();
}

/* Flashcards */
function flipCard(button) {
  const inner = button.querySelector(".flashcard-inner");
  if (!inner) return;
  const actionEl = button;
  const route = parseRoute();
  const deck = route.name === "review" ? runtime.review : (route.eventId ? runtime.deck[route.eventId] : null);
  if (!deck || deck.finished) return;
  deck.flipped = !deck.flipped;
  inner.classList.toggle("is-flipped", deck.flipped);
  button.setAttribute("aria-label", deck.flipped ? "Showing the definition. Click to see the term again." : "Click to reveal the definition.");
}

function rateCard(eventId, known) {
  const ev = EVENTS_BY_ID[eventId];
  if (!ev) return;
  const deck = initDeck(ev);
  if (deck.finished) return;
  const cardIndex = deck.order[deck.index];
  gradeCard(ev, cardIndex, known);
  if (!state.dailyCards || state.dailyCards.date !== todayKey()) state.dailyCards = { date: todayKey(), count: 0 };
  state.dailyCards.count += 1;
  maybeRecordDailyGoal();
  const goal = planSettings().cardGoal;
  const settings = planSettings();
  const hitGoal = state.dailyCards.count >= goal && dailyQuestionCount() >= settings.questionGoal && recordWin("fullGoal");
  deck.index += 1;
  deck.flipped = false;
  if (deck.index >= ev.flashcards.length) deck.finished = true;
  logSessionOnce(eventId, "flashcards", `${ev.name} flashcard review`);
  render(false);
  if (hitGoal) showToast(`Daily goal hit: ${goal} cards and ${settings.questionGoal} questions. Small win.`);
  scrollToSelector(deck.finished ? ".tool-shell" : ".flashcard", deck.finished ? "start" : "nearest");
}

function resetDeck(eventId, shouldShuffle) {
  const ev = EVENTS_BY_ID[eventId];
  if (!ev) return;
  const base = ev.flashcards.map((_, i) => i);
  runtime.deck[eventId] = { order: shouldShuffle ? shuffle(base) : base, index: 0, flipped: false, finished: false };
  render(false);
  scrollToSelector(".tool-shell");
}

/* Quiz */
function answerQuiz(eventId, optionIndex) {
  const ev = EVENTS_BY_ID[eventId];
  if (!ev) return;
  const quiz = initQuiz(ev);
  if (quiz.finished || quiz.selected !== null) return;
  countQuestionAnswered();
  quiz.selected = optionIndex;
  quiz.answers[quiz.index] = optionIndex === ev.quiz[quiz.index].answer;
  render(false);
  scrollToSelector(".feedback", "nearest");
}

function nextQuiz(eventId) {
  const ev = EVENTS_BY_ID[eventId];
  if (!ev) return;
  const quiz = initQuiz(ev);
  if (quiz.selected === null) return;
  if (quiz.index >= ev.quiz.length - 1) {
    quiz.finished = true;
    const score = quiz.answers.filter(Boolean).length;
    const total = ev.quiz.length;
    const prev = state.quizBest[eventId];
    if (!prev || score > prev.score) state.quizBest[eventId] = { score, total, date: todayKey() };
    logSession(eventId, "quiz", `${ev.name} quiz · ${score}/${total}`);
    render(false);
    scrollToSelector(".tool-shell");
  } else {
    quiz.index += 1;
    quiz.selected = null;
    render(false);
    scrollToSelector(".quiz-card");
  }
}

function restartQuiz(eventId) {
  const ev = EVENTS_BY_ID[eventId];
  if (!ev) return;
  runtime.quiz[eventId] = { index: 0, selected: null, answers: [], finished: false };
  render(false);
  scrollToSelector(".quiz-shell");
}

/* Role-play */
function updateRoleTimerUI() {
  const t = runtime.timer;
  if (!t) return;
  const display = document.getElementById("timer-display");
  if (!display) return;
  const ring = document.getElementById("timer-ring");
  const phase = document.getElementById("timer-phase");
  const status = document.getElementById("timer-status");
  const toggle = document.getElementById("timer-toggle");
  const skip = document.getElementById("timer-skip");
  const pct = t.total ? (t.remaining / t.total) * 100 : 0;
  if (ring) {
    ring.style.setProperty("--p", pct.toFixed(1));
    ring.style.setProperty("--ring-color", t.phase === "prep" ? "var(--lime)" : "var(--river)");
    const ringLabel = ring.querySelector(".ring-label");
    if (ringLabel) ringLabel.textContent = t.phase === "prep" ? "to prepare" : "to present";
  }
  display.textContent = clock(t.remaining);
  if (phase) phase.textContent = t.phase === "prep" ? "Prep time" : "Present to judge";
  if (status) status.textContent = timerStatus(t);
  if (toggle) { toggle.textContent = timerButtonLabel(t); toggle.disabled = t.remaining === 0; }
  if (skip) skip.hidden = t.phase !== "prep";
}

function toggleRoleTimer() {
  const t = runtime.timer;
  if (!t) return;
  if (t.running) {
    clearInterval(t.interval); t.interval = null; t.running = false;
    updateRoleTimerUI();
    return;
  }
  if (t.remaining <= 0) return;
  t.running = true;
  t.interval = setInterval(() => {
    t.remaining = Math.max(0, t.remaining - 1);
    if (t.remaining === 0) {
      clearInterval(t.interval); t.interval = null; t.running = false;
      if (t.phase === "present") { openRoleRubric(); return; }
    }
    updateRoleTimerUI();
  }, 1000);
  updateRoleTimerUI();
}

function skipToPresentation() {
  const t = runtime.timer;
  if (!t) return;
  if (t.interval) { clearInterval(t.interval); t.interval = null; }
  t.phase = "present";
  t.remaining = 600;
  t.total = 600;
  t.running = false;
  updateRoleTimerUI();
}

function drawScenario(eventId) {
  const ev = EVENTS_BY_ID[eventId];
  if (!ev) return;
  const len = DATA.roleplays.length;
  const current = runtime.roleScenario[eventId] || 0;
  runtime.roleScenario[eventId] = len > 1 ? (current + 1 + Math.floor(Math.random() * (len - 1))) % len : 0;
  runtime.timer = newRoleTimer();
  runtime.roleRubric = null;
  runtime.roleJudge = null;
  runtime.roleLogged = false;
  render(false);
  scrollToSelector(".scenario-card");
}

function openRoleRubric() {
  const route = parseRoute();
  const ev = route.name === "event" ? EVENTS_BY_ID[route.eventId] : null;
  if (!ev || ev.tool !== "roleplay") return;
  const scenario = initRoleScenario(ev);
  const t = runtime.timer;
  if (t) {
    if (t.interval) { clearInterval(t.interval); t.interval = null; }
    t.running = false;
    t.phase = "present";
    t.remaining = 0;
  }
  roleRubricDraft(scenario.id).open = true;
  render(false);
  scrollToSelector("#role-rubric");
}

function openInterviewRubric() {
  const route = parseRoute();
  if (route.name !== "event" || route.eventId !== "job-interview") return;
  const t = runtime.iTimer;
  if (t) {
    if (t.interval) { clearInterval(t.interval); t.interval = null; }
    t.running = false;
    t.remaining = 0;
  }
  const questions = DATA.interviewQuestions;
  const qid = questions.some((q) => q.id === runtime.interviewQuestionId) ? runtime.interviewQuestionId : questions[0].id;
  interviewRubricDraft(qid).open = true;
  render(false);
  scrollToSelector("#interview-rubric");
}

function rateRubric(kind, key, score) {
  const isRole = kind === "role";
  const rubric = isRole ? ROLE_RUBRIC : INTERVIEW_RUBRIC;
  if (!rubric.some((it) => it.key === key) || !RUBRIC_SCORES.includes(score)) return;
  const draft = isRole ? runtime.roleRubric : runtime.interviewRubric;
  if (!draft || !draft.open) return;
  draft.scores[key] = score;
  if (draft.suggested) draft.adjusted = true;
  render(false);
}

function clearRubric(kind) {
  const isRole = kind === "role";
  const draft = isRole ? runtime.roleRubric : runtime.interviewRubric;
  if (!draft) return;
  draft.scores = {};
  draft.note = "";
  draft.suggested = false;
  draft.adjusted = false;
  render(false);
}

function saveRubric(kind, eventId) {
  const isRole = kind === "role";
  const rubric = isRole ? ROLE_RUBRIC : INTERVIEW_RUBRIC;
  const draft = isRole ? runtime.roleRubric : runtime.interviewRubric;
  if (!draft || !draft.open) return;
  if (!rubric.every((it) => RUBRIC_SCORES.includes(Number(draft.scores[it.key])))) { showToast("Score all five rows first."); return; }
  let ref = "";
  let title = "";
  let sessionLabel = "";
  if (isRole) {
    const scenario = DATA.roleplays.find((s) => s.id === draft.scenarioId) || DATA.roleplays[runtime.roleScenario[eventId]];
    if (!scenario) return;
    ref = scenario.id;
    title = scenario.title;
    sessionLabel = `Scored role-play · ${scenario.title}`;
  } else {
    const q = DATA.interviewQuestions.find((it) => it.id === draft.questionId);
    if (!q) return;
    ref = q.id;
    title = q.question;
    sessionLabel = `Scored answer · ${q.question}`;
  }
  const scores = {};
  rubric.forEach((it) => { scores[it.key] = Number(draft.scores[it.key]); });
  const total = rubric.reduce((sum, it) => sum + scores[it.key], 0);
  const entry = { id: newRubricId(), date: todayKey(), ts: Date.now(), ref, title, scores, total, max: rubricMax(rubric), note: String(draft.note || "").trim().slice(0, 400) };
  if (isRole) {
    state.roleHistory = (state.roleHistory || []).concat(entry).slice(-80);
    if (!runtime.roleLogged) { state.roleReps = (state.roleReps || 0) + 1; state.roleDone = Array.from(new Set([...(state.roleDone || []), ref])); runtime.roleLogged = true; }
    logSession(eventId || "food-marketing", "roleplay", sessionLabel);
  } else {
    state.interviewHistory = (state.interviewHistory || []).concat(entry).slice(-80);
    if (!Array.isArray(state.interviewDone)) state.interviewDone = [];
    if (!state.interviewDone.includes(ref)) state.interviewDone.push(ref);
    if (!runtime.interviewLogged) { runtime.interviewLogged = true; logSession("job-interview", "interview", sessionLabel); }
    saveState();
  }
  draft.open = false;
  draft.saved = true;
  draft.scores = {};
  draft.note = "";
  draft.suggested = false;
  draft.adjusted = false;
  saveState();
  showToast(`Score saved: ${total}/${entry.max}.`);
  render(false);
  scrollToSelector(".rubric-history");
}

function logRoleplay(eventId) {
  const ev = EVENTS_BY_ID[eventId];
  if (!ev) return;
  const scenario = DATA.roleplays[runtime.roleScenario[eventId]];
  if (!scenario) return;
  state.roleReps = (state.roleReps || 0) + 1;
  state.roleDone = Array.from(new Set([...(state.roleDone || []), scenario.id]));
  runtime.roleLogged = true;
  logSession(eventId, "roleplay", `Food Marketing role-play · ${scenario.title}`);
  runtime.timer = newRoleTimer();
  showToast(`Rep logged. ${plural(state.roleReps, "role-play rep")} total.`);
  render(false);
}

/* Interview */
function updateInterviewTimerUI() {
  const t = runtime.iTimer;
  if (!t) return;
  const display = document.getElementById("itimer-display");
  if (!display) return;
  const status = document.getElementById("itimer-status");
  const toggle = document.getElementById("itimer-toggle");
  const bar = document.getElementById("itimer-bar");
  const pct = t.total ? (t.remaining / t.total) * 100 : 0;
  display.textContent = clock(t.remaining);
  if (status) status.textContent = interviewTimerStatus(t);
  if (bar) bar.style.width = `${pct}%`;
  if (toggle) {
    toggle.disabled = t.remaining === 0;
    toggle.textContent = t.running ? "Pause" : t.remaining === 0 ? "Time" : t.remaining === t.total ? "Start" : "Resume";
  }
}

function toggleInterviewTimer() {
  const t = runtime.iTimer;
  if (!t) return;
  if (t.running) {
    clearInterval(t.interval); t.interval = null; t.running = false;
    updateInterviewTimerUI();
    return;
  }
  if (t.remaining <= 0) return;
  t.running = true;
  t.interval = setInterval(() => {
    t.remaining = Math.max(0, t.remaining - 1);
    if (t.remaining === 0) {
      clearInterval(t.interval); t.interval = null; t.running = false;
      openInterviewRubric();
      return;
    }
    updateInterviewTimerUI();
  }, 1000);
  updateInterviewTimerUI();
}

function resetInterviewTimer() {
  runtime.iTimer = newInterviewTimer(runtime.interviewQuestionId);
  render(false);
}

function selectQuestion(id) {
  if (!DATA.interviewQuestions.some((q) => q.id === id)) return;
  runtime.interviewQuestionId = id;
  runtime.iTimer = newInterviewTimer(id);
  runtime.interviewRubric = null;
  runtime.interviewJudge = null;
  runtime.interviewLogged = false;
  render(false);
  scrollToSelector(".question-card", "nearest");
}

function nextQuestion() {
  const questions = DATA.interviewQuestions;
  const idx = questions.findIndex((q) => q.id === runtime.interviewQuestionId);
  const next = questions[(idx + 1) % questions.length];
  runtime.interviewQuestionId = next.id;
  runtime.iTimer = newInterviewTimer(next.id);
  runtime.interviewRubric = null;
  runtime.interviewJudge = null;
  runtime.interviewLogged = false;
  render(false);
  scrollToSelector(".question-card");
}

function markInterviewPracticed(id) {
  const q = DATA.interviewQuestions.find((item) => item.id === id);
  if (!q) return;
  state.interviewDone = state.interviewDone || [];
  if (state.interviewDone.includes(id)) return;
  state.interviewDone.push(id);
  runtime.interviewLogged = true;
  logSession("job-interview", "interview", `Practiced: ${q.question}`);
  const allDone = state.interviewDone.length >= DATA.interviewQuestions.length;
  showToast(allDone ? "All 12 interview questions practiced. Run them again under time." : `Answer logged. ${state.interviewDone.length} of ${DATA.interviewQuestions.length} practiced.`);
  render(false);
  scrollToSelector(".q-title", "nearest");
}

/* Speech: hear the term (works on iOS Safari and offline) */
let speechVoices = [];
function speechSupported() {
  return typeof window !== "undefined" && !!window.speechSynthesis && typeof window.speechSynthesis.speak === "function" && typeof SpeechSynthesisUtterance !== "undefined";
}
function refreshSpeechVoices() {
  if (!speechSupported()) return speechVoices;
  try { speechVoices = window.speechSynthesis.getVoices() || []; } catch (err) { speechVoices = []; }
  return speechVoices;
}
function pickSpeechVoice() {
  if (!speechVoices.length) refreshSpeechVoices();
  const voices = speechVoices || [];
  const enUs = voices.filter((v) => /^en[-_]us$/i.test(v.lang || ""));
  const en = voices.filter((v) => /^en[-_]/i.test(v.lang || ""));
  const pool = enUs.length ? enUs : en;
  if (!pool.length) return null;
  const local = pool.find((v) => v.localService);
  return local || pool[0];
}
function speechButtonText(idle, context) {
  const st = runtime.speech.status;
  if (st === "speaking") return "🔊 Speaking…";
  if (st === "unavailable") return "Speech is not available on this device";
  if (st === "retry") return context === "exam" ? "Tap again to hear the question" : "Tap again to hear the term";
  return idle;
}
function speechHintText(context) {
  const st = runtime.speech.status;
  if (st === "unavailable") return context === "exam"
    ? "Text-to-speech did not start on this device. Check silent mode and browser speech settings, or read the question on screen."
    : "Text-to-speech did not start on this device. Check silent mode and browser speech settings, or use the definition and word parts.";
  if (st === "retry") return "The first try did not start. Tap once more to hear it.";
  if (context === "exam") return "Tap to hear the question read aloud. You can also read it on screen.";
  return "Listen, then answer. If audio does not play, use the definition and word parts.";
}
function applySpeechUI() {
  const st = runtime.speech.status;
  document.querySelectorAll(".speech-btn-label").forEach((labelEl) => {
    const btn = labelEl.closest(".speech-btn");
    const idle = (btn && btn.dataset.idleLabel) || "🔊 Hear the term";
    labelEl.textContent = speechButtonText(idle, (btn && btn.dataset.hint) || "term");
  });
  document.querySelectorAll(".speech-btn").forEach((btn) => {
    btn.classList.toggle("speaking", st === "speaking");
    btn.classList.toggle("unavailable", st === "unavailable");
    btn.classList.toggle("retry", st === "retry");
    btn.setAttribute("aria-busy", st === "speaking" ? "true" : "false");
  });
  document.querySelectorAll(".speech-hint").forEach((h) => { h.textContent = speechHintText(h.dataset.hint || "term"); });
}
function stopSpeech(resetStatus) {
  const sp = runtime.speech;
  if (!sp) return;
  if (sp.watchdog) { clearTimeout(sp.watchdog); sp.watchdog = null; }
  if (sp.replaceTimer) { clearTimeout(sp.replaceTimer); sp.replaceTimer = null; }
  sp.active = false;
  sp.utterance = null;
  try { if (speechSupported()) window.speechSynthesis.cancel(); } catch (err) { /* ignore */ }
  if (resetStatus) { sp.status = "idle"; sp.retries = 0; sp.key = ""; }
  else if (sp.status === "speaking") sp.status = "idle";
}
function speakTerm(text) {
  const clean = String(text || "").trim();
  const sp = runtime.speech;
  if (!clean) return;
  if (!speechSupported()) {
    sp.status = "unavailable";
    applySpeechUI();
    showToast("Speech is not available on this device.");
    return;
  }
  const synth = window.speechSynthesis;
  // Voices often arrive after the first tap. Read them now, and keep en-US as the fallback.
  const voice = pickSpeechVoice();
  if (sp.watchdog) { clearTimeout(sp.watchdog); sp.watchdog = null; }
  if (sp.replaceTimer) { clearTimeout(sp.replaceTimer); sp.replaceTimer = null; }
  const wasBusy = !!(synth.speaking || synth.pending || sp.active);
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = voice && voice.lang ? voice.lang : "en-US";
  if (voice) utterance.voice = voice;
  utterance.rate = speechRateValue();
  utterance.pitch = 1;
  utterance.volume = 1;
  sp.utterance = utterance;
  sp.key = clean;
  sp.status = "speaking";
  sp.active = true;
  let started = false;
  utterance.onstart = () => {
    if (sp.utterance !== utterance) return;
    started = true;
    sp.retries = 0;
    sp.status = "speaking";
    if (sp.watchdog) { clearTimeout(sp.watchdog); sp.watchdog = null; }
    applySpeechUI();
  };
  const finish = () => {
    if (sp.utterance !== utterance) return;
    sp.active = false;
    if (sp.status === "speaking") sp.status = "idle";
    applySpeechUI();
  };
  utterance.onend = finish;
  utterance.onerror = (ev) => {
    if (sp.utterance !== utterance) return;
    sp.active = false;
    if (sp.watchdog) { clearTimeout(sp.watchdog); sp.watchdog = null; }
    const code = ev && ev.error ? ev.error : "";
    if (code === "interrupted" || code === "canceled") { if (sp.status === "speaking") sp.status = "idle"; applySpeechUI(); return; }
    if (sp.retries < 1) { sp.retries = 1; sp.status = "retry"; } else { sp.status = "unavailable"; }
    applySpeechUI();
  };
  const runSpeak = () => {
    try {
      synth.speak(utterance);
    } catch (err) {
      sp.active = false;
      sp.status = "unavailable";
      applySpeechUI();
      showToast("Speech is not available on this device.");
      return;
    }
    applySpeechUI();
    sp.watchdog = setTimeout(() => {
      if (sp.utterance !== utterance || started) return;
      sp.active = false;
      if (sp.retries < 1) { sp.retries = 1; sp.status = "retry"; } else { sp.status = "unavailable"; }
      applySpeechUI();
    }, 1000);
  };
  if (wasBusy) {
    // Cancel the old word first. On iOS, speak right after cancel can be dropped, so wait one short beat.
    try { synth.cancel(); } catch (err) { /* ignore */ }
    sp.replaceTimer = setTimeout(runSpeak, 80);
  } else {
    // iOS needs speak() directly inside the tap, with no timer or await before it.
    runSpeak();
  }
}

function checkSpelling() {
  const sp = runtime.spell;
  if (!sp || sp.checked || sp.finished) return;
  const input = document.getElementById("spell-input");
  const value = input ? input.value : sp.value;
  const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");
  if (!norm(value)) return;
  const term = sp.terms[sp.index];
  const correct = norm(value) === norm(term.word);
  sp.value = value;
  sp.checked = true;
  sp.correct = correct;
  sp.results[sp.index] = correct;
  if (correct) sp.score += 1;
  render(false);
  scrollToSelector(".spell-feedback", "nearest");
}

function nextSpelling() {
  const sp = runtime.spell;
  if (!sp || !sp.checked || sp.finished) return;
  stopSpeech(true);
  const ev = EVENTS_BY_ID["medical-spelling"];
  if (sp.index >= sp.terms.length - 1) {
    sp.finished = true;
    const total = sp.terms.length;
    const prev = state.spellBest[ev.id];
    if (!prev || sp.score > prev.score) state.spellBest[ev.id] = { score: sp.score, total, date: todayKey() };
    logSession(ev.id, "spelling", `Medical Spelling drill · ${sp.score}/${total}`);
    render(false);
    scrollToSelector(".tool-shell");
  } else {
    sp.index += 1;
    sp.value = "";
    sp.checked = false;
    sp.correct = null;
    render(false);
    scrollToSelector(".spell-card");
  }
}

function restartSpelling() {
  stopSpeech(true);
  startSpellRound();
  render(false);
  scrollToSelector(".spell-card");
}

function setSkillRating(eventId, key, rating) {
  const ev = EVENTS_BY_ID[eventId];
  if (!ev || !eventSkillItems(ev).some((it) => it.key === key) || !["notyet", "shaky", "solid"].includes(rating)) return;
  if (!isPlainObject(state.skillChecks)) state.skillChecks = {};
  const src = state.skillChecks[eventId];
  const ratings = isPlainObject(src) ? Object.assign({}, src) : {};
  if (Array.isArray(src)) src.forEach((oldKey) => { ratings[oldKey] = "solid"; });
  ratings[key] = rating;
  state.skillChecks[eventId] = ratings;
  saveState();
  render(false);
}

function toggleSkillCheck(eventId, key) {
  setSkillRating(eventId, key, skillRating(eventId, key) === "solid" ? "notyet" : "solid");
}

function toggleShakySkillFilter(eventId) {
  if (!EVENTS_BY_ID[eventId]) return;
  if (!runtime.skillFilter) runtime.skillFilter = {};
  runtime.skillFilter[eventId] = !runtime.skillFilter[eventId];
  render(false);
}

function resetProgress() {
  if (!window.confirm("Reset all progress? This clears quiz scores, mock exam bests, card mastery, practice logs, and notes. Your name and event dates will stay.")) return;
  const keepName = state.name;
  const keepDates = state.dates;
  state = freshState();
  state.name = keepName;
  state.dates = keepDates;
  runtime = freshRuntime();
  saveState();
  showToast("Progress reset. Your name and dates are still saved.");
  render(false);
}

/* Backup and restore */
const BACKUP_APP = "Tamarack";
const LEGACY_BACKUP_APPS = ["Shamrock"];
const BACKUP_VERSION = 2;
const LAST_BACKUP_KEY = "tamarack-last-backup";

function markBackedUp() {
  try { localStorage.setItem(LAST_BACKUP_KEY, String(Date.now())); } catch (err) { /* storage can be blocked */ }
}

function lastBackupLabel() {
  let ts = 0;
  try { ts = Number(localStorage.getItem(LAST_BACKUP_KEY)) || 0; } catch (err) { ts = 0; }
  if (!ts) return "No backup saved yet on this device.";
  const d = new Date(ts);
  try {
    return `Last backup: ${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} at ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}.`;
  } catch (err) {
    return "Backup saved on this device.";
  }
}

function refreshBackupLabel() {
  const el = document.querySelector(".backup-last");
  if (el) el.textContent = lastBackupLabel();
}

function isPlainObject(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function backupJson() {
  return JSON.stringify({ app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), state }, null, 2);
}

function sanitizeBackupState(input) {
  if (!isPlainObject(input)) throw new Error("That backup does not contain Tamarack progress.");
  const clean = freshState();
  if (typeof input.name === "string") clean.name = input.name.slice(0, 24);
  const eventIds = new Set(EVENTS.map((ev) => ev.id));
  if (isPlainObject(input.dates)) {
    EVENTS.forEach((ev) => {
      const v = input.dates[ev.id];
      if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)) clean.dates[ev.id] = v;
    });
  }
  if (isPlainObject(input.cardsKnown)) {
    EVENTS.forEach((ev) => {
      const list = input.cardsKnown[ev.id];
      if (!Array.isArray(list)) return;
      clean.cardsKnown[ev.id] = Array.from(new Set(list.filter((n) => Number.isInteger(n) && n >= 0 && n < ev.flashcards.length))).sort((a, b) => a - b);
    });
  }
  clean.cardReview = {};
  if (isPlainObject(input.cardReview)) {
    EVENTS.forEach((ev) => {
      const src = input.cardReview[ev.id];
      if (!isPlainObject(src)) return;
      const kept = {};
      Object.keys(src).forEach((k) => {
        const idx = Number(k);
        const entry = src[k];
        if (!Number.isInteger(idx) || idx < 0 || idx >= ev.flashcards.length || !isPlainObject(entry)) return;
        const box = Number.isFinite(entry.box) ? Math.max(0, Math.min(REVIEW_INTERVALS.length, Math.trunc(entry.box))) : 0;
        const due = typeof entry.due === "string" && /^\d{4}-\d{2}-\d{2}$/.test(entry.due) ? entry.due : todayKey();
        kept[idx] = { box, due, last: typeof entry.last === "string" ? entry.last.slice(0, 10) : "" };
      });
      clean.cardReview[ev.id] = kept;
    });
  }
  const readBest = (source, withExam) => {
    const out = {};
    if (!isPlainObject(source)) return out;
    EVENTS.forEach((ev) => {
      const b = source[ev.id];
      if (!isPlainObject(b) || !Number.isFinite(b.score) || !Number.isFinite(b.total) || b.total <= 0) return;
      const total = Math.max(1, Math.trunc(b.total));
      const entry = { score: Math.max(0, Math.min(total, Math.trunc(b.score))), total, date: typeof b.date === "string" ? b.date.slice(0, 10) : "" };
      if (withExam) {
        entry.timeUsedSeconds = Number.isFinite(b.timeUsedSeconds) ? Math.max(0, Math.trunc(b.timeUsedSeconds)) : 0;
        entry.minutes = Number.isFinite(b.minutes) ? Math.max(0, Math.trunc(b.minutes)) : 0;
      }
      out[ev.id] = entry;
    });
    return out;
  };
  clean.quizBest = readBest(input.quizBest, false);
  clean.examBest = readBest(input.examBest, true);
  clean.spellBest = readBest(input.spellBest, false);
  clean.roleReps = Number.isFinite(input.roleReps) ? Math.max(0, Math.trunc(input.roleReps)) : 0;
  const readIdList = (list) => Array.isArray(list) ? Array.from(new Set(list.filter((id) => typeof id === "string" && id.length <= 120))).slice(0, 500) : [];
  clean.roleDone = readIdList(input.roleDone);
  clean.interviewDone = readIdList(input.interviewDone);
  const safePlanDate = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
  const inPlan = isPlainObject(input.plan) ? input.plan : {};
  const rawMin = Number.isFinite(inPlan.minutes) ? Math.max(5, Math.min(180, Math.trunc(inPlan.minutes))) : 25;
  const pMin = PLAN_MINUTES.reduce((best, m) => (Math.abs(m - rawMin) < Math.abs(best - rawMin) ? m : best), 25);
  const rawGoal = Number.isFinite(inPlan.cardGoal) ? Math.max(5, Math.min(60, Math.trunc(inPlan.cardGoal))) : 10;
  const pGoal = CARD_GOALS.reduce((best, g) => (Math.abs(g - rawGoal) < Math.abs(best - rawGoal) ? g : best), 10);
  const pDays = [3, 4, 5, 6, 7].includes(Number(inPlan.daysPerWeek)) ? Number(inPlan.daysPerWeek) : 5;
  const pQuestions = [5, 10, 15, 20, 25].includes(Number(inPlan.questionGoal)) ? Number(inPlan.questionGoal) : 10;
  clean.plan = { hosaDate: safePlanDate(inPlan.hosaDate), decaDate: safePlanDate(inPlan.decaDate), minutes: pMin, daysPerWeek: pDays, cardGoal: pGoal, questionGoal: pQuestions, speechRate: SPEECH_RATES[inPlan.speechRate] ? inPlan.speechRate : "normal" };
  clean.planChecks = { date: "", keys: [] };
  if (isPlainObject(input.planChecks)) {
    clean.planChecks = {
      date: safePlanDate(input.planChecks.date),
      keys: Array.isArray(input.planChecks.keys) ? Array.from(new Set(input.planChecks.keys.filter((k) => typeof k === "string" && k.length <= 40))).slice(0, 40) : []
    };
  }
  clean.wins = { date: "", keys: [] };
  if (isPlainObject(input.wins)) {
    clean.wins = {
      date: safePlanDate(input.wins.date),
      keys: Array.isArray(input.wins.keys) ? Array.from(new Set(input.wins.keys.filter((k) => k === "cardGoal" || k === "fullGoal"))) : []
    };
  }
  clean.skillChecks = {};
  if (isPlainObject(input.skillChecks)) {
    EVENTS.forEach((ev) => {
      const items = eventSkillItems(ev);
      const keys = new Set(items.map((it) => it.key));
      const src = input.skillChecks[ev.id];
      if (Array.isArray(src)) {
        const migrated = {};
        src.filter((k) => typeof k === "string" && keys.has(k)).forEach((k) => { migrated[k] = "solid"; });
        if (Object.keys(migrated).length) clean.skillChecks[ev.id] = migrated;
      } else if (isPlainObject(src)) {
        const kept = {};
        Object.keys(src).forEach((k) => { if (keys.has(k) && ["notyet", "shaky", "solid"].includes(src[k])) kept[k] = src[k]; });
        if (Object.keys(kept).length) clean.skillChecks[ev.id] = kept;
      }
    });
  }
  if (isPlainObject(input.roleNotes)) {
    Object.keys(input.roleNotes).slice(0, 500).forEach((id) => {
      const v = input.roleNotes[id];
      if (typeof v === "string" && id.length <= 120) clean.roleNotes[id] = v.slice(0, 5000);
    });
  }
  if (isPlainObject(input.interviewNotes)) {
    Object.keys(input.interviewNotes).slice(0, 500).forEach((qid) => {
      const notes = input.interviewNotes[qid];
      if (!isPlainObject(notes) || qid.length > 120) return;
      const kept = {};
      Object.keys(notes).slice(0, 20).forEach((key) => {
        if (typeof notes[key] === "string" && key.length <= 40) kept[key] = notes[key].slice(0, 5000);
      });
      clean.interviewNotes[qid] = kept;
    });
  }
  if (isPlainObject(input.dailyCards) && typeof input.dailyCards.date === "string") {
    clean.dailyCards = { date: input.dailyCards.date.slice(0, 10), count: Number.isFinite(input.dailyCards.count) ? Math.max(0, Math.trunc(input.dailyCards.count)) : 0 };
  }
  if (isPlainObject(input.dailyQuestions) && typeof input.dailyQuestions.date === "string") {
    clean.dailyQuestions = { date: input.dailyQuestions.date.slice(0, 10), count: Number.isFinite(input.dailyQuestions.count) ? Math.max(0, Math.trunc(input.dailyQuestions.count)) : 0 };
  }
  clean.goalDays = Array.isArray(input.goalDays) ? Array.from(new Set(input.goalDays.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)))).slice(-60) : [];
  clean.missedCards = [];
  if (Array.isArray(input.missedCards)) {
    const seenMissed = new Set();
    input.missedCards.slice(-500).forEach((c) => {
      if (!isPlainObject(c) || !eventIds.has(c.eventId) || !EXAM_CONFIGS[c.eventId]) return;
      const bank = examBank(c.eventId);
      const b = Number(c.b);
      if (!Number.isInteger(b) || b < 0 || b >= bank.length) return;
      const key = missedKey(c.eventId, b);
      if (seenMissed.has(key)) return;
      seenMissed.add(key);
      clean.missedCards.push({
        eventId: c.eventId,
        b,
        ts: Number.isFinite(c.ts) ? Math.max(0, Math.trunc(c.ts)) : 0,
        missed: Number.isFinite(c.missed) ? Math.max(1, Math.trunc(c.missed)) : 1,
        correctStreak: Number.isFinite(c.correctStreak) ? Math.max(0, Math.min(2, Math.trunc(c.correctStreak))) : 0,
        cleared: c.cleared === true,
        clearedAt: c.cleared === true && typeof c.clearedAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(c.clearedAt) ? c.clearedAt : "",
        lastDate: typeof c.lastDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(c.lastDate) ? c.lastDate : ""
      });
    });
  }
  if (Array.isArray(input.examAttempts)) {
    const seenAttempts = new Set();
    input.examAttempts.slice(-80).forEach((a) => {
      if (!isPlainObject(a) || !eventIds.has(a.eventId) || !EXAM_CONFIGS[a.eventId] || !Array.isArray(a.items) || !a.items.length) return;
      const aid = typeof a.id === "string" && a.id.length > 0 && a.id.length <= 40 ? a.id : "a" + Math.random().toString(36).slice(2, 9);
      if (seenAttempts.has(aid)) return;
      seenAttempts.add(aid);
      const bank = examBank(a.eventId);
      const items = [];
      a.items.slice(0, Math.max(200, bank.length)).forEach((it) => {
        if (!isPlainObject(it)) return;
        const b = Number(it.b);
        if (!Number.isInteger(b) || b < 0 || b >= bank.length) return;
        const n = bank[b].options.length;
        const o = Array.isArray(it.o) ? it.o.map(Number) : [];
        if (o.length !== n || new Set(o).size !== n || o.some((x) => !Number.isInteger(x) || x < 0 || x >= n)) return;
        const g = Number.isInteger(it.g) && it.g >= -1 && it.g < n ? it.g : -1;
        items.push({ b, o, g });
      });
      if (!items.length) return;
      const total = items.length;
      const score = items.filter((it) => it.g >= 0 && it.g === it.o.indexOf(bank[it.b].answer)).length;
      const date = typeof a.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(a.date) ? a.date : todayKey();
      clean.examAttempts.push({
        id: aid,
        eventId: a.eventId,
        date,
        ts: Number.isFinite(a.ts) ? a.ts : 0,
        score,
        total,
        minutes: Number.isFinite(a.minutes) ? Math.max(0, Math.min(240, Math.trunc(a.minutes))) : 0,
        timeUsedSeconds: Number.isFinite(a.timeUsedSeconds) ? Math.max(0, Math.trunc(a.timeUsedSeconds)) : 0,
        retryOf: typeof a.retryOf === "string" && a.retryOf.length <= 40 ? a.retryOf : "",
        mode: ["full", "retry", "topic", "weak", "timed"].includes(a.mode) ? a.mode : (typeof a.retryOf === "string" && a.retryOf ? "retry" : "full"),
        label: ["retry", "topic", "weak", "timed"].includes(a.mode) && typeof a.label === "string" ? a.label.slice(0, 160) : "",
        items
      });
    });
  }
  if (!Array.isArray(input.missedCards)) clean.missedCards = deriveMissedFromAttempts(clean.examAttempts);
  const readRubricHistory = (source, rubric, validRef) => {
    const out = [];
    if (!Array.isArray(source)) return out;
    const keys = rubricKeys(rubric);
    source.slice(-80).forEach((e) => {
      if (!isPlainObject(e) || !isPlainObject(e.scores)) return;
      const ref = typeof e.ref === "string" && e.ref.length <= 120 ? e.ref : "";
      if (validRef && !validRef(ref)) return;
      const scores = {};
      let ok = true;
      keys.forEach((k) => { const v = Number(e.scores[k]); if (!RUBRIC_SCORES.includes(v)) ok = false; else scores[k] = v; });
      if (!ok) return;
      const total = keys.reduce((sum, k) => sum + scores[k], 0);
      out.push({
        id: typeof e.id === "string" && e.id.length > 0 && e.id.length <= 40 ? e.id : newRubricId(),
        date: typeof e.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.date) ? e.date : todayKey(),
        ts: Number.isFinite(e.ts) ? e.ts : 0,
        ref,
        title: typeof e.title === "string" ? e.title.slice(0, 200) : "",
        scores,
        total,
        max: rubricMax(rubric),
        note: typeof e.note === "string" ? e.note.slice(0, 400) : ""
      });
    });
    return out;
  };
  const scenarioIds = new Set(DATA.roleplays.map((s) => s.id));
  const interviewIds = new Set(DATA.interviewQuestions.map((q) => q.id));
  clean.roleHistory = readRubricHistory(input.roleHistory, ROLE_RUBRIC, (ref) => scenarioIds.has(ref));
  clean.interviewHistory = readRubricHistory(input.interviewHistory, INTERVIEW_RUBRIC, (ref) => interviewIds.has(ref));
  if (Array.isArray(input.sessions)) {
    clean.sessions = input.sessions.slice(-200).filter(isPlainObject).map((s) => ({
      date: typeof s.date === "string" ? s.date.slice(0, 10) : "",
      ts: Number.isFinite(s.ts) ? s.ts : 0,
      eventId: (eventIds.has(s.eventId) || s.eventId === "review") ? s.eventId : "",
      type: typeof s.type === "string" ? s.type.slice(0, 24) : "study",
      label: typeof s.label === "string" ? s.label.slice(0, 120) : "Study rep"
    })).filter((s) => s.date && s.eventId);
  }
  return clean;
}

function parseBackupText(text) {
  let parsed;
  try { parsed = JSON.parse(String(text || "").trim()); } catch (err) { throw new Error("That backup is not valid JSON."); }
  const backupApp = isPlainObject(parsed) ? parsed.app : "";
  const knownApp = backupApp === BACKUP_APP || LEGACY_BACKUP_APPS.includes(backupApp) || backupApp === "" || backupApp === undefined;
  if (!isPlainObject(parsed) || !knownApp || !isPlainObject(parsed.state)) throw new Error("That is not a Tamarack backup.");
  return sanitizeBackupState(parsed.state);
}

async function downloadBackup() {
  const text = backupJson();
  const filename = `tamarack-progress-${todayKey()}.json`;
  let file = null;
  try { file = new File([text], filename, { type: "application/json" }); } catch (err) { file = null; }
  if (file && isIosDevice() && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Tamarack backup", text: "Tamarack progress backup" });
      markBackedUp();
      refreshBackupLabel();
      showToast("Backup ready. Choose where to save it.");
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
      /* if the share sheet fails, fall through to the download */
    }
  }
  try {
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    markBackedUp();
    refreshBackupLabel();
    showToast(isIosDevice() ? "Backup downloaded. Check the Files app." : "Backup downloaded.");
  } catch (err) {
    showToast("Could not download the backup. Try Copy backup.");
  }
}

async function copyBackup() {
  const text = backupJson();
  try {
    if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error("Clipboard not available");
    await navigator.clipboard.writeText(text);
    markBackedUp();
    refreshBackupLabel();
    showToast("Backup copied. Paste it somewhere safe.");
  } catch (err) {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      if (ok) { markBackedUp(); refreshBackupLabel(); }
      showToast(ok ? "Backup copied. Paste it somewhere safe." : "Could not copy. Use Download backup instead.");
    } catch (err2) {
      showToast("Could not copy. Use Download backup instead.");
    }
  }
}

function restoreBackup(text) {
  let restored;
  try { restored = parseBackupText(text); } catch (err) { showToast(err.message || "Could not read that backup."); return false; }
  if (!window.confirm("Restore this backup? It will replace your current saved progress on this device.")) return false;
  state = restored;
  runtime = freshRuntime();
  ensureReviewSchedule();
  saveState();
  showToast("Progress restored from backup.");
  render(false);
  return true;
}

/* PWA: offline status, install prompt, and service worker */
const PWA_INSTALL_KEY = "tamarack-install-dismissed";
let deferredInstallPrompt = null;
let installDismissed = false;
try { installDismissed = sessionStorage.getItem(PWA_INSTALL_KEY) === "1"; } catch (err) { installDismissed = false; }

function isStandaloneMode() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.navigator.standalone === true;
}

function isIosDevice() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent || "") ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function renderInstallUI() {
  const root = document.getElementById("install-root");
  if (!root) return;
  const hide = () => {
    root.hidden = true;
    root.innerHTML = "";
    document.body.classList.remove("has-install-prompt");
  };
  if (isStandaloneMode() || installDismissed) { hide(); return; }
  if (deferredInstallPrompt) {
    root.innerHTML = `<div class="install-card"><span class="install-text">Add Tamarack to your home screen.</span><button class="install-btn" type="button" data-action="install-app">Install app</button><button class="install-dismiss" type="button" data-action="dismiss-install" aria-label="Dismiss install prompt">×</button></div>`;
  } else if (isIosDevice()) {
    root.innerHTML = `<div class="install-card"><span class="install-text">On iPhone: tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</span><button class="install-dismiss" type="button" data-action="dismiss-install" aria-label="Dismiss install instructions">×</button></div>`;
  } else {
    hide();
    return;
  }
  root.hidden = false;
  document.body.classList.add("has-install-prompt");
}

async function promptInstall() {
  if (!deferredInstallPrompt) return;
  const promptEvent = deferredInstallPrompt;
  deferredInstallPrompt = null;
  try {
    promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice && choice.outcome === "accepted") showToast("Installing Tamarack…");
  } catch (err) { /* the browser may refuse a second prompt */ }
  renderInstallUI();
}

function dismissInstallPrompt() {
  installDismissed = true;
  try { sessionStorage.setItem(PWA_INSTALL_KEY, "1"); } catch (err) { /* storage can be blocked */ }
  renderInstallUI();
}

function initInstallPrompt() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    renderInstallUI();
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    renderInstallUI();
    showToast("Tamarack is installed.");
  });
  renderInstallUI();
}

function updateOfflineBanner() {
  const banner = document.getElementById("offline-banner");
  if (!banner) return;
  const offline = navigator.onLine === false;
  banner.hidden = !offline;
  document.body.classList.toggle("is-offline", offline);
}

function initOfflineState() {
  window.addEventListener("offline", updateOfflineBanner);
  window.addEventListener("online", () => {
    updateOfflineBanner();
    showToast("Back online.");
  });
  updateOfflineBanner();
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  const start = () => {
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((registration) => {
        registration.update().catch(() => {});
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") registration.update().catch(() => {});
        });
      })
      .catch((err) => { console.warn("Offline cache could not start.", err); });
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

/* Events */
document.addEventListener("click", (e) => {
  const navLink = e.target.closest("a[href^='#/']");
  if (navLink) { closeSidebar(); runtime.questionPreview = null; }
  const el = e.target.closest("[data-action]");
  if (!el || el.disabled) return;
  const action = el.dataset.action;
  const eventId = el.dataset.eventId;
  switch (action) {
    case "toggle-sidebar": toggleSidebar(); break;
    case "close-sidebar": closeSidebar(); break;
    case "scroll-plan": { const plan = document.getElementById("daily-plan"); if (plan) plan.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" }); break; }
    case "flip-card": flipCard(el); break;
    case "card-known": rateCard(eventId, true); break;
    case "card-learning": rateCard(eventId, false); break;
    case "shuffle-deck": resetDeck(eventId, true); break;
    case "restart-deck": resetDeck(eventId, false); break;
    case "quiz-answer": answerQuiz(eventId, Number(el.dataset.index)); break;
    case "quiz-next": nextQuiz(eventId); break;
    case "quiz-restart": restartQuiz(eventId); break;
    case "exam-start": runtime.questionPreview = null; startExam(eventId); break;
    case "timed-start": startTimedPractice(eventId, el.dataset.mode === "all" ? "all" : "25"); break;
    case "qotd-reveal": { const daily = questionOfTheDay(); if (el.dataset.date === daily.date) { runtime.qotdRevealDate = daily.date; render(false); } break; }
    case "exam-answer": answerExam(Number(el.dataset.index)); break;
    case "exam-flag": toggleExamFlag(); break;
    case "exam-prev": moveExam(-1); break;
    case "exam-next": moveExam(1); break;
    case "exam-jump": jumpExam(Number(el.dataset.index)); break;
    case "exam-submit": submitExam(); break;
    case "exam-time": setExamMinutes(eventId, Number(el.dataset.minutes)); break;
    case "scroll-review": scrollToSelector("#exam-review"); break;
    case "exam-close-result": runtime.exam = null; runtime.examAttemptId = null; runtime.questionPreview = null; render(true); break;
    case "exam-practice-topic": startTopicPractice(eventId, (runtime.examTopicChoice && runtime.examTopicChoice[eventId]) || "weak"); break;
    case "focus-weakest": startWeakestFocus(); break;
    case "exam-hear": { const ex = runtime.exam; if (ex && !ex.finished) { const item = ex.items[ex.index]; if (item) speakTerm(item.q); } break; }
    case "exam-retry-missed": startRetryMissed(eventId, el.dataset.attemptId || ""); break;
    case "missed-start": startMissedDeck(); break;
    case "missed-restart": startMissedDeck(); break;
    case "missed-answer": answerMissedQuestion(Number(el.dataset.answerIndex)); break;
    case "missed-next": continueMissedCard(); break;
    case "print-sheet": printEventSheet(eventId); break;
    case "role-finish": openRoleRubric(); break;
    case "role-judge-start": startJudge("role"); break;
    case "role-judge-send": sendJudge("role"); break;
    case "role-judge-verdict": finishJudge("role"); break;
    case "role-judge-reset": resetJudge("role"); break;
    case "role-judge-rubric": scrollToSelector("#role-rubric"); break;
    case "interview-finish": openInterviewRubric(); break;
    case "interview-judge-start": startJudge("interview"); break;
    case "interview-judge-send": sendJudge("interview"); break;
    case "interview-judge-verdict": finishJudge("interview"); break;
    case "interview-judge-reset": resetJudge("interview"); break;
    case "interview-judge-rubric": scrollToSelector("#interview-rubric"); break;
    case "rubric-rate": rateRubric(el.dataset.kind, el.dataset.key, Number(el.dataset.score)); break;
    case "rubric-clear": clearRubric(el.dataset.kind); break;
    case "save-rubric": saveRubric(el.dataset.kind, eventId); break;
    case "draw-scenario": drawScenario(eventId); break;
    case "timer-toggle": toggleRoleTimer(); break;
    case "timer-reset": runtime.timer = newRoleTimer(); render(false); break;
    case "timer-skip": skipToPresentation(); break;
    case "log-roleplay": logRoleplay(eventId); break;
    case "select-question": selectQuestion(el.dataset.id); break;
    case "interview-next": nextQuestion(); break;
    case "interview-practice": markInterviewPracticed(el.dataset.id); break;
    case "itimer-toggle": toggleInterviewTimer(); break;
    case "itimer-reset": resetInterviewTimer(); break;
    case "spell-hear": { const sp = runtime.spell; if (sp && !sp.finished) speakTerm(sp.terms[sp.index].word); break; }
    case "spell-mode": stopSpeech(true); runtime.spellMode = el.dataset.mode === "listen" ? "listen" : "read"; render(false); autoSpeakSpell(); break;
    case "card-hear": { const ev = EVENTS_BY_ID[eventId]; const deck = ev ? initDeck(ev) : null; if (ev && deck && !deck.finished) { const card = ev.flashcards[deck.order[deck.index]]; if (card) speakTerm(card.term); } break; }
    case "spell-check": checkSpelling(); break;
    case "spell-next": nextSpelling(); autoSpeakSpell(); break;
    case "spell-restart": restartSpelling(); autoSpeakSpell(); break;
    case "reset-progress": resetProgress(); break;
    case "set-theme": if (el.dataset.value === "rain" || el.dataset.value === "deca") setAppearance({ theme: el.dataset.value }); break;
    case "set-mode": if (["light", "dark", "system"].includes(el.dataset.value)) setAppearance({ mode: el.dataset.value }); break;
    case "footer-backup": if (location.hash === "#/progress") scrollToSelector(".backup-panel"); else runtime.scrollTarget = ".backup-panel"; break;
    case "toggle-skill": toggleSkillCheck(eventId, el.dataset.skillKey); break;
    case "skill-filter-shaky": toggleShakySkillFilter(eventId); break;
    case "toggle-plan": togglePlanCheck(el.dataset.planKey); break;
    case "plan-reset-checks": state.planChecks = { date: todayKey(), keys: [] }; saveState(); render(false); break;
    case "set-card-goal": { const g = Number(el.dataset.value); if (CARD_GOALS.includes(g)) { state.plan = Object.assign(planSettings(), { cardGoal: g }); saveState(); render(false); } break; }
    case "set-question-goal": { const g = Number(el.dataset.value); if ([5, 10, 15, 20, 25].includes(g)) { state.plan = Object.assign(planSettings(), { questionGoal: g }); saveState(); render(false); } break; }
    case "set-speech-rate": if (SPEECH_RATES[el.dataset.value]) { state.plan = Object.assign(planSettings(), { speechRate: el.dataset.value }); saveState(); render(false); } break;
    case "review-start": startReview(el.dataset.mode || "due"); break;
    case "review-known": answerReview(true); break;
    case "review-learning": answerReview(false); break;
    case "open-card": {
      const ev = EVENTS_BY_ID[eventId];
      const idx = Number(el.dataset.cardIndex);
      if (ev && idx >= 0 && idx < ev.flashcards.length) {
        runtime.deck[ev.id] = { order: ev.flashcards.map((_, i) => i), index: idx, flipped: false, finished: false };
        if (location.hash === `#/event/${ev.id}/flashcards`) render(true);
        else location.hash = `#/event/${ev.id}/flashcards`;
      }
      break;
    }
    case "open-question": {
      const idx = Number(el.dataset.questionIndex);
      const bank = examBank(eventId);
      if (EVENTS_BY_ID[eventId] && idx >= 0 && idx < bank.length) {
        runtime.questionPreview = { eventId, index: idx };
        runtime.scrollTarget = ".exam-preview";
        if (location.hash === `#/event/${eventId}/mock`) render(true);
        else location.hash = `#/event/${eventId}/mock`;
      }
      break;
    }
    case "close-question": runtime.questionPreview = null; render(true); break;
    case "search-tip": runtime.scrollTarget = ".tips-panel"; break;
    case "search-clear": runtime.searchQuery = ""; render(false); { const inp = document.getElementById("global-search"); if (inp) inp.focus(); } break;
    case "search-chip": runtime.searchQuery = el.dataset.query || ""; render(false); { const inp = document.getElementById("global-search"); if (inp) { inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (err) { /* ignore */ } } } break;
    case "download-backup": downloadBackup(); break;
    case "copy-backup": copyBackup(); break;
    case "restore-backup-file": { const input = document.getElementById("backup-file"); if (input) { input.value = ""; input.click(); } break; }
    case "restore-backup-text": { const area = document.getElementById("backup-text"); if (!area || !area.value.trim()) { showToast("Paste a backup first."); break; } if (restoreBackup(area.value)) area.value = ""; break; }
    case "install-app": promptInstall(); break;
    case "dismiss-install": dismissInstallPrompt(); break;
    default: break;
  }
});

const mainEl = document.getElementById("main");
mainEl.addEventListener("input", (e) => {
  const target = e.target;
  if (target.id === "profile-name") {
    state.name = target.value;
    saveState();
  } else if (target.matches("[data-role-note]")) {
    state.roleNotes[target.dataset.roleNote] = target.value;
    saveState();
  } else if (target.matches("[data-interview-qid]")) {
    const qid = target.dataset.interviewQid;
    if (!state.interviewNotes[qid]) state.interviewNotes[qid] = {};
    state.interviewNotes[qid][target.dataset.noteKey] = target.value;
    saveState();
  } else if (target.matches("[data-rubric-note]")) {
    const kind = target.dataset.rubricNote;
    const draft = kind === "role" ? runtime.roleRubric : runtime.interviewRubric;
    if (draft) draft.note = target.value;
  } else if (target.id === "spell-input") {
    const sp = runtime.spell;
    if (sp && !sp.checked) {
      sp.value = target.value;
      const btn = mainEl.querySelector('[data-action="spell-check"]');
      if (btn) btn.disabled = !target.value.trim();
    }
  } else if (target.id === "global-search") {
    runtime.searchQuery = target.value;
    updateSearchResults();
    const clear = mainEl.querySelector(".search-clear");
    if (clear) clear.hidden = !target.value;
  }
});

mainEl.addEventListener("change", (e) => {
  const target = e.target;
  if (target.id === "backup-file" && target.files && target.files[0]) {
    const file = target.files[0];
    if (file.size > 2 * 1024 * 1024) {
      showToast("That backup file is too large.");
      target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => { restoreBackup(String(reader.result || "")); target.value = ""; };
    reader.onerror = () => { showToast("Could not read that file."); target.value = ""; };
    reader.readAsText(file);
    return;
  }
  if (target.matches("[data-event-date]")) {
    if (target.value) state.dates[target.dataset.eventDate] = target.value;
    else delete state.dates[target.dataset.eventDate];
    saveState();
  } else if (target.matches("[data-plan-date]")) {
    state.plan = Object.assign(planSettings(), { [target.dataset.planDate]: target.value || "" });
    saveState();
  } else if (target.matches("[data-plan-minutes]")) {
    const m = Number(target.value);
    if (PLAN_MINUTES.includes(m)) { state.plan = Object.assign(planSettings(), { minutes: m }); saveState(); }
  } else if (target.matches("[data-plan-days]")) {
    const d = Number(target.value);
    if ([3, 4, 5, 6, 7].includes(d)) { state.plan = Object.assign(planSettings(), { daysPerWeek: d }); saveState(); }
  } else if (target.matches("[data-exam-topic]")) {
    if (!runtime.examTopicChoice) runtime.examTopicChoice = {};
    runtime.examTopicChoice[target.dataset.examTopic] = target.value;
  } else if (target.matches("[data-skill-rating]")) {
    setSkillRating(target.dataset.eventId, target.dataset.skillKey, target.value);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeSidebar();
  if (e.key === "Enter" && e.target && e.target.id === "spell-input") {
    e.preventDefault();
    const sp = runtime.spell;
    if (sp && !sp.checked) { sp.value = e.target.value; if (e.target.value.trim()) checkSpelling(); }
  }
});

window.addEventListener("hashchange", () => render(true));
window.addEventListener("beforeunload", cleanupTimers);

if (!location.hash) history.replaceState(null, "", "#/today");
ensureReviewSchedule();
ensureMissedDeck();
applyAppearance();
if (speechSupported()) {
  refreshSpeechVoices();
  try {
    if (typeof window.speechSynthesis.addEventListener === "function") window.speechSynthesis.addEventListener("voiceschanged", refreshSpeechVoices);
    else window.speechSynthesis.onvoiceschanged = refreshSpeechVoices;
  } catch (err) { /* ignore */ }
}
if (window.matchMedia) {
  const schemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const onSchemeChange = () => { if (appearance.mode === "system") { applyAppearance(); render(false); } };
  if (schemeQuery.addEventListener) schemeQuery.addEventListener("change", onSchemeChange);
  else if (schemeQuery.addListener) schemeQuery.addListener(onSchemeChange);
}
render(true);
initOfflineState();
initInstallPrompt();
registerServiceWorker();
