import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Layers, Lightbulb, Search, X } from 'lucide-react';
import { EVENTS, eventSearchText } from '../data/events';
import { ALL_CARDS, DECK_MAP } from '../data/decks';
import { TIPS } from '../data/tips';
import { PageHead, categoryShort } from '../components/ui';

const SUGGESTIONS = ['spelling', 'pipette', 'EKG', 'portfolio', 'HOSA Bowl', 'insulin', 'interview', 'CPR'];

function snippet(text: string, q: string, radius = 70): string {
  const lower = text.toLowerCase();
  const at = lower.indexOf(q.toLowerCase());
  if (at < 0) return text.length > radius * 2 ? `${text.slice(0, radius * 2).trim()}…` : text;
  const start = Math.max(0, at - radius);
  const end = Math.min(text.length, at + q.length + radius);
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`;
}

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [showAllCards, setShowAllCards] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const q = query.trim();
  const tooShort = q.length < 2;

  const results = useMemo(() => {
    if (tooShort) return { events: [], cards: [], tips: [] };
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = (text: string) => terms.every((t) => text.includes(t));

    const events = EVENTS.filter((e) => matches(`${eventSearchText(e)} ${e.name} ${e.abbr}`.toLowerCase()));
    const cards = ALL_CARDS.filter((c) => matches(`${c.front} ${c.back} ${DECK_MAP[c.deckId]?.name ?? ''}`.toLowerCase()));
    const tips = TIPS.filter((t) => matches(`${t.title} ${t.body} ${t.category}`.toLowerCase()));
    return { events, cards, tips };
  }, [q, tooShort]);

  const total = results.events.length + results.cards.length + results.tips.length;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(params);
    if (q) next.set('q', q); else next.delete('q');
    setParams(next, { replace: true });
  };
  const chooseSuggestion = (s: string) => {
    setQuery(s);
    setShowAllCards(false);
    const next = new URLSearchParams(params);
    next.set('q', s);
    setParams(next, { replace: true });
    inputRef.current?.focus();
  };
  const clear = () => {
    setQuery('');
    setShowAllCards(false);
    const next = new URLSearchParams(params);
    next.delete('q');
    setParams(next, { replace: true });
    inputRef.current?.focus();
  };

  const visibleCards = showAllCards ? results.cards : results.cards.slice(0, 12);
  const lowQ = q.toLowerCase();

  return (
    <div className="wrap page search-page">
      <PageHead
        eyebrow="Search"
        title="Find it across Pulse."
        lede="Search all 54 events, every flashcard and every tip. Search works offline, just like the rest of the app."
      />

      <form className="search-box search-box-large panel" onSubmit={submit} role="search">
        <Search size={21} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setShowAllCards(false); }}
          placeholder="Search events, cards and tips"
          aria-label="Search events, cards and tips"
          autoFocus
        />
        {query && (
          <button type="button" className="icon-btn icon-btn-small" onClick={clear} aria-label="Clear search">
            <X size={17} aria-hidden="true" />
          </button>
        )}
      </form>

      {tooShort ? (
        <div className="search-idle">
          <p className="eyebrow">Try a search</p>
          <div className="chip-row">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className="chip" onClick={() => chooseSuggestion(s)}>{s}</button>
            ))}
          </div>
          <p className="section-lede">Type at least two letters. Results are grouped into events, flashcards and tips, so you can jump straight to the right tool.</p>
          <div className="quick-links">
            <Link to="/events" className="quick-link"><BookOpen size={18} aria-hidden="true" /><span><strong>Event catalog</strong><small>All 54 Minnesota HOSA events</small></span><ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/study/flashcards" className="quick-link"><Layers size={18} aria-hidden="true" /><span><strong>Flashcards</strong><small>{ALL_CARDS.length} cards across 22 decks</small></span><ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/study/tips" className="quick-link"><Lightbulb size={18} aria-hidden="true" /><span><strong>Competition tips</strong><small>{TIPS.length} tips for competition day</small></span><ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      ) : total === 0 ? (
        <div className="panel no-results">
          <h2 className="section-title">No results for “{q}”.</h2>
          <p className="section-lede">Check the spelling, try a shorter word, or search for a broader term like “spelling”, “EKG” or “presentation”.</p>
          <button type="button" className="btn btn-primary" onClick={clear}>Clear search</button>
        </div>
      ) : (
        <>
          <div className="result-line">
            <p aria-live="polite">
              <strong>{total}</strong> {total === 1 ? 'result' : 'results'} for “{q}” · {results.events.length} events · {results.cards.length} cards · {results.tips.length} tips
            </p>
          </div>

          {results.events.length > 0 && (
            <section className="search-group" aria-labelledby="sr-events">
              <h2 id="sr-events" className="section-title">Events <span className="count-pill">{results.events.length}</span></h2>
              <div className="search-results">
                {results.events.map((event) => (
                  <Link key={event.id} to={`/events/${event.id}`} className="search-result">
                    <span className="search-result-icon" aria-hidden="true"><BookOpen size={18} /></span>
                    <span className="search-result-text">
                      <span className="search-result-tags"><span className={`badge badge-${event.category}`}>{categoryShort(event.category)}</span><span className="badge badge-plain">{event.format}</span></span>
                      <strong>{event.name}</strong>
                      <small>{snippet(`${event.summary}`, q)}</small>
                    </span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.cards.length > 0 && (
            <section className="search-group" aria-labelledby="sr-cards">
              <h2 id="sr-cards" className="section-title">Flashcards <span className="count-pill">{results.cards.length}</span></h2>
              <div className="search-results">
                {visibleCards.map((card) => (
                  <Link key={card.id} to={`/study/flashcards?deck=${card.deckId}&card=${card.id}`} className="search-result">
                    <span className="search-result-icon" aria-hidden="true"><Layers size={18} /></span>
                    <span className="search-result-text">
                      <span className="search-result-tags"><span className="badge">{DECK_MAP[card.deckId]?.name ?? 'Deck'}</span></span>
                      <strong>{snippet(card.front, q, 90)}</strong>
                      <small>{snippet(card.back, q, 90)}</small>
                    </span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                ))}
              </div>
              {results.cards.length > 12 && !showAllCards && (
                <button type="button" className="btn btn-secondary search-more" onClick={() => setShowAllCards(true)}>
                  Show all {results.cards.length} card results
                </button>
              )}
              {lowQ && results.cards.length > 12 && (
                <p className="small muted">Tip: open a card result to start a flashcard session with that card first.</p>
              )}
            </section>
          )}

          {results.tips.length > 0 && (
            <section className="search-group" aria-labelledby="sr-tips">
              <h2 id="sr-tips" className="section-title">Tips <span className="count-pill">{results.tips.length}</span></h2>
              <div className="search-results">
                {results.tips.map((tip) => (
                  <Link key={tip.id} to="/study/tips" className="search-result">
                    <span className="search-result-icon" aria-hidden="true"><Lightbulb size={18} /></span>
                    <span className="search-result-text">
                      <span className="search-result-tags"><span className="badge">{tip.category}</span></span>
                      <strong>{tip.title}</strong>
                      <small>{snippet(tip.body, q, 100)}</small>
                    </span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
