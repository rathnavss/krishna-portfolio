/* Shared site behavior: mobile menu, home theme toggle, DebateDesk light/dark. */
(function () {
  'use strict';

  /* ---------- Mobile hamburger menu ---------- */
  var btn = document.getElementById('menuBtn');
  var nav = document.getElementById('topnav');
  if (btn && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!nav.classList.contains('open'));
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !btn.contains(e.target)) {
        setOpen(false);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setOpen(false);
    });
  }

  /* ---------- Home light/dark option (home page only) ---------- */
  var themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    var label = themeBtn.querySelector('.theme-label');
    var apply = function (theme) {
      if (theme === 'light') document.documentElement.setAttribute('data-theme', 'light');
      else document.documentElement.removeAttribute('data-theme');
      if (label) label.textContent = theme === 'light' ? 'Dark look' : 'Light look';
      themeBtn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
    };
    var saved = 'dark';
    try { saved = localStorage.getItem('krish.theme') === 'light' ? 'light' : 'dark'; } catch (e) {}
    apply(saved);
    themeBtn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      apply(next);
      try { localStorage.setItem('krish.theme', next); } catch (e) {}
    });
  }

  /* ---------- DebateDesk page light/dark toggle ---------- */
  var ddBtn = document.getElementById('ddToggle');
  if (ddBtn) {
    var ddLabel = ddBtn.querySelector('.dd-label');
    var isDark = function () {
      var set = document.documentElement.getAttribute('data-dd');
      if (set === 'dark') return true;
      if (set === 'light') return false;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    };
    var sync = function () {
      var dark = isDark();
      if (ddLabel) ddLabel.textContent = dark ? 'Light look' : 'Dark look';
      ddBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', dark ? '#151412' : '#f5f4f0');
    };
    sync();
    ddBtn.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      document.documentElement.setAttribute('data-dd', next);
      try { localStorage.setItem('krish.dd.mode', next); } catch (e) {}
      sync();
    });
  }
})();
