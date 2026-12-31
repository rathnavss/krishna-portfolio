import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { getEvent } from '../data/events';
import { ALL_CARDS } from '../data/decks';
import { examPool } from '../data/questions';
import { guidesForEvent } from '../data/skills-index';

export function StudySheetPage() {
  const { eventId } = useParams();
  const event = getEvent(eventId);
  if (!event) return <div className="wrap page"><section className="panel"><h1 className="section-title">Event not found</h1><Link to="/events" className="btn btn-secondary">All events</Link></section></div>;
  const cards = ALL_CARDS.filter((card) => event.deckIds.includes(card.deckId)).slice(0, 6);
  const questions = examPool(event).slice(0, 3);
  const guide = guidesForEvent(event.id)[0];
  return <main className="wrap page print-page">
    <div className="print-actions"><Link to={`/events/${event.id}`} className="btn btn-ghost"><ArrowLeft size={16} /> Event guide</Link><button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} /> Print / Save as PDF</button></div>
    <article className="study-sheet">
      <header className="sheet-head"><p className="eyebrow">Pulse · HOSA quick review</p><h1>{event.name}</h1><p>{event.summary}</p><div className="sheet-meta"><strong>{event.format}</strong><span>{event.rounds.slice(0, 2).join(' · ')}</span></div></header>
      <div className="sheet-columns">
        <section><h2>Key terms</h2>{cards.length ? <ul>{cards.map((card) => <li key={card.id}><strong>{card.front}</strong>{card.back ? ` — ${card.back}` : ''}</li>)}</ul> : <ul>{event.skills.slice(0, 6).map((term) => <li key={term}>{term}</li>)}</ul>}</section>
        <section><h2>Practice questions</h2><ol>{questions.map((q) => <li key={q.id}><strong>{q.stem}</strong><p className="sheet-answer">Answer: {q.choices[q.answer]}. {q.explanation}</p></li>)}</ol>{questions.length === 0 && <p>Review the event's key format and scoring points.</p>}</section>
        <section><h2>Skill and roleplay steps</h2><ol>{(guide?.steps ?? event.skills.map((label, i) => ({ id: `step-${i}`, label }))).slice(0, 7).map((step) => <li key={step.id}>{step.label}</li>)}</ol><p className="sheet-format"><strong>Format:</strong> {event.format}. {event.timing.slice(0, 2).map((t) => `${t.label}: ${t.detail}`).join(' ')}</p></section>
        <section><h2>What to remember</h2><ul>{event.judgesScore.slice(0, 5).map((item) => <li key={item}>{item}</li>)}</ul><p className="sheet-source">Practice questions are Pulse originals. Confirm current rules and rating sheets with the official guideline and your advisor.</p></section>
      </div>
    </article>
  </main>;
}
