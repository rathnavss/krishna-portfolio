import type { CategoryId, EventFormat, PulseEvent } from '../../types';
import { healthScienceEvents } from './health-science';
import { healthProfessionsEvents } from './health-professions';
import { emergencyEvents } from './emergency';
import { leadershipEvents } from './leadership';
import { teamworkEvents } from './teamwork';
import { DEEP_EVENT_DETAILS } from './deepen';

const BASE_EVENTS: PulseEvent[] = [
  ...healthScienceEvents,
  ...healthProfessionsEvents,
  ...emergencyEvents,
  ...leadershipEvents,
  ...teamworkEvents,
];

// Round-two depth for four Health Professions events is merged here so the
// catalog files stay small and the base order and count never change.
export const EVENTS: PulseEvent[] = BASE_EVENTS.map((event) => (
  DEEP_EVENT_DETAILS[event.id] ? { ...event, ...DEEP_EVENT_DETAILS[event.id] } : event
));

export const EVENT_FORMATS: EventFormat[] = [
  'Test only',
  'Test + skill',
  'Skill only',
  'Test + presentation',
  'Portfolio + presentation',
  'Presentation',
  'Interview',
];

export const CATEGORY_ORDER: CategoryId[] = [
  'health-science',
  'health-professions',
  'emergency-preparedness',
  'leadership',
  'teamwork',
  'minnesota-pilot',
];

const eventMap = new Map(EVENTS.map((e) => [e.id, e]));

export function getEvent(id: string | undefined): PulseEvent | undefined {
  return id ? eventMap.get(id) : undefined;
}

export function eventsByCategory(category: CategoryId): PulseEvent[] {
  return EVENTS.filter((e) => e.category === category);
}

export function eventsForDeck(deckId: string): PulseEvent[] {
  return EVENTS.filter((e) => e.deckIds.includes(deckId));
}

export function eventSearchText(e: PulseEvent): string {
  return [e.name, e.abbr, e.team, e.format, e.summary, e.topic ?? '', e.mnNote ?? '', e.tags.join(' '), e.skills.join(' ')].join(' ').toLowerCase();
}
