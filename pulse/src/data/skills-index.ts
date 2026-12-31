import type { PulseEvent, SkillGuide, SkillStep } from '../types';
import { EVENTS, getEvent } from './events';
import { MA_SKILL_GUIDES, BT_SKILL_GUIDES } from './skills';
import { EVENT_SKILL_GUIDES } from './skills-extra';
import { MORE_SKILL_GUIDES } from './skills-more';
import { DEEP2_SKILL_GUIDES } from './skills-deep2';

type Timing = {
  kind: SkillGuide['kind'];
  seconds: number;
  prepSeconds: number;
  timeLabel: string;
  prepLabel: string;
};

const NO_PREP = 'No official prep time. Use the scenario in the guideline.';
const PRACTICE = 'Practice plan block (not an official prep time)';

const TIMING: Record<string, Timing> = {
  'family-medicine-physician': { kind: 'Presentation', seconds: 600, prepSeconds: 0, timeLabel: '10:00 presentation', prepLabel: 'No official prep time at ILC.' },
  'clinical-laboratory-science': { kind: 'Skill', seconds: 900, prepSeconds: 0, timeLabel: '15:00 practice block', prepLabel: NO_PREP },
  'dental-science': { kind: 'Skill', seconds: 600, prepSeconds: 0, timeLabel: '10:00 practice block', prepLabel: NO_PREP },
  'nursing-assisting': { kind: 'Skill', seconds: 600, prepSeconds: 0, timeLabel: '10:00 practice block', prepLabel: NO_PREP },
  'occupational-therapy': { kind: 'Skill', seconds: 300, prepSeconds: 0, timeLabel: '5:00 per skill', prepLabel: NO_PREP },
  'personal-care': { kind: 'Skill', seconds: 600, prepSeconds: 0, timeLabel: '10:00 practice block', prepLabel: NO_PREP },
  'pharmacy-science': { kind: 'Skill', seconds: 900, prepSeconds: 0, timeLabel: '15:00 practice block', prepLabel: NO_PREP },
  phlebotomy: { kind: 'Skill', seconds: 600, prepSeconds: 0, timeLabel: '10:00 practice block', prepLabel: NO_PREP },
  'physical-therapy': { kind: 'Skill', seconds: 600, prepSeconds: 0, timeLabel: '10:00 practice block', prepLabel: NO_PREP },
  'physician-assistant-medical-case-challenge': { kind: 'Roleplay', seconds: 300, prepSeconds: 900, timeLabel: '5:00 presentation', prepLabel: 'Case review timer: 15:00 official' },
  'respiratory-therapy': { kind: 'Skill', seconds: 480, prepSeconds: 0, timeLabel: '8:00 practice block', prepLabel: NO_PREP },
  'sports-medicine': { kind: 'Skill', seconds: 600, prepSeconds: 0, timeLabel: '10:00 practice block', prepLabel: NO_PREP },
  'emergency-medical-technician': { kind: 'Skill', seconds: 720, prepSeconds: 0, timeLabel: '12:00 max', prepLabel: 'No official prep time. The scenario is read, then the clock starts.' },
  'life-support-skills': { kind: 'Skill', seconds: 480, prepSeconds: 0, timeLabel: '8:00 practice block', prepLabel: NO_PREP },
  'extemporaneous-writing-health-policy': { kind: 'Project', seconds: 3300, prepSeconds: 0, timeLabel: '60:00 writing + 5:00 upload', prepLabel: 'No official prep time. The secret topic is given when the clock starts.' },
  'health-career-photography': { kind: 'Presentation', seconds: 300, prepSeconds: 0, timeLabel: '5:00 presentation', prepLabel: 'No official prep time at ILC.' },
  'interviewing-skills': { kind: 'Interview', seconds: 300, prepSeconds: 180, timeLabel: '5:00 interview', prepLabel: 'Practice answer block (no official prep time)' },
  'researched-persuasive-writing-and-speaking': { kind: 'Presentation', seconds: 300, prepSeconds: 180, timeLabel: '5:00 speech', prepLabel: 'Practice outline block (no official prep time)' },
  'speaking-skills': { kind: 'Presentation', seconds: 300, prepSeconds: 180, timeLabel: '5:00 speech', prepLabel: 'Practice outline block (no official prep time)' },
  'community-awareness': { kind: 'Presentation', seconds: 300, prepSeconds: 180, timeLabel: '5:00 presentation', prepLabel: PRACTICE },
  'health-career-display': { kind: 'Project', seconds: 300, prepSeconds: 900, timeLabel: '5:00 presentation', prepLabel: 'Display assembly timer: 15:00 official' },
  'health-education': { kind: 'Presentation', seconds: 300, prepSeconds: 180, timeLabel: '5:00 presentation', prepLabel: PRACTICE },
  'medical-innovation': { kind: 'Project', seconds: 300, prepSeconds: 900, timeLabel: '5:00 presentation', prepLabel: 'Exhibit assembly timer: 15:00 official' },
  'public-service-announcement': { kind: 'Presentation', seconds: 300, prepSeconds: 180, timeLabel: '5:00 presentation', prepLabel: PRACTICE },
  'research-poster': { kind: 'Project', seconds: 300, prepSeconds: 300, timeLabel: '5:00 presentation', prepLabel: 'Poster setup timer: 5:00 official' },
  'native-health-advocacy': { kind: 'Roleplay', seconds: 300, prepSeconds: 1800, timeLabel: 'Case solution (confirm limit with advisor)', prepLabel: 'Case analysis timer: 30:00 official' },
};

const TEST_ONLY_EXCEPTIONS = new Set(['epidemiology', 'genetics']);

export function hasSkillPrep(event: PulseEvent): boolean {
  return event.format !== 'Test only' && !TEST_ONLY_EXCEPTIONS.has(event.id);
}

const steps = (...labels: string[]): SkillStep[] => labels.map((label, i) => ({ id: `s${i + 1}`, label }));

function fallbackGuide(event: PulseEvent): SkillGuide {
  const timing = TIMING[event.id] ?? { kind: 'Presentation' as const, seconds: 300, prepSeconds: 180, timeLabel: '5:00 practice', prepLabel: PRACTICE };
  const official = event.officialUrl;
  const isSkill = timing.kind === 'Skill';
  const isProject = timing.kind === 'Project';
  const labels = isSkill
    ? [
        `Open the ${event.name} guideline and list the skills you might be assigned.`,
        'Pick 2–3 likely skills and write every rating-sheet step in order on one page.',
        'Learn the required PPE, supplies and patient identification for each skill.',
        'Practice each skill out loud with the timer, including steps you must verbalize.',
        'Rehearse the bookends: hand hygiene, patient ID, privacy, PPE, cleanup, then hand hygiene again.',
        'Do one full timed run with a listener who checks each step and says what you missed.',
      ]
    : isProject
      ? [
          `Open the ${event.name} guideline and list every scored section of the rubric.`,
          'Check the required upload (file type, page or slide limit) and the May 15 ILC deadline.',
          'Match each part of your project to a rubric line so nothing is scored as missing.',
          'Build the display or materials and check them against the size and setup rules.',
          'Rehearse the presentation with the timer, including the one-minute warning and your closing.',
          'Do one full run with a listener and fix anything that runs long or sounds unclear.',
        ]
      : [
          `Open the ${event.name} guideline and list every scored section of the rubric.`,
          'Write the one message you want the judges to remember, then choose two or three points that support it.',
          'Prepare specific evidence or examples for each point and cut anything that does not support the message.',
          'Rehearse the full time limit with the timer and a live listener; mark where the warning falls.',
          'Plan your opening, transitions and closing so you stop on time and finish strong.',
          'Do one more full run and check your voice, eye contact and pace.',
        ];
  return {
    id: `event-${event.id}`,
    eventId: event.id,
    title: `${event.name}: Prep Plan`,
    kind: timing.kind,
    timeLabel: timing.timeLabel,
    seconds: timing.seconds,
    prepSeconds: timing.prepSeconds,
    prepLabel: timing.prepLabel,
    scenario: `Practice scenario for ${event.name}: ${event.summary} Use the sample scenario or secret-topic format in the current official guideline for the real wording.`,
    steps: steps(...labels),
    judgeQuestions: isSkill
      ? ['What are the first and last steps of your skill?', 'Which step do competitors lose the most points on?', 'What PPE and supplies must you bring?', 'How do you protect the patient\'s privacy and dignity?']
      : ['What is the one message you want judges to remember?', 'Which rubric section is your strongest, and which needs work?', 'How do you use the full time without going over?', 'What evidence supports your main point?'],
    proTip: 'The official guideline and rating sheet are the source of truth. Read them for this event, then practice with the timer in this guide.',
    source: `${event.name} 2026-27 guideline: ${official}`,
  };
}

const CUSTOM_GUIDES: SkillGuide[] = [...MA_SKILL_GUIDES, ...BT_SKILL_GUIDES, ...EVENT_SKILL_GUIDES, ...MORE_SKILL_GUIDES, ...DEEP2_SKILL_GUIDES];
const CUSTOM_EVENT_IDS = new Set(CUSTOM_GUIDES.map((g) => g.eventId));

const FALLBACK_GUIDES: SkillGuide[] = EVENTS.filter((e) => hasSkillPrep(e) && !CUSTOM_EVENT_IDS.has(e.id)).map(fallbackGuide);

export const ALL_SKILL_GUIDES: SkillGuide[] = [...CUSTOM_GUIDES, ...FALLBACK_GUIDES];
export const SKILL_GUIDE_MAP: Record<string, SkillGuide> = Object.fromEntries(ALL_SKILL_GUIDES.map((g) => [g.id, g]));

export function guidesForEvent(eventId: string): SkillGuide[] {
  return ALL_SKILL_GUIDES.filter((g) => g.eventId === eventId);
}

export function getSkillGuide(id: string | undefined): SkillGuide | undefined {
  return id ? SKILL_GUIDE_MAP[id] : undefined;
}

export function guideEvent(guide: SkillGuide): PulseEvent | undefined {
  return getEvent(guide.eventId);
}

export const PRACTICAL_EVENT_COUNT = new Set(ALL_SKILL_GUIDES.map((g) => g.eventId)).size;
