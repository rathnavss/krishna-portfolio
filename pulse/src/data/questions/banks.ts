// Pulse practice-question banks.
// The 2026-27 banks group the old fine-grained topics into 12 study categories:
// three big event banks (60+ questions each) and nine supporting banks (25+ each).
// Legacy topic names stay mapped so old saved exam attempts still show labels.

export interface QuestionBank {
  id: string;
  name: string;
  short: string;
  blurb: string;
  group: 'Big event banks' | 'Supporting banks';
  legacyTopics: string[];
}

export const QUESTION_BANKS: QuestionBank[] = [
  {
    id: 'medical-assisting',
    name: 'Medical Assisting',
    short: 'Medical Assisting',
    blurb: 'Administrative and clinical assisting: records, insurance, infection control, specimens, vitals, exams and patient communication.',
    group: 'Big event banks',
    legacyTopics: ['medical-assisting'],
  },
  {
    id: 'biotechnology',
    name: 'Biotechnology',
    short: 'Biotechnology',
    blurb: 'DNA, PCR, proteins, bacterial transformation, immunology, micropipetting, gel electrophoresis, ELISA and lab safety.',
    group: 'Big event banks',
    legacyTopics: ['biotechnology'],
  },
  {
    id: 'medical-spelling',
    name: 'Medical Spelling',
    short: 'Medical Spelling',
    blurb: 'Definition-to-term spelling, word roots and commonly confused medical terms.',
    group: 'Big event banks',
    legacyTopics: ['medical-spelling'],
  },
  {
    id: 'medical-terminology',
    name: 'Medical Terminology',
    short: 'Medical Terminology',
    blurb: 'Word parts, combining forms, plurals and building or decoding medical terms.',
    group: 'Supporting banks',
    legacyTopics: ['medical-terminology'],
  },
  {
    id: 'anatomy-growth',
    name: 'Anatomy, Physiology & Human Growth',
    short: 'Anatomy & Growth',
    blurb: 'Body systems, normal function, development across the lifespan and pathophysiology basics.',
    group: 'Supporting banks',
    legacyTopics: ['anatomy-pathophysiology', 'human-growth'],
  },
  {
    id: 'medical-math',
    name: 'Medical Math',
    short: 'Medical Math',
    blurb: 'Dosage calculations, unit conversions, IV rates and measurement math.',
    group: 'Supporting banks',
    legacyTopics: ['medical-math'],
  },
  {
    id: 'behavioral-health',
    name: 'Behavioral Health',
    short: 'Behavioral Health',
    blurb: 'Mental health conditions, therapeutic communication, crisis response and healthy coping.',
    group: 'Supporting banks',
    legacyTopics: ['behavioral-health'],
  },
  {
    id: 'nutrition-pharmacology',
    name: 'Nutrition, Pharmacology & Pharmacy',
    short: 'Nutrition & Pharmacology',
    blurb: 'Nutrients, diet and food safety; drug classes, safety, calculations and pharmacy practice.',
    group: 'Supporting banks',
    legacyTopics: ['nutrition', 'pharmacology'],
  },
  {
    id: 'emergency-public-health',
    name: 'Emergency Care, Public Health & Genetics',
    short: 'Emergency & Public Health',
    blurb: 'First aid, CPR, EMS, epidemiology, global health and inheritance.',
    group: 'Supporting banks',
    legacyTopics: ['emergency-care', 'public-health', 'genetics-global'],
  },
  {
    id: 'law-ethics-leadership',
    name: 'Law, Ethics, Leadership & Teamwork',
    short: 'Law, Ethics & Leadership',
    blurb: 'Patient rights, legal duties, ethics, health policy, leadership and team communication.',
    group: 'Supporting banks',
    legacyTopics: ['law-ethics', 'leadership', 'teamwork'],
  },
  {
    id: 'informatics-dental-rehab',
    name: 'Informatics, Dental & Rehab',
    short: 'Informatics, Dental & Rehab',
    blurb: 'Health records and data, dental science and terminology, rehabilitation and sports medicine.',
    group: 'Supporting banks',
    legacyTopics: ['informatics-admin', 'dental', 'rehab-sports'],
  },
  {
    id: 'clinical-lab-nursing-specialty',
    name: 'Clinical Lab, Nursing & Specialty Care',
    short: 'Clinical Lab & Nursing',
    blurb: 'Specimens and lab science, nursing care, phlebotomy, specialty care and medical equipment.',
    group: 'Supporting banks',
    legacyTopics: ['clinical-lab', 'nursing-care', 'specialty-care'],
  },
];

export const BANK_MAP: Record<string, QuestionBank> = Object.fromEntries(QUESTION_BANKS.map((b) => [b.id, b]));

export const BANK_IDS = new Set(QUESTION_BANKS.map((b) => b.id));

export const LEGACY_TO_BANK: Record<string, string> = Object.fromEntries(
  QUESTION_BANKS.flatMap((b) => b.legacyTopics.map((t) => [t, b.id] as const)),
);

/** Maps a legacy topic name (or a bank id) to the current bank id. */
export function bankIdFor(topic: string): string {
  return LEGACY_TO_BANK[topic] ?? (BANK_IDS.has(topic) ? topic : topic);
}

export function bankNameFor(topic: string): string {
  const id = bankIdFor(topic);
  return BANK_MAP[id]?.name ?? topic;
}
