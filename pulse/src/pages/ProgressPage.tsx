import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, ChartColumn, Layers, ListChecks, SpellCheck, Timer } from 'lucide-react';
import { PageHead, ProgressBar, ProgressRing, categoryShort } from '../components/ui';
import { usePulse } from '../lib/store';
import { DECKS } from '../data/decks';
import { getEvent } from '../data/events';
import {
  dateTimeLabel,
  dayScore,
  deckStats,
  lastDays,
  overallCardStats,
  percent,
  streakInfo,
} from '../lib/utils';

export function ProgressPage() {
  const { state } = usePulse();
  const now = new Date();
  const stats = overallCardStats(state.cards);
  const streak = streakInfo(state.activity, now);
  const mastery = percent(stats.known, stats.total);
  const attempts = state.attempts;
  const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;
  const avg = attempts.length ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length) : null;
  const spellingAcc = state.spelling.attempts ? percent(state.spelling.correct, state.spelling.attempts) : null;
  const practiceSessions = Object.values(state.guides).reduce((sum, g) => sum + g.sessions, 0);
  const activeDays = lastDays(state.activity, 14, now);
  const maxScore = Math.max(1, ...activeDays.map((d) => dayScore(d.day)));
  const hasActivity = activeDays.some((d) => dayScore(d.day) > 0);
  const recentAttempts = [...attempts].reverse().slice(0, 8);
  const cardProgressPct = percent(stats.known + stats.learning, stats.total);

  return (
    <div className="wrap page progress-page">
      <PageHead
        eyebrow="Progress"
        title="See the whole picture."
        lede="Your streak, card mastery, exam scores, spelling accuracy and practice sessions. Everything is saved on this device and works offline."
      />

      <section className="progress-top">
        <div className="panel progress-ring-panel">
          <ProgressRing value={mastery} size={170} stroke={13}>
            <span className="ring-number">{mastery}%</span>
            <span className="ring-label">cards known</span>
          </ProgressRing>
          <div>
            <p className="eyebrow">Overall mastery</p>
            <h2 className="section-title">{stats.known} of {stats.total} cards known.</h2>
            <p className="section-lede">{stats.learning} learning · {stats.new} new · {stats.due} due for review. A card counts as known when you rate it “Got it” twice in a row across reviews.</p>
            <div className="progress-ring-actions">
              {stats.due > 0 && <Link to="/study/flashcards?mode=due" className="btn btn-primary">Review {stats.due} due <ArrowRight size={16} aria-hidden="true" /></Link>}
              <Link to="/study" className="btn btn-secondary">Study hub</Link>
            </div>
          </div>
        </div>
        <div className="progress-stat-grid">
          <div className="panel progress-stat">
            <span className="stat-label">Current streak</span>
            <strong>{streak.current}<span className="stat-unit"> {streak.current === 1 ? 'day' : 'days'}</span></strong>
            <small>Longest: {streak.longest} {streak.longest === 1 ? 'day' : 'days'} · {streak.totalActiveDays} active days</small>
          </div>
          <div className="panel progress-stat">
            <span className="stat-label">Exam average</span>
            <strong>{avg === null ? '—' : `${avg}%`}</strong>
            <small>{attempts.length ? `${attempts.length} attempts · best ${best}%` : 'No attempts yet'}</small>
          </div>
          <div className="panel progress-stat">
            <span className="stat-label">Spelling accuracy</span>
            <strong>{spellingAcc === null ? '—' : `${spellingAcc}%`}</strong>
            <small>{state.spelling.attempts ? `${state.spelling.correct} of ${state.spelling.attempts} correct` : 'No words tried yet'}</small>
          </div>
          <div className="panel progress-stat">
            <span className="stat-label">Practice sessions</span>
            <strong>{practiceSessions}</strong>
            <small>{Object.keys(state.guides).length} {Object.keys(state.guides).length === 1 ? 'guide' : 'guides'} practiced</small>
          </div>
        </div>
      </section>

      <div className="progress-grid">
        <section className="panel progress-activity" aria-labelledby="activity-title">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Last 14 days</p>
              <h2 id="activity-title" className="section-title">Your study pulse.</h2>
            </div>
            <span className="badge badge-plain"><CalendarDays size={13} aria-hidden="true" /> Cards, exams ×4, practice ×4, spelling ×2</span>
          </div>
          {!hasActivity && <p className="activity-empty-note">No activity in the last 14 days yet. One card review, exam, practice run or spelling drill starts your graph.</p>}
          <div className="activity-chart" role="img" aria-label="Bar chart of study activity over the last 14 days">
            {activeDays.map((d) => {
              const score = dayScore(d.day);
              const h = score > 0 ? Math.max(8, Math.round((score / maxScore) * 100)) : 2;
              const total = d.day.cards + d.day.exams + d.day.practice + d.day.spelling;
              return (
                <div className="activity-col" key={d.key} title={`${d.key}: ${d.day.cards} cards, ${d.day.exams} exams, ${d.day.practice} practice, ${d.day.spelling} spelling`}>
                  <div className="activity-bar-track">
                    <span className={`activity-bar ${score > 0 ? 'activity-bar-on' : ''}`} style={{ height: `${h}%` }} />
                  </div>
                  <span className="activity-day">{d.label}</span>
                  <span className="activity-count">{total > 0 ? total : ''}</span>
                </div>
              );
            })}
          </div>
          <p className="small muted">Bar height is a weighted score, so an exam counts as four cards and so does a timed practice run. Hover or tap a bar to see the day’s counts.</p>
        </section>

        <section className="panel progress-attempts" aria-labelledby="attempts-title">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Mock exams</p>
              <h2 id="attempts-title" className="section-title">Recent attempts.</h2>
            </div>
            <span className="badge badge-plain"><Timer size={13} aria-hidden="true" /> {attempts.length} saved</span>
          </div>
          {recentAttempts.length === 0 ? (
            <div className="mini-empty">
              <p>No practice exams yet. Take one and your topic scores will show up here.</p>
              <Link to="/study/exam" className="btn btn-primary btn-small">Start a mock exam <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          ) : (
            <ul className="attempt-table">
              {recentAttempts.map((a) => {
                const ev = getEvent(a.eventId);
                return (
                  <li key={a.id}>
                    <div className="attempt-main">
                      <strong>{ev?.name ?? a.eventId}</strong>
                      <span>{dateTimeLabel(a.date)}{ev ? ` · ${categoryShort(ev.category)}` : ''}</span>
                    </div>
                    <div className="attempt-score">
                      <strong>{a.score}%</strong>
                      <small>{a.correct}/{a.total}</small>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="section" aria-labelledby="deck-mastery-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Deck mastery</p>
            <h2 id="deck-mastery-title" className="section-title">Cards known by deck.</h2>
            <p className="section-lede">{stats.known + stats.learning} of {stats.total} cards started · {cardProgressPct}% of all cards have been seen at least once.</p>
          </div>
          <Link to="/study/flashcards" className="btn btn-secondary">Open flashcards <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="mastery-grid panel">
          {DECKS.map((deck) => {
            const ds = deckStats(deck.id, state.cards);
            const pct = percent(ds.known, ds.total);
            return (
              <Link to={`/study/flashcards?deck=${deck.id}`} className="mastery-row" key={deck.id}>
                <div className="mastery-head">
                  <span className="mastery-name">{deck.name}</span>
                  <span className="mastery-num">{ds.known}/{ds.total} · {pct}%</span>
                </div>
                <ProgressBar value={pct} label={`${deck.name} mastery`} />
              </Link>
            );
          })}
        </div>
      </section>

      <div className="progress-cta panel">
        <div className="progress-cta-grid">
          <Link to="/study/spelling" className="progress-cta-item"><SpellCheck size={20} aria-hidden="true" /><span><strong>Spelling drill</strong><small>{Object.keys(state.spelling.missed).length} trouble {Object.keys(state.spelling.missed).length === 1 ? 'word' : 'words'}</small></span><ArrowRight size={16} aria-hidden="true" /></Link>
          <Link to="/study/skills" className="progress-cta-item"><ListChecks size={20} aria-hidden="true" /><span><strong>Skill &amp; roleplay prep</strong><small>{practiceSessions} sessions logged</small></span><ArrowRight size={16} aria-hidden="true" /></Link>
          <Link to="/study/flashcards?mode=due" className="progress-cta-item"><Layers size={20} aria-hidden="true" /><span><strong>Due cards</strong><small>{stats.due} ready for review</small></span><ArrowRight size={16} aria-hidden="true" /></Link>
          <Link to="/settings" className="progress-cta-item"><ChartColumn size={20} aria-hidden="true" /><span><strong>Backup your progress</strong><small>Export or restore a JSON file</small></span><ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </div>
  );
}
