import { Link } from 'react-router-dom';
import { ArrowRight, Gavel, Layers, Lightbulb, ListChecks, SpellCheck, Timer } from 'lucide-react';
import { PageHead, ProgressBar, ProgressRing, categoryShort } from '../components/ui';
import { usePulse } from '../lib/store';
import { ALL_CARDS, DECKS, DECK_GROUPS, DECK_MAP } from '../data/decks';
import { QUESTIONS } from '../data/questions';
import { SPELLING_WORDS } from '../data/spelling';
import { TIPS } from '../data/tips';
import { ALL_SKILL_GUIDES } from '../data/skills-index';
import { getEvent } from '../data/events';
import { deckStats, overallCardStats, percent } from '../lib/utils';

const DEEP_EVENT_IDS = [
  'medical-assisting',
  'biotechnology',
  'medical-spelling',
  'clinical-laboratory-science',
  'dental-science',
  'nursing-assisting',
  'pharmacy-science',
];

export function StudyPage() {
  const { state } = usePulse();
  const stats = overallCardStats(state.cards);
  const accuracy = state.spelling.attempts ? percent(state.spelling.correct, state.spelling.attempts) : null;
  const practiceSessions = Object.values(state.guides).reduce((sum, g) => sum + g.sessions, 0);
  const mastery = percent(stats.known, stats.total);
  const deepGuides = ALL_SKILL_GUIDES.filter((g) => DEEP_EVENT_IDS.includes(g.eventId));
  const judgeGuideCount = ALL_SKILL_GUIDES.filter((g) => g.kind === 'Skill' || g.kind === 'Roleplay').length;

  return (
    <div className="wrap page">
      <PageHead
        eyebrow="Study hub"
        title="One place for every rep."
        lede="Flashcards, timed mock exams, a practice judge for skill and roleplay guides, medical spelling practice and competition-day tips. Pick the tool that fits the next 15 minutes."
      />

      <section className="study-hero panel" aria-labelledby="review-title">
        <div className="study-hero-copy">
          <p className="eyebrow">Spaced review</p>
          <h2 id="review-title" className="section-title">{stats.due > 0 ? `${stats.due} ${stats.due === 1 ? 'card is' : 'cards are'} ready for review.` : 'Your review queue is clear.'}</h2>
          <p className="section-lede">
            Cards you rate “Got it” come back after 1, 3, 7, 14, then 30 days. Cards you mark “Again” return in 10 minutes. Review due cards first; they are the ones your brain is about to forget.
          </p>
          <div className="study-hero-actions">
            <Link to="/study/flashcards?mode=due" className="btn btn-primary">Review due cards <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/study/flashcards" className="btn btn-secondary">Study new cards</Link>
          </div>
          <p className="small muted">{stats.known} known · {stats.learning} learning · {stats.new} new · {stats.total} cards in all decks</p>
          <p className="study-judge-note"><Gavel size={14} aria-hidden="true" /> {judgeGuideCount} skill and roleplay guides include the practice judge. It replies offline and is not a real judge.</p>
        </div>
        <div className="study-hero-ring">
          <ProgressRing value={mastery} size={150} stroke={11}>
            <span className="ring-number">{mastery}%</span>
            <span className="ring-label">cards known</span>
          </ProgressRing>
        </div>
      </section>

      <section className="tool-grid" aria-label="Study tools">
        <Link to="/study/exam" className="tool-card">
          <span className="tool-icon" aria-hidden="true"><Timer size={22} /></span>
          <span className="tool-kicker">Mock exams</span>
          <h2>{QUESTIONS.length} practice questions</h2>
          <p>Timed, multiple-choice exams at HOSA pace (72 seconds per question) with a question map, flagging and topic scores.</p>
          <span className="tool-link">Start an exam <ArrowRight size={16} aria-hidden="true" /></span>
        </Link>
        <Link to="/study/skills" className="tool-card">
          <span className="tool-icon" aria-hidden="true"><ListChecks size={22} /></span>
          <span className="tool-kicker">Skills &amp; roleplay</span>
          <h2>{ALL_SKILL_GUIDES.length} checklists and timers</h2>
          <p>Full step-by-step prep for seven deep events, plus a practice judge that replies to your answers on every skill and roleplay guide.</p>
          <span className="tool-link">Open skill prep <ArrowRight size={16} aria-hidden="true" /></span>
        </Link>
        <Link to="/study/spelling" className="tool-card">
          <span className="tool-icon" aria-hidden="true"><SpellCheck size={22} /></span>
          <span className="tool-kicker">Medical spelling</span>
          <h2>{SPELLING_WORDS.length} terms to hear and spell</h2>
          <p>Type the term from its definition, hear it read aloud and review the ones you miss. Built for Medical Spelling Round One and Round Two.</p>
          <span className="tool-link">Start spelling drill <ArrowRight size={16} aria-hidden="true" /></span>
        </Link>
        <Link to="/study/tips" className="tool-card">
          <span className="tool-icon" aria-hidden="true"><Lightbulb size={22} /></span>
          <span className="tool-kicker">Tips &amp; competition day</span>
          <h2>{TIPS.length} practical tips</h2>
          <p>What to pack, how to pace a 50-question test, how to handle a skill scenario and how to stay calm before your round.</p>
          <span className="tool-link">Read the tips <ArrowRight size={16} aria-hidden="true" /></span>
        </Link>
      </section>

      <section className="section" aria-labelledby="decks-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Flashcards by topic</p>
            <h2 id="decks-title" className="section-title">{DECKS.length} decks. {ALL_CARDS.length} cards.</h2>
            <p className="section-lede">Medical Assisting, Biotechnology and Medical Spelling go deepest. Every other event points to the closest decks, so nothing is left without a study path.</p>
          </div>
          <div className="mini-stats">
            <div><strong>{state.spelling.attempts ? `${accuracy}%` : '—'}</strong><span>spelling accuracy</span></div>
            <div><strong>{practiceSessions}</strong><span>practice sessions</span></div>
          </div>
        </div>

        {DECK_GROUPS.map((group) => {
          const decks = DECKS.filter((d) => d.group === group);
          if (!decks.length) return null;
          return (
            <div className="deck-group" key={group}>
              <h3 className="deck-group-title">{group}</h3>
              <div className="deck-grid">
                {decks.map((deck) => {
                  const ds = deckStats(deck.id, state.cards);
                  const pct = percent(ds.known, ds.total);
                  return (
                    <article className={`deck-card ${deck.id === 'medical-assisting' || deck.id === 'biotechnology' || deck.id === 'medical-spelling' ? 'deck-card-featured' : ''}`} key={deck.id}>
                      <div className="deck-card-top">
                        <span className="deck-icon" aria-hidden="true"><Layers size={18} /></span>
                        <div>
                          <h4>{deck.name}</h4>
                          <p className="deck-topic">{deck.topic}</p>
                        </div>
                      </div>
                      <p className="deck-desc">{deck.description}</p>
                      <div className="deck-stat-row">
                        <span>{ds.known} of {ds.total} known</span>
                        {ds.due > 0 ? <span className="due-badge">{ds.due} due</span> : <span className="muted">{ds.newCards} new</span>}
                      </div>
                      <ProgressBar value={pct} label={`${deck.name} known cards`} />
                      <div className="deck-actions">
                        <Link to={`/study/flashcards?deck=${deck.id}`} className="btn btn-secondary btn-small">Study deck <ArrowRight size={15} aria-hidden="true" /></Link>
                        {ds.due > 0 && <Link to={`/study/flashcards?deck=${deck.id}&mode=due`} className="text-link small-link">Review {ds.due} due</Link>}
                      </div>
                      <p className="deck-source">{deck.source}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
        <p className="advisor-note">
          Source basis: cards and questions are written from the 2026–27 HOSA competitive event guidelines and the references named on each deck. Medical Spelling terms follow Taber’s Cyclopedic Medical Dictionary. These are student-made study tools, not official HOSA questions, and the official word and book lists can change. Confirm with your chapter advisor.
        </p>
      </section>

      <section className="section" aria-labelledby="deep-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Deep practice</p>
            <h2 id="deep-title" className="section-title">Seven events, built out for real reps.</h2>
            <p className="section-lede">Medical Assisting, Biotechnology and Medical Spelling go deepest. Clinical Laboratory Science, Dental Science, Nursing Assisting and Pharmacy Science now have full skill guides, rich event pages and 10 dedicated practice questions each. Skill and roleplay guides include the practice judge.</p>
          </div>
        </div>
        <div className="deep-grid">
          {DEEP_EVENT_IDS.map((id) => {
            const event = getEvent(id);
            const guides = deepGuides.filter((g) => g.eventId === id);
            const deck = DECK_MAP[id];
            if (!event) return null;
            return (
              <article className="deep-card panel" key={id}>
                <span className="badge">{deck ? deck.group : ''}</span>
                <h3>{event.name}</h3>
                <p>{guides.length} {guides.length === 1 ? 'guided rehearsal' : 'full skill guides'} · {deckStats(id, state.cards).total} cards</p>
                <div className="deep-links">
                  <Link to={`/study/flashcards?deck=${id}`} className="btn btn-primary btn-small">Flashcards</Link>
                  <Link to={`/study/exam?event=${id}`} className="btn btn-secondary btn-small">Mock exam</Link>
                  {id === 'medical-spelling' ? (
                    <Link to="/study/spelling" className="btn btn-secondary btn-small">Spelling drill</Link>
                  ) : (
                    <Link to={`/study/skills/${guides[0]?.id ?? ''}`} className="btn btn-secondary btn-small">Skill prep</Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
