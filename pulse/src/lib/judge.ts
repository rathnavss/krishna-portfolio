import type { SkillGuide } from '../types';

// Pulse practice judge — offline, rule-based, no network.
// It is a practice partner, not a real HOSA judge, and it never gives an official score.

export const JUDGE_ROUNDS = 4;

export type GapId = 'detail' | 'safety' | 'hygiene' | 'numbers' | 'close' | 'none';

export interface JudgeTurn {
  round: number;
  prompt: string;
  answer: string;
  reply: string;
  /** The question the judge asks next, built from the student's own words. */
  followUp: string;
  /** Which gap the follow-up targets; 'none' means the answer had no clear gap. */
  followGap: GapId;
  gaps: GapId[];
  /** All gaps, for display and verdict building. */
  answerWords: number;
  detail: boolean;
  hasSafety: boolean;
  hasHygiene: boolean;
  hasNumber: boolean;
  hasUnit: boolean;
  hasClose: boolean;
  hasReason: boolean;
  hasEvidence: boolean;
  hasPatientTalk: boolean;
  hits: string[];
  strong: boolean;
}

export type JudgeRowStatus = 'Strong' | 'Developing' | 'Not shown';

export interface JudgeRow {
  id: string;
  label: string;
  status: JudgeRowStatus;
  note: string;
}

export interface JudgeVerdict {
  summary: string;
  coachLine: string;
  rows: JudgeRow[];
  strongCount: number;
  disclaimer: string;
}

const NUMBER_RE = /\b(\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|half|twice|once|first|second|third)\b/i;

// A number with a unit, a spelled-out measurement, or a rate phrase.
const UNIT_RE = /(\d(?:\.\d+)?\s*(?:-|–|to)?\s*(?:\d(?:\.\d+)?\s*)?(?:µl|μl|ul|ml|milliliters?|liters?|l\b|mg|mcg|g\b|grams?|kg|lb|pounds?|cm|mm|inches?|inch|in\b|feet|foot|ft\b|°|degrees?|seconds?|secs?|minutes?|mins?|hours?|hrs?|bpm|beats|%|percent|drops?|tablets?|mm\s*hg|compressions?)|per minute|per hour|\b(?:degrees?|seconds?|minutes?|inches?|centimeters?|millimeters?|milliliters?)\b)/i;

const HYGIENE_RE = /\b(hand hygiene|hand-hygiene|handwashing|hand washing|wash(?:ing)? (?:my |your |the )?hands|hand rub|hand sanitizer|alcohol-based rub|alcohol rub|sanitiz\w* (?:my |your )?hands|hand gel)\b/i;

const SAFETY_RE = /\b(scene safety|check (?:the )?scene|identif(?:y|ies|ication)|two identifiers|full name|date of birth|wristband|call 911|911|emergency|privacy|private|consent|allerg\w*|fall risk|side rails?|call light|lock (?:the )?(?:bed|wheels)|patient safety|sharps|biohazard|standard precautions|sterile|contaminat\w*|above waist|body mechanics|verify|check (?:the )?(?:name|label|order|prescription)|name[sd]? (?:on .* )?match\w*|matches? the .*form|safe|safety|harm|risk|confiden\w*|ethic\w*|equity|bias|abuse|mandated|protect\w*)\b/i;

const PPE_RE = /\b(ppe|gloves?|gowned|gown|goggles|face shield|mask|barrier device)\b/i;

const CLOSE_RE = /\b(thank|thanks|any questions|have questions|questions\?|document\w*|chart\w*|record\w*|report\w*|handoff|hand-off|summar\w*|conclu\w*|clos(?:e|ing)|clean ?up|dispose|discard|remove (?:my |the )?(?:gloves|ppe)|log\b|follow.?up|recommend\w*|next step|ask (?:the patient|if|whether)|confirm (?:they|the patient)|explain (?:the )?next)/i;

const REASON_RE = /\b(because|so that|so the|so they|so you|in order to|which (?:prevents|protects|helps|keeps)|to (?:prevent|protect|avoid|ensure|keep|reduce|stop)|why|first|then|before|after|next|finally)\b/i;

const EVIDENCE_RE = /\b(because|evidence|source|sources|data|study|studies|research|statistic\w*|percent|according to|guideline|protocol|standard of care)\b/i;

const PATIENT_TALK_RE = /\b(patient|client|resident|family|explain|ask|listen|comfort|calm|introduce|confirm|reassure|dignity|respect|privacy|feel|communicat\w*|greet\w*)\b/i;

const QUANTITY_PROMPT_RE = /\b(how (?:many|much|long|far|deep|fast|often)|what (?:rate|depth|distance|amount|volume|dose|time|size|measurement|temperature|pressure|percent|percentage)|minutes?|seconds?|degrees?|inches?|ml|mg|pressure|rate|depth|distance|measure|measurement)\b/i;

const KEY_PHRASES = [
  'hand hygiene', 'patient identification', 'two identifiers', 'date of birth', 'call 911', 'scene safety',
  'check responsiveness', 'standard precautions', 'PPE', 'gloves', 'gown', 'goggles', 'mask', 'privacy', 'consent',
  'allergies', 'side rails', 'body mechanics', 'lock the wheels', 'five rights', 'label', 'specimen', 'sterile',
  'cleanup', 'documentation', 'handoff', 'follow-up', 'patient comfort', 'open-ended', 'therapeutic', 'teamwork',
  'evidence', 'source', 'statistic', 'referral', 'screening', 'de-escalation', 'coping', 'stigma', 'confidentiality',
  'informed consent', 'triage', 'vital signs', 'blood pressure', 'temperature', 'pulse', 'respiration', 'pain scale',
  'medication', 'dose', 'units', 'milliliters', 'milligrams', 'inches', 'centimeters', 'seconds', 'minutes', 'temperature',
  'oil immersion', 'low power', 'coarse adjustment', 'fine adjustment', 'agglutination', 'mask', 'toothbrush', 'floss',
  'alginate', 'ultrasonic', 'dentist', 'pharmacist', 'DEA number', 'prescriber', 'beyond-use date', 'vial', 'plunger',
  'aseptic', 'garbing', 'call light', 'bath blanket', 'ostomy', 'gait belt', 'side rail', 'wristband', 'baseline',
];

const STOP = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'you', 'are', 'was', 'were', 'have', 'has', 'had',
  'will', 'would', 'should', 'could', 'can', 'then', 'than', 'them', 'they', 'their', 'there', 'here', 'what', 'when',
  'where', 'which', 'who', 'how', 'why', 'into', 'onto', 'over', 'under', 'about', 'after', 'before', 'first', 'next',
  'last', 'make', 'sure', 'need', 'needs', 'must', 'also', 'just', 'like', 'some', 'more', 'most', 'very', 'really',
  'because', 'while', 'during', 'each', 'every', 'other', 'another', 'using', 'used', 'use', 'doing', 'does', 'did',
  'not', 'but', 'all', 'any', 'out', 'off', 'get', 'got', 'give', 'gives', 'take', 'takes', 'one', 'two', 'three',
  'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'step', 'steps', 'patient', 'skill', 'practice', 'guide',
]);

const LEAD_STOP = new Set([
  'i', 'we', 'you', 'the', 'a', 'an', 'and', 'to', 'of', 'my', 'our', 'it', 'is', 'are', 'would', 'will', 'should',
  'first', 'then', 'next', 'so', 'that', 'this', 'for', 'in', 'on', 'at', 'with', 'as', 'be', 'do', 'does', 'make',
  'sure', 'need', 'needs', 'must', 'also', 'just', 'have', 'has', 'had', 'can', 'could', 'if', 'when', 'after', 'before',
]);

function gapLabel(gap: Exclude<GapId, 'none'>, roleplay: boolean): string {
  switch (gap) {
    case 'detail': return 'a full answer';
    case 'safety': return roleplay ? 'a safety or ethical step' : 'a patient-safety step';
    case 'hygiene': return 'hand hygiene';
    case 'numbers': return 'a number or measurement';
    case 'close': return roleplay ? 'a closing or next step' : 'a closing or cleanup step';
  }
}

function gapSentence(gap: Exclude<GapId, 'none'>, roleplay: boolean): string {
  switch (gap) {
    case 'detail': return 'it was only one line';
    case 'safety': return roleplay ? 'no safety or ethical step' : 'no patient-safety step';
    case 'hygiene': return 'no hand hygiene';
    case 'numbers': return 'no number or measurement';
    case 'close': return roleplay ? 'no closing or next step' : 'no closing or cleanup step';
  }
}

const FOLLOW_GAP_ORDER: GapId[] = ['detail', 'safety', 'hygiene', 'numbers', 'close'];

function capitalize(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

function joinWithAnd(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function promptExpectsNumber(prompt: string, focusAsked: GapId | null): boolean {
  if (focusAsked === 'numbers') return true;
  if (QUANTITY_PROMPT_RE.test(prompt)) return true;
  // A prompt that names a measurement (for example "Why test at 20 feet?") expects a number in the answer.
  if (UNIT_RE.test(prompt)) return true;
  return false;
}

/** Extra scripted questions so every guide has at least five, even when a guide lists only three or four. */
export function scriptQuestions(guide: SkillGuide): string[] {
  const base = guide.judgeQuestions.filter((q) => q.trim().length > 0);
  const extras = guide.kind === 'Roleplay'
    ? [
        'If the judges asked for your main recommendation in one sentence, what would you say, and why?',
        'Which facts or sources support your main point?',
        'What safety or ethical concern must you protect in this case, and how?',
        'How do you close your answer and state the next step?',
      ]
    : [
        `Walk me through "${guide.title}" from your first step to your last. What do you do first?`,
        'What exact measurement, time limit or number do you check, and where?',
        'Where do hand hygiene and PPE fit in this skill?',
        'How do you close the skill, clean up and document it?',
      ];
  const seen = new Set(base.map((q) => q.toLowerCase()));
  const result = [...base];
  for (const q of extras) {
    if (result.length >= 5) break;
    if (!seen.has(q.toLowerCase())) {
      result.push(q);
      seen.add(q.toLowerCase());
    }
  }
  return result;
}

export function firstJudgePrompt(guide: SkillGuide): string {
  return scriptQuestions(guide)[0] ?? 'Tell me how you would handle this scenario from start to finish.';
}

function phraseHits(answer: string): string[] {
  const lower = answer.toLowerCase();
  const out: string[] = [];
  for (const phrase of KEY_PHRASES) {
    if (lower.includes(phrase.toLowerCase())) {
      const label = phrase === 'PPE' ? 'PPE' : phrase;
      if (!out.some((x) => x.toLowerCase() === label.toLowerCase())) out.push(label);
    }
    if (out.length >= 4) break;
  }
  return out;
}

/** A short exact quote from the student's answer, with punctuation removed, so the follow-up uses their own words. */
export function quoteFrom(answer: string, hits: string[]): string {
  const clean = answer
    .replace(/["“”'’]/g, '')
    .replace(/[.!?;:,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return 'that';
  const words = clean.split(' ').filter(Boolean);
  if (words.length <= 7) return words.join(' ').toLowerCase() === 'i' ? 'that' : words.join(' ');
  const lower = clean.toLowerCase();
  let start = -1;
  for (const hit of hits) {
    const idx = lower.indexOf(hit.toLowerCase());
    if (idx >= 0) {
      start = Math.max(0, lower.slice(0, idx).split(/\s+/).filter(Boolean).length - 1);
      break;
    }
  }
  if (start < 0) {
    start = words.findIndex((w) => w.length >= 4 && !LEAD_STOP.has(w.toLowerCase()));
    if (start < 0) start = 0;
  }
  // Do not quote past the end; keep it short so it reads like the student's own phrase.
  const segment = words.slice(start, start + 6).join(' ').replace(/[,;:]+$/g, '');
  return segment || words.slice(0, 6).join(' ');
}

function pickFollowFocus(gaps: GapId[], focusAsked: GapId | null, expectsNumber: boolean): GapId {
  // Move on to a different missing row when one is available, so a four-exchange chat never asks
  // the same follow-up twice in a row. If the last question is the only gap left, ask it again.
  const order: GapId[] = ['detail'];
  if (expectsNumber) order.push('numbers');
  order.push('safety', 'hygiene', 'numbers', 'close');
  if (focusAsked && focusAsked !== 'none' && gaps.includes(focusAsked)) {
    const other = order.find((gap) => gaps.includes(gap) && gap !== focusAsked);
    return other ?? focusAsked;
  }
  for (const gap of order) {
    if (gaps.includes(gap) && gap !== focusAsked) return gap;
  }
  for (const gap of order) {
    if (gaps.includes(gap)) return gap;
  }
  return 'none';
}

function lowerFirst(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  // Keep acronyms and proper names (for example "PPE" or "HOSA") as written.
  if (/^[A-Z]{2,}/.test(trimmed)) return trimmed;
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

function buildFollowUp(gap: GapId, quote: string, nextScripted: string | undefined, hasNumber: boolean, roleplay: boolean): string {
  const lead = `You said "${quote}" — `;
  switch (gap) {
    case 'detail':
      return roleplay
        ? `${lead}can you expand that into a full answer with your reasoning and one example?`
        : `${lead}can you expand that into a full step: what do you do first, next and last?`;
    case 'safety':
      return roleplay
        ? `${lead}what safety, ethical or privacy concern must you protect there, and how?`
        : `${lead}what patient-safety step, such as identifying the patient or protecting privacy, goes with that?`;
    case 'hygiene':
      return `${lead}where do hand hygiene and PPE fit before and after that step?`;
    case 'numbers':
      return hasNumber
        ? `${lead}what unit, time limit or measurement goes with that number?`
        : `${lead}what exact number, time or measurement would you use?`;
    case 'close':
      return roleplay
        ? `${lead}how do you close your answer and state the next step?`
        : `${lead}how do you close, clean up and document the skill?`;
    default: {
      if (nextScripted) {
        const next = nextScripted.replace(/^\s*[-•]\s*/, '');
        return `${lead}${lowerFirst(next)}`;
      }
      return roleplay
        ? `${lead}what is one concrete detail or example that supports that point?`
        : `${lead}what is one concrete detail that shows that step in action?`;
    }
  }
}

export function judgeAnswer(guide: SkillGuide, turns: JudgeTurn[], prompt: string, rawAnswer: string): JudgeTurn {
  const answer = rawAnswer.replace(/\s+/g, ' ').trim();
  const words = answer.split(/\s+/).filter(Boolean).length;
  const chars = answer.length;
  const round = turns.length + 1;
  const roleplay = guide.kind === 'Roleplay';
  const focusAsked: GapId | null = turns.length ? turns[turns.length - 1].followGap : null;

  const hasHygiene = HYGIENE_RE.test(answer);
  const hasSafety = SAFETY_RE.test(answer);
  const hasClose = CLOSE_RE.test(answer);
  const hasNumber = NUMBER_RE.test(answer);
  const hasUnit = UNIT_RE.test(answer);
  const hasReason = REASON_RE.test(answer);
  const hasEvidence = EVIDENCE_RE.test(answer);
  const hasPatientTalk = PATIENT_TALK_RE.test(answer);
  const hits = phraseHits(answer);

  const detail = words >= 8 && chars >= 45;
  const expectsNumber = promptExpectsNumber(prompt, focusAsked);

  const gaps: GapId[] = [];
  if (!detail) gaps.push('detail');
  if (guide.kind === 'Skill' && !hasHygiene) gaps.push('hygiene');
  if (!hasSafety) gaps.push('safety');
  if (expectsNumber && (!hasNumber || !hasUnit)) gaps.push('numbers');
  if (!hasClose) gaps.push('close');

  const followGap = pickFollowFocus(gaps, focusAsked, expectsNumber);
  const strong = detail && (hits.length > 0 || hasReason || hasSafety || hasHygiene || hasClose || (focusAsked !== null && focusAsked !== 'none' && !gaps.includes(focusAsked)));

  // Sentence 1: what was strong.
  const strengths: string[] = [];
  if (focusAsked && focusAsked !== 'none' && !gaps.includes(focusAsked)) {
    strengths.push(focusAsked === 'detail' ? 'expanded your answer beyond one line' : `answered my last question about ${gapLabel(focusAsked, roleplay)}`);
  }
  if (hits.length) strengths.push(`named ${joinWithAnd(hits.slice(0, 2))}`);
  if (hasReason && strengths.length < 2) strengths.push('explained why, not just what');
  if (hasNumber && hasUnit && strengths.length < 2) strengths.push('gave a number with its unit');
  if (hasPatientTalk && strengths.length === 0 && detail) strengths.push('kept the patient in the answer');
  const strongSentence = strengths.length
    ? `Strong: you ${joinWithAnd(strengths.slice(0, 2))}.`
    : detail
      ? 'Strong: you gave a full answer.'
      : 'Strong: you gave a direct start.';

  // Sentence 2: what was missing.
  const gapTexts: string[] = [];
  const orderedGaps = FOLLOW_GAP_ORDER.filter((g) => gaps.includes(g));
  for (const g of orderedGaps.slice(0, 3)) {
    if (g === 'numbers' && hasNumber && !hasUnit) gapTexts.push('units for your number');
    else gapTexts.push(gapSentence(g as Exclude<GapId, 'none'>, roleplay));
  }
  let missingSentence: string;
  if (gapTexts.length === 0) {
    missingSentence = 'Missing: nothing major this time — the answer was specific and complete.';
  } else {
    let list = joinWithAnd(gapTexts);
    if (orderedGaps.length > 3) list += ' (and more to add)';
    // Phrase the first two naturally: "Missing: it was only one line and no hand hygiene."
    if (orderedGaps[0] === 'detail') {
      const rest = gapTexts.slice(1);
      missingSentence = rest.length
        ? `Missing: it was only one line, with ${joinWithAnd(rest)}.`
        : 'Missing: it was only one line.';
    } else {
      missingSentence = `Missing: ${list}.`;
    }
  }

  // Sentence 3: one follow-up that quotes the student's own words.
  const quote = quoteFrom(answer, hits);
  const scripted = scriptQuestions(guide);
  const nextScripted = scripted[Math.min(round, scripted.length - 1)];
  const followUp = buildFollowUp(followGap, quote, nextScripted, hasNumber, roleplay);

  return {
    round,
    prompt,
    answer,
    reply: `${strongSentence} ${missingSentence} ${followUp}`,
    followUp,
    followGap,
    gaps,
    answerWords: words,
    detail,
    hasSafety,
    hasHygiene,
    hasNumber,
    hasUnit,
    hasClose,
    hasReason,
    hasEvidence,
    hasPatientTalk,
    hits,
    strong,
  };
}

function statusFor(count: number, strongAt: number): JudgeRowStatus {
  if (count >= strongAt) return 'Strong';
  if (count >= 1) return 'Developing';
  return 'Not shown';
}

function rowNote(status: JudgeRowStatus, count: number, total: number): string {
  if (status === 'Strong') return `Heard in ${count} of ${total} answers`;
  if (status === 'Developing') return `Heard in ${count} of ${total} answers — keep adding it`;
  return 'Not heard yet — practice this';
}

export function makeVerdict(guide: SkillGuide, turns: JudgeTurn[]): JudgeVerdict {
  const total = turns.length;
  const count = (fn: (t: JudgeTurn) => boolean) => turns.filter(fn).length;
  const skill = guide.kind === 'Skill';
  const rows: JudgeRow[] = [];

  const safetyCount = count((t) => t.hasSafety);
  const safetyStatus = statusFor(safetyCount, 2);
  rows.push({
    id: 'safety',
    label: skill ? 'Patient safety and identification' : 'Safety, ethics and patient protection',
    status: safetyStatus,
    note: rowNote(safetyStatus, safetyCount, total),
  });

  if (skill) {
    const hygieneCount = count((t) => t.hasHygiene || PPE_RE.test(t.answer));
    const hygieneStatus = statusFor(hygieneCount, 2);
    rows.push({
      id: 'hygiene',
      label: 'Hand hygiene and PPE',
      status: hygieneStatus,
      note: rowNote(hygieneStatus, hygieneCount, total),
    });

    const numberCount = count((t) => t.hasNumber && t.hasUnit);
    const numberStatus = statusFor(numberCount, 2);
    rows.push({
      id: 'numbers',
      label: 'Accurate measurements and timing',
      status: numberStatus,
      note: rowNote(numberStatus, numberCount, total),
    });

    const relevantCount = count((t) => t.detail && (t.strong || t.hits.length > 0 || t.hasReason || t.hasSafety || t.hasClose));
    const sequenceStatus = statusFor(relevantCount, 3);
    rows.push({
      id: 'sequence',
      label: 'Correct sequence and technique',
      status: sequenceStatus,
      note: rowNote(sequenceStatus, relevantCount, total),
    });
  } else {
    const evidenceCount = count((t) => t.hasEvidence || t.hasReason);
    const evidenceStatus = statusFor(evidenceCount, 2);
    rows.push({
      id: 'evidence',
      label: 'Accurate facts and evidence',
      status: evidenceStatus,
      note: rowNote(evidenceStatus, evidenceCount, total),
    });

    const positionCount = count((t) => (t.hasReason || t.hits.length > 0) && t.detail);
    const positionStatus = statusFor(positionCount, 2);
    rows.push({
      id: 'position',
      label: 'Clear position and reasoning',
      status: positionStatus,
      note: rowNote(positionStatus, positionCount, total),
    });

    const talkCount = count((t) => t.hasPatientTalk);
    const talkStatus = statusFor(talkCount, 2);
    rows.push({
      id: 'communication',
      label: 'Communication and professionalism',
      status: talkStatus,
      note: rowNote(talkStatus, talkCount, total),
    });
  }

  const closeCount = count((t) => t.hasClose);
  const closeStatus = statusFor(closeCount, 2);
  rows.push({
    id: 'close',
    label: skill ? 'Cleanup, documentation and closing' : 'Closing and next step',
    status: closeStatus,
    note: rowNote(closeStatus, closeCount, total),
  });

  const strongCount = rows.filter((r) => r.status === 'Strong').length;
  const developing = rows.filter((r) => r.status === 'Developing').length;
  const notShown = rows.filter((r) => r.status === 'Not shown').length;
  const parts: string[] = [];
  if (developing > 0) parts.push(`${developing} ${developing === 1 ? 'is' : 'are'} still developing`);
  if (notShown > 0) parts.push(`${notShown} did not show up yet`);
  let summary: string;
  if (strongCount === rows.length) {
    summary = `Practice verdict: all ${rows.length} suggested rubric rows look strong in this round.`;
  } else if (parts.length === 0) {
    summary = `Practice verdict: ${strongCount} of ${rows.length} suggested rubric rows look strong.`;
  } else {
    summary = `Practice verdict: ${strongCount} of ${rows.length} suggested rubric rows look strong, ${joinWithAnd(parts)}.`;
  }

  const firstMiss = rows.find((r) => r.status === 'Not shown') ?? rows.find((r) => r.status === 'Developing');
  const coachLine = firstMiss
    ? `Next rep: add ${lowerFirst(firstMiss.label)} out loud, then run the whole ${guide.kind === 'Roleplay' ? 'roleplay' : 'skill'} once with the timer.`
    : `Next rep: run the whole ${guide.kind === 'Roleplay' ? 'roleplay' : 'skill'} once with the timer and a live listener, and close with your cleanup and documentation.`;

  return {
    summary,
    coachLine,
    rows,
    strongCount,
    disclaimer: 'Suggested rows only. The practice judge is not a real HOSA judge, is not affiliated with HOSA, and does not give an official score. Your advisor and the official rating sheet are the source of truth.',
  };
}
