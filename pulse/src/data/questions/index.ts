import type { ExamQuestion, PulseEvent } from '../../types';
import { getEvent } from '../events';
import { bankIdFor, bankNameFor, BANK_MAP, QUESTION_BANKS } from './banks';
import { CORE_QUESTIONS_A, type QuestionTuple } from './core';
import { CORE_QUESTIONS_B } from './core2';
import { GENERAL_QUESTIONS_A, GENERAL_QUESTIONS_B } from './general';
import { MEDICAL_ASSISTING_MORE } from './banks/medical-assisting-more';
import { BIOTECHNOLOGY_MORE } from './banks/biotechnology-more';
import { MEDICAL_SPELLING_MORE } from './banks/medical-spelling-more';
import { FOUNDATIONS_MORE } from './banks/foundations-more';
import { APPLIED_MORE } from './banks/applied-more';
import { DEEP_CLINICAL_LAB } from './banks/deep-clinical-lab';
import { DEEP_NURSING_ASSISTING } from './banks/deep-nursing-assisting';
import { DEEP_DENTAL_SCIENCE } from './banks/deep-dental-science';
import { DEEP_PHARMACY_SCIENCE } from './banks/deep-pharmacy-science';

const RAW: QuestionTuple[] = [
  ...CORE_QUESTIONS_A,
  ...CORE_QUESTIONS_B,
  ...GENERAL_QUESTIONS_A,
  ...GENERAL_QUESTIONS_B,
  ...MEDICAL_ASSISTING_MORE,
  ...BIOTECHNOLOGY_MORE,
  ...MEDICAL_SPELLING_MORE,
  ...FOUNDATIONS_MORE,
  ...APPLIED_MORE,
  ...DEEP_CLINICAL_LAB,
  ...DEEP_NURSING_ASSISTING,
  ...DEEP_DENTAL_SCIENCE,
  ...DEEP_PHARMACY_SCIENCE,
];

export const QUESTIONS: ExamQuestion[] = RAW.map(([topic, stem, choices, answer, explanation, difficulty], i) => ({
  id: `q${i + 1}`,
  topic: bankIdFor(topic),
  stem,
  choices,
  answer,
  explanation,
  difficulty: difficulty ?? 'medium',
  source: 'Pulse practice question, written from the 2026-27 HOSA event guidelines and standard references. Not an official HOSA test item.',
}));

const FALLBACK_BANKS = [
  'medical-terminology',
  'anatomy-growth',
  'medical-math',
  'behavioral-health',
  'emergency-public-health',
  'law-ethics-leadership',
];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Bank ids that an event draws from directly. Legacy examTopics values are mapped to the current banks. */
export function eventExamBankIds(event: PulseEvent): string[] {
  return Array.from(new Set(event.examTopics.map(bankIdFor)));
}

export function examPool(event: PulseEvent): ExamQuestion[] {
  const directBanks = eventExamBankIds(event);
  const pool = QUESTIONS.filter((q) => directBanks.includes(q.topic));
  const ids = new Set(pool.map((q) => q.id));
  for (const topic of FALLBACK_BANKS) {
    for (const q of QUESTIONS.filter((x) => x.topic === topic && !ids.has(x.id))) {
      pool.push(q);
      ids.add(q.id);
    }
  }
  return pool;
}

export function examSizeFor(event: PulseEvent): number {
  return examPool(event).length >= 15 ? 15 : 10;
}

export function buildExam(eventId: string, requestedSize?: number): { event: PulseEvent | undefined; questions: ExamQuestion[]; minutes: number } {
  const event = getEvent(eventId);
  if (!event) return { event: undefined, questions: [], minutes: 0 };
  const pool = examPool(event);
  const directBanks = eventExamBankIds(event);
  const size = Math.min(requestedSize ?? examSizeFor(event), pool.length);
  const direct = pool.filter((q) => directBanks.includes(q.topic));
  const rest = pool.filter((q) => !directBanks.includes(q.topic));
  // Shuffle the four choices for every exam question so the correct answer is not tied to its bank position.
  const chosen = [...shuffle(direct), ...shuffle(rest)].slice(0, size).map((q) => {
    const order = shuffle(q.choices.map((_, i) => i));
    return {
      ...q,
      choices: order.map((i) => q.choices[i]),
      answer: order.indexOf(q.answer),
    };
  });
  return { event, questions: shuffle(chosen), minutes: Math.ceil((size * 72) / 60) };
}

const LEGACY_TOPIC_NAMES: Record<string, string> = {
  'medical-assisting': 'Medical Assisting',
  biotechnology: 'Biotechnology',
  'medical-spelling': 'Medical Spelling',
  'medical-terminology': 'Medical Terminology',
  'anatomy-pathophysiology': 'Anatomy & Pathophysiology',
  'behavioral-health': 'Behavioral Health',
  'medical-math': 'Medical Math',
  nutrition: 'Nutrition',
  pharmacology: 'Pharmacology',
  'emergency-care': 'CPR, First Aid & EMT',
  'public-health': 'Epidemiology & Public Health',
  'law-ethics': 'Law & Ethics',
  'informatics-admin': 'Informatics & Administration',
  dental: 'Dental',
  'human-growth': 'Human Growth & Development',
  'clinical-lab': 'Clinical Lab & Phlebotomy',
  'nursing-care': 'Nursing & Patient Care',
  'rehab-sports': 'Rehab, OT & Sports Medicine',
  'specialty-care': 'Specialty Care & Devices',
  'genetics-global': 'Genetics & Global Health',
  leadership: 'Leadership',
  teamwork: 'Teamwork & HOSA Bowl',
};

export function topicName(topic: string): string {
  if (BANK_MAP[topic]) return BANK_MAP[topic].name;
  if (LEGACY_TOPIC_NAMES[topic]) return LEGACY_TOPIC_NAMES[topic];
  return bankNameFor(topic);
}

export const EXAM_TOPIC_COUNTS: { topic: string; name: string; count: number; group: string; blurb: string }[] = QUESTION_BANKS.map((bank) => ({
  topic: bank.id,
  name: bank.name,
  count: QUESTIONS.filter((q) => q.topic === bank.id).length,
  group: bank.group,
  blurb: bank.blurb,
}));

export { QUESTION_BANKS };
