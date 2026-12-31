import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type {
  ActivityDay,
  AppState,
  CardProgress,
  ExamAttempt,
  ExamTopicScore,
  GuideProgress,
  ModePref,
  Settings,
  SkillRating,
  SpellingProgress,
  ThemeId,
} from '../types';
import { ALL_CARDS, CARD_MAP } from '../data/decks';
import { EVENTS, getEvent } from '../data/events';
import { dateKey, emptyDay } from './utils';

export const STORAGE_KEY = 'pulse.state.v1';

export const THEME_OPTIONS: { id: ThemeId; name: string; blurb: string; swatch: [string, string, string] }[] = [
  { id: 'rain', name: 'After Rain', blurb: 'Pale mist, sage teal and fresh mint. The Pulse default.', swatch: ['#e9efeb', '#557b71', '#cfe3d6'] },
  { id: 'fog', name: 'Morning Fog', blurb: 'Cool blue mist with a quiet slate-teal accent.', swatch: ['#e7eef2', '#4f7287', '#cfe1e9'] },
  { id: 'heather', name: 'Heather Dusk', blurb: 'Soft lilac mist with a muted plum accent.', swatch: ['#ece9f1', '#6d5f88', '#dfd8ea'] },
];

const THEME_BG: Record<ThemeId, { light: string; dark: string }> = {
  rain: { light: '#e9efeb', dark: '#0f1b18' },
  fog: { light: '#e7eef2', dark: '#0d1720' },
  heather: { light: '#ece9f1', dark: '#14111f' },
};

const DEFAULT_SETTINGS: Settings = { theme: 'rain', mode: 'light', anim: true, cardGoal: 5, conferenceDate: '', studyDaysPerWeek: 4, studyMinutesPerDay: 20, questionGoal: 5 };
const CARD_GOALS = [5, 10, 15, 20];
const GOOD_DAYS: Record<number, number> = { 2: 1, 3: 3, 4: 7, 5: 14, 6: 30 };
const DAY_MS = 86400000;
const MIN_MS = 60000;

export function defaultState(): AppState {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    pins: [],
    cards: {},
    attempts: [],
    activity: {},
    checklists: {},
    guides: {},
    spelling: { missed: {}, mastered: {}, attempts: 0, correct: 0 },
    planChecks: {},
    readiness: {},
    missedReview: {},
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function num(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback;
}

function strNumMap(v: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isRecord(v)) return out;
  for (const [k, val] of Object.entries(v)) if (typeof val === 'number' && Number.isFinite(val)) out[k] = val;
  return out;
}

/** Accepts saved or imported data and returns a complete, safe AppState. */
export function sanitizeState(raw: unknown): AppState {
  const base = defaultState();
  if (!isRecord(raw)) return base;
  const s = raw;
  const settingsRaw = isRecord(s.settings) ? s.settings : {};
  const theme: ThemeId = settingsRaw.theme === 'fog' || settingsRaw.theme === 'heather' || settingsRaw.theme === 'rain' ? settingsRaw.theme : 'rain';
  const mode: ModePref = settingsRaw.mode === 'dark' || settingsRaw.mode === 'system' || settingsRaw.mode === 'light' ? settingsRaw.mode : 'light';
  const goal = CARD_GOALS.includes(Number(settingsRaw.cardGoal)) ? Number(settingsRaw.cardGoal) : 10;
  const conf = typeof settingsRaw.conferenceDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(settingsRaw.conferenceDate) ? settingsRaw.conferenceDate : '';
  const days = [2, 3, 4, 5, 6, 7].includes(Number(settingsRaw.studyDaysPerWeek)) ? Number(settingsRaw.studyDaysPerWeek) : 4;
  const minutes = [10, 15, 20, 30, 45, 60].includes(Number(settingsRaw.studyMinutesPerDay)) ? Number(settingsRaw.studyMinutesPerDay) : 20;
  const questionGoal = [5, 10, 15].includes(Number(settingsRaw.questionGoal)) ? Number(settingsRaw.questionGoal) : 5;
  base.settings = { theme, mode, anim: settingsRaw.anim !== false, cardGoal: goal, conferenceDate: conf, studyDaysPerWeek: days, studyMinutesPerDay: minutes, questionGoal };

  if (Array.isArray(s.pins)) {
    base.pins = Array.from(new Set(s.pins.filter((x): x is string => typeof x === 'string' && !!getEvent(x)))).slice(0, 2);
  }
  if (isRecord(s.cards)) {
    for (const [id, val] of Object.entries(s.cards)) {
      if (!CARD_MAP[id] || !isRecord(val)) continue;
      base.cards[id] = {
        box: Math.min(6, Math.max(0, Math.floor(num(val.box)))),
        due: num(val.due),
        last: num(val.last),
        seen: Math.floor(num(val.seen)),
      };
    }
  }
  if (Array.isArray(s.attempts)) {
    base.attempts = s.attempts
      .filter(isRecord)
      .filter((a) => typeof a.eventId === 'string' && !!getEvent(a.eventId) && typeof a.date === 'string')
      .slice(-100)
      .map((a, i) => {
        const topics: Record<string, ExamTopicScore> = {};
        if (isRecord(a.topics)) {
          for (const [k, v] of Object.entries(a.topics)) {
            if (isRecord(v)) topics[k] = { correct: num(v.correct), total: num(v.total) };
          }
        }
        return {
          id: typeof a.id === 'string' ? a.id : `import-${i}-${Date.now()}`,
          eventId: a.eventId as string,
          date: a.date as string,
          score: Math.min(100, Math.max(0, num(a.score))),
          correct: num(a.correct),
          total: num(a.total),
          topics,
          missedQuestionIds: Array.isArray(a.missedQuestionIds) ? Array.from(new Set(a.missedQuestionIds.filter((id): id is string => typeof id === 'string' && /^q\d+$/.test(id)))) : [],
        };
      });
  }
  if (isRecord(s.activity)) {
    for (const [key, val] of Object.entries(s.activity)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !isRecord(val)) continue;
      base.activity[key] = { cards: num(val.cards), exams: num(val.exams), questions: num(val.questions), practice: num(val.practice), spelling: num(val.spelling) };
    }
  }
  if (isRecord(s.checklists)) {
    for (const [id, val] of Object.entries(s.checklists)) {
      if (Array.isArray(val)) base.checklists[id] = val.filter((x): x is string => typeof x === 'string');
    }
  }
  if (isRecord(s.guides)) {
    for (const [id, val] of Object.entries(s.guides)) {
      if (isRecord(val)) base.guides[id] = { sessions: Math.floor(num(val.sessions)), last: num(val.last) };
    }
  }
  if (isRecord(s.spelling)) {
    base.spelling = {
      missed: strNumMap(s.spelling.missed),
      mastered: strNumMap(s.spelling.mastered),
      attempts: Math.floor(num(s.spelling.attempts)),
      correct: Math.floor(num(s.spelling.correct)),
    };
  }
  if (isRecord(s.planChecks)) {
    for (const [day, values] of Object.entries(s.planChecks)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Array.isArray(values)) base.planChecks[day] = values.filter((x): x is string => typeof x === 'string').slice(0, 20);
    }
  }
  if (isRecord(s.readiness)) {
    for (const [key, value] of Object.entries(s.readiness)) {
      if (typeof value === 'string' && (value === 'not-yet' || value === 'shaky' || value === 'solid')) base.readiness[key] = value as SkillRating;
    }
  }
  if (isRecord(s.missedReview)) {
    for (const [id, value] of Object.entries(s.missedReview)) {
      if (/^q\d+$/.test(id) && isRecord(value)) base.missedReview[id] = { correct: Math.min(2, Math.floor(num(value.correct))), attempts: Math.floor(num(value.attempts)) };
    }
  }
  return base;
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

export function applyAppearance(settings: Settings): void {
  const root = document.documentElement;
  let prefersDark = false;
  let prefersReduced = false;
  try {
    prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    /* ignore */
  }
  const dark = settings.mode === 'dark' || (settings.mode === 'system' && prefersDark);
  root.setAttribute('data-theme', settings.theme);
  root.setAttribute('data-mode', dark ? 'dark' : 'light');
  root.setAttribute('data-mode-pref', settings.mode);
  root.setAttribute('data-anim', settings.anim && !prefersReduced ? 'on' : 'off');
  const color = dark ? THEME_BG[settings.theme].dark : THEME_BG[settings.theme].light;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', color);
  root.style.backgroundColor = color;
  root.style.colorScheme = dark ? 'dark' : 'light';
}

export interface ImportResult {
  ok: boolean;
  message: string;
}

interface PulseContextValue {
  state: AppState;
  rateCard: (cardId: string, rating: 'again' | 'hard' | 'good') => void;
  recordExam: (eventId: string, correct: number, total: number, topics: Record<string, ExamTopicScore>, missedQuestionIds?: string[]) => ExamAttempt;
  recordSpelling: (term: string, correct: boolean) => void;
  toggleChecklistStep: (guideId: string, stepId: string) => void;
  clearGuideChecklist: (guideId: string) => void;
  logPractice: (guideId: string) => void;
  togglePin: (eventId: string) => 'added' | 'removed' | 'full' | 'invalid';
  setPins: (ids: string[]) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  togglePlanItem: (day: string, itemId: string) => void;
  setSkillRating: (ratingId: string, rating: SkillRating) => void;
  answerMissedReview: (questionId: string, correct: boolean) => void;
  resetProgress: () => void;
  clearAll: () => void;
  exportJSON: () => string;
  importJSON: (text: string) => ImportResult;
}

const PulseContext = createContext<PulseContextValue | null>(null);

function bumpActivity(state: AppState, patch: Partial<ActivityDay>): Record<string, ActivityDay> {
  const key = dateKey();
  const prev = state.activity[key] ?? emptyDay();
  return {
    ...state.activity,
    [key]: {
      cards: prev.cards + (patch.cards ?? 0),
      exams: prev.exams + (patch.exams ?? 0),
      questions: prev.questions + (patch.questions ?? 0),
      practice: prev.practice + (patch.practice ?? 0),
      spelling: prev.spelling + (patch.spelling ?? 0),
    },
  };
}

export function PulseProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const stateRef = useRef(state);
  stateRef.current = state;

  // Save on every change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* private mode or full storage: the app still works for this session */
    }
  }, [state]);

  // Apply look and listen for system changes.
  useEffect(() => {
    applyAppearance(state.settings);
    let mqDark: MediaQueryList | null = null;
    let mqMotion: MediaQueryList | null = null;
    const onChange = () => applyAppearance(stateRef.current.settings);
    try {
      mqDark = window.matchMedia('(prefers-color-scheme: dark)');
      mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      mqDark.addEventListener?.('change', onChange);
      mqMotion.addEventListener?.('change', onChange);
    } catch {
      /* older browsers */
    }
    return () => {
      mqDark?.removeEventListener?.('change', onChange);
      mqMotion?.removeEventListener?.('change', onChange);
    };
  }, [state.settings]);

  const rateCard = useCallback((cardId: string, rating: 'again' | 'hard' | 'good') => {
    setState((prev) => {
      const now = Date.now();
      const old: CardProgress | undefined = prev.cards[cardId];
      let box: number;
      let due: number;
      if (rating === 'again') {
        box = 0;
        due = now + 10 * MIN_MS;
      } else if (rating === 'hard') {
        box = 1;
        due = now + 12 * 60 * MIN_MS;
      } else {
        box = old && old.box >= 2 ? Math.min(old.box + 1, 6) : 2;
        due = now + (GOOD_DAYS[box] ?? 1) * DAY_MS;
      }
      const nextCard: CardProgress = { box, due, last: now, seen: (old?.seen ?? 0) + 1 };
      return {
        ...prev,
        cards: { ...prev.cards, [cardId]: nextCard },
        activity: bumpActivity(prev, { cards: 1 }),
      };
    });
  }, []);

  const recordExam = useCallback((eventId: string, correct: number, total: number, topics: Record<string, ExamTopicScore>, missedQuestionIds: string[] = []): ExamAttempt => {
    const attempt: ExamAttempt = {
      id: `exam-${Date.now()}`,
      eventId,
      date: new Date().toISOString(),
      score: total ? Math.round((correct / total) * 100) : 0,
      correct,
      total,
      topics,
      missedQuestionIds: Array.from(new Set(missedQuestionIds)),
    };
    setState((prev) => {
      const missedReview = { ...prev.missedReview };
      for (const questionId of attempt.missedQuestionIds ?? []) {
        const progress = missedReview[questionId];
        if (progress?.correct >= 2) missedReview[questionId] = { ...progress, correct: 0 };
      }
      return {
        ...prev,
        attempts: [...prev.attempts, attempt].slice(-100),
        missedReview,
        activity: bumpActivity(prev, { exams: 1, questions: total }),
      };
    });
    return attempt;
  }, []);

  const setSkillRating = useCallback((ratingId: string, rating: SkillRating) => {
    setState((prev) => ({ ...prev, readiness: { ...prev.readiness, [ratingId]: rating } }));
  }, []);

  const answerMissedReview = useCallback((questionId: string, correct: boolean) => {
    setState((prev) => {
      const old = prev.missedReview[questionId] ?? { correct: 0, attempts: 0 };
      return { ...prev, missedReview: { ...prev.missedReview, [questionId]: { correct: old.correct + (correct ? 1 : 0), attempts: old.attempts + 1 } } };
    });
  }, []);

  const recordSpelling = useCallback((term: string, correct: boolean) => {
    setState((prev) => {
      const sp: SpellingProgress = {
        missed: { ...prev.spelling.missed },
        mastered: { ...prev.spelling.mastered },
        attempts: prev.spelling.attempts + 1,
        correct: prev.spelling.correct + (correct ? 1 : 0),
      };
      if (correct) {
        sp.mastered[term] = (sp.mastered[term] ?? 0) + 1;
        delete sp.missed[term];
      } else {
        sp.missed[term] = (sp.missed[term] ?? 0) + 1;
        delete sp.mastered[term];
      }
      return { ...prev, spelling: sp, activity: bumpActivity(prev, { spelling: 1 }) };
    });
  }, []);

  const toggleChecklistStep = useCallback((guideId: string, stepId: string) => {
    setState((prev) => {
      const current = prev.checklists[guideId] ?? [];
      const next = current.includes(stepId) ? current.filter((x) => x !== stepId) : [...current, stepId];
      return { ...prev, checklists: { ...prev.checklists, [guideId]: next } };
    });
  }, []);

  const clearGuideChecklist = useCallback((guideId: string) => {
    setState((prev) => ({ ...prev, checklists: { ...prev.checklists, [guideId]: [] } }));
  }, []);

  const logPractice = useCallback((guideId: string) => {
    setState((prev) => {
      const old: GuideProgress | undefined = prev.guides[guideId];
      return {
        ...prev,
        guides: { ...prev.guides, [guideId]: { sessions: (old?.sessions ?? 0) + 1, last: Date.now() } },
        activity: bumpActivity(prev, { practice: 1 }),
      };
    });
  }, []);

  const togglePin = useCallback((eventId: string): 'added' | 'removed' | 'full' | 'invalid' => {
    const event = getEvent(eventId);
    if (!event) return 'invalid';
    const current = stateRef.current.pins;
    if (current.includes(eventId)) {
      setState((prev) => ({ ...prev, pins: prev.pins.filter((p) => p !== eventId) }));
      return 'removed';
    }
    if (current.length >= 2) return 'full';
    setState((prev) => ({ ...prev, pins: [...prev.pins, eventId].slice(0, 2) }));
    return 'added';
  }, []);

  const setPins = useCallback((ids: string[]) => {
    const clean = Array.from(new Set(ids.filter((id) => !!getEvent(id)))).slice(0, 2);
    setState((prev) => ({ ...prev, pins: clean }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const togglePlanItem = useCallback((day: string, itemId: string) => {
    setState((prev) => {
      const done = prev.planChecks[day] ?? [];
      const next = done.includes(itemId) ? done.filter((x) => x !== itemId) : [...done, itemId];
      return { ...prev, planChecks: { ...prev.planChecks, [day]: next } };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...defaultState(),
      settings: prev.settings,
      pins: prev.pins,
    }));
  }, []);

  const clearAll = useCallback(() => {
    setState((prev) => {
      const next = defaultState();
      next.settings = { ...prev.settings };
      return next;
    });
  }, []);

  const exportJSON = useCallback(() => {
    return JSON.stringify({ app: 'Pulse', version: 1, exportedAt: new Date().toISOString(), state: stateRef.current }, null, 2);
  }, []);

  const importJSON = useCallback((text: string): ImportResult => {
    try {
      const parsed: unknown = JSON.parse(text);
      let payload: unknown = parsed;
      if (isRecord(parsed) && 'state' in parsed) payload = parsed.state;
      if (!isRecord(payload) || payload.version !== 1) {
        return { ok: false, message: 'That file is not a Pulse backup (version 1). Nothing was changed.' };
      }
      if (!isRecord(payload.settings) && !isRecord(payload.cards) && !isRecord(payload.activity)) {
        return { ok: false, message: 'That file does not contain Pulse study data. Nothing was changed.' };
      }
      const clean = sanitizeState(payload);
      setState(clean);
      return { ok: true, message: `Backup restored: ${Object.keys(clean.cards).length} card records, ${clean.attempts.length} exam attempts and ${clean.pins.length} pinned events.` };
    } catch {
      return { ok: false, message: 'Pulse could not read that file. Choose a Pulse backup JSON file and try again.' };
    }
  }, []);

  const value = useMemo<PulseContextValue>(
    () => ({ state, rateCard, recordExam, recordSpelling, toggleChecklistStep, clearGuideChecklist, logPractice, togglePin, setPins, updateSettings, togglePlanItem, setSkillRating, answerMissedReview, resetProgress, clearAll, exportJSON, importJSON }),
    [state, rateCard, recordExam, recordSpelling, toggleChecklistStep, clearGuideChecklist, logPractice, togglePin, setPins, updateSettings, togglePlanItem, setSkillRating, answerMissedReview, resetProgress, clearAll, exportJSON, importJSON],
  );

  return <PulseContext.Provider value={value}>{children}</PulseContext.Provider>;
}

export function usePulse(): PulseContextValue {
  const ctx = useContext(PulseContext);
  if (!ctx) throw new Error('usePulse must be used inside PulseProvider');
  return ctx;
}

export { ALL_CARDS, EVENTS };
