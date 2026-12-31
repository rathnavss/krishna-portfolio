import type { AppState, PulseEvent } from '../types';
import { EVENTS } from '../data/events';
import { ALL_CARDS } from '../data/decks';
import { guidesForEvent } from '../data/skills-index';

export interface PlanItem { id: string; eventId: string; title: string; detail: string; to: string; kind: 'cards' | 'questions' | 'practice' }
export interface PlanDay { key: string; items: PlanItem[] }

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function eventWeakness(event: PulseEvent, state: AppState): number {
  const latest = state.attempts.filter((a) => a.eventId === event.id).sort((a, b) => b.date.localeCompare(a.date))[0];
  const cards = ALL_CARDS.filter((c) => event.deckIds.includes(c.deckId));
  const mastered = cards.length ? cards.filter((c) => (state.cards[c.id]?.box ?? 0) >= 3).length / cards.length : 0.25;
  const examWeakness = latest ? 1 - latest.score / 100 : 0.55;
  return examWeakness * 0.62 + (1 - mastered) * 0.38;
}

export function makeStudyPlan(state: AppState, from = new Date()): PlanDay[] {
  const end = state.settings.conferenceDate ? new Date(`${state.settings.conferenceDate}T23:59:59`) : null;
  if (!end || Number.isNaN(end.getTime()) || end < from) return [];
  const daysPerWeek = Math.min(7, Math.max(2, state.settings.studyDaysPerWeek || 4));
  const ranked = [...EVENTS].sort((a, b) => eventWeakness(b, state) - eventWeakness(a, state));
  const days: PlanDay[] = [];
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let index = 0;
  while (cursor <= end && days.length < 370) {
    const active = index === 0 || Math.floor(((index % 7) + 1) * daysPerWeek / 7) > Math.floor((index % 7) * daysPerWeek / 7);
    if (active) {
      const event = ranked[Math.floor(days.length * 1.7) % ranked.length];
      const guide = guidesForEvent(event.id)[0];
      const budget = state.settings.studyMinutesPerDay || 20;
      const types: Array<PlanItem['kind']> = ['cards', 'questions'];
      if (guide && budget >= 20) types.push('practice');
      const kind = types[days.length % types.length];
      const items: PlanItem[] = [];
      const deckId = event.deckIds[0];
      if (kind === 'cards' || (budget >= 30 && days.length % 3 === 0)) items.push({ id: `${dayKey(cursor)}-${event.id}-cards`, eventId: event.id, title: `Review ${Math.min(12, Math.max(5, Math.round(budget / 2)))} cards · ${event.abbr}`, detail: event.name, to: `/study/flashcards?deck=${deckId}&mode=due`, kind: 'cards' });
      if (kind === 'questions' || (budget >= 30 && days.length % 3 === 1)) items.push({ id: `${dayKey(cursor)}-${event.id}-questions`, eventId: event.id, title: `Practice exam · ${event.abbr}`, detail: event.name, to: `/study/exam?event=${event.id}`, kind: 'questions' });
      if (kind === 'practice' || (budget >= 30 && guide && days.length % 3 === 2)) items.push({ id: `${dayKey(cursor)}-${event.id}-practice`, eventId: event.id, title: `Skill or roleplay · ${event.abbr}`, detail: event.name, to: guide ? `/study/skills/${guide.id}` : `/events/${event.id}`, kind: 'practice' });
      // Keep every scheduled block inside the student's time budget.
      if (!items.length) items.push({ id: `${dayKey(cursor)}-${event.id}-cards`, eventId: event.id, title: `Review 5 cards · ${event.abbr}`, detail: event.name, to: `/study/flashcards?deck=${deckId}`, kind: 'cards' });
      days.push({ key: dayKey(cursor), items });
    }
    cursor.setDate(cursor.getDate() + 1);
    index++;
  }
  return days;
}
