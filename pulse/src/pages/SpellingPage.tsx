import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lightbulb,
  RotateCcw,
  SpellCheck,
  Volume2,
  X,
} from 'lucide-react';
import type { SpellingWord } from '../types';
import { SPELLING_LEVELS, SPELLING_WORDS, normalizeSpelling } from '../data/spelling';
import { usePulse } from '../lib/store';
import { PageHead, ProgressBar } from '../components/ui';
import { percent, shuffle } from '../lib/utils';

type Level = 'All' | SpellingWord['level'];
type Source = 'level' | 'missed';

const SET_SIZE = 10;

function poolFor(level: Level): SpellingWord[] {
  return level === 'All' ? SPELLING_WORDS : SPELLING_WORDS.filter((w) => w.level === level);
}

function makeSet(words: SpellingWord[]): SpellingWord[] {
  return shuffle(words).slice(0, Math.min(SET_SIZE, words.length));
}

export function SpellingPage() {
  const { state, recordSpelling } = usePulse();
  const [level, setLevel] = useState<Level>('All');
  const [source, setSource] = useState<Source>('level');
  const [set, setSet] = useState<SpellingWord[]>(() => makeSet(SPELLING_WORDS));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<'typing' | 'correct' | 'wrong'>('typing');
  const [showSay, setShowSay] = useState(false);
  const [sessionCounts, setSessionCounts] = useState({ correct: 0, wrong: 0 });
  const [speechNote, setSpeechNote] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const word = set[index];
  const answered = status !== 'typing';
  const accuracy = state.spelling.attempts ? percent(state.spelling.correct, state.spelling.attempts) : null;
  const missedList = useMemo(
    () => Object.entries(state.spelling.missed).sort((a, b) => b[1] - a[1]),
    [state.spelling.missed],
  );
  const masteredCount = Object.keys(state.spelling.mastered).length;
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  useEffect(() => {
    if (!answered && word) inputRef.current?.focus();
  }, [index, answered, word]);

  const startLevel = (next: Level) => {
    setLevel(next);
    setSource('level');
    setSet(makeSet(poolFor(next)));
    setIndex(0);
    setAnswer('');
    setStatus('typing');
    setShowSay(false);
    setSpeechNote('');
  };

  const startMissed = () => {
    const words = missedList
      .map(([term]) => SPELLING_WORDS.find((w) => w.term === term))
      .filter((w): w is SpellingWord => !!w);
    if (!words.length) return;
    setSource('missed');
    setSet(shuffle(words).slice(0, SET_SIZE));
    setIndex(0);
    setAnswer('');
    setStatus('typing');
    setShowSay(false);
    setSpeechNote('');
    setSessionCounts({ correct: 0, wrong: 0 });
  };

  const newSet = () => {
    if (source === 'missed') {
      const words = missedList
        .map(([term]) => SPELLING_WORDS.find((w) => w.term === term))
        .filter((w): w is SpellingWord => !!w);
      if (words.length) {
        setSet(shuffle(words).slice(0, SET_SIZE));
        setIndex(0);
        setAnswer('');
        setStatus('typing');
        setShowSay(false);
        return;
      }
    }
    startLevel(level);
  };

  const speak = () => {
    if (!word) return;
    if (!speechSupported) {
      setSpeechNote('This browser has no read-aloud voice. Use the pronunciation guide instead.');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(word.term);
      u.lang = 'en-US';
      u.rate = 0.78;
      window.speechSynthesis.speak(u);
      setSpeechNote('Playing the word aloud. If you hear nothing, check your volume or use the pronunciation guide.');
    } catch {
      setSpeechNote('Read-aloud did not start. Use the pronunciation guide instead.');
    }
  };

  const check = () => {
    if (!word || answered) return;
    const typed = answer.trim();
    if (!typed) return;
    const accepted = [word.term, ...(word.alt ?? [])].map(normalizeSpelling);
    const correct = accepted.includes(normalizeSpelling(typed));
    recordSpelling(word.term, correct);
    setStatus(correct ? 'correct' : 'wrong');
    setSessionCounts((c) => ({ correct: c.correct + (correct ? 1 : 0), wrong: c.wrong + (correct ? 0 : 1) }));
    setShowSay(true);
  };

  const next = () => {
    if (index + 1 >= set.length) {
      newSet();
      setSessionCounts({ correct: 0, wrong: 0 });
    } else {
      setIndex((i) => i + 1);
      setAnswer('');
      setStatus('typing');
      setShowSay(false);
      setSpeechNote('');
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answered) next();
    else check();
  };

  return (
    <div className="wrap page spelling-page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/study" className="text-link"><ArrowLeft size={14} aria-hidden="true" /> Study hub</Link>
      </nav>
      <PageHead
        eyebrow="Medical spelling · hear it, type it, check it"
        title="Spell it like it is Round Two."
        lede="Read the definition, hear the term if you want, and type the spelling. The drill marks it right away and keeps your missed terms close so you can run them again."
      />

      <div className="spell-layout">
        <section className="spell-main">
          <div className="panel spell-controls">
            <div className="chip-row" role="group" aria-label="Choose a word level">
              <button type="button" className={`chip ${level === 'All' && source === 'level' ? 'chip-active' : ''}`} onClick={() => startLevel('All')} aria-pressed={level === 'All' && source === 'level'}>
                All <span className="chip-count">{SPELLING_WORDS.length}</span>
              </button>
              {SPELLING_LEVELS.map((lv) => {
                const n = SPELLING_WORDS.filter((w) => w.level === lv).length;
                return (
                  <button key={lv} type="button" className={`chip ${level === lv && source === 'level' ? 'chip-active' : ''}`} onClick={() => startLevel(lv)} aria-pressed={level === lv && source === 'level'}>
                    {lv} <span className="chip-count">{n}</span>
                  </button>
                );
              })}
              {missedList.length > 0 && (
                <button type="button" className={`chip chip-missed ${source === 'missed' ? 'chip-active' : ''}`} onClick={startMissed} aria-pressed={source === 'missed'}>
                  Missed words <span className="chip-count">{missedList.length}</span>
                </button>
              )}
            </div>
            <div className="spell-set-row">
              <span>
                {source === 'missed' ? 'Missed-word set' : `${level === 'All' ? 'All levels' : level} set`} · Word <strong>{index + 1}</strong> of {set.length}
              </span>
              <span>This set: <strong className="tone-good">{sessionCounts.correct} right</strong> · <strong className="tone-bad">{sessionCounts.wrong} missed</strong></span>
            </div>
            <ProgressBar value={percent(index + (answered ? 1 : 0), set.length)} label="Set progress" />
          </div>

          {word && (
            <div className="panel spelling-card">
              <div className="spell-card-head">
                <span className="badge">{word.level}</span>
                <span className="spell-card-label">Definition</span>
              </div>
              <p className="spell-definition">{word.definition}</p>

              <div className="spell-listen">
                <button type="button" className="btn btn-secondary" onClick={speak}>
                  <Volume2 size={17} aria-hidden="true" /> Hear the word
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowSay((s) => !s)} aria-expanded={showSay}>
                  <Lightbulb size={17} aria-hidden="true" /> {showSay ? 'Hide pronunciation' : 'Show pronunciation'}
                </button>
                {showSay && <span className="spell-say">{word.say}</span>}
              </div>
              {speechNote && <p className="small muted spell-speech-note" role="status">{speechNote}</p>}

              <form className="spell-form" onSubmit={onSubmit}>
                <label className="field">
                  <span className="field-label">Type the correct spelling</span>
                  <input
                    ref={inputRef}
                    type="text"
                    className={`spell-input ${status === 'correct' ? 'spell-input-correct' : status === 'wrong' ? 'spell-input-wrong' : ''}`}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Type the term, then press Enter"
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    readOnly={answered}
                    aria-label="Your spelling"
                    aria-invalid={status === 'wrong'}
                    aria-describedby="spell-feedback"
                  />
                </label>
                {!answered ? (
                  <div className="spell-actions">
                    <button type="submit" className="btn btn-primary btn-large" disabled={!answer.trim()}>
                      Check spelling <Check size={18} aria-hidden="true" />
                    </button>
                    <span className="small muted">Press Enter to check. Capital letters do not matter.</span>
                  </div>
                ) : (
                  <div className={`spell-feedback ${status === 'correct' ? 'feedback-correct' : 'feedback-wrong'}`} id="spell-feedback" role="status" aria-live="polite">
                    <div className="feedback-head">
                      <span className="feedback-icon" aria-hidden="true">{status === 'correct' ? <Check size={18} /> : <X size={18} />}</span>
                      <strong>{status === 'correct' ? 'Correct.' : 'Not quite.'}</strong>
                      <span className="feedback-term">{word.term}</span>
                      <span className="feedback-say">{word.say}</span>
                    </div>
                    <p>
                      {status === 'correct'
                        ? `You spelled ${word.term} correctly. It is marked as mastered and removed from your missed words.`
                        : `The correct spelling is ${word.term}. You typed “${answer.trim()}”. Read it by syllables (${word.say.slice(0, 1).toUpperCase() + word.say.slice(1)}), say it once, then move on.`}
                    </p>
                    {status === 'wrong' && (
                      <div className="feedback-compare" aria-hidden="true">
                        {word.term.split('').map((ch, i) => {
                          const typedChar = answer.trim()[i]?.toLowerCase() ?? '';
                          const match = typedChar === ch.toLowerCase();
                          return <span key={`${ch}-${i}`} className={match ? 'char-match' : 'char-miss'}>{ch}</span>;
                        })}
                      </div>
                    )}
                    <button type="button" className="btn btn-primary" onClick={next}>
                      {index + 1 >= set.length ? 'Next set' : 'Next word'} <ArrowRight size={17} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}

          <p className="advisor-note">
            Terms and definitions follow Taber’s Cyclopedic Medical Dictionary, the reference named in the 2026–27 HOSA Medical Spelling guideline. This is a practice list, not the official word list. Official Round One tests and Round Two spelldown words are selected by HOSA and can include any term from the dictionary. The Round Two clock is 2:00 per word including pronunciation, definition, use in a sentence and spelling.
          </p>
        </section>

        <aside className="spell-aside">
          <section className="panel spell-stats">
            <p className="eyebrow">Your spelling record</p>
            <div className="spell-stat-grid">
              <div><strong>{accuracy === null ? '—' : `${accuracy}%`}</strong><span>accuracy</span></div>
              <div><strong>{state.spelling.attempts}</strong><span>words tried</span></div>
              <div><strong>{masteredCount}</strong><span>mastered</span></div>
              <div><strong>{missedList.length}</strong><span>to review</span></div>
            </div>
          </section>

          <section className="panel spell-trouble">
            <p className="eyebrow">Words to review</p>
            <h2 className="aside-title">{missedList.length ? 'Your trouble words.' : 'No trouble words yet.'}</h2>
            {missedList.length ? (
              <>
                <p className="small muted">Each missed word stays here until you spell it correctly in a drill.</p>
                <ul className="trouble-list">
                  {missedList.slice(0, 12).map(([term, count]) => (
                    <li key={term}>
                      <span>{term}</span>
                      <span className="trouble-count">missed {count}×</span>
                    </li>
                  ))}
                </ul>
                {missedList.length > 12 && <p className="small muted">+ {missedList.length - 12} more in your missed-word set.</p>}
                <button type="button" className="btn btn-secondary btn-block" onClick={startMissed}><RotateCcw size={16} aria-hidden="true" /> Practice missed words</button>
              </>
            ) : (
              <p className="section-lede">Missed words are collected here automatically. Try the Complex set to find the ones that trip you up.</p>
            )}
          </section>

          <section className="panel aside-panel aside-tip">
            <p className="eyebrow">Spelling moves that work</p>
            <ul className="dot-list">
              <li>Say the word in syllables as you type it.</li>
              <li>Watch for the vowel teams: <em>-rrhea</em>, <em>-phagia</em>, <em>-ectomy</em>, <em>-rrhexis</em>.</li>
              <li>Slow down on double letters and silent endings.</li>
              <li>Use the spelling drill beside the Medical Spelling flashcards for definitions and word parts.</li>
            </ul>
            <Link to="/study/flashcards?deck=medical-spelling" className="text-link small-link"><SpellCheck size={14} aria-hidden="true" /> Medical Spelling deck <ArrowRight size={14} aria-hidden="true" /></Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
