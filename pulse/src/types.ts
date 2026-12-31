export type CategoryId =
  | 'health-science'
  | 'health-professions'
  | 'emergency-preparedness'
  | 'leadership'
  | 'teamwork'
  | 'minnesota-pilot';

export type EventFormat =
  | 'Test only'
  | 'Test + skill'
  | 'Skill only'
  | 'Portfolio + presentation'
  | 'Presentation'
  | 'Interview'
  | 'Test + presentation';

export interface EventTiming {
  label: string;
  detail: string;
}

export interface PulseEvent {
  id: string;
  name: string;
  abbr: string;
  category: CategoryId;
  team: string;
  format: EventFormat;
  rounds: string[];
  summary: string;
  judgesScore: string[];
  timing: EventTiming[];
  materials: string[];
  skills: string[];
  officialUrl: string;
  mnNote?: string;
  idea?: boolean;
  topic?: string;
  commonMistakes: string[];
  deckIds: string[];
  examTopics: string[];
  tags: string[];
}

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  short: string;
  blurb: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'health-science',
    name: 'Health Science',
    short: 'Health Science',
    blurb: 'Test-only events over the knowledge behind health care.',
  },
  {
    id: 'health-professions',
    name: 'Health Professions',
    short: 'Health Professions',
    blurb: 'Career-specific events with a test and, for most, a hands-on skill round.',
  },
  {
    id: 'emergency-preparedness',
    name: 'Emergency Preparedness',
    short: 'Emergency Prep',
    blurb: 'Events for care in the first minutes and health at the community level.',
  },
  {
    id: 'leadership',
    name: 'Leadership',
    short: 'Leadership',
    blurb: 'Speaking, writing, interviewing and portfolio events for future leaders.',
  },
  {
    id: 'teamwork',
    name: 'Teamwork',
    short: 'Teamwork',
    blurb: 'Team events that combine knowledge with a presentation, debate or exhibit.',
  },
  {
    id: 'minnesota-pilot',
    name: 'Minnesota Pilot',
    short: 'MN Pilot',
    blurb: 'A new Minnesota HOSA event with a cash prize for 2026-27.',
  },
];

// ---------- Study content types ----------

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  deckId: string;
}

export interface Deck {
  id: string;
  name: string;
  topic: string;
  group: 'Health Science' | 'Health Professions' | 'Emergency Preparedness' | 'Leadership' | 'Teamwork' | 'Shared foundations';
  description: string;
  source: string;
}

export interface ExamQuestion {
  id: string;
  topic: string;
  stem: string;
  choices: string[];
  answer: number;
  explanation: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  source?: string;
}

export interface SpellingWord {
  term: string;
  definition: string;
  say: string;
  level: 'Easy' | 'Moderate' | 'Complex';
  alt?: string[];
  hint?: string;
}

export interface Tip {
  id: string;
  category: 'Competition day' | 'Study plan' | 'Tests' | 'Skills' | 'Speaking & roleplay' | 'Medical spelling' | 'Health & focus';
  title: string;
  body: string;
  eventTags?: string[];
}

export interface SkillStep {
  id: string;
  label: string;
  detail?: string;
}

export interface SkillGuide {
  id: string;
  eventId: string;
  title: string;
  kind: 'Skill' | 'Roleplay' | 'Presentation' | 'Interview' | 'Spelldown' | 'Project';
  timeLabel: string;
  seconds: number;
  prepSeconds: number;
  prepLabel: string;
  scenario: string;
  steps: SkillStep[];
  judgeQuestions: string[];
  proTip: string;
  source: string;
}

// ---------- Saved state ----------

export type ThemeId = 'rain' | 'fog' | 'heather';
export type ModePref = 'light' | 'dark' | 'system';

export interface Settings {
  theme: ThemeId;
  mode: ModePref;
  anim: boolean;
  cardGoal: number;
  conferenceDate: string;
  studyDaysPerWeek: number;
  studyMinutesPerDay: number;
  questionGoal: number;
}

export interface CardProgress {
  box: number;
  due: number;
  last: number;
  seen: number;
}

export interface ExamTopicScore {
  correct: number;
  total: number;
}

export interface ExamAttempt {
  id: string;
  eventId: string;
  date: string;
  score: number;
  correct: number;
  total: number;
  topics: Record<string, ExamTopicScore>;
  missedQuestionIds?: string[];
}

export type SkillRating = 'not-yet' | 'shaky' | 'solid';

export interface MissedReviewProgress {
  correct: number;
  attempts: number;
}

export interface ActivityDay {
  cards: number;
  exams: number;
  questions: number;
  practice: number;
  spelling: number;
}

export interface GuideProgress {
  sessions: number;
  last: number;
}

export interface SpellingProgress {
  missed: Record<string, number>;
  mastered: Record<string, number>;
  attempts: number;
  correct: number;
}

export interface AppState {
  version: 1;
  settings: Settings;
  pins: string[];
  cards: Record<string, CardProgress>;
  attempts: ExamAttempt[];
  activity: Record<string, ActivityDay>;
  checklists: Record<string, string[]>;
  guides: Record<string, GuideProgress>;
  spelling: SpellingProgress;
  planChecks: Record<string, string[]>;
  readiness: Record<string, SkillRating>;
  missedReview: Record<string, MissedReviewProgress>;
}
