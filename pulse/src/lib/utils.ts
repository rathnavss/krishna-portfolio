import type { ActivityDay, CardProgress, Flashcard, GuideProgress } from '../types';
import { ALL_CARDS, deckCards } from '../data/decks';

export function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function dateKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function shiftDateKey(key: string, days: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + days);
  return dateKey(d);
}

export function addDays(now: Date, days: number): Date {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  return d;
}

export function longDate(d: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(d);
  } catch {
    return d.toDateString();
  }
}

export function shortDate(iso: string | number): string {
  const d = typeof iso === 'number' ? new Date(iso) : new Date(iso);
  try {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(d);
  } catch {
    return d.toDateString();
  }
}

export function dateTimeLabel(iso: string): string {
  const d = new Date(iso);
  try {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
  } catch {
    return d.toLocaleString();
  }
}

export function greeting(d: Date = new Date()): string {
  const h = d.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function emptyDay(): ActivityDay {
  return { cards: 0, exams: 0, questions: 0, practice: 0, spelling: 0 };
}

export function dayIsActive(day: ActivityDay | undefined): boolean {
  return !!day && day.cards + day.exams + day.practice + day.spelling > 0;
}

export function dayScore(day: ActivityDay | undefined): number {
  if (!day) return 0;
  return day.cards + day.exams * 4 + day.practice * 4 + day.spelling * 2;
}

export interface StreakInfo {
  current: number;
  longest: number;
  activeToday: boolean;
  totalActiveDays: number;
}

export function streakInfo(activity: Record<string, ActivityDay>, now: Date = new Date()): StreakInfo {
  const today = dateKey(now);
  const active = new Set(Object.keys(activity).filter((k) => dayIsActive(activity[k])));
  const activeToday = active.has(today);
  let current = 0;
  let cursor = activeToday ? today : shiftDateKey(today, -1);
  while (active.has(cursor)) {
    current += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  const sorted = [...active].sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const key of sorted) {
    run = prev && shiftDateKey(prev, 1) === key ? run + 1 : 1;
    if (run > longest) longest = run;
    prev = key;
  }
  return { current, longest: Math.max(longest, current), activeToday, totalActiveDays: active.size };
}

export function lastDays(activity: Record<string, ActivityDay>, count: number, now: Date = new Date()): { key: string; day: ActivityDay; label: string }[] {
  const out = [];
  for (let i = count - 1; i >= 0; i--) {
    const key = shiftDateKey(dateKey(now), -i);
    const d = parseDateKey(key);
    out.push({ key, day: activity[key] ?? emptyDay(), label: new Intl.DateTimeFormat('en-US', { weekday: 'narrow' }).format(d) });
  }
  return out;
}

export function countdownDays(dateStr: string, now: Date = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const target = parseDateKey(dateStr);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
  return Math.round((target.getTime() - start.getTime()) / 86400000);
}

export function formatCountdown(dateStr: string, now: Date = new Date()): string {
  const days = countdownDays(dateStr, now);
  if (days === null) return '';
  const nice = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(parseDateKey(dateStr));
  if (days === 0) return `Conference day is today (${nice}).`;
  if (days === 1) return `1 day until ${nice}.`;
  if (days > 1) return `${days} days until ${nice}.`;
  return `${nice} has passed. Update your date in Settings.`;
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}:${pad(m % 60)}:${pad(sec)}`;
  }
  return `${m}:${pad(sec)}`;
}

export function formatMinutes(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  return `${m} min`;
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export type CardStatus = 'new' | 'learning' | 'known';

export function cardStatus(p: CardProgress | undefined): CardStatus {
  if (!p || !p.seen) return 'new';
  return p.box >= 2 ? 'known' : 'learning';
}

export function isCardDue(p: CardProgress | undefined, now: number = Date.now()): boolean {
  return !!p && p.seen > 0 && p.due <= now;
}

export function deckStats(deckId: string, cards: Record<string, CardProgress>, now: number = Date.now()) {
  const list = deckCards(deckId);
  let known = 0;
  let learning = 0;
  let due = 0;
  for (const c of list) {
    const st = cardStatus(cards[c.id]);
    if (st === 'known') known += 1;
    else if (st === 'learning') learning += 1;
    if (isCardDue(cards[c.id], now)) due += 1;
  }
  return { total: list.length, known, learning, newCards: list.length - known - learning, due };
}

export function overallCardStats(cards: Record<string, CardProgress>, now: number = Date.now()) {
  let known = 0;
  let learning = 0;
  let due = 0;
  for (const c of ALL_CARDS) {
    const st = cardStatus(cards[c.id]);
    if (st === 'known') known += 1;
    else if (st === 'learning') learning += 1;
    if (isCardDue(cards[c.id], now)) due += 1;
  }
  return { total: ALL_CARDS.length, known, learning, new: ALL_CARDS.length - known - learning, due };
}

export function buildQueue(opts: { deckId?: string; dueOnly?: boolean; limit?: number; startCardId?: string; cards: Record<string, CardProgress>; now?: number }): Flashcard[] {
  const now = opts.now ?? Date.now();
  const source = opts.deckId ? deckCards(opts.deckId) : ALL_CARDS;
  if (opts.startCardId) {
    const found = source.find((c) => c.id === opts.startCardId);
    if (found) return [found, ...source.filter((c) => c.id !== found.id)];
  }
  const due = source.filter((c) => isCardDue(opts.cards[c.id], now)).sort((a, b) => (opts.cards[a.id]?.due ?? 0) - (opts.cards[b.id]?.due ?? 0));
  const fresh = source.filter((c) => cardStatus(opts.cards[c.id]) === 'new');
  const rest = source.filter((c) => {
    const st = cardStatus(opts.cards[c.id]);
    return st !== 'new' && !isCardDue(opts.cards[c.id], now);
  });
  let queue: Flashcard[];
  if (opts.dueOnly) queue = [...due];
  else queue = [...due, ...fresh, ...rest];
  if (opts.limit && opts.limit > 0) queue = queue.slice(0, opts.limit);
  return queue;
}

export function guideStats(g: GuideProgress | undefined): string {
  if (!g || !g.sessions) return 'Not practiced yet';
  return `${g.sessions} practice ${g.sessions === 1 ? 'session' : 'sessions'}`;
}

export function percent(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export function plural(n: number, one: string, many?: string): string {
  return `${n} ${n === 1 ? one : many ?? `${one}s`}`;
}
