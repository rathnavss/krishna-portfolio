import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Circle,
  Download,
  Layers,
  Lightbulb,
  ListChecks,
  Play,
  SpellCheck,
  Timer,
} from 'lucide-react';
import { usePulse } from '../lib/store';
import { usePwa } from '../lib/pwa';
import { PinPicker } from '../components/PinPicker';
import { ProgressBar, ProgressRing, categoryShort } from '../components/ui';
import { getEvent } from '../data/events';
import { QUESTIONS } from '../data/questions';
import { topicName } from '../data/questions';
import { DECK_MAP } from '../data/decks';
import { guidesForEvent, hasSkillPrep } from '../data/skills-index';
import { makeStudyPlan } from '../lib/study-plan';

function QuestionOfTheDay() {
  const day = new Date().toISOString().slice(0, 10);
  let hash = 2166136261;
  for (const char of day) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  const question = QUESTIONS[hash % QUESTIONS.length];
  const [revealed, setRevealed] = useState(false);
  if (!question) return null;
  return <section className="panel question-of-day" aria-labelledby="qotd-title">
    <div className="qotd-heading"><div><p className="eyebrow">Question of the day · {day}</p><h2 id="qotd-title" className="section-title">One quick check.</h2></div><span className="badge">{topicName(question.topic)}</span></div>
    <p className="qotd-stem">{question.stem}</p>
    <ol className="qotd-choices" type="A">{question.choices.map((choice, i) => <li key={`${i}-${choice}`}>{choice}</li>)}</ol>
    {revealed ? <div className="qotd-answer" role="status"><strong>Answer: {question.choices[question.answer]}</strong><p>{question.explanation}</p></div> : <button type="button" className="btn btn-secondary btn-small" onClick={() => setRevealed(true)}>Reveal answer</button>}
  </section>;
}
import {
  deckStats,
  emptyDay,
  formatCountdown,
  greeting,
  longDate,
  overallCardStats,
  percent,
  streakInfo,
} from '../lib/utils';

export function TodayPage() {
  const { state, updateSettings, togglePlanItem } = usePulse();
  const { install, isInstalled, isIOS } = usePwa();
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const today = state.activity[todayKey] ?? emptyDay();
  const stats = overallCardStats(state.cards);
  const streak = streakInfo(state.activity, now);
  const attempts = state.attempts;
  const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;
  const missedReviewCount = [...new Set(attempts.flatMap((attempt) => attempt.missedQuestionIds ?? []))].filter((id) => (state.missedReview[id]?.correct ?? 0) < 2).length;

  const goal = state.settings.cardGoal;
  const tasks = [
    {
      title: `Review ${goal} flashcards`,
      detail: `${Math.min(today.cards, goal)} / ${goal} today`,
      done: today.cards >= goal,
      to: '/study/flashcards',
      cta: 'Study cards',
      icon: Layers,
    },
    {
      title: 'Finish one practice exam',
      detail: `${Math.min(today.exams, 1)} / 1 today`,
      done: today.exams >= 1,
      to: state.pins[0] ? `/study/exam?event=${state.pins[0]}` : '/study/exam',
      cta: 'Start an exam',
      icon: Timer,
    },
    {
      title: 'Practice one skill, speech or spelling drill',
      detail: `${Math.min(today.practice + today.spelling, 1)} / 1 today`,
      done: today.practice + today.spelling >= 1,
      to: (() => {
        const guide = state.pins[0] ? guidesForEvent(state.pins[0])[0] : undefined;
        if (guide) return `/study/skills/${guide.id}`;
        if (state.pins.includes('medical-spelling')) return '/study/spelling';
        return '/study/skills';
      })(),
      cta: 'Open practice',
      icon: ListChecks,
    },
  ];
  const doneCount = tasks.filter((t) => t.done).length;
  const planPct = percent(doneCount, tasks.length);
  const studyPlan = makeStudyPlan(state, now);
  const todayPlan = studyPlan.find((day) => day.key === todayKey);
  const todayChecks = state.planChecks[todayKey] ?? [];
  const activeThisWeek = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return (state.activity[key]?.cards ?? 0) + (state.activity[key]?.exams ?? 0) + (state.activity[key]?.practice ?? 0) + (state.activity[key]?.spelling ?? 0) > 0;
  }).filter(Boolean).length;
  const goalCards = state.settings.cardGoal;
  const goalQuestions = state.settings.questionGoal;
  const goalPct = percent(Math.min(today.cards, goalCards) + Math.min(today.questions, goalQuestions), goalCards + goalQuestions);

  const pinned = state.pins.map((id) => getEvent(id)).filter((e): e is NonNullable<typeof e> => !!e);
  const focusEvent = pinned[0];
  const focusDeck = focusEvent ? DECK_MAP[focusEvent.deckIds[0]] : undefined;
  const focusDeckStats = focusEvent ? deckStats(focusEvent.deckIds[0], state.cards) : null;
  const focusGuides = focusEvent ? guidesForEvent(focusEvent.id) : [];
  const focusAttempts = focusEvent ? attempts.filter((a) => a.eventId === focusEvent.id) : [];
  let focusTo = '/events';
  let focusCta = 'Choose an event';
  if (focusEvent) {
    if (focusDeckStats && focusDeckStats.due > 0) {
      focusTo = `/study/flashcards?deck=${focusEvent.deckIds[0]}&mode=due`;
      focusCta = `Review ${focusDeckStats.due} due ${focusDeckStats.due === 1 ? 'card' : 'cards'}`;
    } else if (focusAttempts.length === 0) {
      focusTo = `/study/exam?event=${focusEvent.id}`;
      focusCta = 'Take your first mock exam';
    } else if (focusGuides.length) {
      focusTo = `/study/skills/${focusGuides[0].id}`;
      focusCta = 'Run one timed practice';
    } else {
      focusTo = `/study/flashcards?deck=${focusEvent.deckIds[0]}`;
      focusCta = 'Keep building your cards';
    }
  }
  const confText = state.settings.conferenceDate ? formatCountdown(state.settings.conferenceDate, now) : '';

  return (
    <div className="wrap page today-page">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{greeting(now)} · Rosemount High School HOSA · 2026–27</p>
          <h1 className="hero-title">HOSA prep that <em>keeps pace.</em></h1>
          <p className="hero-lede">
            Every Minnesota HOSA event, with the cards, exams, timers and spelling drills to be ready. It all works offline on your phone.
          </p>
          <div className="hero-actions">
            <Link to="/events" className="btn btn-primary">
              Browse 54 events <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/study/flashcards?mode=due" className="btn btn-secondary">Review due cards</Link>
            {!isInstalled && (
              <button type="button" className="btn btn-ghost" onClick={() => { void install(); }}>
                <Download size={17} aria-hidden="true" /> Install app
              </button>
            )}
          </div>
          <p className="hero-foot">
            {longDate(now)} · {isInstalled ? 'Installed on this device' : isIOS ? 'Installable on iPhone' : 'Installable on phone and computer'}
          </p>
        </div>

        <aside className="hero-panel" aria-label="Today's progress">
          <div className="hero-panel-grid" aria-hidden="true" />
          <div className="hero-panel-head">
            <span className="eyebrow">Today’s pulse</span>
            <span className="streak-chip">{streak.current > 0 ? `${streak.current}-day streak` : 'Start a streak today'}</span>
          </div>
          <div className="hero-panel-main">
            <ProgressRing value={planPct} size={148} stroke={11}>
              <span className="ring-number">{doneCount}<span className="ring-denom">/{tasks.length}</span></span>
              <span className="ring-label">daily plan</span>
            </ProgressRing>
            <div className="hero-panel-stats">
              <div>
                <span className="stat-mini-label">Review due</span>
                <strong>{stats.due}</strong>
              </div>
              <div>
                <span className="stat-mini-label">Cards known</span>
                <strong>{stats.known}<span className="stat-of"> / {stats.total}</span></strong>
              </div>
              <div>
                <span className="stat-mini-label">Best exam</span>
                <strong>{best === null ? '—' : `${best}%`}</strong>
              </div>
            </div>
          </div>
          <svg className="hero-pulse-line" viewBox="0 0 420 70" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M0 42 H118 L144 42 L160 16 L182 62 L205 6 L226 42 L244 42 L258 28 L272 42 H420" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="420" cy="42" r="4.5" fill="currentColor" />
          </svg>
        </aside>
      </section>

      <QuestionOfTheDay />
      <Link to={missedReviewCount ? '/study/review-missed' : '/study/exam?mode=timed'} className="panel missed-deck-teaser">
        <span><span className="eyebrow">Across all timed-test banks</span><strong>Missed-question review</strong><small>{missedReviewCount ? 'Get each question right twice to retire it.' : 'Take a timed test to start your review deck.'}</small></span>
        <span className="missed-deck-count" aria-label={`${missedReviewCount} questions to review`}>{missedReviewCount}</span>
        <span className="text-link small-link">{missedReviewCount ? 'Review deck' : 'Start test'} <ArrowRight size={14} aria-hidden="true" /></span>
      </Link>

      <section className="stat-row" aria-label="Study stats">
        <div className="stat-card">
          <span className="stat-label">Day streak</span>
          <span className="stat-value">{streak.current}</span>
          <span className="stat-sub">{streak.activeToday ? 'Active today' : 'One review starts today’s streak'}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Cards known</span>
          <span className="stat-value">{stats.known}<span className="stat-of"> / {stats.total}</span></span>
          <span className="stat-sub">{stats.learning} learning · {stats.new} new</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Exams taken</span>
          <span className="stat-value">{attempts.length}</span>
          <span className="stat-sub">{attempts.length ? 'Keep reviewing your misses' : 'Your first one is waiting'}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Best exam score</span>
          <span className="stat-value">{best === null ? '—' : `${best}%`}</span>
          <span className="stat-sub">{attempts.length ? 'Across all events' : 'No attempts yet'}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Review due</span>
          <span className="stat-value">{stats.due}</span>
          <span className="stat-sub"><Link to="/study/flashcards?mode=due" className="text-link">Open due cards <ArrowRight size={13} aria-hidden="true" /></Link></span>
        </div>
      </section>

      <section className="section" aria-labelledby="events-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Your events</p>
            <h2 id="events-title" className="section-title">Pin up to two events.</h2>
            <p className="section-lede">Pinned events put their cards, mock exam, skill prep and tips one tap away. You can change them here or in Settings.</p>
          </div>
          <PinPicker idPrefix="today" />
        </div>

        {pinned.length === 0 ? (
          <div className="pin-empty">
            <div className="pin-empty-copy">
              <h3>Which events are you competing in?</h3>
              <p>Choose them above. Not sure yet? <Link to="/events" className="text-link">Browse all 54 events <ArrowRight size={14} aria-hidden="true" /></Link></p>
            </div>
            <div className="pin-empty-art" aria-hidden="true">
              <span>01</span><span>02</span>
            </div>
          </div>
        ) : (
          <div className="pin-grid">
            {pinned.map((event) => {
              const deckId = event.deckIds[0];
              const deck = DECK_MAP[deckId];
              const ds = deckStats(deckId, state.cards);
              const guide = guidesForEvent(event.id)[0];
              const pct = percent(ds.known, ds.total);
              const examCount = attempts.filter((a) => a.eventId === event.id).length;
              return (
                <article className="pin-card" key={event.id}>
                  <div className="pin-card-head">
                    <div>
                      <span className="badge">{categoryShort(event.category)}</span>
                      <h3><Link to={`/events/${event.id}`}>{event.name}</Link></h3>
                    </div>
                    <span className="tag">{event.format}</span>
                  </div>
                  <div className="pin-progress">
                    <div className="pin-progress-row">
                      <span>{deck?.name ?? 'Cards'}</span>
                      <strong>{ds.known} / {ds.total} known</strong>
                    </div>
                    <ProgressBar value={pct} label={`${event.name} cards known`} />
                    <p className="pin-progress-note">
                      {ds.due > 0 ? `${ds.due} due for review` : ds.learning > 0 ? `${ds.learning} learning` : 'No cards due yet'} · {examCount ? `${examCount} exam ${examCount === 1 ? 'attempt' : 'attempts'}` : 'No exam attempt yet'}
                    </p>
                  </div>
                  <div className="pin-actions">
                    <Link to={`/study/flashcards?deck=${deckId}`} className="btn btn-primary btn-small"><Layers size={16} aria-hidden="true" /> Flashcards</Link>
                    <Link to={`/study/exam?event=${event.id}`} className="btn btn-secondary btn-small"><Timer size={16} aria-hidden="true" /> Mock exam</Link>
                    {hasSkillPrep(event) && guide && (
                      <Link to={`/study/skills/${guide.id}`} className="btn btn-secondary btn-small"><ListChecks size={16} aria-hidden="true" /> Skill prep</Link>
                    )}
                    {event.id === 'medical-spelling' && (
                      <Link to="/study/spelling" className="btn btn-secondary btn-small"><SpellCheck size={16} aria-hidden="true" /> Spelling drill</Link>
                    )}
                    <Link to={`/study/tips?event=${event.id}`} className="btn btn-secondary btn-small"><Lightbulb size={16} aria-hidden="true" /> Tips</Link>
                    <Link to={`/events/${event.id}`} className="btn btn-ghost btn-small">Event guide <ArrowRight size={15} aria-hidden="true" /></Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="today-grid">
        <section className="panel today-plan-config" aria-labelledby="study-plan-title">
          <div className="panel-head"><div><p className="eyebrow">Your study plan</p><h2 id="study-plan-title" className="section-title">A little progress, spread to conference.</h2></div></div>
          <p className="section-lede">Set the date and a realistic weekly rhythm. Pulse gives more time to events that look less secure in your exam and card progress.</p>
          {!state.settings.conferenceDate && <p className="callout callout-mint">What is your conference date, how many days each week can you study, and how many minutes each day?</p>}
          <div className="study-plan-controls">
            <label>Conference date<input type="date" value={state.settings.conferenceDate} onChange={(e) => updateSettings({ conferenceDate: e.target.value })} /></label>
            <label>Days each week<select value={state.settings.studyDaysPerWeek} onChange={(e) => updateSettings({ studyDaysPerWeek: Number(e.target.value) })}>{[2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n} days</option>)}</select></label>
            <label>Minutes per study day<select value={state.settings.studyMinutesPerDay} onChange={(e) => updateSettings({ studyMinutesPerDay: Number(e.target.value) })}>{[10, 15, 20, 30, 45, 60].map((n) => <option key={n} value={n}>{n} minutes</option>)}</select></label>
          </div>
          {todayPlan ? <>
            <h3 className="mini-title">Today · {todayPlan.items.length} short {todayPlan.items.length === 1 ? 'block' : 'blocks'}</h3>
            <ul className="plan-check-list">{todayPlan.items.map((item) => <li key={item.id} className={todayChecks.includes(item.id) ? 'is-done' : ''}><label><input type="checkbox" checked={todayChecks.includes(item.id)} onChange={() => togglePlanItem(todayKey, item.id)} /><span><strong>{item.title}</strong><small>{item.detail}</small></span></label><Link to={item.to} className="text-link">Open</Link></li>)}</ul>
            <details className="future-plan"><summary>View the full {studyPlan.length}-session day-by-day plan</summary><ol>{studyPlan.map((day) => <li key={day.key}><strong>{new Date(`${day.key}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</strong><span>{day.items.map((item) => item.title).join(' · ')}</span></li>)}</ol></details>
          </> : <p className="small muted">Choose a future conference date to build your full schedule. You can update it any time.</p>}
          <div className="daily-goal"><div className="daily-goal-head"><div><p className="eyebrow">Daily goal</p><strong>{Math.min(today.cards, goalCards)} / {goalCards} cards · {Math.min(today.questions, goalQuestions)} / {goalQuestions} questions</strong></div><span className="weekly-gentle">{activeThisWeek} active {activeThisWeek === 1 ? 'day' : 'days'} this week</span></div><ProgressBar value={goalPct} label="Daily card and question goal"/><div className="goal-pickers"><label>Cards<select value={goalCards} onChange={(e) => updateSettings({ cardGoal: Number(e.target.value) })}>{[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n}</option>)}</select></label><label>Questions<select value={goalQuestions} onChange={(e) => updateSettings({ questionGoal: Number(e.target.value) })}>{[5, 10, 15].map((n) => <option key={n} value={n}>{n}</option>)}</select></label></div><small className="muted">A missed day does not reset anything. This is just a gentle count of active days in the last week.</small></div>
        </section>
        <section className="panel today-plan" aria-labelledby="plan-title">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Today’s plan</p>
              <h2 id="plan-title" className="section-title">{doneCount} of {tasks.length} done</h2>
            </div>
            <Link to="/settings" className="text-link small-link">Adjust goal</Link>
          </div>
          <p className="section-lede">Three small wins. Each finished task checks itself off and builds your streak.</p>
          <ul className="task-list">
            {tasks.map((task) => {
              const Icon = task.icon;
              return (
                <li key={task.title} className={`task ${task.done ? 'task-done' : ''}`}>
                  <span className="task-check" aria-hidden="true">
                    {task.done ? <Check size={17} /> : <Circle size={17} />}
                  </span>
                  <span className="task-icon" aria-hidden="true"><Icon size={19} /></span>
                  <span className="task-text">
                    <strong>{task.title}</strong>
                    <span>{task.detail}</span>
                  </span>
                  <Link to={task.to} className={`btn btn-small ${task.done ? 'btn-ghost' : 'btn-primary'}`}>
                    {task.done ? 'Do more' : task.cta} <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="today-aside">
          <section className="panel focus-panel">
            <p className="eyebrow">Suggested focus</p>
            {focusEvent ? (
              <>
                <h2 className="section-title">{focusEvent.name}</h2>
                <p className="section-lede">
                  {focusDeckStats && focusDeckStats.due > 0
                    ? `You have ${focusDeckStats.due} ${focusDeckStats.due === 1 ? 'card' : 'cards'} due in ${focusDeck?.name ?? 'this deck'}. Clear those first.`
                    : focusAttempts.length === 0
                      ? 'Start with a short timed mock exam. It shows which topics to study next.'
                      : focusGuides.length
                        ? 'Now run one timed practice. Use the checklist, then log the session.'
                        : 'Keep your knowledge warm with a review session today.'}
                </p>
                <Link to={focusTo} className="btn btn-primary btn-block">{focusCta} <ArrowRight size={16} aria-hidden="true" /></Link>
              </>
            ) : (
              <>
                <h2 className="section-title">Pin an event to aim your plan.</h2>
                <p className="section-lede">Pulse will point your daily focus at the cards and practice that matter most for your events.</p>
                <Link to="/events" className="btn btn-secondary btn-block">Browse events <ArrowRight size={16} aria-hidden="true" /></Link>
              </>
            )}
          </section>

          <Link
            to="/settings?focus=conference-date"
            className="panel countdown-panel countdown-link"
            aria-label={state.settings.conferenceDate ? 'Change the conference date in Settings' : 'Set the conference date in Settings'}
          >
            <div className="countdown-icon" aria-hidden="true"><CalendarDays size={21} /></div>
            <div>
              <p className="eyebrow">Conference countdown</p>
              <p className="countdown-text">{confText || 'No conference date set yet.'}</p>
              <span className="text-link small-link">{state.settings.conferenceDate ? 'Change date' : 'Set a date'} <ArrowRight size={14} aria-hidden="true" /></span>
            </div>
          </Link>

          {!isInstalled && (
            <section className="panel install-panel">
              <div className="install-panel-icon" aria-hidden="true"><Download size={21} /></div>
              <div>
                <p className="eyebrow">Install Pulse</p>
                <h2 className="install-title">Full screen. Home screen icon. Works offline.</h2>
                <p className="section-lede">Add Pulse to your phone once, then study without Wi-Fi.</p>
                <button type="button" className="btn btn-secondary btn-small" onClick={() => { void install(); }}>
                  Install app <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
