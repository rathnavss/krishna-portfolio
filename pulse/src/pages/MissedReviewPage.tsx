import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHead } from '../components/ui';
import { QUESTIONS, topicName } from '../data/questions';
import { usePulse } from '../lib/store';

export function MissedReviewPage() {
  const { state, answerMissedReview } = usePulse();
  const [currentId, setCurrentId] = useState('');
  const [choice, setChoice] = useState<number | null>(null);
  const [feedbackFor, setFeedbackFor] = useState('');
  const missedIds = [...new Set(state.attempts.flatMap((attempt) => attempt.missedQuestionIds ?? []))];
  const deck = missedIds.map((id) => QUESTIONS.find((question) => question.id === id)).filter((question): question is (typeof QUESTIONS)[number] => !!question && (state.missedReview[question.id]?.correct ?? 0) < 2);
  const current = deck.find((question) => question.id === currentId) ?? deck[0];
  const currentIndex = current ? deck.findIndex((question) => question.id === current.id) : -1;
  const answered = !!current && feedbackFor === current.id;
  const wasCorrect = answered && choice === current.answer;

  const submit = () => {
    if (!current || choice === null || answered) return;
    answerMissedReview(current.id, choice === current.answer);
    setFeedbackFor(current.id);
  };
  const next = () => {
    if (!deck.length) return;
    const nextQuestion = deck[(currentIndex + 1) % deck.length];
    setCurrentId(nextQuestion.id);
    setChoice(null);
    setFeedbackFor('');
  };

  return <div className="wrap page missed-review-page">
    <nav className="crumbs" aria-label="Breadcrumb"><Link to="/today" className="text-link"><ArrowLeft size={14} aria-hidden="true" /> Today</Link></nav>
    <PageHead eyebrow="Review deck · all question banks" title="Turn misses into memory." lede="Missed questions from your timed tests collect here. Get each one right twice to retire it from the deck. Progress is saved on this device." />
    {current ? <section className="panel missed-review-card">
      <div className="missed-review-meta"><span className="badge">{topicName(current.topic)}</span><span>{deck.length} {deck.length === 1 ? 'question' : 'questions'} left in deck</span></div>
      <p className="eyebrow">Question {currentIndex + 1} of {deck.length}</p>
      <h2 className="exam-stem">{current.stem}</h2>
      <div className="exam-choices" role="group" aria-label="Answer choices">{current.choices.map((answer, index) => <button key={`${index}-${answer}`} type="button" className={`exam-choice ${choice === index ? 'exam-choice-selected' : ''}`} aria-pressed={choice === index} disabled={answered} onClick={() => setChoice(index)}><span className="choice-letter">{String.fromCharCode(65 + index)}</span><span>{answer}</span>{choice === index && <span className="choice-check" aria-hidden="true"><Check size={16} /></span>}</button>)}</div>
      {answered && <div className={`missed-feedback ${wasCorrect ? 'missed-feedback-correct' : 'missed-feedback-wrong'}`} role="status"><strong>{wasCorrect ? <><Check size={16} /> Correct · {Math.min(2, (state.missedReview[current.id]?.correct ?? 0))}/2</> : <><X size={16} /> Not quite · still in your deck</>}</strong><p><b>Answer:</b> {current.choices[current.answer]}</p><p>{current.explanation}</p></div>}
      <div className="missed-review-actions">{answered ? <button className="btn btn-primary" type="button" onClick={next}>Next question <ArrowRight size={16} aria-hidden="true" /></button> : <button className="btn btn-primary" type="button" disabled={choice === null} onClick={submit}>Check answer <Check size={16} aria-hidden="true" /></button>}<span className="small muted">Correct {Math.min(2, state.missedReview[current.id]?.correct ?? 0)} of 2 to retire</span></div>
    </section> : <section className="panel no-results missed-empty"><div className="empty-orb" aria-hidden="true" /><h2 className="section-title">Your review deck is clear.</h2><p className="section-lede">New misses from timed tests will be added here automatically.</p><Link to="/study/exam?mode=timed" className="btn btn-secondary"><RotateCcw size={16} aria-hidden="true" /> Take a timed test</Link></section>}
  </div>;
}
