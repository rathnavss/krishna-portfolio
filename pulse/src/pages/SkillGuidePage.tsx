import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  Flag,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
} from 'lucide-react';
import { getSkillGuide } from '../data/skills-index';
import { getEvent } from '../data/events';
import { usePulse } from '../lib/store';
import { PracticeJudge } from '../components/PracticeJudge';
import { ProgressBar, categoryShort } from '../components/ui';
import { formatClock, percent } from '../lib/utils';

type TimerMode = 'prep' | 'main';

const MAIN_LABEL: Record<string, string> = {
  Skill: 'Skill timer',
  Roleplay: 'Roleplay timer',
  Presentation: 'Presentation timer',
  Interview: 'Interview timer',
  Spelldown: 'Spelldown timer',
  Project: 'Presentation timer',
};

export function SkillGuidePage() {
  const { guideId } = useParams();
  const guide = getSkillGuide(guideId);
  const event = guide ? getEvent(guide.eventId) : undefined;
  const { state, toggleChecklistStep, clearGuideChecklist, logPractice } = usePulse();

  const hasPrep = !!guide && guide.prepSeconds > 0;
  const [mode, setMode] = useState<TimerMode>(hasPrep ? 'prep' : 'main');
  const totalFor = (m: TimerMode) => (!guide ? 0 : m === 'prep' ? guide.prepSeconds : guide.seconds);
  const [remaining, setRemaining] = useState(() => totalFor(hasPrep ? 'prep' : 'main'));
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [justLogged, setJustLogged] = useState(false);
  const lastGuideRef = useRef<string | undefined>(guideId);

  // Reset the whole runner if the route changes to another guide.
  useEffect(() => {
    if (lastGuideRef.current === guideId) return;
    lastGuideRef.current = guideId;
    const nextMode: TimerMode = guide && guide.prepSeconds > 0 ? 'prep' : 'main';
    setMode(nextMode);
    setRunning(false);
    setDone(false);
    setJustLogged(false);
    setRemaining(guide ? (nextMode === 'prep' ? guide.prepSeconds : guide.seconds) : 0);
  }, [guideId, guide]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (running && remaining <= 0) {
      setRunning(false);
      setDone(true);
      try {
        navigator.vibrate?.([180, 90, 180]);
      } catch {
        /* no vibration support */
      }
    }
  }, [running, remaining]);

  const total = totalFor(mode);
  const elapsedPct = total > 0 ? percent(total - remaining, total) : 0;

  const switchMode = (next: TimerMode) => {
    if (next === mode) return;
    setMode(next);
    setRunning(false);
    setDone(false);
    setRemaining(totalFor(next));
  };

  const toggleRun = () => {
    if (remaining <= 0) {
      setRemaining(total);
      setDone(false);
      setRunning(true);
    } else {
      setRunning((r) => !r);
    }
  };

  const resetTimer = () => {
    setRunning(false);
    setDone(false);
    setRemaining(total);
  };

  const steps = guide?.steps ?? [];
  const checked = guide ? state.checklists[guide.id] ?? [] : [];
  const doneSteps = steps.filter((s) => checked.includes(s.id)).length;
  const stepPct = percent(doneSteps, steps.length);

  const sessions = guide ? state.guides[guide.id]?.sessions ?? 0 : 0;
  const loggedToday = useMemo(() => {
    if (!guide) return false;
    const g = state.guides[guide.id];
    if (!g) return false;
    const d = new Date(g.last);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  }, [guide, state.guides]);

  if (!guide) {
    return (
      <div className="wrap page">
        <div className="panel no-results">
          <h1 className="section-title">We could not find that practice guide.</h1>
          <p className="section-lede">It may have moved. Browse every skill and roleplay guide from the Study hub.</p>
          <Link to="/study/skills" className="btn btn-primary"><ArrowLeft size={16} aria-hidden="true" /> All skill guides</Link>
        </div>
      </div>
    );
  }

  const mainLabel = MAIN_LABEL[guide.kind] ?? 'Presentation timer';
  const isJudgeGuide = guide.kind === 'Skill' || guide.kind === 'Roleplay';

  const onLog = () => {
    logPractice(guide.id);
    setJustLogged(true);
  };

  return (
    <div className="wrap page guide-page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/study/skills" className="text-link"><ArrowLeft size={14} aria-hidden="true" /> Skill &amp; roleplay prep</Link>
        {event && (
          <>
            <span aria-hidden="true">/</span>
            <Link to={`/events/${event.id}`} className="text-link">{event.name}</Link>
          </>
        )}
      </nav>

      <header className="guide-head">
        <div className="badge-row">
          <span className={`kind-badge kind-${guide.kind.toLowerCase()}`}>{guide.kind}</span>
          {event && <span className={`badge badge-${event.category}`}>{categoryShort(event.category)}</span>}
          <span className="badge badge-plain">{sessions} {sessions === 1 ? 'session' : 'sessions'} logged</span>
        </div>
        <h1 className="page-title">{guide.title}</h1>
        <p className="guide-time-line"><Clock size={16} aria-hidden="true" /> <strong>{guide.timeLabel}</strong>{hasPrep ? ` · Prep: ${formatClock(guide.prepSeconds)}` : ''}</p>
      </header>

      <div className="guide-layout">
        <div className="guide-main">
          <section className="panel guide-scenario">
            <div className="section-icon" aria-hidden="true"><Sparkles size={20} /></div>
            <div>
              <p className="eyebrow">Scenario and setup</p>
              <h2 className="section-title">Read this first.</h2>
              <p className="guide-text">{guide.scenario}</p>
            </div>
          </section>

          <section className="panel guide-checklist" aria-labelledby="checklist-title">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Checklist</p>
                <h2 id="checklist-title" className="section-title">{doneSteps} of {steps.length} steps checked</h2>
              </div>
              {doneSteps > 0 && (
                <button type="button" className="text-btn" onClick={() => clearGuideChecklist(guide.id)}>Clear checks</button>
              )}
            </div>
            <ProgressBar value={stepPct} label="Checklist steps completed" />
            <p className="section-lede">Check each step as you practice it. Your checks stay on this device, so you can pick up where you left off.</p>
            <ul className="check-step-list">
              {steps.map((step, i) => {
                const isChecked = checked.includes(step.id);
                return (
                  <li key={step.id}>
                    <label className={`check-step ${isChecked ? 'check-step-done' : ''}`}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleChecklistStep(guide.id, step.id)}
                      />
                      <span className="check-box" aria-hidden="true">{isChecked && <Check size={15} />}</span>
                      <span className="check-step-num" aria-hidden="true">{i + 1}</span>
                      <span className="check-step-label">{step.label}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>

          {isJudgeGuide ? (
            <PracticeJudge guide={guide} onLogPractice={onLog} logged={justLogged} />
          ) : (
            <section className="panel guide-questions" aria-labelledby="judge-title">
              <div className="section-icon" aria-hidden="true"><Flag size={20} /></div>
              <div>
                <p className="eyebrow">Judge questions to rehearse</p>
                <h2 id="judge-title" className="section-title">Say your answers out loud.</h2>
                <ul className="dot-list">
                  {guide.judgeQuestions.map((q) => <li key={q}>{q}</li>)}
                </ul>
              </div>
            </section>
          )}

          <section className="panel guide-protip">
            <div className="section-icon" aria-hidden="true"><ListChecks size={20} /></div>
            <div>
              <p className="eyebrow">Pulse pro tip</p>
              <p className="guide-text">{guide.proTip}</p>
              <p className="small muted guide-source"><strong>Source:</strong> {guide.source}</p>
              {event && (
                <div className="guide-links">
                  <a href={guide.source.startsWith('http') ? guide.source : event.officialUrl} target="_blank" rel="noopener noreferrer" className="text-link">
                    Official guideline <ExternalLink size={14} aria-hidden="true" />
                  </a>
                  <Link to={`/events/${event.id}`} className="text-link">Full event guide <ArrowRight size={14} aria-hidden="true" /></Link>
                  <Link to={`/study/exam?event=${event.id}`} className="text-link">Practice exam <ArrowRight size={14} aria-hidden="true" /></Link>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="guide-aside" aria-label="Practice timer and log">
          <section className="panel timer-panel">
            <div className="timer-head">
              <span className="timer-icon" aria-hidden="true"><Timer size={19} /></span>
              <h2 className="aside-title">Practice timer</h2>
            </div>
            {hasPrep ? (
              <div className="segmented timer-tabs" role="group" aria-label="Timer type">
                <button type="button" className={mode === 'prep' ? 'seg-active' : ''} aria-pressed={mode === 'prep'} onClick={() => switchMode('prep')}>Prep · {formatClock(guide.prepSeconds)}</button>
                <button type="button" className={mode === 'main' ? 'seg-active' : ''} aria-pressed={mode === 'main'} onClick={() => switchMode('main')}>{guide.kind === 'Skill' ? 'Skill' : 'Present'} · {formatClock(guide.seconds)}</button>
              </div>
            ) : (
              <p className="small muted timer-single-note">{mainLabel} · {guide.timeLabel}</p>
            )}

            <div className={`timer-display ${done ? 'timer-done' : ''} ${running ? 'timer-running' : ''}`} role="timer" aria-live="off" aria-label={`${formatClock(remaining)} remaining`}>
              {formatClock(remaining)}
            </div>
            <ProgressBar value={elapsedPct} label="Timer elapsed" />
            <p className="timer-label">{mode === 'prep' ? guide.prepLabel : guide.timeLabel}</p>
            {done && (
              <p className="timer-alert" role="status">
                {mode === 'prep' ? 'Prep time is up. Switch to the main timer and start your rep.' : 'Time is up. Finish your rep, then log your practice.'}
              </p>
            )}

            <div className="timer-controls">
              <button type="button" className="btn btn-primary timer-start" onClick={toggleRun}>
                {running ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
                {running ? 'Pause' : done || remaining <= 0 ? 'Start again' : remaining < total ? 'Resume' : `Start ${mode === 'prep' ? 'prep' : 'timer'}`}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetTimer} aria-label="Reset timer">
                <RotateCcw size={17} aria-hidden="true" /> Reset
              </button>
            </div>
            {mode === 'prep' && remaining <= 0 && hasPrep && (
              <button type="button" className="btn btn-secondary btn-block" onClick={() => switchMode('main')}>Switch to {mainLabel.toLowerCase()} <ArrowRight size={16} aria-hidden="true" /></button>
            )}
            <p className="small muted timer-note">Timers use the official limits where the guideline gives them. “Practice” timers are study blocks, not official limits.</p>
          </section>

          <section className="panel log-panel">
            <p className="eyebrow">Log this rep</p>
            <h2 className="aside-title">Make it count for today.</h2>
            <p className="section-lede">
              {sessions === 0 ? 'No practice logged yet.' : `${sessions} practice ${sessions === 1 ? 'session' : 'sessions'} logged.`} Logging a run counts toward your daily plan and streak.
            </p>
            <button type="button" className="btn btn-primary btn-block" onClick={onLog} disabled={justLogged}>
              {justLogged ? <><Check size={17} aria-hidden="true" /> Practice logged</> : <><Check size={17} aria-hidden="true" /> Log practice</>}
            </button>
            {justLogged && <p className="log-status" role="status">Saved. Today’s plan now counts this practice.</p>}
            {!justLogged && loggedToday && <p className="small muted">You already logged practice for this guide today. Log again after another timed run.</p>}
            {event && (
              <Link to={`/study/tips?event=${event.id}`} className="text-link small-link"><Flag size={14} aria-hidden="true" /> Competition tips for {event.abbr}</Link>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
