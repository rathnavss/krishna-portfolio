import { useEffect, useRef, useState } from 'react';
import { Check, Circle, Gavel, Minus, RotateCcw, Send } from 'lucide-react';
import type { SkillGuide } from '../types';
import {
  firstJudgePrompt,
  judgeAnswer,
  JUDGE_ROUNDS,
  makeVerdict,
  type JudgeRowStatus,
  type JudgeTurn,
  type JudgeVerdict,
} from '../lib/judge';
import { JudgeAvatar } from './JudgeAvatar';

type Phase = 'intro' | 'chat' | 'verdict';

const STATUS_ICON: Record<JudgeRowStatus, typeof Check> = {
  Strong: Check,
  Developing: Circle,
  'Not shown': Minus,
};

export function PracticeJudge({
  guide,
  onLogPractice,
  logged = false,
}: {
  guide: SkillGuide;
  onLogPractice?: () => void;
  logged?: boolean;
}) {
  const [phase, setPhase] = useState<Phase>('intro');
  const [turns, setTurns] = useState<JudgeTurn[]>([]);
  const [verdict, setVerdict] = useState<JudgeVerdict | null>(null);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const firstPrompt = firstJudgePrompt(guide);

  // A new guide gets a fresh conversation.
  useEffect(() => {
    setPhase('intro');
    setTurns([]);
    setVerdict(null);
    setInput('');
    setError('');
  }, [guide.id]);

  // Keep the newest reply and the answer box in view during the conversation.
  useEffect(() => {
    if (phase !== 'chat' || turns.length === 0) return;
    const id = window.setTimeout(() => {
      try {
        endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } catch {
        endRef.current?.scrollIntoView(false);
      }
    }, 60);
    return () => window.clearTimeout(id);
  }, [phase, turns.length]);

  const start = () => {
    setTurns([]);
    setVerdict(null);
    setInput('');
    setError('');
    setPhase('chat');
    window.setTimeout(() => inputRef.current?.focus(), 80);
  };

  const submit = () => {
    const text = input.replace(/\s+/g, ' ').trim();
    if (!text) {
      setError('Type your answer first, the way you would say it out loud.');
      inputRef.current?.focus();
      return;
    }
    if (text.length < 2) {
      setError('Give the judge a real answer, even a short sentence.');
      inputRef.current?.focus();
      return;
    }
    const prompt = turns.length ? turns[turns.length - 1].followUp : firstPrompt;
    const turn = judgeAnswer(guide, turns, prompt, text);
    const next = [...turns, turn];
    setTurns(next);
    setInput('');
    setError('');
    if (next.length >= JUDGE_ROUNDS) {
      setVerdict(makeVerdict(guide, next));
      setPhase('verdict');
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      submit();
    }
  };

  const exchangeLabel = Math.min(turns.length + 1, JUDGE_ROUNDS);

  return (
    <section className="panel practice-judge" aria-labelledby="practice-judge-title">
      <div className="judge-head">
        <JudgeAvatar size={56} />
        <div className="judge-head-text">
          <p className="eyebrow">Practice judge · offline</p>
          <h2 id="practice-judge-title" className="section-title">Practice judge: answer out loud, then type it.</h2>
          <p className="judge-disclaimer">
            <strong>This is a practice judge, not a real judge.</strong> It replies from rules on this device, gives no official score, and is not linked to HOSA. Your advisor and the official rating sheet are the source of truth.
          </p>
        </div>
      </div>

      {phase === 'intro' && (
        <div className="judge-intro">
          <p className="section-lede">
            The judge asks about <strong>{guide.title}</strong>, reacts to your answer, and asks one follow-up in your own words. After {JUDGE_ROUNDS} exchanges it shows a short verdict with suggested rubric rows.
          </p>
          <ul className="judge-how">
            <li><Gavel size={16} aria-hidden="true" /> Each reply says what was strong, what was missing and one follow-up.</li>
            <li><Gavel size={16} aria-hidden="true" /> It listens for numbers, units, patient safety, hand hygiene and a clear close.</li>
            <li><Gavel size={16} aria-hidden="true" /> It works with no network, and it does not save your typed answers.</li>
          </ul>
          <button type="button" className="btn btn-primary judge-start" onClick={start}>
            <Gavel size={17} aria-hidden="true" /> Start practice judge
          </button>
        </div>
      )}

      {phase !== 'intro' && (
        <div className="judge-body">
          <div className="judge-progress-row">
            <span className="judge-round-chip">
              {phase === 'verdict' ? `Done · ${turns.length} exchanges` : `Exchange ${exchangeLabel} of ${JUDGE_ROUNDS}`}
            </span>
            <span className="small muted">Practice only · no network · answers stay in this tab</span>
          </div>

          <div className="judge-thread" role="log" aria-label="Practice judge conversation">
            <div className="judge-line judge-line-judge">
              <JudgeAvatar size={44} />
              <div className="judge-bubble-wrap">
                <span className="judge-name">Practice judge</span>
                <div className="judge-bubble judge-bubble-judge">
                  <p>{firstPrompt}</p>
                </div>
              </div>
            </div>

            {turns.map((turn) => (
              <div key={turn.round} className="judge-exchange">
                <div className="judge-line judge-line-student">
                  <div className="judge-bubble judge-bubble-student">
                    <p>{turn.answer}</p>
                  </div>
                </div>
                <div className="judge-line judge-line-judge">
                  <JudgeAvatar size={44} />
                  <div className="judge-bubble-wrap">
                    <span className="judge-name">Practice judge · reply {turn.round}</span>
                    <div className="judge-bubble judge-bubble-judge">
                      <p>{turn.reply}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {phase === 'chat' && (
            <div className="judge-answer-box">
              <label htmlFor="judge-answer" className="field-label">
                Your answer to the judge
              </label>
              <textarea
                id="judge-answer"
                ref={inputRef}
                className="input judge-textarea"
                rows={3}
                value={input}
                maxLength={900}
                placeholder="Speak your answer out loud first, then type it here. Include numbers, safety steps and how you close."
                onChange={(event) => {
                  setInput(event.target.value);
                  if (error) setError('');
                }}
                onKeyDown={onKeyDown}
                aria-describedby="judge-answer-hint"
              />
              <div className="judge-answer-foot">
                <p id="judge-answer-hint" className={`small ${error ? 'judge-error' : 'muted'}`} role={error ? 'alert' : undefined}>
                  {error || 'Aim for two or three sentences. Ctrl or Cmd + Enter sends.'}
                </p>
                <button type="button" className="btn btn-primary" onClick={submit} disabled={!input.trim()}>
                  <Send size={16} aria-hidden="true" /> Send answer
                </button>
              </div>
            </div>
          )}

          {phase === 'verdict' && verdict && (
            <div className="judge-verdict" role="region" aria-labelledby="judge-verdict-title">
              <p className="eyebrow">Practice verdict</p>
              <h3 id="judge-verdict-title" className="section-title">{verdict.summary}</h3>
              <p className="judge-coach">{verdict.coachLine}</p>
              <ul className="judge-rows">
                {verdict.rows.map((row) => {
                  const Icon = STATUS_ICON[row.status];
                  return (
                    <li key={row.id} className={`judge-row judge-row-${row.status.toLowerCase().replace(/\s+/g, '-')}`}>
                      <span className="judge-row-status"><Icon size={15} aria-hidden="true" /> {row.status}</span>
                      <span className="judge-row-text">
                        <strong>{row.label}</strong>
                        <span>{row.note}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="judge-verdict-note">{verdict.disclaimer}</p>
              <div className="judge-verdict-actions">
                <button type="button" className="btn btn-primary" onClick={start}>
                  <RotateCcw size={16} aria-hidden="true" /> Practice again
                </button>
                {onLogPractice && (
                  <button type="button" className="btn btn-secondary" onClick={onLogPractice} disabled={logged}>
                    <Check size={16} aria-hidden="true" /> {logged ? 'Practice logged' : 'Log this practice'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
