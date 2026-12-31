import fs from 'fs';
let a = fs.readFileSync('public/app.js', 'utf8');
const rep = (x, y) => { if (!a.includes(x)) throw new Error('MISSING: ' + x.slice(0, 90)); a = a.replace(x, y); };
const repAll = (x, y) => { if (!a.includes(x)) throw new Error('MISSING ALL: ' + x.slice(0, 90)); a = a.split(x).join(y); };

// 1. data handle
rep("  const BP = window.BP_BLUEPRINT || {};", "  const BP = window.BP_BLUEPRINT || {};\n  const PREP = window.BP_PREP_SHEETS || {};");

// 2. decorative icons: aria-hidden on the shared line icons
repAll("'<svg viewBox=\"0 0 24 24\">", "'<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">");

// 3. event page link to the prep sheet
rep("      '<section class=\"panel\"><h2>Study for this event</h2><div class=\"grid g3\">' +\n      (examKey && CARDS[examKey]",
    "      '<section class=\"panel\"><h2>Study for this event</h2><div class=\"grid g3\">' +\n      '<a class=\"btn gold\" id=\"prepSheetLink\" href=\"#/sheet/' + esc(e.code) + '\">Open prep sheet</a>' +\n      (examKey && CARDS[examKey]");

// 4. prep sheet view + shortcuts helpers, inserted before flashcards
const sheetFn = `  /* ----- printable prep sheets ----- */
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

`;
rep("  /* ----- flashcards ----- */", sheetFn + "  /* ----- flashcards ----- */");

// 5. settings panel mention + binding
rep("      '<p class=\"tiny muted\" style=\"margin-top:12px\">Theme, appearance and pinned events are saved in this browser only. They survive a progress reset.</p></section>' + guideNote();",
    "      '<p class=\"tiny muted\" style=\"margin-top:12px\">Theme, appearance and pinned events are saved in this browser only. They survive a progress reset.</p></section>' +\n      '<section class=\"panel\" id=\"shortcutsPanel\"><div class=\"row between\" style=\"gap:12px;align-items:flex-start\"><div style=\"flex:1;min-width:200px\"><h2 style=\"margin:0\">Keyboard shortcuts</h2><p class=\"small muted\" style=\"margin:6px 0 0\">On a computer: press <kbd>?</kbd> for the shortcut sheet. <kbd>/</kbd> opens search, arrow keys move between cards, <kbd>Space</kbd> flips a card, and <kbd>T</kbd> starts or stops the roleplay timer.</p></div><button class=\"btn sm ghost\" id=\"openShortcuts\" type=\"button\">Open the ? sheet</button></div></section>' + guideNote();");
rep("    $('#app [data-action=\"install\"]')?.addEventListener('click', openInstallModal);",
    "    $('#app [data-action=\"install\"]')?.addEventListener('click', openInstallModal);\n    const osb = $('#openShortcuts'); if (osb) osb.addEventListener('click', openShortcuts);");

// 6. route + svg normalisation + global key listener
rep("      case 'event': viewEvent(parts[1]); break;", "      case 'event': viewEvent(parts[1]); break;\n      case 'sheet': viewPrepSheet(parts[1]); break;");
rep("    moveInd(); animateCounts(app);\n  }", "    moveInd(); animateCounts(app);\n    $$('#app svg').forEach(s => { if (!s.hasAttribute('role') && !s.hasAttribute('aria-label') && !s.hasAttribute('aria-hidden')) s.setAttribute('aria-hidden', 'true'); if (!s.hasAttribute('focusable')) s.setAttribute('focusable', 'false'); });\n  }");
rep("  window.addEventListener('hashchange', render);", "  window.addEventListener('hashchange', render);\n  document.addEventListener('keydown', handleShortcutKey);");

fs.writeFileSync('public/app.js', a);
console.log('app.js patched');
