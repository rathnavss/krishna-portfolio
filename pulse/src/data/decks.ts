import type { Deck, Flashcard } from '../types';
import { SPELLING_WORDS } from './spelling';
import { MA_CARDS, BT_CARDS, MT_CARDS, type CardTuple } from './cards/core';
import { ANATOMY_CARDS, BEHAVIORAL_CARDS, MATH_CARDS, NUTRITION_CARDS, PHARM_CARDS } from './cards/foundations-a';
import { EMERGENCY_CARDS, PUBLIC_HEALTH_CARDS, LAW_CARDS, INFORMATICS_CARDS } from './cards/foundations-b';
import { DENTAL_CARDS, GROWTH_CARDS, CLINICAL_LAB_CARDS, NURSING_CARDS, REHAB_CARDS, SPECIALTY_CARDS } from './cards/specialties-a';
import { GENETICS_GLOBAL_CARDS, LEADERSHIP_CARDS, TEAMWORK_CARDS } from './cards/specialties-b';

export const DECK_GROUPS: Deck['group'][] = [
  'Health Science',
  'Health Professions',
  'Emergency Preparedness',
  'Leadership',
  'Teamwork',
  'Shared foundations',
];

const META: Omit<Deck, 'id'>[] = [
  {
    name: 'Medical Assisting',
    topic: 'Clinical and administrative medical assisting',
    group: 'Health Professions',
    description: 'The exam room, front office, phone, EHR, specimens, vitals and safety. Built around Krishna\'s event.',
    source: 'Blesi et al., Medical Assisting: Administrative and Clinical Competencies, and the 2026-27 HOSA Medical Assisting test plan.',
  },
  {
    name: 'Biotechnology',
    topic: 'Lab skills, DNA, proteins and immunology',
    group: 'Health Professions',
    description: 'Pipettes, PCR, gels, transformation, Bradford and ELISA, plus the ethics and regulation around them.',
    source: 'Brown, Biotechnology: A Laboratory Skills Course (Bio-Rad), and the 2026-27 HOSA Biotechnology guideline.',
  },
  {
    name: 'Medical Spelling',
    topic: 'Spelling, definitions and word structure',
    group: 'Health Science',
    description: 'Definitions and spelling patterns for terms that show up in the test and the spelldown. Use the Spelling drill to type them.',
    source: 'Terms and definitions based on Taber\'s Cyclopedic Medical Dictionary, the reference named in the 2026-27 HOSA Medical Spelling guideline.',
  },
  {
    name: 'Medical Terminology',
    topic: 'Roots, prefixes, suffixes and plurals',
    group: 'Shared foundations',
    description: 'The word parts that let you decode a term you have never seen before.',
    source: 'Standard medical word roots and the 2026-27 HOSA Medical Terminology guideline.',
  },
  {
    name: 'Anatomy, Physiology & Pathophysiology',
    topic: 'Body systems and disease mechanisms',
    group: 'Health Science',
    description: 'Normal function first, then what goes wrong in common diseases.',
    source: 'Standard anatomy and physiology; 2026-27 HOSA Pathophysiology guideline.',
  },
  {
    name: 'Behavioral Health',
    topic: 'Mental health, therapy and crisis support',
    group: 'Health Science',
    description: 'Disorders, treatment, therapeutic communication and support in a crisis.',
    source: '2026-27 HOSA Behavioral Health guideline and standard psychology references.',
  },
  {
    name: 'Medical Math',
    topic: 'Dosages, IV rates and conversions',
    group: 'Shared foundations',
    description: 'The calculations that show up in Medical Math, Pharmacology and daily clinical work.',
    source: '2026-27 HOSA Medical Math guideline and standard dosage-calculation methods.',
  },
  {
    name: 'Nutrition',
    topic: 'Nutrients, guidelines and food safety',
    group: 'Health Science',
    description: 'What the body needs, what happens when it is missing, and how to teach healthy choices.',
    source: '2026-27 HOSA Nutrition guideline and current Dietary Guidelines for Americans concepts.',
  },
  {
    name: 'Pharmacology',
    topic: 'Drug classes, safety and monitoring',
    group: 'Health Science',
    description: 'How drugs work, what can go wrong and what to check before giving them.',
    source: '2026-27 HOSA Pharmacology guideline and standard pharmacology references.',
  },
  {
    name: 'CPR, First Aid & EMT',
    topic: 'Emergency care and team response',
    group: 'Emergency Preparedness',
    description: 'The first minutes of care: CPR, AED, bleeding, choking, shock, stroke and overdose.',
    source: '2026-27 HOSA CPR/First Aid, EMT and Life Support Skills guidelines, aligned with current AHA and American Red Cross guidance.',
  },
  {
    name: 'Epidemiology & Public Health',
    topic: 'Disease in populations and prevention',
    group: 'Emergency Preparedness',
    description: 'Rates, study designs, outbreaks, screening and the social conditions behind health.',
    source: '2026-27 HOSA Epidemiology and Public Health guidelines; standard epidemiology texts.',
  },
  {
    name: 'Medical Law & Ethics',
    topic: 'Consent, privacy, negligence and principles',
    group: 'Shared foundations',
    description: 'The rules that protect patients and the ethical compass behind them.',
    source: '2026-27 HOSA Medical Law & Ethics guideline and standard health law references.',
  },
  {
    name: 'Health Informatics & Administration',
    topic: 'EHRs, data, finance and quality',
    group: 'Health Science',
    description: 'How health information moves and how organizations stay solvent, safe and fair.',
    source: '2026-27 HOSA Health Informatics and Healthcare Administration guidelines.',
  },
  {
    name: 'Dental Terminology & Science',
    topic: 'Tooth surfaces, charting and dental care',
    group: 'Health Professions',
    description: 'The vocabulary and clinical basics for Dental Terminology and Dental Science.',
    source: '2026-27 HOSA Dental Terminology and Dental Science guidelines.',
  },
  {
    name: 'Human Growth & Development',
    topic: 'Lifespan stages and theories',
    group: 'Health Science',
    description: 'Piaget, Erikson, Kohlberg, milestones and the changes across a lifetime.',
    source: '2026-27 HOSA Human Growth and Development guideline.',
  },
  {
    name: 'Clinical Lab & Phlebotomy',
    topic: 'Specimens, tubes, stains and blood bank',
    group: 'Health Professions',
    description: 'Order of draw, tube colors, microscopy, ABO and the lab behind the diagnosis.',
    source: '2026-27 HOSA Clinical Laboratory Science and Phlebotomy guidelines.',
  },
  {
    name: 'Nursing & Patient Care',
    topic: 'Bed positions, safety, isolation and ADLs',
    group: 'Health Professions',
    description: 'Safe, respectful patient care for Nursing Assisting and Personal Care.',
    source: '2026-27 HOSA Nursing Assisting and Personal Care guidelines.',
  },
  {
    name: 'Rehab, OT & Sports Medicine',
    topic: 'Mobility, taping and daily function',
    group: 'Health Professions',
    description: 'Gait, transfers, adaptive equipment, injuries and return to activity.',
    source: '2026-27 HOSA Physical Therapy, Occupational Therapy and Sports Medicine guidelines.',
  },
  {
    name: 'Specialty Care & Devices',
    topic: 'Respiratory, pharmacy and equipment',
    group: 'Health Professions',
    description: 'Oxygen, spirometry, dialysis, sterile compounding and medical device safety.',
    source: '2026-27 HOSA Respiratory Therapy, Pharmacy Science and Biomedical Equipment Technician guidelines.',
  },
  {
    name: 'Genetics, Global Health & Disparities',
    topic: 'Inheritance and health equity',
    group: 'Shared foundations',
    description: 'Pedigrees, mutations, genetic ethics, global goals and the drivers of health gaps.',
    source: '2026-27 HOSA Genetics and World Health & Disparities guidelines.',
  },
  {
    name: 'Leadership',
    topic: 'Interviews, resumes, speaking and writing',
    group: 'Leadership',
    description: 'How to tell your story, answer questions and move an audience in five minutes.',
    source: '2026-27 HOSA Leadership event guidelines and standard career-readiness practice.',
  },
  {
    name: 'Teamwork & HOSA Bowl',
    topic: 'Team events, topics and timing',
    group: 'Teamwork',
    description: 'Annual topics, debate format, HOSA Bowl rules and what makes a team presentation land.',
    source: '2026-27 HOSA Teamwork event guidelines and the Minnesota HOSA event resources page.',
  },
];

const DECK_IDS = [
  'medical-assisting',
  'biotechnology',
  'medical-spelling',
  'medical-terminology',
  'anatomy-pathophysiology',
  'behavioral-health',
  'medical-math',
  'nutrition',
  'pharmacology',
  'emergency-care',
  'public-health',
  'law-ethics',
  'informatics-admin',
  'dental',
  'human-growth',
  'clinical-lab',
  'nursing-care',
  'rehab-sports',
  'specialty-care',
  'genetics-global',
  'leadership',
  'teamwork',
];

const SOURCES: Record<string, CardTuple[]> = {
  'medical-assisting': MA_CARDS,
  biotechnology: BT_CARDS,
  'medical-terminology': MT_CARDS,
  'anatomy-pathophysiology': ANATOMY_CARDS,
  'behavioral-health': BEHAVIORAL_CARDS,
  'medical-math': MATH_CARDS,
  nutrition: NUTRITION_CARDS,
  pharmacology: PHARM_CARDS,
  'emergency-care': EMERGENCY_CARDS,
  'public-health': PUBLIC_HEALTH_CARDS,
  'law-ethics': LAW_CARDS,
  'informatics-admin': INFORMATICS_CARDS,
  dental: DENTAL_CARDS,
  'human-growth': GROWTH_CARDS,
  'clinical-lab': CLINICAL_LAB_CARDS,
  'nursing-care': NURSING_CARDS,
  'rehab-sports': REHAB_CARDS,
  'specialty-care': SPECIALTY_CARDS,
  'genetics-global': GENETICS_GLOBAL_CARDS,
  leadership: LEADERSHIP_CARDS,
  teamwork: TEAMWORK_CARDS,
};

export const DECKS: Deck[] = META.map((meta, i) => ({ ...meta, id: DECK_IDS[i] }));

export const ALL_CARDS: Flashcard[] = DECKS.flatMap((deck) => {
  const pairs: CardTuple[] =
    deck.id === 'medical-spelling'
      ? SPELLING_WORDS.map((w) => [`Which term means: ${w.definition}`, `${w.term}  ·  ${w.say}`] as CardTuple)
      : SOURCES[deck.id] ?? [];
  return pairs.map(([front, back], i) => ({
    id: `${deck.id}-${i + 1}`,
    front,
    back,
    deckId: deck.id,
  }));
});

export const DECK_MAP: Record<string, Deck> = Object.fromEntries(DECKS.map((d) => [d.id, d]));
export const CARD_MAP: Record<string, Flashcard> = Object.fromEntries(ALL_CARDS.map((c) => [c.id, c]));

export function deckCards(deckId: string): Flashcard[] {
  return ALL_CARDS.filter((c) => c.deckId === deckId);
}
