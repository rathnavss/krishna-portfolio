import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react';
import { CATEGORIES, type ExamAttempt, type ExamQuestion, type ExamTopicScore, type PulseEvent } from '../types';
import { EVENTS, getEvent } from '../data/events';
import { buildExam, eventExamBankIds, examPool, examSizeFor, topicName } from '../data/questions';
import { usePulse } from '../lib/store';
import { PageHead, ProgressBar, ProgressRing, categoryShort } from '../components/ui';
import { dateTimeLabel, formatClock, percent } from '../lib/utils';

interface ActiveExam {
  event: PulseEvent;
  questions: ExamQuestion[];
  minutes: number;
  startedAt: number;
  endsAt: number;
}

interface ExamResult {
  event: PulseEvent;
  attempt: ExamAttempt;
  questions: ExamQuestion[];
  answers: Record<string, number>;
  flagged: string[];
  minutes: number;
  usedSeconds: number;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function ExamPage() {
  const { state, recordExam } = usePulse();
  const [params, setParams] = useSearchParams();
  const paramEvent = params.get('event');
  const timedMode = params.get('mode') === 'timed';
  const initial = (paramEvent && getEvent(paramEvent) ? paramEvent : state.pins[0] && getEvent(state.pins[0]) ? state.pins[0] : '');
  const [selectedId, setSelectedId] = useState(initial);
  const [timedSize, setTimedSize] = useState<'25' | 'all'>('25');
  const [phase, setPhase] = useState<'setup' | 'active' | 'results'>('setup');
  const [active, setActive] = useState<ActiveExam | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<ExamResult | null>(null);
  const submittedRef = useRef(false);

  const selectedEvent = getEvent(selectedId);
  const eventAttempts = selectedEvent ? state.attempts.filter((a) => a.eventId === selectedEvent.id) : [];

  const chooseEvent = (value: string) => {
    setSelectedId(value);
    const next = new URLSearchParams(params);
    if (value) next.set('event', value); else next.delete('event');
    setParams(next, { replace: true });
  };

  const startExam = (eventId: string, requestedSize?: number) => {
    const exam = buildExam(eventId, requestedSize);
    if (!exam.event || !exam.questions.length) return;
    submittedRef.current = false;
    const startedAt = Date.now();
    setActive({
      event: exam.event,
      questions: exam.questions,
      minutes: exam.minutes,
      startedAt,
      endsAt: startedAt + exam.minutes * 60000,
    });
    setAnswers({});
    setFlagged([]);
    setIndex(0);
    setTimeLeft(exam.minutes * 60);
    setConfirming(false);
    setResult(null);
    setPhase('active');
  };

  const submitExam = useCallback(() => {
    if (submittedRef.current || !active) return;
    submittedRef.current = true;
    const topics: Record<string, ExamTopicScore> = {};
    let correct = 0;
    for (const q of active.questions) {
      const t = (topics[q.topic] ??= { correct: 0, total: 0 });
      t.total += 1;
      if (answers[q.id] === q.answer) {
        correct += 1;
        t.correct += 1;
      }
    }
    const missedQuestionIds = timedMode ? active.questions.filter((q) => answers[q.id] !== q.answer).map((q) => q.id) : [];
    const attempt = recordExam(active.event.id, correct, active.questions.length, topics, missedQuestionIds);
    const usedSeconds = Math.min(active.minutes * 60, Math.max(0, Math.round((Date.now() - active.startedAt) / 1000)));
    setResult({
      event: active.event,
      attempt,
      questions: active.questions,
      answers,
      flagged,
      minutes: active.minutes,
      usedSeconds,
    });
    setConfirming(false);
    setPhase('results');
  }, [active, answers, flagged, recordExam]);

  // Countdown. Auto-submits when it reaches zero.
  useEffect(() => {
    if (phase !== 'active' || !active) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((active.endsAt - Date.now()) / 1000));
      setTimeLeft(left);
      if (left <= 0) submitExam();
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [phase, active, submitExam]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [phase]);

  if (phase === 'active' && active) {
    const q = active.questions[index];
    const answeredCount = active.questions.filter((x) => answers[x.id] !== undefined).length;
    const unanswered = active.questions.length - answeredCount;
    const lowTime = timeLeft <= 60;
    return (
      <div className="wrap page exam-page">
        <div className="exam-top panel">
          <div>
            <p className="eyebrow">Practice exam · {categoryShort(active.event.category)}</p>
            <h1 className="exam-title">{active.event.name}</h1>
          </div>
          <div className={`exam-timer ${lowTime ? 'exam-timer-low' : ''}`} role="timer" aria-label={`${formatClock(timeLeft)} remaining`}>
            <Timer size={19} aria-hidden="true" />
            <span>{formatClock(timeLeft)}</span>
            <small>{lowTime ? 'Finish up' : `of ${active.minutes}:00`}</small>
          </div>
        </div>

        <div className="exam-progress-row">
          <div className="exam-progress-copy">
            <span><strong>{answeredCount}</strong> answered</span>
            <span><strong>{unanswered}</strong> left</span>
            <span><strong>{flagged.length}</strong> flagged</span>
          </div>
          <ProgressBar value={percent(answeredCount, active.questions.length)} label="Exam progress" />
        </div>

        <div className="exam-layout">
          <section className="panel exam-question" aria-live="polite">
            <div className="exam-q-head">
              <span className="eyebrow">Question {index + 1} of {active.questions.length}</span>
              <span className="badge">{topicName(q.topic)}</span>
              <button
                type="button"
                className={`flag-btn ${flagged.includes(q.id) ? 'flag-active' : ''}`}
                aria-pressed={flagged.includes(q.id)}
                onClick={() => setFlagged((prev) => (prev.includes(q.id) ? prev.filter((x) => x !== q.id) : [...prev, q.id]))}
              >
                <Flag size={15} aria-hidden="true" /> {flagged.includes(q.id) ? 'Flagged for review' : 'Flag for review'}
              </button>
            </div>
            <h2 className="exam-stem">{q.stem}</h2>
            <div className="exam-choices" role="group" aria-label="Answer choices">
              {q.choices.map((choice, i) => {
                const selected = answers[q.id] === i;
                return (
                  <button
                    key={choice}
                    type="button"
                    className={`exam-choice ${selected ? 'exam-choice-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: i }))}
                  >
                    <span className="choice-letter">{LETTERS[i]}</span>
                    <span>{choice}</span>
                    {selected && <span className="choice-check" aria-hidden="true"><Check size={17} /></span>}
                  </button>
                );
              })}
            </div>
            <div className="exam-nav">
              <button type="button" className="btn btn-secondary" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>
                <ChevronLeft size={17} aria-hidden="true" /> Previous
              </button>
              {index < active.questions.length - 1 ? (
                <button type="button" className="btn btn-primary" onClick={() => setIndex((i) => Math.min(active.questions.length - 1, i + 1))}>
                  Next <ChevronRight size={17} aria-hidden="true" />
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={() => setConfirming(true)}>
                  Review and submit <Check size={17} aria-hidden="true" />
                </button>
              )}
            </div>
            {confirming && (
              <div className="confirm-box" role="alertdialog" aria-label="Confirm submit exam">
                <p>
                  {unanswered > 0
                    ? `You still have ${unanswered} unanswered ${unanswered === 1 ? 'question' : 'questions'}. Unanswered questions count as wrong.`
                    : 'You have answered every question.'} Submit the exam now?
                </p>
                <div className="confirm-actions">
                  <button type="button" className="btn btn-primary btn-small" onClick={submitExam}>Submit exam</button>
                  <button type="button" className="btn btn-ghost btn-small" onClick={() => setConfirming(false)}>Keep working</button>
                </div>
              </div>
            )}
          </section>

          <aside className="panel exam-map" aria-label="Question map">
            <h2 className="aside-title">Question map</h2>
            <p className="small muted">Tap a number to jump. Flagged questions have a ring.</p>
            <div className="exam-map-grid">
              {active.questions.map((x, i) => (
                <button
                  key={x.id}
                  type="button"
                  className={`map-btn ${i === index ? 'map-current' : ''} ${answers[x.id] !== undefined ? 'map-answered' : ''} ${flagged.includes(x.id) ? 'map-flagged' : ''}`}
                  onClick={() => setIndex(i)}
                  aria-label={`Question ${i + 1}${answers[x.id] !== undefined ? ', answered' : ', unanswered'}${flagged.includes(x.id) ? ', flagged' : ''}`}
                  aria-current={i === index ? 'true' : undefined}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="map-legend">
              <span><i className="legend-dot legend-answered" /> Answered</span>
              <span><i className="legend-dot legend-current" /> Current</span>
              <span><i className="legend-dot legend-flagged" /> Flagged</span>
            </div>
            <button type="button" className="btn btn-secondary btn-block" onClick={() => setConfirming(true)}>Submit exam</button>
            <p className="small muted">Pulse saves your score when you submit. You can review every answer and explanation after.</p>
          </aside>
        </div>
      </div>
    );
  }

  if (phase === 'results' && result) {
    const { attempt, event, questions, answers, flagged } = result;
    const topicList = Object.entries(attempt.topics).sort((a, b) => topicName(a[0]).localeCompare(topicName(b[0])));
    const weakestTopics = Object.entries(attempt.topics).sort((a, b) => (a[1].correct / Math.max(1, a[1].total)) - (b[1].correct / Math.max(1, b[1].total))).slice(0, 3);
    const missed = questions.filter((q) => answers[q.id] !== q.answer).length;
    return (
      <div className="wrap page exam-page">
        <div className="crumbs">
          <button type="button" className="text-btn" onClick={() => setPhase('setup')}><ArrowLeft size={14} aria-hidden="true" /> Exam setup</button>
        </div>
        <section className="panel result-hero">
          <div className="result-ring">
            <ProgressRing value={attempt.score} size={164} stroke={12}>
              <span className="ring-number">{attempt.score}%</span>
              <span className="ring-label">score</span>
            </ProgressRing>
          </div>
          <div className="result-copy">
            <p className="eyebrow">Practice exam complete</p>
            <h1 className="page-title">{event.name}</h1>
            <p className="page-lede">
              You answered <strong>{attempt.correct} of {attempt.total}</strong> correctly and missed {missed}.
              {attempt.score >= 90 ? ' Strong pass range. Keep the misses from coming back.' : attempt.score >= 75 ? ' Solid base. Your topic scores below show where to aim next.' : ' Every miss is a study target. Review the explanations, then retake it in a day or two.'}
            </p>
            <div className="result-meta">
              <span><Clock size={15} aria-hidden="true" /> {formatClock(result.usedSeconds)} used of {result.minutes}:00</span>
              {flagged.length > 0 && <span><Flag size={15} aria-hidden="true" /> {flagged.length} flagged during the exam</span>}
              <span>Saved to Progress</span>
            </div>
            <div className="result-actions">
              <button type="button" className="btn btn-primary" onClick={() => startExam(event.id, timedMode ? (timedSize === 'all' ? examPool(event).length : 25) : undefined)}><RotateCcw size={16} aria-hidden="true" /> Retake with new questions</button>
              <Link to={`/study/flashcards?deck=${event.deckIds[0]}`} className="btn btn-secondary">Study {event.abbr} cards</Link>
              <Link to={`/events/${event.id}`} className="btn btn-ghost">Open event guide</Link>
            </div>
          </div>
        </section>

        <div className="exam-result-grid">
          <section className="panel result-topics">
            <p className="eyebrow">Topic scores</p>
            <h2 className="section-title">Where the points came from.</h2>
            <div className="topic-list">
              {topicList.map(([topic, score]) => {
                const pct = percent(score.correct, score.total);
                return (
                  <div className="topic-row" key={topic}>
                    <div className="topic-row-head">
                      <span>{topicName(topic)}</span>
                      <strong>{score.correct}/{score.total} · {pct}%</strong>
                    </div>
                    <ProgressBar value={pct} label={`${topicName(topic)} score`} />
                  </div>
                );
              })}
            </div>
            {weakestTopics.length > 0 && <div className="callout callout-mint weak-topics"><strong>Weak topics to revisit:</strong> {weakestTopics.map(([topic, score]) => `${topicName(topic)} (${percent(score.correct, score.total)}%)`).join(' · ')}</div>}
            <p className="advisor-note">Practice questions are Pulse originals written from the 2026–27 HOSA guidelines and standard references. They are not official HOSA test items and do not predict an official score.</p>
          </section>

          <section className="panel result-next">
            <p className="eyebrow">Your next move</p>
            <h2 className="section-title">Turn misses into points.</h2>
            <ul className="dot-list">
              <li>Read the explanation for every question you missed below.</li>
              <li>Review the {event.abbr} flashcards due today.</li>
              <li>{event.format === 'Test only' ? 'Retake this exam in a day or two and aim higher.' : 'Run one timed skill or presentation rep before your next exam.'}</li>
            </ul>
            <div className="result-next-links">
              <Link to={`/study/flashcards?deck=${event.deckIds[0]}`} className="btn btn-secondary btn-block">Open flashcards <ArrowRight size={16} aria-hidden="true" /></Link>
              <Link to={`/study/tips?event=${event.id}`} className="btn btn-ghost btn-block">Read tips for {event.abbr}</Link>
            </div>
          </section>
        </div>

        <section className="section" aria-labelledby="review-title">
          <div className="section-head">
            <div>
              <p className="eyebrow">Answer review</p>
              <h2 id="review-title" className="section-title">Every question, with the reason.</h2>
            </div>
          </div>
          <ol className="review-list">
            {questions.map((q, i) => {
              const chosen = answers[q.id];
              const isCorrect = chosen === q.answer;
              const wasFlagged = flagged.includes(q.id);
              return (
                <li key={q.id} className={`panel review-item ${isCorrect ? 'review-correct' : 'review-wrong'}`}>
                  <div className="review-head">
                    <span className={`review-mark ${isCorrect ? 'mark-correct' : 'mark-wrong'}`} aria-hidden="true">{isCorrect ? <Check size={16} /> : <X size={16} />}</span>
                    <span className="review-num">Question {i + 1}</span>
                    <span className="badge">{topicName(q.topic)}</span>
                    {wasFlagged && <span className="review-flag"><Flag size={13} aria-hidden="true" /> Flagged</span>}
                    <span className={`review-status ${isCorrect ? 'status-correct' : 'status-wrong'}`}>{isCorrect ? 'Correct' : chosen === undefined ? 'Unanswered' : 'Missed'}</span>
                  </div>
                  <p className="review-stem">{q.stem}</p>
                  <div className="review-choices">
                    {q.choices.map((choice, ci) => {
                      const correct = ci === q.answer;
                      const picked = ci === chosen;
                      return (
                        <div key={choice} className={`review-choice ${correct ? 'rc-correct' : ''} ${picked && !correct ? 'rc-wrong' : ''}`}>
                          <span className="choice-letter">{LETTERS[ci]}</span>
                          <span>{choice}</span>
                          {correct && <span className="rc-tag">Correct answer</span>}
                          {picked && !correct && <span className="rc-tag rc-tag-wrong">Your answer</span>}
                        </div>
                      );
                    })}
                  </div>
                  <div className="review-explain">
                    <strong>Why:</strong> {q.explanation}
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="result-bottom">
                <button type="button" className="btn btn-primary" onClick={() => startExam(event.id, timedMode ? (timedSize === 'all' ? examPool(event).length : 25) : undefined)}><RotateCcw size={16} aria-hidden="true" /> Retake this exam</button>
            <button type="button" className="btn btn-secondary" onClick={() => setPhase('setup')}>Choose another event</button>
          </div>
        </section>
      </div>
    );
  }

  // Setup screen.
  const directBanks = selectedEvent ? eventExamBankIds(selectedEvent) : [];
  const directCount = selectedEvent ? examPool(selectedEvent).filter((q) => directBanks.includes(q.topic)).length : 0;
  const poolCount = selectedEvent ? examPool(selectedEvent).length : 0;
  const size = selectedEvent ? (timedMode ? (timedSize === 'all' ? poolCount : Math.min(25, poolCount)) : examSizeFor(selectedEvent)) : 0;
  const minutes = Math.ceil((size * 72) / 60);
  const directTopics = directBanks.map(topicName);

  return (
    <div className="wrap page exam-page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/study" className="text-link"><ArrowLeft size={14} aria-hidden="true" /> Study hub</Link>
      </nav>
      <PageHead
        eyebrow={timedMode ? 'Timed practice test' : 'Mock exams · timed'}
        title={timedMode ? 'Build test-day pace.' : 'Practice under the clock.'}
        lede={timedMode ? 'Choose 25 questions or the full available event pool. Answer one question at a time, then review your score, weak topics and every missed answer.' : 'Choose an event, then answer multiple-choice questions at HOSA pace: 72 seconds per question. You get topic scores, a full answer review and a saved attempt.'}
      />

      <div className="exam-setup-grid">
        <section className="panel exam-setup">
          <label className="field">
            <span className="field-label">Choose your event</span>
            <select className="select select-large" value={selectedId} onChange={(e) => chooseEvent(e.target.value)}>
              <option value="">Select an event…</option>
              {CATEGORIES.map((cat) => {
                const list = EVENTS.filter((e) => e.category === cat.id);
                if (!list.length) return null;
                return (
                  <optgroup key={cat.id} label={cat.name}>
                    {list.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </optgroup>
                );
              })}
            </select>
          </label>

          {selectedEvent ? (
            <>
              <div className="exam-brief">
                <div className="exam-brief-head">
                  <span className={`badge badge-${selectedEvent.category}`}>{categoryShort(selectedEvent.category)}</span>
                  <span className="badge badge-plain">{selectedEvent.format}</span>
                </div>
                <h2 className="section-title">{selectedEvent.name}</h2>
                <p className="section-lede">{selectedEvent.summary}</p>
                <div className="exam-facts-row">
                  <div><strong>{size}</strong><span>questions</span></div>
                  <div><strong>{minutes}:00</strong><span>minutes</span></div>
                  <div><strong>72 sec</strong><span>per question</span></div>
                  <div><strong>{directCount}</strong><span>event-topic questions in the pool</span></div>
                </div>
                <p className="small muted">
                  Focus topics: {directTopics.length ? directTopics.join(', ') : 'general health science'}. {directCount < size ? 'The exam adds shared foundation questions, and any event topic with fewer questions than the exam size draws on the same pool.' : 'The exam draws from this event’s question pool.'}
                </p>
              </div>
              {timedMode && <label className="field timed-size-field"><span className="field-label">Test length</span><select className="select" value={timedSize} onChange={(e) => setTimedSize(e.target.value as '25' | 'all')}><option value="25">25 questions</option><option value="all">All {poolCount} questions</option></select></label>}
              <button type="button" className="btn btn-primary btn-large" onClick={() => startExam(selectedEvent.id, timedMode ? size : undefined)}>
                Start {timedMode ? 'timed test' : `${size}-question exam`} <ArrowRight size={18} aria-hidden="true" />
              </button>
              <p className="small muted">The timer starts when you click. If time runs out, your exam submits automatically. You can see explanations only after you submit.</p>
            </>
          ) : (
            <div className="empty-state empty-state-compact">
              <div className="empty-orb" aria-hidden="true" />
              <h3>Pick an event to begin.</h3>
              <p>Not sure? Start with one of your pinned events, or take a Medical Assisting exam for a broad clinical mix.</p>
              <button type="button" className="btn btn-secondary" onClick={() => chooseEvent('medical-assisting')}>Try Medical Assisting</button>
            </div>
          )}
        </section>

        <aside className="exam-aside">
          <section className="panel aside-panel">
            <p className="eyebrow">How the timer works</p>
            <ul className="dot-list">
              <li><strong>72 seconds per question.</strong> A 15-question exam gives 18 minutes; a 10-question exam gives 12 minutes.</li>
              <li><strong>Navigate freely.</strong> Use the question map to jump, change answers and flag questions to revisit.</li>
              <li><strong>No hints during the exam.</strong> Topic scores and explanations appear after you submit.</li>
              <li><strong>Saved automatically.</strong> Each submitted exam is added to your Progress page on this device.</li>
            </ul>
          </section>
          {selectedEvent && eventAttempts.length > 0 && (
            <section className="panel aside-panel">
              <p className="eyebrow">Recent attempts for {selectedEvent.abbr}</p>
              <ul className="attempt-list">
                {eventAttempts.slice(-4).reverse().map((a) => (
                  <li key={a.id}>
                    <span>{dateTimeLabel(a.date)}</span>
                    <strong>{a.score}% <small>({a.correct}/{a.total})</small></strong>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="panel aside-panel aside-tip">
            <p className="eyebrow">Question source</p>
            <p className="aside-tip-text">
              These are Pulse practice questions written from the 2026–27 HOSA guidelines and standard references. They are not official HOSA test items. Use the official guideline to confirm formatting and topics.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
