(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const app = $('#app'), overlay = $('#overlay');
  const KEY = 'blueprint.v1';
  const PREF_KEY = 'blueprint.theme.v1';
  const GUIDE = 'DECA Guide 2026-27';
  const THEMES = [['blue', 'DECA Blue'], ['sage', 'Sage'], ['lavender', 'Lavender'], ['peach', 'Peach'], ['mint', 'Mint'], ['sky', 'Sky']];
  const THEME_TOP = { blue: '#00539b', sage: '#235a45', lavender: '#443a8f', peach: '#9c4a26', mint: '#11604e', sky: '#0c5c95' };

  /* ---------- data helpers ---------- */
  const CL = window.BP_CLUSTERS || [];
  const clusterMap = {}; CL.forEach(c => clusterMap[c.key] = c);
  const EVENTS = window.BP_EVENTS || [];
  const eventByCode = {}; EVENTS.forEach(e => eventByCode[e.code] = e);
  const CARDS = window.BP_CARDS || {};
  const EXAMS = window.BP_EXAMS || {};
  const RP = window.BP_ROLEPLAYS || [];
  const PROJECTS = window.BP_PROJECTS || [];
  const TIPS = window.BP_TIPS || [];
  const BP = window.BP_BLUEPRINT || {};
  const PREP = window.BP_PREP_SHEETS || {};
  const cName = k => (clusterMap[k] ? clusterMap[k].name : k);
  const cShort = k => (clusterMap[k] ? clusterMap[k].short : k);

  /* ---------- state ---------- */
  function load() {
    const base = { v: 1, cards: {}, exams: [], drills: [], streak: { count: 0, last: null }, notes: {}, checks: {}, daily: { date: null, cards: 0, exams: 0, roleplays: 0 }, totalDays: 0, pins: [], rpJudge: [], judgeSeen: [], goal: 10, plan: { date: '', minutes: 20 }, planCheck: {} };
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return base;
      const s = JSON.parse(raw);
      if (!Array.isArray(s.pins)) s.pins = s.pinned ? [s.pinned] : [];
      s.pins = s.pins.filter(c => eventByCode[c]).slice(0, 2);
      if (!Array.isArray(s.rpJudge)) s.rpJudge = [];
      if (!Array.isArray(s.drills)) s.drills = [];
      if (!Array.isArray(s.judgeSeen)) s.judgeSeen = [];
      if (Array.isArray(s.exams)) { const dd = s.exams.filter(x => x && x.drill); if (dd.length) { s.drills = s.drills.concat(dd.map(x => { const c = Object.assign({}, x); delete c.drill; return c; })); s.exams = s.exams.filter(x => !(x && x.drill)); } }
      s.goal = Math.max(5, Math.min(200, Math.round(Number(s.goal) || 10)));
      if (!s.plan || typeof s.plan !== 'object') s.plan = { date: '', minutes: 20 };
      s.plan.date = typeof s.plan.date === 'string' ? s.plan.date : ''; s.plan.minutes = Math.max(5, Math.min(180, Math.round(Number(s.plan.minutes) || 20)));
      if (!s.planCheck || typeof s.planCheck !== 'object') s.planCheck = {};
      delete s.pinned;
      return Object.assign(base, s, { streak: Object.assign(base.streak, s.streak), daily: Object.assign(base.daily, s.daily) });
    } catch (e) { return base; }
  }
  let state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  /* ---------- theme, appearance and pinned event ---------- */
  function loadPrefs() {
    const base = { theme: 'blue', mode: 'light', anim: true };
    try { return Object.assign(base, JSON.parse(localStorage.getItem(PREF_KEY) || '{}')); } catch (e) { return base; }
  }
  let prefs = loadPrefs();
  function savePrefs() { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {} }
  const mqDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function resolvedMode() { return prefs.mode === 'system' ? (mqDark && mqDark.matches ? 'dark' : 'light') : (prefs.mode === 'dark' ? 'dark' : 'light'); }
  function animOn() { return prefs.anim !== false && !(mqReduce && mqReduce.matches); }
  function applyPrefs() {
    const d = document.documentElement;
    d.setAttribute('data-theme', THEMES.some(t => t[0] === prefs.theme) ? prefs.theme : 'blue');
    d.setAttribute('data-mode', resolvedMode());
    d.setAttribute('data-anim', animOn() ? 'on' : 'off');
    const tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', resolvedMode() === 'dark' ? '#071c31' : (THEME_TOP[prefs.theme] || '#0072ce'));
  }
  function onSystemChange() { if (prefs.mode === 'system') { applyPrefs(); const { parts } = parseHash(); if (parts[0] === 'settings') render(); } }
  if (mqDark) { if (mqDark.addEventListener) mqDark.addEventListener('change', onSystemChange); else if (mqDark.addListener) mqDark.addListener(onSystemChange); }
  if (mqReduce) { if (mqReduce.addEventListener) mqReduce.addEventListener('change', () => { applyPrefs(); }); else if (mqReduce.addListener) mqReduce.addListener(() => { applyPrefs(); }); }
  applyPrefs();
  function pinnedEvents() { return (state.pins || []).map(c => eventByCode[c]).filter(Boolean); }
  function pinnedEvent() { const l = pinnedEvents(); return l.length ? l[0] : null; }
  function eventStudyCluster(e) { const k = (e.exam && CARDS[e.exam]) ? e.exam : e.cluster; return CARDS[k] ? k : 'marketing'; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function yesterdayKey() { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); }
  function ensureDaily() { if (state.daily.date !== dayKey()) state.daily = { date: dayKey(), cards: 0, exams: 0, roleplays: 0 }; }
  function logActivity(kind, n) {
    ensureDaily();
    if (kind === 'cards') state.daily.cards += (n || 1);
    if (kind === 'exams') state.daily.exams += 1;
    if (kind === 'roleplays') state.daily.roleplays += 1;
    const t = dayKey();
    if (state.streak.last !== t) {
      state.streak.count = state.streak.last === yesterdayKey() ? state.streak.count + 1 : 1;
      state.streak.last = t;
      state.totalDays = (state.totalDays || 0) + 1;
    }
    save();
  }
  const cardState = k => (state.cards[k] = state.cards[k] || {});
  /* Spaced review: known goes onto a growing day ladder, learning returns in 10 minutes.
     Old saved values (plain 1 = known, 2 = learning) still load and are read by cardRec. */
  const SR_DAYS = [1, 3, 7, 16, 35, 75];
  const DAY_MS = 864e5;
  function cardRec(k, i) {
    const raw = state.cards[k] ? state.cards[k][i] : null;
    if (raw == null) return null;
    if (typeof raw === 'number') { const now = Date.now(); return { s: raw, reps: raw === 1 ? 2 : 0, due: raw === 1 ? now + 3 * DAY_MS : now, last: 0 }; }
    return { s: raw.s === 1 ? 1 : 2, reps: raw.reps || 0, due: raw.due || 0, last: raw.last || 0 };
  }
  function rateCard(k, i, known) {
    const prev = cardRec(k, i), now = Date.now();
    state.cards[k] = state.cards[k] || {};
    if (known) {
      const reps = prev && prev.s === 1 ? Math.min((prev.reps || 0) + 1, SR_DAYS.length) : 1;
      const days = SR_DAYS[Math.min(reps - 1, SR_DAYS.length - 1)];
      state.cards[k][i] = { s: 1, reps: reps, due: now + days * DAY_MS, last: now };
      return days;
    }
    state.cards[k][i] = { s: 2, reps: 0, due: now + 10 * 60e3, last: now };
    return 0;
  }
  function clusterStats(k) {
    const list = CARDS[k] || [], st = state.cards[k] || {}, now = Date.now();
    let known = 0, learning = 0, due = 0;
    for (const i in st) { const r = cardRec(k, i); if (!r) continue; if (r.s === 1) known++; else learning++; if (r.due <= now) due++; }
    const total = list.length;
    return { total, known, learning, due, seen: known + learning, pct: total ? Math.round(known / total * 100) : 0 };
  }
  function totalDue() { let n = 0; CL.forEach(c => { n += clusterStats(c.key).due; }); return n; }
  function dueCardsAll() {
    const now = Date.now(), out = [];
    CL.forEach(c => { const st = state.cards[c.key] || {}; for (const i in st) { const r = cardRec(c.key, i); if (r && r.due <= now) out.push({ k: c.key, i: Number(i) }); } });
    return out;
  }
  function newCardsAll() {
    const out = [];
    CL.forEach(c => { const st = state.cards[c.key] || {}; (CARDS[c.key] || []).forEach((_, i) => { if (st[i] == null) out.push({ k: c.key, i: i }); }); });
    return out;
  }
  function examBest(k) { let best = null; state.exams.forEach(e => { if (e.cluster === k && (best === null || e.pct > best)) best = e.pct; }); return best; }
  function overallStats() {
    let known = 0, total = 0, due = 0; CL.forEach(c => { const s = clusterStats(c.key); known += s.known; total += s.total; due += s.due; });
    const best = state.exams.reduce((m, e) => Math.max(m, e.pct), 0);
    return { known, total, pct: total ? Math.round(known / total * 100) : 0, exams: state.exams.length, best, due };
  }
  function focusCluster() {
    const pins = pinnedEvents();
    if (pins.length) {
      let pp = null, pl = 101;
      pins.forEach(e => { const k = eventStudyCluster(e); if (!(CARDS[k] || []).length) return; const s = clusterStats(k); if (s.total && s.pct < pl) { pl = s.pct; pp = k; } });
      if (pp) return pp;
    }
    let pick = null, low = 101;
    CL.forEach(c => { const s = clusterStats(c.key); if (s.total && s.pct < low) { low = s.pct; pick = c.key; } });
    return pick || 'marketing';
  }
  function cardTopicCounts(k) {
    const m = {}; (CARDS[k] || []).forEach(c => { m[c[2]] = (m[c[2]] || 0) + 1; }); return m;
  }
  function examBank(k) { return EXAMS[k] || []; }

  /* ---------- utilities ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60; return m + ':' + String(s).padStart(2, '0'); }
  let toastTimer = null;
  function toast(msg) {
    let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), 2400);
  }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  const ICONS = {
    today: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></svg>',
    events: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></svg>',
    cards: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 6V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2"/></svg>',
    exams: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 3h6v3H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="M9 12l2 2 4-4"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
    rp: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21 12a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4z"/></svg>',
    tips: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/></svg>',
    progress: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    install: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
  };
  const DNAV = [['today', 'Today', '#/today'], ['events', 'Events', '#/events'], ['study', 'Study', '#/study'], ['progress', 'Progress', '#/progress']];
  const BNAV = [['today', 'Today', 'today', '#/today'], ['events', 'Events', 'events', '#/events'], ['study', 'Study', 'cards', '#/study'], ['progress', 'Progress', 'progress', '#/progress'], ['settings', 'Settings', 'gear', '#/settings']];
  function moveInd() {
    const n = $('#topnav'); if (!n) return;
    const a = $('a.on', n), ind = $('.ind', n); if (!ind) return;
    if (!a) { ind.style.opacity = '0'; return; }
    ind.style.opacity = '1'; ind.style.width = a.offsetWidth + 'px'; ind.style.transform = 'translateX(' + a.offsetLeft + 'px)';
  }
  function paintNav(active) {
    if (active === 'cards' || active === 'exams' || active === 'roleplay' || active === 'judge' || active === 'tips' || active === 'review' || active === 'search') active = 'study';
    if (active === 'more') active = 'settings';
    const n = $('#topnav');
    if (n) {
      if (!n._built) { n.innerHTML = DNAV.map(x => '<a href="' + x[2] + '" data-k="' + x[0] + '">' + x[1] + '</a>').join('') + '<span class="ind" aria-hidden="true"></span>'; n._built = true; }
      $$('a', n).forEach(a => { const on = a.dataset.k === active; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      moveInd();
    }
    const sb = $('#settingsBtn'); if (sb) { sb.classList.toggle('on', active === 'settings'); if (active === 'settings') sb.setAttribute('aria-current', 'page'); else sb.removeAttribute('aria-current'); }
    const qb = $('#searchBtn'); if (qb) { qb.classList.remove('on'); qb.removeAttribute('aria-current'); }
    const b = $('#bnav');
    if (b) b.innerHTML = BNAV.map(x => '<a href="' + x[3] + '" class="' + (x[0] === active ? 'on' : '') + '" aria-label="' + x[1] + '"' + (x[0] === active ? ' aria-current="page"' : '') + '><span class="ico">' + ICONS[x[2]] + '</span><span class="lbl">' + x[1] + '</span></a>').join('');
  }
  window.addEventListener('resize', moveInd);

  /* ---------- PWA install ---------- */
  let deferredPrompt = null;
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; toast('Blueprint is installed. Open it from your home screen.'); });
  function openInstallModal() {
    if (standalone()) { toast('Blueprint is already installed on this device.'); return; }
    overlay.innerHTML = '<div class="modal-bg" data-close="1"><div class="modal" role="dialog" aria-modal="true" aria-label="Install Blueprint">' +
      '<h2>Install Blueprint</h2>' +
      '<p class="small muted">Blueprint is a full-screen app that works offline after the first load.</p>' +
      (deferredPrompt ? '<button class="btn block" id="doInstall" style="margin:10px 0">Install app</button>' : '') +
      '<h3 style="margin-top:14px">iPhone or iPad (Safari)</h3><ol class="small" style="padding-left:20px;margin:.3em 0 .8em"><li>Tap the <b>Share</b> button.</li><li>Scroll and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Blueprint opens full screen.</li></ol>' +
      '<h3>Android (Chrome)</h3><p class="small">Open the browser menu and tap <b>Install app</b> or <b>Add to Home screen</b>.</p>' +
      '<h3>Computer (Chrome or Edge)</h3><p class="small">Click the install icon in the address bar, or open the browser menu and choose <b>Install Blueprint</b>.</p>' +
      '<button class="btn ghost block" data-close="1" style="margin-top:12px">Close</button></div></div>';
    const b = $('#doInstall'); if (b) b.addEventListener('click', async () => { overlay.innerHTML = ''; if (deferredPrompt) { deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch (e) {} deferredPrompt = null; } });
  }
  overlay.addEventListener('click', e => { if (e.target.dataset.close || e.target.classList.contains('modal-bg')) overlay.innerHTML = ''; });
  /* ---------- offline state, updates and the service worker ---------- */
  const swState = { supported: 'serviceWorker' in navigator, ctrl: false, ready: false, have: 0, total: 24, version: '', missing: [] };
  function setPill() {
    const p = $('#offlinePill'); if (!p) return;
    p.classList.toggle('on', !navigator.onLine);
    p.textContent = !navigator.onLine ? 'Offline mode' : (swState.ready ? 'Offline ready' : 'Saving offline…');
  }
  function updateNet() { setPill(); }
  window.addEventListener('online', () => { updateNet(); refreshSwState(); }); window.addEventListener('offline', updateNet);
  function renderSwStatus() {
    const el = $('#swStatus'); if (!el) return;
    if (!swState.supported) { el.textContent = 'This browser cannot save the app for offline use. Blueprint still works while you are online.'; return; }
    if (swState.ready) el.textContent = 'Saved for offline use: ' + swState.have + ' of ' + swState.total + ' files' + (swState.version ? ' (' + swState.version + ')' : '') + '. Blueprint opens without a network.';
    else if (!navigator.onLine) el.textContent = 'Not saved yet. Connect to the internet once and keep Blueprint open for a few seconds.';
    else el.textContent = 'Saving files for offline use… ' + (swState.have ? swState.have + ' of ' + swState.total + ' saved.' : 'This can take a few seconds on the first visit.');
  }
  function showUpdateBar(show) {
    const bar = $('#updateBar'); if (!bar) return;
    bar.classList.toggle('hidden', !show);
    const btn = $('#updateReload'); if (btn) btn.onclick = () => location.reload();
    const x = $('#updateClose'); if (x) x.onclick = () => bar.classList.add('hidden');
  }
  function askSwStatus() {
    return new Promise(resolve => {
      try {
        const c = navigator.serviceWorker && navigator.serviceWorker.controller; if (!c) { resolve(null); return; }
        const ch = new MessageChannel(), to = setTimeout(() => resolve(null), 1500);
        ch.port1.onmessage = e => { clearTimeout(to); resolve(e.data && e.data.type === 'STATUS' ? e.data : null); };
        c.postMessage({ type: 'STATUS' }, [ch.port2]);
      } catch (e) { resolve(null); }
    });
  }
  async function refreshSwState() {
    if (!swState.supported) { setPill(); renderSwStatus(); return swState; }
    try {
      swState.ctrl = !!navigator.serviceWorker.controller;
      const st = await askSwStatus();
      if (st) {
        swState.version = st.cache || ''; swState.have = st.have || 0; swState.total = st.total || 24; swState.missing = st.missing || [];
        swState.ready = swState.total > 0 && swState.have === swState.total;
      } else {
        const keys = (await caches.keys()).filter(k => k.indexOf('blueprint-') === 0);
        let best = null;
        for (const k of keys) { const c = await caches.open(k); const n = (await c.keys()).length; if (!best || n > best.n) best = { k, n }; }
        if (best) { swState.version = best.k; swState.have = best.n; swState.ready = best.n >= swState.total - 1; }
      }
    } catch (e) {}
    setPill(); renderSwStatus(); return swState;
  }
  function initSw() {
    if (!('serviceWorker' in navigator)) { swState.supported = false; setPill(); renderSwStatus(); return; }
    let hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController) showUpdateBar(true);
      hadController = true;
      setTimeout(() => refreshSwState(), 300);
    });
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
      const track = w => { if (!w) return; w.addEventListener('statechange', () => { if (w.state === 'activated') setTimeout(() => refreshSwState(), 300); }); };
      if (reg.installing) track(reg.installing);
      if (reg.waiting && navigator.serviceWorker.controller) showUpdateBar(true);
      reg.addEventListener('updatefound', () => track(reg.installing));
      reg.update().catch(() => {});
      refreshSwState(); setTimeout(() => refreshSwState(), 1500); setTimeout(() => refreshSwState(), 4500);
      setInterval(() => { if (navigator.onLine) reg.update().catch(() => {}); }, 30 * 60 * 1000);
    }).catch(() => {});
  }
  if (document.readyState === 'complete') initSw(); else window.addEventListener('load', initSw);

  /* ---------- shared snippets ---------- */
  function installCard() {
    if (standalone()) return '<div class="panel" style="display:flex;gap:12px;align-items:center"><span class="chip green">Installed</span><span class="small muted">Blueprint is running as an installed app.</span></div>';
    return '<div class="panel" style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap">' +
      '<div><b>Install Blueprint</b><div class="small muted">' + (isIOS() ? 'On iPhone: tap Share, then Add to Home Screen.' : 'Full screen, home screen icon, works offline.') + '</div></div>' +
      '<button class="btn sm" data-action="install">' + ICONS.install + ' Install app</button></div>';
  }
  function resumeBar() {
    if (!examActive) return '';
    return '<div class="panel resume-panel"><div><b>Exam in progress</b><div class="small muted">' + esc(cShort(examActive.cluster)) + ' mock · question ' + (examActive.idx + 1) + ' of ' + examActive.qs.length + '</div></div><a class="btn sm gold" href="#/exam/run">Resume</a></div>';
  }
  function guideNote() {
    return '<div class="panel guide-panel"><p class="small" style="margin:0"><b>Guide year: ' + GUIDE + '.</b> Formats, weightings and limits can change each year. Confirm the details for your event with your chapter advisor and the <a href="https://www.deca.org/compete" target="_blank" rel="noopener">official DECA guidelines</a>.</p></div>';
  }

  /* ---------- views ---------- */
  function viewToday() {
    paintNav('today');
    const st = overallStats(), foc = focusCluster(), fs = clusterStats(foc), goal = dailyGoal(), pi = planInfo();
    ensureDaily(); const d = state.daily;
    const tasks = [
      { done: d.cards >= goal, label: 'Review ' + goal + ' flashcards', sub: d.cards + ' / ' + goal + ' today', href: '#/cards/' + foc, btn: 'Study cards' },
      { done: d.exams >= 1, label: 'Finish one practice exam', sub: d.exams + ' / 1 today', href: '#/exams', btn: 'Start an exam' },
      { done: d.roleplays >= 1, label: 'Practice one roleplay or prep plan', sub: d.roleplays + ' / 1 today', href: '#/roleplay', btn: 'Open roleplay' }
    ];
    const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    app.innerHTML =
      '<section class="panel hero"><div class="eyebrow">' + dateStr + '</div><h1>Your DECA prep, drawn to scale.</h1>' +
      '<p style="max-width:560px">Study for district, state and ICDC competition. Everything is saved on this device and works offline.</p>' +
      '<div class="row" style="margin-top:14px"><a class="btn gold" href="#/events">Browse all ' + EVENTS.length + ' events</a><a class="btn ghost" href="#/exams">Take a mock exam</a></div></section>' +
      '<div style="margin-top:16px">' + pinnedPanel() + '</div>' +
      '<div class="stats" style="margin-top:16px">' +
      '<div class="stat"><div class="num">' + state.streak.count + '</div><div class="lbl">Day streak</div></div>' +
      '<div class="stat"><div class="num">' + st.known + '<span style="font-size:.8rem;color:var(--muted)"> / ' + st.total + '</span></div><div class="lbl">Cards known</div></div>' +
      '<div class="stat"><div class="num">' + st.exams + '</div><div class="lbl">Exams taken</div></div>' +
      '<div class="stat"><div class="num">' + (st.exams ? st.best + '%' : '—') + '</div><div class="lbl">Best exam score</div></div>' +
      '<a class="stat stat-link" href="#/review"><div class="num">' + st.due + '</div><div class="lbl">Review due</div></a>' +
      '</div>' +
      '<section class="panel" style="margin-top:14px"><div class="row between"><h2 style="margin:0">Today\u2019s plan</h2><span class="chip gold">' + tasks.filter(t => t.done).length + ' of 3 done</span></div>' +
      '<div class="row between" style="margin:2px 0 4px"><span class="tiny muted">' + (pi.set ? (pi.daysLeft > 0 ? pi.daysLeft + ' day' + (pi.daysLeft === 1 ? '' : 's') + ' until your conference · ' + esc(pi.short) : pi.daysLeft === 0 ? 'Conference day is today. Good luck!' : 'Conference date has passed. Update it in Settings.') : 'No conference date set yet.') + '</span><a class="btn sm ghost" href="#/plan">' + (pi.set ? 'Study plan' : 'Set a plan') + '</a></div>' +
      '<div class="row between" style="margin:6px 0 2px"><span class="tiny muted">Daily card goal</span><span class="tiny muted">' + d.cards + ' / ' + goal + '</span></div><div class="bar gold"><span style="width:' + Math.min(100, Math.round(d.cards / goal * 100)) + '%"></span></div>' +
      '<ul class="checklist">' + tasks.map(t => '<li><input type="checkbox" disabled ' + (t.done ? 'checked' : '') + ' aria-label="' + esc(t.label) + '"><div style="flex:1"><b>' + t.label + '</b><div class="tiny muted">' + t.sub + '</div></div><a class="btn sm' + (t.done ? ' ghost' : '') + '" href="' + t.href + '">' + (t.done ? 'Again' : t.btn) + '</a></li>').join('') + '</ul></section>' +
      '<section class="panel"><div class="row between"><div><div class="eyebrow">Suggested focus' + (pinnedEvents().length ? ' · pinned event cluster' + (pinnedEvents().length > 1 ? 's' : '') : '') + '</div><h2 style="margin:2px 0">' + esc(cName(foc)) + '</h2></div><span class="chip">' + fs.pct + '% mastered</span></div>' +
      '<p class="small muted">' + esc((clusterMap[foc] || {}).desc || '') + ' Cards known: ' + fs.known + ' of ' + fs.total + '.</p>' +
      '<div class="bar gold"><span style="width:' + fs.pct + '%"></span></div>' +
      '<div class="row" style="margin-top:12px"><a class="btn sm" href="#/cards/' + foc + '">Study flashcards</a><a class="btn sm ghost" href="#/exam/start/' + foc + '">Mock exam</a><a class="btn sm ghost" href="#/events?cluster=' + foc + '">Events in this cluster</a></div></section>' +
      '<div class="grid g2" style="margin-top:14px">' +
      toolCard('Flashcards', 'Decks by cluster and topic with known / learning tracking.', '#/cards', 'cards') +
      toolCard('Mock exams', 'Timed multiple choice, question map, flagging and topic scores.', '#/exams', 'exams') +
      toolCard('Roleplay and presentations', 'Scenarios, prep and presentation timers, judge questions, notes.', '#/roleplay', 'rp') +
      toolCard('Tips and tricks', TIPS.length + ' practical tips for competition day, study plans and judging.', '#/tips', 'tips') +
      '</div>' + installCard() +
      '<p class="tiny muted" style="margin-top:12px">Guide year: ' + GUIDE + '. Confirm local rules and deadlines with your chapter advisor.</p>';
    $('#app [data-action="install"]')?.addEventListener('click', openInstallModal);
    bindPinButtons();
  }
  function toolCard(title, desc, href, ic) {
    return '<a class="panel" style="display:block;color:inherit" href="' + href + '"><div class="row" style="gap:12px;align-items:flex-start"><span class="tool-ic">' + ICONS[ic] + '</span><div><h3 style="margin:0 0 3px">' + title + '</h3><div class="small muted">' + desc + '</div></div></div></a>';
  }

  /* ----- events ----- */
  let evFilter = { q: '', cluster: '', kind: '' };
  function viewEvents(params) {
    paintNav('events');
    if (params.cluster !== undefined) evFilter.cluster = params.cluster;
    const kinds = Array.from(new Set(EVENTS.map(e => e.kind)));
    const list = EVENTS.filter(e => (!evFilter.cluster || e.cluster === evFilter.cluster) && (!evFilter.kind || e.kind === evFilter.kind) && (!evFilter.q || (e.name + ' ' + e.code + ' ' + e.blurb + ' ' + e.category).toLowerCase().includes(evFilter.q.toLowerCase())));
    app.innerHTML = resumeBar() +
      '<div class="row between"><div><div class="eyebrow">Event catalog</div><h1 style="margin:2px 0">All ' + EVENTS.length + ' DECA high school events</h1></div></div>' +
      '<p class="small muted">Grouped by career cluster and event type. Tap an event for format, rounds, timing, judging and exam weighting.</p>' +
      '<input type="search" id="evq" placeholder="Search events, codes or topics" value="' + esc(evFilter.q) + '" style="margin-bottom:10px">' +
      '<div class="pill-tabs" id="evcl"><button data-c="" class="' + (!evFilter.cluster ? 'on' : '') + '">All clusters</button>' + CL.map(c => '<button data-c="' + c.key + '" class="' + (evFilter.cluster === c.key ? 'on' : '') + '">' + esc(c.short) + '</button>').join('') + '</div>' +
      '<div class="pill-tabs" id="evkd"><button data-k="" class="' + (!evFilter.kind ? 'on' : '') + '">All types</button>' + kinds.map(k => '<button data-k="' + esc(k) + '" class="' + (evFilter.kind === k ? 'on' : '') + '">' + esc(k) + '</button>').join('') + '</div>' +
      '<div class="small muted" style="margin:4px 0 10px">Showing ' + list.length + ' events</div>' +
      '<div class="grid g2" id="evlist">' + list.map(evCard).join('') + '</div>' + guideNote();
    const rerenderList = () => {
      const l = EVENTS.filter(e => (!evFilter.cluster || e.cluster === evFilter.cluster) && (!evFilter.kind || e.kind === evFilter.kind) && (!evFilter.q || (e.name + ' ' + e.code + ' ' + e.blurb + ' ' + e.category).toLowerCase().includes(evFilter.q.toLowerCase())));
      $('#evlist').innerHTML = l.map(evCard).join('') || '<p class="muted">No events match those filters.</p>';
      const cnt = $('#evlist').previousElementSibling; if (cnt) cnt.textContent = 'Showing ' + l.length + ' events';
    };
    $('#evq').addEventListener('input', e => { evFilter.q = e.target.value; rerenderList(); });
    $('#evcl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; evFilter.cluster = b.dataset.c; $$('#evcl button').forEach(x => x.classList.toggle('on', x === b)); rerenderList(); });
    $('#evkd').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; evFilter.kind = b.dataset.k; $$('#evkd button').forEach(x => x.classList.toggle('on', x === b)); rerenderList(); });
  }
  function evCard(e) {
    return '<a class="event-card" href="#/event/' + e.code + '"><div class="row between"><span class="code">' + e.code + '</span><span class="chip">' + esc(cShort(e.cluster)) + '</span></div><div class="t">' + esc(e.name) + '</div><div class="small muted">' + esc(e.blurb) + '</div><div class="chips" style="margin-top:8px"><span class="chip gray">' + esc(e.kind) + '</span><span class="chip gray">' + esc(e.team) + '</span>' + (e.exam ? '<span class="chip gold">Has exam</span>' : '') + '</div></a>';
  }
  function viewEvent(code) {
    paintNav('events');
    const e = eventByCode[code];
    if (!e) { app.innerHTML = '<div class="panel"><h2>Event not found</h2><a class="btn" href="#/events">Back to events</a></div>'; return; }
    const examKey = e.exam === 'core' ? 'core' : e.exam;
    app.innerHTML = resumeBar() +
      '<a class="small" href="#/events">← All events</a>' +
      '<section class="panel hero" style="margin-top:10px"><div class="row" style="gap:8px"><span class="chip gold">' + e.code + '</span><span class="chip" style="background:rgba(255,255,255,.18);color:#fff;border-color:rgba(255,255,255,.3)">' + esc(e.category) + '</span></div>' +
      '<h1 style="margin-top:10px">' + esc(e.name) + '</h1><p style="margin:0;opacity:.92">' + esc(e.blurb) + '</p></section>' +
      '<section class="panel"><h2>Event details</h2><dl class="kv">' +
      '<dt>Career cluster</dt><dd>' + esc(cName(e.cluster)) + '</dd>' +
      '<dt>Event type</dt><dd>' + esc(e.kind) + ' · ' + esc(e.team) + '</dd>' +
      '<dt>Format and rounds</dt><dd>' + esc(e.rounds) + '</dd>' +
      '<dt>What the judge scores</dt><dd>' + esc(e.judge) + '</dd>' +
      '<dt>Timing</dt><dd>' + esc(e.timing) + '</dd>' +
      '<dt>Exam and weighting</dt><dd>' + esc(e.exam ? (clusterMap[e.exam] ? clusterMap[e.exam].exam : e.exam) + '. ' : 'No exam. ') + esc(e.weight) + '</dd>' +
      '<dt>Required written materials</dt><dd>' + esc(e.materials) + '</dd>' +
      '</dl><div class="row" style="margin-top:14px"><a class="btn" href="' + e.url + '" target="_blank" rel="noopener">Official guidelines on deca.org ↗</a></div>' +
      '<p class="tiny muted" style="margin-top:10px">Follows ' + GUIDE + '. Confirm the current rules with your chapter advisor.</p></section>' +
      '<section class="panel"><h2>Study for this event</h2><div class="grid g3">' +
      '<a class="btn gold" id="prepSheetLink" href="#/sheet/' + esc(e.code) + '">Open prep sheet</a>' +
      (examKey && CARDS[examKey] ? '<a class="btn ghost" href="#/cards/' + examKey + '">Flashcards: ' + esc(cShort(examKey)) + '</a>' + '<a class="btn" href="#/exam/start/' + examKey + '">Mock exam: ' + esc(cShort(examKey)) + '</a>' : '') +
      '<a class="btn ghost" href="#/roleplay?cluster=' + e.cluster + '">Roleplay and prep</a>' +
      '<a class="btn ghost" href="#/tips">Tips for competition day</a>' +
      '</div></section>' + guideNote();
  }

  /* ----- printable prep sheets ----- */
  function viewPrepSheet(code) {
    paintNav('events');
    const s = PREP[code];
    if (!s) { app.innerHTML = '<div class="panel"><h2>Prep sheet not found</h2><a class="btn" href="#/events">Back to events</a></div>'; return; }
    const fmt = s.format || {};
    const clusterLine = (s.clusters || []).map(c => c.name).join(' · ') + (s.examLabel && s.examLabel !== 'No exam' ? ' · Exam: ' + s.examLabel : ' · No exam');
    const formatLi = [];
    if (fmt.roleplay) formatLi.push('<b>' + esc(fmt.roleplay.type) + ':</b> judge plays ' + esc(fmt.roleplay.persona) + '. Practice scenario: ' + esc(fmt.roleplay.title) + '.');
    if (fmt.project) formatLi.push('<b>Written / prepared entry:</b> ' + esc(fmt.project.overview));
    formatLi.push('<b>Rounds:</b> ' + esc(fmt.rounds));
    formatLi.push('<b>Timing:</b> ' + esc(fmt.timing));
    formatLi.push('<b>What the judge scores:</b> ' + esc(fmt.judge));
    formatLi.push('<b>Materials:</b> ' + esc(fmt.materials));
    const sections = fmt.project && fmt.project.sections && fmt.project.sections.length ? '<p class="sheet-line"><b>Entry sections:</b> ' + fmt.project.sections.map(esc).join(' · ') + '</p>' : '';
    app.innerHTML = '<div class="no-print sheet-tools">' +
        '<div class="row between"><a class="small" href="#/event/' + esc(code) + '">← Back to event</a><button class="btn sm gold" id="sheetPrint" type="button">Print / Save as PDF</button></div>' +
        '<p class="tiny muted" style="margin:6px 0 0">One page. In the print box, choose Save as PDF to keep a copy or print it for your binder.</p>' +
      '</div>' +
      '<article class="prep-sheet" id="prepSheet" aria-label="Prep sheet for ' + esc(s.name) + '">' +
        '<header class="sheet-head">' +
          '<div class="sheet-kicker">Blueprint prep sheet · ' + esc(s.guide || GUIDE) + '</div>' +
          '<h1>' + esc(s.name) + '</h1>' +
          '<div class="sheet-meta"><span class="chip gold">' + esc(s.code) + '</span><span class="chip">' + esc(s.kind) + '</span><span class="chip gray">' + esc(s.team) + '</span><span class="chip gray">' + esc(s.category) + '</span></div>' +
          '<p class="sheet-blurb">' + esc(s.blurb) + '</p>' +
        '</header>' +
        '<p class="sheet-line"><b>Clusters:</b> ' + esc(clusterLine) + '</p>' +
        '<div class="sheet-cols">' +
          '<section class="sheet-sec"><h2>Performance indicators to prepare</h2><ul class="sheet-list">' + (s.indicators || []).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></section>' +
          '<section class="sheet-sec"><h2>Format and judging</h2><ul class="sheet-list">' + formatLi.map(x => '<li>' + x + '</li>').join('') + '</ul>' + sections + '<p class="sheet-line"><b>Weighting:</b> ' + esc(fmt.weight) + '</p></section>' +
          '<section class="sheet-sec"><h2>Key concepts</h2><dl class="sheet-concepts">' + (s.concepts || []).map(c => '<dt>' + esc(c.term) + '</dt><dd>' + esc(c.def) + '</dd>').join('') + '</dl></section>' +
          '<section class="sheet-sec"><h2>Practice questions</h2><ol class="sheet-qs">' + (s.questions || []).map(q => '<li><div class="sq">' + esc(q.q) + ' <span class="sq-tag">' + esc(q.tag) + '</span></div><div class="sa">' + esc(q.a) + '</div></li>').join('') + '</ol></section>' +
        '</div>' +
        '<footer class="sheet-foot">Blueprint is a student-made study tool for Rosemount High School DECA and is not an official DECA Inc. product. Content follows ' + esc(s.guide || GUIDE) + '. Confirm rules with your chapter advisor.</footer>' +
      '</article>';
    const btn = $('#sheetPrint'); if (btn) btn.addEventListener('click', () => window.print());
  }

  /* ----- keyboard shortcuts ----- */
  const SHORTCUTS = [
    ['/', 'Open search'],
    ['Ctrl + K  or  ⌘ + K', 'Open search'],
    ['←  /  →', 'Previous or next card'],
    ['Space', 'Flip the card'],
    ['T', 'Start or stop the roleplay prep or presentation timer'],
    ['?', 'Open this shortcut sheet'],
    ['Esc', 'Close a dialog or this sheet']
  ];
  function openShortcuts() {
    overlay.innerHTML = '<div class="modal-bg" data-close="1"><div class="modal shortcuts" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" id="shortcutsSheet">' +
      '<div class="row between"><h2 style="margin:0">Keyboard shortcuts</h2><button class="btn sm ghost" data-close="1" type="button" id="shortcutsClose" aria-label="Close keyboard shortcuts">Close</button></div>' +
      '<p class="small muted">On a computer keyboard. Shortcuts do not fire while you are typing in a box.</p>' +
      '<dl class="keysheet">' + SHORTCUTS.map(x => '<div class="keyrow"><dt><kbd>' + esc(x[0]) + '</kbd></dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl></div></div>';
    const c = $('#shortcutsClose'); if (c) c.focus();
  }
  function toggleActiveTimer() {
    if (!timers || !timers.prep) return false;
    const running = Object.keys(timers).find(n => timers[n] && timers[n].id);
    if (running) { toggleTimer(running, 'start'); return true; }
    if (timers.prep.left > 0) { toggleTimer('prep', 'start'); return true; }
    if (timers.pres) { toggleTimer('pres', 'start'); return true; }
    return false;
  }
  function handleShortcutKey(e) {
    const tgt = e.target;
    const tag = (tgt && tgt.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || (tgt && tgt.isContentEditable);
    if (e.key === 'Escape') {
      if (overlay.innerHTML) { overlay.innerHTML = ''; e.preventDefault(); }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      const { parts } = parseHash();
      if ((parts[0] || 'today') === 'search') { const i = $('#srchQ'); if (i) i.focus(); } else go('#/search');
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (typing || overlay.innerHTML) return;
    const { parts } = parseHash();
    const root = parts[0] || 'today';
    const inControl = tgt && tgt.closest && tgt.closest('button,a,[role="button"],summary');
    if (e.key === '/') { e.preventDefault(); if (root === 'search') { const i = $('#srchQ'); if (i) i.focus(); } else go('#/search'); return; }
    if (e.key === '?') { e.preventDefault(); openShortcuts(); return; }
    if (root === 'cards' && study && study.queue && study.queue.length) {
      if (e.key === 'ArrowRight') { e.preventDefault(); if (study.pos < study.queue.length - 1) { study.pos++; study.flipped = false; renderStudy(); } return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); if (study.pos > 0) { study.pos--; study.flipped = false; renderStudy(); } return; }
      if (e.key === ' ' || e.code === 'Space') { if (inControl) return; e.preventDefault(); study.flipped = !study.flipped; renderStudy(); return; }
    }
    if (root === 'review' && reviewSess && reviewSess.q && reviewSess.pos < reviewSess.q.length) {
      if (e.key === ' ' || e.code === 'Space') { if (inControl) return; e.preventDefault(); reviewSess.flipped = !reviewSess.flipped; viewReview(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); reviewSess.pos++; reviewSess.flipped = false; viewReview(); return; }
    }
    if (root === 'roleplay' && parts[1]) {
      if (e.key === 't' || e.key === 'T') { if (toggleActiveTimer()) { e.preventDefault(); return; } }
    }
  }

  /* ----- flashcards ----- */
  let study = null;
  function viewCardsIndex() {
    paintNav('cards');
    const totalCards = CL.reduce((n, c) => n + (CARDS[c.key] || []).length, 0), due = totalDue();
    app.innerHTML = resumeBar() + '<div class="eyebrow">Flashcards</div><h1>' + totalCards.toLocaleString() + ' cards across ' + CL.length + ' clusters</h1>' +
      '<p class="small muted">Decks are grouped by cluster and by exam topic. Mark a card as known or still learning. Known cards come back on a growing schedule, so review only what is due. Your progress is saved on this device.</p>' +
      (due ? '<div class="panel resume-panel"><div><b>' + due + ' card' + (due === 1 ? '' : 's') + ' due for review</b><div class="small muted">Smart review mixes due cards with new ones.</div></div><a class="btn sm" href="#/review">Start smart review</a></div>' : '') +
      '<div class="grid g2">' + CL.map(c => {
        const s = clusterStats(c.key), topics = Object.keys(cardTopicCounts(c.key)).length;
        return '<div class="deck-card"><div class="row between"><span class="chip">' + esc(c.short) + '</span><span class="tiny muted">' + topics + ' topic decks</span></div><h3>' + esc(c.name) + '</h3><div class="small muted">' + s.total + ' cards · ' + s.known + ' known · ' + s.learning + ' learning' + (s.due ? ' · <b>' + s.due + ' due</b>' : '') + '</div><div class="bar gold"><span style="width:' + s.pct + '%"></span></div><div class="row go"><a class="btn sm" href="#/cards/' + c.key + '">Study deck</a><a class="btn sm ghost" href="#/exam/start/' + c.key + '">Exam</a>' + (s.due ? '<a class="btn sm ghost" href="#/cards/' + c.key + '">Review ' + s.due + ' due</a>' : '') + '</div></div>';
      }).join('') + '</div>' + guideNote();
  }
  function viewCardsCluster(key, query) {
    paintNav('cards');
    if (!CARDS[key]) { app.innerHTML = '<div class="panel"><h2>Deck not found</h2><a class="btn" href="#/cards">All decks</a></div>'; return; }
    const topic = (query && query.get('topic')) || '';
    study = { cluster: key, topic: topic, mode: 'all', queue: [], pos: 0, flipped: false };
    buildQueue();
    renderStudy();
  }
  function buildQueue() {
    const list = CARDS[study.cluster] || [];
    let idxs = [];
    if (study.mode === 'review' || study.mode === 'due') {
      const now = Date.now(), due = [], neu = [];
      list.forEach((c, i) => {
        if (study.topic && c[2] !== study.topic) return;
        const r = cardRec(study.cluster, i);
        if (!r) neu.push(i); else if (r.due <= now) due.push(i);
      });
      shuffle(due); shuffle(neu);
      if (study.mode === 'due') idxs = due;
      else { const takeDue = Math.min(due.length, 20); idxs = due.slice(0, takeDue).concat(neu.slice(0, 20 - takeDue)); }
      study.queue = idxs; study.pos = 0; study.flipped = false;
      return;
    }
    list.forEach((c, i) => {
      if (study.topic && c[2] !== study.topic) return;
      const r = cardRec(study.cluster, i), s = r ? r.s : 0;
      if (study.mode === 'learning' && s !== 2) return;
      if (study.mode === 'known' && s !== 1) return;
      if (study.mode === 'new' && r) return;
      idxs.push(i);
    });
    shuffle(idxs);
    study.queue = idxs; study.pos = 0; study.flipped = false;
  }
  function renderStudy() {
    const key = study.cluster, list = CARDS[key] || [], st = cardState(key);
    const topics = Object.keys(cardTopicCounts(key));
    const s = clusterStats(key);
    const modes = [['review', 'Smart review'], ['due', 'Due (' + s.due + ')'], ['all', 'All'], ['new', 'Not seen'], ['learning', 'Learning'], ['known', 'Known']];
    let body;
    if (!study.queue.length) {
      const emptyMsg = study.mode === 'due' ? 'Nothing is due in this deck right now. Try Smart review or All.' : study.mode === 'review' ? 'Nothing is due and no new cards are left here. Try All or another mode.' : 'No cards in this deck yet.';
      body = '<div class="flash" id="flash"><div class="topic"><span>' + esc(cShort(key)) + (study.topic ? ' · ' + esc(study.topic) : '') + '</span><span>' + study.mode + '</span></div><div class="q">' + emptyMsg + '</div><div class="small muted" style="margin-top:8px">Try another mode or topic.</div></div>';
    } else {
      const i = study.queue[study.pos], c = list[i], rec = cardRec(key, i);
      body = '<div class="flash' + (study.flipped ? ' flipped' : '') + '" id="flash" role="button" tabindex="0" aria-label="Flashcard, tap to reveal the answer">' +
        '<div class="topic"><span>' + esc(c[2]) + '</span><span>' + (rec ? (rec.s === 1 ? 'Known' : 'Learning') : 'New') + '</span></div>' +
        '<div class="q">' + esc(c[0]) + '</div>' + (study.flipped ? '<div class="a">' + esc(c[1]) + '</div>' : '') +
        '<div class="hint">' + (study.flipped ? 'Rate yourself below' : 'Tap to show the answer') + '</div></div>' +
        '<div class="row" style="margin-top:12px;gap:8px"><button class="btn ghost" style="flex:1" data-act="learn">Still learning</button><button class="btn" style="flex:1" data-act="known">Known</button></div>' +
        '<div class="row between" style="margin-top:10px"><button class="btn sm ghost" data-act="prev"' + (study.pos === 0 ? ' disabled' : '') + '>← Previous</button><span class="small muted">Card ' + (study.pos + 1) + ' of ' + study.queue.length + '</span><button class="btn sm ghost" data-act="next"' + (study.pos >= study.queue.length - 1 ? ' disabled' : '') + '>Next →</button></div>';
    }
    app.innerHTML = resumeBar() +
      '<div class="row between"><a class="small" href="#/cards">← All decks</a><span class="chip gold">' + s.pct + '% mastered · ' + s.known + '/' + s.total + ' known' + (s.due ? ' · ' + s.due + ' due' : '') + '</span></div>' +
      '<h1 style="margin-top:8px">' + esc(cName(key)) + '</h1>' +
      '<div class="pill-tabs" id="topics"><button data-t="" class="' + (!study.topic ? 'on' : '') + '">All topics (' + list.length + ')</button>' + topics.map(t => '<button data-t="' + esc(t) + '" class="' + (study.topic === t ? 'on' : '') + '">' + esc(t) + ' (' + cardTopicCounts(key)[t] + ')</button>').join('') + '</div>' +
      '<div class="pill-tabs" id="modes">' + modes.map(m => '<button data-m="' + m[0] + '" class="' + (study.mode === m[0] ? 'on' : '') + '">' + m[1] + '</button>').join('') + '</div>' +
      body +
      '<div class="row" style="margin-top:14px"><button class="btn sm ghost" data-act="shuffle">Shuffle this deck</button><button class="btn sm ghost" data-act="resetprogress">Reset this cluster\u2019s progress</button></div>' +
      '<p class="tiny muted" style="margin-top:10px">Cards follow ' + GUIDE + ' content. If a rule or fact seems different in class, confirm with your chapter advisor.</p>';
    const f = $('#flash');
    const flip = () => { if (!study.queue.length) return; study.flipped = !study.flipped; renderStudy(); };
    if (f) { f.addEventListener('click', flip); f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } }); }
    $('#topics').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; study.topic = b.dataset.t; study._counted = false; buildQueue(); renderStudy(); });
    $('#modes').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; study.mode = b.dataset.m; study._counted = false; buildQueue(); renderStudy(); });
  }
  let studyBound = false;
  function onStudyClick(e) {
    if (!study) return;
    const b = e.target.closest('[data-act]'); if (!b || !$('#flash') && b.dataset.act !== 'shuffle' && b.dataset.act !== 'resetprogress') { /* still allow other acts */ }
    if (!b || b.closest('#topics') || b.closest('#modes')) return;
    const act = b.dataset.act, key = study.cluster, list = CARDS[key] || [], st = cardState(key);
    if (act === 'shuffle') { buildQueue(); renderStudy(); return; }
    if (act === 'resetprogress') { delete state.cards[key]; save(); study._counted = false; buildQueue(); renderStudy(); toast('Progress reset for ' + cShort(key) + '.'); return; }
    if (act === 'prev') { if (study.pos > 0) { study.pos--; study.flipped = false; renderStudy(); } return; }
    if (act === 'next') { if (study.pos < study.queue.length - 1) { study.pos++; study.flipped = false; renderStudy(); } return; }
    if (act === 'known' || act === 'learn') {
      if (!study.queue.length) return;
      const i = study.queue[study.pos];
      if (!study.flipped) { study.flipped = true; renderStudy(); return; }
      const days = rateCard(key, i, act === 'known');
      logActivity('cards', 1);
      if (act === 'known') toast(days === 1 ? 'Known. Next review tomorrow.' : 'Known. Next review in ' + days + ' days.');
      else toast('Still learning. It comes back in 10 minutes.');
      if (study.pos < study.queue.length - 1) { study.pos++; study.flipped = false; renderStudy(); }
      else { renderStudy(); toast('You reached the end of this deck.'); }
    }
  }

  /* ----- exams ----- */
  let examActive = null, timerId = null, examResult = null, showMap = false;
  function viewExams() {
    paintNav('exams');
    app.innerHTML = resumeBar() + '<div class="eyebrow">Mock exams</div><h1>Practice exams by cluster</h1>' +
      '<p class="small muted">Questions are weighted by the ' + GUIDE + ' exam blueprint, so the biggest topics show up most. Each mock has a timer, a question map, flagging, auto-submit, topic scores and explained answers. Retakes reshuffle questions and answer choices.</p>' +
      '<div class="grid g2">' + CL.map(c => {
        const bank = examBank(c.key).length, best = examBest(c.key), w = BP[c.key] || {};
        const top = Object.keys(w).sort((a, b) => w[b] - w[a]).slice(0, 3).map(t => t + ' ' + w[t] + '%').join(' · ');
        return '<div class="deck-card"><div class="row between"><span class="chip">' + esc(c.short) + '</span>' + (best !== null ? '<span class="chip green">Best ' + best + '%</span>' : '<span class="chip gray">Not tried</span>') + '</div><h3>' + esc(c.name) + '</h3><div class="small muted">' + bank + ' practice questions in the bank</div><div class="tiny muted" style="margin-top:4px"><b>Blueprint heavy areas:</b> ' + esc(top) + '</div><div class="row go"><a class="btn sm" href="#/exam/start/' + c.key + '">25-question mock</a><a class="btn sm ghost" href="#/exam/start/' + c.key + '?n=10">Quick 10</a></div></div>';
      }).join('') + '</div>' + guideNote();
  }
  function buildMock(cluster, n) {
    const bank = examBank(cluster).map(q => Object.assign({}, q)), w = BP[cluster] || {};
    n = Math.min(n, bank.length);
    const pool = bank.slice(), out = [];
    while (out.length < n && pool.length) {
      let total = 0; const ws = pool.map(q => { const x = w[q.t] || 2; total += x; return x; });
      let r = Math.random() * total, k = 0;
      for (; k < pool.length - 1; k++) { r -= ws[k]; if (r <= 0) break; }
      out.push(pool.splice(k, 1)[0]);
    }
    return out.map(asExamQ);
  }
  function asExamQ(q) {
    const opts = q.o.map((t, i) => ({ t: t, ok: i === q.a }));
    shuffle(opts);
    return { q: q.q, o: opts.map(x => x.t), a: opts.findIndex(x => x.ok), t: q.t, e: q.e };
  }
  function drillCount(cluster, topics) {
    const tset = {}; (topics || []).forEach(t => { tset[t] = true; });
    const avail = examBank(cluster).filter(q => tset[q.t]).length;
    return avail ? Math.min(avail, Math.max(10, Math.min(15, avail))) : 0;
  }
  function startDrill(cluster, topics, n) {
    const tset = {}; (topics || []).forEach(t => { tset[t] = true; });
    const pool = examBank(cluster).map(q => Object.assign({}, q)).filter(q => tset[q.t]);
    if (!pool.length) { toast('No practice questions for those topics yet.'); return; }
    n = Math.max(1, Math.min(pool.length, n || drillCount(cluster, topics) || 10));
    const w = BP[cluster] || {}, out = [];
    while (out.length < n && pool.length) {
      let total = 0; const ws = pool.map(q => { const x = w[q.t] || 2; total += x; return x; });
      let r = Math.random() * total, k = 0;
      for (; k < pool.length - 1; k++) { r -= ws[k]; if (r <= 0) break; }
      out.push(pool.splice(k, 1)[0]);
    }
    const qs = out.map(asExamQ);
    examActive = { cluster: cluster, qs: qs, answers: new Array(qs.length).fill(-1), flags: new Array(qs.length).fill(false), idx: 0, started: Date.now(), limit: qs.length * 50, endAt: Date.now() + qs.length * 50 * 1000, drill: true, drillTopics: topics.slice() };
    showMap = false;
    if (timerId) clearInterval(timerId);
    timerId = setInterval(tickTimer, 250);
    go('#/exam/run');
  }
  function startExam(cluster, n) {
    if (!examBank(cluster).length) { toast('No practice questions for this cluster yet.'); return; }
    const qs = buildMock(cluster, n);
    examActive = { cluster: cluster, qs: qs, answers: new Array(qs.length).fill(-1), flags: new Array(qs.length).fill(false), idx: 0, started: Date.now(), limit: qs.length * 50, endAt: Date.now() + qs.length * 50 * 1000 };
    showMap = false;
    if (timerId) clearInterval(timerId);
    timerId = setInterval(tickTimer, 250);
    go('#/exam/run');
  }
  function tickTimer() {
    if (!examActive) { clearInterval(timerId); timerId = null; return; }
    const left = Math.max(0, Math.round((examActive.endAt - Date.now()) / 1000));
    const el = $('#examTimer'); if (el) { el.textContent = fmtTime(left); el.classList.toggle('warn', left <= 60); }
    if (left <= 0) { submitExam(true); }
  }
  function viewExamRun() {
    paintNav('exams');
    if (!examActive) { app.innerHTML = '<div class="panel"><h2>No exam in progress</h2><p class="small muted">Pick a cluster to start a timed mock exam.</p><a class="btn" href="#/exams">Choose a mock exam</a></div>'; return; }
    const ex = examActive, q = ex.qs[ex.idx], left = Math.max(0, Math.round((ex.endAt - Date.now()) / 1000));
    app.innerHTML =
      '<div class="exam-top"><span class="chip">' + esc(ex.drill ? 'Weak-area drill' : cShort(ex.cluster)) + ' · Q ' + (ex.idx + 1) + '/' + ex.qs.length + '</span><span class="timer' + (left <= 60 ? ' warn' : '') + '" id="examTimer">' + fmtTime(left) + '</span><span class="spacer"></span>' +
      '<button class="btn sm ghost" id="btnFlag">' + (ex.flags[ex.idx] ? '★ Flagged' : '☆ Flag') + '</button><button class="btn sm ghost" id="btnMap">' + (showMap ? 'Hide map' : 'Map') + '</button></div>' +
      (showMap ? '<div class="panel" style="margin-bottom:12px"><div class="row between" style="margin-bottom:8px"><b>Question map</b><span class="tiny muted">Blue = answered · Gold dot = flagged</span></div><div class="qmap" id="qmap">' + ex.qs.map((_, i) => '<button class="' + (i === ex.idx ? 'cur ' : '') + (ex.answers[i] >= 0 ? 'done ' : '') + (ex.flags[i] ? 'flag' : '') + '" data-i="' + i + '">' + (i + 1) + '</button>').join('') + '</div><div class="row" style="margin-top:12px"><button class="btn sm" id="btnSubmit2">Submit exam</button></div></div>' : '') +
      (ex.drill ? '<p class="tiny muted" style="margin:0 0 10px">Weak-area drill on: <b>' + esc((ex.drillTopics || []).join(', ')) + '</b> · ' + esc(cShort(ex.cluster)) + '</p>' : '') +
      '<div class="panel"><div class="tiny muted">Topic: <b>' + esc(q.t) + '</b></div><div class="qbox">' + esc(q.q) + '</div>' +
      q.o.map((o, i) => '<button class="opt' + (ex.answers[ex.idx] === i ? ' sel' : '') + '" data-o="' + i + '"><span class="ltr">' + 'ABCD'[i] + '</span><span>' + esc(o) + '</span></button>').join('') +
      '</div>' +
      '<div class="row between" style="margin-top:12px"><button class="btn ghost" id="btnPrev"' + (ex.idx === 0 ? ' disabled' : '') + '>← Previous</button><button class="btn ghost" id="btnNext"' + (ex.idx >= ex.qs.length - 1 ? ' disabled' : '') + '>Next →</button></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn block" id="btnSubmit">Submit exam</button></div>' +
      '<p class="tiny muted" style="margin-top:8px">Practice timer: 50 seconds per question. The real DECA exam time limit is set by the conference. Unanswered questions are scored as wrong, so answer every question.</p>';
    const rerender = () => viewExamRun();
    $$('.opt').forEach(b => b.addEventListener('click', () => { ex.answers[ex.idx] = Number(b.dataset.o); rerender(); }));
    $('#btnPrev').addEventListener('click', () => { if (ex.idx > 0) { ex.idx--; rerender(); } });
    $('#btnNext').addEventListener('click', () => { if (ex.idx < ex.qs.length - 1) { ex.idx++; rerender(); } });
    $('#btnFlag').addEventListener('click', () => { ex.flags[ex.idx] = !ex.flags[ex.idx]; rerender(); });
    $('#btnMap').addEventListener('click', () => { showMap = !showMap; rerender(); });
    const map = $('#qmap'); if (map) map.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { ex.idx = Number(b.dataset.i); rerender(); } });
    const submit = () => { const unanswered = ex.answers.filter(a => a < 0).length; openConfirm(unanswered ? 'You have ' + unanswered + ' unanswered question' + (unanswered > 1 ? 's' : '') + '. Submit anyway?' : 'Submit your exam now?', () => submitExam(false)); };
    $('#btnSubmit').addEventListener('click', submit);
    const s2 = $('#btnSubmit2'); if (s2) s2.addEventListener('click', submit);
  }
  function openConfirm(msg, onYes, yesLabel) {
    overlay.innerHTML = '<div class="modal-bg" data-close="1"><div class="modal" role="dialog" aria-modal="true"><h2>Are you sure?</h2><p class="small muted">' + esc(msg) + '</p><div class="row" style="margin-top:12px"><button class="btn" id="cfYes" style="flex:1">' + esc(yesLabel || 'Yes, submit') + '</button><button class="btn ghost" data-close="1" style="flex:1">Cancel</button></div></div></div>';
    $('#cfYes').addEventListener('click', () => { overlay.innerHTML = ''; onYes(); });
  }
  function submitExam(auto) {
    if (!examActive) return;
    const ex = examActive, used = Math.min(ex.limit, Math.round((Date.now() - ex.started) / 1000));
    let correct = 0; const topics = {};
    ex.qs.forEach((q, i) => {
      topics[q.t] = topics[q.t] || { c: 0, n: 0 }; topics[q.t].n++;
      if (ex.answers[i] === q.a) { correct++; topics[q.t].c++; }
    });
    const pct = Math.round(correct / ex.qs.length * 100);
    examResult = { cluster: ex.cluster, qs: ex.qs, answers: ex.answers, correct: correct, total: ex.qs.length, pct: pct, secs: used, topics: topics, auto: auto, date: Date.now(), drill: !!ex.drill, drillTopics: ex.drillTopics || null };
    if (ex.drill) {
      state.drills = state.drills || [];
      state.drills.unshift({ cluster: ex.cluster, score: correct, total: ex.qs.length, pct: pct, secs: used, date: Date.now(), topics: topics });
      state.drills = state.drills.slice(0, 60);
    } else {
      state.exams.unshift({ cluster: ex.cluster, score: correct, total: ex.qs.length, pct: pct, secs: used, date: Date.now(), topics: topics });
      state.exams = state.exams.slice(0, 60);
      logActivity('exams', 1);
    }
    save();
    if (timerId) { clearInterval(timerId); timerId = null; }
    examActive = null; showMap = false;
    go('#/exam/result');
    if (auto) toast('Time is up. Your exam was submitted.');
  }
  function viewExamResult() {
    paintNav('exams');
    const r = examResult;
    if (!r) { app.innerHTML = '<div class="panel"><h2>No result to show</h2><a class="btn" href="#/exams">Start a mock exam</a></div>'; return; }
    const tkeys = Object.keys(r.topics).sort((a, b) => (r.topics[b].n - r.topics[a].n));
    const missed = r.qs.map((q, i) => ({ q: q, i: i })).filter(x => r.answers[x.i] !== x.q.a);
    const weakTopics = tkeys.filter(t => r.topics[t].c < r.topics[t].n);
    const drillN = weakTopics.length ? drillCount(r.cluster, weakTopics) : 0;
    app.innerHTML =
      '<div class="eyebrow">' + esc(cShort(r.cluster)) + (r.drill ? ' weak-area drill' : ' mock exam') + (r.auto ? ' · auto-submitted' : '') + '</div>' +
      '<div class="panel quiz-done"><div class="score-ring" style="--p:' + r.pct + '%"><span>' + r.pct + '%</span></div>' +
      '<h2 style="margin-bottom:2px">' + r.correct + ' of ' + r.total + ' correct</h2>' +
      '<p class="small muted">Time used: ' + fmtTime(r.secs) + ' · Common target: 70% or higher</p>' +
      '<div class="row" style="justify-content:center;margin-top:8px">' + (drillN ? '<button class="btn" id="btnDrill">Drill weak areas (' + drillN + ' questions)</button>' : '') + '<button class="btn' + (drillN ? ' ghost' : '') + '" id="btnRetake">' + (r.drill ? 'Retake this drill' : 'Retake with new shuffle') + '</button><a class="btn ghost" href="#/exams">All exams</a></div>' +
      (drillN ? '<p class="tiny muted" style="margin:8px 0 0">Drill uses ' + drillN + ' questions from only the ' + weakTopics.length + ' topic' + (weakTopics.length === 1 ? '' : 's') + ' you missed: ' + esc(weakTopics.join(', ')) + '.</p>' : '') + '</div>' +
      '<section class="panel"><h2>Score by topic</h2>' + tkeys.map(t => { const x = r.topics[t], p = Math.round(x.c / x.n * 100); return '<div class="topic-row"><div><div style="font-weight:650;font-size:.88rem">' + esc(t) + '</div><div class="bar ' + (p >= 70 ? 'green' : p >= 40 ? 'gold' : '') + '"><span style="width:' + p + '%"></span></div></div><span class="small muted" style="text-align:right">' + x.c + '/' + x.n + '</span><span class="small" style="text-align:right;font-weight:750;color:' + (p >= 70 ? 'var(--ok)' : p >= 40 ? 'var(--amber)' : 'var(--warn)') + '">' + p + '%</span></div>'; }).join('') + '</section>' +
      '<section class="panel"><h2>' + (missed.length ? 'Review missed questions (' + missed.length + ')' : 'Perfect score. Nothing missed.') + '</h2>' +
      (missed.length ? missed.map(x => {
        const q = x.q, your = r.answers[x.i];
        return '<div class="review"><div class="tiny muted">Question ' + (x.i + 1) + ' · ' + esc(q.t) + '</div><div style="font-weight:700;margin:4px 0 8px">' + esc(q.q) + '</div>' +
          q.o.map((o, k) => '<div class="opt ' + (k === q.a ? 'right' : (k === your ? 'wrong' : '')) + '"><span class="ltr">' + 'ABCD'[k] + '</span><span>' + esc(o) + (k === q.a ? ' ✓' : k === your ? ' (your answer)' : '') + '</span></div>').join('') +
          (your < 0 ? '<div class="tiny" style="color:var(--warn);margin-top:6px">You did not answer this question.</div>' : '') +
          '<div class="small why"><b>Why:</b> ' + esc(q.e) + '</div></div>';
      }).join('') : '<p class="small muted">Try a harder set: retake with a fresh shuffle and check the topic breakdown.</p>') + '</section>' +
      '<p class="tiny muted" style="margin-top:10px">Practice questions are based on the ' + GUIDE + ' blueprint and content standards. They are not official DECA exam items.</p>';
    $('#btnRetake').addEventListener('click', () => { if (r.drill && r.drillTopics && r.drillTopics.length) startDrill(r.cluster, r.drillTopics, r.total); else startExam(r.cluster, r.total); });
    const bd = $('#btnDrill'); if (bd) bd.addEventListener('click', () => startDrill(r.cluster, weakTopics, drillN));
  }

  /* ----- roleplay & projects ----- */
  let rpFilter = '';
  function viewRoleplay(params) {
    paintNav('roleplay');
    if (params.cluster !== undefined) rpFilter = params.cluster;
    const list = RP.filter(r => !rpFilter || r.cluster === rpFilter);
    app.innerHTML = resumeBar() + '<div class="eyebrow">Roleplay and presentation prep</div><h1>Practice under the real clock</h1>' +
      '<p class="small muted">' + RP.length + ' original scenarios with the prep timer, presentation timer, performance indicators, judge questions, example answers and a saved notes box.</p>' +
      '<div class="pill-tabs" id="rpf"><button data-c="" class="' + (!rpFilter ? 'on' : '') + '">All clusters</button>' + CL.map(c => '<button data-c="' + c.key + '" class="' + (rpFilter === c.key ? 'on' : '') + '">' + esc(c.short) + '</button>').join('') + '</div>' +
      '<div class="grid g2">' + list.map(r => '<a class="event-card" href="#/roleplay/' + r.id + '"><div class="chips"><span class="chip gold">' + esc(r.type) + '</span><span class="chip">' + esc(cShort(r.cluster)) + '</span></div><div class="t">' + esc(r.title) + '</div><div class="small muted">' + esc(r.event) + '</div><div class="tiny muted" style="margin-top:6px">' + esc(r.persona) + '</div></a>').join('') + '</div>' +
      '<section class="panel" style="margin-top:16px"><div class="row between"><h2 style="margin:0">Prep notes for written and prepared events</h2><span class="chip">' + PROJECTS.length + ' entries</span></div><p class="small muted">Required sections, checklist items and a notes box for each written or prepared event family.</p><div class="grid g2">' + PROJECTS.map((p, i) => '<a class="event-card" href="#/project/' + i + '"><div class="chips"><span class="chip">' + esc(p.type) + '</span></div><div class="t">' + esc(p.title) + '</div><div class="small muted">' + p.sections.length + ' sections · ' + p.checks.length + ' checks</div></a>').join('') + '</div></section>' + judgeHistoryHtml() + guideNote() +
      '<p class="tiny muted" style="margin-top:8px">Reminder: Blueprint is a student-made study tool for Rosemount High School DECA and is not an official DECA Inc. product.</p>' ;
    $('#rpf').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; rpFilter = b.dataset.c; viewRoleplay({}); });
  }
  function viewRoleplayOne(id) {
    paintNav('roleplay');
    const r = RP.find(x => x.id === id);
    if (!r) { app.innerHTML = '<div class="panel"><h2>Scenario not found</h2><a class="btn" href="#/roleplay">All scenarios</a></div>'; return; }
    const isTdm = r.type === 'Team Decision Making Case Study';
    const prepSec = isTdm ? 30 * 60 : 10 * 60, presSec = isTdm ? 15 * 60 : 10 * 60;
    const noteKey = 'rp:' + r.id;
    const checked = state.checks[noteKey] || {};
    const judgeMine = (state.rpJudge || []).filter(x => x.rpId === r.id), bestJ = judgeMine.length ? Math.max.apply(null, judgeMine.map(x => x.score)) : null;
    app.innerHTML = '<a class="small" href="#/roleplay">← All roleplay scenarios</a>' +
      '<section class="panel hero" style="margin-top:10px"><div class="chips"><span class="chip gold">' + esc(r.type) + '</span><span class="chip" style="background:rgba(255,255,255,.18);color:#fff;border-color:rgba(255,255,255,.3)">' + esc(cShort(r.cluster)) + '</span></div><h1 style="margin-top:10px">' + esc(r.title) + '</h1><p class="small" style="margin:0;opacity:.9">' + esc(r.event) + '</p></section>' +
      '<section class="panel"><h2>Scenario</h2><p class="small"><b>Judge plays:</b> ' + esc(r.persona) + '</p><p>' + esc(r.scenario) + '</p></section>' +
      '<div class="grid g2">' +
      '<div class="panel"><h2>Prep timer</h2><p class="tiny muted">Read the situation and plan. You may make notes to use in the roleplay.</p><div class="rp-timer"><span class="t" id="tPrep">' + fmtTime(prepSec) + '</span><span class="spacer"></span><button class="btn sm" data-tm="prep" data-do="start">Start</button><button class="btn sm ghost" data-tm="prep" data-do="reset">Reset</button></div></div>' +
      '<div class="panel"><h2>Presentation timer</h2><p class="tiny muted">' + (isTdm ? '15 minutes with the judge, including questions.' : 'Up to 10 minutes with the judge.') + '</p><div class="rp-timer"><span class="t" id="tPres">' + fmtTime(presSec) + '</span><span class="spacer"></span><button class="btn sm gold" data-tm="pres" data-do="start">Start</button><button class="btn sm ghost" data-tm="pres" data-do="reset">Reset</button></div></div>' +
      '</div>' +
      '<section class="panel"><h2>Performance indicators (what the judge scores)</h2><ul class="checklist">' + r.indicators.map((p, i) => '<li><input type="checkbox" data-pi="' + i + '" ' + (checked['pi' + i] ? 'checked' : '') + '><span>' + esc(p) + '</span></li>').join('') + '</ul></section>' +
      '<section class="panel"><h2>Judge follow-up questions</h2><ol style="padding-left:20px;margin:.3em 0">' + r.questions.map(q => '<li style="margin-bottom:6px">' + esc(q) + '</li>').join('') + '</ol>' + (r.judgeNote ? '<div class="judge-note"><b class="small">What a strong answer covers</b><p class="small muted" style="margin:4px 0 0">' + esc(r.judgeNote.replace(/^What a strong answer covers:\s*/, '')) + '</p></div>' : '') + '</section>' +
      '<section class="panel"><h2>Coach tip</h2><p class="small" style="margin:0">' + esc(r.tip) + '</p></section>' +
      '<section class="panel pinned"><div class="row between" style="gap:12px;align-items:flex-start"><div style="flex:1;min-width:220px"><div class="eyebrow">Roleplay judge</div><h2 style="margin:2px 0">Finish the roleplay and face the judge</h2><div class="small muted">Answer ' + judgeQuestions(r).length + ' follow-up questions like a real judge. You get a score out of 100, a breakdown by the DECA 2026-27 role-play evaluation rows, three strengths and three fixes. You can type your answers, or speak them on phones that support speech input. Each question shows a short example answer, and you can compare your typed answer with it.</div></div>' + (bestJ !== null ? '<span class="chip gold">Best attempt: ' + bestJ + '/100</span>' : '') + '</div><div class="row" style="margin-top:12px"><a class="btn" href="#/judge/' + r.id + '">Start the judge</a><span class="tiny muted">Saved to your judge history on this device.</span></div></section>' +
      '<section class="panel"><h2>Your notes</h2><p class="tiny muted">Saved automatically on this device. Use them to plan your outline.</p><textarea id="rpNote" placeholder="Opening line, key points for each indicator, close...">' + esc((state.notes[noteKey] || '')) + '</textarea></section>' +
      '<p class="tiny muted" style="margin-top:10px">Scenarios are original practice material written for ' + GUIDE + '. Real competition role-plays come from DECA each year.</p>';
    startTimerPair(prepSec, presSec);
    $('#rpNote').addEventListener('input', e => { state.notes[noteKey] = e.target.value; save(); });
    app.querySelectorAll('input[data-pi]').forEach(cb => cb.addEventListener('change', () => {
      state.checks[noteKey] = state.checks[noteKey] || {};
      state.checks[noteKey]['pi' + cb.dataset.pi] = cb.checked; save();
    }));
  }
  let piHandlerKey = null;
  function onPiChange(e) {
    const cb = e.target.closest('input[data-pi]'); if (!cb) return;
    const key = piHandlerKey; if (!key) return;
    state.checks[key] = state.checks[key] || {};
    state.checks[key]['pi' + cb.dataset.pi] = cb.checked; save();
  }
  let timers = {};
  function startTimerPair(prepSec, presSec) {
    timers = {};
    const mk = (name, secs, elId, label) => {
      const t = { total: secs, left: secs, id: null };
      timers[name] = t;
      t.render = () => { const el = document.getElementById(elId); if (el) { el.textContent = fmtTime(t.left); el.classList.toggle('warn', t.left <= 60); } };
      t.tick = () => { if (!timers[name] || timers[name] !== t) return; t.left--; t.render(); if (t.left <= 0) { clearInterval(t.id); t.id = null; t.left = 0; t.render(); toast(label + ' time is up.'); updateTmBtn(name); if (name === 'prep') { /* prompt to start presentation */ setTimeout(() => { if (confirm('Prep time is up. Start the presentation timer?')) toggleTimer('pres', 'start'); }, 150); } } };
    };
    mk('prep', prepSec, 'tPrep', 'Prep'); mk('pres', presSec, 'tPres', 'Presentation');
    app.querySelectorAll('[data-tm]').forEach(b => b.addEventListener('click', () => toggleTimer(b.dataset.tm, b.dataset.do)));
  }
  function updateTmBtn(name) {
    const b = app.querySelector('[data-tm="' + name + '"][data-do="start"]'); if (!b) return;
    b.textContent = (timers[name] && timers[name].id) ? 'Pause' : (timers[name] && timers[name].left < timers[name].total ? 'Resume' : 'Start');
  }
  function toggleTimer(name, act) {
    const t = timers[name]; if (!t) return;
    if (act === 'reset') { clearInterval(t.id); t.id = null; t.left = t.total; t.render(); updateTmBtn(name); return; }
    if (t.id) { clearInterval(t.id); t.id = null; updateTmBtn(name); return; }
    if (t.left <= 0) t.left = t.total;
    t.id = setInterval(t.tick, 1000); updateTmBtn(name);
  }
  function viewProject(i) {
    paintNav('roleplay');
    const p = PROJECTS[i];
    if (!p) { app.innerHTML = '<div class="panel"><h2>Prep notes not found</h2><a class="btn" href="#/roleplay">Back</a></div>'; return; }
    const key = 'proj:' + i, checked = state.checks[key] || {};
    app.innerHTML = '<a class="small" href="#/roleplay">← Roleplay and presentations</a>' +
      '<section class="panel hero" style="margin-top:10px"><div class="chips"><span class="chip gold">' + esc(p.type) + '</span><span class="chip" style="background:rgba(255,255,255,.18);color:#fff;border-color:rgba(255,255,255,.3)">' + esc(cShort(p.cluster)) + '</span></div><h1 style="margin-top:10px">' + esc(p.title) + '</h1></section>' +
      '<section class="panel"><h2>Overview</h2><p style="margin:0">' + esc(p.overview) + '</p></section>' +
      '<section class="panel"><h2>Required sections checklist</h2><ul class="checklist">' + p.sections.map((s, k) => '<li><input type="checkbox" data-pc="' + k + '" ' + (checked['s' + k] ? 'checked' : '') + '><span>' + esc(s) + '</span></li>').join('') + '</ul></section>' +
      '<section class="panel"><h2>Judge checkpoints and common deductions</h2><ul style="padding-left:20px;margin:.3em 0">' + p.checks.map(c => '<li style="margin-bottom:6px" class="small">' + esc(c) + '</li>').join('') + '</ul></section>' +
      '<section class="panel"><h2>Your prep notes</h2><p class="tiny muted">Saved on this device.</p><textarea id="projNote" placeholder="Team roles, deadlines, research sources, judge questions to prepare for...">' + esc(state.notes[key] || '') + '</textarea></section>' +
      '<p class="tiny muted" style="margin-top:10px">Section lists are a study guide for ' + GUIDE + '. Always use the official event guidelines and confirm with your chapter advisor.</p>';
    $('#projNote').addEventListener('input', e => { state.notes[key] = e.target.value; save(); });
    app.querySelectorAll('input[data-pc]').forEach(cb => cb.addEventListener('change', () => {
      state.checks[key] = state.checks[key] || {}; state.checks[key]['s' + cb.dataset.pc] = cb.checked; save();
    }));
  }

  /* ----- tips ----- */
  let tipCat = '', tipQ = '';
  function viewTips(query) {
    paintNav('tips');
    if (query && query.has && query.has('q')) tipQ = query.get('q') || '';
    const cats = Array.from(new Set(TIPS.map(t => t.cat)));
    const qs = tipQ.trim().toLowerCase();
    const list = TIPS.filter(t => (!tipCat || t.cat === tipCat) && (!qs || (t.title + ' ' + t.body + ' ' + t.cat).toLowerCase().includes(qs)));
    app.innerHTML = resumeBar() + '<div class="eyebrow">Tips and tricks</div><h1>Competition day playbook</h1>' +
      '<p class="small muted">' + TIPS.length + ' practical tips on judging, roleplays, exams, written events, time, study plans, dress and mindset.</p>' +
      (qs ? '<div class="row between" style="margin-bottom:10px"><span class="chip gold">Search: “' + esc(tipQ) + '” · ' + list.length + ' tip' + (list.length === 1 ? '' : 's') + '</span><a class="btn sm ghost" href="#/tips">Clear search</a></div>' : '') +
      '<div class="pill-tabs" id="tipf"><button data-c="" class="' + (!tipCat ? 'on' : '') + '">All (' + TIPS.length + ')</button>' + cats.map(c => '<button data-c="' + esc(c) + '" class="' + (tipCat === c ? 'on' : '') + '">' + esc(c) + '</button>').join('') + '</div>' +
      (list.map(t => '<details class="acc"' + (qs ? ' open' : '') + '><summary>' + esc(t.title) + '</summary><div class="body"><div class="tiny muted" style="margin:8px 0 4px;text-transform:uppercase;letter-spacing:.08em;font-weight:700">' + esc(t.cat) + '</div>' + esc(t.body) + '</div></details>').join('') || '<p class="small muted">No tips match that search. <a href="#/tips">Show all tips</a></p>') + guideNote();
    $('#tipf').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tipCat = b.dataset.c; viewTips(); } });
  }

  /* ----- progress ----- */
  function viewProgress() {
    paintNav('progress');
    const st = overallStats();
    app.innerHTML = resumeBar() + '<div class="eyebrow">Progress</div><h1>Your preparation at a glance</h1>' +
      '<div class="stats"><div class="stat"><div class="num">' + state.streak.count + '</div><div class="lbl">Day streak</div></div><div class="stat"><div class="num">' + (state.totalDays || 0) + '</div><div class="lbl">Active days</div></div><div class="stat"><div class="num">' + st.known + '</div><div class="lbl">Cards known</div></div><div class="stat"><div class="num">' + st.pct + '%</div><div class="lbl">Overall mastery</div></div></div>' +
      '<section class="panel" style="margin-top:14px"><h2>Mastery by cluster</h2>' + CL.map(c => {
        const s = clusterStats(c.key), best = examBest(c.key);
        return '<div class="topic-row" style="grid-template-columns:1fr 92px 52px"><div><div style="font-weight:650;font-size:.9rem">' + esc(c.name) + '</div><div class="tiny muted">' + s.known + ' known · ' + s.learning + ' learning · ' + s.total + ' cards' + (best !== null ? ' · best exam ' + best + '%' : '') + '</div><div class="bar gold"><span style="width:' + s.pct + '%"></span></div></div><span class="small muted" style="text-align:right">' + s.known + '/' + s.total + '</span><span class="small" style="text-align:right;font-weight:750">' + s.pct + '%</span></div>';
      }).join('') + '</section>' +
      '<section class="panel"><h2>Mastery by event</h2><p class="tiny muted">Each event uses its career cluster exam and card deck. Events with an exam are listed with your best mock exam score.</p>' +
      EVENTS.filter(e => e.exam).map(e => {
        const s = clusterStats(e.exam), best = examBest(e.exam);
        return '<div class="review" style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><b class="small">' + esc(e.name) + '</b><div class="tiny muted">' + e.code + ' · ' + esc(cName(e.exam)) + ' content · cards ' + s.pct + '%' + (best !== null ? ' · best exam ' + best + '%' : '') + '</div></div><a class="btn sm ghost" href="#/event/' + e.code + '">Open</a></div>';
      }).join('') + '</section>' +
      '<section class="panel"><h2>Exam history</h2>' + (state.exams.length ? state.exams.map(h => '<div class="review" style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><b>' + esc(cShort(h.cluster)) + ' mock' + '</b><div class="tiny muted">' + new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' · ' + fmtTime(h.secs) + ' · ' + h.score + '/' + h.total + '</div></div><span class="chip ' + (h.pct >= 70 ? 'green' : h.pct >= 40 ? 'gold' : 'red') + '">' + h.pct + '%</span></div>').join('') : '<p class="small muted">No exams yet. <a href="#/exams">Take your first mock exam.</a></p>') + '</section>' +
      '<section class="panel" id="drillHistory"><div class="row between"><h2 style="margin:0">Weak-area drills</h2><span class="chip gold">' + (state.drills || []).length + '</span></div><p class="tiny muted" style="margin-top:2px">Short practice sessions built from topics you missed. Drills are tracked separately from full mock exams and do not count toward the daily practice exam task.</p>' + ((state.drills || []).length ? (state.drills || []).map(h => '<div class="review" style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><span class="chip gray" style="margin-right:6px">Drill</span><b>' + esc(cShort(h.cluster)) + ' weak-area drill</b><div class="tiny muted">' + new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' · ' + fmtTime(h.secs) + ' · ' + h.score + '/' + h.total + ' · ' + esc(Object.keys(h.topics || {}).slice(0, 3).join(', ')) + '</div></div><span class="chip ' + (h.pct >= 70 ? 'green' : h.pct >= 40 ? 'gold' : 'red') + '">' + h.pct + '%</span></div>').join('') : '<p class="small muted">No drills yet. Miss a topic in a mock exam, then press Drill weak areas on the result screen.</p>') + '</section>' +
      '<section class="panel"><h2>Your data</h2><p class="small muted">Everything is stored in this browser on this device. No account, no server, no tracking. Clearing browser data or using another device will start fresh.</p><div class="row"><button class="btn danger sm" id="btnReset">Reset all progress</button></div></section>';
    $('#btnReset').addEventListener('click', () => {
      overlay.innerHTML = '<div class="modal-bg" data-close="1"><div class="modal" role="dialog" aria-modal="true"><h2>Reset all progress?</h2><p class="small muted">This removes your card progress, exam history, notes and streak on this device. It cannot be undone.</p><div class="row" style="margin-top:12px"><button class="btn danger" id="cfReset" style="flex:1">Reset everything</button><button class="btn ghost" data-close="1" style="flex:1">Cancel</button></div></div></div>';
      $('#cfReset').addEventListener('click', () => { state = { v: 1, cards: {}, exams: [], streak: { count: 0, last: null }, notes: {}, checks: {}, daily: { date: null, cards: 0, exams: 0, roleplays: 0 }, totalDays: 0, pins: state.pins || [], rpJudge: [], judgeSeen: [], drills: [], goal: state.goal || 10, plan: state.plan || { date: '', minutes: 20 }, planCheck: {} }; save(); overlay.innerHTML = ''; toast('Progress reset.'); render(); });
    });
  }

  /* ----- more ----- */
  function viewMore() {
    paintNav('more');
    app.innerHTML = resumeBar() + '<div class="eyebrow">More</div><h1>Study tools and app</h1>' +
      '<div class="grid g2">' +
      toolCard('Roleplay and presentation prep', RP.length + ' scenarios with timers, judge questions and notes.', '#/roleplay', 'rp') +
      toolCard('Tips and tricks', TIPS.length + ' tips for judging, exam day, dress and study plans.', '#/tips', 'tips') +
      toolCard('Progress', 'Streak, mastery by cluster and event, exam history.', '#/progress', 'progress') +
      toolCard('Flashcards', 'All decks by cluster and topic.', '#/cards', 'cards') +
      '</div>' + '<div style="margin-top:14px">' + installCard() + '</div>' +
      '<section class="panel" style="margin-top:14px"><h2>About Blueprint</h2><p class="small">Blueprint is a free DECA competition prep site for students at Rosemount High School in Minnesota. It covers district, state and international conference preparation for all ' + EVENTS.length + ' high school events.</p><p class="small muted">Blueprint is a student-made study tool for Rosemount High School DECA and is not an official DECA Inc. product. Event rules follow ' + GUIDE + '. Confirm local rules, deadlines and registration with your chapter advisor.</p></section>';
    $('#app [data-action="install"]')?.addEventListener('click', openInstallModal);
  }

  /* ----- pinned events ----- */
  function pinToggle(code) {
    const pins = (state.pins || []).slice(), idx = pins.indexOf(code);
    if (idx >= 0) { pins.splice(idx, 1); state.pins = pins; save(); toast('Unpinned ' + eventByCode[code].name + '.'); return true; }
    if (pins.length >= 2) { toast('Two events are already pinned. Unpin one first.'); return false; }
    pins.push(code); state.pins = pins; save();
    toast('Pinned ' + eventByCode[code].name + ' (' + pins.length + ' of 2).');
    return true;
  }
  function pinnedPanel() {
    const pins = pinnedEvents();
    if (!pins.length) {
      return '<section class="panel pinned"><div class="row between" style="gap:14px"><div style="flex:1;min-width:220px"><div class="eyebrow">Your events</div><h2 style="margin:2px 0">Pin your DECA events</h2><div class="small muted">Pick up to two events you are preparing for, for example a series event and a written event. Blueprint puts each event\'s flashcards, mock exam, roleplay prep and tips one tap away, and aims your suggested focus at their clusters.</div></div><button class="btn sm" data-act="pinpick">Choose events</button></div></section>';
    }
    const cards = pins.map((pe, idx) => {
      const key = eventStudyCluster(pe), s = clusterStats(key), best = examBest(key);
      return '<section class="panel pinned"><div class="row between" style="gap:12px;align-items:flex-start"><div style="flex:1;min-width:220px"><div class="eyebrow">Your event ' + (idx + 1) + ' of 2</div><h2 style="margin:2px 0">' + esc(pe.name) + '</h2>' +
        '<div class="chips" style="margin-top:6px"><span class="chip gold">' + esc(pe.code) + '</span><span class="chip">' + esc(cName(pe.exam || pe.cluster)) + '</span><span class="chip gray">' + esc(pe.kind) + '</span></div></div>' +
        '<div class="row"><button class="btn sm ghost" data-act="pinpick">Change</button><button class="btn sm ghost" data-act="unpin" data-code="' + esc(pe.code) + '">Unpin</button></div></div>' +
        '<div class="small muted" style="margin-top:10px">' + esc(pe.blurb) + '</div>' +
        '<div class="row" style="margin-top:14px"><a class="btn sm" href="#/cards/' + key + '">Flashcards</a><a class="btn sm" href="#/exam/start/' + key + '">Mock exam</a><a class="btn sm ghost" href="#/roleplay?cluster=' + esc(pe.cluster) + '">Roleplay &amp; prep</a><a class="btn sm ghost" href="#/tips">Tips</a></div>' +
        '<div class="tiny muted" style="margin-top:10px">Cluster progress: ' + s.known + ' of ' + s.total + ' cards known' + (s.due ? ' · ' + s.due + ' due for review' : '') + ' · best mock ' + (best !== null ? best + '%' : 'not tried yet') + '. <a href="#/event/' + esc(pe.code) + '">Open event page</a></div></section>';
    }).join('');
    return '<div class="pins">' + cards + '</div><div class="row" style="margin-top:10px">' + (pins.length < 2 ? '<button class="btn sm ghost" data-act="pinpick">+ Pin a second event</button>' : '') + '<a class="btn sm ghost" href="#/study">Open Study hub</a></div>';
  }
  function bindPinButtons() {
    $$('#app [data-act="pinpick"]').forEach(b => b.addEventListener('click', openPinModal));
    $$('#app [data-act="unpin"]').forEach(b => b.addEventListener('click', () => {
      const code = b.dataset.code; if (!code) return;
      const pe = eventByCode[code];
      state.pins = (state.pins || []).filter(c => c !== code); save(); render();
      toast(pe ? 'Unpinned ' + pe.name + '.' : 'Event unpinned.');
    }));
  }
  function openPinModal() {
    overlay.innerHTML = '<div class="modal-bg" data-close="1"><div class="modal" role="dialog" aria-modal="true" aria-label="Choose your events"><h2>Pin your DECA events</h2>' +
      '<p class="small muted">Search by event name, code or cluster. <b id="pinCount"></b></p>' +
      '<input type="search" id="pinQ" placeholder="Search events, codes or clusters" autocomplete="off">' +
      '<div class="pinlist" id="pinList"></div>' +
      '<button class="btn block" data-close="1" style="margin-top:10px">Done</button></div></div>';
    const list = $('#pinList');
    const draw = q => {
      const s = (q || '').trim().toLowerCase(), pins = state.pins || [];
      const l = EVENTS.filter(e => !s || (e.name + ' ' + e.code + ' ' + e.kind + ' ' + cName(e.cluster) + ' ' + (e.exam ? cName(e.exam) : '')).toLowerCase().includes(s));
      const cnt = $('#pinCount'); if (cnt) cnt.textContent = pins.length + ' of 2 pinned.';
      list.innerHTML = l.map(e => { const on = pins.includes(e.code), full = !on && pins.length >= 2; return '<button class="pinrow' + (on ? ' on' : '') + (full ? ' dis' : '') + '" data-code="' + e.code + '" aria-pressed="' + on + '"><span class="code">' + e.code + '</span><span class="pn">' + esc(e.name) + '</span>' + (on ? '<span class="chip gold">Pinned</span>' : '<span class="chip gray">' + esc(cShort(e.cluster)) + '</span>') + '</button>'; }).join('') || '<p class="small muted">No events match that search.</p>';
    };
    draw('');
    $('#pinQ').addEventListener('input', e => draw(e.target.value));
    list.addEventListener('click', e => {
      const b = e.target.closest('[data-code]'); if (!b) return;
      if (pinToggle(b.dataset.code)) { render(); const qi = $('#pinQ'); draw(qi ? qi.value : ''); }
    });
    setTimeout(() => { const q = $('#pinQ'); if (q) q.focus(); }, 60);
  }

  /* ----- settings ----- */
  function viewSettings() {
    paintNav('settings');
    const pins = pinnedEvents();
    const modeOpts = [['light', 'Light'], ['dark', 'Dark'], ['system', 'System']];
    const goal = dailyGoal(), isCustomGoal = [10, 20, 40].indexOf(goal) < 0, pi = planInfo();
    const goalHtml = '<section class="panel"><div class="row between"><div><div class="eyebrow">Daily goal</div><h2 style="margin:2px 0">Cards per day</h2></div><span class="chip gold">' + goal + ' cards</span></div>' +
      '<p class="small muted">Pick how many flashcards you aim to review each day. Today shows your progress toward this goal.</p>' +
      '<div class="seg" id="goalPick" role="group" aria-label="Daily card goal">' + [[10, '10'], [20, '20'], [40, '40'], ['custom', 'Custom']].map(function (g) { const k = g[0], on = k === 'custom' ? isCustomGoal : goal === k; return '<button type="button" data-goal="' + k + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + g[1] + '</button>'; }).join('') + '</div>' +
      '<div class="row" id="goalCustomRow" style="margin-top:10px;' + (isCustomGoal ? '' : 'display:none') + '"><input type="number" id="goalCustom" min="5" max="200" step="5" value="' + goal + '" aria-label="Custom daily card goal" style="max-width:150px"><button class="btn sm" id="goalCustomSave" type="button">Save goal</button><span class="tiny muted">5 to 200 cards</span></div></section>';
    const planHtml = '<section class="panel"><div class="row between"><div><div class="eyebrow">Study plan</div><h2 style="margin:2px 0">Conference date and daily time</h2></div><span class="chip ' + (pi.set ? 'gold' : 'gray') + '">' + (pi.set ? (pi.daysLeft > 0 ? pi.daysLeft + ' days left' : pi.daysLeft === 0 ? 'Today' : 'Passed') : 'No date') + '</span></div>' +
      '<p class="small muted">Add the date of your district, state or ICDC conference and how many minutes you can study each day. Blueprint builds a daily mix and a checklist for today. It works offline.</p>' +
      '<div class="grid g2"><label class="field"><span class="tiny muted">Conference date</span><input type="date" id="planDate" value="' + esc(pi.date) + '"></label><label class="field"><span class="tiny muted">Minutes per day</span><input type="number" id="planMin" min="5" max="180" step="5" value="' + pi.minutes + '"></label></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn sm" id="planSave" type="button">Save plan</button><a class="btn sm ghost" href="#/plan">Open study plan</a>' + (pi.set ? '<button class="btn sm ghost" id="planClear" type="button">Clear date</button>' : '') + '</div></section>';
    const pinsHtml = '<section class="panel"><div class="row between"><div><div class="eyebrow">Pinned events</div><h2 style="margin:2px 0">' + (pins.length ? 'Your pinned events' : 'No event pinned') + '</h2></div><span class="chip ' + (pins.length ? 'gold' : 'gray') + '">' + pins.length + ' of 2</span></div>' +
      (pins.length
        ? '<p class="small muted">Pinned events show on Today and pull the suggested focus toward their clusters.</p>' + pins.map(pe => '<div class="pinitem"><div style="min-width:0;flex:1"><b>' + esc(pe.name) + '</b><div class="tiny muted">' + esc(cName(pe.exam || pe.cluster)) + ' · ' + esc(pe.kind) + ' · ' + esc(pe.code) + '</div></div><div class="row"><a class="btn sm ghost" href="#/event/' + esc(pe.code) + '">Open</a><button class="btn sm ghost" data-act="unpin" data-code="' + esc(pe.code) + '">Unpin</button></div></div>').join('')
        : '<p class="small muted">Pin up to two events, for example a series event and a written event. They show on Today and aim your suggested focus at their clusters.</p>') +
      '<div class="row" style="margin-top:12px"><button class="btn sm" data-act="pinpick">' + (pins.length >= 2 ? 'Change pinned events' : pins.length ? 'Add a second event' : 'Choose an event') + '</button></div></section>';
    app.innerHTML = resumeBar() +
      '<div class="eyebrow">Settings</div><h1>Make Blueprint yours</h1>' +
      '<p class="small muted">Your choices are saved on this device and apply right away.</p>' +
      '<section class="panel"><h2>Theme</h2><p class="small muted">Pick a color mood for the background and panels. The gold accents, blueprint grid and DECA mark stay.</p>' +
      '<div class="themes" id="themePick" role="group" aria-label="Theme">' + THEMES.map(t => '<button class="theme-opt' + (prefs.theme === t[0] ? ' on' : '') + '" data-theme="' + t[0] + '" aria-pressed="' + (prefs.theme === t[0]) + '"><span class="sw sw-' + t[0] + '" aria-hidden="true"><i></i></span><span>' + t[1] + '</span></button>').join('') + '</div>' +
      '<h2 style="margin-top:24px">Appearance</h2><div class="seg" id="modePick" role="group" aria-label="Light or dark">' + modeOpts.map(m => '<button data-mode="' + m[0] + '" class="' + (prefs.mode === m[0] ? 'on' : '') + '" aria-pressed="' + (prefs.mode === m[0]) + '">' + m[1] + '</button>').join('') + '</div>' +
      '<p class="tiny muted" style="margin-top:8px">System follows your phone or computer light and dark setting.</p>' +
      '<div class="setrow"><div><b>Animations</b><div class="tiny muted">Fades, slides and counting numbers. Turn off for a still site.</div></div><button class="switch' + (prefs.anim !== false ? ' on' : '') + '" id="animTog" role="switch" aria-checked="' + (prefs.anim !== false) + '" aria-label="Animations"><span></span></button></div></section>' +
      goalHtml + planHtml +
      pinsHtml +
      '<section class="panel"><h2>Backup and restore</h2><p class="small muted">Download a backup file of your progress, pinned events, notes and settings. Restore it on another phone or computer to pick up where you left off.</p>' +
      '<div class="row"><button class="btn sm" id="btnBackup">Download backup</button><button class="btn sm ghost" id="btnRestore">Restore from file</button><input type="file" id="restoreFile" accept="application/json,.json" class="hidden" aria-hidden="true" tabindex="-1"></div>' +
      '<p class="tiny muted" style="margin-top:8px">The backup file stays with you. Blueprint has no account and no server.</p></section>' +
      '<section class="panel"><h2>App and data</h2><div class="setrow" style="margin-top:0"><div><b>Offline status</b><div class="tiny muted" id="swStatus">Checking…</div></div><button class="btn sm ghost" id="swRefresh" type="button">Check again</button></div><div class="setrow"><div><b>Install Blueprint</b><div class="tiny muted">Full screen, home screen icon, works offline after the first load.</div></div><button class="btn sm" data-action="install">Install app</button></div>' +
      '<div class="row" style="margin-top:14px"><a class="btn sm ghost" href="#/more">About Blueprint</a><a class="btn sm ghost" href="#/progress">Progress and data</a></div>' +
      '<p class="tiny muted" style="margin-top:12px">Theme, appearance and pinned events are saved in this browser only. They survive a progress reset.</p></section>' +
      '<section class="panel" id="shortcutsPanel"><div class="row between" style="gap:12px;align-items:flex-start"><div style="flex:1;min-width:200px"><h2 style="margin:0">Keyboard shortcuts</h2><p class="small muted" style="margin:6px 0 0">On a computer: press <kbd>?</kbd> for the shortcut sheet. <kbd>/</kbd> opens search, arrow keys move between cards, <kbd>Space</kbd> flips a card, and <kbd>T</kbd> starts or stops the roleplay timer.</p></div><button class="btn sm ghost" id="openShortcuts" type="button">Open the ? sheet</button></div></section>' + guideNote();
    bindPinButtons();
    $('#app [data-action="install"]')?.addEventListener('click', openInstallModal);
    const osb = $('#openShortcuts'); if (osb) osb.addEventListener('click', openShortcuts);
    renderSwStatus(); refreshSwState();
    $('#swRefresh').addEventListener('click', async () => { await refreshSwState(); toast(swState.ready ? 'Saved for offline use.' : 'Still saving. Keep the app open while online.'); });
    $('#themePick').addEventListener('click', e => {
      const b = e.target.closest('[data-theme]'); if (!b) return;
      prefs.theme = b.dataset.theme; savePrefs(); applyPrefs();
      $$('#themePick .theme-opt').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      toast('Theme: ' + (THEMES.find(t => t[0] === prefs.theme) || ['', 'DECA Blue'])[1] + '.');
    });
    $('#modePick').addEventListener('click', e => {
      const b = e.target.closest('[data-mode]'); if (!b) return;
      prefs.mode = b.dataset.mode; savePrefs(); applyPrefs();
      $$('#modePick button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      toast(prefs.mode === 'system' ? 'Appearance: System (' + resolvedMode() + ').' : 'Appearance: ' + (prefs.mode === 'dark' ? 'Dark' : 'Light') + '.');
    });
    $('#animTog').addEventListener('click', () => {
      prefs.anim = prefs.anim === false; savePrefs(); applyPrefs();
      const on = prefs.anim !== false, t = $('#animTog'); t.classList.toggle('on', on); t.setAttribute('aria-checked', on);
      toast(on ? 'Animations on.' : 'Animations off. The site stays still.');
    });
    $('#goalPick').addEventListener('click', e => {
      const b = e.target.closest('[data-goal]'); if (!b) return;
      if (b.dataset.goal === 'custom') { const row = $('#goalCustomRow'); if (row) row.style.display = 'flex'; $$('#goalPick button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); const inp = $('#goalCustom'); if (inp) inp.focus(); return; }
      state.goal = Number(b.dataset.goal) || 10; save(); toast('Daily goal: ' + dailyGoal() + ' cards.'); render();
    });
    $('#goalCustomSave').addEventListener('click', () => { const inp = $('#goalCustom'); const n = Math.max(5, Math.min(200, Math.round(Number(inp && inp.value) || 10))); state.goal = n; save(); toast('Daily goal: ' + n + ' cards.'); render(); });
    $('#planSave').addEventListener('click', () => {
      const dv = ($('#planDate').value || '').trim(), mv = Math.max(5, Math.min(180, Math.round(Number($('#planMin').value) || 20)));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dv)) { toast('Choose a conference date first.'); return; }
      state.plan = { date: dv, minutes: mv }; save(); const np = planInfo();
      toast(np.daysLeft > 0 ? 'Study plan saved: ' + np.daysLeft + ' days to go.' : np.daysLeft === 0 ? 'Study plan saved: conference day is today.' : 'Study plan saved. That date has already passed.');
      render();
    });
    const plc = $('#planClear'); if (plc) plc.addEventListener('click', () => { state.plan = { date: '', minutes: (state.plan && state.plan.minutes) || 20 }; save(); toast('Conference date cleared.'); render(); });
    $('#btnBackup').addEventListener('click', doBackup);
    $('#btnRestore').addEventListener('click', () => { const f = $('#restoreFile'); if (f) f.click(); });
    $('#restoreFile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) restoreFromFile(f); });
  }

  /* ----- backup and restore ----- */
  function backupObj() { return { app: 'Blueprint', kind: 'blueprint-backup', version: 1, exportedAt: new Date().toISOString(), state: state, prefs: prefs }; }
  function doBackup() {
    try {
      const blob = new Blob([JSON.stringify(backupObj())], { type: 'application/json' });
      const url = URL.createObjectURL(blob), a = document.createElement('a'), d = new Date(), pad = n => String(n).padStart(2, '0');
      a.href = url; a.download = 'blueprint-backup-' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '.json';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast('Backup downloaded.');
    } catch (err) { toast('Could not download the backup.'); }
  }
  function parseBackup(txt) {
    try {
      const obj = JSON.parse(txt);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
      const s = obj.state || obj;
      if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
      if (!s.cards && !s.exams && !s.drills && !s.notes && !s.daily && !s.streak && !s.pins && !s.pinned) return null;
      if (s.cards && typeof s.cards !== 'object') return null;
      if (s.exams && !Array.isArray(s.exams)) return null;
      return obj;
    } catch (e) { return null; }
  }
  function applyBackup(obj) {
    const s = obj.state || obj;
    const base = { v: 1, cards: {}, exams: [], drills: [], streak: { count: 0, last: null }, notes: {}, checks: {}, daily: { date: null, cards: 0, exams: 0, roleplays: 0 }, totalDays: 0, pins: [], rpJudge: [], judgeSeen: [], goal: 10, plan: { date: '', minutes: 20 }, planCheck: {} };
    const ns = Object.assign({}, base, s, { streak: Object.assign({}, base.streak, s.streak || {}), daily: Object.assign({}, base.daily, s.daily || {}) });
    if (!ns.cards || typeof ns.cards !== 'object') ns.cards = {};
    if (!Array.isArray(ns.exams)) ns.exams = [];
    if (!Array.isArray(ns.drills)) ns.drills = [];
    { const dd = ns.exams.filter(x => x && x.drill); if (dd.length) { ns.drills = ns.drills.concat(dd.map(x => { const c = Object.assign({}, x); delete c.drill; return c; })); ns.exams = ns.exams.filter(x => !(x && x.drill)); } }
    if (!ns.notes || typeof ns.notes !== 'object') ns.notes = {};
    if (!ns.checks || typeof ns.checks !== 'object') ns.checks = {};
    if (!Array.isArray(ns.pins)) ns.pins = s.pinned ? [s.pinned] : [];
    ns.pins = ns.pins.filter(c => eventByCode[c]).slice(0, 2);
    ns.goal = Math.max(5, Math.min(200, Math.round(Number(ns.goal) || 10)));
    if (!ns.plan || typeof ns.plan !== 'object') ns.plan = { date: '', minutes: 20 };
    ns.plan.date = typeof ns.plan.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ns.plan.date) ? ns.plan.date : '';
    ns.plan.minutes = Math.max(5, Math.min(180, Math.round(Number(ns.plan.minutes) || 20)));
    if (!ns.planCheck || typeof ns.planCheck !== 'object') ns.planCheck = {};
    if (!Array.isArray(ns.rpJudge)) ns.rpJudge = [];
    if (!Array.isArray(ns.judgeSeen)) ns.judgeSeen = [];
    delete ns.pinned;
    ns.totalDays = Number(ns.totalDays) || 0; ns.streak.count = Number(ns.streak.count) || 0;
    state = ns; save();
    if (obj.prefs && typeof obj.prefs === 'object') {
      prefs = { theme: THEMES.some(t => t[0] === obj.prefs.theme) ? obj.prefs.theme : 'blue', mode: ['light', 'dark', 'system'].includes(obj.prefs.mode) ? obj.prefs.mode : 'light', anim: obj.prefs.anim !== false };
      savePrefs(); applyPrefs();
    }
    return true;
  }
  function restoreFromFile(file) {
    const fail = () => toast('That file is not a Blueprint backup.');
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) { fail(); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const obj = parseBackup(String(reader.result || ''));
      if (!obj) { fail(); return; }
      openConfirm('Restore this backup? It replaces your progress, pinned events, notes and settings on this device.', () => {
        if (applyBackup(obj)) { overlay.innerHTML = ''; toast('Backup restored.'); render(); }
        else { overlay.innerHTML = ''; fail(); }
      }, 'Yes, restore');
    };
    reader.onerror = fail;
    reader.readAsText(file);
  }

  /* ----- study hub ----- */
  function viewStudy() {
    paintNav('study');
    const totalCards = CL.reduce((n, c) => n + (CARDS[c.key] || []).length, 0);
    const totalQs = CL.reduce((n, c) => n + examBank(c.key).length, 0);
    const due = totalDue();
    const tools = [
      { ic: 'cards', title: 'Flashcards', count: totalCards.toLocaleString('en-US') + ' cards', desc: 'Decks by cluster and topic with spaced review. Known cards come back when they are due.', href: '#/cards', btn: 'Open flashcards', extra: due ? '<a class="btn sm ghost" href="#/review">Review ' + due + ' due</a>' : '' },
      { ic: 'exams', title: 'Mock exams', count: totalQs + ' practice questions', desc: 'Timed mocks weighted by the exam blueprint, with a question map, flags and topic scores.', href: '#/exams', btn: 'Start a mock exam', extra: '' },
      { ic: 'rp', title: 'Roleplay and prep notes', count: RP.length + ' roleplays · ' + PROJECTS.length + ' prep notes',       desc: 'Practice under the prep and presentation timers, with judge questions, example answers and saved notes.', href: '#/roleplay', btn: 'Open roleplay prep', extra: '' },
      { ic: 'tips', title: 'Tips and tricks', count: TIPS.length + ' tips', desc: 'How judges score, how to open and close, dress, time management and study plans.', href: '#/tips', btn: 'Read the tips', extra: '' }
    ];
    app.innerHTML = resumeBar() + '<div class="eyebrow">Study</div><h1>Everything you need to practice</h1>' +
      '<p class="small muted">Pick a tool below, or search across events, flashcards, exam topics and tips from one box.</p>' +
      '<form class="searchbar" id="hubSearch" role="search"><input type="search" id="hubQ" placeholder="Search cards, exam topics, events and tips" aria-label="Search Blueprint"><button class="btn sm" type="submit">Search</button></form>' +
      (due ? '<div class="panel resume-panel"><div><b>' + due + ' card' + (due === 1 ? '' : 's') + ' due for review</b><div class="small muted">Smart review mixes due cards with new ones.</div></div><a class="btn sm" href="#/review">Start smart review</a></div>' : '') +
      '<div class="hub-grid">' + tools.map(t => '<section class="panel hub-card"><div class="row between"><span class="tool-ic big">' + ICONS[t.ic] + '</span><span class="chip gold">' + esc(t.count) + '</span></div><h2>' + esc(t.title) + '</h2><p class="small muted">' + esc(t.desc) + '</p><div class="row hub-go"><a class="btn" href="' + t.href + '">' + esc(t.btn) + '</a>' + t.extra + '</div></section>').join('') + '</div>' + guideNote();
    $('#hubSearch').addEventListener('submit', e => { e.preventDefault(); const v = $('#hubQ').value.trim(); go('#/search' + (v ? '?q=' + encodeURIComponent(v) : '')); });
  }

  /* ----- global search ----- */
  function searchResults(q) {
    const raw = (q || '').trim();
    if (raw.length < 2) return '<div class="panel"><p class="small muted" style="margin:0">Type at least two letters. Try “promotion”, “PFC”, “ethics”, “dress” or “EBG”.</p></div>';
    const s = raw.toLowerCase(), hit = (...a) => a.join(' ').toLowerCase().includes(s);
    const ev = EVENTS.filter(e => hit(e.name, e.code, e.blurb, e.kind, e.category, cName(e.cluster), e.exam ? cName(e.exam) : ''));
    const cd = []; CL.forEach(c => { (CARDS[c.key] || []).forEach((x, i) => { if (cd.length < 16 && (x[0].toLowerCase().includes(s) || x[1].toLowerCase().includes(s))) cd.push({ k: c.key, i: i, x: x }); }); });
    const tp = [];
    CL.forEach(c => {
      const counts = cardTopicCounts(c.key), names = new Set(Object.keys(BP[c.key] || {}).concat(Object.keys(counts))), bank = examBank(c.key);
      names.forEach(t => {
        if (!t.toLowerCase().includes(s)) return;
        tp.push({ k: c.key, t: t, w: (BP[c.key] || {})[t] || 0, cards: counts[t] || 0, qs: bank.filter(x => x.t === t).length });
      });
    });
    tp.sort((a, b) => b.w - a.w || b.cards - a.cards);
    const tips = TIPS.filter(t => hit(t.title, t.body, t.cat));
    const totalN = ev.length + cd.length + tp.length + tips.length;
    let h = '<div class="small muted" style="margin:4px 0 10px">' + totalN + ' result' + (totalN === 1 ? '' : 's') + ' for “' + esc(raw) + '”</div>';
    if (!totalN) return h + '<div class="panel"><h2>No matches</h2><p class="small muted">Check the spelling, or try a shorter word like “price”, “law”, “SEO” or “finance”.</p></div>';
    if (ev.length) h += '<section class="panel"><div class="row between"><h2 style="margin:0">Events</h2><span class="chip gray">' + ev.length + '</span></div><div class="slist">' + ev.slice(0, 12).map(e => '<a class="srow" href="#/event/' + esc(e.code) + '"><span class="code">' + esc(e.code) + '</span><span class="grow"><b>' + esc(e.name) + '</b><span class="tiny muted">' + esc(cName(e.cluster)) + ' · ' + esc(e.kind) + '</span></span></a>').join('') + '</div>' + (ev.length > 12 ? '<p class="tiny muted" style="margin:8px 0 0">Showing 12 of ' + ev.length + '. Type more letters to narrow the list.</p>' : '') + '</section>';
    if (tp.length) h += '<section class="panel"><div class="row between"><h2 style="margin:0">Exam topics</h2><span class="chip gray">' + tp.length + '</span></div><div class="slist">' + tp.slice(0, 12).map(t => '<a class="srow" href="#/exam/start/' + t.k + '"><span class="grow"><b>' + esc(t.t) + '</b><span class="tiny muted">' + esc(cShort(t.k)) + (t.w ? ' · ' + t.w + '% of the exam' : '') + ' · ' + t.cards + ' cards · ' + t.qs + ' practice questions</span></span><span class="chip">Exam</span></a>').join('') + '</div><p class="tiny muted" style="margin:8px 0 0">Tap a topic to start a mock exam for its cluster.</p></section>';
    if (cd.length) h += '<section class="panel"><div class="row between"><h2 style="margin:0">Flashcards</h2><span class="chip gray">' + cd.length + (cd.length >= 16 ? '+' : '') + '</span></div><div class="slist">' + cd.map(r => '<a class="srow" href="#/cards/' + r.k + '?topic=' + encodeURIComponent(r.x[2]) + '"><span class="grow"><b>' + esc(r.x[0]) + '</b><span class="tiny muted">' + esc(cShort(r.k)) + ' · ' + esc(r.x[2]) + '</span><span class="small muted ans">' + esc(r.x[1]) + '</span></span></a>').join('') + '</div></section>';
    if (tips.length) h += '<section class="panel"><div class="row between"><h2 style="margin:0">Tips</h2><span class="chip gray">' + tips.length + '</span></div><div class="slist">' + tips.slice(0, 10).map(t => '<a class="srow" href="#/tips?q=' + encodeURIComponent(raw) + '"><span class="grow"><b>' + esc(t.title) + '</b><span class="tiny muted">' + esc(t.cat) + '</span></span></a>').join('') + '</div></section>';
    return h;
  }
  function viewSearch(q) {
    paintNav('study');
    const sb = $('#searchBtn'); if (sb) { sb.classList.add('on'); sb.setAttribute('aria-current', 'page'); }
    app.innerHTML = '<div class="eyebrow">Search</div><h1>Find anything in Blueprint</h1>' +
      '<form class="searchbar" id="srchForm" role="search"><input type="search" id="srchQ" placeholder="Search events, flashcards, exam topics and tips" aria-label="Search Blueprint" value="' + esc(q || '') + '"><button class="btn sm" type="submit">Search</button></form>' +
      '<div id="sres"></div>';
    const input = $('#srchQ'), res = $('#sres');
    let timer = null;
    const run = () => {
      const v = input.value.trim();
      res.innerHTML = searchResults(v);
      try { history.replaceState(null, '', '#/search' + (v ? '?q=' + encodeURIComponent(v) : '')); } catch (e) {}
    };
    run();
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 160); });
    $('#srchForm').addEventListener('submit', e => { e.preventDefault(); clearTimeout(timer); run(); });
    if (!q) setTimeout(() => { const i = $('#srchQ'); if (i) i.focus(); }, 60);
  }

  /* ----- smart review session ----- */
  let reviewSess = null;
  function startReview() {
    const due = dueCardsAll(); shuffle(due);
    const neu = newCardsAll(); shuffle(neu);
    const takeDue = Math.min(due.length, 20);
    reviewSess = { q: due.slice(0, takeDue).concat(neu.slice(0, 20 - takeDue)), pos: 0, flipped: false, doneKnown: 0, doneLearn: 0 };
    return reviewSess;
  }
  function viewReview() {
    paintNav('study');
    if (!reviewSess) startReview();
    const r = reviewSess;
    if (r.pos >= r.q.length) {
      app.innerHTML = '<a class="small" href="#/study">← Study hub</a><section class="panel" style="margin-top:10px"><div class="eyebrow">Smart review</div><h1>Review session done</h1>' +
        (r.q.length ? '<p class="small muted">You reviewed ' + r.q.length + ' card' + (r.q.length === 1 ? '' : 's') + ': ' + r.doneKnown + ' known and ' + r.doneLearn + ' still learning. Known cards come back on a growing schedule: 1, 3, 7, 16, 35 and 75 days. Learning cards return in 10 minutes.</p>' : '<p class="small muted">No cards are due right now, and every card in your decks has been seen. Study a deck or come back later.</p>') +
        '<div class="row"><button class="btn" id="revAgain">Start another review</button><a class="btn ghost" href="#/cards">Browse flashcards</a><a class="btn ghost" href="#/study">Study hub</a></div></section>';
      $('#revAgain').addEventListener('click', () => { startReview(); viewReview(); });
      return;
    }
    const it = r.q[r.pos], c = (CARDS[it.k] || [])[it.i];
    if (!c) { r.pos++; viewReview(); return; }
    const rec = cardRec(it.k, it.i), now = Date.now();
    const dueLeft = r.q.slice(r.pos).filter(x => { const rr = cardRec(x.k, x.i); return rr && rr.due <= now; }).length;
    app.innerHTML = '<div class="row between"><a class="small" href="#/study">← Study hub</a><span class="chip gold">Smart review</span></div>' +
      '<p class="small muted" style="margin:8px 0">' + (dueLeft ? dueLeft + ' due card' + (dueLeft === 1 ? '' : 's') + ' in this session. New cards fill the rest.' : 'New cards in this session.') + '</p>' +
      '<div class="flash' + (r.flipped ? ' flipped' : '') + '" id="flash" role="button" tabindex="0" aria-label="Review card, tap to reveal the answer"><div class="topic"><span>' + esc(cShort(it.k)) + ' · ' + esc(c[2]) + '</span><span>' + (rec ? (rec.s === 1 ? 'Known' : 'Learning') : 'New') + '</span></div><div class="q">' + esc(c[0]) + '</div>' + (r.flipped ? '<div class="a">' + esc(c[1]) + '</div>' : '') + '<div class="hint">' + (r.flipped ? 'Rate yourself below' : 'Tap to show the answer') + '</div></div>' +
      '<div class="row" style="margin-top:12px;gap:8px"><button class="btn ghost" style="flex:1" data-rv="learn">Still learning</button><button class="btn" style="flex:1" data-rv="known">Known</button></div>' +
      '<div class="row between" style="margin-top:10px"><button class="btn sm ghost" id="rvSkip">Skip</button><span class="small muted">Card ' + (r.pos + 1) + ' of ' + r.q.length + '</span><a class="btn sm ghost" href="#/cards/' + it.k + '">Open deck</a></div>' +
      '<div class="bar gold" style="margin-top:12px"><span style="width:' + Math.round(r.pos / r.q.length * 100) + '%"></span></div>';
    const f = $('#flash');
    const flip = () => { r.flipped = !r.flipped; viewReview(); };
    f.addEventListener('click', flip); f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    $$('#app [data-rv]').forEach(b => b.addEventListener('click', () => {
      if (!r.flipped) { r.flipped = true; viewReview(); return; }
      const known = b.dataset.rv === 'known';
      const days = rateCard(it.k, it.i, known);
      logActivity('cards', 1);
      if (known) r.doneKnown++; else r.doneLearn++;
      r.pos++; r.flipped = false;
      if (known) toast(days === 1 ? 'Known. Next review tomorrow.' : 'Known. Next review in ' + days + ' days.');
      viewReview();
    }));
    $('#rvSkip').addEventListener('click', () => { r.pos++; r.flipped = false; viewReview(); });
  }

  /* ----- roleplay judge: DECA 2026-27 evaluation rows, practice judge and AI call ----- */
  let aiStatus = { checked: false, ai: false, model: '' };
  async function checkAi() {
    if (aiStatus.checked) return aiStatus;
    if (!navigator.onLine) return aiStatus;
    try {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 3000);
      const r = await fetch('./api/ai-status', { signal: ctl.signal, cache: 'no-store' });
      clearTimeout(to);
      if (r.ok) { const j = await r.json(); aiStatus = { checked: true, ai: !!j.ai, model: j.model || '' }; }
      else aiStatus = { checked: true, ai: false, model: '' };
    } catch (e) { aiStatus = { checked: true, ai: false, model: '' }; }
    return aiStatus;
  }
  function judgeRows(r) {
    const n = r.indicators.length || 5;
    const piPts = n === 5 ? 10 : n === 4 ? 12 : n === 3 ? 17 : Math.round(500 / n) / 10;
    return r.indicators.map(ind => ({ name: ind, section: 'Performance indicator', max: piPts })).concat([
      { name: 'Solution: Unique', section: 'Solution', max: 8 },
      { name: 'Solution: Practical', section: 'Solution', max: 8 },
      { name: 'Solution: Effective', section: 'Solution', max: 8 },
      { name: 'Critical Thinking', section: 'Career competencies', max: 6 },
      { name: 'Communication', section: 'Career competencies', max: 6 },
      { name: 'Decision Making', section: 'Career competencies', max: 6 },
      { name: 'Overall Impression', section: 'Overall impression', max: 8 }
    ]);
  }
  function judgeQuestions(r) {
    const qs = (r.questions || []).slice(0, 3);
    if (qs.length < 2) (r.indicators || []).forEach(ind => { if (qs.length < 3) qs.push('How would you measure whether this works: ' + ind + '?'); });
    return qs;
  }
  const J_STOP = new Set(('the a an and or of to in for on with by from as at is are be this that your you their they it its will can how what why which who whom do does did not no but if then than so such into over under about more most other some any each per use used using explain describe recommend show identify').split(' '));
  function jWords(s) { return ((s || '').toLowerCase().match(/[a-z0-9$%]+/g) || []); }
  function jClamp(n, lo, hi) { return Math.max(lo, Math.min(hi, Math.round(n))); }
  /* Rule-based practice judge. Runs on the device, no network, same rows and points as the AI path. */
  function ruleJudge(r, answers, notes) {
    const defs = judgeRows(r);
    const allText = (answers.join(' ') + ' ' + (notes || '')).toLowerCase();
    const allWords = jWords(answers.join(' ') + ' ' + (notes || ''));
    const ansWords = jWords(answers.join(' '));
    const totalQ = answers.length || 1;
    const answered = answers.filter(a => (a || '').trim().length >= 15).length;
    const ansRatio = answered / totalQ;
    const numbers = (allText.match(/\$?\d+(?:[.,]\d+)?\s*(?:%|percent|dollars)?/g) || []).length;
    const has = w => allText.indexOf(w) >= 0;
    const SOL = ['because', 'so', 'recommend', 'plan', 'instead', 'would', 'could', 'should', 'if', 'when', 'cut', 'increase', 'raise', 'lower', 'measure', 'track', 'data', 'budget', 'cost', 'risk', 'test', 'compare', 'choose', 'first', 'next', 'then', 'result', 'goal', 'unique', 'practical', 'effective'];
    const solCount = jWords(allText).filter(w => SOL.includes(w)).length;
    const rows = defs.map(d => {
      let pct;
      if (d.section === 'Performance indicator') {
        const kw = jWords(d.name).filter(w => w.length > 3 && !J_STOP.has(w)), hit = kw.filter(w => allText.indexOf(w) >= 0).length;
        const cov = kw.length ? hit / kw.length : 0;
        pct = jClamp(18 + 60 * Math.min(1, cov * 1.35) + 16 * ansRatio + (numbers ? 5 : 0), 5, 96);
      } else if (d.section === 'Solution') {
        let base = 30 + 28 * ansRatio + 22 * Math.min(1, solCount / 12) + (numbers ? 12 : 0);
        if (d.name.indexOf('Unique') > 0) base += (has('first') || has('instead') || has('unique') || has('new') || has('different')) ? 6 : -4;
        if (d.name.indexOf('Practical') > 0) base += numbers ? 5 : -3;
        if (d.name.indexOf('Effective') > 0) base += (has('measure') || has('result') || has('goal') || has('track')) ? 6 : -2;
        pct = jClamp(base, 5, 96);
      } else if (d.name === 'Critical Thinking') {
        pct = jClamp(26 + 30 * Math.min(1, solCount / 10) + 20 * Math.min(1, numbers / 2) + 14 * ansRatio + (has('risk') || has('because') ? 8 : 0), 5, 96);
      } else if (d.name === 'Communication') {
        const avg = ansWords.length / totalQ;
        const structured = [['first', 2], ['second', 2], ['thank', 2], ['for example', 3], ['because', 2], ['recommend', 2]].reduce((n, t) => n + (allText.indexOf(t[0]) >= 0 ? t[1] : 0), 0);
        const sentence = /[.!?]/.test(answers.join(' ')) ? 4 : 0;
        pct = jClamp(24 + 26 * Math.min(1, avg / 28) + 20 * Math.min(1, structured / 8) + 14 * ansRatio + sentence + (avg > 140 ? -6 : 0), 5, 96);
      } else if (d.name === 'Decision Making') {
        pct = jClamp(24 + 28 * Math.min(1, solCount / 9) + 18 * Math.min(1, numbers / 2) + 16 * ansRatio + (has('if') ? 8 : 0), 5, 96);
      } else {
        pct = jClamp(30 + 28 * Math.min(1, allWords.length / 110) + 20 * ansRatio + 10 * Math.min(1, solCount / 8) + (numbers ? 6 : 0), 5, 97);
      }
      return { name: d.name, section: d.section, max: d.max, score: pct, points: Math.round(pct / 100 * d.max * 10) / 10, comment: '' };
    });
    const points = Math.round(rows.reduce((n, x) => n + x.points, 0) * 10) / 10;
    const sorted = rows.slice().sort((a, b) => (b.points / b.max) - (a.points / a.max));
    const strengths = [], fixes = [];
    sorted.slice(0, 2).forEach(x => strengths.push(x.section === 'Performance indicator' ? 'Covered the indicator well: ' + x.name + '.' : (x.name === 'Overall Impression' ? 'Balanced, complete answers with a clear close.' : 'Showed ' + x.name.toLowerCase() + ' in your answers.')));
    if (numbers) strengths.push('Used numbers and specific figures (' + numbers + ' found).');
    else if (ansRatio >= 1) strengths.push('Answered every follow-up question.');
    else strengths.push('Made a start on the follow-up questions.');
    if (answers.join(' ').length > 250) strengths.push('Gave full answers instead of one-line replies.');
    while (strengths.length < 3) strengths.push('Finished the roleplay and faced the judge. That habit raises scores.');
    sorted.slice(-2).reverse().forEach(x => {
      if (x.section === 'Performance indicator') fixes.push('Add a clear answer for: ' + x.name + '. Say the tactic, then how you would check that it worked.');
      else if (x.name === 'Solution: Unique') fixes.push('Make your idea stand out. Name one tactic a competitor would not think of, and say why it fits this judge.');
      else if (x.name === 'Solution: Practical') fixes.push('Make the plan practical. Add a cost, a timeline or a number the judge can believe.');
      else if (x.name === 'Solution: Effective') fixes.push('Show how you would measure success. Name one number you would track, like sign-ups, sales or attendance.');
      else if (x.name === 'Communication') fixes.push('Structure each answer: signpost it (first, next), give the point, then a short example. Keep each answer about 30 to 60 seconds.');
      else if (x.name === 'Decision Making') fixes.push('Name the trade-off and the risk. Say what you would do if the budget or the deadline changed.');
      else if (x.name === 'Critical Thinking') fixes.push('Explain your reasoning with cause and effect: "because", "so the result would be", and one figure.');
      else fixes.push('Close with a short summary and a clear next step for the judge.');
    });
    if (!numbers) fixes.push('Bring in numbers: budget, price, percent or time. Judges reward specific plans.');
    if (ansRatio < 1) fixes.push('Answer all ' + totalQ + ' follow-up questions. A blank answer scores zero on that part of the form.');
    if (allWords.length < 70) fixes.push('Write or say more. Aim for two or three full sentences per question.');
    while (fixes.length < 3) fixes.push('Rehearse the close once more: restate your top two ideas and thank the judge.');
    return { rows, points, score: Math.round(points), strengths: strengths.slice(0, 3), fixes: fixes.slice(0, 3) };
  }
  /* The one swap point: if the server reports an AI key, use it. Otherwise (or on any failure) use the practice judge. */
  async function runJudge(r, qa, notes) {
    const local = note => ({ mode: 'practice', label: 'Practice judge · rule-based', note: note || 'This score comes from simple rules on this device. It is a study estimate, not a real DECA score.', ...ruleJudge(r, qa.map(x => x.a), notes) });
    if (!navigator.onLine) return local('You are offline. The practice judge scored this on your device. It is a study estimate, not a real DECA score.');
    const st = await checkAi();
    if (!st.ai) return local();
    try {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 30000);
      const res = await fetch('./api/judge', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ roleplay: { title: r.title, type: r.type, persona: r.persona, scenario: r.scenario, indicators: r.indicators }, qa: qa, notes: notes || '' }) });
      clearTimeout(to);
      const j = await res.json().catch(() => null);
      if (res.ok && j && j.ai && j.result && Array.isArray(j.result.rows) && j.result.rows.length) {
        const rows = j.result.rows.map(x => ({ name: x.name, section: x.section || '', max: x.max || 0, score: Math.max(0, Math.min(100, Number(x.score) || 0)), points: typeof x.points === 'number' ? x.points : Math.round((Number(x.score) || 0) / 100 * (x.max || 0) * 10) / 10, comment: x.comment || '' }));
        const points = Math.round(rows.reduce((n, x) => n + x.points, 0) * 10) / 10;
        return { mode: 'ai', label: 'AI judge' + (j.model ? ' · ' + j.model : ''), note: 'Scored by the AI judge on the DECA 2026-27 role-play form. It is practice feedback, not an official score.', rows, points, score: Math.round(points), strengths: (j.result.strengths || []).slice(0, 3), fixes: (j.result.fixes || []).slice(0, 3) };
      }
      return local((j && j.error ? j.error + ' ' : 'The AI judge is not available right now. ') + 'The practice judge scored this on your device. It is a study estimate, not a real DECA score.');
    } catch (e) {
      return local('The AI judge could not be reached. The practice judge scored this on your device. It is a study estimate, not a real DECA score.');
    }
  }
  function speechCtor() { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }
  let speechRec = null, judgeSess = null;
  /* ----- daily card goal and study plan ----- */
  function dailyGoal() { const g = Math.round(Number(state.goal) || 10); return Math.max(5, Math.min(200, g)); }
  function planInfo() {
    const p = state.plan || {}, minutes = Math.max(5, Math.min(180, Math.round(Number(p.minutes) || 20)));
    const date = /^\d{4}-\d{2}-\d{2}$/.test(p.date || '') ? p.date : '';
    if (!date) return { set: false, date: '', minutes, daysLeft: null, label: '', short: '' };
    const d = new Date(date + 'T00:00:00');
    if (isNaN(d.getTime())) return { set: false, date: '', minutes, daysLeft: null, label: '', short: '' };
    const now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return { set: true, date: date, minutes: minutes, daysLeft: Math.round((d - t0) / 864e5), label: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), short: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) };
  }
  function planMix(foc) {
    const m = planInfo().minutes, cards = Math.max(5, Math.round(m * 0.6));
    const tasks = [
      { key: 'cards', title: 'Review ' + cards + ' flashcards', sub: cards + ' cards · due cards first', href: '#/review', btn: 'Smart review' },
      m >= 15 ? { key: 'exam', title: 'Take one 10-question quick exam', sub: 'About 10 minutes · ' + cName(foc), href: '#/exam/start/' + foc + '?n=10', btn: 'Quick exam' } : { key: 'exam', title: 'Warm up with five exam questions', sub: 'A quick check · ' + cName(foc), href: '#/exam/start/' + foc + '?n=10', btn: 'Quick exam' },
      { key: 'rp', title: m >= 25 ? 'Practice one roleplay scenario' : 'Read one roleplay scenario and outline it', sub: 'Timers, judge questions and notes', href: '#/roleplay', btn: 'Open roleplay' }
    ];
    if (m >= 45) tasks.push({ key: 'tips', title: 'Read one tip and tidy your notes', sub: 'One idea to use next round', href: '#/tips', btn: 'Read tips' });
    if (m >= 75) tasks.push({ key: 'mock', title: 'Finish one full 25-question mock exam', sub: 'Closest to the real exam', href: '#/exam/start/' + foc, btn: 'Full mock' });
    return { cards: cards, tasks: tasks };
  }
  function planDoneMap() { state.planCheck = state.planCheck || {}; return state.planCheck[dayKey()] || {}; }
  function planTaskDone(key, cardsTarget) { const d = planDoneMap(); return !!d[key] || (key === 'cards' && state.daily.cards >= cardsTarget); }
  function viewPlan() {
    paintNav('study');
    ensureDaily();
    const info = planInfo();
    if (!info.set) {
      app.innerHTML = '<a class="small" href="#/study">← Study hub</a><div class="eyebrow" style="margin-top:10px">Study plan</div><h1>Plan your prep by conference date</h1>' +
        '<p class="small muted">Set your district or state conference date and how many minutes you can study each day. Blueprint builds a daily mix and a checklist for today. It works offline.</p>' +
        '<section class="panel"><h2>No conference date yet</h2><p class="small muted">Add your conference date and daily minutes in Settings. Your plan starts on the day you set it and counts down every day.</p><div class="row"><a class="btn" href="#/settings">Set my conference date</a><a class="btn ghost" href="#/study">Back to Study hub</a></div></section>' + guideNote();
      return;
    }
    const foc = focusCluster(), mix = planMix(foc), done = planDoneMap();
    const doneCount = mix.tasks.filter(t => planTaskDone(t.key, mix.cards)).length, total = mix.tasks.length;
    const daysTxt = info.daysLeft > 0 ? info.daysLeft + ' day' + (info.daysLeft === 1 ? '' : 's') + ' until your conference' : info.daysLeft === 0 ? 'It is conference day' : 'Your conference date has passed';
    const subTxt = info.daysLeft > 0 ? 'Conference: ' + info.label + ' · ' + info.minutes + ' minutes a day · ' + (info.daysLeft * info.minutes < 60 ? (info.daysLeft * info.minutes) + ' minutes' : 'about ' + Math.round(info.daysLeft * info.minutes / 60) + ' hours') + ' of prep left.' : (info.daysLeft === 0 ? 'Good luck today. Do a light review and trust your prep.' : 'Update the date in Settings to start a new countdown.');
    app.innerHTML = '<a class="small" href="#/study">← Study hub</a>' +
      '<section class="panel hero" style="margin-top:10px"><div class="eyebrow">Study plan</div><h1>' + daysTxt + '</h1><p style="margin:0;opacity:.92">' + esc(subTxt) + '</p><div class="row" style="margin-top:14px"><a class="btn gold" href="#/settings">Edit date and minutes</a><a class="btn ghost" href="#/exams">Start a full mock exam</a></div></section>' +
      '<section class="panel"><div class="row between"><h2 style="margin:0">Your daily mix</h2><span class="chip gold">' + info.minutes + ' minutes a day</span></div><p class="small muted">Built for your time and your focus cluster (' + esc(cName(foc)) + '). Do them in any order.</p>' +
      '<div class="slist">' + mix.tasks.map(t => '<div class="srow"><span class="grow"><b>' + esc(t.title) + '</b><span class="tiny muted">' + esc(t.sub) + '</span></span><a class="btn sm" href="' + t.href + '">' + esc(t.btn) + '</a></div>').join('') + '</div>' +
      '<p class="tiny muted" style="margin:10px 0 0">Short on time? Even 10 focused minutes keeps your streak alive.</p></section>' +
      '<section class="panel"><div class="row between"><div><div class="eyebrow">Today · ' + new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + '</div><h2 style="margin:2px 0">What to do today</h2></div><span class="chip ' + (doneCount >= total ? 'green' : 'gold') + '">' + doneCount + ' of ' + total + ' done</span></div>' +
      '<div class="bar gold" style="margin:6px 0 10px"><span style="width:' + Math.round(doneCount / total * 100) + '%"></span></div>' +
      '<ul class="checklist">' + mix.tasks.map(t => { const on = planTaskDone(t.key, mix.cards); return '<li><input type="checkbox" data-plan="' + t.key + '" ' + (on ? 'checked' : '') + ' aria-label="' + esc(t.title) + '"><div style="flex:1"><b>' + esc(t.title) + '</b><div class="tiny muted">' + esc(t.sub) + '</div></div><a class="btn sm' + (on ? ' ghost' : '') + '" href="' + t.href + '">' + (on ? 'Again' : t.btn) + '</a></li>'; }).join('') + '</ul>' +
      '<p class="tiny muted" style="margin:8px 0 0">Your ticks are saved for today and work offline. The card task ticks itself when you reach your daily card goal.</p></section>' +
      '<div class="grid g2"><section class="panel"><h2>How to use the plan</h2><ul class="plain"><li>Study on 5 or 6 days a week, not all 7. Rest helps memory.</li><li>Do the cards first. Due review cards matter most.</li><li>Add one full 25-question mock exam on the weekend.</li><li>Practice roleplays out loud with the timers.</li></ul></section>' +
      '<section class="panel"><h2>Keep it going</h2><p class="small muted">Your plan uses your pinned events and focus cluster. Change the date or minutes in Settings any time, or practice a full conference run with a mock exam.</p><div class="row"><a class="btn sm" href="#/progress">View progress</a><a class="btn sm ghost" href="#/settings">Plan settings</a></div></section></div>' + guideNote();
    $$('#app [data-plan]').forEach(cb => cb.addEventListener('change', () => {
      const key = cb.dataset.plan;
      state.planCheck = state.planCheck || {};
      state.planCheck[dayKey()] = state.planCheck[dayKey()] || {};
      state.planCheck[dayKey()][key] = cb.checked;
      save(); viewPlan(); if (cb.checked) toast('Nice. One plan task done.');
    }));
  }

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
  const J_FILLER = /^(would|could|should|because|about|their|there|these|those|which|using|make|more|than|with|from|have|this|that|they|them|some|like|just|also|into|over|when|what|will|your|very|much|many|most|only|really|thing|things|stuff|want|need|going|gonna|know|think|okay|yeah|dont|cant|wont|doesnt|didnt|isnt|wasnt|werent|im|ive|youre|thats|its|hes|shes|theyre|weve|ill|id)$/;
  function jUniqueWords(s) { const out = []; jWords(s).forEach(w => { if (w.length > 2 && !J_STOP.has(w) && !J_FILLER.test(w) && !/^\d+$/.test(w) && out.indexOf(w) < 0) out.push(w); }); return out; }
  const JQ_POOL = (window.BP_JUDGE_POOL || []);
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
    const all = JQ_POOL.filter(x => x.c === r.cluster && (!x.rp || x.rp === r.id));
    const n = 3 + Math.floor(Math.random() * 3);
    const picked = [], used = new Set();
    const score = x => (seen.has(x.id) ? 0 : 100) - (seen.has(x.id) ? seenList.indexOf(x.id) / 700 : 0) + (x.rp === r.id ? 12 : 0) + Math.random() * 8;
    const pick = kind => {
      let cands = all.filter(x => x.k === kind && !used.has(x.id));
      if (!cands.length) cands = all.filter(x => !used.has(x.id));
      if (!cands.length) return null;
      const fresh = cands.filter(x => !seen.has(x.id));
      const pool = fresh.length ? fresh : cands;
      pool.sort((x, y) => score(y) - score(x));
      return pool[Math.floor(Math.random() * Math.min(4, pool.length))];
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
  function judgeAnalyze(r, q, a, modelText) {
    const text = String(a || '').trim(), words = jWords(text), wc = words.length;
    const model = modelText || '';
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
    const qWords = new Set(jUniqueWords(q || ''));
    const banned = /^(focus|move|fast|run|make|use|get|keep|give|take|help|tell|show|work|look|spend|track|named|good|idea|point|plan|thing|start|change|email|call|post|send|sign|free|week|month|today|really)$/;
    const good = hits.filter(w => w.length > 3 && !banned.test(w));
    const own = jUniqueWords(text).filter(w => w.length > 3 && !qWords.has(w) && !banned.test(w));
    const spot = own.concat(good).filter((w, i, arr) => arr.indexOf(w) === i).slice(0, 4);
    const kw = spot[0] || jUniqueWords(text)[0] || '';
    return { wc, text, hits, good, own, spot, ideas, gaps, relevant, kw: kw.replace(/\$/g, ''), hasNumber: wc > 0 && has(J_GAP.number), hasMeasure: wc > 0 && has(J_GAP.measure), sentences: (text.match(/[.!?]+/g) || []).length };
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
      kw ? 'You mentioned "' + kw + '". If you ran that, what number would you track to prove it worked?' : 'If you ran that, what number would you track to prove it worked?'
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
    else if (an.spot.length >= 2 && (an.hasNumber || an.hasMeasure)) s1 = 'Good, you named ' + an.spot.slice(0, 2).map(x => '"' + x + '"').join(' and ') + (an.hasNumber ? ' and gave me a number.' : '.');
    else if (an.spot.length >= 1) s1 = 'Good, you mentioned "' + an.spot[0] + '".';
    else if (an.hasNumber && an.hasMeasure) s1 = 'Good, you gave a concrete idea and a way to check it.';
    else s1 = 'All right, I hear your idea.';
    const gapLine = { short: 'You stopped at one line.', number: 'You never put a number on it.', measure: 'You never said how you would measure it.', audience: 'You did not say who this is for.', reason: 'You did not say why that would work.', plan: 'You did not say what the first step would be.', offtopic: 'Stay with the scenario I gave you.' };
    let s2 = '';
    if (gap && gap !== 'short' && gapLine[gap] && !addressed) s2 = gapLine[gap];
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
  function judgeCompareHtml(mine, ex) {
    const ideas = []; jWords(ex || '').forEach(w => { if (w.length > 3 && !J_STOP.has(w) && !J_FILLER.test(w) && !/^\d+$/.test(w) && ideas.indexOf(w) < 0) ideas.push(w); });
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
    const exNo = sess.reveal ? Math.max(1, sess.qa.length) : sess.qa.length + 1;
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
    let askHtml = '';
    const doneHtml = '<div class="panel" style="margin-top:12px" id="jDone"><div class="tiny muted" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700">Practice judge</div><h2 style="margin:8px 0 6px;font-size:1.15rem">That is all my questions.</h2><p class="small muted" style="margin:0 0 10px">Look over the judge reply, the example answer and the comparison above. Then see your verdict.</p><button class="btn" id="jScore">See my score →</button></div>';
    if (sess.reveal) {
      askHtml = sess.done ? doneHtml : '<div class="panel" style="margin-top:12px" id="jNextStep"><div class="row between" style="align-items:center;gap:10px"><span class="small muted">The example stays hidden while you answer the next question.</span><button class="btn" id="jContinue">Next question →</button></div></div>';
    } else if (sess.done) {
      askHtml = doneHtml;
    } else {
      askHtml = '<div class="panel" style="margin-top:12px" id="jAsk">' +
        '<div class="row between" style="gap:8px"><div class="tiny muted" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700">Practice judge asks</div><span class="chip gray">' + esc(kindTitle(meta.kind)) + (meta.topic ? ' · ' + esc(meta.topic) : '') + '</span></div>' +
        '<h2 style="margin:8px 0 10px;font-size:1.2rem">“' + esc(sess.currentQ) + '”</h2>' +
        '<p class="tiny muted" style="margin-bottom:6px">Answer like you are talking to the judge. Two or three full sentences work well. The example answer unlocks after you send your answer.</p>' +
        '<textarea id="jAns" placeholder="Type your answer here…" style="min-height:120px"></textarea>' +
        '<div class="row" style="margin-top:8px">' + (sup ? '<button class="btn sm ghost" id="jMic" type="button">Speak answer</button>' : '') + '<span class="tiny muted" id="jMicNote">' + (sup ? 'Speech uses your browser or phone microphone.' : 'Typed answers only on this browser.') + '</span></div>' +
        '<div class="row between" style="margin-top:12px;align-items:center;gap:10px"><span class="tiny muted">Exchange ' + exNo + ' of 3 to 5</span><button class="btn" id="jNext">Send answer →</button></div></div>';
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
    const contBtn = $('#jContinue');
    if (contBtn) contBtn.addEventListener('click', () => { sess.reveal = null; viewJudge(r.id); setTimeout(() => { const ask = $('#jAsk'); if (ask) { try { ask.scrollIntoView({ block: 'start' }); } catch (e) {} } }, 40); });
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
    const qa = s.qa.map(x => ({ q: x.q, a: (x.a || '').trim(), ex: x.ex || '', kind: x.kind || '', topic: x.topic || '', qid: x.qid || '' }));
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
      '<section class="panel"><h2>Your conversation with the practice judge</h2><p class="tiny muted" style="margin-top:0">' + (convo.filter(x => x.who === 'student').length) + ' exchanges. Replies react to what you typed, using this scenario\'s judge questions, the question bank and example answers.</p>' +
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

  /* ----- number count-up ----- */
  function animateCounts(root) {
    if (!animOn() || !root) return;
    $$('.stat .num', root).forEach(el => {
      const m = el.textContent.match(/^(\d[\d,]*)(.*)$/); if (!m) return;
      const end = parseInt(m[1].replace(/,/g, ''), 10); if (!end || end > 1000000) return;
      const rest = m[2], t0 = performance.now(), dur = 520;
      el.textContent = '0' + rest;
      const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(end * e).toLocaleString('en-US') + rest; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /* ---------- router ---------- */
  function parseHash() {
    let h = (location.hash || '#/today').replace(/^#\/?/, '');
    const qi = h.indexOf('?');
    let query = new URLSearchParams();
    if (qi >= 0) { query = new URLSearchParams(h.slice(qi + 1)); h = h.slice(0, qi); }
    const parts = h.split('/').filter(Boolean);
    return { parts: parts, query: query };
  }
  let lastViewKey = '', lastRoot = '';
  function render() {
    const { parts, query } = parseHash();
    const root = parts[0] || 'today';
    const viewKey = location.hash;
    if (viewKey !== lastViewKey && app._studyClickBound) { app.removeEventListener('click', onStudyClick); app._studyClickBound = false; }
    lastViewKey = viewKey;
    if (root === 'judge' && lastRoot !== 'judge' && judgeSess && judgeSess.result) judgeSess = null;
    lastRoot = root;
    window.scrollTo(0, 0);
    switch (root) {
      case 'today': viewToday(); break;
      case 'events': viewEvents({ cluster: query.get('cluster') || '' }); break;
      case 'event': viewEvent(parts[1]); break;
      case 'sheet': viewPrepSheet(parts[1]); break;
      case 'cards':
        if (parts[1]) { if (!app._studyClickBound) { app.addEventListener('click', onStudyClick); app._studyClickBound = true; } viewCardsCluster(parts[1], query); }
        else viewCardsIndex(); break;
      case 'study': viewStudy(); break;
      case 'search': viewSearch(query.get('q') || ''); break;
      case 'review': viewReview(); break;
      case 'exams': viewExams(); break;
      case 'exam':
        if (parts[1] === 'start') startExam(parts[2], Number(query.get('n')) || 25);
        else if (parts[1] === 'run') viewExamRun();
        else if (parts[1] === 'result') viewExamResult();
        else go('#/exams');
        break;
      case 'roleplay':
        if (parts[1]) { piHandlerKey = 'rp:' + parts[1]; viewRoleplayOne(parts[1]); }
        else viewRoleplay({ cluster: query.get('cluster') || '' }); break;
      case 'project': viewProject(Number(parts[1])); break;
      case 'judge': viewJudge(parts[1]); break;
      case 'plan': viewPlan(); break;
      case 'tips': viewTips(query); break;
      case 'progress': viewProgress(); break;
      case 'settings': viewSettings(); break;
      case 'more': viewMore(); break;
      default: go('#/today');
    }
    app.classList.remove('enter'); void app.offsetWidth; if (animOn()) app.classList.add('enter');
    moveInd(); animateCounts(app);
    $$('#app svg').forEach(s => { if (!s.hasAttribute('role') && !s.hasAttribute('aria-label') && !s.hasAttribute('aria-hidden')) s.setAttribute('aria-hidden', 'true'); if (!s.hasAttribute('focusable')) s.setAttribute('focusable', 'false'); });
  }
  window.addEventListener('hashchange', render);
  document.addEventListener('keydown', handleShortcutKey);
  updateNet();
  if (!location.hash) location.replace('#/today');
  render();
  // Debug hook for verification
  window.__BP__ = { state: () => state, counts: () => ({ cards: CL.reduce((n, c) => n + (CARDS[c.key] || []).length, 0), events: EVENTS.length, exams: CL.reduce((n, c) => n + examBank(c.key).length, 0), roleplays: RP.length, projects: PROJECTS.length, tips: TIPS.length }) };
})();
