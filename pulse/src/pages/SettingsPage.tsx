import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Check,
  CloudOff,
  Download,
  FileJson,
  Monitor,
  Moon,
  Palette,
  Pin,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { usePulse, THEME_OPTIONS } from '../lib/store';
import { EVENTS, getEvent } from '../data/events';
import { ALL_CARDS } from '../data/decks';
import { QUESTIONS } from '../data/questions';
import { SPELLING_WORDS } from '../data/spelling';
import { TIPS } from '../data/tips';
import { ALL_SKILL_GUIDES } from '../data/skills-index';
import { usePwa } from '../lib/pwa';
import { PinPicker } from '../components/PinPicker';
import { Logo } from '../components/Logo';
import { PageHead, ProgressBar } from '../components/ui';
import type { ModePref, ThemeId } from '../types';
import { formatCountdown, percent } from '../lib/utils';

const MODES: { id: ModePref; label: string; icon: typeof Sun; blurb: string }[] = [
  { id: 'light', label: 'Light', icon: Sun, blurb: 'Mist backgrounds and dark green text.' },
  { id: 'dark', label: 'Dark', icon: Moon, blurb: 'Deep green backgrounds, mint accents, full-page dark.' },
  { id: 'system', label: 'System', icon: Monitor, blurb: 'Follows your phone or computer setting automatically.' },
];

export function SettingsPage() {
  const { state, updateSettings, resetProgress, clearAll, exportJSON, importJSON } = usePulse();
  const {
    online,
    cacheState,
    cacheHave,
    cacheTotal,
    cacheVersion,
    cacheMissing,
    refreshCache,
    isInstalled,
    isIOS,
    install,
    setInstallOpen,
  } = usePwa();
  const settings = state.settings;
  const [backupMsg, setBackupMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [backupFile, setBackupFile] = useState<{ url: string; name: string; size: number } | null>(null);
  const backupUrlRef = useRef<string | null>(null);
  const [dangerConfirm, setDangerConfirm] = useState<'reset' | 'clear' | null>(null);
  const [dangerMsg, setDangerMsg] = useState('');
  const [checksDone, setChecksDone] = useState(false);
  const [params] = useSearchParams();
  const focusConference = params.get('focus') === 'conference-date';
  const fileRef = useRef<HTMLInputElement | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Keep the last backup URL usable for the manual fallback link until it is replaced or Settings closes.
  useEffect(() => () => {
    if (backupUrlRef.current) {
      URL.revokeObjectURL(backupUrlRef.current);
      backupUrlRef.current = null;
    }
  }, []);

  // Today's countdown links here with ?focus=conference-date. Bring the date prompt into view.
  useEffect(() => {
    if (!focusConference) return;
    const id = window.setTimeout(() => {
      const el = document.getElementById('conference-date');
      if (!el) return;
      el.scrollIntoView({ block: 'start' });
      el.focus({ preventScroll: true });
    }, 140);
    return () => window.clearTimeout(id);
  }, [focusConference]);

  const setTheme = (theme: ThemeId) => updateSettings({ theme });
  const setMode = (mode: ModePref) => updateSettings({ mode });

  const onExport = () => {
    try {
      const json = exportJSON();
      const date = new Date();
      const stamp = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const filename = `pulse-backup-${stamp}.json`;
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      // Keep the old URL alive until the new one exists, then switch. A manual link stays visible
      // below the message, so a browser that blocks the automatic download still has a way to save.
      const oldUrl = backupUrlRef.current;
      backupUrlRef.current = url;
      setBackupFile({ url, name: filename, size: blob.size });
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      window.setTimeout(() => a.remove(), 0);
      if (oldUrl) window.setTimeout(() => URL.revokeObjectURL(oldUrl), 1000);
      setBackupMsg({ ok: true, text: `Backup file created: ${filename}. Keep it in Files or Drive so you can restore your progress on another device.` });
    } catch {
      setBackupFile(null);
      setBackupMsg({ ok: false, text: 'Pulse could not create the backup file in this browser. Try again from Chrome or Safari.' });
    }
  };

  const onRestoreClick = () => fileRef.current?.click();

  const onRestoreFile = async (file: File | null) => {
    if (!file) return;
    try {
      const text = await file.text();
      const res = importJSON(text);
      setBackupMsg({ ok: res.ok, text: res.message });
    } catch {
      setBackupMsg({ ok: false, text: 'Pulse could not read that file. Choose a Pulse backup JSON file and try again.' });
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const doReset = () => {
    resetProgress();
    setDangerConfirm(null);
    setDangerMsg('Progress reset. Your settings and pinned events were kept.');
  };
  const doClear = () => {
    clearAll();
    setDangerConfirm(null);
    setDangerMsg('All study data cleared and pinned events removed. Your appearance settings were kept.');
  };

  const statusLabel = (() => {
    if (!online) return 'Offline';
    if (cacheState === 'ready') return 'Online · offline copy saved';
    if (cacheState === 'partial') return 'Online · saving offline copy';
    if (cacheState === 'checking') return 'Online · checking offline copy';
    if (cacheState === 'dev') return 'Online · dev preview';
    return 'Online · offline copy not confirmed';
  })();

  const statusClass = !online ? 'status-offline' : cacheState === 'ready' ? 'status-ok' : 'status-wait';

  const cacheText = (() => {
    switch (cacheState) {
      case 'ready':
        return `Every file is saved (${cacheHave} of ${cacheTotal}). Pulse opens and works with no signal.`;
      case 'partial':
        return `${cacheHave} of ${cacheTotal} files are saved. Keep this page open while the rest finish, then check again.`;
      case 'checking':
        return 'Checking the saved copy on this device…';
      case 'dev':
        return 'The offline copy is checked on the published site. This development preview does not register a service worker.';
      default:
        return 'Offline saving is not confirmed in this browser yet. Open the published Pulse site in Chrome, Edge or Safari, stay online for a moment, then check again.';
    }
  })();

  const cachePct = cacheTotal > 0 ? percent(cacheHave, cacheTotal) : 0;

  const onCheck = () => {
    setChecksDone(true);
    void refreshCache();
  };

  return (
    <div className="wrap page settings-page">
      <PageHead
        eyebrow="Settings"
        title="Make Pulse fit your prep."
        lede="Themes, light and dark, motion, pinned events, your daily goal, install and offline status, backup and restore. Everything saves on this device and applies before the page loads."
      />

      <div className="settings-stack">
        {/* Conference date — easy to find from Today and from the top of Settings */}
        <section
          id="conference-date"
          tabIndex={-1}
          className={`panel settings-panel conference-panel ${focusConference ? 'conference-panel-target' : ''}`}
          aria-labelledby="conference-title"
        >
          <div className="settings-head">
            <span className="settings-icon" aria-hidden="true"><CalendarDays size={20} /></span>
            <div>
              <p className="eyebrow">Conference date</p>
              <h2 id="conference-title" className="section-title">
                {settings.conferenceDate ? formatCountdown(settings.conferenceDate) : 'Set your conference date.'}
              </h2>
              <p className="section-lede">
                {settings.conferenceDate
                  ? 'Today shows this countdown. Change it when your SLC, ILC or local conference date is confirmed.'
                  : 'Add your SLC, ILC or local conference date so Today can count down the days and help you pace your prep.'}
              </p>
            </div>
          </div>
          <div className="conference-setter">
            <label className="field conference-field">
              <span className="field-label">Conference date (optional)</span>
              <input
                type="date"
                className="input"
                value={settings.conferenceDate}
                onChange={(e) => updateSettings({ conferenceDate: e.target.value })}
                aria-describedby="conference-help"
              />
            </label>
            <div className="conference-help" id="conference-help">
              <p className="small muted">
                {settings.conferenceDate
                  ? 'Saved on this device. Clear it if the date is not set yet.'
                  : 'Not sure of the date yet? Leave it blank and add it when your advisor confirms it.'}
              </p>
              {settings.conferenceDate && (
                <button type="button" className="btn btn-ghost btn-small" onClick={() => updateSettings({ conferenceDate: '' })}>
                  Clear date
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Appearance */}
        <section className="panel settings-panel" aria-labelledby="look-title">
          <div className="settings-head">
            <span className="settings-icon" aria-hidden="true"><Palette size={20} /></span>
            <div>
              <p className="eyebrow">Appearance</p>
              <h2 id="look-title" className="section-title">A calmer palette for long study nights.</h2>
              <p className="section-lede">Three themes built around After Rain pastels. The pulse mark stays visible in each one, in light and dark.</p>
            </div>
          </div>

          <div className="theme-grid" role="group" aria-label="Theme">
            {THEME_OPTIONS.map((theme) => {
              const active = settings.theme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  className={`theme-card ${active ? 'theme-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => setTheme(theme.id)}
                >
                  <span className={`theme-preview theme-preview-${theme.id}`}>
                    <span className="theme-preview-grid" aria-hidden="true" />
                    <span className="theme-preview-panel">
                      <Logo size={36} />
                      <span className="theme-preview-text">
                        <strong>Pulse</strong>
                        <small>HOSA prep that keeps pace</small>
                      </span>
                    </span>
                    <span className="theme-preview-swatches" aria-hidden="true">
                      {theme.swatch.map((c) => <i key={c} style={{ background: c }} />)}
                    </span>
                  </span>
                  <span className="theme-meta">
                    <span className="theme-name">{theme.name} {active && <span className="theme-check"><Check size={13} aria-hidden="true" /> Active</span>}</span>
                    <span className="theme-blurb">{theme.blurb}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="settings-row">
            <div>
              <h3 className="settings-subtitle">Light, dark or system</h3>
              <p className="small muted">Dark mode changes the whole page background, header, cards, inputs and footer — not only the controls.</p>
            </div>
            <div className="segmented mode-seg" role="group" aria-label="Color mode">
              {MODES.map(({ id, label, icon: Icon }) => (
                <button key={id} type="button" className={settings.mode === id ? 'seg-active' : ''} aria-pressed={settings.mode === id} onClick={() => setMode(id)}>
                  <Icon size={16} aria-hidden="true" /> {label}
                </button>
              ))}
            </div>
          </div>
          <p className="small muted mode-note">{MODES.find((m) => m.id === settings.mode)?.blurb} {settings.mode === 'system' ? 'Currently showing the mode your device reports.' : ''}</p>

          <div className="settings-row">
            <div>
              <h3 className="settings-subtitle">Animations</h3>
              <p className="small muted">Quick fades and slides for cards and page changes. Turn them off for a still, quiet screen. Your device’s reduced-motion setting is always respected.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.anim}
              className={`toggle ${settings.anim ? 'toggle-on' : ''}`}
              onClick={() => updateSettings({ anim: !settings.anim })}
            >
              <span className="toggle-knob" aria-hidden="true" />
              <span className="toggle-label">{settings.anim ? 'On' : 'Off'}</span>
            </button>
          </div>
          <div className="settings-inline-actions">
            <button type="button" className="btn btn-secondary btn-small" onClick={() => { updateSettings({ theme: 'rain', mode: 'light', anim: true }); }}>
              <Wand2 size={15} aria-hidden="true" /> Reset to After Rain light
            </button>
            <span className="small muted">Saved automatically. Applied before first paint on the next visit.</span>
          </div>
        </section>

        {/* Pinned events and plan */}
        <section className="panel settings-panel" aria-labelledby="plan-title">
          <div className="settings-head">
            <span className="settings-icon" aria-hidden="true"><Pin size={20} /></span>
            <div>
              <p className="eyebrow">Your events and daily plan</p>
              <h2 id="plan-title" className="section-title">Pin two events. Set the pace.</h2>
              <p className="section-lede">Pinned events appear on Today with their cards, mock exam, skill prep and tips buttons.</p>
            </div>
          </div>
          <PinPicker idPrefix="settings" />
          {state.pins.length > 0 && (
            <div className="settings-pin-links">
              {state.pins.map((id) => {
                const ev = getEvent(id);
                if (!ev) return null;
                return (
                  <Link key={id} to={`/events/${id}`} className="text-link small-link">
                    Open the {ev.name} guide <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          )}

          <div className="settings-goal-row">
            <label className="field">
              <span className="field-label">Daily flashcard goal</span>
              <select className="select" value={settings.cardGoal} onChange={(e) => updateSettings({ cardGoal: Number(e.target.value) })}>
                {[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n} cards a day</option>)}
              </select>
              <span className="small muted">Today’s plan uses this number for the flashcard task.</span>
            </label>
          </div>
        </section>

        {/* Install & offline */}
        <section className="panel settings-panel" aria-labelledby="offline-title">
          <div className="settings-head">
            <span className="settings-icon" aria-hidden="true"><Smartphone size={20} /></span>
            <div>
              <p className="eyebrow">Install and offline status</p>
              <h2 id="offline-title" className="section-title">One online visit. Then it works without signal.</h2>
              <p className="section-lede">Pulse saves each file one at a time and keeps an offline fallback page. That makes offline reloads reliable, including on iPhone.</p>
            </div>
          </div>

          <div className="offline-status-grid">
            <div className="offline-card">
              <div className="offline-card-head">
                <span className="stat-label">Connection</span>
                <span className={`status-pill ${statusClass}`}>{online ? <Check size={13} aria-hidden="true" /> : <CloudOff size={13} aria-hidden="true" />}{online ? 'Online' : 'Offline'}</span>
              </div>
              <strong className="offline-big">{online ? 'You are online.' : 'You are offline.'}</strong>
              <p className="small muted">{online ? 'Any missing files can be saved now.' : 'The saved copy of Pulse still opens, with your cards, exams, spelling and practice.'}</p>
            </div>
            <div className="offline-card">
              <div className="offline-card-head">
                <span className="stat-label">Install</span>
                <span className={`status-pill ${isInstalled ? 'status-ok' : 'status-plain'}`}>{isInstalled ? 'Installed' : 'Not installed'}</span>
              </div>
              <strong className="offline-big">{isInstalled ? 'Opens from your home screen.' : 'Add Pulse to your home screen.'}</strong>
              <p className="small muted">Full screen, no browser bar. On iPhone, installation is done in Safari with Share → Add to Home Screen.</p>
              <div className="offline-card-actions">
                {!isInstalled && (
                  <button type="button" className="btn btn-primary btn-small" onClick={() => { void install(); }}>
                    <Download size={15} aria-hidden="true" /> Install app
                  </button>
                )}
                <button type="button" className="btn btn-secondary btn-small" onClick={() => setInstallOpen(true)}>
                  Show install steps {isIOS ? '(iPhone)' : ''}
                </button>
              </div>
            </div>
          </div>

          <div className="offline-copy-card">
            <div className="offline-copy-head">
              <div>
                <span className="stat-label">Offline copy</span>
                <strong className="offline-copy-title">{statusLabel}</strong>
              </div>
              <button type="button" className="btn btn-secondary btn-small" onClick={onCheck}>
                <RefreshCw size={15} aria-hidden="true" className={cacheState === 'checking' ? 'spin' : ''} /> Check offline copy
              </button>
            </div>
            {cacheTotal > 0 && <ProgressBar value={cachePct} label="Offline files saved" />}
            <p className="small">{cacheText}</p>
            <div className="offline-meta">
              {cacheTotal > 0 && <span><strong>{cacheHave}</strong> of {cacheTotal} files saved</span>}
              {cacheVersion && <span>Cache version <code>{cacheVersion}</code></span>}
              {checksDone && cacheState === 'ready' && <span className="tone-good"><Check size={14} aria-hidden="true" /> Checked just now</span>}
            </div>
            {cacheState === 'partial' && cacheMissing.length > 0 && (
              <details className="missing-details">
                <summary>{cacheMissing.length} files still to save</summary>
                <ul>
                  {cacheMissing.slice(0, 12).map((f) => <li key={f}><code>{f}</code></li>)}
                  {cacheMissing.length > 12 && <li>…and {cacheMissing.length - 12} more</li>}
                </ul>
              </details>
            )}
            <p className="small muted">After installing on iPhone, open Pulse once from the home-screen icon while online so it saves its offline copy there too. If you clear Safari website data, the copy will be saved again on your next online visit.</p>
          </div>
        </section>

        {/* Backup */}
        <section className="panel settings-panel" aria-labelledby="backup-title">
          <div className="settings-head">
            <span className="settings-icon" aria-hidden="true"><FileJson size={20} /></span>
            <div>
              <p className="eyebrow">Backup and restore</p>
              <h2 id="backup-title" className="section-title">Move your progress to another device.</h2>
              <p className="section-lede">Pulse has no account and no cloud. Your progress lives in this browser, so export a backup file before switching phones or clearing browser data.</p>
            </div>
          </div>
          <div className="backup-actions">
            <button type="button" className="btn btn-primary" onClick={onExport}><Download size={17} aria-hidden="true" /> Export backup file</button>
            <button type="button" className="btn btn-secondary" onClick={onRestoreClick}><Upload size={17} aria-hidden="true" /> Restore from backup</button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="visually-hidden"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(e) => { void onRestoreFile(e.target.files?.[0] ?? null); }}
            />
          </div>
          <p className="small muted">The file includes your settings, pinned events, card reviews, exam attempts, spelling record, checklists and practice log. Restoring replaces the data on this device.</p>
          {backupMsg && (
            <p className={`settings-status ${backupMsg.ok ? 'settings-status-ok' : 'settings-status-bad'}`} role="status">
              {backupMsg.ok ? <Check size={16} aria-hidden="true" /> : <CloudOff size={16} aria-hidden="true" />} {backupMsg.text}
            </p>
          )}
          {backupFile && (
            <p className="small backup-fallback">
              No file in your Downloads?{' '}
              <a href={backupFile.url} download={backupFile.name} className="text-link">
                Download {backupFile.name}
              </a>{' '}
              ({Math.max(1, Math.ceil(backupFile.size / 1024))} KB). On iPhone, tap the link, then use Share → Save to Files.
            </p>
          )}
        </section>

        {/* Danger zone */}
        <section className="panel settings-panel settings-danger" aria-labelledby="danger-title">
          <div className="settings-head">
            <span className="settings-icon settings-icon-danger" aria-hidden="true"><Trash2 size={20} /></span>
            <div>
              <p className="eyebrow">Reset and clear</p>
              <h2 id="danger-title" className="section-title">Start fresh.</h2>
              <p className="section-lede">These actions cannot be undone. Export a backup first if you may want your progress later.</p>
            </div>
          </div>
          <div className="backup-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setDangerConfirm('reset')}><RotateCcw size={16} aria-hidden="true" /> Reset progress</button>
            <button type="button" className="btn btn-danger" onClick={() => setDangerConfirm('clear')}><Trash2 size={16} aria-hidden="true" /> Clear all data</button>
          </div>
          <p className="small muted"><strong>Reset progress</strong> clears cards, exams, spelling, checklists, practice log and streak, but keeps your settings and pinned events. <strong>Clear all data</strong> also removes your pinned events and keeps only your appearance settings.</p>
          {dangerConfirm && (
            <div className="confirm-box danger-confirm" role="alertdialog" aria-label="Confirm data reset">
              <p>{dangerConfirm === 'reset' ? 'Reset all study progress? Your settings and pinned events stay.' : 'Clear all study data and pinned events? This removes everything except appearance settings.'}</p>
              <div className="confirm-actions">
                <button type="button" className="btn btn-danger btn-small" onClick={dangerConfirm === 'reset' ? doReset : doClear}>
                  {dangerConfirm === 'reset' ? 'Yes, reset progress' : 'Yes, clear all data'}
                </button>
                <button type="button" className="btn btn-ghost btn-small" onClick={() => setDangerConfirm(null)}>Cancel</button>
              </div>
            </div>
          )}
          {dangerMsg && <p className="settings-status settings-status-ok" role="status"><Check size={16} aria-hidden="true" /> {dangerMsg}</p>}
        </section>

        {/* About */}
        <section className="panel settings-panel settings-about" aria-labelledby="about-title">
          <div className="settings-head">
            <Logo size={44} />
            <div>
              <p className="eyebrow">About Pulse</p>
              <h2 id="about-title" className="section-title">Built for Rosemount HOSA.</h2>
            </div>
          </div>
          <p className="section-lede">
            Pulse is a student-made HOSA competition prep app for Rosemount High School. It covers {EVENTS.length} Minnesota HOSA events for 2026–27, with {ALL_CARDS.length} flashcards, {QUESTIONS.length} practice questions, {SPELLING_WORDS.length} medical spelling terms, {TIPS.length} tips and {ALL_SKILL_GUIDES.length} checklists and timers across the practical events. It is not an official HOSA-Future Health Professionals product.
          </p>
          <p className="small muted">
            Study content is written from the 2026–27 HOSA competitive event guidelines and the references named on each deck and guide. Medical Spelling terms follow Taber’s Cyclopedic Medical Dictionary named in the HOSA guideline. Practice questions and tips are Pulse originals, not official HOSA test items. Event rules, rounds and deadlines can change, so confirm every detail with your chapter advisor and read the official guideline linked on each event page.
          </p>
          <div className="about-links">
            <Link to="/events" className="text-link">Browse events <ArrowRight size={14} aria-hidden="true" /></Link>
            <Link to="/study" className="text-link">Open the Study hub <ArrowRight size={14} aria-hidden="true" /></Link>
            <Link to="/search" className="text-link">Search everything <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          <p className="small muted">Pulse version 1.0.0 · Data stays on this device · Works offline after one online visit.</p>
        </section>
      </div>
    </div>
  );
}
