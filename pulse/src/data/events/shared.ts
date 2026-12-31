import type { PulseEvent } from '../../types';

export const GUIDELINES = 'https://hosa.org/guidelines/';
export const MN_RESOURCES = 'https://minnesotahosa.org/competitive-event-resources';

export const TEST_MATERIALS = [
  'Photo ID for both rounds',
  'Two non-mechanical #2 pencils with erasers',
  'Neon foam earplugs (optional, Round One only; earbuds are not allowed)',
  'Proper business attire, official HOSA uniform or occupational attire',
];

export const TEST_MISTAKES = [
  'There are no spoken time warnings in the Testing Center. Check your own pace.',
  'Leaving answers blank: there is no penalty for a guessed answer.',
  'Not reading the full question and all four choices before choosing.',
];

export const SKILL_MATERIALS = [
  'Photo ID for both rounds',
  'Two non-mechanical #2 pencils',
  'Proper occupational attire for Round Two',
  'Closed-toe shoes and the PPE listed in the event guideline',
];

export function testMinutes(questions = 50, minutes = 60): string {
  return `${questions} multiple-choice questions in ${minutes} minutes`;
}

export function eventList(events: PulseEvent[]): PulseEvent[] {
  return events;
}
