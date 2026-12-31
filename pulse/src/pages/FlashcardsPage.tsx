import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Layers, RotateCcw, Sparkles } from 'lucide-react';
import { PageHead, ProgressBar, ProgressRing, EmptyState } from '../components/ui';
import { usePulse } from '../lib/store';
import { ALL_CARDS, CARD_MAP, DECKS, DECK_GROUPS, DECK_MAP } from '../data/decks';
import { buildQueue, cardStatus, deckStats, isCardDue, overallCardStats, percent } from '../lib/utils';

type Mode = 'smart' | 'due';

interface Session {
  queue: string[];
  index: number;
  reviewed: number;
  counts: { again: number; hard: number; good: number };
  finished: boolean;
}

export function FlashcardsPage() {
  const { state, rateCard } = usePulse();
  const [params, setParams] = useSearchParams();
  const deckParam = params.get('deck') ?? 'all';
  const initialDeck = deckParam === 'all' || DECK_MAP[deckParam] ? deckParam : 'all';
  const initialMode: Mode = params.get('mode') === 'due' ? 'due' : 'smart';
  const initialCard = params.get('card') ?? undefined;

  const [deckId, setDeckId] = useState(initialDeck);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [flipped, setFlipped] = useState(false);
  const [session, setSession] = useState<Session>(() => makeSession(initialDeck, initialMode, state.cards, initialCard));
  const cardAreaRef = useRef<HTMLDivElement | null>(null);

  const deck = deckId === 'all' ? null : DECK_MAP[deckId];
  const currentId = session.queue[session.index];
  const current = currentId ? CARD_MAP[currentId] : undefined;
  const currentDeck = current ? DECK_MAP[current.deckId] : null;
  const status = current ? cardStatus(state.cards[current.id]) : 'new';
  const dueNow = current ? isCardDue(state.cards[current.id]) : false;
  const ds = deckId === 'all'
    ? (() => { const o = overallCardStats(state.cards); return { total: o.total, known: o.known, learning: o.learning, newCards: o.new, due: o.due }; })()
    : deckStats(deckId, state.cards);
  const queueTotal = session.queue.length;
  const progressPct = session.finished ? 100 : percent(session.reviewed, queueTotal);

  function makeSession(forDeck: string, forMode: Mode, cards: typeof state.cards, startCard?: string): Session {
    const targetDeck = forDeck === 'all' ? undefined : forDeck;
    let queue: string[];
    if (startCard && CARD_MAP[startCard] && (!targetDeck || CARD_MAP[startCard].deckId === targetDeck)) {
      const rest = buildQueue({ deckId: targetDeck, cards, limit: forMode === 'due' ? 0 : 19 }).filter((c) => c.id !== startCard);
      queue = [startCard, ...rest.map((c) => c.id)];
    } else {
      queue = buildQueue({ deckId: targetDeck, dueOnly: forMode === 'due', limit: forMode === 'due' ? 0 : targetDeck ? 0 : 20, cards }).map((c) => c.id);
    }
    return { queue, index: 0, reviewed: 0, counts: { again: 0, hard: 0, good: 0 }, finished: queue.length === 0 };
  }

  function begin(forDeck: string, forMode: Mode, startCard?: string) {
    setFlipped(false);
    setSession(makeSession(forDeck, forMode, state.cards, startCard));
    window.setTimeout(() => cardAreaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 30);
  }

  const changeDeck = (value: string) => {
    setDeckId(value);
    const next = new URLSearchParams(params);
    if (value === 'all') next.delete('deck'); else next.set('deck', value);
    next.delete('card');
    next.delete('mode');
    if (mode === 'due') next.set('mode', 'due');
    setParams(next, { replace: true });
    begin(value, mode);
  };

  const changeMode = (value: Mode) => {
    setMode(value);
    const next = new URLSearchParams(params);
    next.delete('card');
    if (value === 'due') next.set('mode', 'due'); else next.delete('mode');
    if (deckId !== 'all') next.set('deck', deckId);
    setParams(next, { replace: true });
    begin(deckId, value);
  };

  const rate = useCallback((rating: 'again' | 'hard' | 'good') => {
    if (!currentId || !flipped || session.finished) return;
    rateCard(currentId, rating);
    setSession((prev) => {
      const isLast = prev.index + 1 >= prev.queue.length;
      return {
        ...prev,
        index: isLast ? prev.index : prev.index + 1,
        reviewed: prev.reviewed + 1,
        counts: { ...prev.counts, [rating]: prev.counts[rating] + 1 },
        finished: isLast,
      };
    });
    setFlipped(false);
  }, [currentId, flipped, rateCard, session.finished]);

  // Keyboard: Space/Enter flips, 1 / 2 / 3 rate once the answer is showing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && ['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON', 'A'].includes(t.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (session.finished || !current) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (!flipped) {
          e.preventDefault();
          setFlipped(true);
        }
      } else if (flipped && (e.key === '1' || e.key === '2' || e.key === '3')) {
        e.preventDefault();
        rate(e.key === '1' ? 'again' : e.key === '2' ? 'hard' : 'good');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipped, current, rate, session.finished]);

  const modeNote = useMemo(() => {
    if (mode === 'due') return 'Reviewing only cards whose review time has arrived.';
    if (deckId === 'all') return 'A session of up to 20 cards: due cards first, then new cards.';
    return 'Due cards first, then new cards, then the rest of the deck.';
  }, [mode, deckId]);

  return (
    <div className="wrap page flash-page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/study" className="text-link"><ArrowLeft size={14} aria-hidden="true" /> Study hub</Link>
      </nav>
      <PageHead
        eyebrow="Flashcards · spaced review"
        title="Study a deck. Keep what you learn."
        lede="Rate each card honestly. Pulse schedules the next review so the cards you struggle with come back sooner."
      />

      <div className="flash-controls panel">
        <div className="flash-control-row">
          <label className="field">
            <span className="field-label">Deck</span>
            <select className="select" value={deckId} onChange={(e) => changeDeck(e.target.value)}>
              <option value="all">All decks ({ALL_CARDS.length} cards)</option>
              {DECK_GROUPS.map((group) => {
                const list = DECKS.filter((d) => d.group === group);
                if (!list.length) return null;
                return (
                  <optgroup key={group} label={group}>
                    {list.map((d) => {
                      const s = deckStats(d.id, state.cards);
                      return <option key={d.id} value={d.id}>{d.name} ({s.total})</option>;
                    })}
                  </optgroup>
                );
              })}
            </select>
          </label>
          <div className="field">
            <span className="field-label">Session type</span>
            <div className="segmented" role="group" aria-label="Session type">
              <button type="button" className={mode === 'smart' ? 'seg-active' : ''} aria-pressed={mode === 'smart'} onClick={() => changeMode('smart')}>Smart review</button>
              <button type="button" className={mode === 'due' ? 'seg-active' : ''} aria-pressed={mode === 'due'} onClick={() => changeMode('due')}>Due only {ds.due > 0 ? `(${ds.due})` : ''}</button>
            </div>
          </div>
          <button type="button" className="btn btn-secondary flash-restart" onClick={() => begin(deckId, mode)}>
            <RotateCcw size={16} aria-hidden="true" /> New session
          </button>
        </div>
        <p className="small muted flash-mode-note"><Sparkles size={14} aria-hidden="true" /> {modeNote}</p>
        {deck && (
          <div className="flash-deck-info">
            <div>
              <strong>{deck.name}</strong>
              <p>{deck.description}</p>
            </div>
            <div className="flash-deck-stats">
              <span><strong>{ds.known}</strong> known</span>
              <span><strong>{ds.learning}</strong> learning</span>
              <span><strong>{ds.newCards}</strong> new</span>
              {ds.due > 0 && <span className="due-badge">{ds.due} due</span>}
            </div>
          </div>
        )}
        {!deck && (
          <div className="flash-deck-info">
            <div>
              <strong>All decks</strong>
              <p>{ds.known} of {ds.total} cards known · {ds.learning} learning · {ds.newCards} new · {ds.due} due for review.</p>
            </div>
          </div>
        )}
      </div>

      <div className="flash-stage" ref={cardAreaRef}>
        {!current ? (
          <div className="panel flash-empty">
            <EmptyState
              title={mode === 'due' ? 'Nothing is due right now.' : 'No cards in this session.'}
              body={mode === 'due'
                ? `You have reviewed every due card${deck ? ` in ${deck.name}` : ''}. Come back when the next review time arrives, or study ahead with new cards.`
                : 'Choose another deck or start a new session.'}
              action={
                <div className="empty-actions">
                  <button type="button" className="btn btn-primary" onClick={() => changeMode('smart')}>Study new cards <ArrowRight size={16} aria-hidden="true" /></button>
                  <Link to="/study" className="btn btn-secondary">Back to Study hub</Link>
                </div>
              }
            />
          </div>
        ) : session.finished ? (
          <div className="panel flash-done">
            <ProgressRing value={100} size={132} stroke={10}>
              <span className="ring-number">{session.counts.good}</span>
              <span className="ring-label">got it</span>
            </ProgressRing>
            <p className="eyebrow">Session complete</p>
            <h2 className="section-title">You reviewed {session.reviewed} {session.reviewed === 1 ? 'card' : 'cards'}.</h2>
            <p className="section-lede">Every review is saved on this device. Cards you marked “Again” come back in 10 minutes; cards you marked “Got it” move further out.</p>
            <div className="result-chips">
              <span className="result-chip chip-again"><strong>{session.counts.again}</strong> Again</span>
              <span className="result-chip chip-hard"><strong>{session.counts.hard}</strong> Hard</span>
              <span className="result-chip chip-good"><strong>{session.counts.good}</strong> Got it</span>
            </div>
            <div className="empty-actions">
              <button type="button" className="btn btn-primary" onClick={() => begin(deckId, 'smart')}>New session <ArrowRight size={16} aria-hidden="true" /></button>
              {ds.due > 0 && <button type="button" className="btn btn-secondary" onClick={() => { setMode('due'); begin(deckId, 'due'); }}>Review {ds.due} due</button>}
              <Link to="/study" className="btn btn-ghost">Study hub</Link>
            </div>
            <p className="small muted">Deck mastery: {ds.known} of {ds.total} known in {deck ? deck.name : 'all decks'}.</p>
          </div>
        ) : (
          <>
            <div className="flash-progress">
              <div className="flash-progress-text">
                <span>Card <strong>{session.index + 1}</strong> of {queueTotal}</span>
                <span>{session.reviewed} reviewed this session</span>
              </div>
              <ProgressBar value={progressPct} label="Session progress" />
              <div className="flash-counts">
                <span>Again <strong>{session.counts.again}</strong></span>
                <span>Hard <strong>{session.counts.hard}</strong></span>
                <span>Got it <strong>{session.counts.good}</strong></span>
                {ds.due > 0 && mode === 'smart' && <span className="due-badge">{ds.due} due in deck</span>}
              </div>
            </div>

            <button
              type="button"
              className={`flashcard ${flipped ? 'flashcard-flipped' : ''}`}
              onClick={() => setFlipped((f) => !f)}
              aria-label={flipped ? 'Answer showing. Tap to show the question again.' : 'Question showing. Tap to reveal the answer.'}
            >
              <span className="flashcard-top">
                <span className="flashcard-deck"><Layers size={14} aria-hidden="true" /> {currentDeck?.name}</span>
                {status === 'new' ? <span className="flashcard-tag tag-new">New card</span> : dueNow ? <span className="flashcard-tag tag-due">Due for review</span> : <span className="flashcard-tag tag-practice">Practice</span>}
              </span>
              <span className="flashcard-body" aria-live="polite">
                <span className="flashcard-side">{flipped ? 'Answer' : 'Question'}</span>
                <span className="flashcard-text">{flipped ? current.back : current.front}</span>
              </span>
              <span className="flashcard-hint">{flipped ? 'Rate yourself below, or press 1, 2 or 3.' : 'Tap the card, or press Space, to flip.'}</span>
            </button>

            {!flipped ? (
              <div className="flash-actions">
                <button type="button" className="btn btn-primary btn-wide" onClick={() => setFlipped(true)}>Show answer</button>
              </div>
            ) : (
              <div className="flash-actions">
                <button type="button" className="rate-btn rate-again" onClick={() => rate('again')}>
                  <span className="rate-key">1</span>
                  <span><strong>Again</strong><small>Review in 10 min</small></span>
                </button>
                <button type="button" className="rate-btn rate-hard" onClick={() => rate('hard')}>
                  <span className="rate-key">2</span>
                  <span><strong>Hard</strong><small>Review in 12 hours</small></span>
                </button>
                <button type="button" className="rate-btn rate-good" onClick={() => rate('good')}>
                  <span className="rate-key">3</span>
                  <span><strong>Got it</strong><small>Review in 1, 3, 7, 14, then 30 days</small></span>
                </button>
              </div>
            )}
            <p className="flash-source">{currentDeck?.source}</p>
          </>
        )}
      </div>
    </div>
  );
}
