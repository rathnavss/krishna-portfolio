/* DebateDesk — offline-first debate evidence editor.
   Plain JavaScript. No build step, no network calls. */
(function () {
  "use strict";

  /* =========================================================
     UTILITIES
     ========================================================= */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const uid = () => "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function debounce(fn, ms) {
    let t = null;
    const wrapped = (...args) => {
      clearTimeout(t);
      t = setTimeout(() => { t = null; fn(...args); }, ms);
    };
    wrapped.cancel = () => { clearTimeout(t); t = null; };
    wrapped.flush = (...args) => { if (t) { clearTimeout(t); t = null; fn(...args); } };
    return wrapped;
  }

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function toast(msg, isError, ms) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("is-error", !!isError);
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), ms || 2600);
  }

  /* ---------- Confirm ---------- */
  function askConfirm(title, text, okLabel) {
    return new Promise((resolve) => {
      const dlg = $("#confirm-dialog");
      $("#confirm-title").textContent = title || "Are you sure?";
      $("#confirm-text").textContent = text || "";
      $("#confirm-ok").textContent = okLabel || "Delete";
      const cleanup = () => {
        dlg.removeEventListener("close", onClose);
        dlg.removeEventListener("click", onBackdrop);
      };
      const onClose = () => { cleanup(); resolve(dlg.returnValue === "ok"); };
      const onBackdrop = (e) => { if (e.target === dlg) dlg.close("cancel"); };
      dlg.addEventListener("close", onClose);
      dlg.addEventListener("click", onBackdrop);
      dlg.returnValue = "cancel";
      if (dlg.open) dlg.close("cancel");
      dlg.showModal();
      setTimeout(() => $("#confirm-cancel").focus(), 0);
    });
  }

  /* ---------- Download ---------- */
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function safeFilename(name, ext) {
    const base = String(name || "Untitled document").replace(/[\\/:*?"<>|]+/g, "").trim().slice(0, 80) || "Untitled document";
    return base + ext;
  }

  /* ---------- Inline sanitizer ---------- */
  const ALLOWED_TAGS = { U: "u", EM: "em", MARK: "mark", STRONG: "strong", B: "strong", I: "em", BR: "br" };

  function sanitizeInline(html) {
    const tpl = document.createElement("template");
    tpl.innerHTML = html || "";
    const out = document.createElement("div");

    function clean(src, dest) {
      for (let i = 0; i < src.childNodes.length; i++) {
        const n = src.childNodes[i];
        if (n.nodeType === 3) {
          dest.appendChild(document.createTextNode(n.nodeValue));
        } else if (n.nodeType === 1) {
          const tag = n.tagName.toUpperCase();
          if (tag === "SPAN" && n.classList.contains("cite-mark")) {
            const span = document.createElement("span");
            span.className = "cite-mark";
            clean(n, span);
            dest.appendChild(span);
          } else if (ALLOWED_TAGS[tag]) {
            if (tag === "BR") { dest.appendChild(document.createElement("br")); continue; }
            const el = document.createElement(ALLOWED_TAGS[tag]);
            clean(n, el);
            dest.appendChild(el);
          } else if (tag === "DIV" || tag === "P") {
            if (dest.childNodes.length) dest.appendChild(document.createElement("br"));
            clean(n, dest);
          } else {
            clean(n, dest);
          }
        }
      }
    }
    clean(tpl.content, out);
    stripEmptyWrappers(out);
    return out.innerHTML;
  }

  function stripEmptyWrappers(root) {
    $$("u, em, strong, mark, span.cite-mark", root).forEach((el) => {
      if (!el.textContent && !el.querySelector("br")) el.remove();
    });
  }

  /* =========================================================
     BLOCK TYPES
     ========================================================= */
  const TYPE_META = {
    plain: { label: "Plain text", short: "¶", placeholder: "Start typing, or press F7 to make a Tag…" },
    pocket: { label: "Pocket", short: "P", placeholder: "Start with your big claim…", outline: 1 },
    hat: { label: "Hat", short: "H", placeholder: "Name this part of your case…", outline: 2 },
    block: { label: "Block", short: "B", placeholder: "Name the argument in this block…", outline: 3 },
    tag: { label: "Tag", short: "T", placeholder: "What does this card prove? Type your Tag…", outline: 4 },
    cite: { label: "Cite", short: "C", placeholder: "Who says it? Author, Year, Source, Title…", markTag: "span.cite-mark", wrap: "span", markClass: "cite-mark" },
    analytic: { label: "Analytic", short: "A", placeholder: "Explain why this matters in your own words…", outline: 4 },
    undertag: { label: "Undertag", short: "U", placeholder: "Place the evidence in the round…" },
    body: { label: "Evidence", short: "E", placeholder: "Paste the evidence here… Select what you will read, then press F9." },
  };
  const BLOCK_TYPES = Object.keys(TYPE_META);
  const OUTLINE_LEVELS = { pocket: 1, hat: 2, block: 3, tag: 4, analytic: 4 };
  const SECTION_LEVELS = { pocket: 1, hat: 2, block: 3 };
  const SECTION_MARKS = { voter: "Voter", underview: "Underview" };
  function sectionLevel(el) { return el ? (SECTION_LEVELS[el.dataset.type] || 0) : 0; }
  function validMark(type, mark) { return SECTION_LEVELS[type] && SECTION_MARKS[mark] ? mark : ""; }
  function applyBlockMark(el, mark) {
    const m = validMark(el.dataset.type, mark);
    if (m) el.dataset.mark = m; else el.removeAttribute("data-mark");
  }
  function blockToStored(b) {
    const type = b && TYPE_META[b.type] ? b.type : "plain";
    const out = { type, html: sanitizeInline((b && b.html) || "") };
    const mark = validMark(type, b && b.mark);
    if (mark) out.mark = mark;
    return out;
  }
  const MARK_META = {
    cite: { label: "Cite", tag: "SPAN", cls: "cite-mark" },
    u: { label: "Underline", tag: "U", cls: "" },
    em: { label: "Emphasis", tag: "EM", cls: "" },
    mark: { label: "Highlight", tag: "MARK", cls: "" },
  };

  /* =========================================================
     STORAGE
     ========================================================= */
  const KEYS = {
    docs: "debateDesk.docs.v1",
    settings: "debateDesk.settings.v1",
    quick: "debateDesk.quickCards.v1",
    library: "debateDesk.cardLibrary.v1",
    ai: "debateDesk.aiCoach.v1",
    versions: "debateDesk.versions.v1",
    quiz: "debateDesk.quiz.v1",
    speech: "debateDesk.speechRuns.v1",
    readPos: "debateDesk.readPositions.v1",
  };
  const MAX_TIMER_RECORDINGS = 5;
  const TIMER_STORAGE_LOW_RATIO = 0.8;
  const TIMER_STORAGE_LOW_BYTES = 50 * 1024 * 1024;
  const MAX_VERSIONS_PER_DOC = 20;
  const AUTO_VERSION_INTERVAL = 2 * 60 * 1000;
  const VERSION_KINDS = ["auto", "manual", "pre-restore", "pre-move", "conflict"];

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const val = JSON.parse(raw);
      return val == null ? fallback : val;
    } catch (e) { return fallback; }
  }
  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { toast("This browser could not save. Storage may be full.", true); return false; }
  }

  let docs = readJson(KEYS.docs, []);
  if (!Array.isArray(docs)) docs = [];
  docs.forEach((d) => { if (d && typeof d === "object") d.rev = Number(d.rev) || 0; });
  let docVersions = loadVersions();
  const TAB_ID = "tab-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  let docBase = null;
  let docConflict = null;

  const PRESET_VERSION = 2;
  const DEFAULT_CUSTOM_THEMES = [
    { id: "theme-sepia", name: "Sepia", colors: { bg: "#f4ecd8", surface: "#fffaf0", ink: "#3a2f24", accent: "#9a5b2b", highlight: "#7ee8ff" } },
    { id: "theme-forest", name: "Forest", colors: { bg: "#edf3ee", surface: "#ffffff", ink: "#1e2a22", accent: "#2f7d4f", highlight: "#5ef2d0" } },
    { id: "theme-midnight", name: "Midnight", colors: { bg: "#10131a", surface: "#1a1f2b", ink: "#eef2f8", accent: "#8aa4ff", highlight: "#00e5ff" } },
    { id: "theme-neon", name: "Neon Blue", colors: { bg: "#070b12", surface: "#0d1420", ink: "#e8f7ff", accent: "#00e5ff", highlight: "#00e5ff" } },
  ];
  // Old yellow preset highlights are replaced once with brighter colors.
  const OLD_PRESET_HIGHLIGHTS = { "theme-sepia": ["#ffe08a", "#7ee8ff"], "theme-forest": ["#ffe58a", "#5ef2d0"], "theme-midnight": ["#6b5a1e", "#00e5ff"] };
  const EDITOR_PAGE_WIDTHS = { narrow: "680px", standard: "860px", wide: "1060px", full: "none" };
  const EDITOR_FONTS = {
    default: "Calibri, Carlito, \"Segoe UI\", -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
    serif: "Georgia, \"Iowan Old Style\", \"Times New Roman\", Times, serif",
    sans: "\"Helvetica Neue\", Arial, \"Segoe UI\", Roboto, sans-serif",
    mono: "ui-monospace, \"SF Mono\", Menlo, Consolas, \"Liberation Mono\", monospace",
  };

  let settings = Object.assign(
    { theme: "system", condense: false, depth: 4, authorStyle: "underline", customTheme: "", customThemes: null, presetVersion: 0, docScale: 100, pageWidth: "standard", density: "comfortable", pageRadius: 8, docFont: "default", docSort: "recent", readScale: 100, readFocus: true, readHideMarks: false, timerSpeak: 60, timerPrep: 60, timerCustomMin: 5, timerCountUp: false, sectionBudget: 0, librarySort: "recent", installedWelcomeSeen: false },
    readJson(KEYS.settings, {})
  );
  if (!Array.isArray(settings.customThemes)) {
    settings.customThemes = DEFAULT_CUSTOM_THEMES.map((t) => ({ id: t.id, name: t.name, colors: Object.assign({}, t.colors) }));
    settings.presetVersion = PRESET_VERSION;
  } else {
    let changed = false;
    const migrated = (settings.customThemes || []).map((t) => {
      if (!t || !t.colors) return t;
      const old = OLD_PRESET_HIGHLIGHTS[t.id];
      if (old && String(t.colors.highlight || "").toLowerCase() === old[0]) {
        t.colors.highlight = old[1];
        changed = true;
      }
      return t;
    });
    settings.customThemes = migrated;
    if ((settings.presetVersion || 0) < PRESET_VERSION) {
      if (!settings.customThemes.some((t) => t && t.id === "theme-neon")) {
        const neon = DEFAULT_CUSTOM_THEMES.find((t) => t.id === "theme-neon");
        settings.customThemes.push({ id: neon.id, name: neon.name, colors: Object.assign({}, neon.colors) });
      }
      settings.presetVersion = PRESET_VERSION;
      changed = true;
    }
    if (changed) writeJson(KEYS.settings, settings);
  }
  if (!["underline", "bold", "italic", "none"].includes(settings.authorStyle)) settings.authorStyle = "underline";
  const docScaleValue = Number(settings.docScale);
  settings.docScale = Number.isFinite(docScaleValue) ? clamp(Math.round(docScaleValue / 5) * 5, 80, 150) : 100;
  if (!EDITOR_PAGE_WIDTHS[settings.pageWidth]) settings.pageWidth = "standard";
  if (!["comfortable", "compact"].includes(settings.density)) settings.density = "comfortable";
  const pageRadiusValue = Number(settings.pageRadius);
  settings.pageRadius = Number.isFinite(pageRadiusValue) ? clamp(Math.round(pageRadiusValue), 0, 20) : 8;
  if (!EDITOR_FONTS[settings.docFont]) settings.docFont = "default";
  if (!["recent", "name"].includes(settings.docSort)) settings.docSort = "recent";
  const readScaleValue = Number(settings.readScale);
  settings.readScale = [100, 118, 136].includes(readScaleValue) ? readScaleValue : 100;
  settings.readFocus = settings.readFocus !== false;
  settings.readHideMarks = !!settings.readHideMarks;
  const speakSetting = Number(settings.timerSpeak);
  settings.timerSpeak = Number.isFinite(speakSetting) ? clamp(Math.round(speakSetting), 5, 1800) : 60;
  const prepSetting = Number(settings.timerPrep);
  settings.timerPrep = Number.isFinite(prepSetting) && [0, 30, 60, 120, 180].includes(Math.round(prepSetting)) ? Math.round(prepSetting) : 60;
  const customMinSetting = Number(settings.timerCustomMin);
  settings.timerCustomMin = Number.isFinite(customMinSetting) ? clamp(customMinSetting, 0.5, 30) : 5;
  settings.timerCountUp = !!settings.timerCountUp;
  settings.installedWelcomeSeen = !!settings.installedWelcomeSeen;
  const budgetSetting = Number(settings.sectionBudget);
  settings.sectionBudget = Number.isFinite(budgetSetting) ? clamp(Math.round(budgetSetting), 0, 5000) : 0;
  if (!["recent", "name", "words", "starred"].includes(settings.librarySort)) settings.librarySort = "recent";
  let quickCards = readJson(KEYS.quick, null);
  let libraryCards = readJson(KEYS.library, []);
  if (!Array.isArray(libraryCards)) libraryCards = [];
  libraryCards = libraryCards.filter((c) => c && typeof c === "object" && Array.isArray(c.blocks)).map((c) => ({
    id: typeof c.id === "string" && c.id ? c.id : "card-" + uid(),
    name: String(c.name || "Untitled card").trim().slice(0, 80) || "Untitled card",
    tags: normalizeLibraryTags(c.tags),
    blocks: c.blocks.filter((b) => b && TYPE_META[b.type]).map((b) => ({ type: b.type, html: sanitizeInline(b.html || "") })).filter((b) => b.html.trim()),
    source: String(c.source || "").trim().slice(0, 120),
    note: String(c.note || "").trim().slice(0, 1000),
    starred: !!c.starred,
    createdAt: Number(c.createdAt) || Date.now(),
    updatedAt: Number(c.updatedAt) || Date.now(),
  })).filter((c) => c.blocks.length);

  const DEFAULT_QUICK = [
    {
      name: "Weighing — magnitude",
      tag: "Relatively, our impact is larger in scope and severity than theirs.",
      cite: "",
      body: "Prefer our side — the smallest change in their impact still results in a larger net benefit. Their impact is limited and reversible, while ours is durable and affects more people.",
    },
    {
      name: "Weighing — timeframe",
      tag: "Our impact happens first and theirs is weaker later.",
      cite: "",
      body: "Prefer our side on timeframe — an impact that happens sooner must be weighed before one that happens later. Action now prevents the harm from compounding.",
    },
    {
      name: "Turn — their evidence assumes",
      tag: "Their evidence does not link to the impact they claim.",
      cite: "",
      body: "The card only shows a correlation, not a causal link to the impact. Without that link their evidence does not compare to ours.",
    },
  ];

  function ensureQuick() {
    if (!Array.isArray(quickCards)) {
      quickCards = DEFAULT_QUICK.map((c) => Object.assign({ id: uid(), createdAt: Date.now(), updatedAt: Date.now() }, c));
      writeJson(KEYS.quick, quickCards);
    }
  }

  /* =========================================================
     STATE
     ========================================================= */
  let state = {
    view: "home",
    doc: null,
    activeId: null,
    readMode: false,
    focusMode: false,
    outlineOpen: false,
    folded: new Set(),
    editingQuickId: null,
  };
  const foldByDoc = {};

  const editor = $("#editor");
  const workspace = $("#workspace");
  const docPage = $("#doc-page");
  const editorScroll = $("#editor-scroll");
  let saveTimer = null;
  let hintDismissed = false;
  let history = { stack: [], index: -1 };
  let historyDebounce = null;

  function wordCount(blocks) {
    const t = document.createElement("template");
    t.innerHTML = (blocks || []).map((b) => (b && b.html) || "").join(" ");
    const text = t.content.textContent || "";
    const m = text.trim().match(/\S+/g);
    return m ? m.length : 0;
  }

  function normalizeBlocks(raw) {
    if (!Array.isArray(raw)) return [{ id: uid(), type: "plain", html: "" }];
    const out = [];
    raw.forEach((b) => {
      const type = TYPE_META[b && b.type] ? b.type : "plain";
      const block = { id: uid(), type, html: sanitizeInline((b && b.html) || "") };
      const mark = validMark(type, b && b.mark);
      if (mark) block.mark = mark;
      out.push(block);
    });
    if (!out.length) out.push({ id: uid(), type: "plain", html: "" });
    return out;
  }

  function defaultSectionBudget() {
    const n = Number(settings.sectionBudget);
    return Number.isFinite(n) ? clamp(Math.round(n), 0, 5000) : 0;
  }

  function docBudget(doc) {
    const d = doc || state.doc;
    if (d && d.sectionBudget !== undefined && d.sectionBudget !== null && d.sectionBudget !== "" && Number.isFinite(Number(d.sectionBudget))) {
      return clamp(Math.round(Number(d.sectionBudget)), 0, 5000);
    }
    return defaultSectionBudget();
  }

  function newDoc(title, blocks, budget) {
    const now = Date.now();
    const ownBudget = budget !== undefined && budget !== null && Number.isFinite(Number(budget))
      ? clamp(Math.round(Number(budget)), 0, 5000)
      : defaultSectionBudget();
    const d = {
      id: "d" + now.toString(36) + Math.random().toString(36).slice(2, 7),
      title: title || "Untitled document",
      blocks: normalizeBlocks(blocks || [{ type: "plain", html: "" }]),
      createdAt: now,
      updatedAt: now,
      rev: 0,
      depth: settings.depth || 4,
      sectionBudget: ownBudget,
    };
    docs.unshift(d);
    return d;
  }

  function docStamp(doc) {
    return String(Number(doc && doc.rev) || 0) + ":" + String(Number(doc && doc.updatedAt) || 0);
  }

  function readLatestDocs() {
    const latest = readJson(KEYS.docs, null);
    return Array.isArray(latest) ? latest : [];
  }

  function captureCurrentDoc() {
    if (state.view === "editor" && state.doc) {
      state.doc.blocks = captureBlocks();
      state.doc.title = ($("#doc-title").value || "").trim() || "Untitled document";
    }
  }

  function cleanVersionBlocks(blocks) {
    return (blocks || [])
      .filter((b) => b && TYPE_META[b.type])
      .map((b) => {
        const out = {
          id: typeof b.id === "string" && b.id ? b.id : uid(),
          type: b.type,
          html: sanitizeInline(b.html || ""),
        };
        const mark = validMark(b.type, b.mark);
        if (mark) out.mark = mark;
        return out;
      });
  }

  function loadVersions() {
    const raw = readJson(KEYS.versions, {});
    const out = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    Object.keys(raw).forEach((docId) => {
      if (!Array.isArray(raw[docId])) return;
      const clean = raw[docId].map((v) => {
        if (!v || !Array.isArray(v.blocks)) return null;
        const blocks = cleanVersionBlocks(v.blocks);
        if (!blocks.length) return null;
        return {
          id: typeof v.id === "string" && v.id ? v.id : "v-" + uid(),
          title: String(v.title || "Untitled document").slice(0, 180) || "Untitled document",
          blocks,
          savedAt: Number(v.savedAt) || Date.now(),
          kind: VERSION_KINDS.includes(v.kind) ? v.kind : "auto",
        };
      }).filter(Boolean).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0)).slice(0, MAX_VERSIONS_PER_DOC);
      if (clean.length) out[docId] = clean;
    });
    return out;
  }

  function persistDocVersions() {
    const store = {};
    Object.keys(docVersions || {}).forEach((docId) => {
      if (Array.isArray(docVersions[docId]) && docVersions[docId].length) store[docId] = docVersions[docId];
    });
    for (let attempt = 0; attempt < 80; attempt++) {
      try {
        localStorage.setItem(KEYS.versions, JSON.stringify(store));
        docVersions = store;
        return true;
      } catch (e) {
        let oldestDoc = null;
        let oldestIdx = -1;
        let oldestTime = Infinity;
        Object.keys(store).forEach((docId) => {
          store[docId].forEach((v, idx) => {
            if ((Number(v.savedAt) || 0) < oldestTime) {
              oldestTime = Number(v.savedAt) || 0;
              oldestDoc = docId;
              oldestIdx = idx;
            }
          });
        });
        if (oldestDoc == null) break;
        store[oldestDoc].splice(oldestIdx, 1);
        if (!store[oldestDoc].length) delete store[oldestDoc];
      }
    }
    toast("This browser could not save that version. Storage may be full.", true);
    return false;
  }

  function versionSignature(title, blocks) {
    return JSON.stringify([
      String(title || "Untitled document"),
      (blocks || []).map((b) => [b.type, b.html || ""]),
    ]);
  }

  function snapshotDocVersion(doc, kind) {
    if (!doc || !doc.id) return { saved: false, reason: "empty" };
    const blocks = cleanVersionBlocks(doc.blocks || []);
    if (!blocks.length || !wordCount(blocks)) return { saved: false, reason: "empty" };
    const title = String(doc.title || "Untitled document").slice(0, 180) || "Untitled document";
    const sig = versionSignature(title, blocks);
    docVersions = loadVersions();
    const arr = docVersions[doc.id] || [];
    const latest = arr[0];
    if (latest && versionSignature(latest.title, latest.blocks) === sig) {
      return { saved: false, reason: "same", existing: latest };
    }
    const version = {
      id: "v-" + uid(),
      title,
      blocks: blocks.map((b) => { const o = { id: b.id, type: b.type, html: b.html }; if (b.mark) o.mark = b.mark; return o; }),
      savedAt: Date.now(),
      kind: VERSION_KINDS.includes(kind) ? kind : "auto",
    };
    if (kind === "conflict" && latest && latest.kind === "conflict") arr[0] = version;
    else arr.unshift(version);
    if (arr.length > MAX_VERSIONS_PER_DOC) arr.length = MAX_VERSIONS_PER_DOC;
    docVersions[doc.id] = arr;
    const ok = persistDocVersions();
    return { saved: ok, reason: ok ? "saved" : "error", version };
  }

  function maybeAutoVersion(reason) {
    if (!state.doc || docConflict) return;
    if (!wordCount(state.doc.blocks || [])) return;
    docVersions = loadVersions();
    const arr = docVersions[state.doc.id] || [];
    const sig = versionSignature(state.doc.title, state.doc.blocks);
    if (arr[0] && versionSignature(arr[0].title, arr[0].blocks) === sig) return;
    const now = Date.now();
    const should = reason === "leave" || !arr.length || now - (arr[0].savedAt || 0) >= AUTO_VERSION_INTERVAL;
    if (!should) return;
    snapshotDocVersion(state.doc, "auto");
  }

  function snapshotVersionsForBackup() {
    const loaded = loadVersions();
    const out = {};
    Object.keys(loaded).forEach((docId) => {
      const arr = (loaded[docId] || []).map((v) => ({
        id: v.id,
        title: v.title,
        blocks: v.blocks.map((b) => {
          const o = { id: b.id, type: b.type, html: b.html };
          if (b.mark) o.mark = b.mark;
          return o;
        }),
        savedAt: v.savedAt,
        kind: v.kind,
      })).filter((v) => v.blocks.length);
      if (arr.length) out[docId] = arr;
    });
    return out;
  }

  function normalizeVersionsBackup(raw) {
    if (raw === undefined || raw === null) return {};
    if (typeof raw !== "object" || Array.isArray(raw)) throw new Error("That backup has an invalid history list.");
    const out = {};
    Object.keys(raw).forEach((docId) => {
      if (!Array.isArray(raw[docId])) return;
      const clean = raw[docId].map((v) => {
        if (!v || typeof v !== "object" || !Array.isArray(v.blocks)) return null;
        const blocks = cleanVersionBlocks(v.blocks);
        if (!blocks.length) return null;
        return {
          id: typeof v.id === "string" && v.id ? v.id : "v-" + uid(),
          title: String(v.title || "Untitled document").slice(0, 180) || "Untitled document",
          blocks,
          savedAt: Number(v.savedAt) || Date.now(),
          kind: VERSION_KINDS.includes(v.kind) ? v.kind : "auto",
        };
      }).filter(Boolean).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0)).slice(0, MAX_VERSIONS_PER_DOC);
      if (clean.length) out[docId] = clean;
    });
    return out;
  }

  function persistDocs() {
    const latest = readLatestDocs();
    const merged = new Map();
    latest.forEach((d) => { if (d && d.id) merged.set(d.id, d); });
    if (state.doc) {
      const id = state.doc.id;
      const stored = merged.get(id);
      const base = docBase && docBase.id === id ? docBase : null;
      if (base) {
        if (stored && docStamp(stored) !== base.stamp) {
          noteDocConflict(stored, false);
          return false;
        }
        if (!stored && base.hadStored) {
          noteDocConflict(null, true);
          return false;
        }
      }
      const localDoc = state.doc;
      const nextRev = Math.max(Number(stored && stored.rev) || 0, Number(localDoc.rev) || 0, base ? Number(base.rev) || 0 : 0) + 1;
      localDoc.rev = nextRev;
      localDoc.updatedAt = Date.now();
      merged.set(id, localDoc);
      const wasNew = !stored;
      const nextDocs = wasNew
        ? [localDoc].concat(Array.from(merged.values()).filter((d) => d.id !== id))
        : Array.from(merged.values());
      if (!writeJson(KEYS.docs, nextDocs)) return false;
      docs = nextDocs;
      docBase = { id, rev: localDoc.rev, updatedAt: localDoc.updatedAt, stamp: docStamp(localDoc), hadStored: true };
      return true;
    }
    docs = Array.from(merged.values());
    return writeJson(KEYS.docs, docs);
  }

  const autosave = debounce(() => {
    flushSave();
  }, 300);

  function setSaveStatus(kind) {
    const el = $("#save-status");
    const text = $("#save-status-text");
    if (!el || !text) return;
    if (kind === "saving") {
      el.classList.add("is-saving");
      el.classList.remove("is-conflict");
      text.textContent = "Saving…";
    } else if (kind === "conflict") {
      el.classList.remove("is-saving");
      el.classList.add("is-conflict");
      text.textContent = "Changed in another tab";
    } else {
      el.classList.remove("is-saving", "is-conflict");
      text.textContent = "Saved locally";
    }
  }

  function flushSave(opts) {
    const reason = typeof opts === "string" ? opts : (opts && opts.reason) || "";
    if (state.view === "editor" && state.doc) {
      state.doc.blocks = captureBlocks();
      state.doc.title = ($("#doc-title").value || "").trim() || "Untitled document";
    }
    const ok = persistDocs();
    if (docConflict) setSaveStatus("conflict");
    else if (ok) setSaveStatus("saved");
    if (ok && state.doc) maybeAutoVersion(reason);
    return ok;
  }

  function scheduleSave() {
    setSaveStatus("saving");
    autosave();
  }

  /* =========================================================
     HOME VIEW
     ========================================================= */
  const TIPS = [
    ["Enter builds the next part of the card", "Press Enter in a Tag to start a Cite. Press it again for the evidence body. Every new block can be changed later with the F-keys."],
    ["Mark what you will read aloud", "Select evidence and press F9 to underline it. Underlined text stays large when you turn on Condense with Ctrl/Cmd+8."],
    ["Read mode shows only what you need", "Press the Read button. Read mode hides headings and body text and shows your Tags, Cites, Analytics, and highlighted words."],
    ["Paste without outside styling", "Pasted text always arrives as clean paragraphs. Use Paste text to add a longer excerpt as new blocks."],
    ["Your files work offline", "After the first load, the whole editor works with no internet. Install the app for its own window on this device."],
    ["Save a copy you control", "Save writes a .ddoc file. Export .docx writes a Word file that opens in Word, Google Docs, and other editors."],
    ["Quick cards save repeated work", "Store weighing, turns, and answers you use often. Insert them from the home screen or while editing."],
  ];
  let tipIndex = 0;

  function relativeTime(ts) {
    const diff = Date.now() - (ts || 0);
    const min = Math.floor(diff / 60000);
    if (min < 1) return "Just now";
    if (min < 60) return min + " min ago";
    const hr = Math.floor(min / 60);
    if (hr < 24) return hr + " hr ago";
    const day = Math.floor(hr / 24);
    if (day < 7) return day + " day" + (day === 1 ? "" : "s") + " ago";
    return new Date(ts).toLocaleDateString();
  }

  let renameTargetId = null;

  function sortDocsForHome(source) {
    const byRecent = (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0);
    const byName = (a, b) => String(a.title || "Untitled document").localeCompare(String(b.title || "Untitled document"), undefined, { sensitivity: "base", numeric: true });
    return (source || []).slice().sort((a, b) => {
      if (!a || !b) return 0;
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      if (a.pinned && b.pinned) {
        const pinCmp = (b.pinnedAt || 0) - (a.pinnedAt || 0);
        if (pinCmp) return pinCmp;
      }
      return settings.docSort === "name" ? byName(a, b) : byRecent(a, b);
    });
  }

  function latestDocsList() {
    const latest = readLatestDocs();
    return latest.length ? latest : docs;
  }

  function setDocPinned(id, pinned) {
    const list = latestDocsList();
    const target = list.find((d) => d && d.id === id);
    if (!target) return;
    target.pinned = !!pinned;
    target.pinnedAt = pinned ? Date.now() : 0;
    docs = list;
    if (state.doc && state.doc.id === id) { state.doc.pinned = target.pinned; state.doc.pinnedAt = target.pinnedAt; }
    writeJson(KEYS.docs, docs);
    renderHome();
    toast(pinned ? "Pinned to the top." : "Unpinned.");
  }

  function renameDocument(id, newTitle) {
    const list = latestDocsList();
    const target = list.find((d) => d && d.id === id);
    if (!target) return false;
    const title = String(newTitle || "").trim().replace(/\s+/g, " ").slice(0, 160) || "Untitled document";
    target.title = title;
    docs = list;
    if (state.doc && state.doc.id === id) {
      state.doc.title = title;
      const inp = $("#doc-title");
      if (inp) inp.value = title;
    }
    writeJson(KEYS.docs, docs);
    if (state.view === "home") renderHome();
    return true;
  }

  function duplicateDocument(id, opts) {
    const o = opts || {};
    let source = null;
    if (state.view === "editor" && state.doc && state.doc.id === id) {
      captureCurrentDoc();
      flushSave();
      source = state.doc;
    } else {
      source = latestDocsList().find((x) => x && x.id === id) || docs.find((x) => x && x.id === id);
    }
    if (!source) return null;
    const copy = newDoc((source.title || "Untitled document") + " (copy)", (source.blocks || []).map(blockToStored), docBudget(source));
    copy.rev = 0;
    copy.createdAt = Date.now();
    copy.updatedAt = Date.now();
    copy.depth = clamp(Number(source.depth) || settings.depth || 4, 1, 4);
    const latest = readLatestDocs();
    const nextDocs = [copy].concat(latest.filter((d) => d && d.id && d.id !== copy.id));
    if (!writeJson(KEYS.docs, nextDocs)) return null;
    docs = nextDocs;
    if (o.open) {
      openDoc(copy);
    } else if (state.view === "home") {
      renderHome();
    }
    return copy;
  }

  function deleteDocument(id) {
    const target = latestDocsList().find((x) => x && x.id === id) || docs.find((x) => x && x.id === id);
    if (!target) return false;
    const active = state.view === "editor" && state.doc && state.doc.id === id;
    if (active) autosave.cancel();
    const latest = readLatestDocs();
    docs = latest.filter((x) => x && x.id !== id);
    writeJson(KEYS.docs, docs);
    deleteDocVersions(id);
    if (active) {
      state.doc = null;
      state.activeId = null;
      docBase = null;
      docConflict = null;
      renderConflictBanner();
      setSaveStatus("saved");
      showView("home");
    } else if (state.view === "home") {
      renderHome();
    }
    return true;
  }

  function requestDeleteDocument(id) {
    const target = latestDocsList().find((x) => x && x.id === id) || docs.find((x) => x && x.id === id);
    if (!target) return Promise.resolve(false);
    return askConfirm("Delete this document?", "“" + (target.title || "Untitled document") + "” and its history snapshots will be removed from this browser. This cannot be undone.", "Delete").then((ok) => {
      if (!ok) return false;
      const done = deleteDocument(id);
      if (done) toast("Document deleted.");
      return done;
    });
  }

  function openRename(id) {
    const d = latestDocsList().find((x) => x && x.id === id) || docs.find((x) => x && x.id === id);
    if (!d) return;
    renameTargetId = id;
    const inp = $("#rename-input");
    if (inp) inp.value = d.title || "";
    openDialog("rename-dialog");
    setTimeout(() => { if (inp) { inp.focus(); inp.select(); } }, 30);
  }

  function renderHome() {
    const list = $("#recent-list");
    const sorted = sortDocsForHome(docs);
    const latestDocs = (latestDocsList().length ? latestDocsList() : docs)
      .filter((d) => d && d.id)
      .slice()
      .sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0))
      .slice(0, 3);
    const latestSection = $("#latest-section");
    const latestCards = $("#latest-cards");
    if (latestSection && latestCards) {
      if (!latestDocs.length) {
        latestSection.hidden = true;
        latestCards.innerHTML = "";
      } else {
        latestSection.hidden = false;
        latestCards.innerHTML = latestDocs.map((d) => {
          const title = d.title || "Untitled document";
          const wc = wordCount(d.blocks);
          const text = htmlToText((d.blocks || []).map((b) => (b && b.html) || "").join(" ")).replace(/\s+/g, " ").trim();
          const snippet = text.length > 90 ? text.slice(0, 90) + "…" : text;
          return '<button class="latest-card" type="button" data-open-doc="' + escapeHtml(d.id) + '">' +
            '<span class="latest-card-icon" aria-hidden="true"><svg class="icon"><use href="#i-file"></use></svg></span>' +
            "<strong>" + escapeHtml(title) + "</strong>" +
            '<span class="latest-card-meta">' + wc + " word" + (wc === 1 ? "" : "s") + " · Edited " + escapeHtml(relativeTime(d.updatedAt)) + "</span>" +
            (snippet ? '<span class="latest-card-snippet">' + escapeHtml(snippet) + "</span>" : "") +
            "</button>";
        }).join("");
      }
    }
    const sortSelect = $("#recent-sort");
    if (sortSelect) sortSelect.value = settings.docSort || "recent";
    $("#recent-count").textContent = sorted.length ? sorted.length + " document" + (sorted.length === 1 ? "" : "s") : "";
    list.innerHTML = "";
    if (!sorted.length) {
      list.innerHTML = '<div class="empty-state"><strong>No documents yet</strong><p>Start a blank document, or take the one-minute tour first.</p><div class="empty-actions"><button class="btn btn-dark" type="button" data-action="open-sample">Try the sample</button><button class="btn" type="button" data-action="new-doc">New document</button></div></div>';
    } else {
      sorted.forEach((d) => {
        const item = document.createElement("div");
        item.className = "recent-item" + (d.pinned ? " is-pinned" : "");
        const wc = wordCount(d.blocks);
        const title = d.title || "Untitled document";
        item.innerHTML =
          '<button class="recent-open" type="button" data-open-doc="' + escapeHtml(d.id) + '">' +
            '<span class="recent-icon" aria-hidden="true"><svg class="icon"><use href="#i-file"></use></svg></span>' +
            '<span class="recent-info"><strong>' + escapeHtml(title) + "</strong>" +
            "<span>" + (d.pinned ? "Pinned · " : "") + "Edited " + escapeHtml(relativeTime(d.updatedAt)) + " · " + wc + " word" + (wc === 1 ? "" : "s") + "</span></span>" +
          "</button>" +
          '<div class="recent-actions">' +
            '<button class="icon-btn recent-act' + (d.pinned ? " is-pinned" : "") + '" type="button" data-star-doc="' + escapeHtml(d.id) + '" aria-pressed="' + (d.pinned ? "true" : "false") + '" aria-label="' + (d.pinned ? "Unpin " : "Pin ") + escapeHtml(title) + '" title="' + (d.pinned ? "Unpin" : "Pin to top") + '">' +
              '<svg class="icon" aria-hidden="true"><use href="#i-star"></use></svg>' +
            "</button>" +
            '<button class="icon-btn recent-act" type="button" data-rename-doc="' + escapeHtml(d.id) + '" aria-label="Rename ' + escapeHtml(title) + '" title="Rename">' +
              '<svg class="icon" aria-hidden="true"><use href="#i-edit"></use></svg>' +
            "</button>" +
            '<button class="icon-btn recent-act" type="button" data-dup-doc="' + escapeHtml(d.id) + '" aria-label="Duplicate ' + escapeHtml(title) + '" title="Duplicate">' +
              '<svg class="icon" aria-hidden="true"><use href="#i-copy"></use></svg>' +
            "</button>" +
            '<button class="icon-btn recent-del" type="button" data-del-doc="' + escapeHtml(d.id) + '" aria-label="Delete ' + escapeHtml(title) + '" title="Delete">' +
              '<svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>' +
            "</button>" +
          "</div>";
        list.appendChild(item);
      });
    }
    $("#home-quick-summary").textContent = quickCards.length ? quickCards.length + " saved" : "";
    const librarySummary = $("#home-library-summary");
    if (librarySummary) librarySummary.textContent = libraryCards.length ? libraryCards.length + " saved" : "";
    const stats = $("#home-stats");
    if (stats) {
      const docCount = docs.length;
      const cardCount = libraryCards.length;
      stats.innerHTML =
        '<span class="home-stat">' + docCount + " document" + (docCount === 1 ? "" : "s") + "</span> " +
        '<span class="home-stat">' + cardCount + " card" + (cardCount === 1 ? "" : "s") + "</span>";
    }
    runHomeSearch();
  }

  function showTip() {
    const tip = TIPS[tipIndex % TIPS.length];
    $("#tip-heading").textContent = tip[0];
    $(".tip-card p").textContent = tip[1];
    tipIndex++;
  }

  function renderConflictBanner() {
    const banner = $("#conflict-banner");
    if (!banner) return;
    const active = !!(docConflict && state.doc && docConflict.docId === state.doc.id);
    banner.hidden = !active;
    if (!active) return;
    const deleted = !!docConflict.deleted;
    const title = $("#conflict-title");
    const text = $("#conflict-text");
    const reload = $("#conflict-reload-btn");
    if (title) title.textContent = deleted ? "This document was deleted in another tab." : "This document changed in another tab.";
    if (text) text.textContent = deleted
      ? "Your edits here are not saved to that document. Keep your edits as a copy to save them."
      : "Your edits here are not saved over the other tab. Reload the latest version, or keep your edits as a copy.";
    if (reload) reload.textContent = deleted ? "Go to home" : "Reload latest";
  }

  function noteDocConflict(storedDoc, deleted) {
    if (!state.doc) return;
    if (docConflict && docConflict.docId === state.doc.id) {
      if (storedDoc && !deleted) docConflict.storedDoc = storedDoc;
      return;
    }
    captureCurrentDoc();
    docConflict = { docId: state.doc.id, storedDoc: storedDoc || null, deleted: !!deleted };
    snapshotDocVersion(state.doc, "conflict");
    renderConflictBanner();
    setSaveStatus("conflict");
  }

  function formatVersionKind(kind) {
    if (kind === "manual") return "Manual";
    if (kind === "pre-restore") return "Before restore";
    if (kind === "pre-move") return "Before move";
    if (kind === "conflict") return "Recovery copy";
    return "Auto";
  }

  function formatVersionWhen(ts) {
    const d = new Date(Number(ts) || Date.now());
    const exact = d.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    return relativeTime(ts) + " · " + exact;
  }

  function versionPreview(version) {
    const text = (version.blocks || []).map((b) => htmlToText(b.html || "")).join(" ").replace(/\s+/g, " ").trim();
    return text.length > 220 ? text.slice(0, 220) + "…" : text;
  }

  function renderVersions() {
    const list = $("#versions-list");
    const status = $("#versions-status");
    const title = $("#versions-doc-title");
    if (!list) return;
    if (title) title.textContent = state.doc ? (state.doc.title || "Untitled document") : "No document open";
    docVersions = loadVersions();
    const arr = state.doc ? (docVersions[state.doc.id] || []) : [];
    if (status) status.textContent = arr.length ? arr.length + " snapshot" + (arr.length === 1 ? "" : "s") + " · newest first" : "";
    list.innerHTML = "";
    if (!arr.length) {
      list.innerHTML = '<div class="quick-empty"><strong>No history snapshots yet</strong><br>DebateDesk saves a snapshot while you edit and when you leave a document. You can also click “Save snapshot now”.</div>';
      return;
    }
    arr.forEach((version) => {
      const item = document.createElement("div");
      item.className = "version-item";
      const preview = versionPreview(version);
      item.innerHTML =
        '<div class="version-main">' +
          '<div class="version-head"><strong>' + escapeHtml(formatVersionWhen(version.savedAt)) + '</strong><span class="version-kind">' + escapeHtml(formatVersionKind(version.kind)) + "</span></div>" +
          '<div class="version-meta">' + escapeHtml(version.title || "Untitled document") + " · " + wordCount(version.blocks) + " word" + (wordCount(version.blocks) === 1 ? "" : "s") + "</div>" +
          (preview ? '<div class="version-preview">' + escapeHtml(preview) + "</div>" : "") +
        "</div>" +
        '<div class="version-actions">' +
          '<button class="btn btn-dark" type="button" data-version-restore="' + escapeHtml(version.id) + '">Restore</button>' +
          '<button class="btn" type="button" data-version-del="' + escapeHtml(version.id) + '">Delete</button>' +
        "</div>";
      list.appendChild(item);
    });
  }

  function openVersions() {
    if (state.view !== "editor" || !state.doc) { toast("Open a document first to see its history.", true); return; }
    renderVersions();
    openDialog("versions-dialog");
  }

  function saveManualVersion() {
    if (state.view !== "editor" || !state.doc) return;
    captureCurrentDoc();
    if (!wordCount(state.doc.blocks || [])) { toast("Type something first to save a snapshot.", true); return; }
    const res = snapshotDocVersion(state.doc, "manual");
    if (res.saved) { renderVersions(); toast("Saved a snapshot."); }
    else if (res.reason === "same") toast("No changes since the last snapshot.");
    else if (res.reason === "empty") toast("Type something first to save a snapshot.", true);
  }

  function deleteDocVersion(versionId) {
    if (!state.doc) return;
    const docId = state.doc.id;
    docVersions = loadVersions();
    const arr = (docVersions[docId] || []).filter((v) => v.id !== versionId);
    if (arr.length) docVersions[docId] = arr;
    else delete docVersions[docId];
    persistDocVersions();
    renderVersions();
    toast("Snapshot deleted.");
  }

  async function restoreDocVersion(versionId) {
    if (state.view !== "editor" || !state.doc) return false;
    const docId = state.doc.id;
    captureCurrentDoc();
    const arr = loadVersions()[docId] || [];
    const version = arr.find((v) => v.id === versionId);
    if (!version) { toast("That snapshot is no longer there.", true); renderVersions(); return false; }
    const currentSig = versionSignature(state.doc.title, state.doc.blocks);
    if (versionSignature(version.title, version.blocks) === currentSig) {
      closeDialog($("#versions-dialog"));
      toast("That snapshot is already open.");
      return false;
    }
    const ok = await askConfirm(
      "Restore this snapshot?",
      "Restore the document from " + formatVersionWhen(version.savedAt) + " (" + wordCount(version.blocks) + " words)? Your current text is saved as a “Before restore” snapshot first.",
      "Restore"
    );
    if (!ok) return false;
    const freshArr = loadVersions()[docId] || [];
    const freshVersion = freshArr.find((v) => v.id === versionId);
    if (!freshVersion) { toast("That snapshot is no longer there.", true); renderVersions(); return false; }
    captureCurrentDoc();
    snapshotDocVersion(state.doc, "pre-restore");
    state.doc.title = freshVersion.title;
    state.doc.blocks = freshVersion.blocks.map((b) => {
      const type = TYPE_META[b.type] ? b.type : "plain";
      const out = { id: b.id || uid(), type, html: sanitizeInline(b.html || "") };
      const mark = validMark(type, b.mark);
      if (mark) out.mark = mark;
      return out;
    });
    if (!state.doc.blocks.length) state.doc.blocks = normalizeBlocks([]);
    state.activeId = state.doc.blocks[0].id;
    if (state.readMode) setReadMode(false);
    renderEditor();
    resetHistory();
    if (!docConflict) flushSave();
    closeDialog($("#versions-dialog"));
    toast("Restored snapshot from " + formatVersionWhen(freshVersion.savedAt) + ".");
    return true;
  }

  function resolveConflictReload() {
    if (!state.doc || !docConflict) return;
    captureCurrentDoc();
    const docId = state.doc.id;
    const deleted = !!docConflict.deleted;
    snapshotDocVersion(state.doc, "conflict");
    const latest = readLatestDocs();
    const fresh = deleted ? null : latest.find((d) => d && d.id === docId);
    if (!fresh) {
      docs = latest;
      docConflict = null;
      renderConflictBanner();
      state.doc = null;
      state.activeId = null;
      showView("home");
      setSaveStatus("saved");
      toast("Moved to home. Your edits are saved in History.");
      return;
    }
    docs = latest;
    openDoc(fresh);
    toast("Loaded the latest version from the other tab.");
  }

  function resolveConflictCopy() {
    if (!state.doc || !docConflict) return;
    captureCurrentDoc();
    const old = state.doc;
    const latest = readLatestDocs();
    const copy = newDoc((old.title || "Untitled document") + " (copy from another tab)", old.blocks.map(blockToStored), docBudget(old));
    copy.rev = 0;
    copy.updatedAt = Date.now();
    const nextDocs = [copy].concat(latest.filter((d) => d && d.id && d.id !== copy.id));
    if (!writeJson(KEYS.docs, nextDocs)) return;
    docs = nextDocs;
    docConflict = null;
    renderConflictBanner();
    openDoc(copy);
    toast("Saved your edits as a new copy.");
  }

  function deleteDocVersions(docId) {
    docVersions = loadVersions();
    if (docVersions[docId]) {
      delete docVersions[docId];
      persistDocVersions();
    }
  }

  function handleStorageChange(e) {
    if (!e || (e.key !== KEYS.docs && e.key !== KEYS.versions && e.key !== null)) return;
    if (e.key === KEYS.versions || e.key === null) {
      docVersions = loadVersions();
      const dlg = $("#versions-dialog");
      if (dlg && dlg.open) renderVersions();
    }
    if (e.key !== KEYS.docs && e.key !== null) return;
    let latest;
    try { latest = e.newValue ? JSON.parse(e.newValue) : []; } catch (err) { return; }
    if (!Array.isArray(latest)) return;
    const currentId = state.view === "editor" && state.doc ? state.doc.id : null;
    if (currentId) {
      const stored = latest.find((d) => d && d.id === currentId);
      const base = docBase && docBase.id === currentId ? docBase : null;
      if (base && !docConflict) {
        if (stored && docStamp(stored) !== base.stamp) noteDocConflict(stored, false);
        else if (!stored && base.hadStored) noteDocConflict(null, true);
      }
      if (latest.some((d) => d && d.id === currentId)) {
        docs = latest.map((d) => (d && d.id === currentId ? state.doc : d));
      } else {
        docs = latest;
      }
    } else {
      docs = latest;
    }
    if (state.view === "home") renderHome();
  }

  function showView(name) {
    if (state.view === "editor" && name !== "editor") {
      if (state.readMode) setReadMode(false);
      if (state.focusMode) setFocusMode(false);
      autosave.flush();
      flushSave("leave");
    }
    state.view = name;
    document.body.classList.toggle("view-home", name === "home");
    document.body.classList.toggle("view-editor", name === "editor");
    $("#home-view").classList.toggle("active", name === "home");
    $("#editor-view").classList.toggle("active", name === "editor");
    if (name === "home") renderHome();
  }

  /* =========================================================
     EDITOR RENDERING
     ========================================================= */
  function blockEls() {
    return $$(":scope > .blk", editor);
  }
  function getBlockEl(id) {
    return blockEls().find((el) => el.dataset.id === id) || null;
  }

  function applyBlockMeta(el, type) {
    el.className = "blk type-" + type;
    el.dataset.type = type;
    el.dataset.placeholder = TYPE_META[type].placeholder || "";
    el.setAttribute("data-id", el.dataset.id);
    if (el.querySelector("mark")) el.classList.add("has-hl");
    applyBlockMark(el, validMark(type, el.dataset.mark));
  }

  function makeBlockEl(block) {
    const el = document.createElement("div");
    el.className = "blk";
    el.dataset.id = block.id || uid();
    el.contentEditable = "true";
    el.setAttribute("role", "textbox");
    el.setAttribute("aria-multiline", "false");
    el.setAttribute("aria-label", TYPE_META[block.type] ? TYPE_META[block.type].label : "Text");
    el.innerHTML = sanitizeInline(block.html || "");
    const type = TYPE_META[block.type] ? block.type : "plain";
    applyBlockMeta(el, type);
    applyBlockMark(el, block.mark);
    return el;
  }

  function syncDocBudgetUI() {
    const inp = $("#doc-budget-input");
    if (inp && state.doc) inp.value = String(docBudget(state.doc));
  }

  function renderEditor(opts) {
    const o = opts || {};
    editor.innerHTML = "";
    const blocks = state.doc.blocks.length ? state.doc.blocks : [{ id: uid(), type: "plain", html: "" }];
    const frag = document.createDocumentFragment();
    blocks.forEach((b) => {
      if (!b.id) b.id = uid();
      frag.appendChild(makeBlockEl(b));
    });
    editor.appendChild(frag);
    state.doc.blocks = blocks;
    $("#doc-title").value = state.doc.title || "";
    loadFoldState();
    applyOutlineDepthUI();
    updateOutline();
    updateStatus();
    updateActiveButtons();
    syncDocBudgetUI();
    if (o.focusId) focusBlock(getBlockEl(o.focusId), o.pos || "end");
  }

  function captureBlocks() {
    return blockEls().map((el) => {
      const type = TYPE_META[el.dataset.type] ? el.dataset.type : "plain";
      const out = {
        id: el.dataset.id,
        type,
        html: sanitizeInline(el.innerHTML),
      };
      const mark = validMark(type, el.dataset.mark);
      if (mark) out.mark = mark;
      return out;
    });
  }

  /* ---------- Caret helpers ---------- */
  function focusBlock(el, pos) {
    if (!el) return;
    el.focus({ preventScroll: false });
    const range = document.createRange();
    const sel = window.getSelection();
    if (pos === "start") {
      range.setStart(el, 0);
    } else if (typeof pos === "number") {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let remaining = pos;
      let node = walker.nextNode();
      let placed = false;
      while (node) {
        if (remaining <= node.nodeValue.length) { range.setStart(node, remaining); placed = true; break; }
        remaining -= node.nodeValue.length;
        node = walker.nextNode();
      }
      if (!placed) range.selectNodeContents(el);
    } else {
      range.selectNodeContents(el);
    }
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
    if (state.view === "editor" && !state.readMode) {
      state.activeId = el.dataset.id;
      updateStatus();
      updateOutline();
    }
    scrollBlockIntoView(el);
  }

  function scrollBlockIntoView(el) {
    if (!el) return;
    if (state.readMode) return;
    requestAnimationFrame(() => {
      try { el.scrollIntoView({ block: "nearest", behavior: "auto" }); } catch (e) { /* ignore */ }
    });
  }

  function currentBlockEl() {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return null;
    let node = sel.anchorNode;
    if (!node) return null;
    if (node === editor) return editor.children[sel.anchorOffset] || null;
    const el = node.nodeType === 1 ? node : node.parentElement;
    const blk = el && el.closest ? el.closest(".blk") : null;
    return blk && blk.parentElement === editor ? blk : null;
  }

  function caretOffsetIn(el) {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return 0;
    const range = sel.getRangeAt(0);
    if (!el.contains(range.startContainer)) return 0;
    const pre = document.createRange();
    pre.selectNodeContents(el);
    pre.setEnd(range.startContainer, range.startOffset);
    return pre.toString().length;
  }

  function isCaretAtStart(el) {
    return caretOffsetIn(el) === 0;
  }
  function isCaretAtEnd(el) {
    return caretOffsetIn(el) === (el.textContent || "").length;
  }

  function blockText(el) {
    return (el.textContent || "").replace(/\u00a0/g, " ");
  }

  /* =========================================================
     HISTORY
     ========================================================= */
  function snapshot() {
    return {
      activeId: currentBlockEl() ? currentBlockEl().dataset.id : state.activeId,
      blocks: captureBlocks(),
    };
  }

  function pushHistory(force) {
    if (!state.doc) return;
    if (state.readMode) return;
    const snap = snapshot();
    const cur = history.stack[history.index];
    if (cur && JSON.stringify(cur.blocks) === JSON.stringify(snap.blocks)) return;
    history.stack = history.stack.slice(0, history.index + 1);
    history.stack.push(snap);
    if (history.stack.length > 120) history.stack.shift();
    history.index = history.stack.length - 1;
    updateHistoryButtons();
  }

  function resetHistory() {
    history = { stack: [], index: -1 };
    pushHistory(true);
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    const u = $("#undo-btn"), r = $("#redo-btn");
    if (u) u.disabled = history.index <= 0;
    if (r) r.disabled = history.index >= history.stack.length - 1;
  }

  function restoreSnapshot(snap) {
    if (!snap) return;
    state.doc.blocks = snap.blocks.map((b) => {
      const type = TYPE_META[b.type] ? b.type : "plain";
      const out = { id: b.id || uid(), type, html: b.html };
      const mark = validMark(type, b.mark);
      if (mark) out.mark = mark;
      return out;
    });
    renderEditor({ focusId: snap.activeId, pos: "end" });
    updateHistoryButtons();
    scheduleSave();
  }

  function undo() {
    if (history.index <= 0) return;
    historyDebounce && historyDebounce.cancel();
    history.index--;
    restoreSnapshot(history.stack[history.index]);
  }
  function redo() {
    if (history.index >= history.stack.length - 1) return;
    historyDebounce && historyDebounce.cancel();
    history.index++;
    restoreSnapshot(history.stack[history.index]);
  }

  // Record typing in history after a short pause.
  historyDebounce = debounce(() => pushHistory(), 650);

  /* =========================================================
     BLOCK STRUCTURE OPERATIONS
     ========================================================= */
  function markChanged(opts) {
    if (!state.doc) return;
    const typingEl = opts && opts.typingEl;
    // Typing in a body, cite, undertag, or plain block does not change outline labels.
    if (typingEl && !OUTLINE_LEVELS[typingEl.dataset.type]) {
      updateOutlineActiveOnly();
    } else {
      updateOutline();
    }
    updateStatus();
    updateActiveButtons();
    scheduleSave();
  }

  function setBlockType(el, type) {
    if (!el || !TYPE_META[type] || !editor.contains(el)) return;
    const range = document.createRange();
    const sel = window.getSelection();
    let offset = null;
    if (sel && sel.rangeCount && el.contains(sel.anchorNode)) offset = caretOffsetIn(el);
    el.dataset.type = type;
    applyBlockMeta(el, type);
    el.setAttribute("aria-label", TYPE_META[type].label);
    pushHistory(true);
    markChanged();
    if (sel && sel.rangeCount && el.contains(sel.anchorNode)) {
      if (offset != null) focusBlock(el, offset);
    }
  }

  function currentType() {
    const el = currentBlockEl();
    return el ? el.dataset.type : (state.activeId && getBlockEl(state.activeId) ? getBlockEl(state.activeId).dataset.type : "plain");
  }

  function applyTypeAction(type) {
    if (state.view !== "editor" || state.readMode) return;
    let el = currentBlockEl();
    if (!el) el = getBlockEl(state.activeId) || blockEls()[0];
    if (!el) return;
    setBlockType(el, type);
    state.activeId = el.dataset.id;
    focusBlock(el, "end");
  }

  function nextTypeAfter(type) {
    switch (type) {
      case "tag": return "cite";
      case "cite": return "body";
      case "pocket":
      case "hat":
      case "block": return "plain";
      case "analytic": return "analytic";
      case "undertag": return "plain";
      default: return "plain";
    }
  }

  function makeNewBlock(type, html) {
    const el = document.createElement("div");
    el.dataset.id = uid();
    el.contentEditable = "true";
    el.setAttribute("role", "textbox");
    el.setAttribute("aria-multiline", "false");
    el.innerHTML = sanitizeInline(html || "");
    applyBlockMeta(el, TYPE_META[type] ? type : "plain");
    el.setAttribute("aria-label", TYPE_META[type] ? TYPE_META[type].label : "Text");
    return el;
  }

  function handleEnter(el) {
    const type = el.dataset.type;
    const sel = window.getSelection();
    let range = sel.getRangeAt(0);
    // If the selection spans several blocks, join them at the caret first.
    const nodeOf = (n) => (n.nodeType === 1 ? n : n.parentElement);
    const startNodeEl = nodeOf(range.startContainer);
    const endNodeEl = nodeOf(range.endContainer);
    const startBlk = startNodeEl && startNodeEl.closest ? startNodeEl.closest(".blk") : null;
    const endBlk = endNodeEl && endNodeEl.closest ? endNodeEl.closest(".blk") : null;
    if (startBlk && endBlk && startBlk !== endBlk && startBlk.parentElement === editor && endBlk.parentElement === editor) {
      range.deleteContents();
      const endTail = sanitizeInline(endBlk.innerHTML);
      const baseLen = blockText(el).length;
      let sib = el.nextElementSibling;
      while (sib && sib !== endBlk) { const next = sib.nextElementSibling; sib.remove(); sib = next; }
      if (endTail) el.innerHTML = sanitizeInline(sanitizeInline(el.innerHTML) + endTail);
      endBlk.remove();
      focusBlock(el, baseLen);
      range = sel.getRangeAt(0);
    }
    range.deleteContents();
    const after = document.createRange();
    after.setStart(range.startContainer, range.startOffset);
    after.setEnd(el, el.childNodes.length);
    const tailFrag = after.extractContents();
    const tail = document.createElement("div");
    tail.appendChild(tailFrag);
    const tailHtml = sanitizeInline(tail.innerHTML);
    el.innerHTML = sanitizeInline(el.innerHTML);
    if (el.querySelector("mark")) el.classList.add("has-hl"); else el.classList.remove("has-hl");
    const newEl = makeNewBlock(nextTypeAfter(type), tailHtml);
    el.after(newEl);
    state.activeId = newEl.dataset.id;
    pushHistory(true);
    markChanged();
    focusBlock(newEl, "start");
  }

  function mergeWithPrevious(el) {
    const prev = el.previousElementSibling;
    if (!prev || !prev.classList.contains("blk")) return false;
    const prevLen = blockText(prev).length;
    const prevHtml = sanitizeInline(prev.innerHTML);
    const curHtml = sanitizeInline(el.innerHTML);
    prev.innerHTML = sanitizeInline(prevHtml + curHtml);
    if (prev.querySelector("mark")) prev.classList.add("has-hl"); else prev.classList.remove("has-hl");
    el.remove();
    state.activeId = prev.dataset.id;
    pushHistory(true);
    markChanged();
    focusBlock(prev, prevLen);
    return true;
  }

  function mergeWithNext(el) {
    const next = el.nextElementSibling;
    if (!next || !next.classList.contains("blk")) return false;
    el.innerHTML = sanitizeInline(sanitizeInline(el.innerHTML) + sanitizeInline(next.innerHTML));
    if (el.querySelector("mark")) el.classList.add("has-hl"); else el.classList.remove("has-hl");
    next.remove();
    state.activeId = el.dataset.id;
    pushHistory(true);
    markChanged();
    focusBlock(el, "end");
    return true;
  }

  function removeEmptyBlock(el) {
    if (blockText(el).trim()) return false;
    const all = blockEls();
    if (all.length <= 1) return false;
    const prev = el.previousElementSibling;
    const next = el.nextElementSibling;
    el.remove();
    const target = prev || next;
    if (target) { state.activeId = target.dataset.id; focusBlock(target, prev ? "end" : "start"); }
    pushHistory(true);
    markChanged();
    return true;
  }

  // Keep direct children of #editor as clean .blk elements.
  // scopeEl: check only the block that just changed during typing. Full scans stay for paste, load, and structure changes.
  function normalizeStructure(scopeEl) {
    let stray = null;
    Array.from(editor.childNodes).forEach((node) => {
      if (node.nodeType === 1 && node.classList.contains("blk")) { stray = null; return; }
      if (node.nodeType === 3 && !node.nodeValue.trim()) return;
      if (!stray) {
        stray = makeNewBlock("plain", "");
        if (node.nodeType === 1 && /^(DIV|P)$/.test(node.tagName) && !node.classList.contains("blk")) {
          editor.insertBefore(stray, node);
          Array.from(node.childNodes).forEach((c) => stray.appendChild(c));
          node.remove();
        } else {
          editor.insertBefore(stray, node);
          stray.appendChild(node);
        }
      } else {
        stray.appendChild(node);
      }
    });
    const scopedBlock = scopeEl && scopeEl.classList && scopeEl.classList.contains("blk") && scopeEl.parentElement === editor ? scopeEl : null;
    const blocks = scopedBlock ? [scopedBlock] : Array.from(editor.children).filter((el) => el.classList.contains("blk"));
    blocks.forEach((el) => {
      if (el.dataset.type === "body" || el.dataset.type === "cite") {
        if (!TYPE_META[el.dataset.type]) applyBlockMeta(el, "plain");
      }
      if (el.querySelector("mark")) el.classList.add("has-hl"); else el.classList.remove("has-hl");
    });
    const nestedRoot = scopedBlock || editor;
    $$("div, p", nestedRoot).forEach((n) => {
      if (n.classList.contains("blk")) return;
      const parentBlk = n.closest(".blk");
      if (!parentBlk) return;
      // Flatten nested blocks left by browser editing.
      if (n.classList.contains("blk") || n.querySelector(".blk")) {
        const frag = document.createDocumentFragment();
        Array.from(n.childNodes).forEach((c) => frag.appendChild(c));
        if (parentBlk.textContent.trim()) frag.insertBefore(document.createElement("br"), frag.firstChild);
        n.replaceWith(frag);
      }
    });
  }

  /* =========================================================
     MARKS
     ========================================================= */
  function closestMark(node, kind, root) {
    const meta = MARK_META[kind];
    let el = node.nodeType === 1 ? node : node.parentElement;
    while (el && el !== root) {
      if (el.tagName === meta.tag && (!meta.cls || el.classList.contains(meta.cls))) return el;
      el = el.parentElement;
    }
    return null;
  }

  function selectedSegments(root, range) {
    const segs = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node = walker.nextNode();
    while (node) {
      const text = node.nodeValue || "";
      if (text.length) {
        let s = 0, e = text.length, inRange = true;
        if (node === range.startContainer) s = range.startOffset;
        if (node === range.endContainer) e = range.endOffset;
        if (node !== range.startContainer && node !== range.endContainer) {
          if (!range.intersectsNode(node)) inRange = false;
        }
        if (inRange && e > s) {
          segs.push({ node, start: s, end: e });
        }
      }
      node = walker.nextNode();
    }
    return segs;
  }

  function isolateSegment(seg) {
    let node = seg.node;
    if (!node.parentNode) return null;
    if (seg.end < node.nodeValue.length) node.splitText(seg.end);
    let target = node;
    if (seg.start > 0) target = node.splitText(seg.start);
    return target;
  }

  let savedEditorRange = null;
  function selectionInsideEditor(range) {
    if (!range) return false;
    const node = range.commonAncestorContainer;
    const el = node.nodeType === 1 ? node : node.parentElement;
    return !!(el && editor.contains(el));
  }
  function saveEditorSelection() {
    if (state.view !== "editor" || state.readMode) return;
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const r = sel.getRangeAt(0);
    if (r.collapsed || !selectionInsideEditor(r)) return;
    savedEditorRange = r.cloneRange();
  }
  function restoreEditorSelection() {
    if (!savedEditorRange || !savedEditorRange.startContainer.isConnected || !savedEditorRange.endContainer.isConnected) return false;
    if (!selectionInsideEditor(savedEditorRange)) return false;
    const sel = window.getSelection();
    if (!sel) return false;
    if (sel.rangeCount) {
      const cur = sel.getRangeAt(0);
      if (!cur.collapsed && selectionInsideEditor(cur)) return false;
    }
    try {
      sel.removeAllRanges();
      sel.addRange(savedEditorRange);
      return true;
    } catch (e) {
      return false;
    }
  }

  function toggleMark(kind) {
    if (state.view !== "editor" || state.readMode) return;
    const meta = MARK_META[kind];
    if (!meta) return;
    restoreEditorSelection();
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    if (range.collapsed) {
      toast("Select some text first, then press the mark key.");
      return;
    }
    let root = range.commonAncestorContainer;
    if (root.nodeType !== 1) root = root.parentElement;
    const blk = root && root.closest ? root.closest(".blk") : null;
    if (!blk || blk.parentElement !== editor) return;

    const startBlk = (range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement).closest(".blk");
    const endBlk = (range.endContainer.nodeType === 1 ? range.endContainer : range.endContainer.parentElement).closest(".blk");
    if (startBlk !== endBlk) {
      toast("Select text inside one block to apply a mark.");
      return;
    }

    const segs = selectedSegments(blk, range).map((s) => ({ node: s.node, start: s.start, end: s.end }));
    if (!segs.length) { toast("Select some text first."); return; }

    const allMarked = segs.every((s) => closestMark(s.node, kind, blk));

    const isolated = [];
    // Work from the end so earlier offsets stay valid.
    for (let i = segs.length - 1; i >= 0; i--) {
      const target = isolateSegment(segs[i]);
      if (target) isolated.unshift(target);
    }

    let firstText = null, lastText = null;
    if (allMarked) {
      isolated.forEach((target) => {
        const wrapper = closestMark(target, kind, blk);
        if (wrapper && wrapper.textContent === target.nodeValue) {
          const parent = wrapper.parentNode;
          while (wrapper.firstChild) parent.insertBefore(wrapper.firstChild, wrapper);
          wrapper.remove();
        }
      });
      firstText = isolated[0];
      lastText = isolated[isolated.length - 1];
    } else {
      const wrappers = [];
      isolated.forEach((target) => {
        if (closestMark(target, kind, blk)) {
          wrappers.push(target);
          return;
        }
        const wrap = document.createElement(meta.tag);
        if (meta.cls) wrap.className = meta.cls;
        target.parentNode.insertBefore(wrap, target);
        wrap.appendChild(target);
        wrappers.push(target);
      });
      firstText = wrappers[0];
      lastText = wrappers[wrappers.length - 1];
    }

    // Clean up empty wrappers left behind (keeps the text nodes in place).
    stripEmptyWrappers(blk);
    if (blk.querySelector("mark")) blk.classList.add("has-hl"); else blk.classList.remove("has-hl");

    // Restore selection across the affected text.
    const sel2 = window.getSelection();
    sel2.removeAllRanges();
    const newRange = document.createRange();
    try {
      if (firstText && lastText && firstText.isConnected && lastText.isConnected) {
        newRange.setStart(firstText, 0);
        newRange.setEnd(lastText, lastText.nodeValue.length);
      } else {
        newRange.selectNodeContents(blk);
        newRange.collapse(false);
      }
    } catch (e) {
      newRange.selectNodeContents(blk);
      newRange.collapse(false);
    }
    sel2.addRange(newRange);
    saveEditorSelection();



    pushHistory(true);
    markChanged();
  }

  /* =========================================================
     PASTE AND INSERT TEXT
     ========================================================= */
  function insertLinesAtCaret(lines, firstType) {
    let el = currentBlockEl();
    if (!el) {
      el = blockEls()[blockEls().length - 1];
      if (!el) return;
      state.activeId = el.dataset.id;
    }
    const sel = window.getSelection();
    if (lines.length === 1) {
      if (sel && sel.rangeCount && el.contains(sel.anchorNode)) {
        document.execCommand("insertText", false, lines[0]);
      } else {
        focusBlock(el, "end");
      }
      pushHistory(true);
      markChanged();
      return;
    }
    // Split current block at the caret and add one block per line.
    let tailHtml = "";
    if (sel && sel.rangeCount && el.contains(sel.anchorNode)) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      const after = document.createRange();
      after.setStart(range.startContainer, range.startOffset);
      after.setEnd(el, el.childNodes.length);
      const frag = after.extractContents();
      const tmp = document.createElement("div");
      tmp.appendChild(frag);
      tailHtml = sanitizeInline(tmp.innerHTML);
      el.innerHTML = sanitizeInline(el.innerHTML);
    }
    let anchor = el;
    let type = firstType || "plain";
    const newEls = [];
    lines.forEach((line, i) => {
      let blockType = i === 0 ? type : "plain";
      let html = escapeHtml(line);
      if (i === lines.length - 1 && tailHtml) html += tailHtml;
      const n = makeNewBlock(blockType, html);
      anchor.after(n);
      anchor = n;
      newEls.push(n);
    });
    state.activeId = anchor.dataset.id;
    pushHistory(true);
    markChanged();
    focusBlock(anchor, "end");
  }

  function insertTextAtCursor(text) {
    const clean = String(text || "").replace(/\r\n?/g, "\n");
    if (!clean.trim()) { toast("There is no text to insert."); return; }
    const lines = clean.split("\n").map((l) => l.replace(/\t/g, "    ")).filter((l, i, arr) => l.trim() || (i > 0 && i < arr.length - 1));
    insertLinesAtCaret(lines);
  }

  function insertQuickCard(card) {
    const lines = [];
    const blocks = [];
    const tag = (card.tag || "").trim();
    const cite = (card.cite || "").trim();
    const bodyText = (card.body || "").trim();
    if (tag) {
      tag.split(/\n+/).forEach((line) => { if (line.trim()) blocks.push({ type: "tag", html: escapeHtml(line.trim()) }); });
    }
    if (cite) blocks.push({ type: "cite", html: escapeHtml(cite.replace(/\n+/g, " ")) });
    if (bodyText) {
      bodyText.split(/\n+/).forEach((line, i) => {
        if (line.trim()) blocks.push({ type: i === 0 ? "body" : "plain", html: escapeHtml(line.trim()) });
      });
    }
    if (!blocks.length) { toast("This quick card is empty.", true); return; }

    if (state.view === "editor" && state.doc) {
      if (state.readMode) setReadMode(false);
      let el = currentBlockEl();
      let anchor = el || blockEls()[blockEls().length - 1];
      // If the current block is an empty plain block, replace it.
      if (anchor && anchor.dataset.type === "plain" && !blockText(anchor).trim() && blockEls().length > 1) {
        const prev = anchor.previousElementSibling;
        anchor.remove();
        anchor = prev;
      }
      const newEls = blocks.map((b) => makeNewBlock(b.type, b.html));
      if (!anchor) {
        newEls.forEach((n) => editor.appendChild(n));
      } else {
        let cur = anchor;
        newEls.forEach((n) => { cur.after(n); cur = n; });
      }
      const last = newEls[newEls.length - 1];
      state.activeId = last.dataset.id;
      pushHistory(true);
      markChanged();
      focusBlock(last, "end");
      toast("Inserted “" + card.name + "”.");
    } else {
      const d = newDoc(card.name || "Quick card", blocks);
      d.depth = 4;
      openDoc(d);
      toast("Created a document from “" + card.name + "”.");
    }
  }

  /* =========================================================
     OUTLINE
     ========================================================= */
  function loadFoldState() {
    if (!state.doc) return;
    const saved = foldByDoc[state.doc.id];
    state.folded = saved ? new Set(saved) : new Set();
  }
  function saveFoldState() {
    if (state.doc) foldByDoc[state.doc.id] = Array.from(state.folded);
  }

  function applyOutlineDepthUI() {
    const depth = clamp(Number(settings.depth) || 4, 1, 4);
    $$(".depth-btn").forEach((b) => b.classList.toggle("is-active", Number(b.dataset.depth) === depth));
  }

  function outlinePlainText(el) {
    return blockText(el).replace(/\s+/g, " ").trim();
  }

  function sectionRangeAt(els, headIdx) {
    const lvl = sectionLevel(els[headIdx]);
    if (!lvl) return { start: headIdx, end: headIdx + 1 }; // single non-section block
    let end = els.length;
    for (let i = headIdx + 1; i < els.length; i++) {
      const l = sectionLevel(els[i]);
      if (l && l <= lvl) { end = i; break; }
    }
    return { start: headIdx, end };
  }

  function currentSection() {
    const els = blockEls();
    if (!els.length) return null;
    const cur = currentBlockEl();
    const activeId = cur ? cur.dataset.id : state.activeId;
    let idx = els.findIndex((el) => el.dataset.id === activeId);
    if (idx < 0) idx = 0;
    let head = -1;
    for (let i = idx; i >= 0; i--) { if (sectionLevel(els[i])) { head = i; break; } }
    if (head < 0) return null;
    const range = sectionRangeAt(els, head);
    return { els, headEl: els[head], start: head, end: range.end, level: sectionLevel(els[head]) };
  }

  function previousSiblingStart(els, start, lvl) {
    for (let i = start - 1; i >= 0; i--) {
      const l = sectionLevel(els[i]);
      if (!l) continue;
      if (l < lvl) return -1;
      if (l === lvl) return i;
    }
    return -1;
  }

  function nextSiblingStart(els, end, lvl) {
    if (end >= els.length) return -1;
    return sectionLevel(els[end]) === lvl ? end : -1;
  }

  // Hide folded section blocks in the editor and show a small folded marker.
  function applyFoldVisibility() {
    const els = blockEls();
    els.forEach((el) => {
      el.classList.remove("is-fold-hidden");
      if (sectionLevel(el)) el.classList.remove("is-folded");
    });
    if (state.readMode) return;
    const hidden = new Set();
    els.forEach((el, idx) => {
      if (hidden.has(el)) return;
      const lvl = sectionLevel(el);
      if (!lvl || !state.folded.has(el.dataset.id)) return;
      const range = sectionRangeAt(els, idx);
      if (range.end <= idx + 1) return;
      el.classList.add("is-folded");
      for (let k = idx + 1; k < range.end; k++) {
        els[k].classList.add("is-fold-hidden");
        hidden.add(els[k]);
      }
    });
  }

  function unfoldAncestors(id) {
    const els = blockEls();
    const idx = els.findIndex((el) => el.dataset.id === id);
    if (idx < 0) return false;
    const stack = [];
    for (let i = 0; i <= idx; i++) {
      const lvl = sectionLevel(els[i]);
      if (!lvl) continue;
      while (stack.length && stack[stack.length - 1].lvl >= lvl) stack.pop();
      stack.push({ lvl, id: els[i].dataset.id });
    }
    let changed = false;
    stack.forEach((s) => {
      if (s.id !== id && state.folded.has(s.id)) { state.folded.delete(s.id); changed = true; }
    });
    if (changed) { saveFoldState(); updateOutline(); }
    return changed;
  }

  function updateOutlineTools(cur, els) {
    const up = $("#outline-move-up"), down = $("#outline-move-down");
    const voter = $("#outline-mark-voter"), under = $("#outline-mark-underview");
    if (!up || !down || !voter || !under) return;
    if (!cur) {
      [up, down, voter, under].forEach((b) => { b.disabled = true; });
      voter.classList.remove("is-active"); under.classList.remove("is-active");
      voter.setAttribute("aria-pressed", "false"); under.setAttribute("aria-pressed", "false");
      return;
    }
    up.disabled = previousSiblingStart(els, cur.start, cur.level) < 0;
    down.disabled = nextSiblingStart(els, cur.end, cur.level) < 0;
    const mark = validMark(cur.headEl.dataset.type, cur.headEl.dataset.mark);
    voter.disabled = false; under.disabled = false;
    voter.classList.toggle("is-active", mark === "voter");
    under.classList.toggle("is-active", mark === "underview");
    voter.setAttribute("aria-pressed", mark === "voter" ? "true" : "false");
    under.setAttribute("aria-pressed", mark === "underview" ? "true" : "false");
  }

  function updateOutlineActiveOnly() {
    const cur = currentSection();
    const el = currentBlockEl();
    const currentId = el ? el.dataset.id : state.activeId;
    const currentHeadId = cur ? cur.headEl.dataset.id : null;
    $$(".outline-item").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.jump === currentId);
      btn.classList.toggle("is-current", btn.dataset.jump === currentHeadId);
    });
    if (cur) updateOutlineTools(cur, cur.els);
  }

  function updateOutline() {
    const list = $("#outline-list");
    if (!list) return;
    const depth = clamp(Number(settings.depth) || 4, 1, 4);
    const els = blockEls();
    const items = [];
    els.forEach((el, idx) => {
      const type = el.dataset.type;
      const level = OUTLINE_LEVELS[type];
      if (!level || level > depth) return;
      const range = sectionLevel(el) ? sectionRangeAt(els, idx) : { end: idx + 1 };
      items.push({
        id: el.dataset.id,
        type,
        level,
        text: outlinePlainText(el),
        index: idx,
        sectionEnd: range.end,
        mark: validMark(type, el.dataset.mark),
      });
    });

    const currentId = currentBlockEl() ? currentBlockEl().dataset.id : state.activeId;
    const cur = currentSection();
    const currentHeadId = cur ? cur.headEl.dataset.id : null;
    list.innerHTML = "";
    updateOutlineTools(cur, els);
    applyFoldVisibility();

    if (!items.length) {
      list.innerHTML = '<div class="outline-empty"><strong>No headings yet</strong>Use Pocket (F4), Hat (F5), Block (F6), Tag (F7), or Analytic to build the outline.</div>';
      return;
    }

    const hasChild = items.map((it) => sectionLevel({ dataset: { type: it.type } }) ? it.sectionEnd > it.index + 1 : false);
    const frag = document.createDocumentFragment();

    let hideBelowLevel = null;
    items.forEach((it, i) => {
      if (hideBelowLevel != null) {
        if (it.level > hideBelowLevel) return;
        hideBelowLevel = null;
      }
      const row = document.createElement("div");
      row.className = "outline-row";
      row.style.paddingLeft = (it.level - 1) * 12 + "px";
      const fold = document.createElement("button");
      fold.type = "button";
      fold.className = "outline-fold" + (hasChild[i] ? "" : " is-leaf");
      fold.disabled = !hasChild[i];
      fold.dataset.fold = it.id;
      fold.setAttribute("aria-label", state.folded.has(it.id) ? "Expand section" : "Collapse section");
      fold.setAttribute("aria-expanded", state.folded.has(it.id) ? "false" : "true");
      fold.textContent = state.folded.has(it.id) ? "▸" : "▾";
      fold.title = state.folded.has(it.id) ? "Expand section" : "Collapse section";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "outline-item type-" + it.type + (it.id === currentId ? " is-active" : "") + (it.id === currentHeadId ? " is-current" : "");
      btn.dataset.jump = it.id;
      btn.title = it.text || TYPE_META[it.type].label;
      const badge = document.createElement("span");
      badge.className = "outline-badge";
      badge.textContent = TYPE_META[it.type].short;
      const text = document.createElement("span");
      text.className = "outline-text";
      text.textContent = it.text || TYPE_META[it.type].label;
      btn.appendChild(badge);
      btn.appendChild(text);
      if (it.mark) {
        const markEl = document.createElement("span");
        markEl.className = "outline-mark mark-" + it.mark;
        markEl.textContent = SECTION_MARKS[it.mark];
        btn.appendChild(markEl);
      }
      row.appendChild(fold);
      row.appendChild(btn);
      frag.appendChild(row);
      if (state.folded.has(it.id) && hasChild[i]) hideBelowLevel = it.level;
    });
    list.appendChild(frag);
  }

  function moveCurrentSection(dir) {
    if (state.view !== "editor" || !state.doc || state.readMode) return false;
    const cur = currentSection();
    if (!cur) { toast("Place the cursor in a section first."); return false; }
    const els = cur.els;
    const start = cur.start, end = cur.end, level = cur.level;
    let targetStart = -1, targetEnd = -1;
    if (dir === "up") {
      const prev = previousSiblingStart(els, start, level);
      if (prev < 0) { toast("This section is already first at its level."); return false; }
      targetStart = prev; targetEnd = start;
    } else {
      const next = nextSiblingStart(els, end, level);
      if (next < 0) { toast("This section is already last at its level."); return false; }
      targetStart = next; targetEnd = sectionRangeAt(els, next).end;
    }
    historyDebounce.flush();
    captureCurrentDoc();
    snapshotDocVersion(state.doc, "pre-move");
    const headId = cur.headEl.dataset.id;
    const curNodes = els.slice(start, end);
    const otherNodes = els.slice(targetStart, targetEnd);
    const marker = document.createComment("dd-move");
    editor.insertBefore(marker, els[Math.min(start, targetStart)]);
    if (dir === "up") {
      curNodes.forEach((n) => editor.insertBefore(n, marker));
      otherNodes.forEach((n) => editor.insertBefore(n, marker));
    } else {
      otherNodes.forEach((n) => editor.insertBefore(n, marker));
      curNodes.forEach((n) => editor.insertBefore(n, marker));
    }
    marker.remove();
    state.activeId = headId;
    pushHistory(true);
    markChanged();
    focusBlock(getBlockEl(headId), "end");
    toast(dir === "up" ? "Moved section up." : "Moved section down.");
    return true;
  }

  function toggleSectionMark(kind) {
    if (!SECTION_MARKS[kind]) return false;
    if (state.view !== "editor" || !state.doc || state.readMode) return false;
    const cur = currentSection();
    if (!cur) { toast("Place the cursor in a section first."); return false; }
    historyDebounce.flush();
    const head = cur.headEl;
    const prev = validMark(head.dataset.type, head.dataset.mark);
    const label = outlinePlainText(head).slice(0, 40) || TYPE_META[head.dataset.type].label;
    if (prev === kind) {
      head.removeAttribute("data-mark");
      pushHistory(true);
      markChanged();
      toast("Removed the mark from “" + label + "”.");
    } else {
      head.dataset.mark = kind;
      pushHistory(true);
      markChanged();
      toast("Marked “" + label + "” as " + (kind === "voter" ? "a voter." : "an underview."));
    }
    return true;
  }

  function jumpToBlock(id, keepOutline) {
    state.activeId = id;
    if (state.readMode) setReadMode(false);
    unfoldAncestors(id);
    const el = getBlockEl(id);
    if (!el) return;
    editorScroll.scrollTo({ top: Math.max(0, el.offsetTop - 60), behavior: "smooth" });
    focusBlock(el, "end");
    if (!keepOutline && window.innerWidth <= 980) setOutlineOpen(false);
  }

  function toggleFold(id) {
    if (state.folded.has(id)) state.folded.delete(id); else state.folded.add(id);
    saveFoldState();
    updateOutline();
  }

  function setOutlineOpen(open) {
    state.outlineOpen = !!open;
    workspace.classList.toggle("outline-open", state.outlineOpen);
    $$("#outline-toggle, #outline-toggle-mobile").forEach((b) => b.setAttribute("aria-expanded", state.outlineOpen ? "true" : "false"));
  }

  /* =========================================================
     STATUS BAR + ACTIVE BUTTONS
     ========================================================= */
  let budgetWarned = {};

  const blockStatsCache = new WeakMap();

  function blockTextStats(el) {
    const text = blockText(el);
    const cached = blockStatsCache.get(el);
    if (cached && cached.text === text) return cached;
    const trimmed = text.trim();
    let words = 0;
    if (trimmed) {
      const m = trimmed.match(/\S+/g);
      if (m) words = m.length;
    }
    const stat = { text, words, chars: trimmed.length };
    blockStatsCache.set(el, stat);
    return stat;
  }

  function docStats(els) {
    let words = 0, chars = 0;
    els.forEach((el) => {
      const stat = blockTextStats(el);
      words += stat.words;
      chars += stat.chars;
    });
    return { words, chars };
  }

  function currentSectionRange(els) {
    const LEVEL = { pocket: 1, hat: 2, block: 3 };
    const cur = currentBlockEl();
    const activeId = cur ? cur.dataset.id : state.activeId;
    let idx = els.findIndex((el) => el.dataset.id === activeId);
    if (idx < 0) idx = 0;
    let head = -1;
    for (let i = idx; i >= 0; i--) { if (LEVEL[els[i].dataset.type]) { head = i; break; } }
    if (head < 0) return null;
    const lvl = LEVEL[els[head].dataset.type];
    let end = els.length;
    for (let i = head + 1; i < els.length; i++) {
      const l = LEVEL[els[i].dataset.type];
      if (l && l <= lvl) { end = i; break; }
    }
    return {
      headId: els[head].dataset.id,
      label: (blockText(els[head]).trim() || TYPE_META[els[head].dataset.type].label).slice(0, 60),
      start: head,
      end,
    };
  }

  function updateStatus() {
    const els = blockEls();
    const stats = docStats(els);
    const words = stats.words;
    const type = currentType();
    const meta = TYPE_META[type] || TYPE_META.plain;
    const typeEl = $("#status-type");
    if (typeEl) typeEl.textContent = meta.label;
    const wEl = $("#status-words");
    if (wEl) wEl.textContent = words + " word" + (words === 1 ? "" : "s");
    const focusWordsEl = $("#focus-words");
    if (focusWordsEl) focusWordsEl.textContent = words + " word" + (words === 1 ? "" : "s");
    const cEl = $("#status-chars");
    if (cEl) cEl.textContent = stats.chars + " char" + (stats.chars === 1 ? "" : "s");
    const sEl = $("#status-section");
    if (sEl) {
      const range = currentSectionRange(els);
      const budget = docBudget(state.doc);
      if (!range) {
        sEl.hidden = true;
        sEl.textContent = "Section: —";
        sEl.classList.remove("is-over");
      } else {
        sEl.hidden = false;
        const sec = docStats(els.slice(range.start, range.end));
        let text = "Section: " + sec.words + (budget ? " / " + budget : "") + " word" + (sec.words === 1 && !budget ? "" : "s") + " · " + sec.chars + " chars";
        const over = budget > 0 && sec.words > budget;
        if (over) text += " · over by " + (sec.words - budget);
        sEl.textContent = text;
        sEl.classList.toggle("is-over", over);
        sEl.title = (over ? "Over the " + budget + "-word budget for this section: " : "Words and characters in this section: ") + range.label;
        const key = (state.doc ? state.doc.id : "") + ":" + range.headId;
        if (over) {
          if (!budgetWarned[key]) {
            budgetWarned[key] = true;
            toast("“" + range.label + "” is over its " + budget + "-word budget.");
          }
        } else if (budgetWarned[key]) {
          delete budgetWarned[key];
        }
      }
    }
    const rEl = $("#status-read");
    if (rEl) {
      const secs = Math.round((words / 150) * 60);
      const mm = Math.floor(secs / 60);
      const ss = secs % 60;
      rEl.textContent = "Read " + mm + ":" + String(ss).padStart(2, "0");
    }
    updateActiveButtons();
    updateEditorHint();
  }

  function updateEditorHint() {
    const hint = $("#editor-hint");
    if (!hint) return;
    const els = blockEls();
    const blank = els.length === 1 && !blockText(els[0]).trim() && !els[0].querySelector("mark, u, em, strong");
    hint.hidden = !(state.view === "editor" && state.doc && !state.readMode && !hintDismissed && blank);
  }

  function updateActiveButtons() {
    const type = currentType();
    $$('.rb[data-action="type"]').forEach((b) => b.classList.toggle("is-active", b.dataset.type === type));
    const condBtn = $('.rb[data-action="condense"]');
    if (condBtn) condBtn.classList.toggle("is-active", document.body.classList.contains("condensed"));
    // Marks active state based on selection.
    const sel = window.getSelection();
    let blk = currentBlockEl();
    const activeMarks = { cite: false, u: false, em: false, mark: false };
    if (sel && sel.rangeCount && blk) {
      const node = sel.anchorNode;
      Object.keys(activeMarks).forEach((k) => { activeMarks[k] = !!closestMark(node, k, blk); });
    }
    $$('.rb[data-action="mark"]').forEach((b) => {
      b.classList.toggle("is-active", !!activeMarks[b.dataset.mark]);
    });
    $$(".outline-item").forEach((btn) => {
      const id = blk ? blk.dataset.id : state.activeId;
      btn.classList.toggle("is-active", btn.dataset.jump === id);
    });
  }

  /* =========================================================
     READ MODE
     ========================================================= */
  let readFocusRaf = null;

  function applyReadSettings() {
    const scale = [100, 118, 136].includes(Number(settings.readScale)) ? Number(settings.readScale) : 100;
    document.documentElement.style.setProperty("--read-scale", (scale / 100).toFixed(2));
    document.body.classList.toggle("read-hide-marks", !!settings.readHideMarks);
    document.body.classList.toggle("read-focus-on", !!settings.readFocus);
    if (!settings.readFocus) $$(".blk", editor).forEach((el) => el.classList.remove("is-focus"));
    const focusLine = $("#read-focus-line");
    if (focusLine) focusLine.hidden = !(state.readMode && settings.readFocus);
    const tools = $("#read-tools");
    if (tools) tools.hidden = !state.readMode;
    const sizeLabel = $("#read-size-label");
    if (sizeLabel) sizeLabel.textContent = scale + "%";
    const smaller = $("#read-tool-smaller");
    if (smaller) smaller.disabled = scale <= 100;
    const bigger = $("#read-tool-bigger");
    if (bigger) bigger.disabled = scale >= 136;
    const focusBtn = $("#read-tool-focus");
    if (focusBtn) focusBtn.setAttribute("aria-pressed", settings.readFocus ? "true" : "false");
    const marksBtn = $("#read-tool-marks");
    if (marksBtn) {
      marksBtn.setAttribute("aria-pressed", settings.readHideMarks ? "true" : "false");
      const lbl = $("#read-marks-label");
      if (lbl) lbl.textContent = settings.readHideMarks ? "Show marks" : "Hide marks";
    }
    if (state.readMode) updateReadFocus();
  }

  function updateReadFocus() {
    readFocusRaf = null;
    if (!state.readMode || !settings.readFocus) return;
    const band = $("#read-focus-line");
    const rect = band && !band.hidden ? band.getBoundingClientRect() : null;
    const centerY = rect && rect.height ? rect.top + rect.height / 2 : window.innerHeight * 0.42;
    const els = $$(".blk", editor);
    let best = null;
    let bestDist = Infinity;
    els.forEach((el) => {
      if (getComputedStyle(el).display === "none") return;
      const r = el.getBoundingClientRect();
      if (r.height === 0) return;
      let dist = 0;
      if (centerY < r.top) dist = r.top - centerY;
      else if (centerY > r.bottom) dist = centerY - r.bottom;
      if (centerY >= r.top && centerY <= r.bottom) dist = -1;
      if (dist < bestDist) { bestDist = dist; best = el; }
    });
    els.forEach((el) => el.classList.toggle("is-focus", !!best && el === best && bestDist <= 120));
  }

  function scheduleReadFocus() {
    if (!state.readMode || !settings.readFocus) return;
    if (readFocusRaf != null) return;
    readFocusRaf = requestAnimationFrame(updateReadFocus);
  }

  function stepReadScale(dir) {
    const steps = [100, 118, 136];
    const idx = steps.indexOf(Number(settings.readScale));
    const next = clamp((idx < 0 ? 0 : idx) + dir, 0, steps.length - 1);
    if (steps[next] === Number(settings.readScale)) return;
    settings.readScale = steps[next];
    writeJson(KEYS.settings, settings);
    applyReadSettings();
    toast(next === 0 ? "Text size: normal" : next === 1 ? "Text size: large" : "Text size: extra large");
  }

  function toggleReadFocus() {
    settings.readFocus = !settings.readFocus;
    writeJson(KEYS.settings, settings);
    applyReadSettings();
    if (state.readMode) { scheduleReadFocus(); toast(settings.readFocus ? "Focus line on." : "Focus line off."); }
  }

  function toggleReadMarks() {
    settings.readHideMarks = !settings.readHideMarks;
    writeJson(KEYS.settings, settings);
    applyReadSettings();
    toast(settings.readHideMarks ? "Marks hidden." : "Marks shown.");
  }

  function setFocusMode(on) {
    const next = !!on && state.view === "editor" && !!state.doc;
    if (next && state.readMode) setReadMode(false);
    state.focusMode = next;
    document.body.classList.toggle("focus-mode", next);
    const bar = $("#focus-bar");
    if (bar) bar.hidden = !next;
    const btn = $("#focus-btn");
    if (btn) btn.setAttribute("aria-pressed", next ? "true" : "false");
    if (next) {
      setOutlineOpen(false);
      const el = getBlockEl(state.activeId) || blockEls()[0];
      if (el) focusBlock(el, "end");
      updateStatus();
    } else {
      updateEditorHint();
    }
    return next;
  }

  /* ---------- Read mode scroll memory (per document) ---------- */
  let readPositions = (() => {
    const raw = readJson(KEYS.readPos, {});
    const out = {};
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      Object.keys(raw).forEach((id) => {
        const n = Number(raw[id]);
        if (Number.isFinite(n) && n > 0) out[id] = n;
      });
    }
    return out;
  })();
  let readPosDocId = null;
  let readPosTimer = null;

  function saveReadPositionNow() {
    if (!state.readMode || !state.doc) return;
    const id = readPosDocId || state.doc.id;
    if (!id) return;
    const top = Math.max(0, Math.round(editorScroll.scrollTop || 0));
    if (top > 0) readPositions[id] = top; else delete readPositions[id];
    writeJson(KEYS.readPos, readPositions);
  }

  function scheduleReadPositionSave() {
    if (!state.readMode || !state.doc) return;
    clearTimeout(readPosTimer);
    readPosTimer = setTimeout(() => { readPosTimer = null; saveReadPositionNow(); }, 120);
  }

  function setReadMode(on) {
    const nextRead = !!on;
    if (state.readMode && !nextRead) {
      if (readPosTimer) { clearTimeout(readPosTimer); readPosTimer = null; }
      saveReadPositionNow();
    }
    if (nextRead && state.focusMode) setFocusMode(false);
    state.readMode = nextRead;
    document.body.classList.toggle("read-mode", state.readMode);
    $("#read-exit").hidden = !state.readMode;
    $$(".blk", editor).forEach((el) => { el.contentEditable = state.readMode ? "false" : "true"; });
    applyFoldVisibility();
    if (state.readMode) {
      setOutlineOpen(false);
      readPosDocId = state.doc ? state.doc.id : null;
      const savedTop = readPosDocId ? (Number(readPositions[readPosDocId]) || 0) : 0;
      editorScroll.scrollTop = 0;
      if (savedTop > 0) {
        const restorePos = () => {
          if (!state.readMode) return;
          const max = Math.max(0, editorScroll.scrollHeight - editorScroll.clientHeight);
          editorScroll.scrollTop = Math.min(savedTop, max);
          scheduleReadFocus();
        };
        restorePos();
        requestAnimationFrame(restorePos);
        setTimeout(restorePos, 80);
      }
    } else {
      readPosDocId = null;
      let el = getBlockEl(state.activeId) || blockEls()[0];
      if (el && el.classList.contains("is-fold-hidden")) {
        const els = blockEls();
        const idx = els.indexOf(el);
        let vis = els[0];
        for (let i = idx; i >= 0; i--) { if (!els[i].classList.contains("is-fold-hidden")) { vis = els[i]; break; } }
        el = vis;
      }
      if (el) focusBlock(el, "end");
    }
    if (!state.readMode) $$(".blk", editor).forEach((el) => el.classList.remove("is-focus"));
    applyReadSettings();
    updateEditorHint();
    if (state.readMode) scheduleReadFocus();
  }

  /* =========================================================
     DIALOGS
     ========================================================= */
  function openDialog(id) {
    const dlg = document.getElementById(id);
    if (!dlg) return;
    if (dlg.open) return;
    dlg.showModal();
  }
  function closeDialog(dlg) {
    if (dlg && dlg.open) dlg.close();
  }

  /* ---------- Find ---------- */
  let findHits = [];
  function runFind() {
    const q = ($("#find-input").value || "").trim();
    const results = $("#find-results");
    const summary = $("#find-summary");
    results.innerHTML = "";
    findHits = [];
    if (!q) {
      summary.textContent = "Type to search this document.";
      return;
    }
    const lower = q.toLowerCase();
    blockEls().forEach((el) => {
      if (findHits.length >= 80) return;
      const text = blockText(el);
      const lowerText = text.toLowerCase();
      let idx = lowerText.indexOf(lower);
      while (idx !== -1 && findHits.length < 80) {
        findHits.push({ id: el.dataset.id, type: el.dataset.type, from: idx, to: idx + q.length, text });
        idx = lowerText.indexOf(lower, idx + lower.length);
      }
    });
    if (!findHits.length) {
      summary.textContent = "No matches for “" + q + "”.";
      return;
    }
    summary.textContent = findHits.length + " match" + (findHits.length === 1 ? "" : "es") + " for “" + q + "”" + (findHits.length >= 80 ? " (showing the first 80)" : "") + ".";
    findHits.forEach((hit, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "find-result";
      btn.dataset.hit = String(i);
      const start = Math.max(0, hit.from - 40);
      const end = Math.min(hit.text.length, hit.to + 60);
      const pre = (start > 0 ? "…" : "") + hit.text.slice(start, hit.from);
      const match = hit.text.slice(hit.from, hit.to);
      const post = hit.text.slice(hit.to, end) + (end < hit.text.length ? "…" : "");
      btn.innerHTML = '<span class="find-result-badge">' + escapeHtml(TYPE_META[hit.type] ? TYPE_META[hit.type].short : "¶") + "</span>" +
        '<span class="find-result-text">' + escapeHtml(pre) + "<mark>" + escapeHtml(match) + "</mark>" + escapeHtml(post) + "</span>";
      results.appendChild(btn);
    });
  }

  const runFindDebounced = debounce(runFind, 90);

  function openFind() {
    if (state.view !== "editor") return;
    openDialog("find-dialog");
    const input = $("#find-input");
    input.value = "";
    $("#find-summary").textContent = "Type to search this document.";
    $("#find-results").innerHTML = "";
    setTimeout(() => input.focus(), 30);
  }

  /* ---------- Search across documents ---------- */
  let allSearchHits = [];
  let homeSearchHits = [];

  function collectDocSearchHits(q, maxHits, perDocMax) {
    const lower = q.toLowerCase();
    const hits = [];
    let matchedDocs = 0;
    const list = sortDocsForHome(latestDocsList());
    list.forEach((doc) => {
      if (!doc || !Array.isArray(doc.blocks) || hits.length >= maxHits) return;
      let docHits = 0;
      doc.blocks.forEach((b) => {
        if (hits.length >= maxHits || docHits >= perDocMax) return;
        const text = htmlToText((b && b.html) || "").replace(/\s+/g, " ").trim();
        if (!text) return;
        const lowerText = text.toLowerCase();
        let idx = lowerText.indexOf(lower);
        while (idx !== -1 && hits.length < maxHits && docHits < perDocMax) {
          hits.push({
            docId: doc.id,
            docTitle: doc.title || "Untitled document",
            blockId: (b && b.id) || "",
            type: TYPE_META[b && b.type] ? b.type : "plain",
            text,
            from: idx,
            to: idx + q.length,
          });
          docHits++;
          idx = lowerText.indexOf(lower, idx + lower.length);
        }
      });
      if (docHits) matchedDocs++;
    });
    return { hits, matchedDocs };
  }

  function renderDocSearchHits(container, hits, dataKey) {
    container.innerHTML = "";
    hits.forEach((hit, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "find-result allsearch-result";
      btn.dataset[dataKey] = String(i);
      const start = Math.max(0, hit.from - 44);
      const end = Math.min(hit.text.length, hit.to + 70);
      const pre = (start > 0 ? "…" : "") + hit.text.slice(start, hit.from);
      const match = hit.text.slice(hit.from, hit.to);
      const post = hit.text.slice(hit.to, end) + (end < hit.text.length ? "…" : "");
      const badge = (TYPE_META[hit.type] && TYPE_META[hit.type].short) || "¶";
      btn.innerHTML = '<span class="find-result-badge">' + escapeHtml(badge) + "</span>" +
        '<span class="allsearch-result-main"><span class="allsearch-doc">' + escapeHtml(hit.docTitle) + "</span>" +
        '<span class="find-result-text">' + escapeHtml(pre) + "<mark>" + escapeHtml(match) + "</mark>" + escapeHtml(post) + "</span></span>";
      container.appendChild(btn);
    });
  }

  function searchSummaryText(result, q, maxHits) {
    return result.hits.length + " match" + (result.hits.length === 1 ? "" : "es") + " in " + result.matchedDocs + " document" + (result.matchedDocs === 1 ? "" : "s") + " for “" + q + "”" + (result.hits.length >= maxHits ? " (showing the first " + maxHits + ")" : "") + ".";
  }

  function runAllSearch() {
    const input = $("#allsearch-input");
    const results = $("#allsearch-results");
    const summary = $("#allsearch-summary");
    if (!results || !summary) return;
    const q = ((input && input.value) || "").trim();
    results.innerHTML = "";
    allSearchHits = [];
    if (!q) { summary.textContent = "Type to search every saved document."; return; }
    const found = collectDocSearchHits(q, 60, 6);
    allSearchHits = found.hits;
    if (!found.hits.length) { summary.textContent = "No matches for “" + q + "” in your saved documents."; return; }
    summary.textContent = searchSummaryText(found, q, 60);
    renderDocSearchHits(results, found.hits, "allsearchHit");
  }

  function runHomeSearch() {
    const input = $("#home-search-input");
    const results = $("#home-search-results");
    const summary = $("#home-search-summary");
    if (!input || !results || !summary) return;
    const q = (input.value || "").trim();
    results.innerHTML = "";
    homeSearchHits = [];
    if (!q) {
      summary.textContent = "Search text and headings in every saved document.";
      return;
    }
    const found = collectDocSearchHits(q, 60, 6);
    homeSearchHits = found.hits;
    if (!found.hits.length) {
      summary.textContent = "No matches for “" + q + "” in your saved documents.";
      return;
    }
    summary.textContent = searchSummaryText(found, q, 60);
    renderDocSearchHits(results, found.hits, "homeSearchHit");
  }

  const runHomeSearchDebounced = debounce(runHomeSearch, 90);

  function openAllSearch() {
    openDialog("allsearch-dialog");
    const input = $("#allsearch-input");
    if (input) input.value = "";
    const summary = $("#allsearch-summary");
    if (summary) summary.textContent = "Type to search every saved document.";
    const results = $("#allsearch-results");
    if (results) results.innerHTML = "";
    allSearchHits = [];
    setTimeout(() => { if (input) input.focus(); }, 30);
  }

  function selectMatchInBlock(el, query) {
    const q = String(query || "").toLowerCase();
    if (!el || !q) return false;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const text = node.nodeValue || "";
      const idx = text.toLowerCase().indexOf(q);
      if (idx === -1) continue;
      const range = document.createRange();
      range.setStart(node, idx);
      range.setEnd(node, Math.min(node.length, idx + q.length));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      return true;
    }
    return false;
  }

  function openDocAtMatch(docId, blockId, query) {
    closeDialog($("#allsearch-dialog"));
    const jump = () => {
      const q = String(query || "").toLowerCase();
      let el = blockId ? getBlockEl(blockId) : null;
      if (!el && q) el = blockEls().find((x) => blockText(x).toLowerCase().includes(q));
      if (!el) el = blockEls()[0];
      if (!el) return;
      if (state.readMode) setReadMode(false);
      state.activeId = el.dataset.id;
      editorScroll.scrollTo({ top: Math.max(0, el.offsetTop - 70), behavior: "auto" });
      focusBlock(el, "end");
      if (query) selectMatchInBlock(el, query);
    };
    if (state.view === "editor" && state.doc && state.doc.id === docId) { jump(); return; }
    if (state.view === "editor" && state.doc) { autosave.flush(); flushSave("leave"); }
    const latest = readLatestDocs();
    const stored = latest.find((x) => x && x.id === docId);
    const local = docs.find((x) => x && x.id === docId);
    const d = stored || local;
    if (!d) { toast("That document is no longer there.", true); return; }
    docs = stored ? latest : (latest.length ? latest.concat([local]) : [local]);
    openDoc(d);
    setTimeout(jump, 40);
  }

  /* ---------- Quick cards ---------- */
  function blocksCiteText(blocks) {
    return (blocks || [])
      .filter((b) => b && b.type === "cite")
      .map((b) => htmlToText((b && b.html) || "").replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .join(" ");
  }

  function copyPlainText(text) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (ok) => { if (settled) return; settled = true; resolve(!!ok); };
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(text).then(() => finish(true)).catch(() => finish(fallbackCopyText(text)));
          setTimeout(() => { if (!settled) finish(fallbackCopyText(text)); }, 300);
          return;
        }
      } catch (e) { /* use the fallback */ }
      finish(fallbackCopyText(text));
    });
  }

  function fallbackCopyText(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return !!ok;
    } catch (e) { return false; }
  }

  function copyCitationText(text) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) { toast("This card has no citation text to copy.", true); return; }
    copyPlainText(clean).then((ok) => {
      toast(ok ? "Citation copied." : "Could not copy the citation.", !ok);
    });
  }

  function renderQuickList() {
    ensureQuick();
    const list = $("#quick-list");
    list.innerHTML = "";
    if (!quickCards.length) {
      list.innerHTML = '<div class="quick-empty">No quick cards yet. Add one with the form.</div>';
    }
    quickCards.forEach((card) => {
      const item = document.createElement("div");
      item.className = "quick-item";
      const insertLabel = state.view === "editor" ? "Insert at cursor" : "Use in new document";
      item.innerHTML =
        "<h4>" + escapeHtml(card.name || "Untitled card") + "</h4>" +
        (card.tag ? '<p class="quick-tag">' + escapeHtml(card.tag) + "</p>" : "") +
        (card.cite ? '<p class="quick-cite">' + escapeHtml(card.cite) + "</p>" : "") +
        (card.body ? '<p class="quick-body-preview">' + escapeHtml(card.body) + "</p>" : "") +
        '<div class="quick-item-actions">' +
          '<button class="btn btn-dark" type="button" data-quick-insert="' + escapeHtml(card.id) + '">' + insertLabel + "</button>" +
          (card.cite ? '<button class="btn" type="button" data-quick-copy-cite="' + escapeHtml(card.id) + '" title="Copy the cite text">Copy citation</button>' : '') +
          '<button class="btn" type="button" data-quick-edit="' + escapeHtml(card.id) + '">Edit</button>' +
          '<button class="btn" type="button" data-quick-del="' + escapeHtml(card.id) + '">Delete</button>' +
        "</div>";
      list.appendChild(item);
    });
  }

  function resetQuickForm() {
    state.editingQuickId = null;
    $("#quick-form-title").textContent = "Add a quick card";
    $("#quick-save-btn").textContent = "Save card";
    $("#quick-name").value = "";
    $("#quick-tag").value = "";
    $("#quick-cite").value = "";
    $("#quick-body").value = "";
  }

  function fillQuickForm(card) {
    state.editingQuickId = card.id;
    $("#quick-form-title").textContent = "Edit quick card";
    $("#quick-save-btn").textContent = "Update card";
    $("#quick-name").value = card.name || "";
    $("#quick-tag").value = card.tag || "";
    $("#quick-cite").value = card.cite || "";
    $("#quick-body").value = card.body || "";
    $("#quick-name").focus();
  }

  function openQuick() {
    ensureQuick();
    renderQuickList();
    resetQuickForm();
    openDialog("quick-dialog");
  }

  function saveQuickForm() {
    const name = ($("#quick-name").value || "").trim();
    const tag = ($("#quick-tag").value || "").trim();
    const cite = ($("#quick-cite").value || "").trim();
    const body = ($("#quick-body").value || "").trim();
    if (!tag && !body) { toast("Add a tag or evidence text for this card.", true); $("#quick-tag").focus(); return; }
    if (!name) { toast("Give this quick card a name.", true); $("#quick-name").focus(); return; }
    if (state.editingQuickId) {
      const card = quickCards.find((c) => c.id === state.editingQuickId);
      if (card) {
        Object.assign(card, { name, tag, cite, body, updatedAt: Date.now() });
        toast("Quick card updated.");
      }
    } else {
      quickCards.push({ id: uid(), name, tag, cite, body, createdAt: Date.now(), updatedAt: Date.now() });
      toast("Quick card saved.");
    }
    writeJson(KEYS.quick, quickCards);
    resetQuickForm();
    renderQuickList();
    if (state.view === "home") renderHome();
  }

  /* ---------- Card library ---------- */
  let libraryQuery = "";
  let libraryActiveTag = "";
  let libraryEditingId = null;
  let librarySort = settings.librarySort === "name" ? "name" : "recent";
  let libraryFormEditingId = null;
  let libraryImportFile = "";
  let libraryImportState = { items: [], fresh: 0, dup: 0, ignored: 0, kind: "" };

  function normalizeLibraryTags(raw) {
    if (!Array.isArray(raw)) return [];
    const seen = {};
    const out = [];
    raw.forEach((tag) => {
      const name = String(tag || "").replace(/^#+/, "").replace(/\s+/g, " ").trim().slice(0, 30);
      if (!name) return;
      const key = name.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      out.push(name);
    });
    return out.slice(0, 12);
  }

  function parseLibraryTagInput(value) {
    return normalizeLibraryTags(String(value || "").split(/[,;\n]+/));
  }

  function libraryCardSignature(blocks) {
    return (blocks || []).map((b) => b.type + ":" + (b.html || "")).join("|");
  }

  function libraryCardText(card) {
    const content = (card.blocks || []).map((b) => htmlToText(b.html)).join(" ");
    return [card.name, (card.tags || []).join(" "), card.source || "", card.note || "", content].join(" ").toLowerCase();
  }

  function libraryCardKey(card) {
    return (card.blocks || []).map((b) => {
      const type = b.type === "tag" ? "t" : b.type === "cite" ? "c" : "b";
      const text = htmlToText(b.html || "").replace(/\s+/g, " ").trim().toLowerCase();
      return text ? type + ":" + text : "";
    }).filter(Boolean).join("|");
  }

  function plainWithBreaks(html) {
    const tpl = document.createElement("template");
    tpl.innerHTML = String(html || "").replace(/<br\s*\/?>/gi, "\n");
    return (tpl.content.textContent || "").replace(/\u00a0/g, " ").replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  function textToInlineHtml(text) {
    return escapeHtml(String(text || "").trim()).replace(/\r?\n/g, "<br>");
  }

  function collapseSpaces(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function persistLibrary() {
    writeJson(KEYS.library, libraryCards);
    renderLibrary();
    if (state.view === "home") renderHome();
  }

  function cardBlocksFromStart(blocks, start) {
    const allowed = ["tag", "cite", "body", "undertag", "analytic"];
    const out = [];
    for (let i = start; i < blocks.length; i++) {
      const type = blocks[i].type;
      if (i > start && (type === "tag" || type === "pocket" || type === "hat" || type === "block" || type === "plain")) break;
      if (!allowed.includes(type)) break;
      if (String(blocks[i].html || "").trim()) out.push({ type, html: blocks[i].html });
    }
    return out;
  }

  function cardsFromDocumentBlocks(blocks) {
    const out = [];
    (blocks || []).forEach((b, i) => {
      if (!b || b.type !== "tag") return;
      const cardBlocks = cardBlocksFromStart(blocks, i);
      const hasContent = cardBlocks.some((x) => x.type === "cite" || x.type === "body" || x.type === "analytic" || x.type === "undertag");
      if (cardBlocks.length && hasContent) out.push(cardBlocks);
    });
    return out;
  }

  function currentCardFromEditor() {
    if (state.view !== "editor" || !state.doc) return null;
    const blocks = captureBlocks();
    const cur = currentBlockEl();
    const activeId = cur ? cur.dataset.id : state.activeId;
    const index = blocks.findIndex((b) => b.id === activeId);
    if (index < 0) return null;
    let start = -1;
    if (blocks[index].type === "tag") {
      start = index;
    } else if (["cite", "body", "undertag", "analytic"].includes(blocks[index].type)) {
      for (let i = index - 1; i >= 0; i--) {
        const type = blocks[i].type;
        if (type === "tag") { start = i; break; }
        if (type === "pocket" || type === "hat" || type === "block" || type === "plain") break;
      }
    }
    if (start < 0) return null;
    const cardBlocks = cardBlocksFromStart(blocks, start);
    if (!cardBlocks.length) return null;
    return { blocks: cardBlocks, source: state.doc.title || "Untitled document" };
  }

  function addCardToLibrary(blocks, source, notifyExisting, initialTags, noteValue) {
    const cleanBlocks = (blocks || [])
      .filter((b) => b && TYPE_META[b.type])
      .map((b) => ({ type: b.type, html: sanitizeInline(b.html || "") }))
      .filter((b) => b.html.trim());
    if (!cleanBlocks.length) return { added: false, reason: "empty" };
    const incomingTags = normalizeLibraryTags(initialTags || []);
    const signature = libraryCardSignature(cleanBlocks);
    const incomingKey = libraryCardKey({ blocks: cleanBlocks });
    const existing = libraryCards.find((c) => libraryCardSignature(c.blocks) === signature || (incomingKey && libraryCardKey(c) === incomingKey));
    if (existing) {
      let updated = false;
      if (incomingTags.length) {
        const merged = normalizeLibraryTags(existing.tags.concat(incomingTags));
        if (merged.length !== existing.tags.length) {
          existing.tags = merged;
          existing.updatedAt = Date.now();
          updated = true;
        }
      }
      if (notifyExisting && !updated) toast("That card is already in the library.");
      return { added: false, updated, existing };
    }
    const tagBlock = cleanBlocks.find((b) => b.type === "tag");
    const fallbackBlock = cleanBlocks.find((b) => b.type === "cite" || b.type === "body" || b.type === "analytic");
    const name = (tagBlock ? htmlToText(tagBlock.html) : fallbackBlock ? htmlToText(fallbackBlock.html) : "Untitled card")
      .replace(/\s+/g, " ").trim().slice(0, 80) || "Untitled card";
    const now = Date.now();
    const card = {
      id: "card-" + uid(),
      name,
      tags: incomingTags,
      blocks: cleanBlocks,
      source: String(source || "").trim().slice(0, 120),
      note: String(noteValue || "").trim().slice(0, 1000),
      createdAt: now,
      updatedAt: now,
    };
    libraryCards.unshift(card);
    return { added: true, card };
  }

  function saveCurrentCardToLibrary() {
    if (state.view !== "editor" || !state.doc) {
      toast("Open a document and put the cursor in a card first.", true);
      return;
    }
    const context = currentCardFromEditor();
    if (!context) {
      toast("Put the cursor in a Tag, Cite, or Evidence block to save that card.", true);
      return;
    }
    const res = addCardToLibrary(context.blocks, context.source, true);
    if (!res.added) return;
    libraryEditingId = res.card.id;
    writeJson(KEYS.library, libraryCards);
    renderLibrary();
    if (state.view === "home") renderHome();
    toast("Saved “" + res.card.name + "” to the library.");
  }

  function scanDocumentsToLibrary() {
    if (state.view === "editor" && state.doc) { autosave.flush(); flushSave(); }
    const found = [];
    (docs || []).forEach((doc) => {
      const blocks = doc && Array.isArray(doc.blocks) ? doc.blocks : [];
      cardsFromDocumentBlocks(blocks).forEach((cardBlocks) => {
        found.push({ blocks: cardBlocks, source: doc.title || "Untitled document" });
      });
    });
    let added = 0;
    found.forEach((item) => { if (addCardToLibrary(item.blocks, item.source, false).added) added++; });
    if (added) writeJson(KEYS.library, libraryCards);
    renderLibrary();
    if (state.view === "home") renderHome();
    if (added) toast("Added " + added + " card" + (added === 1 ? "" : "s") + " from your documents.");
    else if (found.length) toast("All cards from your documents are already in the library.");
    else toast("No complete cards were found in your documents.");
  }

  /* ---------- OpenCaseList import ---------- */
  function looksLikeCiteLine(line) {
    const s = String(line || "").trim();
    if (!s || s.length > 600) return false;
    if (/^[A-Z][A-Za-z'’.-]+(?:\s+[A-Z][A-Za-z'’.-]+){0,4},?\s+(?:19|20)\d{2}\b/.test(s)) return true;
    return /\b(?:19|20)\d{2}\b/.test(s) && /(journal|university|press|report|institute|professor|policy|review|http|www|\.org|\.edu|\.com)/i.test(s);
  }

  function parseOpenCaseListText(raw) {
    const clean = String(raw || "").replace(/\r\n?/g, "\n").replace(/\u00a0/g, " ").trim();
    if (!clean) return [];
    const groups = clean.split(/\n\s*\n+/).map((g) => g.trim()).filter(Boolean);
    const cards = [];
    groups.forEach((group) => {
      const lines = group.split("\n").map((l) => l.trim()).filter(Boolean);
      if (!lines.length) return;
      let tagText = "";
      const citeLines = [];
      const bodyLines = [];
      let sawLabel = false;
      lines.forEach((line) => {
        const match = line.match(/^(tag|cite|citation|evidence|body|card text)\s*[:\-]\s*(.*)$/i);
        if (match) {
          sawLabel = true;
          const key = match[1].toLowerCase();
          const rest = match[2].trim();
          if (key === "tag") {
            if (rest) tagText = (tagText ? tagText + " " : "") + rest;
          } else if (key === "cite" || key === "citation") {
            if (rest) citeLines.push(rest);
          } else if (rest) {
            bodyLines.push(rest);
          }
          return;
        }
        if (sawLabel) bodyLines.push(line);
      });
      if (!sawLabel) {
        tagText = lines[0];
        const citeIndex = lines.findIndex((line, i) => i > 0 && looksLikeCiteLine(line));
        if (citeIndex > 0) {
          tagText = lines.slice(0, citeIndex).join(" ");
          citeLines.push(lines[citeIndex]);
          bodyLines.push(...lines.slice(citeIndex + 1));
        } else {
          bodyLines.push(...lines.slice(1));
        }
      }
      const blocks = [];
      if (tagText.trim()) blocks.push({ type: "tag", html: escapeHtml(tagText.trim()) });
      if (citeLines.length) blocks.push({ type: "cite", html: escapeHtml(citeLines.join(" ").trim()) });
      bodyLines.filter((l) => l.trim()).forEach((line, i) => {
        blocks.push({ type: i === 0 ? "body" : "plain", html: escapeHtml(line.trim()) });
      });
      if (blocks.length) cards.push(blocks);
    });
    return cards;
  }

  function hasCardEvidence(blocks) {
    return (blocks || []).some((b) => b && ["body", "analytic", "undertag"].includes(b.type) && htmlToText(b.html || "").trim());
  }

  function cardLeadKey(blocks) {
    return (blocks || [])
      .filter((b) => b && (b.type === "tag" || b.type === "cite"))
      .map((b) => b.type + ":" + htmlToText(b.html || "").replace(/\s+/g, " ").trim().toLowerCase())
      .join("|");
  }

  function importOpenCaseListCards(cardBlockSets, sourceLabel) {
    let added = 0;
    let updated = 0;
    let found = 0;
    const source = sourceLabel || "OpenCaseList";
    cardBlockSets.forEach((blocks) => {
      // Upgrade an old incomplete card from the same source (tag and cite only) with the full card.
      if (hasCardEvidence(blocks)) {
        const key = cardLeadKey(blocks);
        const incomplete = key && libraryCards.find((c) => c.source === source && !hasCardEvidence(c.blocks) && cardLeadKey(c.blocks) === key);
        if (incomplete) {
          const cleanBlocks = (blocks || [])
            .filter((b) => b && TYPE_META[b.type])
            .map((b) => ({ type: b.type, html: sanitizeInline(b.html || "") }))
            .filter((b) => b.html.trim());
          if (cleanBlocks.length) {
            incomplete.blocks = cleanBlocks;
            incomplete.tags = normalizeLibraryTags(incomplete.tags.concat(["OpenCaseList"]));
            incomplete.updatedAt = Date.now();
            updated++;
            found++;
            return;
          }
        }
      }
      const res = addCardToLibrary(blocks, source, false, ["OpenCaseList"]);
      if (res.added) { added++; found++; }
      else if (res.updated) { updated++; found++; }
      else if (res.existing) found++;
    });
    if (added || updated) writeJson(KEYS.library, libraryCards);
    if (added || updated) {
      renderLibrary();
      if (state.view === "home") renderHome();
    }
    return { added, updated, found };
  }

  function importOpenCaseListText(text, sourceLabel) {
    const cards = parseOpenCaseListText(text);
    if (!cards.length) {
      toast("No card text was found. Put Tag, Cite, and Evidence together for each card.", true);
      return { added: 0, updated: 0, found: 0 };
    }
    const res = importOpenCaseListCards(cards, sourceLabel || "OpenCaseList paste");
    if (res.added) toast("Added " + res.added + " OpenCaseList card" + (res.added === 1 ? "" : "s") + ".");
    else if (res.found) toast("Those OpenCaseList cards are already in the library.");
    return res;
  }

  async function importOpenCaseListFiles(files) {
    const list = Array.from(files || []);
    if (!list.length) return { added: 0, updated: 0, failed: 0 };
    if (!window.DocxTool) { toast("The Word reader is not loaded.", true); return { added: 0, updated: 0, failed: list.length }; }
    toast("Reading OpenCaseList file" + (list.length === 1 ? "" : "s") + "…");
    let added = 0;
    let updated = 0;
    let found = 0;
    let failed = 0;
    for (const file of list) {
      try {
        const data = await window.DocxTool.importDocx(await file.arrayBuffer());
        const cardSets = cardsFromDocumentBlocks(data.blocks || []);
        const title = (file.name || data.title || "OpenCaseList file").replace(/\.docx$/i, "");
        const res = importOpenCaseListCards(cardSets, title);
        added += res.added;
        updated += res.updated;
        found += res.found;
      } catch (err) {
        failed++;
      }
    }
    renderLibrary();
    if (!found && failed) toast("Those files could not be read as Word .docx cases.", true);
    else if (added) toast("Added " + added + " card" + (added === 1 ? "" : "s") + " from OpenCaseList" + (failed ? " (" + failed + " file" + (failed === 1 ? "" : "s") + " could not be read)" : "") + ".");
    else if (found) toast("Those OpenCaseList cards are already in the library.");
    else toast("No complete cards were found in those OpenCaseList files.", true);
    return { added, updated, found, failed };
  }

  function buildOclBookmarklet() {
    const base = location.protocol === "http:" || location.protocol === "https:" ? location.origin + location.pathname : "https://debatedesk-uoei9w.freebuff.site/";
    const js = "(function(){var s=window.getSelection?window.getSelection().toString().trim():'';if(!s)s=(prompt('Paste OpenCaseList card text (Tag, Cite, Evidence)')||'').trim();if(!s){alert('Select cards on OpenCaseList first.');return;}if(s.length>120000){alert('That selection is too large. Copy the text and paste it in DebateDesk instead.');return;}var b=btoa(unescape(encodeURIComponent(s)));window.open('" + base + "?ocl='+encodeURIComponent(b),'_blank');})();";
    return "javascript:" + js;
  }

  function setupOclBookmarklet() {
    const link = $("#ocl-bookmarklet");
    if (link) link.setAttribute("href", buildOclBookmarklet());
  }

  function decodeOclParam(value) {
    const binary = atob(String(value || ""));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  /* ---------- Manual card editor ---------- */
  function openLibraryCardForm(card) {
    const panel = $("#library-edit-panel");
    if (!panel) return;
    const importPanel = $("#libimport-panel");
    if (importPanel) importPanel.hidden = true;
    libraryFormEditingId = card ? card.id : null;
    const pick = (type) => card ? (card.blocks || []).filter((b) => b.type === type).map((b) => plainWithBreaks(b.html)).filter(Boolean).join("\n\n") : "";
    const tagEl = $("#lib-tag"), citeEl = $("#lib-cite"), bodyEl = $("#lib-body"), noteEl = $("#lib-note"), tagsEl = $("#lib-tags"), errEl = $("#lib-form-error");
    if (tagEl) tagEl.value = card ? collapseSpaces(pick("tag")) : "";
    if (citeEl) citeEl.value = card ? collapseSpaces(pick("cite")) : "";
    if (bodyEl) bodyEl.value = card ? pick("body") : "";
    if (noteEl) noteEl.value = card ? (card.note || "") : "";
    if (tagsEl) tagsEl.value = card ? (card.tags || []).join(", ") : "";
    if (errEl) { errEl.hidden = true; errEl.textContent = ""; }
    const title = $("#library-edit-title");
    if (title) title.textContent = card ? "Edit card" : "Add a card";
    panel.hidden = false;
    if (panel.scrollIntoView) { try { panel.scrollIntoView({ block: "nearest" }); } catch (e) { /* ignore */ } }
    setTimeout(() => { const el = $("#lib-tag"); if (el && !panel.hidden) el.focus(); }, 30);
  }

  function closeLibraryCardForm() {
    const panel = $("#library-edit-panel");
    if (panel) panel.hidden = true;
    libraryFormEditingId = null;
    const form = $("#library-card-form");
    if (form) form.reset();
    const errEl = $("#lib-form-error");
    if (errEl) { errEl.hidden = true; errEl.textContent = ""; }
  }

  function saveLibraryCardFromForm() {
    const errEl = $("#lib-form-error");
    const showErr = (msg) => { if (errEl) { errEl.textContent = msg; errEl.hidden = !msg; } };
    const tag = collapseSpaces($("#lib-tag").value);
    const cite = collapseSpaces($("#lib-cite").value);
    const bodyText = String($("#lib-body").value || "").trim();
    const note = String($("#lib-note").value || "").trim().slice(0, 1000);
    const tags = parseLibraryTagInput($("#lib-tags").value);
    if (!tag) { showErr("Add a tag. It is the short claim the card proves."); const el = $("#lib-tag"); if (el) el.focus(); return; }
    if (!cite && !bodyText) { showErr("Add a cite or evidence text."); const el = $("#lib-cite"); if (el) el.focus(); return; }
    const blocks = [{ type: "tag", html: escapeHtml(tag) }];
    if (cite) blocks.push({ type: "cite", html: escapeHtml(cite) });
    if (bodyText) blocks.push({ type: "body", html: textToInlineHtml(bodyText) });
    if (libraryFormEditingId) {
      const card = libraryCards.find((c) => c.id === libraryFormEditingId);
      if (!card) { showErr("That card is no longer in the library."); return; }
      const extras = (card.blocks || []).filter((b) => b.type === "analytic" || b.type === "undertag")
        .map((b) => ({ type: b.type, html: sanitizeInline(b.html || "") })).filter((b) => htmlToText(b.html).trim());
      card.blocks = blocks.concat(extras);
      card.name = tag.slice(0, 80) || "Untitled card";
      card.note = note;
      card.tags = tags;
      card.updatedAt = Date.now();
      persistLibrary();
      closeLibraryCardForm();
      toast("Card saved.");
    } else {
      const res = addCardToLibrary(blocks, "", false, tags, note);
      if (!res.added) {
        showErr(res.existing ? "That card is already in the library. Edit the existing card instead." : "Add a cite or evidence text.");
        return;
      }
      persistLibrary();
      closeLibraryCardForm();
      toast("Card added to the library.");
    }
  }

  /* ---------- Import cards (CSV, plain text, library .ddoc) ---------- */
  function parseCsvRows(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;
    const s = String(text || "").replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (inQuotes) {
        if (ch === '"') {
          if (s[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
        } else field += ch;
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field); field = "";
      } else if (ch === "\n") {
        row.push(field); rows.push(row); row = []; field = "";
      } else {
        field += ch;
      }
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    return rows.map((r) => r.map((c) => String(c).trim())).filter((r) => r.some((c) => c));
  }

  function importItemFromFields(tag, cite, body, note, tagsValue, source, nameValue, presetBlocks) {
    let blocks = [];
    if (Array.isArray(presetBlocks) && presetBlocks.length) {
      blocks = presetBlocks.filter((b) => b && TYPE_META[b.type])
        .map((b) => ({ type: b.type, html: sanitizeInline(b.html || "") }))
        .filter((b) => htmlToText(b.html).trim());
    } else {
      const cleanTag = collapseSpaces(tag);
      const cleanCite = collapseSpaces(cite);
      const cleanBody = String(body || "").trim();
      if (cleanTag) blocks.push({ type: "tag", html: escapeHtml(cleanTag) });
      if (cleanCite) blocks.push({ type: "cite", html: escapeHtml(cleanCite) });
      if (cleanBody) blocks.push({ type: "body", html: textToInlineHtml(cleanBody) });
    }
    const tagBlock = blocks.find((b) => b.type === "tag" && htmlToText(b.html).trim());
    const hasContent = blocks.some((b) => ["cite", "body", "analytic", "undertag"].includes(b.type) && htmlToText(b.html).trim());
    if (!tagBlock || !hasContent) return null;
    const tagText = collapseSpaces(htmlToText(tagBlock.html));
    const tagSource = Array.isArray(tagsValue) ? tagsValue.join("; ") : tagsValue;
    return {
      name: String(nameValue || tagText || "Imported card").trim().slice(0, 80),
      tags: parseLibraryTagInput(tagSource || ""),
      note: String(note || "").trim().slice(0, 1000),
      source: String(source || "").trim().slice(0, 120),
      blocks,
    };
  }

  function parseImportInput(raw, fileName) {
    const text = String(raw || "").replace(/^\ufeff/, "").trim();
    const result = { items: [], ignored: 0, kind: "text" };
    if (!text) return result;
    const fname = String(fileName || "").toLowerCase();
    // A library file exported from DebateDesk (JSON).
    if (/^[\[{]/.test(text)) {
      let data = null;
      try { data = JSON.parse(text); } catch (e) { data = null; }
      if (data && typeof data === "object") {
        const list = Array.isArray(data) ? data : (Array.isArray(data.cards) ? data.cards : null);
        if (list) {
          const sourceLabel = fileName || "Imported library";
          list.forEach((c) => {
            if (!c || typeof c !== "object") { result.ignored++; return; }
            const it = importItemFromFields(c.tag, c.cite, c.body != null ? c.body : c.evidence, c.note, Array.isArray(c.tags) ? c.tags.join("; ") : c.tags, c.source != null && c.source !== "" ? c.source : sourceLabel, c.name, Array.isArray(c.blocks) ? c.blocks : null);
            if (it) result.items.push(it); else result.ignored++;
          });
          result.kind = "library";
          return result;
        }
      }
    }
    const lines = text.replace(/\r\n?/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return result;
    const first = lines[0];
    const headerCells = parseCsvRows(first)[0] || [];
    const headerMap = {};
    headerCells.forEach((cell, i) => {
      const key = cell.toLowerCase().replace(/[^a-z]/g, "");
      if (["tag", "name", "cite", "citation", "body", "evidence", "text", "note", "notes", "tags", "source"].includes(key) && headerMap[key] === undefined) headerMap[key] = i;
    });
    const hasHeader = headerMap.tag !== undefined && (headerMap.cite !== undefined || headerMap.citation !== undefined || headerMap.body !== undefined || headerMap.evidence !== undefined) && !first.includes("|");
    const csvLike = hasHeader || fname.endsWith(".csv") || fname.endsWith(".tsv") || (lines.every((l) => l.includes(",") || l.includes("\t")) && lines.some((l) => l.split(",").length >= 3 && !l.includes("|")));
    if (csvLike) {
      const rows = parseCsvRows(text);
      const start = hasHeader ? 1 : 0;
      rows.slice(start).forEach((cols) => {
        if (!cols.some((c) => c)) return;
        let tag, cite, body, note, tags, name;
        if (hasHeader) {
          const at = (k) => (headerMap[k] !== undefined ? cols[headerMap[k]] || "" : "");
          tag = at("tag");
          cite = at("cite") || at("citation");
          body = at("body") || at("evidence") || at("text");
          note = at("note") || at("notes");
          tags = at("tags");
          name = at("name");
        } else {
          tag = cols[0] || ""; cite = cols[1] || ""; body = cols[2] || ""; note = cols[3] || ""; tags = cols[4] || "";
        }
        const it = importItemFromFields(tag, cite, body, note, tags, fileName || "CSV import", name, null);
        if (it) result.items.push(it); else result.ignored++;
      });
      result.kind = "csv";
      return result;
    }
    // Plain text: one card per line as "Tag | Cite | Body" (or tab or comma separated).
    lines.forEach((line) => {
      let parts;
      if (line.includes("|")) parts = line.split("|");
      else if (line.includes("\t")) parts = line.split("\t");
      else {
        const commaRow = parseCsvRows(line)[0];
        if (commaRow && commaRow.length >= 3) parts = commaRow;
        else { result.ignored++; return; }
      }
      parts = parts.map((p) => String(p).trim());
      const it = importItemFromFields(parts[0], parts[1], parts[2] || "", parts[3] || "", parts[4] || "", fileName || "Text import", "", null);
      if (it) result.items.push(it); else result.ignored++;
    });
    return result;
  }

  function computeLibraryImport() {
    const ta = $("#libimport-text");
    const parsed = parseImportInput(ta ? ta.value : "", libraryImportFile);
    const existing = new Set(libraryCards.map(libraryCardKey));
    const seen = new Set();
    const items = [];
    let fresh = 0, dup = 0;
    parsed.items.forEach((it) => {
      const key = libraryCardKey(it);
      if (existing.has(key) || seen.has(key)) {
        dup++;
        items.push(Object.assign({}, it, { duplicate: true }));
      } else {
        seen.add(key);
        fresh++;
        items.push(Object.assign({}, it, { duplicate: false }));
      }
    });
    libraryImportState = { items, fresh, dup, ignored: parsed.ignored, kind: parsed.kind };
    renderLibraryImportPreview();
  }

  function renderLibraryImportPreview() {
    const box = $("#libimport-preview");
    const btn = $("#libimport-apply");
    if (!box) return;
    const st = libraryImportState;
    if (btn) btn.disabled = !(st && st.fresh > 0);
    if (!st || (!st.items.length && !st.ignored)) {
      box.innerHTML = '<span class="hint">Paste cards or choose a file to see a preview. Each card needs a tag and a cite or body.</span>';
      return;
    }
    const parts = ["<strong>" + st.fresh + " new card" + (st.fresh === 1 ? "" : "s") + "</strong>"];
    parts.push(st.dup + " duplicate" + (st.dup === 1 ? "" : "s") + " skipped");
    if (st.ignored) parts.push(st.ignored + " row" + (st.ignored === 1 ? "" : "s") + " skipped (need a tag and a cite or body)");
    const sample = st.items.filter((i) => !i.duplicate).slice(0, 4).map((i) => escapeHtml(i.name));
    box.innerHTML = '<div class="libimport-summary">' + parts.join(" · ") + "</div>" +
      (sample.length ? '<div class="hint">New: ' + sample.join("; ") + (st.fresh > sample.length ? " …" : "") + "</div>" : "");
  }

  function applyLibraryImport() {
    const st = libraryImportState;
    if (!st || !st.items.length) return;
    const existing = new Set(libraryCards.map(libraryCardKey));
    let added = 0, dup = 0;
    st.items.forEach((it) => {
      const key = libraryCardKey(it);
      if (existing.has(key)) { dup++; return; }
      const res = addCardToLibrary(it.blocks, it.source, false, it.tags, it.note);
      if (res.added) { added++; existing.add(key); }
      else if (res.existing) dup++;
    });
    const ta = $("#libimport-text");
    if (ta) ta.value = "";
    libraryImportFile = "";
    computeLibraryImport();
    if (added) {
      persistLibrary();
      const panel = $("#libimport-panel");
      if (panel) panel.hidden = true;
      toast("Added " + added + " card" + (added === 1 ? "" : "s") + " to the library" + (dup ? " (" + dup + " duplicate" + (dup === 1 ? "" : "s") + " skipped)" : "") + ".");
    } else {
      renderLibrary();
      toast("Those cards are already in the library.");
    }
  }

  /* ---------- Export library ---------- */
  function csvEscape(value) {
    const s = String(value == null ? "" : value);
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function libraryCardToCsvRow(card) {
    const blocks = card.blocks || [];
    const pick = (type) => blocks.filter((b) => b.type === type).map((b) => plainWithBreaks(b.html)).filter(Boolean).join("\n\n");
    const body = blocks.filter((b) => ["body", "analytic", "undertag"].includes(b.type)).map((b) => plainWithBreaks(b.html)).filter(Boolean).join("\n\n");
    return [pick("tag"), pick("cite"), body, card.note || "", (card.tags || []).join("; "), card.source || ""].map(csvEscape).join(",");
  }

  function exportLibraryCsv() {
    if (!libraryCards.length) { toast("The card library is empty.", true); return; }
    const header = ["tag", "cite", "body", "note", "tags", "source"].join(",");
    const csv = "\ufeff" + [header].concat(libraryCards.map(libraryCardToCsvRow)).join("\r\n") + "\r\n";
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "DebateDesk-card-library.csv");
    toast("Exported " + libraryCards.length + " card" + (libraryCards.length === 1 ? "" : "s") + " as CSV.");
  }

  function exportLibraryDdoc() {
    if (!libraryCards.length) { toast("The card library is empty.", true); return; }
    const payload = {
      format: "debatedesk-library",
      version: 1,
      name: "DebateDesk card library",
      exportedAt: new Date().toISOString(),
      cards: libraryCards.map((c) => ({
        id: c.id,
        starred: !!c.starred,
        name: c.name,
        tags: c.tags || [],
        note: c.note || "",
        source: c.source || "",
        blocks: (c.blocks || []).map((b) => ({ type: b.type, html: sanitizeInline(b.html || "") })),
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      })),
    };
    downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), "DebateDesk-card-library.ddoc");
    toast("Exported " + libraryCards.length + " card" + (libraryCards.length === 1 ? "" : "s") + " for a teammate.");
  }

  function removeLibraryTag(id, tag) {
    const card = libraryCards.find((c) => c.id === id);
    if (!card) return;
    const key = String(tag || "").toLowerCase();
    card.tags = card.tags.filter((t) => t.toLowerCase() !== key);
    card.updatedAt = Date.now();
    writeJson(KEYS.library, libraryCards);
    renderLibrary();
  }

  function deleteLibraryCard(id) {
    const card = libraryCards.find((c) => c.id === id);
    askConfirm("Delete this library card?", "“" + ((card && card.name) || "Untitled card") + "” will be removed from the card library. Your documents stay the same.", "Delete").then((ok) => {
      if (!ok) return;
      libraryCards = libraryCards.filter((c) => c.id !== id);
      libraryEditingId = null;
      if (libraryFormEditingId === id) closeLibraryCardForm();
      persistLibrary();
      const ip = $("#libimport-panel");
      if (ip && !ip.hidden) computeLibraryImport();
      toast("Library card deleted.");
    });
  }

  function insertLibraryCard(card) {
    if (!card) return;
    const blocks = (card.blocks || []).map((b) => ({ type: TYPE_META[b.type] ? b.type : "plain", html: sanitizeInline(b.html || "") })).filter((b) => b.html.trim());
    if (!blocks.length) { toast("This library card is empty.", true); return; }
    if (state.view === "editor" && state.doc) {
      if (state.readMode) setReadMode(false);
      const cur = currentBlockEl();
      let anchor = cur || getBlockEl(state.activeId) || blockEls()[blockEls().length - 1];
      const newEls = blocks.map((b) => makeNewBlock(b.type, b.html));
      if (anchor && anchor.dataset.type === "plain" && !blockText(anchor).trim()) {
        if (blockEls().length === 1) {
          editor.replaceChildren(...newEls);
        } else {
          const prev = anchor.previousElementSibling;
          anchor.remove();
          anchor = prev;
          if (anchor) { let curEl = anchor; newEls.forEach((n) => { curEl.after(n); curEl = n; }); }
          else editor.replaceChildren(...newEls);
        }
      } else if (!anchor) {
        editor.replaceChildren(...newEls);
      } else {
        let curEl = anchor;
        newEls.forEach((n) => { curEl.after(n); curEl = n; });
      }
      const last = newEls[newEls.length - 1];
      state.activeId = last.dataset.id;
      pushHistory(true);
      markChanged();
      focusBlock(last, "end");
      toast("Inserted “" + card.name + "”.");
    } else {
      const d = newDoc(card.name || "Library card", blocks);
      d.depth = 4;
      openDoc(d);
      toast("Created a document from “" + card.name + "”.");
    }
  }

  function libraryFilteredCards() {
    const tokens = libraryQuery.toLowerCase().split(/\s+/).filter(Boolean);
    return libraryCards.filter((card) => {
      if (libraryActiveTag === "__starred__" && !card.starred) return false;
      if (libraryActiveTag && libraryActiveTag !== "__starred__" && !card.tags.some((t) => t.toLowerCase() === libraryActiveTag.toLowerCase())) return false;
      if (!tokens.length) return true;
      const text = libraryCardText(card);
      return tokens.every((token) => text.includes(token));
    }).sort((a, b) => librarySort === "name"
      ? ((a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" }) || ((b.updatedAt || 0) - (a.updatedAt || 0)))
      : librarySort === "words" ? (wordCount(b.blocks) - wordCount(a.blocks) || (b.updatedAt || 0) - (a.updatedAt || 0))
      : librarySort === "starred" ? (Number(!!b.starred) - Number(!!a.starred) || (b.updatedAt || 0) - (a.updatedAt || 0))
      : (b.createdAt || 0) - (a.createdAt || 0));
  }

  function renderLibrary() {
    const list = $("#library-list");
    if (!list) return;
    const filter = $("#library-tag-filter");
    const status = $("#library-status");
    const saveBtn = $("#library-save-btn");
    if (saveBtn) saveBtn.disabled = !(state.view === "editor" && state.doc);
    const tagCounts = new Map();
    const tagLabels = [];
    libraryCards.forEach((card) => {
      card.tags.forEach((tag) => {
        const key = tag.toLowerCase();
        if (!tagCounts.has(key)) { tagCounts.set(key, { label: tag, count: 0 }); tagLabels.push(tag); }
        tagCounts.get(key).count++;
      });
    });
    if (libraryActiveTag && libraryActiveTag !== "__starred__" && !tagCounts.has(libraryActiveTag.toLowerCase())) libraryActiveTag = "";
    if (filter) {
      filter.innerHTML = "";
      const allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = "library-filter-chip" + (!libraryActiveTag ? " is-active" : "");
      allBtn.dataset.libraryFilter = "";
      allBtn.textContent = "All (" + libraryCards.length + ")";
      filter.appendChild(allBtn);
      const starredBtn = document.createElement("button");
      starredBtn.type = "button";
      starredBtn.className = "library-filter-chip" + (libraryActiveTag === "__starred__" ? " is-active" : "");
      starredBtn.dataset.libraryFilter = "__starred__";
      starredBtn.textContent = "★ Starred (" + libraryCards.filter((c) => c.starred).length + ")";
      filter.appendChild(starredBtn);
      tagLabels.forEach((label) => {
        const key = label.toLowerCase();
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "library-filter-chip" + (libraryActiveTag !== "__starred__" && libraryActiveTag.toLowerCase() === key ? " is-active" : "");
        btn.dataset.libraryFilter = label;
        btn.textContent = label + " (" + tagCounts.get(key).count + ")";
        filter.appendChild(btn);
      });
    }
    const cards = libraryFilteredCards();
    if (status) {
      status.textContent = !libraryCards.length ? "" : cards.length === libraryCards.length
        ? libraryCards.length + " saved card" + (libraryCards.length === 1 ? "" : "s")
        : cards.length + " of " + libraryCards.length + " cards shown";
    }
    list.innerHTML = "";
    if (!libraryCards.length) {
      list.innerHTML = '<div class="quick-empty"><strong>No saved cards yet</strong><br>Click “Add card” to write one by hand, import a CSV or text file, or open a document and click “Save current card”. You can also click “Add cards from documents” to collect cards from all your files.</div>';
      return;
    }
    if (!cards.length) {
      list.innerHTML = '<div class="quick-empty">No cards match this search or tag.</div>';
      return;
    }
    const insertLabel = state.view === "editor" ? "Insert at cursor" : "Use in new document";
    cards.forEach((card) => {
      const item = document.createElement("div");
      item.className = "library-item";
      const tagsHtml = card.tags.length
        ? card.tags.map((tag) => '<span class="library-tag">' + escapeHtml(tag) + '<button type="button" data-library-untag="' + escapeHtml(card.id) + '" data-tag="' + escapeHtml(tag) + '" aria-label="Remove tag ' + escapeHtml(tag) + '" title="Remove tag">×</button></span>').join("")
        : '<span class="library-tag-none">No tags yet</span>';
      const previewHtml = card.blocks.map((b) => {
        const cls = b.type === "tag" ? "library-card-tag" : b.type === "cite" ? "library-card-cite" : "library-card-body";
        return '<p class="' + cls + '">' + sanitizeInline(b.html) + "</p>";
      }).join("");
      const citeText = blocksCiteText(card.blocks);
      item.innerHTML =
        '<div class="library-item-head"><h3>' + escapeHtml(card.name) + "</h3>" +
          '<div class="library-item-actions">' +
            '<button class="btn library-star-btn' + (card.starred ? " is-starred" : "") + '" type="button" data-library-star="' + escapeHtml(card.id) + '" aria-pressed="' + (card.starred ? "true" : "false") + '" aria-label="' + (card.starred ? "Unstar " : "Star ") + escapeHtml(card.name) + '">★</button>' +
            '<button class="btn" type="button" data-library-preview="' + escapeHtml(card.id) + '" aria-expanded="false">Quick preview</button>' +
            '<button class="btn btn-dark" type="button" data-library-insert="' + escapeHtml(card.id) + '">' + insertLabel + "</button>" +
            (citeText ? '<button class="btn" type="button" data-library-copy-cite="' + escapeHtml(card.id) + '" title="Copy the cite text">Copy citation</button>' : '') +
            '<button class="btn" type="button" data-library-edit="' + escapeHtml(card.id) + '">Edit</button>' +
            '<button class="btn" type="button" data-library-del="' + escapeHtml(card.id) + '">Delete</button>' +
          "</div></div>" +
        '<div class="library-item-tags">' + tagsHtml + "</div>" +
        '<div class="library-card-preview" hidden>' + previewHtml + "</div>" +
        (card.note ? '<div class="library-card-note"><span>Note</span>' + escapeHtml(card.note) + "</div>" : "") +
        (card.source ? '<div class="library-item-meta">From ' + escapeHtml(card.source) + "</div>" : "");
      list.appendChild(item);
    });
  }

  function openLibrary() {
    libraryQuery = "";
    libraryActiveTag = "";
    libraryEditingId = null;
    librarySort = ["name", "words", "starred"].includes(settings.librarySort) ? settings.librarySort : "recent";
    libraryImportFile = "";
    libraryImportState = { items: [], fresh: 0, dup: 0, ignored: 0, kind: "" };
    const search = $("#library-search");
    if (search) search.value = "";
    const sortSel = $("#library-sort");
    if (sortSel) sortSel.value = librarySort;
    const oclPanel = $("#ocl-panel");
    if (oclPanel) oclPanel.hidden = true;
    closeLibraryCardForm();
    const importPanel = $("#libimport-panel");
    if (importPanel) importPanel.hidden = true;
    const importText = $("#libimport-text");
    if (importText) importText.value = "";
    computeLibraryImport();
    setupOclBookmarklet();
    renderLibrary();
    openDialog("library-dialog");
  }

  /* ---------- Practice quiz ---------- */
  function quizHash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }
  function plainFromHtml(html) {
    return htmlToText(html || "").replace(/\s+/g, " ").trim();
  }
  function normalizeQuizData(raw) {
    const data = { history: [], cards: {} };
    if (raw && typeof raw === "object") {
      if (Array.isArray(raw.history)) {
        data.history = raw.history.filter((h) => h && typeof h === "object" && Number(h.total) > 0).map((h) => ({
          deck: String(h.deck || "all"),
          label: String(h.label || "All decks").slice(0, 180),
          mode: ["mixed", "cite", "tag"].includes(h.mode) ? h.mode : "mixed",
          total: Math.round(Number(h.total)) || 0,
          right: clamp(Math.round(Number(h.right)) || 0, 0, Math.round(Number(h.total)) || 0),
          at: Number(h.at) || Date.now(),
        })).slice(-100);
      }
      if (raw.cards && typeof raw.cards === "object" && !Array.isArray(raw.cards)) {
        Object.keys(raw.cards).forEach((key) => {
          const c = raw.cards[key];
          if (!c || typeof c !== "object") return;
          data.cards[key] = {
            right: Math.max(0, Math.round(Number(c.right)) || 0),
            missed: Math.max(0, Math.round(Number(c.missed)) || 0),
            label: String(c.label || "").slice(0, 160),
            at: Number(c.at) || Date.now(),
          };
        });
      }
    }
    return data;
  }
  function loadQuizData() {
    return normalizeQuizData(readJson(KEYS.quiz, null));
  }
  let quizData = loadQuizData();
  let quizSession = null;

  function saveQuizData() {
    quizData.history = quizData.history.slice(-100);
    writeJson(KEYS.quiz, quizData);
  }

  function quizCardFromBlocks(deckKey, deckLabel, blocks, fallbackName, keyHint) {
    const list = Array.isArray(blocks) ? blocks : [];
    const tagBlock = list.find((b) => b && b.type === "tag");
    const citeBlock = list.find((b) => b && b.type === "cite");
    const warrantBlocks = list.filter((b) => b && (b.type === "analytic" || b.type === "undertag"));
    const bodyBlocks = list.filter((b) => b && b.type === "body");
    const tag = plainFromHtml(tagBlock ? tagBlock.html : "") || String(fallbackName || "").trim();
    const cite = plainFromHtml(citeBlock ? citeBlock.html : "");
    const warrant = warrantBlocks.map((b) => plainFromHtml(b.html)).filter(Boolean).join(" ");
    const evidenceHtml = bodyBlocks.map((b) => sanitizeInline(b.html || "")).filter((h) => plainFromHtml(h)).join("<br>");
    const evidenceText = plainFromHtml(evidenceHtml);
    if (!tag) return null;
    if (!cite && !warrant && !evidenceText) return null;
    const sig = quizHash([tag, cite, warrant, evidenceText].join("|"));
    return {
      key: keyHint || "card:" + deckKey + ":" + sig,
      deckKey,
      deckLabel,
      tag,
      cite,
      warrant,
      evidenceHtml,
      evidenceText,
    };
  }

  function collectQuizDecks() {
    const decks = [];
    (docs || []).forEach((doc) => {
      if (!doc || !Array.isArray(doc.blocks)) return;
      const label = doc.title || "Untitled document";
      const sets = cardsFromDocumentBlocks(doc.blocks);
      const cards = sets.map((blocks) => quizCardFromBlocks("doc:" + doc.id, label, blocks, ""));
      const valid = cards.filter(Boolean);
      if (valid.length) decks.push({ key: "doc:" + doc.id, label, cards: valid });
    });
    if (libraryCards.length) {
      const cards = libraryCards.map((card) => quizCardFromBlocks("library", "Card library", card.blocks || [], card.name, "lib:" + card.id));
      const valid = cards.filter(Boolean);
      if (valid.length) decks.push({ key: "library", label: "Card library", cards: valid });
    }
    return decks;
  }

  function renderQuizDeckOptions() {
    const sel = $("#quiz-deck");
    if (!sel) return;
    const decks = collectQuizDecks();
    const prev = sel.value || "all";
    const totalCards = decks.reduce((n, d) => n + d.cards.length, 0);
    sel.innerHTML = "";
    const allOpt = document.createElement("option");
    allOpt.value = "all";
    allOpt.textContent = "All decks (" + totalCards + " card" + (totalCards === 1 ? "" : "s") + ")";
    sel.appendChild(allOpt);
    decks.forEach((d) => {
      const opt = document.createElement("option");
      opt.value = d.key;
      opt.textContent = d.label + " (" + d.cards.length + ")";
      sel.appendChild(opt);
    });
    sel.value = decks.some((d) => d.key === prev) ? prev : "all";
  }

  function startQuizRound(customCards, customDeck) {
    const modeSel = $("#quiz-mode");
    const mode = modeSel && ["mixed", "cite", "tag"].includes(modeSel.value) ? modeSel.value : "mixed";
    const decks = collectQuizDecks();
    const deckSel = $("#quiz-deck");
    const deckKey = customDeck ? customDeck.deckKey : (deckSel ? deckSel.value : "all");
    let pool;
    let label;
    if (Array.isArray(customCards)) {
      pool = customCards.slice();
      label = customDeck ? customDeck.label : "Missed cards";
    } else if (deckKey === "all") {
      pool = decks.reduce((acc, d) => acc.concat(d.cards), []);
      label = "All decks";
    } else {
      const d = decks.find((x) => x.key === deckKey);
      pool = d ? d.cards.slice() : [];
      label = d ? d.label : "Deck";
    }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    pool = pool.slice(0, 10);
    const types = pool.map(() => (mode === "mixed" ? (Math.random() < 0.5 ? "cite" : "tag") : mode));
    quizSession = { deckKey, deckLabel: label, mode, cards: pool, types, index: 0, revealed: false, right: 0, wrong: 0, results: [], type: types[0] || "cite", done: false };
    renderQuiz();
    renderQuizHistory();
  }

  function renderQuizSummary() {
    const area = $("#quiz-area");
    if (!area || !quizSession) return;
    const total = quizSession.right + quizSession.wrong;
    const pct = total ? Math.round((quizSession.right / total) * 100) : 0;
    const missed = quizSession.results.filter((r) => !r.ok);
    area.innerHTML = '<div class="quiz-summary"><h3>Round complete</h3><p>You got <strong>' + quizSession.right + " of " + total + "</strong> right (" + pct + "%)." +
      (missed.length ? " " + missed.length + " card" + (missed.length === 1 ? "" : "s") + " to review." : " Everything correct. Nice work.") + "</p>" +
      '<div class="quiz-actions">' +
        (missed.length ? '<button class="btn btn-dark" type="button" data-quiz-action="missed">Practice missed cards</button>' : "") +
        '<button class="btn' + (missed.length ? "" : " btn-dark") + '" type="button" data-quiz-action="new">Start a new round</button>' +
      "</div></div>";
  }

  function renderQuiz() {
    const area = $("#quiz-area");
    if (!area) return;
    if (!quizSession) { area.innerHTML = ""; return; }
    if (!quizSession.cards.length) {
      area.innerHTML = '<div class="quiz-empty"><strong>No cards to quiz yet</strong>Add a tag, cite, and evidence to a document, or save a card to the card library. Then come back here.</div>';
      return;
    }
    if (quizSession.done) { renderQuizSummary(); return; }
    const card = quizSession.cards[quizSession.index];
    const type = quizSession.type === "tag" ? "tag" : "cite";
    const total = quizSession.cards.length;
    let promptLabel;
    let promptText;
    let promptClass = "";
    let ask;
    if (type === "cite") {
      promptLabel = "Tag";
      promptText = card.tag;
      ask = "Say or write the cite and the key warrant out loud, then check your answer.";
    } else {
      promptLabel = "Cite";
      const clue = card.cite || ("Clue: " + (card.evidenceText || card.warrant || card.tag));
      promptText = clue.length > 140 ? clue.slice(0, 140) + "…" : clue;
      promptClass = " is-cite";
      ask = "What tag did this card prove? Recall the tag and the warrant, then check your answer.";
    }
    let answerHtml = "";
    if (quizSession.revealed) {
      const rows = [];
      if (type === "cite") {
        if (card.cite) rows.push('<div class="quiz-answer-row"><h4>Cite</h4><p>' + escapeHtml(card.cite) + "</p></div>");
        if (card.warrant || card.evidenceText) rows.push('<div class="quiz-answer-row"><h4>Key warrant</h4><p>' + escapeHtml(card.warrant || card.evidenceText) + "</p></div>");
        if (card.evidenceHtml) rows.push('<div class="quiz-answer-row"><h4>Evidence</h4><div class="quiz-evidence">' + card.evidenceHtml + "</div></div>");
      } else {
        rows.push('<div class="quiz-answer-row"><h4>Tag</h4><p>' + escapeHtml(card.tag) + "</p></div>");
        if (card.cite) rows.push('<div class="quiz-answer-row"><h4>Cite</h4><p>' + escapeHtml(card.cite) + "</p></div>");
        if (card.warrant) rows.push('<div class="quiz-answer-row"><h4>Key warrant</h4><p>' + escapeHtml(card.warrant) + "</p></div>");
        if (card.evidenceHtml) rows.push('<div class="quiz-answer-row"><h4>Evidence</h4><div class="quiz-evidence">' + card.evidenceHtml + "</div></div>");
      }
      answerHtml = '<div class="quiz-answer">' + rows.join("") + "</div>";
    }
    const actions = quizSession.revealed
      ? '<button class="btn btn-dark" type="button" data-quiz-action="right">I got it right</button><button class="btn" type="button" data-quiz-action="wrong">Missed it</button>'
      : '<button class="btn btn-dark" type="button" data-quiz-action="reveal">Show answer</button>';
    area.innerHTML =
      '<div class="quiz-meta"><span>' + (type === "cite" ? "Tag → Cite &amp; warrant" : "Cite → Recall tag") + " · " + escapeHtml(card.deckLabel || quizSession.deckLabel) + '</span><span class="quiz-progress">Card ' + (quizSession.index + 1) + " of " + total + " · " + quizSession.right + " right · " + quizSession.wrong + " missed</span></div>" +
      '<div class="quiz-card">' +
        '<span class="quiz-prompt-label">' + promptLabel + "</span>" +
        '<p class="quiz-prompt-text' + promptClass + '">' + escapeHtml(promptText) + "</p>" +
        '<p class="quiz-ask">' + ask + "</p>" +
        answerHtml +
        '<div class="quiz-actions">' + actions + "</div>" +
      "</div>";
  }

  function finishQuizRound() {
    if (!quizSession) return;
    const total = quizSession.right + quizSession.wrong;
    if (total > 0) {
      quizData.history.push({ deck: quizSession.deckKey, label: quizSession.deckLabel, mode: quizSession.mode, total, right: quizSession.right, at: Date.now() });
      saveQuizData();
    }
    renderQuiz();
    renderQuizHistory();
  }

  function handleQuizAction(action) {
    if (!quizSession) return;
    if (action === "new") { startQuizRound(); return; }
    if (action === "missed") {
      const missedCards = quizSession.results.filter((r) => !r.ok).map((r) => r.card);
      if (!missedCards.length) { startQuizRound(); return; }
      startQuizRound(missedCards, { deckKey: quizSession.deckKey, label: quizSession.deckLabel + " · missed" });
      return;
    }
    if (quizSession.done) return;
    const card = quizSession.cards[quizSession.index];
    if (!card) return;
    if (action === "reveal") { quizSession.revealed = true; renderQuiz(); return; }
    if (action !== "right" && action !== "wrong") return;
    const ok = action === "right";
    if (ok) quizSession.right++; else quizSession.wrong++;
    quizSession.results.push({ card, type: quizSession.type, ok });
    const stat = quizData.cards[card.key] || { right: 0, missed: 0, label: "", at: 0 };
    if (ok) stat.right++; else stat.missed++;
    stat.at = Date.now();
    stat.label = (card.tag || card.cite || "Card").slice(0, 160);
    quizData.cards[card.key] = stat;
    quizSession.index++;
    quizSession.revealed = false;
    saveQuizData();
    if (quizSession.index >= quizSession.cards.length) {
      quizSession.done = true;
      finishQuizRound();
    } else {
      quizSession.type = quizSession.types[quizSession.index] || "cite";
      renderQuiz();
      renderQuizHistory();
    }
  }

  function renderQuizHistory() {
    const box = $("#quiz-history");
    if (!box) return;
    const history = quizData.history || [];
    if (!history.length) {
      box.innerHTML = '<p class="hint">No rounds yet. Finish a round and your scores by deck will show here.</p>';
      return;
    }
    const byDeck = new Map();
    history.forEach((h) => {
      const key = h.deck || "all";
      if (!byDeck.has(key)) byDeck.set(key, { label: h.label || "All decks", right: 0, total: 0, rounds: 0, last: 0 });
      const d = byDeck.get(key);
      d.right += h.right;
      d.total += h.total;
      d.rounds += 1;
      d.last = Math.max(d.last, h.at || 0);
      if (h.label) d.label = h.label;
    });
    const rows = Array.from(byDeck.values()).sort((a, b) => (b.last || 0) - (a.last || 0)).map((d) => {
      const pct = d.total ? Math.round((d.right / d.total) * 100) : 0;
      return "<li><strong>" + escapeHtml(d.label) + "</strong><span>" + pct + "% · " + d.right + "/" + d.total + " · " + d.rounds + " round" + (d.rounds === 1 ? "" : "s") + "</span></li>";
    }).join("");
    const forgotten = Object.keys(quizData.cards).map((key) => Object.assign({ key }, quizData.cards[key]))
      .filter((c) => c.missed > 0)
      .sort((a, b) => (b.missed - a.missed) || ((b.at || 0) - (a.at || 0)))
      .slice(0, 5);
    let forgotHtml = "";
    if (forgotten.length) {
      forgotHtml = '<p class="hint" style="margin-bottom:6px">Cards you forget most:</p><ul class="quiz-forgot">' +
        forgotten.map((c) => "<li>" + escapeHtml(c.label || "Card") + "<small>Missed " + c.missed + " time" + (c.missed === 1 ? "" : "s") + " · right " + c.right + " time" + (c.right === 1 ? "" : "s") + "</small></li>").join("") + "</ul>";
    }
    box.innerHTML = '<ul class="quiz-deck-stats">' + rows + "</ul>" + forgotHtml;
  }

  function openQuiz() {
    quizData = loadQuizData();
    renderQuizDeckOptions();
    const modeSel = $("#quiz-mode");
    if (modeSel && !["mixed", "cite", "tag"].includes(modeSel.value)) modeSel.value = "mixed";
    startQuizRound();
    renderQuizHistory();
    openDialog("quiz-dialog");
  }

  /* ---------- Speech practice timer ---------- */
  const TIMER_PRESETS = [60, 120, 180, 240];
  const TIMER_PREP_OPTIONS = [0, 30, 60, 120, 180];
  const TIMER_PRESET_KEY = "debateDesk.timerPresets.v1";
  const DEFAULT_SPEECH_PRESETS = [
    { name: "1AC", speak: 360, prep: 60, warning: 30 },
    { name: "2AC", speak: 180, prep: 30, warning: 30 },
    { name: "Rebuttal", speak: 240, prep: 30, warning: 30 },
    { name: "Summary", speak: 120, prep: 30, warning: 15 },
    { name: "Final focus", speak: 120, prep: 30, warning: 15 },
    { name: "Cross-exam", speak: 180, prep: 0, warning: 15 },
  ];
  let speechPresets = readJson(TIMER_PRESET_KEY, null);
  if (!Array.isArray(speechPresets) || !speechPresets.length) speechPresets = DEFAULT_SPEECH_PRESETS.slice();
  speechPresets = speechPresets.filter((p) => p && typeof p.name === "string").slice(0, 30).map((p) => ({
    name: String(p.name).trim().slice(0, 32), speak: clamp(Math.round(Number(p.speak) || 60), 5, 1800),
    prep: clamp(Math.round(Number(p.prep) || 0), 0, 1800), warning: clamp(Math.round(Number(p.warning) || 30), 5, 300),
  })).filter((p) => p.name);
  const SPEECH_PACE_SLOW = 140;
  const SPEECH_PACE_FAST = 220;
  const timer = { speakTotal: 60, prepTotal: 60, phase: "idle", total: 60, remaining: 60, running: false, endAt: 0, interval: null, visible: false, warned30: false, warned15: false, warnedPreset: false, warningAt: 30, report: null };

  const ROUND_FLOW_KEY = "debateDesk.roundFlow.v1";
  const ROUND_ARCHIVE_KEY = "debateDesk.roundArchive.v1";
  const ROUND_LOG_KEY = "debateDesk.roundLog.v1";
  const ROUND_TARGETS_KEY = "debateDesk.roundTargets.v1";
  const ROUND_STEP_DEFS = [
    { speech: "1AC", owner: "aff", preset: "1AC" },
    { speech: "Cross-examination", cxAfter: "1AC", asker: "neg", preset: "Cross-exam" },
    { speech: "1NC", owner: "neg", preset: "1NC" },
    { speech: "Cross-examination", cxAfter: "1NC", asker: "aff", preset: "Cross-exam" },
    { speech: "1AR", owner: "aff", preset: "1AR" },
    { speech: "1NR", owner: "neg", preset: "1NR" },
    { speech: "2AR", owner: "aff", preset: "2AR" },
  ];
  function normalizeRoundFlow(raw) {
    if (!raw || typeof raw !== "object" || !["aff", "neg"].includes(raw.side) || !Array.isArray(raw.steps)) return null;
    return {
      id: String(raw.id || "round-" + uid()), side: raw.side, index: clamp(Math.round(Number(raw.index) || 0), 0, ROUND_STEP_DEFS.length - 1),
      active: !!raw.active, completed: !!raw.completed, startedAt: Number(raw.startedAt) || Date.now(), endedAt: Number(raw.endedAt) || 0,
      steps: ROUND_STEP_DEFS.map((def, i) => ({ speech: def.speech, owner: def.owner || "", asker: def.asker || "", cxAfter: def.cxAfter || "", preset: def.preset,
        note: String(raw.steps[i] && raw.steps[i].note || "").slice(0, 2000), status: ["pending", "active", "done", "skipped"].includes(raw.steps[i] && raw.steps[i].status) ? raw.steps[i].status : "pending",
        startedAt: Number(raw.steps[i] && raw.steps[i].startedAt) || 0, endedAt: Number(raw.steps[i] && raw.steps[i].endedAt) || 0,
        targetSeconds: clamp(Math.round(Number(raw.steps[i] && raw.steps[i].targetSeconds) || 0), 0, 1800), actualSeconds: clamp(Math.round(Number(raw.steps[i] && raw.steps[i].actualSeconds) || 0), 0, 1800) }))
    };
  }
  let roundFlow = normalizeRoundFlow(readJson(ROUND_FLOW_KEY, null));
  let roundTargets = Array.isArray(readJson(ROUND_TARGETS_KEY, null)) ? readJson(ROUND_TARGETS_KEY, null).slice(0, ROUND_STEP_DEFS.length).map((n) => clamp(Math.round(Number(n) || 0), 0, 1800)) : [];
  let roundLog = Array.isArray(readJson(ROUND_LOG_KEY, [])) ? readJson(ROUND_LOG_KEY, []).filter((r) => r && r.id && Array.isArray(r.steps)).slice(0, 100) : [];
  let roundRenderedStepKey = "";

  function roundStepTarget(i) { return roundTargets[i] || speechPresets[roundPresetIndex(ROUND_STEP_DEFS[i])].speak; }
  function renderRoundTargets() {
    const list = $("#round-target-list");
    if (!list) return;
    list.innerHTML = ROUND_STEP_DEFS.map((def, i) => '<label>' + escapeHtml(roundStepLabel(def)) + '<input type="number" min="5" max="1800" step="5" data-round-target="' + i + '" value="' + roundStepTarget(i) + '" aria-label="Target seconds for ' + escapeHtml(roundStepLabel(def)) + '"></label>').join("");
  }

  function roundElapsedSeconds() {
    if (!roundFlow || !roundFlow.active) return 0;
    if (timer.phase === "done") return timer.speakTotal;
    if (timer.phase !== "speak") return 0;
    const remaining = timer.running ? Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000)) : timer.remaining;
    return clamp(timer.speakTotal - remaining, 0, timer.speakTotal);
  }

  function saveCompletedRound() {
    if (!roundFlow || roundLog.some((r) => r.id === roundFlow.id)) return;
    const steps = roundFlow.steps.map((step, i) => ({ speech: roundStepLabel(step), status: step.status, seconds: Math.max(0, Number(step.actualSeconds) || 0), targetSeconds: step.targetSeconds || roundStepTarget(i), note: step.note || "" }));
    const record = { id: roundFlow.id, date: roundFlow.endedAt || Date.now(), side: roundFlow.side, totalSeconds: steps.reduce((sum, step) => sum + step.seconds, 0), steps };
    roundLog.unshift(record);
    roundLog = roundLog.slice(0, 100);
    writeJson(ROUND_LOG_KEY, roundLog);
  }

  function roundTargetSummary(flow) {
    if (!flow) return "";
    return '<ul>' + flow.steps.map((step, i) => {
      const actual = Number(step.actualSeconds) || 0;
      const target = step.targetSeconds || roundStepTarget(i);
      const diff = actual - target;
      return '<li><span>' + escapeHtml(roundStepLabel(step)) + '</span><strong>' + formatTimer(actual) + ' / ' + formatTimer(target) + ' · ' + (diff > 0 ? '+' : '') + formatTimer(Math.abs(diff)) + (diff > 0 ? ' over' : ' under') + '</strong></li>';
    }).join("") + '</ul>';
  }

  function renderRoundLog() {
    const chart = $("#round-log-chart");
    const list = $("#round-log-list");
    if (!chart || !list) return;
    const records = roundLog.slice(0, 8).reverse();
    if (!records.length) chart.innerHTML = '<p class="hint">Finish a round to see speaking-time trends.</p>';
    else {
      const width = 640, height = 200, left = 34, top = 12, bottom = 30;
      const max = Math.max(60, ...records.flatMap((r) => r.steps.map((s) => Number(s.seconds) || 0)));
      const colors = ["#6284e8", "#e29a48", "#5da879", "#c16ca8", "#54a9b5", "#da6c61", "#8880c8"];
      const lines = ROUND_STEP_DEFS.map((def, si) => {
        const pts = records.map((rec, ri) => {
          const x = left + (records.length === 1 ? (width - left - 10) / 2 : ri * (width - left - 10) / (records.length - 1));
          const sec = Number(rec.steps[si] && rec.steps[si].seconds) || 0;
          const y = height - bottom - sec / max * (height - top - bottom);
          return x.toFixed(1) + "," + y.toFixed(1);
        }).join(" ");
        return '<polyline fill="none" stroke="' + colors[si] + '" stroke-width="2.5" points="' + pts + '"></polyline>';
      }).join("");
      const xlabels = records.map((rec, ri) => {
        const x = left + (records.length === 1 ? (width - left - 10) / 2 : ri * (width - left - 10) / (records.length - 1));
        return '<text x="' + x.toFixed(1) + '" y="190" text-anchor="middle">' + escapeHtml(new Date(rec.date).toLocaleDateString()) + '</text>';
      }).join("");
      const legend = ROUND_STEP_DEFS.map((d, i) => '<span><i style="background:' + colors[i] + '"></i>' + escapeHtml(d.speech) + '</span>').join("");
      chart.innerHTML = '<p class="hint">Speaking time per speech · seconds</p><svg viewBox="0 0 640 200" role="img" aria-label="Speaking time by speech across the last rounds"><line x1="34" y1="12" x2="34" y2="170" stroke="currentColor" opacity=".25"></line><line x1="34" y1="170" x2="630" y2="170" stroke="currentColor" opacity=".25"></line>' + lines + xlabels + '</svg><div class="round-log-legend">' + legend + '</div>';
    }
    list.innerHTML = roundLog.length ? roundLog.map((rec) => '<details class="round-log-entry"><summary>' + escapeHtml(new Date(rec.date).toLocaleString()) + ' · ' + (rec.side === "aff" ? 'Affirmative' : 'Negative') + ' · ' + formatTimer(rec.totalSeconds) + ' speaking</summary><div><ul>' + rec.steps.map((s) => '<li>' + escapeHtml(s.speech) + ': ' + formatTimer(s.seconds) + ' / ' + formatTimer(s.targetSeconds) + (s.note ? ' — ' + escapeHtml(s.note) : '') + '</li>').join("") + '</ul></div></details>').join("") : '<p class="hint">No finished rounds yet.</p>';
  }

  function persistRoundFlow() {
    if (roundFlow) writeJson(ROUND_FLOW_KEY, roundFlow);
    renderRoundFlowUI();
  }

  function roundStepLabel(step) {
    if (!step) return "";
    if (step.asker) return step.speech + " after " + step.cxAfter;
    return step.speech;
  }

  function roundNoteText(flow) {
    if (!flow) return "";
    return ["Debate round notes — " + (flow.side === "aff" ? "Affirmative" : "Negative"), ""]
      .concat(flow.steps.map((step, i) => (i + 1) + ". " + roundStepLabel(step) + " — " + (step.note.trim() || "(no note)")))
      .join("\n");
  }

  function renderRoundFlowUI() {
    const setup = $("#round-flow-setup");
    const current = $("#round-flow-current");
    const complete = $("#round-flow-complete");
    const progress = $("#round-flow-progress");
    const stepTitle = $("#round-flow-step");
    const role = $("#round-flow-role");
    const note = $("#round-flow-note");
    const runBtn = $("#round-flow-start");
    if (!setup || !current || !complete) return;
    const active = !!(roundFlow && roundFlow.active);
    const done = !!(roundFlow && roundFlow.completed);
    setup.hidden = active;
    current.hidden = !active;
    complete.hidden = !done;
    if (!roundFlow) {
      roundRenderedStepKey = "";
      if (progress) progress.textContent = "";
      return;
    }
    if (progress) progress.textContent = done ? "Round complete" : (roundFlow.index + 1) + " of " + ROUND_STEP_DEFS.length;
    if (runBtn) runBtn.textContent = done ? "Start another round" : "Start round";
    if (done) {
      const output = $("#round-flow-notes-output");
      if (output) output.value = roundNoteText(roundFlow);
      const summary = $("#round-flow-summary");
      if (summary) summary.innerHTML = roundTargetSummary(roundFlow);
      return;
    }
    const step = roundFlow.steps[roundFlow.index];
    const def = ROUND_STEP_DEFS[roundFlow.index];
    if (!step || !def) return;
    const isMe = def.asker ? def.asker === roundFlow.side : def.owner === roundFlow.side;
    if (stepTitle) stepTitle.textContent = (roundFlow.index + 1) + ". " + roundStepLabel(step);
    if (role) role.textContent = def.asker
      ? (isMe ? "Your side asks · " : "Other side asks · ") + (roundFlow.side === "aff" ? "You are Affirmative" : "You are Negative")
      : (isMe ? "Your speech" : "Other side speaks");
    const stepKey = roundFlow.id + ":" + roundFlow.index;
    if (note && (stepKey !== roundRenderedStepKey || (document.activeElement !== note && note.value !== step.note))) note.value = step.note;
    roundRenderedStepKey = stepKey;
    const pauseBtn = $("#round-flow-pause");
    if (pauseBtn) pauseBtn.textContent = timer.running ? "Pause" : (timer.phase === "idle" ? "Start speech" : "Resume");
    const targetEl = $("#round-flow-target");
    if (targetEl) {
      const target = step.targetSeconds || roundStepTarget(roundFlow.index);
      const diff = target - roundElapsedSeconds();
      targetEl.textContent = diff >= 0 ? formatTimer(diff) + ' left to target' : formatTimer(-diff) + ' over target';
      targetEl.classList.toggle("is-over", diff < 0);
    }
  }

  function roundPresetIndex(step) {
    const candidates = step.preset === "1NC" ? ["1NC", "1AC"]
      : step.preset === "1AR" || step.preset === "1NR" ? [step.preset, "Rebuttal"]
      : step.preset === "2AR" ? ["2AR", "Final focus"] : [step.preset];
    for (const name of candidates) {
      const index = speechPresets.findIndex((p) => p.name.toLowerCase() === name.toLowerCase());
      if (index >= 0) return index;
    }
    return 0;
  }

  function activateRoundStep(index, autoStart) {
    if (!roundFlow) return;
    if (index >= ROUND_STEP_DEFS.length) {
      roundFlow.index = ROUND_STEP_DEFS.length - 1;
      roundFlow.active = false;
      roundFlow.completed = true;
      roundFlow.endedAt = Date.now();
      writeJson(ROUND_FLOW_KEY, roundFlow);
      saveCompletedRound();
      renderRoundFlowUI();
      toast("Round complete. Your notes are ready.");
      return;
    }
    roundFlow.index = Math.max(0, index);
    roundFlow.active = true;
    roundFlow.completed = false;
    const step = roundFlow.steps[roundFlow.index];
    step.status = "active";
    step.startedAt = Date.now();
    if (!step.targetSeconds) step.targetSeconds = roundStepTarget(roundFlow.index);
    applySpeechPreset(roundPresetIndex(step));
    persistRoundFlow();
    if (autoStart) startOrPauseTimer();
  }

  function startRoundFlow() {
    if (roundFlow && roundFlow.active) {
      if (timer.phase === "idle" || timer.phase === "done") applySpeechPreset(roundPresetIndex(roundFlow.steps[roundFlow.index]));
      if (!timer.running) startOrPauseTimer();
      renderRoundFlowUI();
      return;
    }
    if (roundFlow && roundFlow.completed) {
      const archive = readJson(ROUND_ARCHIVE_KEY, []);
      archive.unshift(roundFlow);
      writeJson(ROUND_ARCHIVE_KEY, archive.slice(0, 10));
    }
    const side = $("#round-flow-side").value === "neg" ? "neg" : "aff";
    roundTargets = $$("[data-round-target]").map((el, i) => clamp(Math.round(Number(el.value) || roundStepTarget(i)), 5, 1800));
    writeJson(ROUND_TARGETS_KEY, roundTargets);
    roundFlow = normalizeRoundFlow({ id: "round-" + uid(), side, index: 0, active: true, completed: false, startedAt: Date.now(), steps: ROUND_STEP_DEFS.map((_, i) => ({ targetSeconds: roundTargets[i] })) });
    activateRoundStep(0, true);
  }

  function advanceRoundFlow(status, actualOverride) {
    if (!roundFlow || !roundFlow.active) return false;
    const step = roundFlow.steps[roundFlow.index];
    if (step) step.actualSeconds = actualOverride == null ? Math.max(0, Math.round(roundElapsedSeconds())) : actualOverride;
    if (step) { step.status = status; step.endedAt = Date.now(); }
    activateRoundStep(roundFlow.index + 1, true);
    return true;
  }

  function skipRoundStep() {
    if (!roundFlow || !roundFlow.active) return;
    const actual = Math.max(0, Math.round(roundElapsedSeconds()));
    resetTimerState();
    updateTimerUI();
    advanceRoundFlow("skipped", actual);
  }

  function renderSpeechPresetOptions() {
    const select = $("#timer-preset-select");
    if (!select) return;
    const prev = select.value;
    select.innerHTML = '<option value="">Custom timing</option>' + speechPresets.map((p, i) => '<option value="' + i + '">' + escapeHtml(p.name) + ' · ' + formatTimer(p.speak) + '</option>').join("");
    if (prev && speechPresets[Number(prev)]) select.value = prev;
    if (!select.value) {
      const match = speechPresets.findIndex((p) => p.speak === timer.speakTotal && p.prep === timer.prepTotal);
      if (match >= 0) select.value = String(match);
    }
  }

  function applySpeechPreset(index) {
    const preset = speechPresets[Number(index)];
    if (!preset) return;
    timer.warningAt = preset.warning;
    setTimerSpeak(preset.speak);
    setTimerPrep(preset.prep);
    const warn = $("#timer-preset-warning");
    if (warn) warn.value = String(preset.warning);
    renderSpeechPresetOptions();
    const select = $("#timer-preset-select");
    if (select) select.value = String(index);
  }

  function saveSpeechPreset() {
    const nameEl = $("#timer-preset-name");
    const name = String(nameEl && nameEl.value || "").trim().slice(0, 32);
    if (!name) { toast("Enter a name for this timer preset.", true); if (nameEl) nameEl.focus(); return; }
    const warning = clamp(Math.round(Number($("#timer-preset-warning").value) || 30), 5, 300);
    const preset = { name, speak: timer.speakTotal, prep: timer.prepTotal, warning };
    const at = speechPresets.findIndex((p) => p.name.toLowerCase() === name.toLowerCase());
    if (at >= 0) speechPresets[at] = preset; else speechPresets.push(preset);
    speechPresets = speechPresets.slice(-30);
    writeJson(TIMER_PRESET_KEY, speechPresets);
    timer.warningAt = warning;
    renderSpeechPresetOptions();
    const select = $("#timer-preset-select");
    if (select) select.value = String(speechPresets.length - 1);
    if (nameEl) nameEl.value = "";
    toast("Timer preset saved.");
  }

  function speechPaceFor(wpm, words) {
    if (!words || !wpm || wpm <= 0) {
      return { key: "none", label: "No words", line: "No words in this document yet. Add text to measure your pace." };
    }
    if (wpm < SPEECH_PACE_SLOW) {
      return { key: "slow", label: "Slow", line: "Slow for debate. Aim for 140 to 220 words per minute." };
    }
    if (wpm <= SPEECH_PACE_FAST) {
      return { key: "good", label: "Good", line: "Good pace for debate." };
    }
    return { key: "fast", label: "Fast", line: "Fast for debate. Slow down a little, or check that every word counts." };
  }

  function normalizeSpeechRun(raw) {
    if (!raw || typeof raw !== "object") return null;
    const endAt = Number(raw.at);
    const seconds = clamp(Math.round(Number(raw.seconds) || 0), 1, 1800);
    const words = clamp(Math.round(Number(raw.words) || 0), 0, 1000000);
    let wpm = Math.round(Number(raw.wpm) || 0);
    if (!wpm && seconds > 0) wpm = Math.round(words / (seconds / 60));
    const pace = speechPaceFor(wpm, words);
    return {
      id: typeof raw.id === "string" && raw.id ? raw.id : "run-" + uid(),
      at: Number.isFinite(endAt) && endAt > 0 ? endAt : Date.now(),
      seconds,
      words,
      wpm,
      pace: pace.key,
      countUp: !!raw.countUp,
      docTitle: String(raw.docTitle || "").trim().slice(0, 80),
      hasAudio: !!raw.hasAudio,
    };
  }

  function normalizeSpeechRunsList(raw) {
    return (Array.isArray(raw) ? raw : [])
      .map(normalizeSpeechRun)
      .filter(Boolean)
      .sort((a, b) => b.at - a.at)
      .slice(0, 10);
  }

  function loadSpeechRuns() {
    return normalizeSpeechRunsList(readJson(KEYS.speech, []));
  }

  function saveSpeechRuns() {
    writeJson(KEYS.speech, speechRuns);
  }

  let speechRuns = loadSpeechRuns();

  /* ---------- Speech recordings (IndexedDB, on this device only) ---------- */
  const AUDIO_DB_NAME = "debateDeskRecordings";
  const AUDIO_STORE = "recordings";
  let audioDbPromise = null;

  function openAudioDb() {
    if (audioDbPromise) return audioDbPromise;
    audioDbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("no-idb")); return; }
      let req;
      try { req = indexedDB.open(AUDIO_DB_NAME, 1); } catch (e) { reject(e); return; }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(AUDIO_STORE)) db.createObjectStore(AUDIO_STORE, { keyPath: "id" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("idb-open"));
    }).catch((err) => { audioDbPromise = null; throw err; });
    return audioDbPromise;
  }

  function audioTx(mode, fn) {
    return openAudioDb().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE, mode);
      const store = tx.objectStore(AUDIO_STORE);
      let result;
      const req = fn(store);
      if (req && typeof req === "object") req.onsuccess = () => { result = req.result; };
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error || new Error("idb-error"));
      tx.onabort = () => reject(tx.error || new Error("idb-abort"));
    }));
  }

  function idbPutRecording(id, blob) {
    return audioTx("readwrite", (store) => store.put({ id, blob, mime: blob.type || "audio/webm", size: blob.size, savedAt: Date.now() }));
  }
  function idbGetRecording(id) {
    return audioTx("readonly", (store) => store.get(id));
  }
  function idbDeleteRecording(id) {
    return audioTx("readwrite", (store) => store.delete(id)).catch(() => {});
  }
  function idbListRecordingIds() {
    return audioTx("readonly", (store) => store.getAllKeys()).then((keys) => (Array.isArray(keys) ? keys.map(String) : [])).catch(() => []);
  }

  function refreshSpeechAudioFlags() {
    return idbListRecordingIds().then((ids) => {
      const have = new Set(ids);
      let changed = false;
      speechRuns.forEach((run) => {
        const has = have.has(run.id);
        if (!!run.hasAudio !== has) { run.hasAudio = has; changed = true; }
      });
      if (changed) saveSpeechRuns();
      renderTimerHistory();
    });
  }

  let timerAudio = null;
  function getTimerAudio() {
    if (!timerAudio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { timerAudio = new AC(); } catch (e) { return null; }
    }
    if (timerAudio.state === "suspended") { try { timerAudio.resume(); } catch (e) { /* ignore */ } }
    return timerAudio;
  }

  function timerTone(freq, delay, duration, volume) {
    const ctx = getTimerAudio();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.05);
    } catch (e) { /* ignore */ }
  }

  function vibrateTimerCue(kind) {
    if (!navigator.vibrate) return;
    try {
      if (kind === "warn30") navigator.vibrate([90, 60, 90]);
      else if (kind === "warn15") navigator.vibrate([180, 80, 180]);
      else if (kind === "phase") navigator.vibrate(120);
      else if (kind === "done") navigator.vibrate([160, 80, 160, 80, 260]);
    } catch (e) { /* ignore */ }
  }

  function playTimerCue(kind) {
    if (kind === "warn30") timerTone(660, 0, 0.25, 0.06);
    else if (kind === "warn15") { timerTone(740, 0, 0.18, 0.07); timerTone(740, 0.24, 0.18, 0.07); }
    else if (kind === "phase") { timerTone(523.25, 0, 0.2, 0.07); timerTone(659.25, 0.2, 0.3, 0.07); }
    else if (kind === "done") { timerTone(523.25, 0, 0.22, 0.08); timerTone(659.25, 0.24, 0.22, 0.08); timerTone(783.99, 0.48, 0.4, 0.08); }
    vibrateTimerCue(kind);
  }

  function formatTimer(seconds) {
    const s = Math.max(0, Math.round(Number(seconds) || 0));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  function timerIsCustomSpeak() { return !TIMER_PRESETS.includes(Number(timer.speakTotal)); }
  function timerIdlePhase() { return timer.prepTotal > 0 ? "prep" : "speak"; }
  function timerIdleRemaining() { return timer.prepTotal > 0 ? timer.prepTotal : timer.speakTotal; }
  function timerPhaseTotal(phase) { return phase === "prep" ? timer.prepTotal : timer.speakTotal; }

  function updateTimerReportUI() {
    const reportEl = $("#timer-report");
    if (!reportEl) return;
    const run = timer.phase === "done" && timer.report ? timer.report : null;
    reportEl.hidden = !run;
    if (!run) return;
    const pace = speechPaceFor(run.wpm, run.words);
    const timeEl = $("#timer-report-time");
    const wordsEl = $("#timer-report-words");
    const wpmEl = $("#timer-report-wpm");
    const paceEl = $("#timer-report-pace");
    const verdictEl = $("#timer-report-verdict");
    if (timeEl) timeEl.textContent = formatTimer(run.seconds);
    if (wordsEl) wordsEl.textContent = String(run.words);
    if (wpmEl) wpmEl.textContent = (run.words ? run.wpm : 0) + " wpm";
    if (paceEl) {
      paceEl.dataset.pace = pace.key;
      paceEl.textContent = pace.key === "none" ? "No words" : pace.label + " pace";
    }
    if (verdictEl) verdictEl.textContent = pace.line;
  }

  function timerRecordDefaultNote() { return "Audio stays on this device. Nothing is uploaded."; }

  function setTimerRecNote(text, isError) {
    const el = $("#timer-rec-note");
    if (!el) return;
    el.textContent = text || timerRecordDefaultNote();
    el.classList.toggle("is-warn", !!isError);
  }

  function updateTimerRecordUI() {
    const el = $("#timer-record");
    if (!el) return;
    el.checked = !!speechRec.wanted;
    el.disabled = !!timer.running;
  }

  function updateTimerPlayButtons() {
    $$("[data-timer-run-play]").forEach((btn) => {
      const id = btn.dataset.timerRunPlay;
      const playing = timerPlayId === id && timerAudioEl && !timerAudioEl.paused && !timerAudioEl.ended;
      btn.textContent = playing ? "❚❚" : "▶";
      btn.classList.toggle("is-playing", !!playing);
      btn.setAttribute("aria-label", playing ? "Pause recording" : "Play recording");
      btn.setAttribute("title", playing ? "Pause recording" : "Play recording");
    });
  }

  function renderTimerHistory() {
    const list = $("#timer-history-list");
    if (!list) return;
    const countEl = $("#timer-history-count");
    if (countEl) countEl.textContent = speechRuns.length ? speechRuns.length + " saved" : "";
    if (!speechRuns.length) {
      list.innerHTML = '<p class="timer-history-empty">No runs yet. Finish a speech to save it here.</p>';
      return;
    }
    list.innerHTML = speechRuns.map((run) => {
      const pace = speechPaceFor(run.wpm, run.words);
      const meta = [run.words + " word" + (run.words === 1 ? "" : "s"), relativeTime(run.at)];
      if (run.countUp) meta.push("count up");
      if (run.hasAudio) meta.push("recorded");
      if (run.docTitle) meta.push(run.docTitle);
      const playBtn = run.hasAudio
        ? '<button class="timer-run-btn timer-run-play" type="button" data-timer-run-play="' + escapeHtml(run.id) + '" aria-label="Play recording" title="Play recording">▶</button>'
        : '';
      const delBtn = '<button class="timer-run-btn timer-run-del" type="button" data-timer-run-del="' + escapeHtml(run.id) + '" aria-label="Delete run" title="Delete run">×</button>';
      return '<div class="timer-run" data-run-id="' + escapeHtml(run.id) + '" data-run-seconds="' + run.seconds + '" data-run-wpm="' + run.wpm + '" data-run-pace="' + pace.key + '" data-run-audio="' + (run.hasAudio ? "1" : "0") + '">' +
        '<div class="timer-run-top"><strong>' + escapeHtml(formatTimer(run.seconds)) + '</strong>' +
        '<span class="timer-run-wpm">' + (run.words ? run.wpm : 0) + ' wpm</span>' +
        '<span class="timer-run-pace" data-pace="' + pace.key + '">' + escapeHtml(pace.label) + '</span>' +
        '<span class="timer-run-actions">' + playBtn + delBtn + '</span></div>' +
        '<div class="timer-run-meta">' + escapeHtml(meta.join(" · ")) + '</div>' +
        '</div>';
    }).join("");
    updateTimerPlayButtons();
  }

  function speechWordCountNow() {
    try {
      if (state.view === "editor" && state.doc) return docStats(blockEls()).words;
    } catch (e) { /* ignore */ }
    return 0;
  }

  function speechDocTitleNow() {
    if (state.view !== "editor" || !state.doc) return "";
    const inp = $("#doc-title");
    return String((inp && inp.value) || state.doc.title || "").trim().slice(0, 80);
  }

  function recordSpeechRun(seconds, words, docTitle, at) {
    const sec = clamp(Math.round(Number(seconds) || 0), 1, 1800);
    const wordTotal = clamp(Math.round(Number(words) || 0), 0, 1000000);
    const wpm = Math.round(wordTotal / (sec / 60));
    const pace = speechPaceFor(wpm, wordTotal);
    const run = {
      id: "run-" + uid(),
      at: Number.isFinite(Number(at)) && Number(at) > 0 ? Number(at) : Date.now(),
      seconds: sec,
      words: wordTotal,
      wpm,
      pace: pace.key,
      countUp: !!settings.timerCountUp,
      docTitle: String(docTitle || "").trim().slice(0, 80),
      hasAudio: false,
    };
    speechRuns.unshift(run);
    speechRuns = speechRuns.slice(0, 10);
    saveSpeechRuns();
    renderTimerHistory();
    return run;
  }

  function finishSpeechRun() {
    const run = recordSpeechRun(timer.speakTotal, speechWordCountNow(), speechDocTitleNow());
    timer.report = run;
    speechRecordingFinishPromise = finalizeSpeechRecording(run.id);
    updateTimerRecordUI();
    return run;
  }

  /* ---------- Speech recording controls ---------- */
  let speechRec = { wanted: false, recorder: null, stream: null, chunks: [], discard: false, starting: false, stopping: false };
  let speechRecordingFinishPromise = Promise.resolve(false);
  let timerAudioEl = null;
  let timerPlayId = null;
  let timerPlayUrl = "";

  function stopStreamTracks(stream) {
    if (!stream) return;
    try { stream.getTracks().forEach((t) => { try { t.stop(); } catch (e) { /* ignore */ } }); } catch (e) { /* ignore */ }
  }

  function checkTimerStorageLow() {
    return new Promise((resolve) => {
      try {
        if (!navigator.storage || typeof navigator.storage.estimate !== "function") { resolve(false); return; }
        navigator.storage.estimate().then((est) => {
          const quota = Number(est && est.quota) || 0;
          const usage = Number(est && est.usage) || 0;
          const low = quota > 0 && (usage / quota >= TIMER_STORAGE_LOW_RATIO || (quota - usage) < TIMER_STORAGE_LOW_BYTES);
          resolve(!!low);
        }).catch(() => resolve(false));
      } catch (e) { resolve(false); }
    });
  }

  function maybeWarnTimerStorage() {
    checkTimerStorageLow().then((low) => {
      if (!low) return;
      const msg = "Storage is getting low. Delete old recordings or export a backup.";
      setTimerRecNote(msg, true);
      toast(msg, true, 4200);
    });
  }

  function setTimerRecordWanted(on) {
    speechRec.wanted = !!on;
    if (!speechRec.wanted) cancelSpeechRecording();
    updateTimerRecordUI();
    if (speechRec.wanted) {
      setTimerRecNote(timerRecordDefaultNote(), false);
      maybeWarnTimerStorage();
      if (timer.running && timer.phase === "speak") startSpeechRecording();
    }
  }

  async function startSpeechRecording() {
    if (!speechRec.wanted) return;
    const activeState = speechRec.recorder && speechRec.recorder.state;
    if (speechRec.starting || (activeState && activeState !== "inactive")) return;
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function" || typeof window.MediaRecorder === "undefined") {
      speechRec.wanted = false;
      const msg = "Recording is not available in this browser. The timer still works.";
      setTimerRecNote(msg, true);
      updateTimerRecordUI();
      toast(msg, true, 3800);
      return;
    }
    speechRec.starting = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      speechRec.starting = false;
      if (!speechRec.wanted || !timer.running || timer.phase !== "speak") { stopStreamTracks(stream); return; }
      const rec = new MediaRecorder(stream);
      speechRec.recorder = rec;
      speechRec.stream = stream;
      speechRec.chunks = [];
      speechRec.discard = false;
      speechRec.stopping = false;
      rec.addEventListener("dataavailable", (ev) => {
        if (ev.data && ev.data.size) speechRec.chunks.push(ev.data);
      });
      rec.start();
      setTimerRecNote("Recording… Audio stays on this device.", false);
      updateTimerRecordUI();
    } catch (err) {
      speechRec.starting = false;
      speechRec.wanted = false;
      const name = err && err.name;
      const msg = (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError")
        ? "Microphone access is off. The timer still works without recording. Allow the microphone in your browser to record."
        : (name === "NotFoundError" || name === "DevicesNotFoundError")
          ? "No microphone was found. The timer still works without recording."
          : "Recording could not start. The timer still works without recording.";
      setTimerRecNote(msg, true);
      updateTimerRecordUI();
      toast(msg, true, 4200);
    }
  }

  function pauseSpeechRecording(paused) {
    const rec = speechRec.recorder;
    if (!rec) return;
    try {
      if (paused && rec.state === "recording") rec.pause();
      else if (!paused && rec.state === "paused") rec.resume();
    } catch (e) { /* ignore */ }
    if (rec.state === "paused") setTimerRecNote("Recording paused.", false);
    else if (rec.state === "recording") setTimerRecNote("Recording… Audio stays on this device.", false);
  }

  function cancelSpeechRecording() {
    speechRec.discard = true;
    const rec = speechRec.recorder;
    const stream = speechRec.stream;
    speechRec.recorder = null;
    speechRec.stream = null;
    speechRec.chunks = [];
    speechRec.stopping = false;
    if (rec && rec.state !== "inactive") { try { rec.stop(); } catch (e) { /* ignore */ } }
    stopStreamTracks(stream);
    setTimerRecNote(timerRecordDefaultNote(), false);
  }

  function finalizeSpeechRecording(runId) {
    const rec = speechRec.recorder;
    if (!rec || rec.state === "inactive") {
      speechRec.recorder = null;
      speechRec.stream = null;
      speechRec.chunks = [];
      return Promise.resolve(false);
    }
    const stream = speechRec.stream;
    speechRec.stopping = true;
    return new Promise((resolve) => {
      rec.addEventListener("stop", () => {
        const chunks = speechRec.chunks.slice();
        const mime = rec.mimeType || "audio/webm";
        const discard = speechRec.discard;
        speechRec.recorder = null;
        speechRec.stream = null;
        speechRec.chunks = [];
        speechRec.stopping = false;
        stopStreamTracks(stream);
        if (discard || !chunks.length) {
          setTimerRecNote(timerRecordDefaultNote(), false);
          updateTimerRecordUI();
          resolve(false);
          return;
        }
        saveTimerRecording(runId, new Blob(chunks, { type: mime })).then(() => resolve(true), () => resolve(false));
      }, { once: true });
      try { rec.stop(); } catch (e) {
        speechRec.recorder = null; speechRec.stream = null; speechRec.chunks = []; speechRec.stopping = false;
        stopStreamTracks(stream);
        resolve(false);
      }
    });
  }

  function saveTimerRecording(runId, blob) {
    return idbPutRecording(runId, blob).then(async () => {
      const run = speechRuns.find((r) => r.id === runId);
      if (run) run.hasAudio = true;
      const withAudio = speechRuns.filter((r) => r.hasAudio);
      if (withAudio.length > MAX_TIMER_RECORDINGS) {
        for (const old of withAudio.slice(MAX_TIMER_RECORDINGS)) {
          old.hasAudio = false;
          await idbDeleteRecording(old.id);
        }
      }
      saveSpeechRuns();
      renderTimerHistory();
      setTimerRecNote("Recording saved on this device.", false);
      updateTimerRecordUI();
      toast("Recording saved. Last " + MAX_TIMER_RECORDINGS + " recordings stay on this device.");
      maybeWarnTimerStorage();
    }).catch(() => {
      const run = speechRuns.find((r) => r.id === runId);
      if (run) run.hasAudio = false;
      saveSpeechRuns();
      renderTimerHistory();
      const msg = "The recording could not be saved. Device storage may be full.";
      setTimerRecNote(msg, true);
      updateTimerRecordUI();
      toast(msg, true, 4200);
    });
  }

  function stopTimerPlayback() {
    if (timerAudioEl) {
      try { timerAudioEl.pause(); } catch (e) { /* ignore */ }
      timerAudioEl.removeAttribute("src");
      try { timerAudioEl.load(); } catch (e) { /* ignore */ }
    }
    if (timerPlayUrl) { try { URL.revokeObjectURL(timerPlayUrl); } catch (e) { /* ignore */ } }
    timerAudioEl = null;
    timerPlayId = null;
    timerPlayUrl = "";
    updateTimerPlayButtons();
  }

  async function playTimerRun(runId) {
    const run = speechRuns.find((r) => r.id === runId);
    if (!run || !run.hasAudio) { toast("That recording is no longer on this device.", true); return; }
    if (timerPlayId === runId && timerAudioEl) {
      try {
        if (timerAudioEl.paused) await timerAudioEl.play();
        else timerAudioEl.pause();
      } catch (e) { /* ignore */ }
      updateTimerPlayButtons();
      return;
    }
    stopTimerPlayback();
    try {
      const rec = await idbGetRecording(runId);
      if (!rec || !rec.blob) {
        run.hasAudio = false;
        saveSpeechRuns();
        renderTimerHistory();
        toast("That recording is no longer on this device.", true);
        return;
      }
      timerPlayUrl = URL.createObjectURL(rec.blob);
      timerAudioEl = new Audio(timerPlayUrl);
      timerPlayId = runId;
      timerAudioEl.addEventListener("ended", () => { stopTimerPlayback(); });
      timerAudioEl.addEventListener("pause", updateTimerPlayButtons);
      timerAudioEl.addEventListener("play", updateTimerPlayButtons);
      await timerAudioEl.play();
    } catch (err) {
      stopTimerPlayback();
      toast("Could not play that recording.", true);
    }
    updateTimerPlayButtons();
  }

  function deleteSpeechRun(runId) {
    if (timerPlayId === runId) stopTimerPlayback();
    idbDeleteRecording(runId);
    speechRuns = speechRuns.filter((r) => r.id !== runId);
    saveSpeechRuns();
    renderTimerHistory();
    toast("Run deleted.");
  }

  function updateTimerUI() {
    const display = $("#timer-display");
    const startBtn = $("#timer-start-btn");
    const widget = $("#speech-timer");
    const phaseEl = $("#timer-phase");
    const nextEl = $("#timer-next");
    const bar = $("#timer-progress-bar");
    if (!display) return;
    const phase = timer.phase;
    const speaking = phase === "speak";
    const countUp = !!settings.timerCountUp;
    const total = Math.max(1, timer.total || 1);
    let shown = timer.remaining;
    if (countUp) {
      if (phase === "speak" || phase === "done") shown = clamp(total - timer.remaining, 0, total);
      else if (phase === "idle" && timer.prepTotal === 0) shown = 0;
    }
    display.textContent = formatTimer(shown);
    display.classList.toggle("is-prep", phase === "prep");
    display.classList.toggle("is-warning", speaking && timer.remaining > 15 && timer.remaining <= 30);
    display.classList.toggle("is-final", speaking && timer.remaining > 0 && timer.remaining <= 15);
    display.classList.toggle("is-up", phase === "done");
    if (phaseEl) {
      phaseEl.textContent = phase === "prep" ? "Prep" : phase === "speak" ? "Speak" : phase === "done" ? "Time is up" : (timerIdlePhase() === "prep" ? "Prep" : "Speak");
      phaseEl.dataset.phase = phase;
    }
    if (nextEl) {
      if (phase === "prep" || (phase === "idle" && timer.prepTotal > 0)) nextEl.textContent = "Then speak · " + formatTimer(timer.speakTotal);
      else if (phase === "done") nextEl.textContent = "Run saved · reset to go again";
      else if (phase === "idle") nextEl.textContent = countUp ? "Counts up to " + formatTimer(timer.speakTotal) : "Ready when you are";
      else if (phase === "speak") nextEl.textContent = countUp ? "Counting up to " + formatTimer(timer.total) : "Speak now";
      else nextEl.textContent = "";
    }
    if (bar) {
      const fraction = countUp && (phase === "speak" || phase === "done") ? shown / total : timer.remaining / total;
      bar.style.width = clamp(fraction * 100, 0, 100) + "%";
      bar.dataset.phase = phase;
    }
    if (startBtn) startBtn.textContent = timer.running ? "Pause" : (phase === "idle" ? "Start" : (phase === "done" ? "Start again" : "Resume"));
    const resetBtn = $("#timer-reset-btn");
    if (resetBtn) resetBtn.disabled = !timer.running && phase === "idle" && timer.remaining === timerIdleRemaining();
    const countUpEl = $("#timer-countup");
    if (countUpEl) {
      countUpEl.checked = countUp;
      countUpEl.disabled = timer.running;
    }
    const customRow = $("#timer-custom-row");
    if (customRow) customRow.hidden = !timerIsCustomSpeak();
    $$(".timer-chip[data-timer-speak]").forEach((b) => {
      const v = b.dataset.timerSpeak;
      b.classList.toggle("is-active", v === "custom" ? timerIsCustomSpeak() : Number(v) === Number(timer.speakTotal));
      b.disabled = timer.running;
    });
    $$(".timer-chip[data-timer-prep]").forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.timerPrep) === Number(timer.prepTotal));
      b.disabled = timer.running;
    });
    updateTimerReportUI();
    updateTimerRecordUI();
    if (widget) widget.hidden = !timer.visible;
    renderRoundFlowUI();
  }

  function stopTimerInterval() {
    if (timer.interval) {
      clearInterval(timer.interval);
      timer.interval = null;
    }
  }

  function armTimerPhase(phase, now) {
    timer.phase = phase;
    timer.total = timerPhaseTotal(phase);
    timer.remaining = timer.total;
    timer.warned30 = false;
    timer.warned15 = false;
    timer.endAt = (now || Date.now()) + timer.remaining * 1000;
  }

  function tickTimer() {
    if (!timer.running) return;
    const now = Date.now();
    const left = Math.max(0, Math.ceil((timer.endAt - now) / 1000));
    if (timer.phase === "prep") {
      timer.remaining = left;
      if (left <= 0) {
        playTimerCue("phase");
        armTimerPhase("speak", now);
        if (speechRec.wanted) startSpeechRecording();
        toast("Prep is over. Start speaking.");
      }
      updateTimerUI();
      return;
    }
    if (left <= 0) {
      timer.remaining = 0;
      timer.running = false;
      timer.phase = "done";
      stopTimerInterval();
      playTimerCue("done");
      finishSpeechRun();
      updateTimerUI();
      if (roundFlow && roundFlow.active) {
        const flowId = roundFlow.id;
        const flowIndex = roundFlow.index;
        speechRecordingFinishPromise.then(() => {
          if (roundFlow && roundFlow.active && roundFlow.id === flowId && roundFlow.index === flowIndex) advanceRoundFlow("done");
        });
      } else toast("Time is up. Your run is saved.");
      return;
    }
    timer.remaining = left;
    if (!timer.warnedPreset && left <= timer.warningAt) { timer.warnedPreset = true; playTimerCue("warn30"); $("#timer-display").classList.add("is-warning"); }
    if (timer.total > 30 && !timer.warned30 && left <= 30) { timer.warned30 = true; }
    if (timer.total > 15 && !timer.warned15 && left <= 15) { timer.warned15 = true; playTimerCue("warn15"); }
    updateTimerUI();
  }

  function startOrPauseTimer() {
    if (timer.running) {
      timer.remaining = Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000));
      timer.running = false;
      stopTimerInterval();
      pauseSpeechRecording(true);
      updateTimerUI();
      return;
    }
    getTimerAudio();
    if (timer.phase === "done") resetTimerState();
    if (timer.phase === "idle") armTimerPhase(timerIdlePhase(), Date.now());
    else timer.endAt = Date.now() + Math.max(1, timer.remaining) * 1000;
    timer.running = true;
    stopTimerInterval();
    timer.interval = setInterval(tickTimer, 200);
    if (timer.phase === "speak") {
      if (speechRec.recorder && speechRec.recorder.state === "paused") pauseSpeechRecording(false);
      else if (speechRec.wanted) startSpeechRecording();
    }
    updateTimerUI();
  }

  function resetTimerState() {
    stopTimerInterval();
    cancelSpeechRecording();
    timer.running = false;
    timer.phase = "idle";
    timer.total = timerIdleRemaining();
    timer.remaining = timer.total;
    timer.endAt = 0;
    timer.warned30 = false;
    timer.warned15 = false;
    timer.warnedPreset = false;
    timer.report = null;
  }

  function resetTimer() {
    resetTimerState();
    updateTimerUI();
  }

  function setTimerSpeak(seconds) {
    const total = clamp(Math.round(Number(seconds) || 60), 5, 1800);
    timer.speakTotal = total;
    settings.timerSpeak = total;
    writeJson(KEYS.settings, settings);
    resetTimerState();
    updateTimerUI();
  }

  function setTimerPrep(seconds) {
    const total = clamp(Math.round(Number(seconds) || 0), 0, 1800);
    timer.prepTotal = total;
    settings.timerPrep = total;
    writeJson(KEYS.settings, settings);
    resetTimerState();
    updateTimerUI();
  }

  function setTimerCountUp(on) {
    settings.timerCountUp = !!on;
    writeJson(KEYS.settings, settings);
    updateTimerUI();
  }

  function applyTimerCustom() {
    const inp = $("#timer-custom-min");
    const minutes = clamp(Number(inp && inp.value) || 5, 0.5, 30);
    settings.timerCustomMin = minutes;
    if (inp) inp.value = String(minutes);
    setTimerSpeak(Math.round(minutes * 60));
  }

  function chooseTimerCustom() {
    const inp = $("#timer-custom-min");
    const minutes = clamp(Number(settings.timerCustomMin) || 5, 0.5, 30);
    if (inp) inp.value = String(minutes);
    setTimerSpeak(Math.round(minutes * 60));
    if (inp) { try { inp.focus(); } catch (e) { /* ignore */ } }
  }

  function syncTimerFromSettings() {
    const speak = Number(settings.timerSpeak);
    timer.speakTotal = Number.isFinite(speak) ? clamp(Math.round(speak), 5, 1800) : 60;
    const prep = Number(settings.timerPrep);
    timer.prepTotal = Number.isFinite(prep) ? clamp(Math.round(prep), 0, 1800) : 60;
    const inp = $("#timer-custom-min");
    if (inp) inp.value = String(clamp(Number(settings.timerCustomMin) || 5, 0.5, 30));
    resetTimerState();
    renderSpeechPresetOptions();
    renderTimerHistory();
    updateTimerUI();
    renderRoundFlowUI();
  }

  function openTimerWidget() {
    timer.visible = !timer.visible;
    if (!timer.visible && timer.running) startOrPauseTimer();
    if (timer.visible) renderTimerHistory();
    updateTimerUI();
    if (timer.visible) {
      const widget = $("#speech-timer");
      if (widget && widget.scrollIntoView) { /* keep panel in view on small screens */ }
    }
  }

  function hideTimerWidget() {
    if (timer.running) startOrPauseTimer();
    timer.visible = false;
    updateTimerUI();
  }

  /* ---------- AI Case Coach ---------- */
  const AI_PERSONAS = {
    coach: {
      name: "Coach",
      desc: "A direct Policy debate coach. Checks structure, tags, cites, evidence, links, and weighing.",
      instructions: "You are Coach, a direct and practical Policy debate coach. Review the case for structure, tag clarity, cite quality, evidence completeness, links, weighing, and missing pieces. Give an overall verdict of Good, Needs work, or Weak, give a score out of 10, list the strongest parts, list the main fixes with specific examples, and give three next steps. Do not invent facts. Keep the tone direct and useful.",
    },
    judge: {
      name: "Judge",
      desc: "A Policy judge. Says what is easy to vote for and what is hard to follow.",
      instructions: "You are a Policy debate judge hearing this case for the first time. Explain what is easy to vote for, what is hard to follow, which claims lack a clear link or impact, and what evidence is missing. Give an overall verdict of Good, Needs work, or Weak, a score out of 10, and concrete fixes. Do not invent facts.",
    },
    critic: {
      name: "Critic",
      desc: "A harsh critic. Finds weak links, holes, and missing answers before opponents do.",
      instructions: "You are a harsh but fair Policy debate critic. Find the weakest links, unsupported claims, unclear tags, missing citations, gaps in evidence, and likely opponent answers. Give an overall verdict of Good, Needs work, or Weak, a score out of 10, and specific fixes in priority order. Do not invent facts.",
    },
  };
  let aiState = { loaded: false };

  function getAiConfig() {
    if (!aiState.loaded) {
      aiState.loaded = true;
      Object.assign(aiState, readJson(KEYS.ai, {}));
    }
    return aiState;
  }

  function saveAiConfig() {
    const remember = $("#ai-save-key") && $("#ai-save-key").checked;
    const data = {
      persona: $("#ai-persona").value || "coach",
      connection: $("#ai-connection").value || "api",
      endpoint: ($("#ai-endpoint").value || "").trim(),
      model: ($("#ai-model").value || "").trim(),
      remember: remember,
    };
    if (remember) data.key = $("#ai-key").value || "";
    writeJson(KEYS.ai, data);
    Object.assign(aiState, data, { loaded: true });
  }

  function syncAiUI() {
    const cfg = getAiConfig();
    const personaSel = $("#ai-persona");
    const connectionSel = $("#ai-connection");
    const endpoint = $("#ai-endpoint");
    const model = $("#ai-model");
    const key = $("#ai-key");
    const remember = $("#ai-save-key");
    if (!personaSel) return;
    personaSel.value = AI_PERSONAS[cfg.persona] ? cfg.persona : "coach";
    connectionSel.value = ["api", "copy"].includes(cfg.connection) ? cfg.connection : "api";
    endpoint.value = cfg.endpoint || "https://api.openai.com/v1";
    model.value = cfg.model || "gpt-4o-mini";
    key.value = cfg.remember && cfg.key ? cfg.key : "";
    remember.checked = !!cfg.remember;
    const persona = AI_PERSONAS[personaSel.value] || AI_PERSONAS.coach;
    $("#ai-persona-desc").textContent = persona.desc;
    $(".ai-avatar").textContent = persona.name.charAt(0);
    $(".ai-persona strong").textContent = persona.name;
    const apiFields = $("#ai-api-fields");
    const isApi = connectionSel.value === "api";
    apiFields.hidden = !isApi;
    $("#ai-connection-note").textContent = isApi
      ? "On Review case, the open document goes to the API address you enter. Nothing is sent until you click. A local server can use a blank key."
      : "Copy prompt puts the review request on your clipboard. DebateDesk sends nothing. Paste it into any AI chat.";
    const scope = state.view === "editor" && state.doc
      ? "Reviews: “" + (state.doc.title || "Untitled document") + "” (" + wordCount(captureBlocks()) + " words)."
      : "Open a document first to review it.";
    $("#ai-scope").textContent = scope;
    $("#ai-run-btn").disabled = !(state.view === "editor" && state.doc);
  }

  function buildCaseReviewPrompt() {
    const blocks = state.view === "editor" ? captureBlocks() : (state.doc && state.doc.blocks) || [];
    const persona = AI_PERSONAS[($("#ai-persona") && $("#ai-persona").value) || "coach"] || AI_PERSONAS.coach;
    const labels = { pocket: "Pocket", hat: "Hat", block: "Block", tag: "Tag", cite: "Cite", body: "Evidence", analytic: "Analytic", undertag: "Undertag", plain: "Plain" };
    const lines = [];
    blocks.forEach((b) => {
      const text = htmlToText(b.html).replace(/\s+/g, " ").trim();
      if (text) lines.push("[" + (labels[b.type] || b.type) + "] " + text);
    });
    let body = lines.join("\n");
    const limit = 24000;
    let truncated = false;
    if (body.length > limit) { body = body.slice(0, limit); truncated = true; }
    const title = (state.doc && state.doc.title) || "Untitled document";
    const prompt = persona.instructions + "\n\n" +
      "Document title: " + title + "\n" +
      (truncated ? "(The case is long. This is the first part.)\n" : "") +
      "\nCase:\n" + body;
    return { persona, prompt, truncated, wordCount: wordCount(blocks) };
  }

  async function copyAiPrompt() {
    if (state.view !== "editor" || !state.doc) { toast("Open a document first.", true); return; }
    const { prompt } = buildCaseReviewPrompt();
    saveAiConfig();
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(prompt);
        copied = true;
      }
    } catch (e) { copied = false; }
    if (!copied) {
      const ta = document.createElement("textarea");
      ta.value = prompt;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { copied = document.execCommand("copy"); } catch (e) { copied = false; }
      ta.remove();
    }
    const output = $("#ai-output");
    output.hidden = false;
    output.classList.remove("is-error");
    output.textContent = prompt;
    toast(copied ? "Review prompt copied. Paste it into any AI chat." : "Select the prompt below and copy it.");
  }

  async function runAiReview() {
    if (state.view !== "editor" || !state.doc) { toast("Open a document first.", true); return; }
    if ($("#ai-connection").value === "copy") { await copyAiPrompt(); return; }
    if (navigator.onLine === false) {
      const offlineOut = $("#ai-output");
      offlineOut.hidden = false;
      offlineOut.classList.add("is-error");
      offlineOut.textContent = "You are offline. The AI coach needs the internet. Use Copy prompt and paste it into any AI chat later.";
      return;
    }
    const endpoint = ($("#ai-endpoint").value || "").trim().replace(/\/+$/, "");
    const model = ($("#ai-model").value || "").trim();
    const key = ($("#ai-key").value || "").trim();
    if (!endpoint || !/^https?:\/\//i.test(endpoint)) { toast("Enter a full API base URL, such as https://api.openai.com/v1.", true); return; }
    if (!model) { toast("Enter a model name.", true); return; }
    const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\//i.test(endpoint + "/");
    if (!key && !isLocal) { toast("Enter an API key, or use Copy prompt for any AI chat.", true); return; }
    saveAiConfig();
    const { prompt } = buildCaseReviewPrompt();
    const url = /\/chat\/completions$/i.test(endpoint) ? endpoint : endpoint + "/chat/completions";
    const btn = $("#ai-run-btn");
    const output = $("#ai-output");
    btn.disabled = true;
    btn.textContent = "Reviewing…";
    output.hidden = false;
    output.classList.remove("is-error");
    output.textContent = "Waiting for the AI coach…";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 90000);
    try {
      const headers = { "Content-Type": "application/json" };
      if (key) headers.Authorization = "Bearer " + key;
      const res = await fetch(url, {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          model,
          temperature: 0.3,
          messages: [
            { role: "system", content: "You are an AI Case Coach for Policy debate. Be specific, honest, and useful. Do not invent facts." },
            { role: "user", content: prompt },
          ],
        }),
      });
      if (!res.ok) {
        let detail = "";
        try {
          const data = await res.json();
          detail = (data && data.error && (data.error.message || data.error)) || "";
        } catch (e) { /* ignore */ }
        throw new Error("API error " + res.status + (detail ? ": " + detail : ""));
      }
      const data = await res.json();
      const message = data && data.choices && data.choices[0] && data.choices[0].message;
      let content = message && message.content;
      if (Array.isArray(content)) content = content.map((part) => (typeof part === "string" ? part : part && part.text) || "").join("");
      if (!content && data && typeof data.content === "string") content = data.content;
      if (!content) throw new Error("The API returned no review text.");
      output.textContent = String(content).trim();
    } catch (err) {
      output.classList.add("is-error");
      output.textContent = (err && err.name === "AbortError") ? "The review took too long. Try again or use Copy prompt." : ((err && err.message) || "Could not get a review.");
    } finally {
      clearTimeout(timeout);
      btn.disabled = false;
      btn.textContent = "Review case";
    }
  }

  function openAiCoach() {
    if (state.view !== "editor" || !state.doc) { toast("Open a document first to use the AI Case Coach.", true); return; }
    const output = $("#ai-output");
    output.hidden = true;
    output.textContent = "";
    output.classList.remove("is-error");
    syncAiUI();
    openDialog("ai-dialog");
  }

  /* =========================================================
     SAMPLE DOCUMENT
     ========================================================= */
  function sampleBlocks() {
    return [
      { type: "pocket", html: "Resolved: DebateDesk is a faster way to cut and read evidence." },
      { type: "plain", html: "This short sample shows how a file is built. Change any block, or press the F-keys to see what each type does." },
      { type: "hat", html: "Contention 1: Cutting is faster" },
      { type: "block", html: "The editor keeps your hands on the keyboard." },
      { type: "tag", html: "Speed matters because debaters rewrite the same cards before every tournament." },
      { type: "cite", html: "Sample Author, 2026, DebateDesk Guide, “Keyboard-first evidence,” local file." },
      { type: "body", html: "Enter in a Tag starts a <u>Cite</u>. Enter again starts the <mark>evidence body</mark>. <em>Underline</em> the words you will read aloud with F9, and press <mark>F11</mark> to highlight the part you must not miss." },
      { type: "plain", html: "Paste an article excerpt without worry: outside styling is removed, and each line arrives as clean text." },
      { type: "hat", html: "Contention 2: Reading at the podium is clearer" },
      { type: "tag", html: "Read mode removes everything except what you say out loud." },
      { type: "cite", html: "Sample Coach, 2026, Podium Notes, “Read what matters,” local file." },
      { type: "body", html: "Turn on Read mode to see only Tags, Cites, Analytics, and <mark>highlighted</mark> words. Press Esc to return to the full document." },
      { type: "analytic", html: "Analytic: Weigh the sample on clarity and speed. A debater who finds the right card quickly wins more rounds than one who fights the editor." },
      { type: "undertag", html: "Undertag: Their cards may be longer, but length is not the measure of a good file." },
      { type: "plain", html: "Useful keys:" },
      { type: "plain", html: "F4 Pocket · F5 Hat · F6 Block · F7 Tag · F12 Plain" },
      { type: "plain", html: "F8 Cite mark · F9 Underline · F10 Emphasis · F11 Highlight" },
      { type: "plain", html: "Ctrl/Cmd+F7 Analytic · Ctrl/Cmd+F8 Undertag · Ctrl/Cmd+8 Condense" },
      { type: "plain", html: "Ctrl/Cmd+S saves a .ddoc file · Ctrl/Cmd+Shift+E exports a Word .docx file." },
      { type: "plain", html: "Offline: after this page loads once, everything here works with no internet. Documents stay in this browser. Use Save or Export to keep a copy you own." },
    ];
  }

  function openSample() {
    const d = newDoc("DebateDesk sample", sampleBlocks());
    d.depth = 4;
    openDoc(d);
  }

  /* =========================================================
     OPEN / SAVE FILES
     ========================================================= */
  function openDoc(d) {
    if (!d) return;
    state.doc = d;
    const latestStored = readLatestDocs().find((x) => x && x.id === d.id);
    docBase = {
      id: d.id,
      rev: Number((latestStored || d).rev) || 0,
      updatedAt: Number((latestStored || d).updatedAt) || 0,
      stamp: latestStored ? docStamp(latestStored) : "",
      hadStored: !!latestStored,
    };
    docConflict = null;
    renderConflictBanner();
    state.activeId = d.blocks && d.blocks[0] ? d.blocks[0].id : null;
    if (state.readMode) setReadMode(false);
    if (state.focusMode) setFocusMode(false);
    document.body.classList.remove("read-mode");
    $("#read-exit").hidden = true;
    showView("editor");
    renderEditor();
    resetHistory();
    setSaveStatus("saved");
    if (d.depth) { settings.depth = clamp(Number(d.depth) || 4, 1, 4); applyOutlineDepthUI(); updateOutline(); }
    setTimeout(() => { const el = blockEls()[0]; if (el) focusBlock(el, "end"); }, 0);
  }

  function openDocById(id) {
    if (state.view === "editor" && state.doc && state.doc.id === id) return;
    // Close the editor's current doc first.
    if (state.view === "editor" && state.doc) {
      autosave.flush();
      flushSave("leave");
    }
    const latest = readLatestDocs();
    const stored = latest.find((x) => x && x.id === id);
    const local = docs.find((x) => x && x.id === id);
    const d = stored || local;
    if (!d) return;
    docs = stored ? latest : (latest.length ? latest.concat([local]) : [local]);
    openDoc(d);
  }

  function handleFile(file) {
    if (!file) return;
    const name = (file.name || "").toLowerCase();
    const isDocx = name.endsWith(".docx") || file.type === window.DocxTool.DOCX_MIME;
    if (isDocx) {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const res = await window.DocxTool.importDocx(reader.result);
          const baseTitle = res.title || (file.name || "Imported document").replace(/\.docx$/i, "");
          const d = newDoc(baseTitle, res.blocks);
          openDoc(d);
          toast("Opened Word document. It is saved in this browser.");
        } catch (err) {
          toast((err && err.message) || "We could not open that Word file. It may be damaged.", true);
        }
      };
      reader.onerror = () => toast("We could not read that file. Please try again.", true);
      reader.readAsArrayBuffer(file);
      return;
    }
    if (name.endsWith(".ddoc") || name.endsWith(".json")) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (!data || !Array.isArray(data.blocks)) throw new Error("This file does not contain DebateDesk blocks.");
          const title = typeof data.title === "string" && data.title.trim() ? data.title.trim() : (file.name || "Imported document").replace(/\.(ddoc|json)$/i, "");
          const d = newDoc(title, data.blocks.map((b) => {
            const out = { type: b && b.type, html: b && b.html };
            if (b && b.mark) out.mark = b.mark;
            return out;
          }), (data.sectionBudget !== undefined && data.sectionBudget !== null && Number.isFinite(Number(data.sectionBudget))) ? data.sectionBudget : undefined);
          openDoc(d);
          toast("Opened DebateDesk file. It is saved in this browser.");
        } catch (err) {
          toast((err && err.message) || "We could not read that file. It may be damaged.", true);
        }
      };
      reader.onerror = () => toast("We could not read that file. Please try again.", true);
      reader.readAsText(file);
      return;
    }
    toast("We could not open that file. Please choose a .docx, .ddoc, or .json file.", true);
  }

  function buildDocumentPayload(doc) {
    const d = doc || state.doc;
    const budget = docBudget(d);
    const payload = {
      format: "debatedesk",
      version: 1,
      title: d.title || "Untitled document",
      savedAt: new Date().toISOString(),
      sectionBudget: budget,
      blocks: (d.blocks || []).map(blockToStored),
    };
    return payload;
  }

  function saveNativeFile() {
    if (state.view !== "editor" || !state.doc) return;
    autosave.flush();
    flushSave();
    const payload = buildDocumentPayload(state.doc);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    downloadBlob(blob, safeFilename(state.doc.title, ".ddoc"));
    toast("Saved " + safeFilename(state.doc.title, ".ddoc"));
  }

  async function shareDocument() {
    if (state.view !== "editor" || !state.doc) return;
    const btn = $("#share-doc-btn");
    if (btn) btn.disabled = true;
    try {
      autosave.flush();
      flushSave();
      const title = state.doc.title || "Untitled document";
      const payload = buildDocumentPayload(state.doc);
      const ddocName = safeFilename(title, ".ddoc");
      const ddocText = JSON.stringify(payload, null, 2);
      const ddocFile = typeof File === "function"
        ? new File([ddocText], ddocName, { type: "application/json" })
        : null;
      let pdfFile = null;
      if (window.PdfTool) {
        try {
          const blob = await window.PdfTool.exportPdf({ title, blocks: state.doc.blocks });
          pdfFile = new File([blob], safeFilename(title, ".pdf"), { type: "application/pdf" });
        } catch (e) { /* Share the .ddoc alone if the PDF cannot be made. */ }
      }
      const canShareFiles = (list) => {
        if (!list || !list.length || typeof navigator.canShare !== "function") return false;
        try { return !!navigator.canShare({ files: list }); } catch (e) { return false; }
      };
      let files = [];
      if (ddocFile && canShareFiles([ddocFile])) files = [ddocFile];
      if (pdfFile) {
        const both = ddocFile ? [pdfFile, ddocFile] : [pdfFile];
        if (canShareFiles(both)) files = both;
        else if (!files.length && canShareFiles([pdfFile])) files = [pdfFile];
      }
      const canShareFilesNow = files.length > 0 && typeof navigator.share === "function" && canShareFiles(files);
      if (canShareFilesNow) {
        try {
          await navigator.share({ files, title, text: "DebateDesk case: " + title });
          toast(files.length > 1 ? "Shared .pdf and .ddoc files." : "Shared " + files[0].name + ".");
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return; // The user closed the share sheet.
        }
      }
      downloadBlob(new Blob([ddocText], { type: "application/json" }), ddocName);
      toast("Share sheet is not available here. Downloaded " + ddocName + ".");
    } catch (err) {
      toast((err && err.message) || "Could not share this document.", true);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function exportDocxFile() {
    if (state.view !== "editor" || !state.doc) return;
    const btn = $("#export-docx-btn");
    if (btn) btn.disabled = true;
    try {
      autosave.flush();
      flushSave();
      const cs = getComputedStyle(document.documentElement);
      const blob = await window.DocxTool.exportDocx(
        { title: state.doc.title, blocks: state.doc.blocks },
        {
          highlight: cs.getPropertyValue("--amber").trim(),
          highlightText: cs.getPropertyValue("--hl-ink").trim(),
        }
      );
      downloadBlob(blob, safeFilename(state.doc.title, ".docx"));
      toast("Exported " + safeFilename(state.doc.title, ".docx"));
    } catch (err) {
      toast((err && err.message) || "Could not export the .docx file.", true);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function exportPdfFile() {
    if (state.view !== "editor" || !state.doc) return;
    if (!window.PdfTool) { toast("The PDF writer is not loaded.", true); return; }
    const btn = $("#export-pdf-btn");
    if (btn) btn.disabled = true;
    try {
      autosave.flush();
      flushSave();
      const blob = await window.PdfTool.exportPdf({ title: state.doc.title || "Untitled document", blocks: state.doc.blocks });
      downloadBlob(blob, safeFilename(state.doc.title, ".pdf"));
      toast("Exported " + safeFilename(state.doc.title, ".pdf"));
    } catch (err) {
      toast((err && err.message) || "Could not export the PDF file.", true);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  /* ---------- Import a plain text or Markdown document ---------- */
  const IMPORT_TEMPLATE_LABELS = {
    none: "One section (no template)",
    "1ac1nc": "1AC / 1NC",
    rebuttal: "Rebuttal",
    blockfile: "Block file",
    case: "Case outline",
    outline: "Blank outline",
  };
  let importState = null;

  function importHeadingText(text) {
    return String(text || "")
      .replace(/\\([\\`*_{}\[\]()#+\-.!])/g, "$1")
      .replace(/[*_`~]+/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function importHeadingType(level) {
    if (level <= 1) return "pocket";
    if (level === 2) return "hat";
    return "block";
  }

  function parseImportedText(raw, fileName) {
    const text = String(raw || "").replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");
    const lines = text.split("\n");
    const tokens = [];
    let para = [];
    const flushPara = () => {
      if (!para.length) return;
      const joined = para.join(" ").replace(/\s+/g, " ").trim();
      if (joined) tokens.push({ kind: "para", text: joined });
      para = [];
    };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) { flushPara(); continue; }
      const atx = line.match(/^\s{0,3}(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$/);
      if (atx) {
        flushPara();
        tokens.push({ kind: "heading", level: atx[1].length, text: atx[2].trim() });
        continue;
      }
      if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) { flushPara(); continue; }
      const next = lines[i + 1];
      if (next && /^\s{0,3}(=+|-+)\s*$/.test(next) && !/^\s{0,3}([-*+]|\d+\.)\s+/.test(line)) {
        flushPara();
        tokens.push({ kind: "heading", level: next.trim().charAt(0) === "=" ? 1 : 2, text: line.trim() });
        i++;
        continue;
      }
      para.push(line.trim());
    }
    flushPara();
    const baseName = String(fileName || "").replace(/^.*[\\/]/, "").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim() || "Imported document";
    let title = baseName;
    let bodyTokens = tokens;
    const firstIdx = tokens.findIndex((t) => t.kind === "heading");
    if (firstIdx >= 0 && tokens[firstIdx].level === 1) {
      const before = tokens.slice(0, firstIdx);
      if (!before.some((t) => t.kind === "para")) {
        const h1 = importHeadingText(tokens[firstIdx].text);
        if (h1) title = h1;
        bodyTokens = tokens.filter((_, idx) => idx !== firstIdx);
      }
    }
    const preamble = [];
    const sections = [];
    let cur = null;
    bodyTokens.forEach((tok) => {
      if (tok.kind === "heading") {
        cur = { title: importHeadingText(tok.text) || "Untitled section", level: tok.level, paragraphs: [] };
        sections.push(cur);
      } else if (cur) {
        cur.paragraphs.push(tok.text);
      } else {
        preamble.push(tok.text);
      }
    });
    return { baseName, title, preamble, sections, hasHeadings: sections.length > 0 };
  }

  function populateImportTemplateSelect() {
    const sel = $("#import-template-select");
    if (!sel || sel.options.length) return;
    Object.keys(IMPORT_TEMPLATE_LABELS).forEach((key) => {
      const opt = document.createElement("option");
      opt.value = key;
      opt.textContent = IMPORT_TEMPLATE_LABELS[key];
      sel.appendChild(opt);
    });
    sel.value = "none";
  }

  function buildImportedBlocks() {
    if (!importState || !importState.parsed) return [];
    const parsed = importState.parsed;
    const blocks = [];
    const addBody = (p) => { if (String(p || "").trim()) blocks.push({ type: "body", html: escapeHtml(p) }); };
    if (parsed.hasHeadings) {
      parsed.preamble.forEach(addBody);
      parsed.sections.forEach((sec) => {
        blocks.push({ type: importHeadingType(sec.level), html: escapeHtml(sec.title) });
        sec.paragraphs.forEach(addBody);
      });
      return blocks;
    }
    const paras = parsed.preamble.slice();
    const key = importState.templateKey || "none";
    if (key === "none") {
      blocks.push({ type: "hat", html: escapeHtml(importState.title || parsed.title || "Imported text") });
      paras.forEach(addBody);
      return blocks;
    }
    const tpl = DOC_TEMPLATES[key] || DOC_TEMPLATES.case;
    const heads = (tpl && tpl.blocks ? tpl.blocks : [])
      .filter((b) => b && SECTION_LEVELS[b.type])
      .map((b) => ({ type: b.type, html: escapeHtml(b.text || "Section") }));
    if (!heads.length) heads.push({ type: "hat", html: escapeHtml(importState.title || parsed.title || "Imported text") });
    heads.forEach((head, idx) => {
      blocks.push(head);
      if (idx === 0) paras.forEach(addBody);
    });
    return blocks;
  }

  function renderImportPreview() {
    if (!importState || !importState.parsed) return;
    const blocks = buildImportedBlocks();
    const summary = $("#import-summary");
    const preview = $("#import-preview");
    const addBtn = $("#import-add-btn");
    const sections = blocks.filter((b) => SECTION_LEVELS[b.type]).length;
    const words = wordCount(blocks);
    const paras = blocks.filter((b) => b.type === "body").length;
    if (addBtn) addBtn.disabled = !blocks.length;
    if (summary) {
      summary.textContent = sections + " section" + (sections === 1 ? "" : "s") + " · " + words + " word" + (words === 1 ? "" : "s") + " · " + paras + " evidence block" + (paras === 1 ? "" : "s");
    }
    if (!preview) return;
    let html = "";
    let group = null;
    const groups = [];
    blocks.forEach((b) => {
      if (SECTION_LEVELS[b.type]) {
        group = { title: htmlToText(b.html), paras: [], preamble: false };
        groups.push(group);
      } else if (b.type === "body") {
        if (!group) { group = { title: "Opening text", paras: [], preamble: true }; groups.push(group); }
        group.paras.push(htmlToText(b.html));
      }
    });
    groups.forEach((g) => {
      const previewText = g.paras.join(" ").replace(/\s+/g, " ").trim();
      const short = previewText.length > 160 ? previewText.slice(0, 160) + "…" : previewText;
      html += '<div class="import-preview-section' + (g.preamble ? " is-preamble" : "") + '" data-import-section="' + (g.preamble ? "0" : "1") + '"><div class="import-preview-head"><strong>' + escapeHtml(g.title || "Untitled section") + '</strong><span>' + g.paras.length + " paragraph" + (g.paras.length === 1 ? "" : "s") + '</span></div>' + (short ? '<p>' + escapeHtml(short) + '</p>' : '<p class="is-empty">No paragraphs in this section.</p>') + '</div>';
    });
    preview.innerHTML = html || '<p class="hint">This file has no text.</p>';
  }

  function openImportPreview(file, text) {
    const parsed = parseImportedText(text, file.name || "Imported document");
    if (!parsed.preamble.length && !parsed.sections.length) { toast("That file is empty. Choose a text or Markdown file with some text.", true); return; }
    importState = { fileName: file.name || "", parsed, title: parsed.title, templateKey: "none" };
    populateImportTemplateSelect();
    const sel = $("#import-template-select");
    if (sel) sel.value = "none";
    const row = $("#import-template-row");
    if (row) row.hidden = parsed.hasHeadings;
    const titleInp = $("#import-title-input");
    if (titleInp) titleInp.value = parsed.title;
    renderImportPreview();
    openDialog("import-dialog");
    setTimeout(() => { if (titleInp) titleInp.focus(); }, 30);
  }

  function handleImportFile(file) {
    if (!file) return;
    const name = String(file.name || "").toLowerCase();
    const okExt = /\.(txt|md|markdown|text)$/.test(name);
    const okType = /^text\/(plain|markdown|x-markdown)$/.test(String(file.type || ""));
    if (!okExt && !okType) { toast("Choose a plain text (.txt) or Markdown (.md) file.", true); return; }
    const reader = new FileReader();
    reader.onload = () => openImportPreview(file, reader.result);
    reader.onerror = () => toast("We could not read that file. Please try again.", true);
    reader.readAsText(file);
  }

  function applyDocumentImport() {
    if (!importState || !importState.parsed) return;
    const blocks = buildImportedBlocks();
    if (!blocks.length) { toast("Add some text before you import.", true); return; }
    const titleInp = $("#import-title-input");
    const title = String((titleInp && titleInp.value) || importState.title || importState.parsed.title || "Imported document").trim().slice(0, 160) || "Imported document";
    const sections = blocks.filter((b) => SECTION_LEVELS[b.type]).length;
    const words = wordCount(blocks);
    if (state.view === "editor" && state.doc) { autosave.flush(); flushSave("leave"); }
    closeDialog($("#import-dialog"));
    const d = newDoc(title, blocks);
    openDoc(d);
    flushSave("import");
    importState = null;
    toast("Imported “" + title + "”: " + sections + " section" + (sections === 1 ? "" : "s") + ", " + words + " word" + (words === 1 ? "" : "s") + ".");
  }

  const DOC_TEMPLATES = {
    blank: { title: "Untitled document", blocks: [{ type: "plain", text: "" }] },
    "1ac1nc": {
      title: "1AC / 1NC outline",
      blocks: [
        { type: "pocket", text: "1AC — Affirmative" },
        { type: "plain", text: "Hint: Write the resolution, then define the key terms." },
        { type: "hat", text: "Contention 1: [Main claim]" },
        { type: "plain", text: "Hint: Write one claim sentence. Add a Tag, Cite, and evidence under this line." },
        { type: "hat", text: "Contention 2: [Main claim]" },
        { type: "plain", text: "Hint: Write one claim sentence. Add a Tag, Cite, and evidence under this line." },
        { type: "hat", text: "Underview" },
        { type: "plain", text: "Hint: Explain the role of the ballot and how the judge should weigh the round." },
        { type: "hat", text: "Voters" },
        { type: "plain", text: "Hint: List the reasons you win: scope, severity, timeframe, and probability." },
        { type: "pocket", text: "1NC — Negative" },
        { type: "plain", text: "Hint: Put off-case positions first, then answer each contention on the affirmative." },
        { type: "hat", text: "Off-case" },
        { type: "plain", text: "Hint: Add a Topicality, Disadvantage, or Counterplan heading here." },
        { type: "hat", text: "Case attacks" },
        { type: "plain", text: "Hint: Answer Contention 1 and Contention 2 with link turns, no-links, and impact turns." },
      ],
    },
    rebuttal: {
      title: "Rebuttal outline",
      blocks: [
        { type: "pocket", text: "Rebuttal" },
        { type: "plain", text: "Hint: Start with the strongest argument you win and the voters you will use." },
        { type: "hat", text: "Flow the round" },
        { type: "plain", text: "Hint: List their main arguments in the order they spoke." },
        { type: "hat", text: "Line by line" },
        { type: "plain", text: "Hint: Answer each argument with a cite, analytic, or turn under its own heading." },
        { type: "hat", text: "Weighing" },
        { type: "plain", text: "Hint: Explain why your impacts matter more or happen sooner." },
        { type: "hat", text: "Voters" },
        { type: "plain", text: "Hint: Write the three reasons the judge should vote for you." },
      ],
    },
    blockfile: {
      title: "Block file",
      blocks: [
        { type: "pocket", text: "Block file" },
        { type: "plain", text: "Hint: One block per answer. Put the block claim in the Hat, then add Tags, Cites, and evidence." },
        { type: "hat", text: "Block 1: [Their argument]" },
        { type: "plain", text: "Hint: Write the answer claim, then add your Tag, Cite, and evidence under this line." },
        { type: "hat", text: "Block 2: [Their argument]" },
        { type: "plain", text: "Hint: Write the answer claim, then add your Tag, Cite, and evidence under this line." },
        { type: "hat", text: "Block 3: [Their argument]" },
        { type: "plain", text: "Hint: Add more blocks as you cut more evidence." },
      ],
    },
    case: {
      title: "Case outline",
      blocks: [
        { type: "pocket", text: "Case outline" },
        { type: "plain", text: "Hint: Plan the case before you cut evidence." },
        { type: "hat", text: "Contention 1: [Claim]" },
        { type: "plain", text: "Hint: Add two or three supporting points as Tags." },
        { type: "hat", text: "Contention 2: [Claim]" },
        { type: "plain", text: "Hint: Add two or three supporting points as Tags." },
        { type: "hat", text: "Underview" },
        { type: "plain", text: "Hint: Explain your framework and how the judge should weigh the round." },
        { type: "hat", text: "Voters" },
        { type: "plain", text: "Hint: List the reasons you win and the impact you want the judge to vote on." },
      ],
    },
    outline: {
      title: "Untitled outline",
      blocks: [
        { type: "plain", text: "Hint: Press F4 for a Pocket, F5 for a Hat, and F6 for a Block. Press F7 for a Tag inside a section." },
        { type: "pocket", text: "Pocket 1" },
        { type: "plain", text: "Hint: Name the main part of your case here." },
        { type: "hat", text: "Section 1" },
        { type: "plain", text: "Hint: Add a claim or heading under this section." },
        { type: "block", text: "Block 1" },
        { type: "plain", text: "Hint: Add details, or turn this into a Tag with F7." },
      ],
    },
  };

  function openTemplatePicker() {
    openDialog("template-dialog");
    setTimeout(() => { const b = $("#template-dialog [data-template]"); if (b) b.focus(); }, 30);
  }

  function createDocumentFromTemplate(key) {
    const tpl = DOC_TEMPLATES[key] || DOC_TEMPLATES.blank;
    if (state.view === "editor" && state.doc) { autosave.flush(); flushSave("leave"); }
    const blocks = tpl.blocks.map((b) => ({ type: b.type, html: escapeHtml(b.text || "") }));
    const d = newDoc(tpl.title, blocks);
    openDoc(d);
    const dlg = $("#template-dialog");
    if (dlg && dlg.open) closeDialog(dlg);
    if (key !== "blank" && tpl.blocks.length) toast("Created “" + tpl.title + "”. Replace the Hint lines as you write.");
  }

  function newBlankDocument() {
    if (state.view === "editor" && state.doc) { autosave.flush(); flushSave("leave"); }
    const d = newDoc("Untitled document", [{ type: "plain", html: "" }]);
    openDoc(d);
  }

  function newDocument() { openTemplatePicker(); }

  /* =========================================================
     SETTINGS / THEME / CONDENSE
     ========================================================= */
  const systemDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function resolvedTheme() {
    if (settings.theme === "dark") return "dark";
    if (settings.theme === "light") return "light";
    return systemDark && systemDark.matches ? "dark" : "light";
  }

  /* ---------- Custom themes ---------- */
  const THEME_VARS = [
    "--bg", "--surface", "--surface-2", "--surface-3", "--ink", "--ink-2", "--muted", "--faint",
    "--line", "--line-strong", "--accent", "--accent-hover", "--accent-soft", "--accent-ring", "--accent-ink",
    "--green", "--green-soft", "--amber", "--amber-soft", "--hl-ink", "--danger", "--danger-soft",
    "--workspace", "--page", "--tag-bg", "--cite-bg", "--body-bg", "--analytic-bg",
    "--shadow-sm", "--shadow-md", "--shadow-lg",
  ];
  const THEME_COLOR_KEYS = ["bg", "surface", "ink", "accent", "highlight"];
  let themeDraftId = null;
  let themePreviewDirty = false;

  function isValidHex(v) { return /^#[0-9a-fA-F]{6}$/.test(String(v || "")); }
  function expandHex(v) {
    let s = String(v || "").trim();
    if (/^#[0-9a-fA-F]{3}$/.test(s)) s = "#" + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
    return isValidHex(s) ? s.toLowerCase() : null;
  }
  function normalizeThemeColors(raw) {
    if (!raw || typeof raw !== "object") return null;
    const out = {};
    for (const key of THEME_COLOR_KEYS) {
      const hex = expandHex(raw[key]);
      if (!hex) return null;
      out[key] = hex;
    }
    return out;
  }
  function hexToRgb(hex) {
    const s = String(hex || "#000000").replace("#", "");
    const full = s.length === 3 ? s[0] + s[0] + s[1] + s[1] + s[2] + s[2] : s.padEnd(6, "0");
    return { r: parseInt(full.slice(0, 2), 16) || 0, g: parseInt(full.slice(2, 4), 16) || 0, b: parseInt(full.slice(4, 6), 16) || 0 };
  }
  function rgbToHex(r, g, b) {
    const to = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
    return "#" + to(r) + to(g) + to(b);
  }
  function mixColor(a, b, weightA) {
    const A = hexToRgb(a), B = hexToRgb(b);
    const w = clamp(weightA, 0, 1);
    return rgbToHex(A.r * w + B.r * (1 - w), A.g * w + B.g * (1 - w), A.b * w + B.b * (1 - w));
  }
  function rgbaColor(hex, alpha) {
    const c = hexToRgb(hex);
    return "rgba(" + c.r + ", " + c.g + ", " + c.b + ", " + alpha + ")";
  }
  function colorLuminance(hex) {
    const c = hexToRgb(hex);
    return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
  }
  function buildThemePalette(colors) {
    const { bg, surface, ink, accent, highlight } = colors;
    const dark = colorLuminance(bg) < 0.45;
    const green = dark ? "#63c79b" : "#1b7a56";
    const danger = dark ? "#ff7a70" : "#c63a32";
    const accentHover = dark ? mixColor(accent, "#ffffff", 0.86) : mixColor(accent, "#000000", 0.88);
    return {
      "--bg": bg,
      "--surface": surface,
      "--surface-2": mixColor(surface, bg, 0.65),
      "--surface-3": mixColor(surface, bg, 0.32),
      "--ink": ink,
      "--ink-2": mixColor(ink, bg, 0.8),
      "--muted": mixColor(ink, bg, 0.56),
      "--faint": mixColor(ink, bg, 0.4),
      "--line": mixColor(ink, bg, 0.14),
      "--line-strong": mixColor(ink, bg, 0.28),
      "--accent": accent,
      "--accent-hover": accentHover,
      "--accent-soft": mixColor(accent, surface, 0.13),
      "--accent-ring": rgbaColor(accent, 0.24),
      "--accent-ink": colorLuminance(accent) > 0.58 ? "#10131a" : "#ffffff",
      "--green": green,
      "--green-soft": mixColor(green, surface, 0.12),
      "--amber": highlight,
      "--amber-soft": mixColor(highlight, surface, 0.25),
      "--hl-ink": colorLuminance(highlight) > 0.55 ? "#071a21" : "#ffffff",
      "--danger": danger,
      "--danger-soft": mixColor(danger, surface, 0.14),
      "--workspace": dark ? bg : mixColor(bg, ink, 0.96),
      "--page": surface,
      "--tag-bg": mixColor(accent, surface, 0.08),
      "--cite-bg": mixColor(bg, surface, 0.5),
      "--body-bg": surface,
      "--analytic-bg": mixColor(green, surface, 0.1),
      "--shadow-sm": dark ? "0 1px 2px rgba(0, 0, 0, 0.25)" : "0 1px 2px rgba(22, 24, 28, 0.05)",
      "--shadow-md": dark ? "0 12px 34px rgba(0, 0, 0, 0.32)" : "0 10px 30px rgba(22, 24, 28, 0.08)",
      "--shadow-lg": dark ? "0 28px 70px rgba(0, 0, 0, 0.55)" : "0 24px 64px rgba(15, 17, 20, 0.24)",
    };
  }
  function clearCustomThemeVars() {
    const st = document.documentElement.style;
    THEME_VARS.forEach((v) => st.removeProperty(v));
  }
  function applyCustomPalette(colors) {
    const palette = buildThemePalette(colors);
    clearCustomThemeVars();
    const st = document.documentElement.style;
    Object.keys(palette).forEach((k) => st.setProperty(k, palette[k]));
    const dark = colorLuminance(colors.bg) < 0.45;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    st.colorScheme = dark ? "dark" : "light";
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", colors.bg);
  }
  function activeCustomTheme() {
    if (!settings.customTheme) return null;
    return (settings.customThemes || []).find((t) => t.id === settings.customTheme) || null;
  }

  function applyTheme(previewColors) {
    const custom = previewColors ? null : activeCustomTheme();
    const meta = $('meta[name="theme-color"]');
    if (previewColors) {
      applyCustomPalette(previewColors);
    } else if (custom) {
      applyCustomPalette(custom.colors);
    } else {
      clearCustomThemeVars();
      document.documentElement.style.removeProperty("color-scheme");
      const theme = resolvedTheme();
      document.documentElement.dataset.theme = theme;
      if (meta) meta.setAttribute("content", theme === "dark" ? "#151412" : "#f6f6f3");
    }
    $$('input[name="theme"]').forEach((r) => { r.checked = !previewColors && !custom && r.value === (settings.theme || "system"); });
    renderCustomThemeOptions();
  }

  function setTheme(value) {
    settings.theme = ["system", "light", "dark"].includes(value) ? value : "system";
    settings.customTheme = "";
    writeJson(KEYS.settings, settings);
    applyTheme();
    if ($("#settings-dialog").open) loadThemeEditor(activeCustomTheme());
  }

  function renderCustomThemeOptions() {
    const sel = $("#custom-theme-select");
    if (!sel) return;
    const current = activeCustomTheme() ? settings.customTheme : "";
    sel.innerHTML = '<option value="">None — use System, Light, or Dark</option>';
    (settings.customThemes || []).forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = t.name;
      sel.appendChild(opt);
    });
    sel.value = current;
  }

  function readThemeEditor() {
    return {
      name: ($("#theme-name").value || "").trim(),
      colors: {
        bg: $("#theme-bg").value,
        surface: $("#theme-surface").value,
        ink: $("#theme-ink").value,
        accent: $("#theme-accent").value,
        highlight: $("#theme-highlight").value,
      },
    };
  }

  function updateHighlightSwatches(hex) {
    const val = expandHex(hex);
    $$("#theme-highlight-swatches [data-highlight-swatch]").forEach((btn) => {
      btn.classList.toggle("is-active", expandHex(btn.dataset.highlightSwatch) === val);
    });
  }

  function fillThemeEditor(theme) {
    const defaults = theme && theme.colors ? theme.colors : { bg: "#f5f4f0", surface: "#ffffff", ink: "#1c1e21", accent: "#315fe8", highlight: "#00e5ff" };
    $("#theme-name").value = theme && theme.name ? theme.name : "";
    $("#theme-bg").value = expandHex(defaults.bg) || "#f5f4f0";
    $("#theme-surface").value = expandHex(defaults.surface) || "#ffffff";
    $("#theme-ink").value = expandHex(defaults.ink) || "#1c1e21";
    $("#theme-accent").value = expandHex(defaults.accent) || "#315fe8";
    $("#theme-highlight").value = expandHex(defaults.highlight) || "#00e5ff";
    updateHighlightSwatches($("#theme-highlight").value);
  }

  function loadThemeEditor(theme) {
    if (theme && theme.id) {
      themeDraftId = theme.id;
      fillThemeEditor(theme);
      $("#theme-editor-title").textContent = "Edit custom theme";
      $("#theme-delete-btn").disabled = false;
    } else {
      themeDraftId = null;
      fillThemeEditor(null);
      $("#theme-editor-title").textContent = "New custom theme";
      $("#theme-delete-btn").disabled = true;
    }
    $("#theme-draft-note").textContent = theme ? "" : "Not saved yet.";
    themePreviewDirty = false;
  }

  function prepareThemeUI() {
    renderCustomThemeOptions();
    loadThemeEditor(activeCustomTheme());
    renderCustomThemeOptions();
  }

  function previewThemeFromEditor() {
    const draft = readThemeEditor();
    const colors = normalizeThemeColors(draft.colors);
    if (!colors) return;
    themePreviewDirty = true;
    applyTheme(colors);
    updateHighlightSwatches(draft.colors.highlight);
    $$('input[name="theme"]').forEach((r) => { r.checked = false; });
    $("#theme-draft-note").textContent = "Preview — click Save theme to keep it.";
  }

  function saveThemeFromEditor() {
    const draft = readThemeEditor();
    const colors = normalizeThemeColors(draft.colors);
    if (!colors) { toast("Please pick a valid hex color for every field.", true); return; }
    const name = draft.name || "My theme";
    let theme = themeDraftId ? (settings.customThemes || []).find((t) => t.id === themeDraftId) : null;
    if (theme) {
      theme.name = name;
      theme.colors = colors;
    } else {
      theme = { id: "theme-" + uid(), name, colors };
      settings.customThemes.push(theme);
      themeDraftId = theme.id;
    }
    settings.customTheme = theme.id;
    writeJson(KEYS.settings, settings);
    themePreviewDirty = false;
    applyTheme();
    loadThemeEditor(theme);
    renderCustomThemeOptions();
    toast("Theme “" + name + "” saved.");
  }

  function deleteEditorTheme() {
    if (!themeDraftId) { loadThemeEditor(null); return; }
    const theme = (settings.customThemes || []).find((t) => t.id === themeDraftId);
    settings.customThemes = (settings.customThemes || []).filter((t) => t.id !== themeDraftId);
    if (settings.customTheme === themeDraftId) settings.customTheme = "";
    writeJson(KEYS.settings, settings);
    themePreviewDirty = false;
    applyTheme();
    loadThemeEditor(activeCustomTheme());
    renderCustomThemeOptions();
    toast(theme ? "Theme “" + theme.name + "” deleted." : "Theme deleted.");
  }

  function exportEditorTheme() {
    const draft = readThemeEditor();
    const colors = normalizeThemeColors(draft.colors);
    if (!colors) { toast("Pick a valid color for every field first.", true); return; }
    const name = draft.name || "My theme";
    const payload = { format: "debatedesk-theme", version: 1, name, colors };
    downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), safeFilename(name, ".ddtheme.json"));
    toast("Exported theme “" + name + "”.");
  }

  function importThemeFromText(text) {
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error("That file is not valid JSON."); }
    if (!data || typeof data !== "object") throw new Error("That file is not a DebateDesk theme.");
    if (data.format && data.format !== "debatedesk-theme") throw new Error("That file is not a DebateDesk theme.");
    const colors = normalizeThemeColors(data.colors || data);
    if (!colors) throw new Error("The theme needs bg, surface, ink, accent, and highlight as six-digit hex colors.");
    const name = String(data.name || "Imported theme").trim().slice(0, 40) || "Imported theme";
    let theme = (settings.customThemes || []).find((t) => t.name.toLowerCase() === name.toLowerCase());
    if (theme) {
      theme.colors = colors;
    } else {
      theme = { id: "theme-" + uid(), name, colors };
      settings.customThemes.push(theme);
    }
    settings.customTheme = theme.id;
    writeJson(KEYS.settings, settings);
    themePreviewDirty = false;
    applyTheme();
    loadThemeEditor(theme);
    renderCustomThemeOptions();
    return theme;
  }

  /* ---------- Plugin and theme backup ---------- */
  function buildProfileBackup() {
    const core = window.DebateDeskPlugins;
    const plugins = core && core.exportProfile ? core.exportProfile() : [];
    const themes = (settings.customThemes || [])
      .filter((t) => t && normalizeThemeColors(t.colors))
      .map((t) => ({ id: t.id, name: t.name, colors: normalizeThemeColors(t.colors) }));
    return {
      format: "debatedesk-profile",
      version: 1,
      exportedAt: new Date().toISOString(),
      activeTheme: activeCustomTheme() ? settings.customTheme : "",
      plugins,
      themes,
    };
  }

  function exportProfileBackup() {
    const payload = buildProfileBackup();
    const date = new Date().toISOString().slice(0, 10);
    downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), "DebateDesk-backup-" + date + ".ddprofile.json");
    const p = payload.plugins.length;
    const t = payload.themes.length;
    toast("Exported backup with " + p + " plugin" + (p === 1 ? "" : "s") + " and " + t + " theme" + (t === 1 ? "" : "s") + ".");
    return payload;
  }

  function importProfileFromText(text) {
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error("That file is not valid JSON."); }
    if (!data || typeof data !== "object" || data.format !== "debatedesk-profile") {
      throw new Error("That file is not a DebateDesk backup.");
    }
    if (data.version != null && Number(data.version) > 1) {
      throw new Error("That backup was made by a newer version of DebateDesk.");
    }
    if (!Array.isArray(data.themes) && !Array.isArray(data.plugins)) {
      throw new Error("That backup has no plugins or themes.");
    }
    const summary = {
      plugins: { added: 0, updated: 0, failed: 0, errors: [] },
      themes: { added: 0, updated: 0, failed: 0 },
    };
    const idMap = {};
    let activeChanged = false;
    (Array.isArray(data.themes) ? data.themes : []).forEach((raw) => {
      const colors = raw && normalizeThemeColors(raw.colors);
      if (!colors) { summary.themes.failed++; return; }
      const name = String(raw.name || "Imported theme").trim().slice(0, 40) || "Imported theme";
      let theme = (settings.customThemes || []).find((t) => t && t.name.toLowerCase() === name.toLowerCase());
      if (theme) {
        theme.colors = colors;
        summary.themes.updated++;
      } else {
        let id = typeof raw.id === "string" && /^theme-[a-z0-9-]+$/i.test(raw.id) ? raw.id : "theme-" + uid();
        while ((settings.customThemes || []).some((t) => t && t.id === id)) id = "theme-" + uid();
        theme = { id, name, colors };
        settings.customThemes.push(theme);
        summary.themes.added++;
      }
      if (raw.id) idMap[raw.id] = theme.id;
    });
    if (typeof data.activeTheme === "string" && idMap[data.activeTheme]) {
      settings.customTheme = idMap[data.activeTheme];
      activeChanged = true;
    }
    if (summary.themes.added || summary.themes.updated || activeChanged) writeJson(KEYS.settings, settings);
    if (summary.themes.added || summary.themes.updated) {
      themePreviewDirty = false;
      applyTheme();
      loadThemeEditor(activeCustomTheme());
      renderCustomThemeOptions();
    }
    const core = window.DebateDeskPlugins;
    if (core && core.importProfile && Array.isArray(data.plugins)) {
      summary.plugins = core.importProfile(data.plugins);
    }
    return summary;
  }

  /* ---------- Full backup of all documents, themes, quick cards, and settings ---------- */
  function buildFullBackup() {
    const latest = readLatestDocs();
    const docsMap = new Map();
    latest.forEach((d) => { if (d && d.id) docsMap.set(d.id, d); });
    if (state.view === "editor" && state.doc) {
      const current = state.doc;
      docsMap.set(current.id, current);
    }
    const documents = Array.from(docsMap.values()).map((d) => {
      const out = {
        id: String(d.id),
        title: String(d.title || "Untitled document").slice(0, 160),
        blocks: (Array.isArray(d.blocks) && d.blocks.length ? d.blocks : [{ type: "plain", html: "" }]).map(blockToStored),
        createdAt: Number(d.createdAt) || Date.now(),
        updatedAt: Number(d.updatedAt) || Date.now(),
        rev: Number(d.rev) || 0,
        depth: clamp(Number(d.depth) || 4, 1, 4),
      };
      if (d.pinned) { out.pinned = true; out.pinnedAt = Number(d.pinnedAt) || 0; }
      if (d.sectionBudget !== undefined && d.sectionBudget !== null && d.sectionBudget !== "" && Number.isFinite(Number(d.sectionBudget))) {
        out.sectionBudget = clamp(Math.round(Number(d.sectionBudget)), 0, 5000);
      }
      return out;
    });
    const themes = (settings.customThemes || [])
      .filter((t) => t && normalizeThemeColors(t.colors))
      .map((t) => ({ id: t.id, name: t.name, colors: normalizeThemeColors(t.colors) }));
    const settingsData = {
      theme: settings.theme,
      condense: !!settings.condense,
      depth: clamp(Number(settings.depth) || 4, 1, 4),
      authorStyle: settings.authorStyle,
      customTheme: activeCustomTheme() ? settings.customTheme : "",
      docScale: settings.docScale,
      pageWidth: settings.pageWidth,
      density: settings.density,
      pageRadius: settings.pageRadius,
      docFont: settings.docFont,
      presetVersion: settings.presetVersion,
      docSort: settings.docSort,
      librarySort: settings.librarySort,
      sectionBudget: settings.sectionBudget,
      readScale: settings.readScale,
      readFocus: settings.readFocus,
      readHideMarks: settings.readHideMarks,
      timerSpeak: settings.timerSpeak,
      timerPrep: settings.timerPrep,
      timerCustomMin: settings.timerCustomMin,
      timerCountUp: settings.timerCountUp,
      speechPresets: speechPresets.map((p) => Object.assign({}, p)),
    };
    const cards = (quickCards || []).map((c) => ({
      id: typeof c.id === "string" && c.id ? c.id : "q-" + uid(),
      name: String(c.name || "Untitled card").slice(0, 80),
      tag: String(c.tag || ""),
      cite: String(c.cite || ""),
      body: String(c.body || ""),
      createdAt: Number(c.createdAt) || Date.now(),
      updatedAt: Number(c.updatedAt) || Date.now(),
    }));
    return {
      format: "debatedesk-full-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      documents,
      versions: snapshotVersionsForBackup(),
      themes,
      quickCards: cards,
      settings: settingsData,
    };
  }

  function exportFullBackup() {
    if (state.view === "editor" && state.doc) {
      autosave.flush();
      captureCurrentDoc();
    }
    const payload = buildFullBackup();
    const date = new Date().toISOString().slice(0, 10);
    downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), "DebateDesk-full-backup-" + date + ".ddbackup.json");
    const d = payload.documents.length;
    const q = payload.quickCards.length;
    const t = payload.themes.length;
    toast("Exported full backup: " + d + " document" + (d === 1 ? "" : "s") + ", " + q + " quick card" + (q === 1 ? "" : "s") + ", " + t + " theme" + (t === 1 ? "" : "s") + ".");
    return payload;
  }

  function normalizeFullBackupSettings(rawSettings, rawThemes) {
    const src = rawSettings && typeof rawSettings === "object" && !Array.isArray(rawSettings) ? rawSettings : {};
    const next = {
      theme: ["system", "light", "dark"].includes(src.theme) ? src.theme : "system",
      condense: !!src.condense,
      depth: clamp(Number(src.depth) || 4, 1, 4),
      authorStyle: ["underline", "bold", "italic", "none"].includes(src.authorStyle) ? src.authorStyle : "underline",
      customTheme: typeof src.customTheme === "string" ? src.customTheme : "",
      customThemes: [],
      presetVersion: Number.isFinite(Number(src.presetVersion)) ? Number(src.presetVersion) : PRESET_VERSION,
      docScale: 100,
      pageWidth: "standard",
      density: "comfortable",
      pageRadius: 8,
      docFont: "default",
      docSort: ["recent", "name"].includes(src.docSort) ? src.docSort : "recent",
      librarySort: ["recent", "name", "words", "starred"].includes(src.librarySort) ? src.librarySort : "recent",
      readScale: [100, 118, 136].includes(Number(src.readScale)) ? Number(src.readScale) : 100,
      readFocus: src.readFocus !== false,
      readHideMarks: !!src.readHideMarks,
      timerSpeak: Number.isFinite(Number(src.timerSpeak)) ? clamp(Math.round(Number(src.timerSpeak)), 5, 1800) : 60,
      timerPrep: [0, 30, 60, 120, 180].includes(Number(src.timerPrep)) ? Number(src.timerPrep) : 60,
      timerCustomMin: Number.isFinite(Number(src.timerCustomMin)) ? clamp(Number(src.timerCustomMin), 0.5, 30) : 5,
      timerCountUp: !!src.timerCountUp,
      speechPresets: Array.isArray(src.speechPresets) ? src.speechPresets.slice(0, 30).map((p) => ({ name: String(p && p.name || "").trim().slice(0, 32), speak: clamp(Math.round(Number(p && p.speak) || 60), 5, 1800), prep: clamp(Math.round(Number(p && p.prep) || 0), 0, 1800), warning: clamp(Math.round(Number(p && p.warning) || 30), 5, 300) })).filter((p) => p.name) : undefined,
      sectionBudget: Number.isFinite(Number(src.sectionBudget)) ? clamp(Math.round(Number(src.sectionBudget)), 0, 5000) : 0,
    };
    const scale = Number(src.docScale);
    next.docScale = Number.isFinite(scale) ? clamp(Math.round(scale / 5) * 5, 80, 150) : 100;
    if (EDITOR_PAGE_WIDTHS[src.pageWidth]) next.pageWidth = src.pageWidth;
    if (["comfortable", "compact"].includes(src.density)) next.density = src.density;
    const radius = Number(src.pageRadius);
    next.pageRadius = Number.isFinite(radius) ? clamp(Math.round(radius), 0, 20) : 8;
    if (EDITOR_FONTS[src.docFont]) next.docFont = src.docFont;
    const sourceThemes = Array.isArray(rawThemes) ? rawThemes : (Array.isArray(src.customThemes) ? src.customThemes : []);
    const seenIds = new Set();
    sourceThemes.forEach((raw) => {
      if (!raw || typeof raw !== "object") return;
      const colors = normalizeThemeColors(raw.colors);
      if (!colors) return;
      let name = String(raw.name || "Imported theme").trim().slice(0, 40) || "Imported theme";
      let id = typeof raw.id === "string" && /^theme-[a-z0-9-]+$/i.test(raw.id) ? raw.id : "theme-" + uid();
      while (seenIds.has(id)) id = "theme-" + uid();
      seenIds.add(id);
      next.customThemes.push({ id, name, colors });
    });
    if (!next.customThemes.length) {
      next.customThemes = DEFAULT_CUSTOM_THEMES.map((t) => ({ id: t.id, name: t.name, colors: Object.assign({}, t.colors) }));
    }
    if (!next.customTheme || !next.customThemes.some((t) => t.id === next.customTheme)) next.customTheme = "";
    return next;
  }

  function parseFullBackupObject(data) {
    if (!Array.isArray(data.documents)) throw new Error("That backup has no document list.");
    if (!Array.isArray(data.quickCards)) throw new Error("That backup has no quick card list.");
    if (!data.settings || typeof data.settings !== "object" || Array.isArray(data.settings)) throw new Error("That backup has no settings.");
    if (data.themes != null && !Array.isArray(data.themes)) throw new Error("That backup has an invalid theme list.");
    const usedIds = new Set();
    const documents = [];
    const now = Date.now();
    data.documents.forEach((raw) => {
      if (!raw || typeof raw !== "object") return;
      let id = typeof raw.id === "string" && raw.id ? raw.id : "d" + uid();
      while (usedIds.has(id)) id = "d" + uid();
      usedIds.add(id);
      const docOut = {
        id,
        title: String(raw.title || "Untitled document").trim().slice(0, 160) || "Untitled document",
        blocks: normalizeBlocks(Array.isArray(raw.blocks) ? raw.blocks : []),
        createdAt: Number(raw.createdAt) || now,
        updatedAt: Number(raw.updatedAt) || now,
        rev: Number(raw.rev) || 0,
        depth: clamp(Number(raw.depth) || 4, 1, 4),
      };
      if (raw.pinned) { docOut.pinned = true; docOut.pinnedAt = Number(raw.pinnedAt) || 0; }
      if (raw.sectionBudget !== undefined && raw.sectionBudget !== null && raw.sectionBudget !== "" && Number.isFinite(Number(raw.sectionBudget))) {
        docOut.sectionBudget = clamp(Math.round(Number(raw.sectionBudget)), 0, 5000);
      }
      documents.push(docOut);
    });
    const versions = data.versions === undefined ? undefined : normalizeVersionsBackup(data.versions);
    const quickCardsOut = [];
    data.quickCards.forEach((raw) => {
      if (!raw || typeof raw !== "object") return;
      quickCardsOut.push({
        id: typeof raw.id === "string" && raw.id ? raw.id : "q-" + uid(),
        name: String(raw.name || "Untitled card").trim().slice(0, 80) || "Untitled card",
        tag: String(raw.tag || ""),
        cite: String(raw.cite || ""),
        body: String(raw.body || ""),
        createdAt: Number(raw.createdAt) || now,
        updatedAt: Number(raw.updatedAt) || now,
      });
    });
    return {
      format: "debatedesk-full-backup",
      exportedAt: typeof data.exportedAt === "string" ? data.exportedAt : "",
      documents,
      versions,
      themes: Array.isArray(data.themes) ? data.themes : [],
      quickCards: quickCardsOut,
      settings: normalizeFullBackupSettings(data.settings, data.themes),
    };
  }

  function parseFullBackupText(text) {
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error("That file is not valid JSON."); }
    if (!data || typeof data !== "object" || Array.isArray(data) || data.format !== "debatedesk-full-backup") {
      throw new Error("That file is not a DebateDesk full backup.");
    }
    if (data.version != null && Number(data.version) > 1) {
      throw new Error("That backup was made by a newer version of DebateDesk.");
    }
    return parseFullBackupObject(data);
  }

  function applyFullBackup(parsed) {
    if (!parsed || parsed.format !== "debatedesk-full-backup") throw new Error("That file is not a DebateDesk full backup.");
    const keys = [KEYS.docs, KEYS.settings, KEYS.quick];
    if (parsed.versions !== undefined) keys.push(KEYS.versions);
    const oldRaw = {};
    keys.forEach((k) => { oldRaw[k] = localStorage.getItem(k); });
    try {
      localStorage.setItem(KEYS.docs, JSON.stringify(parsed.documents));
      localStorage.setItem(KEYS.settings, JSON.stringify(parsed.settings));
      localStorage.setItem(KEYS.quick, JSON.stringify(parsed.quickCards));
      if (parsed.versions !== undefined) localStorage.setItem(KEYS.versions, JSON.stringify(parsed.versions));
    } catch (e) {
      keys.forEach((k) => {
        try {
          if (oldRaw[k] == null) localStorage.removeItem(k);
          else localStorage.setItem(k, oldRaw[k]);
        } catch (err) { /* ignore rollback error */ }
      });
      throw new Error("There is not enough browser storage to restore this backup.");
    }
    autosave.cancel();
    state.doc = null;
    state.activeId = null;
    docBase = null;
    docConflict = null;
    renderConflictBanner();
    docs = parsed.documents;
    settings = parsed.settings;
    if (Array.isArray(settings.speechPresets) && settings.speechPresets.length) {
      speechPresets = settings.speechPresets;
      writeJson(TIMER_PRESET_KEY, speechPresets);
    }
    quickCards = parsed.quickCards;
    docVersions = loadVersions();
    themePreviewDirty = false;
    themeDraftId = null;
    applyTheme();
    applyCondense();
    applyEditorLook();
    syncEditorLookUI();
    renderCustomThemeOptions();
    loadThemeEditor(activeCustomTheme());
    const authorSel = $("#setting-author-style");
    if (authorSel) authorSel.value = settings.authorStyle || "underline";
    const fullBudgetInp = $("#setting-section-budget");
    if (fullBudgetInp) fullBudgetInp.value = String(Number(settings.sectionBudget) || 0);
    syncTimerFromSettings();
    if (state.view === "editor" && state.readMode) setReadMode(false);
    showView("home");
    renderHome();
    setSaveStatus("saved");
    return { documents: docs.length, quickCards: quickCards.length, themes: settings.customThemes.length };
  }

  /* ---------- Back up everything: documents, library, quiz, quick cards, themes, settings ---------- */
  function normalizeLibraryCardsForBackup(raw) {
    const out = [];
    const used = new Set();
    const now = Date.now();
    (Array.isArray(raw) ? raw : []).forEach((c) => {
      if (!c || typeof c !== "object") return;
      const blocks = (Array.isArray(c.blocks) ? c.blocks : [])
        .filter((b) => b && TYPE_META[b.type])
        .map((b) => ({ type: b.type, html: sanitizeInline(b.html || "") }))
        .filter((b) => b.html.trim());
      if (!blocks.length) return;
      let id = typeof c.id === "string" && c.id ? c.id : "card-" + uid();
      while (used.has(id)) id = "card-" + uid();
      used.add(id);
      out.push({
        id,
        name: String(c.name || plainFromHtml(blocks[0].html) || "Untitled card").trim().slice(0, 80) || "Untitled card",
        tags: normalizeLibraryTags(c.tags),
        blocks,
        source: String(c.source || "").trim().slice(0, 120),
        note: String(c.note || "").trim().slice(0, 1000),
        starred: !!c.starred,
        createdAt: Number(c.createdAt) || now,
        updatedAt: Number(c.updatedAt) || now,
      });
    });
    return out;
  }

  function buildAllBackup() {
    if (state.view === "editor" && state.doc) { autosave.flush(); flushSave(); }
    const full = buildFullBackup();
    const library = (libraryCards || []).map((c) => ({
      id: c.id,
      name: c.name,
      tags: (c.tags || []).slice(),
      blocks: (c.blocks || []).map((b) => ({ type: b.type, html: sanitizeInline(b.html || "") })),
      source: c.source || "",
      note: c.note || "",
      createdAt: Number(c.createdAt) || Date.now(),
      updatedAt: Number(c.updatedAt) || Date.now(),
    }));
    const quiz = {
      history: quizData.history.map((h) => Object.assign({}, h)),
      cards: {},
    };
    Object.keys(quizData.cards || {}).forEach((k) => { quiz.cards[k] = Object.assign({}, quizData.cards[k]); });
    const speechRunsData = speechRuns.map((r) => ({
      id: r.id,
      at: r.at,
      seconds: r.seconds,
      words: r.words,
      wpm: r.wpm,
      pace: r.pace,
      countUp: !!r.countUp,
      docTitle: r.docTitle || "",
      hasAudio: !!r.hasAudio,
    }));
    return {
      format: "debatedesk-all-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      documents: full.documents,
      versions: full.versions,
      library,
      quickCards: full.quickCards,
      quiz,
      speechRuns: speechRunsData,
      themes: full.themes,
      settings: full.settings,
    };
  }

  function exportAllBackup() {
    const payload = buildAllBackup();
    const date = new Date().toISOString().slice(0, 10);
    downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), "DebateDesk-all-backup-" + date + ".ddbackup.json");
    const d = payload.documents.length, c = payload.library.length, q = payload.quiz.history.length;
    toast("Backed up all data: " + d + " document" + (d === 1 ? "" : "s") + ", " + c + " card" + (c === 1 ? "" : "s") + ", and " + q + " quiz result" + (q === 1 ? "" : "s") + ".");
    return payload;
  }

  function parseAllBackupText(text) {
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error("That file is not valid JSON."); }
    if (!data || typeof data !== "object" || Array.isArray(data) || data.format !== "debatedesk-all-backup") {
      throw new Error("That file is not a DebateDesk all-data backup.");
    }
    if (data.version != null && Number(data.version) > 1) {
      throw new Error("That backup was made by a newer version of DebateDesk.");
    }
    if (!Array.isArray(data.documents)) throw new Error("That backup has no document list.");
    if (!Array.isArray(data.library)) throw new Error("That backup has no card library list.");
    if (!data.quiz || typeof data.quiz !== "object" || Array.isArray(data.quiz)) throw new Error("That backup has no quiz history.");
    if (!data.settings || typeof data.settings !== "object" || Array.isArray(data.settings)) throw new Error("That backup has no settings.");
    if (data.themes != null && !Array.isArray(data.themes)) throw new Error("That backup has an invalid theme list.");
    if (data.speechRuns != null && !Array.isArray(data.speechRuns)) throw new Error("That backup has an invalid speech history list.");
    if (data.versions != null && (typeof data.versions !== "object" || Array.isArray(data.versions))) throw new Error("That backup has an invalid history list.");
    const full = parseFullBackupObject({
      documents: data.documents,
      versions: data.versions,
      quickCards: Array.isArray(data.quickCards) ? data.quickCards : [],
      settings: data.settings,
      themes: Array.isArray(data.themes) ? data.themes : [],
      exportedAt: data.exportedAt,
    });
    return {
      format: "debatedesk-all-backup",
      exportedAt: typeof data.exportedAt === "string" ? data.exportedAt : "",
      documents: full.documents,
      versions: full.versions,
      quickCards: full.quickCards,
      themes: full.themes,
      settings: full.settings,
      libraryCards: normalizeLibraryCardsForBackup(data.library),
      quiz: normalizeQuizData(data.quiz),
      speechRuns: normalizeSpeechRunsList(data.speechRuns),
    };
  }

  function applyAllBackup(parsed) {
    if (!parsed || parsed.format !== "debatedesk-all-backup") throw new Error("That file is not a DebateDesk all-data backup.");
    const keys = [KEYS.docs, KEYS.settings, KEYS.quick, KEYS.library, KEYS.quiz, KEYS.speech];
    if (parsed.versions !== undefined) keys.push(KEYS.versions);
    const oldRaw = {};
    keys.forEach((k) => { oldRaw[k] = localStorage.getItem(k); });
    try {
      localStorage.setItem(KEYS.docs, JSON.stringify(parsed.documents));
      localStorage.setItem(KEYS.settings, JSON.stringify(parsed.settings));
      localStorage.setItem(KEYS.quick, JSON.stringify(parsed.quickCards));
      localStorage.setItem(KEYS.library, JSON.stringify(parsed.libraryCards));
      localStorage.setItem(KEYS.quiz, JSON.stringify(parsed.quiz));
      localStorage.setItem(KEYS.speech, JSON.stringify(parsed.speechRuns || []));
      if (parsed.versions !== undefined) localStorage.setItem(KEYS.versions, JSON.stringify(parsed.versions));
    } catch (e) {
      keys.forEach((k) => {
        try {
          if (oldRaw[k] == null) localStorage.removeItem(k);
          else localStorage.setItem(k, oldRaw[k]);
        } catch (err) { /* ignore rollback error */ }
      });
      throw new Error("There is not enough browser storage to restore this backup.");
    }
    autosave.cancel();
    if (historyDebounce) historyDebounce.cancel();
    state.doc = null;
    state.activeId = null;
    state.folded = new Set();
    Object.keys(foldByDoc).forEach((k) => { delete foldByDoc[k]; });
    docBase = null;
    docConflict = null;
    renderConflictBanner();
    docs = parsed.documents;
    settings = parsed.settings;
    if (Array.isArray(settings.speechPresets) && settings.speechPresets.length) {
      speechPresets = settings.speechPresets;
      writeJson(TIMER_PRESET_KEY, speechPresets);
    }
    quickCards = parsed.quickCards;
    libraryCards = parsed.libraryCards;
    quizData = normalizeQuizData(parsed.quiz);
    speechRuns = normalizeSpeechRunsList(parsed.speechRuns);
    quizSession = null;
    docVersions = loadVersions();
    themePreviewDirty = false;
    themeDraftId = null;
    applyTheme();
    applyCondense();
    applyEditorLook();
    syncEditorLookUI();
    renderCustomThemeOptions();
    loadThemeEditor(activeCustomTheme());
    const authorSel = $("#setting-author-style");
    if (authorSel) authorSel.value = settings.authorStyle || "underline";
    const budgetInp = $("#setting-section-budget");
    if (budgetInp) budgetInp.value = String(Number(settings.sectionBudget) || 0);
    syncTimerFromSettings();
    refreshSpeechAudioFlags();
    if (state.view === "editor" && state.readMode) setReadMode(false);
    if (state.focusMode) setFocusMode(false);
    showView("home");
    renderHome();
    applyInstallVisibility();
    setSaveStatus("saved");
    return {
      documents: docs.length,
      cards: libraryCards.length,
      quizRounds: quizData.history.length,
      quickCards: quickCards.length,
      themes: settings.customThemes.length,
    };
  }

  function formatImportSummary(summary) {
    const p = summary.plugins || {};
    const t = summary.themes || {};
    const pluginCount = (p.added || 0) + (p.updated || 0);
    const themeCount = (t.added || 0) + (t.updated || 0);
    const parts = [];
    if (pluginCount) parts.push(pluginCount + " plugin" + (pluginCount === 1 ? "" : "s"));
    if (themeCount) parts.push(themeCount + " theme" + (themeCount === 1 ? "" : "s"));
    const failed = (p.failed || 0) + (t.failed || 0);
    let message = parts.length ? "Imported " + parts.join(" and ") + "." : "No plugins or themes were imported.";
    if (failed) {
      message += " " + failed + " item" + (failed === 1 ? "" : "s") + " could not be imported.";
      if (p.errors && p.errors[0]) message += " " + p.errors[0];
    }
    return { message, failed };
  }

  /* ---------- Author formatting fix ---------- */
  function cleanAuthorName(raw) {
    let name = String(raw || "").replace(/\s+/g, " ").replace(/^[\s,.;:]+|[\s,.;:]+$/g, "").trim();
    if (!name) return "";
    const letters = name.replace(/[^A-Za-z]/g, "");
    if (letters.length >= 2 && letters === letters.toUpperCase() && /[A-Z]/.test(letters)) {
      name = name.toLowerCase().replace(/(^|[\s\-''’])([a-z])/g, (m, p, c) => p + c.toUpperCase());
    }
    name = name.replace(/\bet al\b/gi, "et al.");
    return name;
  }

  function locateTextOffset(root, offset) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let remaining = offset;
    let node = walker.nextNode();
    while (node) {
      const len = node.nodeValue.length;
      if (remaining <= len) return { node, offset: remaining };
      remaining -= len;
      node = walker.nextNode();
    }
    return { node: root, offset: root.childNodes.length };
  }

  function fixCiteAuthor(el, style) {
    const original = (el.textContent || "").replace(/\u00a0/g, " ");
    if (!original.trim()) return false;
    let cut = original.length;
    const comma = original.indexOf(",");
    const yearIdx = original.search(/\b(?:19|20)\d{2}\b/);
    if (comma !== -1) cut = comma;
    if (yearIdx !== -1 && yearIdx < cut) cut = yearIdx;
    const rawAuthor = original.slice(0, cut);
    const author = cleanAuthorName(rawAuthor);
    if (!author) return false;

    let authorEl;
    if (style === "underline") { authorEl = document.createElement("u"); authorEl.textContent = author; }
    else if (style === "bold") { authorEl = document.createElement("strong"); authorEl.textContent = author; }
    else if (style === "italic") { authorEl = document.createElement("em"); authorEl.textContent = author; }
    else { authorEl = document.createTextNode(author); }

    const restRaw = original.slice(cut).trim();
    let restFrag = null;
    if (restRaw) {
      const restStart = original.length - restRaw.length;
      const pos = locateTextOffset(el, restStart);
      const range = document.createRange();
      range.setStart(pos.node, pos.offset);
      range.setEnd(el, el.childNodes.length);
      restFrag = range.extractContents();
    }
    el.innerHTML = "";
    el.appendChild(authorEl);
    if (restFrag) {
      // Remove empty mark shells left behind when the old author wrapper is split.
      Array.from(restFrag.querySelectorAll("u, em, strong, mark, span.cite-mark")).forEach((n) => {
        if (!n.textContent && !n.querySelector("br")) n.remove();
      });
      const restText = restFrag.textContent || "";
      if (!restText) { /* nothing left */ }
      else {
        if (!/^[\s,.;:]/.test(restText)) el.appendChild(document.createTextNode(", "));
        el.appendChild(restFrag);
      }
    }
    return true;
  }

  function fixAuthorFormatting() {
    if (state.view !== "editor" || state.readMode) return;
    const style = ["underline", "bold", "italic", "none"].includes(settings.authorStyle) ? settings.authorStyle : "underline";
    const cites = blockEls().filter((el) => el.dataset.type === "cite");
    if (!cites.length) {
      toast("No Cite blocks to fix yet. Press Enter in a Tag to add one.");
      return;
    }
    let changed = 0;
    cites.forEach((el) => { if (fixCiteAuthor(el, style)) changed++; });
    if (!changed) { toast("No authors were found in your Cites."); return; }
    pushHistory(true);
    markChanged();
    updateEditorHint();
    toast("Fixed author formatting in " + changed + " cite" + (changed === 1 ? "" : "s") + ".");
  }

  function applyCondense() {
    document.body.classList.toggle("condensed", !!settings.condense);
    const cb = $("#setting-condense");
    if (cb) cb.checked = !!settings.condense;
    updateActiveButtons();
  }

  function setCondense(on) {
    settings.condense = !!on;
    writeJson(KEYS.settings, settings);
    applyCondense();
  }

  function toggleCondense() {
    setCondense(!settings.condense);
    toast(settings.condense ? "Condense is on." : "Condense is off.");
  }

  function applyEditorLook() {
    const root = document.documentElement;
    root.style.setProperty("--doc-size", (17 * settings.docScale / 100).toFixed(2) + "px");
    root.style.setProperty("--page-width", EDITOR_PAGE_WIDTHS[settings.pageWidth] || EDITOR_PAGE_WIDTHS.standard);
    root.style.setProperty("--page-radius", settings.pageRadius + "px");
    root.style.setProperty("--font-doc", EDITOR_FONTS[settings.docFont] || EDITOR_FONTS.default);
    document.body.dataset.density = settings.density;
  }

  function syncEditorLookUI() {
    const scale = $("#setting-doc-scale");
    const radius = $("#setting-page-radius");
    const width = $("#setting-page-width");
    const density = $("#setting-density");
    const font = $("#setting-doc-font");
    const scaleValue = $("#setting-doc-scale-value");
    const radiusValue = $("#setting-page-radius-value");
    if (scale) scale.value = settings.docScale;
    if (scaleValue) scaleValue.textContent = settings.docScale + "%";
    if (radius) radius.value = settings.pageRadius;
    if (radiusValue) radiusValue.textContent = settings.pageRadius + "px";
    if (width) width.value = settings.pageWidth;
    if (density) density.value = settings.density;
    if (font) font.value = settings.docFont;
  }

  function openShortcutsSheet(fromSettings) {
    if (fromSettings) closeDialog($("#settings-dialog"));
    openDialog("shortcuts-dialog");
    setTimeout(() => {
      const closeBtn = $("#shortcuts-dialog [data-close-dialog]");
      if (closeBtn) closeBtn.focus();
    }, 30);
  }

  function openSettings() {
    applyTheme();
    applyCondense();
    applyEditorLook();
    syncEditorLookUI();
    updateOfflineUI();
    prepareThemeUI();
    const authorSel = $("#setting-author-style");
    if (authorSel) authorSel.value = settings.authorStyle || "underline";
    const budgetInp = $("#setting-section-budget");
    if (budgetInp) budgetInp.value = String(Number(settings.sectionBudget) || 0);
    openDialog("settings-dialog");
  }

  function setOutlineDepth(depth) {
    settings.depth = clamp(Number(depth) || 4, 1, 4);
    writeJson(KEYS.settings, settings);
    if (state.doc) state.doc.depth = settings.depth;
    applyOutlineDepthUI();
    updateOutline();
    if (state.view === "editor") scheduleSave();
  }

  /* =========================================================
     PLUGINS
     ========================================================= */
  function renderPlugins() {
    const list = $("#plugin-list");
    if (!list) return;
    const core = window.DebateDeskPlugins;
    if (!core) {
      list.innerHTML = '<div class="plugin-empty">The plugin system is not loaded.</div>';
      return;
    }
    const plugins = core.getPlugins();
    const errors = core.getErrors ? core.getErrors() : {};
    list.innerHTML = "";
    if (!plugins.length) {
      list.innerHTML = '<div class="plugin-empty">No plugins loaded yet. Click “Load plugin file…” to add one, or read the guide.</div>';
    }
    plugins.forEach((p) => {
      const item = document.createElement("div");
      item.className = "plugin-item";
      const hotkeys = p.hotkeys.map((h) =>
        '<span class="plugin-hotkey"><kbd>' + escapeHtml(h.display) + "</kbd> " + escapeHtml(h.label) + "</span>"
      ).join("");
      const badge = p.source === "user" ? "Added by you" : "Built in";
      item.innerHTML =
        '<div class="plugin-main"><h4>' + escapeHtml(p.name) +
          ' <span class="plugin-badge">' + badge + "</span>" +
          ' <span class="plugin-badge">v' + escapeHtml(p.version) + "</span></h4>" +
          (p.description ? '<p class="plugin-desc">' + escapeHtml(p.description) + "</p>" : "") +
          (hotkeys ? '<div class="plugin-hotkeys">' + hotkeys + "</div>" : '<p class="plugin-desc">No hotkeys. Commands only.</p>') +
          (p.error ? '<p class="plugin-error">' + escapeHtml(p.error) + "</p>" : "") +
        "</div>" +
        '<div class="plugin-controls">' +
          '<label class="switch" title="Turn this plugin on or off">' +
            '<input type="checkbox" data-plugin-toggle="' + escapeHtml(p.id) + '"' + (p.enabled ? " checked" : "") + ' aria-label="Turn ' + escapeHtml(p.name) + ' on or off" />' +
            '<span class="switch-track" aria-hidden="true"></span><span>' + (p.enabled ? "On" : "Off") + "</span>" +
          "</label>" +
          (p.source === "user" ? '<button class="btn" type="button" data-plugin-remove="' + escapeHtml(p.id) + '">Remove</button>' : "") +
        "</div>";
      list.appendChild(item);
    });
    Object.keys(errors).forEach((id) => {
      if (plugins.some((p) => p.id === id)) return;
      const item = document.createElement("div");
      item.className = "plugin-item";
      item.innerHTML = '<div class="plugin-main"><h4>Plugin could not load <span class="plugin-badge">Error</span></h4><p class="plugin-error">' + escapeHtml(errors[id]) + "</p></div>";
      list.appendChild(item);
    });
  }

  function openPlugins() {
    const core = window.DebateDeskPlugins;
    if (core && core.init) core.init();
    renderPlugins();
    openDialog("plugins-dialog");
  }

  /* ---------- Public plugin API ---------- */
  function htmlToText(html) {
    const tpl = document.createElement("template");
    tpl.innerHTML = html || "";
    return (tpl.content.textContent || "").replace(/\u00a0/g, " ");
  }
  function apiWordCount() {
    if (state.view === "editor") return wordCount(captureBlocks());
    return state.doc ? wordCount(state.doc.blocks) : 0;
  }
  function apiReadTime() {
    const secs = Math.round((apiWordCount() / 150) * 60);
    return Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0");
  }
  function apiInsertBlock(type, text) {
    if (state.view !== "editor" || state.readMode || !TYPE_META[type]) return null;
    let lines = String(text == null ? "" : text).replace(/\r\n?/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return null;
    let anchor = currentBlockEl() || blockEls()[blockEls().length - 1];
    if (!anchor) return null;
    let last = null;
    if (blockEls().length === 1 && anchor.dataset.type === "plain" && !blockText(anchor).trim()) {
      const n = makeNewBlock(type, escapeHtml(lines[0]));
      anchor.replaceWith(n);
      anchor = n; last = n;
      lines = lines.slice(1);
    }
    lines.forEach((line) => {
      const n = makeNewBlock(type, escapeHtml(line));
      anchor.after(n);
      anchor = n; last = n;
    });
    if (!last) return null;
    state.activeId = last.dataset.id;
    pushHistory(true);
    markChanged();
    focusBlock(last, "end");
    return last.dataset.id;
  }
  const api = {
    toast,
    isEditorOpen: () => state.view === "editor" && !!state.doc,
    getTitle: () => (state.doc ? state.doc.title || "" : ""),
    setTitle(text) {
      if (!state.doc) return false;
      state.doc.title = String(text == null ? "" : text).slice(0, 160);
      const inp = $("#doc-title");
      if (inp) inp.value = state.doc.title;
      if (state.view === "editor") scheduleSave(); else persistDocs();
      return true;
    },
    getBlocks() {
      const blocks = state.view === "editor" ? captureBlocks() : (state.doc ? state.doc.blocks : []);
      return blocks.map((b) => ({ id: b.id, type: b.type, html: b.html, text: htmlToText(b.html) }));
    },
    setBlocks(blocks) {
      if (state.view !== "editor" || !state.doc) return false;
      state.doc.blocks = normalizeBlocks((Array.isArray(blocks) ? blocks : []).map((b) => ({ type: b && b.type, html: b && b.html })));
      renderEditor();
      resetHistory();
      scheduleSave();
      return true;
    },
    getActiveBlock() {
      const el = currentBlockEl();
      return el ? { id: el.dataset.id, type: el.dataset.type, text: blockText(el) } : null;
    },
    getSelectedText() {
      if (state.view !== "editor") return "";
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return "";
      const node = sel.anchorNode;
      if (!node || !editor.contains(node)) return "";
      return sel.toString();
    },
    insertText: insertTextAtCursor,
    insertBlock: apiInsertBlock,
    setBlockType: applyTypeAction,
    applyMark: toggleMark,
    getWordCount: apiWordCount,
    getReadTime: apiReadTime,
    getSettings: () => JSON.parse(JSON.stringify(settings)),
    setCondense,
    fixAuthors: fixAuthorFormatting,
  };

  /* =========================================================
     OFFLINE / INSTALL
     ========================================================= */
  let offlineReady = false;
  let swFailed = false;
  let deferredPrompt = null;
  let swRegistration = null;
  let reloadingForUpdate = false;
  let refreshingForUpdate = false;

  function isStandalone() {
    return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  }

  function applyInstallVisibility() {
    const installed = isStandalone();
    document.body.classList.toggle("is-standalone", installed);
    ["#install-btn", "#install-btn-settings"].forEach((sel) => {
      const b = $(sel);
      if (b) b.hidden = installed;
    });
    const welcome = $("#installed-welcome");
    if (welcome) welcome.hidden = !(installed && !settings.installedWelcomeSeen);
  }

  function dismissInstalledWelcome() {
    settings.installedWelcomeSeen = true;
    writeJson(KEYS.settings, settings);
    applyInstallVisibility();
  }

  function updateOfflineUI() {
    const online = navigator.onLine !== false;
    const chip = $("#offline-chip");
    const chipText = $("#offline-chip-text");
    if (chip && chipText) {
      chip.classList.toggle("is-offline", !online);
      if (!online) chipText.textContent = "Offline — working";
      else if (offlineReady) chipText.textContent = "Works offline after first load";
      else if (swFailed) chipText.textContent = "Online only until reload";
      else chipText.textContent = "Checking offline support…";
    }
    const note = $("#settings-offline-note");
    if (note) {
      const span = note.querySelector("span:last-child");
      note.classList.toggle("is-offline", !online);
      if (!online) span.textContent = "You are offline. The app and saved documents still work.";
      else if (offlineReady) span.textContent = "Ready. This app works with no internet after the first load.";
      else if (swFailed) span.textContent = "Offline mode is not ready in this browser. Reload once with internet to try again.";
      else span.textContent = "Offline support is still loading. Give it a moment.";
    }
    // Show the install button until the app runs in its own window.
    // If the browser has no install prompt, the button shows short steps.
    applyInstallVisibility();
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || location.protocol === "file:") {
      swFailed = true;
      updateOfflineUI();
      return;
    }
    // A page that an old worker already controls must reload once when the
    // new worker takes over, so no one stays on old files.
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloadingForUpdate) return;
      reloadingForUpdate = true;
      try {
        if (state.view === "editor") { autosave.flush(); flushSave(); }
      } catch (e) { /* ignore */ }
      try { location.reload(); } catch (e) { /* ignore */ }
    });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
      swRegistration = reg;
      // Ask the server for a new sw.js on every load, and when the app returns.
      // A failed check (for example, offline) is harmless: the old worker keeps serving the app.
      Promise.resolve(reg.update()).catch(() => {});
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible" && !refreshingForUpdate) {
          refreshingForUpdate = true;
          Promise.resolve(reg.update()).catch(() => {}).then(() => { refreshingForUpdate = false; });
        }
      });
      return navigator.serviceWorker.ready.then(() => {
        offlineReady = true;
        swFailed = false;
        updateOfflineUI();
        return reg;
      });
    }).catch(() => {
      swFailed = true;
      updateOfflineUI();
    });
  }

  async function triggerInstall() {
    if (isStandalone()) {
      toast("DebateDesk is already installed.");
      return;
    }
    if (!deferredPrompt) {
      const ua = navigator.userAgent || "";
      const isIOS = /iPhone|iPad|iPod/i.test(ua);
      const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Edg|Android/i.test(ua);
      if (isIOS || isSafari) {
        const guide = $("#install-guide");
        if (guide && guide.scrollIntoView) { try { guide.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { /* ignore */ } }
        toast("Tap Share, then choose Add to Home Screen.", false, 5000);
      } else if (/Android/i.test(ua)) {
        toast("Tap the browser menu (⋮), then Install app or Add to Home screen.", false, 5000);
      } else {
        toast("Open the browser menu and choose Install DebateDesk (or Add to Home screen).", false, 5000);
      }
      return;
    }
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch (e) { /* ignore */ }
    deferredPrompt = null;
    updateOfflineUI();
  }

  /* =========================================================
     EVENTS
     ========================================================= */
  function onEditorKeydown(e) {
    const el = e.target && e.target.closest ? e.target.closest(".blk") : null;
    if (!el || el.parentElement !== editor) return;
    if (state.readMode) return;
    if (e.isComposing) return;

    if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      handleEnter(el);
      return;
    }
    if (e.key === "Backspace" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount && sel.isCollapsed && isCaretAtStart(el)) {
        // Merge with previous block, or remove an empty block.
        const prev = el.previousElementSibling;
        if (prev && prev.classList.contains("blk")) {
          e.preventDefault();
          mergeWithPrevious(el);
        } else if (!blockText(el).trim() && blockEls().length > 1) {
          e.preventDefault();
          removeEmptyBlock(el);
        }
      }
      return;
    }
    if (e.key === "Delete" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount && sel.isCollapsed && isCaretAtEnd(el)) {
        const next = el.nextElementSibling;
        if (next && next.classList.contains("blk")) {
          e.preventDefault();
          mergeWithNext(el);
        }
      }
    }
  }

  const historyDebouncedPush = () => { historyDebounce(); };

  function onEditorInput(e) {
    if (state.readMode) return;
    let el = e.target && e.target.closest ? e.target.closest(".blk") : null;
    if (!el || el.parentElement !== editor) {
      // Chrome can fire input on the outer editing host (#editor). Use the caret's block then.
      const cur = currentBlockEl();
      if (cur && cur.parentElement === editor) el = cur;
    }
    if (!el || el.parentElement !== editor) {
      normalizeStructure();
      return;
    }
    normalizeStructure(el);
    if (el.querySelector("mark")) el.classList.add("has-hl"); else el.classList.remove("has-hl");
    state.activeId = el.dataset.id;
    markChanged({ typingEl: el });
    historyDebouncedPush();
  }

  function onEditorFocusIn(e) {
    const el = e.target && e.target.closest ? e.target.closest(".blk") : null;
    if (!el || el.parentElement !== editor) return;
    state.activeId = el.dataset.id;
    updateStatus();
    if (!state.readMode) updateOutline();
  }

  function onPaste(e) {
    const target = e.target;
    const inEditor = target && target.closest && target.closest("#editor");
    if (!inEditor || state.readMode) return; // Let dialogs and inputs paste normally.
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData("text/plain") || "";
    if (!text) return;
    const clean = text.replace(/\r\n?/g, "\n");
    const lines = clean.split("\n");
    const sel = window.getSelection();
    const el = currentBlockEl();
    if (!el) return;
    if (lines.length === 1) {
      document.execCommand("insertText", false, lines[0]);
      pushHistory(true);
      markChanged();
      return;
    }
    // Trim leading and trailing blank lines.
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    if (!lines.length) return;
    if (lines.length === 1) {
      document.execCommand("insertText", false, lines[0]);
      pushHistory(true);
      markChanged();
      return;
    }
    // Split the current block so the pasted lines sit at the cursor.
    const range = sel.getRangeAt(0);
    range.deleteContents();
    const after = document.createRange();
    after.setStart(range.startContainer, range.startOffset);
    after.setEnd(el, el.childNodes.length);
    const frag = after.extractContents();
    const tmp = document.createElement("div");
    tmp.appendChild(frag);
    const tailHtml = sanitizeInline(tmp.innerHTML);
    el.innerHTML = sanitizeInline(el.innerHTML);
    let anchor = el;
    lines.forEach((line, i) => {
      let html = escapeHtml(line.replace(/\t/g, "    "));
      if (i === lines.length - 1 && tailHtml) html += tailHtml;
      const type = i === 0 ? (el.dataset.type === "plain" ? "plain" : el.dataset.type) : "plain";
      const n = makeNewBlock(i === 0 ? type : "plain", html);
      anchor.after(n);
      anchor = n;
    });
    state.activeId = anchor.dataset.id;
    pushHistory(true);
    markChanged();
    focusBlock(anchor, "end");
  }

  function onGlobalKeydown(e) {
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key;
    const lower = key.length === 1 ? key.toLowerCase() : key;
    const openDlg = $("dialog[open]");

    if (key === "Escape") {
      if (openDlg) return; // Native dialog Escape closes the dialog.
      if (state.focusMode) { e.preventDefault(); setFocusMode(false); return; }
      if (state.readMode) { e.preventDefault(); setReadMode(false); return; }
      if (state.outlineOpen) { setOutlineOpen(false); }
      return;
    }
    if (openDlg) return;

    // "?" opens the shortcuts sheet on a computer when you are not typing.
    if (!mod && !e.altKey && key === "?") {
      const ae = document.activeElement;
      const typing = !!(ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.tagName === "SELECT" || ae.isContentEditable));
      if (!typing) { e.preventDefault(); openShortcutsSheet(); return; }
    }

    // Plugins get the first try at a hotkey. They do not run while a dialog is open.
    if (window.DebateDeskPlugins && window.DebateDeskPlugins.handleKeydown(e)) return;

    const activeEl = document.activeElement;
    const inTitle = !!(activeEl && activeEl.id === "doc-title");

    if (mod && !e.altKey) {
      if (lower === "s" && !e.shiftKey) { e.preventDefault(); if (state.view === "editor") saveNativeFile(); return; }
      if (lower === "e" && e.shiftKey) { e.preventDefault(); if (state.view === "editor" && !inTitle) exportDocxFile(); return; }
      if (lower === "p" && e.shiftKey) { e.preventDefault(); if (state.view === "editor" && !inTitle) exportPdfFile(); return; }
      if (lower === "o" && !e.shiftKey) { e.preventDefault(); $("#file-input").click(); return; }
      if (lower === "n" && !e.shiftKey) { e.preventDefault(); newBlankDocument(); return; }
      if (lower === "f" && !e.shiftKey) {
        e.preventDefault();
        if (state.view === "editor") openFind();
        else {
          const box = $("#home-search");
          if (box && box.scrollIntoView) box.scrollIntoView({ block: "center" });
          const inp = $("#home-search-input");
          if (inp) inp.focus();
        }
        return;
      }
      if (inTitle) return;
      if (lower === "8" && state.view === "editor") { e.preventDefault(); toggleCondense(); return; }
      if (key === "F7" && state.view === "editor") { e.preventDefault(); applyTypeAction("analytic"); return; }
      if (key === "F8" && state.view === "editor") { e.preventDefault(); applyTypeAction("undertag"); return; }
      if (lower === "z" && state.view === "editor") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (lower === "y" && state.view === "editor") { e.preventDefault(); redo(); return; }
      return;
    }

    if (state.view !== "editor" || inTitle) return;

    if (e.altKey && !mod && (key === "ArrowUp" || key === "ArrowDown")) {
      e.preventDefault();
      moveCurrentSection(key === "ArrowUp" ? "up" : "down");
      return;
    }

    switch (key) {
      case "F2": e.preventDefault(); fixAuthorFormatting(); return;
      case "F4": e.preventDefault(); applyTypeAction("pocket"); return;
      case "F5": e.preventDefault(); applyTypeAction("hat"); return;
      case "F6": e.preventDefault(); applyTypeAction("block"); return;
      case "F7": e.preventDefault(); applyTypeAction("tag"); return;
      case "F8": e.preventDefault(); toggleMark("cite"); return;
      case "F9": e.preventDefault(); toggleMark("u"); return;
      case "F10": e.preventDefault(); toggleMark("em"); return;
      case "F11": e.preventDefault(); toggleMark("mark"); return;
      case "F12": e.preventDefault(); applyTypeAction("plain"); return;
      default: break;
    }
  }

  function bindEvents() {
    /* ----- Global click delegation ----- */
    document.addEventListener("click", (e) => {
      const t = e.target;
      const actionEl = t.closest ? t.closest("[data-action]") : null;
      if (actionEl) {
        const action = actionEl.dataset.action;
        if (action === "new-doc") { newDocument(); return; }
        if (action === "open-file") { $("#file-input").click(); return; }
        if (action === "import-doc") { const inp = $("#import-doc-input"); if (inp) inp.click(); return; }
        if (action === "open-sample") { openSample(); return; }
        if (action === "quick-cards") { openQuick(); return; }
        if (action === "card-library") { openLibrary(); return; }
        if (action === "round-log") { renderRoundLog(); const dlg = $("#round-log-dialog"); if (dlg && !dlg.open) dlg.showModal(); return; }
        if (action === "versions") { openVersions(); return; }
        if (action === "rename-current") { if (state.view === "editor" && state.doc) openRename(state.doc.id); return; }
        if (action === "duplicate-current") {
          if (state.view === "editor" && state.doc) {
            const copy = duplicateDocument(state.doc.id, { open: true });
            if (copy) toast("Made a copy and opened it.");
          }
          return;
        }
        if (action === "delete-current") { if (state.view === "editor" && state.doc) requestDeleteDocument(state.doc.id); return; }
        if (action === "ai-review") { openAiCoach(); return; }
        if (action === "search-docs") {
          if (state.view === "home") {
            const box = $("#home-search");
            if (box) box.scrollIntoView({ behavior: "smooth", block: "center" });
            const inp = $("#home-search-input");
            if (inp) setTimeout(() => inp.focus(), 150);
          } else {
            openAllSearch();
          }
          return;
        }
        if (action === "quiz") { openQuiz(); return; }
        if (action === "timer") { openTimerWidget(); return; }
        if (action === "focus") { setFocusMode(!state.focusMode); return; }
        if (action === "settings") { openSettings(); return; }
        if (action === "paste-text") { openPasteDialog(); return; }
        if (action === "plugins") { openPlugins(); return; }
        if (action === "fix-authors") { fixAuthorFormatting(); return; }
        if (action === "type") { applyTypeAction(actionEl.dataset.type); return; }
        if (action === "mark") { toggleMark(actionEl.dataset.mark); return; }
        if (action === "condense") { toggleCondense(); return; }
        if (action === "find") { openFind(); return; }
        if (action === "read") { if (state.view === "editor") setReadMode(true); return; }
      }

      const tplBtn = t.closest ? t.closest("[data-template]") : null;
      if (tplBtn) { createDocumentFromTemplate(tplBtn.dataset.template); return; }

      const closeBtn = t.closest ? t.closest("[data-close-dialog]") : null;
      if (closeBtn) {
        const dlg = closeBtn.closest("dialog");
        closeDialog(dlg);
        return;
      }

      const recentOpen = t.closest ? t.closest("[data-open-doc]") : null;
      if (recentOpen) { openDocById(recentOpen.dataset.openDoc); return; }

      const starDoc = t.closest ? t.closest("[data-star-doc]") : null;
      if (starDoc) {
        const d = docs.find((x) => x && x.id === starDoc.dataset.starDoc);
        if (d) setDocPinned(d.id, !d.pinned);
        return;
      }

      const renameDoc = t.closest ? t.closest("[data-rename-doc]") : null;
      if (renameDoc) { openRename(renameDoc.dataset.renameDoc); return; }

      const dupDoc = t.closest ? t.closest("[data-dup-doc]") : null;
      if (dupDoc) {
        const copy = duplicateDocument(dupDoc.dataset.dupDoc);
        if (copy) toast("Made a copy: “" + copy.title + "”.");
        return;
      }

      const allHit = t.closest ? t.closest("[data-allsearch-hit]") : null;
      if (allHit) {
        const hit = allSearchHits[Number(allHit.dataset.allsearchHit)];
        if (hit) openDocAtMatch(hit.docId, hit.blockId, hit.text.slice(hit.from, hit.to));
        return;
      }

      const homeHit = t.closest ? t.closest("[data-home-search-hit]") : null;
      if (homeHit) {
        const hit = homeSearchHits[Number(homeHit.dataset.homeSearchHit)];
        if (hit) openDocAtMatch(hit.docId, hit.blockId, hit.text.slice(hit.from, hit.to));
        return;
      }

      const pluginRemove = t.closest ? t.closest("[data-plugin-remove]") : null;
      if (pluginRemove) {
        const id = pluginRemove.dataset.pluginRemove;
        if (window.DebateDeskPlugins && window.DebateDeskPlugins.removeUser(id)) {
          renderPlugins();
          toast("Plugin removed.");
        }
        return;
      }

      const recentDel = t.closest ? t.closest("[data-del-doc]") : null;
      if (recentDel) {
        requestDeleteDocument(recentDel.dataset.delDoc);
        return;
      }

      const outlineAct = t.closest ? t.closest("[data-outline-action]") : null;
      if (outlineAct) {
        const act = outlineAct.dataset.outlineAction;
        if (act === "up" || act === "down") moveCurrentSection(act);
        else toggleSectionMark(act);
        return;
      }

      const jump = t.closest ? t.closest("[data-jump]") : null;
      if (jump) { jumpToBlock(jump.dataset.jump, true); return; }

      const fold = t.closest ? t.closest("[data-fold]") : null;
      if (fold) { toggleFold(fold.dataset.fold); return; }

      const depthBtn = t.closest ? t.closest(".depth-btn") : null;
      if (depthBtn) { setOutlineDepth(depthBtn.dataset.depth); return; }

      const hitBtn = t.closest ? t.closest("[data-hit]") : null;
      if (hitBtn) {
        const hit = findHits[Number(hitBtn.dataset.hit)];
        if (hit) {
          closeDialog($("#find-dialog"));
          jumpToBlock(hit.id);
        }
        return;
      }

      const qInsert = t.closest ? t.closest("[data-quick-insert]") : null;
      if (qInsert) {
        const card = quickCards.find((c) => c.id === qInsert.dataset.quickInsert);
        if (card) { closeDialog($("#quick-dialog")); insertQuickCard(card); }
        return;
      }
      const qCopyCite = t.closest ? t.closest("[data-quick-copy-cite]") : null;
      if (qCopyCite) {
        const card = quickCards.find((c) => c.id === qCopyCite.dataset.quickCopyCite);
        copyCitationText(card ? card.cite : "");
        return;
      }
      const qEdit = t.closest ? t.closest("[data-quick-edit]") : null;
      if (qEdit) {
        const card = quickCards.find((c) => c.id === qEdit.dataset.quickEdit);
        if (card) fillQuickForm(card);
        return;
      }
      const qDel = t.closest ? t.closest("[data-quick-del]") : null;
      if (qDel) {
        const id = qDel.dataset.quickDel;
        const card = quickCards.find((c) => c.id === id);
        askConfirm("Delete this quick card?", "“" + ((card && card.name) || "Untitled card") + "” will be removed from your quick cards.", "Delete").then((ok) => {
          if (!ok) return;
          quickCards = quickCards.filter((c) => c.id !== id);
          writeJson(KEYS.quick, quickCards);
          if (state.editingQuickId === id) resetQuickForm();
          renderQuickList();
          if (state.view === "home") renderHome();
          toast("Quick card deleted.");
        });
        return;
      }

      const libInsert = t.closest ? t.closest("[data-library-insert]") : null;
      if (libInsert) {
        const card = libraryCards.find((c) => c.id === libInsert.dataset.libraryInsert);
        if (card) { closeDialog($("#library-dialog")); insertLibraryCard(card); }
        return;
      }
      const libCopyCite = t.closest ? t.closest("[data-library-copy-cite]") : null;
      if (libCopyCite) {
        const card = libraryCards.find((c) => c.id === libCopyCite.dataset.libraryCopyCite);
        copyCitationText(card ? blocksCiteText(card.blocks) : "");
        return;
      }
      const libEdit = t.closest ? t.closest("[data-library-edit]") : null;
      if (libEdit) {
        const card = libraryCards.find((c) => c.id === libEdit.dataset.libraryEdit);
        if (card) openLibraryCardForm(card);
        return;
      }
      const libEditCancel = t.closest ? t.closest("[data-library-edit-cancel]") : null;
      if (libEditCancel) { libraryEditingId = null; renderLibrary(); return; }
      const libDel = t.closest ? t.closest("[data-library-del]") : null;
      if (libDel) { deleteLibraryCard(libDel.dataset.libraryDel); return; }
      const libUntag = t.closest ? t.closest("[data-library-untag]") : null;
      if (libUntag) { removeLibraryTag(libUntag.dataset.libraryUntag, libUntag.dataset.tag); return; }
      const libStar = t.closest ? t.closest("[data-library-star]") : null;
      if (libStar) {
        const card = libraryCards.find((c) => c.id === libStar.dataset.libraryStar);
        if (card) { card.starred = !card.starred; persistLibrary(); renderLibrary(); }
        return;
      }
      const libPreview = t.closest ? t.closest("[data-library-preview]") : null;
      if (libPreview) {
        const item = libPreview.closest(".library-item");
        const preview = item && item.querySelector(".library-card-preview");
        if (preview) { preview.hidden = !preview.hidden; libPreview.setAttribute("aria-expanded", String(!preview.hidden)); libPreview.textContent = preview.hidden ? "Quick preview" : "Hide preview"; }
        return;
      }
      const libFilter = t.closest ? t.closest("[data-library-filter]") : null;
      if (libFilter) { libraryActiveTag = libFilter.dataset.libraryFilter || ""; renderLibrary(); return; }
    });

    /* ----- Double click outline to fold ----- */
    document.addEventListener("dblclick", (e) => {
      const jump = e.target.closest ? e.target.closest("[data-jump]") : null;
      if (jump) { toggleFold(jump.dataset.jump); }
    });

    /* ----- Backdrop clicks close dialogs ----- */
    $$("dialog").forEach((dlg) => {
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) {
          const r = dlg.getBoundingClientRect();
          const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
          if (!inside) dlg.close();
        }
      });
    });

    /* ----- Home header buttons ----- */
    $("#home-brand").addEventListener("click", () => { if (state.view === "editor") { autosave.flush(); flushSave(); showView("home"); } });
    $("#next-tip").addEventListener("click", showTip);
    $("#install-btn").addEventListener("click", triggerInstall);
    $("#install-btn-settings").addEventListener("click", triggerInstall);
    const welcomeDismiss = $("#installed-welcome-dismiss");
    if (welcomeDismiss) welcomeDismiss.addEventListener("click", dismissInstalledWelcome);
    $("#go-home").addEventListener("click", () => { autosave.flush(); flushSave(); showView("home"); });

    /* ----- Editor bar ----- */
    $("#undo-btn").addEventListener("click", undo);
    $("#redo-btn").addEventListener("click", redo);
    $("#save-file-btn").addEventListener("click", saveNativeFile);
    $("#export-docx-btn").addEventListener("click", exportDocxFile);
    $("#export-pdf-btn").addEventListener("click", exportPdfFile);
    $("#share-doc-btn").addEventListener("click", shareDocument);
    const docBudgetInput = $("#doc-budget-input");
    if (docBudgetInput) {
      const applyDocBudget = (normalize) => {
        if (!state.doc) return;
        state.doc.sectionBudget = clamp(Math.round(Number(docBudgetInput.value) || 0), 0, 5000);
        if (normalize) docBudgetInput.value = String(state.doc.sectionBudget);
        updateStatus();
        scheduleSave();
      };
      docBudgetInput.addEventListener("input", () => applyDocBudget(false));
      docBudgetInput.addEventListener("change", () => applyDocBudget(true));
    }
    $("#read-exit").addEventListener("click", () => setReadMode(false));
    $("#focus-btn").addEventListener("click", () => setFocusMode(!state.focusMode));
    $("#focus-exit").addEventListener("click", () => setFocusMode(false));
    $("#read-tool-smaller").addEventListener("click", () => stepReadScale(-1));
    $("#read-tool-bigger").addEventListener("click", () => stepReadScale(1));
    $("#read-tool-focus").addEventListener("click", toggleReadFocus);
    $("#read-tool-marks").addEventListener("click", toggleReadMarks);
    $("#outline-toggle").addEventListener("click", () => setOutlineOpen(!state.outlineOpen));
    if ($("#outline-toggle-mobile")) $("#outline-toggle-mobile").addEventListener("click", () => setOutlineOpen(!state.outlineOpen));
    $("#outline-close").addEventListener("click", () => setOutlineOpen(false));

    $("#doc-title").addEventListener("input", () => {
      if (!state.doc) return;
      state.doc.title = $("#doc-title").value;
      scheduleSave();
    });

    // Keep the text selection when a ribbon button is pressed, so marks apply to it.
    document.addEventListener("mousedown", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest("[data-action]") : null;
      if (!btn || !btn.closest(".ribbon, .appbar")) return;
      const action = btn.dataset.action;
      if (action === "type" || action === "mark" || action === "condense") e.preventDefault();
    });

    $("#doc-title").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const el = blockEls()[0];
        if (el) focusBlock(el, "end");
      }
    });

    const hintClose = $("#editor-hint-close");
    if (hintClose) {
      hintClose.addEventListener("click", () => {
        hintDismissed = true;
        updateEditorHint();
        const el = blockEls()[0];
        if (el) focusBlock(el, "end");
      });
    }

    /* ----- Editor ----- */
    editor.addEventListener("keydown", onEditorKeydown);
    editor.addEventListener("input", onEditorInput);
    editor.addEventListener("focusin", onEditorFocusIn);
    editor.addEventListener("paste", onPaste);
    editor.addEventListener("drop", (e) => e.preventDefault());
    editor.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") savedEditorRange = null; });
    editorScroll.addEventListener("scroll", () => {
      scheduleReadFocus();
      if (state.readMode && state.doc) scheduleReadPositionSave();
    }, { passive: true });
    window.addEventListener("resize", scheduleReadFocus);

    document.addEventListener("selectionchange", () => {
      if (state.view !== "editor") return;
      saveEditorSelection();
      const el = currentBlockEl();
      if (el && el.dataset.id !== state.activeId) {
        state.activeId = el.dataset.id;
        updateHistoryButtons();
      }
      if (el) updateStatus();
      updateActiveButtons();
    });

    document.addEventListener("keydown", onGlobalKeydown);

    /* ----- Dialogs ----- */
    $("#find-input").addEventListener("input", runFindDebounced);
    $("#allsearch-input").addEventListener("input", runAllSearch);
    const homeSearchInput = $("#home-search-input");
    if (homeSearchInput) {
      homeSearchInput.addEventListener("input", () => runHomeSearchDebounced());
      homeSearchInput.addEventListener("search", () => runHomeSearch());
    }
    $("#quiz-deck").addEventListener("change", () => startQuizRound());
    $("#quiz-mode").addEventListener("change", () => startQuizRound());
    $("#quiz-new-btn").addEventListener("click", () => startQuizRound());
    $("#quiz-dialog").addEventListener("click", (e) => {
      const btn = e.target.closest ? e.target.closest("[data-quiz-action]") : null;
      if (btn) handleQuizAction(btn.dataset.quizAction);
    });
    $("#recent-sort").addEventListener("change", (e) => {
      settings.docSort = e.target.value === "name" ? "name" : "recent";
      writeJson(KEYS.settings, settings);
      renderHome();
    });
    $("#rename-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!renameTargetId) { closeDialog($("#rename-dialog")); return; }
      if (renameDocument(renameTargetId, $("#rename-input").value)) {
        closeDialog($("#rename-dialog"));
        toast("Document renamed.");
      }
      renameTargetId = null;
    });
    $("#find-dialog").addEventListener("close", () => {
      if (state.view === "editor") {
        const el = getBlockEl(state.activeId) || blockEls()[0];
        if (el) focusBlock(el, "end");
      }
    });

    $("#paste-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = $("#paste-textarea").value || "";
      closeDialog($("#paste-dialog"));
      if (!String(text).trim()) { toast("Paste some text first."); return; }
      if (state.view !== "editor") { toast("Open a document first."); return; }
      insertTextAtCursor(text);
      $("#paste-textarea").value = "";
    });

    $("#quick-form").addEventListener("submit", (e) => { e.preventDefault(); saveQuickForm(); });
    $("#quick-clear-btn").addEventListener("click", resetQuickForm);

    $("#library-search").addEventListener("input", (e) => { libraryQuery = e.target.value || ""; renderLibrary(); });
    $("#library-save-btn").addEventListener("click", saveCurrentCardToLibrary);
    $("#library-scan-btn").addEventListener("click", scanDocumentsToLibrary);
    $("#library-sort").addEventListener("change", (e) => {
      librarySort = ["name", "words", "starred"].includes(e.target.value) ? e.target.value : "recent";
      settings.librarySort = librarySort;
      writeJson(KEYS.settings, settings);
      renderLibrary();
    });
    $("#library-add-btn").addEventListener("click", () => openLibraryCardForm(null));
    $("#library-edit-close").addEventListener("click", closeLibraryCardForm);
    $("#lib-cancel-btn").addEventListener("click", closeLibraryCardForm);
    $("#library-card-form").addEventListener("submit", (e) => { e.preventDefault(); saveLibraryCardFromForm(); });
    $("#library-import-btn").addEventListener("click", () => {
      const panel = $("#libimport-panel");
      if (!panel) return;
      const editPanel = $("#library-edit-panel");
      if (editPanel) editPanel.hidden = true;
      libraryFormEditingId = null;
      panel.hidden = !panel.hidden;
      if (!panel.hidden) {
        computeLibraryImport();
        const ta = $("#libimport-text");
        if (ta) setTimeout(() => ta.focus(), 30);
      }
    });
    $("#libimport-close").addEventListener("click", () => { const p = $("#libimport-panel"); if (p) p.hidden = true; });
    $("#libimport-text").addEventListener("input", () => { computeLibraryImport(); });
    $("#libimport-file").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        libraryImportFile = file.name || "";
        const ta = $("#libimport-text");
        if (ta) ta.value = String(reader.result || "");
        computeLibraryImport();
      };
      reader.onerror = () => toast("Could not read that file.", true);
      reader.readAsText(file);
    });
    $("#libimport-apply").addEventListener("click", applyLibraryImport);
    $("#libimport-clear").addEventListener("click", () => {
      libraryImportFile = "";
      const ta = $("#libimport-text");
      if (ta) ta.value = "";
      computeLibraryImport();
    });
    $("#library-export-csv").addEventListener("click", exportLibraryCsv);
    $("#library-export-ddoc").addEventListener("click", exportLibraryDdoc);

    /* ----- OpenCaseList import ----- */
    $("#library-ocl-btn").addEventListener("click", () => {
      const panel = $("#ocl-panel");
      if (!panel) return;
      panel.hidden = !panel.hidden;
      if (!panel.hidden) setupOclBookmarklet();
    });
    $("#ocl-file-input").addEventListener("change", (e) => {
      const files = e.target.files;
      e.target.value = "";
      importOpenCaseListFiles(files);
    });
    $("#ocl-paste-btn").addEventListener("click", () => {
      const ta = $("#ocl-paste-text");
      const res = importOpenCaseListText(ta.value, "OpenCaseList paste");
      if (res.added || res.found) ta.value = "";
    });
    const oclDrop = $("#ocl-drop");
    const oclDialog = $("#library-dialog");
    if (oclDialog) {
      oclDialog.addEventListener("dragover", (e) => e.preventDefault());
      oclDialog.addEventListener("drop", (e) => e.preventDefault());
    }
    if (oclDrop) {
      ["dragenter", "dragover"].forEach((ev) => oclDrop.addEventListener(ev, (e) => { e.preventDefault(); oclDrop.classList.add("is-over"); }));
      ["dragleave", "drop"].forEach((ev) => oclDrop.addEventListener(ev, (e) => { e.preventDefault(); oclDrop.classList.remove("is-over"); }));
      oclDrop.addEventListener("drop", (e) => {
        e.stopPropagation();
        importOpenCaseListFiles(e.dataTransfer && e.dataTransfer.files);
      });
      oclDrop.addEventListener("click", () => { const input = $("#ocl-file-input"); if (input) input.click(); });
    }

    /* ----- Speech timer ----- */
    $("#timer-start-btn").addEventListener("click", startOrPauseTimer);
    $("#timer-reset-btn").addEventListener("click", resetTimer);
    $("#timer-close").addEventListener("click", hideTimerWidget);
    $("#timer-record").addEventListener("change", (e) => setTimerRecordWanted(e.target.checked));
    $("#timer-history-list").addEventListener("click", (e) => {
      const playBtn = e.target.closest ? e.target.closest("[data-timer-run-play]") : null;
      if (playBtn) { playTimerRun(playBtn.dataset.timerRunPlay); return; }
      const delBtn = e.target.closest ? e.target.closest("[data-timer-run-del]") : null;
      if (delBtn) { deleteSpeechRun(delBtn.dataset.timerRunDel); return; }
    });
    $("#timer-custom-apply").addEventListener("click", applyTimerCustom);
    $("#timer-preset-select").addEventListener("change", (e) => { if (e.target.value !== "") applySpeechPreset(e.target.value); });
    $("#timer-preset-save").addEventListener("click", saveSpeechPreset);
    $("#round-flow-start").addEventListener("click", startRoundFlow);
    $("#round-flow-pause").addEventListener("click", () => {
      if (roundFlow && roundFlow.active && !timer.running && (timer.phase === "idle" || timer.phase === "done")) startRoundFlow();
      else startOrPauseTimer();
    });
    $("#round-flow-skip").addEventListener("click", skipRoundStep);
    $("#round-flow-note").addEventListener("input", (e) => {
      if (!roundFlow || !roundFlow.active) return;
      roundFlow.steps[roundFlow.index].note = String(e.target.value || "").slice(0, 2000);
      writeJson(ROUND_FLOW_KEY, roundFlow);
    });
    $("#round-flow-copy").addEventListener("click", () => {
      if (!roundFlow || !roundFlow.completed) return;
      const output = $("#round-flow-notes-output");
      copyPlainText(roundNoteText(roundFlow)).then((ok) => {
        if (ok) toast("Round notes copied.");
        else {
          if (output) { output.focus(); output.select(); }
          toast("Round notes selected. Press Ctrl+C or Cmd+C to copy.");
        }
      });
    });
    $("#round-target-list").addEventListener("change", (e) => {
      const input = e.target.closest ? e.target.closest("[data-round-target]") : null;
      if (!input) return;
      const i = Number(input.dataset.roundTarget);
      roundTargets[i] = clamp(Math.round(Number(input.value) || roundStepTarget(i)), 5, 1800);
      input.value = String(roundTargets[i]);
      writeJson(ROUND_TARGETS_KEY, roundTargets);
    });
    $("#timer-countup").addEventListener("change", (e) => {
      if (timer.running) { e.target.checked = !!settings.timerCountUp; return; }
      setTimerCountUp(e.target.checked);
    });
    $("#timer-custom-min").addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); applyTimerCustom(); }
    });
    $$(".timer-chip[data-timer-speak]").forEach((b) => {
      b.addEventListener("click", () => {
        if (timer.running) return;
        if (b.dataset.timerSpeak === "custom") chooseTimerCustom();
        else setTimerSpeak(Number(b.dataset.timerSpeak));
      });
    });
    $$(".timer-chip[data-timer-prep]").forEach((b) => {
      b.addEventListener("click", () => {
        if (timer.running) return;
        setTimerPrep(Number(b.dataset.timerPrep));
      });
    });

    /* ----- Versions and tab conflicts ----- */
    $("#versions-save-btn").addEventListener("click", saveManualVersion);
    $("#versions-list").addEventListener("click", (e) => {
      const restore = e.target.closest ? e.target.closest("[data-version-restore]") : null;
      if (restore) { restoreDocVersion(restore.dataset.versionRestore); return; }
      const del = e.target.closest ? e.target.closest("[data-version-del]") : null;
      if (del) { deleteDocVersion(del.dataset.versionDel); return; }
    });
    $("#conflict-reload-btn").addEventListener("click", resolveConflictReload);
    $("#conflict-copy-btn").addEventListener("click", resolveConflictCopy);
    window.addEventListener("storage", handleStorageChange);

    /* ----- AI Case Coach ----- */
    ["#ai-persona", "#ai-connection"].forEach((sel) => {
      $(sel).addEventListener("change", () => { saveAiConfig(); syncAiUI(); });
    });
    ["#ai-endpoint", "#ai-model", "#ai-save-key"].forEach((sel) => {
      $(sel).addEventListener("change", saveAiConfig);
    });
    $("#ai-run-btn").addEventListener("click", runAiReview);
    $("#ai-copy-btn").addEventListener("click", copyAiPrompt);
    $("#library-list").addEventListener("submit", (e) => {
      const form = e.target.closest ? e.target.closest("[data-library-edit-form]") : null;
      if (!form) return;
      e.preventDefault();
      updateLibraryCard(form.dataset.libraryEditForm, $("[data-library-name]", form).value, $("[data-library-tags]", form).value);
    });

    $$('input[name="theme"]').forEach((r) => {
      r.addEventListener("change", () => { if (r.checked) setTheme(r.value); });
    });
    $("#setting-condense").addEventListener("change", (e) => setCondense(e.target.checked));
    const budgetInput = $("#setting-section-budget");
    if (budgetInput) {
      const applyBudget = (normalizeValue) => {
        settings.sectionBudget = clamp(Math.round(Number(budgetInput.value) || 0), 0, 5000);
        if (normalizeValue) budgetInput.value = String(settings.sectionBudget);
        writeJson(KEYS.settings, settings);
        if (state.view === "editor") updateStatus();
      };
      budgetInput.addEventListener("input", () => applyBudget(false));
      budgetInput.addEventListener("change", () => applyBudget(true));
    }

    /* ----- Editor look ----- */
    $("#setting-doc-scale").addEventListener("input", (e) => {
      settings.docScale = clamp(Math.round(Number(e.target.value) / 5) * 5 || 100, 80, 150);
      writeJson(KEYS.settings, settings);
      applyEditorLook();
      syncEditorLookUI();
    });
    $("#setting-page-radius").addEventListener("input", (e) => {
      settings.pageRadius = clamp(Math.round(Number(e.target.value)) || 0, 0, 20);
      writeJson(KEYS.settings, settings);
      applyEditorLook();
      syncEditorLookUI();
    });
    $("#setting-page-width").addEventListener("change", (e) => {
      settings.pageWidth = EDITOR_PAGE_WIDTHS[e.target.value] ? e.target.value : "standard";
      writeJson(KEYS.settings, settings);
      applyEditorLook();
    });
    $("#setting-density").addEventListener("change", (e) => {
      settings.density = ["comfortable", "compact"].includes(e.target.value) ? e.target.value : "comfortable";
      writeJson(KEYS.settings, settings);
      applyEditorLook();
    });
    $("#setting-doc-font").addEventListener("change", (e) => {
      settings.docFont = EDITOR_FONTS[e.target.value] ? e.target.value : "default";
      writeJson(KEYS.settings, settings);
      applyEditorLook();
    });

    /* ----- Custom theme editor ----- */
    $("#custom-theme-select").addEventListener("change", (e) => {
      const id = e.target.value;
      if (!id) {
        settings.customTheme = "";
        writeJson(KEYS.settings, settings);
        applyTheme();
        loadThemeEditor(null);
        renderCustomThemeOptions();
        return;
      }
      const theme = (settings.customThemes || []).find((t) => t.id === id);
      if (!theme) return;
      settings.customTheme = id;
      writeJson(KEYS.settings, settings);
      applyTheme();
      loadThemeEditor(theme);
      renderCustomThemeOptions();
      toast("Theme “" + theme.name + "” selected.");
    });
    ["#theme-bg", "#theme-surface", "#theme-ink", "#theme-accent", "#theme-highlight"].forEach((sel) => {
      const inp = $(sel);
      if (inp) inp.addEventListener("input", previewThemeFromEditor);
    });
    $$("#theme-highlight-swatches [data-highlight-swatch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hex = expandHex(btn.dataset.highlightSwatch);
        if (!hex) return;
        $("#theme-highlight").value = hex;
        previewThemeFromEditor();
      });
    });
    $("#theme-new-btn").addEventListener("click", () => {
      themePreviewDirty = false;
      applyTheme();
      loadThemeEditor(null);
      renderCustomThemeOptions();
      $("#theme-name").focus();
    });
    $("#theme-save-btn").addEventListener("click", saveThemeFromEditor);
    $("#theme-delete-btn").addEventListener("click", deleteEditorTheme);
    $("#theme-export-btn").addEventListener("click", exportEditorTheme);
    $("#theme-import-btn").addEventListener("click", () => $("#theme-file-input").click());
    $("#theme-file-input").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const theme = importThemeFromText(reader.result);
          toast("Theme “" + theme.name + "” imported.");
        } catch (err) {
          toast((err && err.message) || "We could not import that theme file.", true);
        }
      };
      reader.onerror = () => toast("We could not read that file.", true);
      reader.readAsText(file);
    });
    $("#settings-dialog").addEventListener("close", () => {
      if (themePreviewDirty) { themePreviewDirty = false; applyTheme(); }
    });
    $("#setting-author-style").addEventListener("change", (e) => {
      settings.authorStyle = ["underline", "bold", "italic", "none"].includes(e.target.value) ? e.target.value : "underline";
      writeJson(KEYS.settings, settings);
    });
    $("#profile-export-btn").addEventListener("click", exportProfileBackup);
    $("#profile-import-btn").addEventListener("click", () => $("#profile-file-input").click());
    $("#profile-file-input").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const summary = importProfileFromText(reader.result);
          const info = formatImportSummary(summary);
          renderPlugins();
          toast(info.message, !!info.failed);
        } catch (err) {
          toast((err && err.message) || "We could not import that backup file.", true);
        }
      };
      reader.onerror = () => toast("We could not read that file.", true);
      reader.readAsText(file);
    });

    /* ----- Full backup ----- */
    $("#fullbackup-export-btn").addEventListener("click", exportFullBackup);
    $("#fullbackup-import-btn").addEventListener("click", () => $("#fullbackup-file-input").click());
    $("#fullbackup-file-input").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        let parsed;
        try {
          parsed = parseFullBackupText(reader.result);
        } catch (err) {
          toast((err && err.message) || "We could not read that backup file.", true);
          return;
        }
        const dc = parsed.documents.length;
        const qc = parsed.quickCards.length;
        const tc = parsed.settings.customThemes.length;
        const ok = await askConfirm(
          "Restore full backup?",
          "This replaces all documents, quick cards, themes, and settings in this browser with " + dc + " document" + (dc === 1 ? "" : "s") + ", " + qc + " quick card" + (qc === 1 ? "" : "s") + ", and " + tc + " theme" + (tc === 1 ? "" : "s") + ". This cannot be undone.",
          "Restore"
        );
        if (!ok) return;
        try {
          const counts = applyFullBackup(parsed);
          closeDialog($("#settings-dialog"));
          toast("Restored " + counts.documents + " document" + (counts.documents === 1 ? "" : "s") + ", " + counts.quickCards + " quick card" + (counts.quickCards === 1 ? "" : "s") + ", and " + counts.themes + " theme" + (counts.themes === 1 ? "" : "s") + ".");
        } catch (err) {
          toast((err && err.message) || "We could not restore that backup.", true);
        }
      };
      reader.onerror = () => toast("We could not read that file.", true);
      reader.readAsText(file);
    });

    /* ----- Back up everything ----- */
    $("#allbackup-export-btn").addEventListener("click", exportAllBackup);
    $("#allbackup-import-btn").addEventListener("click", () => $("#allbackup-file-input").click());
    $("#allbackup-file-input").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        let parsed;
        try {
          parsed = parseAllBackupText(reader.result);
        } catch (err) {
          toast((err && err.message) || "We could not read that backup file.", true);
          return;
        }
        const dc = parsed.documents.length;
        const cc = parsed.libraryCards.length;
        const qr = parsed.quiz.history.length;
        const ok = await askConfirm(
          "Restore all data?",
          "This replaces all documents, the Card library, quiz history, quick cards, themes, and settings in this browser with " + dc + " document" + (dc === 1 ? "" : "s") + ", " + cc + " card" + (cc === 1 ? "" : "s") + ", and " + qr + " quiz result" + (qr === 1 ? "" : "s") + ". This cannot be undone.",
          "Restore"
        );
        if (!ok) return;
        try {
          const counts = applyAllBackup(parsed);
          closeDialog($("#settings-dialog"));
          toast("Restored " + counts.documents + " document" + (counts.documents === 1 ? "" : "s") + ", " + counts.cards + " card" + (counts.cards === 1 ? "" : "s") + ", and " + counts.quizRounds + " quiz result" + (counts.quizRounds === 1 ? "" : "s") + ".");
        } catch (err) {
          toast((err && err.message) || "We could not restore that data.", true);
        }
      };
      reader.onerror = () => toast("We could not read that file.", true);
      reader.readAsText(file);
    });

    /* ----- Plugins ----- */
    $("#plugin-install-btn").addEventListener("click", () => $("#plugin-file-input").click());
    $("#plugin-file-input").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file || !window.DebateDeskPlugins) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const plugin = window.DebateDeskPlugins.installSource(reader.result, file.name);
          renderPlugins();
          toast("Plugin “" + plugin.name + "” loaded.");
        } catch (err) {
          toast((err && err.message) || "We could not load that plugin.", true);
        }
      };
      reader.onerror = () => toast("We could not read that file.", true);
      reader.readAsText(file);
    });
    document.addEventListener("change", (e) => {
      const t = e.target;
      if (!t || !t.matches || !t.matches("[data-plugin-toggle]")) return;
      if (!window.DebateDeskPlugins) return;
      window.DebateDeskPlugins.setEnabled(t.dataset.pluginToggle, t.checked);
      renderPlugins();
      toast(t.checked ? "Plugin turned on." : "Plugin turned off.");
    });

    $("#confirm-ok").addEventListener("click", () => { const d = $("#confirm-dialog"); d.close("ok"); });
    $("#confirm-cancel").addEventListener("click", () => { const d = $("#confirm-dialog"); d.close("cancel"); });

    /* ----- File input ----- */
    $("#file-input").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (file) handleFile(file);
    });
    $("#import-doc-input").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (file) handleImportFile(file);
    });
    $("#import-template-select").addEventListener("change", (e) => {
      if (!importState) return;
      importState.templateKey = e.target.value || "none";
      renderImportPreview();
    });
    $("#import-title-input").addEventListener("input", (e) => {
      if (!importState) return;
      importState.title = e.target.value || "";
      renderImportPreview();
    });
    $("#import-add-btn").addEventListener("click", applyDocumentImport);
    $("#shortcuts-open-btn").addEventListener("click", () => openShortcutsSheet(true));

    /* ----- Visibility / unload ----- */
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && state.view === "editor") {
        autosave.flush();
        flushSave();
      }
    });
    window.addEventListener("beforeunload", () => {
      if (state.view === "editor") { autosave.flush(); flushSave(); }
      if (state.readMode) saveReadPositionNow();
    });
    window.addEventListener("pagehide", () => {
      if (state.view === "editor") { autosave.flush(); flushSave(); }
      if (state.readMode) saveReadPositionNow();
    });

    /* ----- Online / offline ----- */
    window.addEventListener("online", updateOfflineUI);
    window.addEventListener("offline", updateOfflineUI);
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredPrompt = e;
      updateOfflineUI();
    });
    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      updateOfflineUI();
      toast("DebateDesk is installed.");
    });
    if (window.matchMedia) {
      const standaloneQuery = window.matchMedia("(display-mode: standalone)");
      const onStandalone = () => applyInstallVisibility();
      if (standaloneQuery.addEventListener) standaloneQuery.addEventListener("change", onStandalone);
      else if (standaloneQuery.addListener) standaloneQuery.addListener(onStandalone);
    }
    window.addEventListener("online", () => { if (swRegistration) Promise.resolve(swRegistration.update()).catch(() => {}); });

    if (systemDark) {
      if (systemDark.addEventListener) systemDark.addEventListener("change", () => { if (settings.theme === "system") applyTheme(); });
      else if (systemDark.addListener) systemDark.addListener(() => { if (settings.theme === "system") applyTheme(); });
    }
  }

  renderRoundTargets();

  function openPasteDialog() {
    if (state.view !== "editor") { toast("Open a document first."); return; }
    openDialog("paste-dialog");
    const ta = $("#paste-textarea");
    ta.value = "";
    setTimeout(() => ta.focus(), 30);
  }

  /* =========================================================
     INIT
     ========================================================= */
  function init() {
    ensureQuick();
    // Make sure every stored doc has a valid block list.
    docs.forEach((d) => {
      if (!Array.isArray(d.blocks) || !d.blocks.length) d.blocks = [{ id: uid(), type: "plain", html: "" }];
      d.blocks.forEach((b) => { if (!b.id) b.id = uid(); });
    });
    applyTheme();
    applyCondense();
    applyEditorLook();
    bindEvents();
    applyReadSettings();
    syncTimerFromSettings();
    refreshSpeechAudioFlags();
    renderHome();
    showTip();
    updateOfflineUI();
    registerServiceWorker();
    setSaveStatus("saved");
    // Save an automatic history snapshot every few minutes while a document is open.
    setInterval(() => {
      if (state.view !== "editor" || !state.doc || docConflict) return;
      if ($("dialog[open]")) return;
      captureCurrentDoc();
      maybeAutoVersion("auto");
    }, 60 * 1000);

    if (window.DebateDeskPlugins) {
      window.DebateDeskPlugins.onDidChange(() => {
        const dlg = $("#plugins-dialog");
        if (dlg && dlg.open) renderPlugins();
      });
      window.DebateDeskPlugins.init();
    }

    // App shortcuts: index.html?action=new or ?action=sample
    let startAction = null;
    let oclData = null;
    try {
      const params = new URLSearchParams(location.search);
      startAction = params.get("action");
      oclData = params.get("ocl");
    } catch (e) { startAction = null; oclData = null; }
    if (startAction === "new" || startAction === "sample") {
      try { window.history.replaceState(null, "", location.pathname + location.hash); } catch (e) { /* keep the query */ }
      if (startAction === "new") newBlankDocument(); else openSample();
    }
    if (oclData) {
      try {
        const text = decodeOclParam(oclData);
        openLibrary();
        importOpenCaseListText(text, "OpenCaseList");
      } catch (e) {
        toast("That OpenCaseList link could not be read.", true);
      }
      try { window.history.replaceState(null, "", location.pathname + location.hash); } catch (e) { /* keep the query */ }
    }
  }

  window.DebateDesk = {
    get docs() { return docs; },
    get state() { return state; },
    openDoc,
    newDoc,
    saveNativeFile,
    exportDocxFile,
    exportPdfFile,
    sampleBlocks,
    api,
    _internal: { sanitizeInline, insertTextAtCursor, captureBlocks, toggleMark, fixAuthorFormatting, importThemeFromText, buildThemePalette, apiInsertBlock, buildProfileBackup, exportProfileBackup, importProfileFromText, buildFullBackup, parseFullBackupText, applyFullBackup, parseOpenCaseListText, importOpenCaseListText, importOpenCaseListFiles, openTimerWidget, exportPdfFile, openAllSearch, runAllSearch, openQuiz, startQuizRound, handleQuizAction, parseImportInput, computeLibraryImport, applyLibraryImport, exportLibraryCsv, exportLibraryDdoc, saveLibraryCardFromForm, openLibraryCardForm, createDocumentFromTemplate, parseImportedText, buildImportedBlocks, openImportPreview, applyDocumentImport, handleImportFile, openShortcutsSheet, getReadPositions: () => Object.assign({}, readPositions), saveReadPositionNow, playTimerRun, deleteSpeechRun, setTimerRecordWanted, refreshSpeechAudioFlags, checkTimerStorageLow, saveTimerRecording, stopTimerPlayback, cancelSpeechRecording, getSpeechRecordState: () => ({ wanted: !!speechRec.wanted, recorderState: speechRec.recorder ? speechRec.recorder.state : "none", starting: !!speechRec.starting, note: ($("#timer-rec-note") || {}).textContent || "", playId: timerPlayId, playing: !!(timerAudioEl && !timerAudioEl.paused) }), getLibraryState: () => ({ cards: libraryCards.map((c) => ({ id: c.id, name: c.name, tags: c.tags || [], starred: !!c.starred, words: wordCount(c.blocks), note: c.note || "", source: c.source || "", blocks: (c.blocks || []).map((b) => ({ type: b.type, html: b.html })) })), sort: librarySort, importState: { fresh: libraryImportState.fresh, dup: libraryImportState.dup, ignored: libraryImportState.ignored } }), getStatus: () => ({ words: ($("#status-words") || {}).textContent || "", chars: ($("#status-chars") || {}).textContent || "", section: ($("#status-section") || {}).textContent || "", over: !!($("#status-section") && $("#status-section").classList.contains("is-over")), visible: !!($("#status-section") && !$("#status-section").hidden), type: ($("#status-type") || {}).textContent || "" }), getQuizState: () => ({ session: quizSession ? { deckKey: quizSession.deckKey, deckLabel: quizSession.deckLabel, mode: quizSession.mode, index: quizSession.index, total: quizSession.cards.length, right: quizSession.right, wrong: quizSession.wrong, revealed: quizSession.revealed, done: quizSession.done, type: quizSession.type } : null, history: quizData.history.slice(), cards: quizData.cards }), timerConfig: (opts) => { if (opts && opts.speak != null) setTimerSpeak(opts.speak); if (opts && opts.prep != null) setTimerPrep(opts.prep); if (opts && opts.countUp != null) setTimerCountUp(opts.countUp); }, getTimerState: () => ({ total: timer.total, remaining: timer.remaining, running: timer.running, visible: timer.visible, phase: timer.phase, speakTotal: timer.speakTotal, prepTotal: timer.prepTotal, warned30: timer.warned30, warned15: timer.warned15, countUp: !!settings.timerCountUp, display: ($("#timer-display") || {}).textContent || "", report: timer.report ? Object.assign({}, timer.report) : null, recordWanted: !!speechRec.wanted, recorderState: speechRec.recorder ? speechRec.recorder.state : "none" }), setTimerCountUp, startOrPauseTimer, resetTimer, finishSpeechRun, recordSpeechRun, getSpeechHistory: () => speechRuns.map((r) => Object.assign({}, r)), speechPaceFor, getFocusState: () => ({ focus: state.focusMode, bodyClass: document.body.classList.contains("focus-mode"), barHidden: !!($("#focus-bar") || {}).hidden, words: ($("#focus-words") || {}).textContent || "", appbarDisplay: getComputedStyle($(".appbar")).display, ribbonDisplay: getComputedStyle($(".ribbon")).display, outlineDisplay: getComputedStyle($("#outline-panel")).display, statusDisplay: getComputedStyle($(".statusbar")).display }), getFindState: () => ({ count: findHits.length, summary: ($("#find-summary") || {}).textContent || "", shown: $$("#find-results .find-result").length }), getInstallState: () => ({ standalone: isStandalone(), welcomeHidden: !!($("#installed-welcome") || {}).hidden, welcomeTitle: ($("#installed-welcome-title") || {}).textContent || "", guideSteps: $$("#install-guide .install-steps li").map((li) => li.textContent.replace(/\s+/g, " ").trim()) }), refreshInstallUI: applyInstallVisibility, dismissInstalledWelcome, setFocusMode, runFind, getReadSettings: () => ({ scale: settings.readScale, focus: settings.readFocus, hideMarks: settings.readHideMarks }), loadVersions, snapshotDocVersion, restoreDocVersion, snapshotVersionsForBackup, normalizeVersionsBackup, duplicateDocument, deleteDocument, requestDeleteDocument, renameDocument, runHomeSearch, getHomeSearchState: () => ({ query: ($("#home-search-input") || {}).value || "", count: homeSearchHits.length, shown: $$("#home-search-results .find-result").length, summary: ($("#home-search-summary") || {}).textContent || "", hits: homeSearchHits.map((h) => ({ docId: h.docId, docTitle: h.docTitle, blockId: h.blockId, text: h.text, from: h.from, to: h.to })) }), getVersionsForDoc: (id) => { const store = loadVersions(); return (store[id] || []).map((v) => ({ id: v.id, title: v.title, savedAt: v.savedAt, kind: v.kind, words: wordCount(v.blocks), preview: versionPreview(v) })); }, maybeAutoVersion, flushSave, getConflictState: () => (docConflict ? { docId: docConflict.docId, deleted: !!docConflict.deleted } : null), shareDocument, buildDocumentPayload, buildAllBackup, parseAllBackupText, applyAllBackup, exportAllBackup, moveCurrentSection, toggleSectionMark, toggleFold, getOutlineState: () => { const cur = currentSection(); return { current: cur ? { id: cur.headEl.dataset.id, type: cur.headEl.dataset.type, mark: cur.headEl.dataset.mark || "", label: outlinePlainText(cur.headEl), start: cur.start, end: cur.end, level: cur.level, prev: previousSiblingStart(cur.els, cur.start, cur.level), next: nextSiblingStart(cur.els, cur.end, cur.level) } : null, folded: Array.from(state.folded), hidden: blockEls().filter((el) => el.classList.contains("is-fold-hidden")).map((el) => el.dataset.id), upDisabled: !!($("#outline-move-up") || {}).disabled, downDisabled: !!($("#outline-move-down") || {}).disabled }; }, getDocBudget: () => (state.doc ? docBudget(state.doc) : null) },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
