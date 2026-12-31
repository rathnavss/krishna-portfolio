import type { Tip } from '../types';

type RawTip = [Tip['category'], string, string, string[]?];

const RAW: RawTip[] = [
  // Competition day
  ['Competition day', 'Pack the night before', 'Photo ID, two non-mechanical #2 pencils, eraser, optional foam earplugs, water, a snack and your charger. Check the dress code for both rounds so you are not fixing it at 7 a.m.', ['test', 'skill']],
  ['Competition day', 'Dress for the round you are in', 'Business attire or the official HOSA uniform earns the dress bonus for most events. For Round Two skills, wear occupational attire and closed-toe shoes as the guideline lists.', ['skill']],
  ['Competition day', 'Leave the smartwatch at home', 'Many events ban smartwatches or phones in the testing and skill rooms. The Medical Assisting urine-strip skill requires a manual watch with a second hand.', ['medical-assisting']],
  ['Competition day', 'Eat breakfast and bring water', 'A simple breakfast with protein and complex carbs keeps your energy steady. Bring a water bottle and drink before your round, not only after.', []],
  ['Competition day', 'Find your room early', 'Conferences are big and schedules move. Walk to your room the day before or 20 minutes early. If you are more than 5 minutes late to a round, you may not compete.', []],
  ['Competition day', 'Know that the clock is yours', 'At the Testing Center there are no spoken time warnings. Check the clock every 10 questions and keep moving.', ['test']],
  ['Competition day', 'Do not share the secret topic', 'Debate, Creative Problem Solving, Forensic Science and several skill scenarios are confidential. Talking about the topic before the event ends can lead to penalties.', ['teamwork']],
  ['Competition day', 'Control what you can control', 'You cannot control the test or the judges. You can control your prep, your breathing, your dress and how you treat the next person. Keep your routine small and repeatable.', []],

  // Study plan
  ['Study plan', 'Pick two events and go deep', 'Pin two events in Pulse. Study the test first, then add the skill or presentation. Two strong events beat four half-prepared ones.', []],
  ['Study plan', 'Use the 20-minute rule', 'Twenty focused minutes a day beats a five-hour cram. Review due cards, take a short exam and stop while you still remember why you were right.', []],
  ['Study plan', 'Read every missed exam question', 'The score matters less than the reason. For each miss, say why the right answer is right and why your choice was wrong. Then review that deck.', ['test']],
  ['Study plan', 'Practice like the round is real', 'Use the prep and presentation timers. Stand up, hold the notecards, and speak at full volume. Your brain remembers the real conditions better.', ['skill']],
  ['Study plan', 'Teach one concept out loud', 'Pick one hard idea and explain it to someone in two minutes without notes. The gaps in your explanation are your study list.', []],
  ['Study plan', 'Start skills two weeks before', 'Write out the steps for each skill, then practice each one twice with a timer. The last three days should be rehearsal, not first learning.', ['skill']],
  ['Study plan', 'Set your conference date in Settings', 'Add your SLC or ILC date so Today can count down and your plan can adjust. Confirm the date with your chapter advisor first.', []],

  // Tests
  ['Tests', 'One question every 72 seconds', 'A 50-question test in 60 minutes gives you 72 seconds per question. Answer each one in about a minute, then use the last 10 minutes for flagged questions.', ['test']],
  ['Tests', 'Use two passes', 'First pass: answer every question you know. Second pass: return to flagged questions and use the remaining time. Never leave a question blank.', ['test']],
  ['Tests', 'Never leave a blank', 'There is no penalty for a wrong answer on HOSA tests. Eliminate choices, choose the best remaining answer and keep going.', ['test']],
  ['Tests', 'Underline words like NOT and EXCEPT', 'One small word can flip the whole question. Read the last line of the question again before you choose.', ['test']],
  ['Tests', 'Take the tiebreaker essay seriously', 'If you are tied with another competitor, the essay decides. Write a clear position, two pieces of evidence and a short conclusion. Neat handwriting and complete sentences help.', ['test']],
  ['Tests', 'Check the calculator rule', 'Some tests provide a basic calculator; others do not. Know the rule for your event and practice the same way, including the same calculator.', ['medical-math', 'pharmacology']],
  ['Tests', 'Do the math questions twice', 'Set up the problem, estimate the answer, calculate, then check units and whether the answer makes sense. A dose 10 times too high is a warning sign.', ['medical-math', 'pharmacology']],
  ['Tests', 'Use the data set carefully', 'In Health Informatics, some questions share one data set. Read the table labels and units before you start calculating.', ['health-informatics']],

  // Skills
  ['Skills', 'Read the whole scenario first', 'Timing starts when you get the scenario. Read it once before touching supplies, then list your steps in your head. The first 20 seconds save minutes later.', ['skill']],
  ['Skills', 'Verbalize when equipment is missing', 'If the equipment is not there, say the step out loud as if you were doing it. Judges cannot award points for a step they did not see or hear.', ['skill']],
  ['Skills', 'Bookend every skill with infection control', 'Most skills start with hand hygiene, patient identification and PPE, and end with waste, disinfect, remove PPE and hand hygiene. Those points are easy to lose.', ['skill']],
  ['Skills', '70% is the magic number', 'At ILC you need at least 70% on the combined skill round to be recognized as an award winner. Every small step counts toward that line.', ['skill']],
  ['Skills', 'Talk to the patient, not the judge', 'Introduce yourself, explain each step, ask for consent and check comfort. Judges score communication even when the patient is a mannequin or judge.', ['skill']],
  ['Skills', 'Say the cleanup order out loud', 'If you are short on time, verbalize: discard waste, disinfect the area, remove PPE, then wash hands. Practice it in that exact order.', ['skill']],
  ['Skills', 'Know what you must bring', 'HOSA provides what is in Appendix I, not everything you might want. Check the guideline and bring your own watch, PPE or ruler when it is listed.', ['skill']],

  // Speaking & roleplay
  ['Speaking & roleplay', 'Write the first 20 seconds, then outline', 'A strong hook and clear thesis settle your nerves. Outline three main points and let the words come out a little differently each time.', ['speaking']],
  ['Speaking & roleplay', 'Plan for the one-minute warning', 'When the timekeeper shows one minute, you should be starting your conclusion. Practice with the warning so your ending is never cut off.', ['speaking']],
  ['Speaking & roleplay', 'Notecards are prompts, not a script', 'Write one keyword or short phrase per point. Looking at a card for one second and then at the judges looks prepared; reading looks unsure.', ['speaking']],
  ['Speaking & roleplay', 'Use a STAR story in every interview', 'Situation, Task, Action, Result. One specific story with a number or outcome beats five general statements about being hardworking.', ['interview']],
  ['Speaking & roleplay', 'Split the talk before you practice', 'For team presentations, give each member a clear section and a transition line. Practice the handoffs more than the individual parts.', ['teamwork']],
  ['Speaking & roleplay', 'Answer the question you were asked', 'In an interview or judge Q&A, pause, repeat the question in your head, then answer it directly in the first sentence. Add support after.', ['interview']],

  // Medical spelling
  ['Medical spelling', 'Practice with the audio, not just the page', 'The spelldown uses Taber\'s Audio Glossary. Hearing the word and spelling it from sound is a different skill from reading it. Practice both.', ['medical-spelling']],
  ['Medical spelling', 'Break the word into roots and suffixes', 'Pyonephrosis is py/o + nephr/o + -osis. If you know the parts, you can rebuild the word even when it sounds unfamiliar.', ['medical-spelling']],
  ['Medical spelling', 'Pronounce, pause, spell, pronounce', 'Say the word clearly, pause, spell each letter, then say the word again to finish. Skipping either pronunciation can eliminate you.', ['medical-spelling']],
  ['Medical spelling', 'Ask before you start, not after', 'You may ask for up to three total re-pronunciations and a definition before you begin spelling. Once you start, there is no going back, and the clock is running.', ['medical-spelling']],
  ['Medical spelling', 'Say hyphen, space and apostrophe', 'If a term has two words or punctuation, say "space", "hyphen" or "apostrophe" in the right place. For example: otitis media, Guillain-Barré syndrome, Bell\'s palsy.', ['medical-spelling']],

  // Health & focus
  ['Health & focus', 'Box breathing before your round', 'Breathe in for 4, hold for 4, out for 4, hold for 4. Do four rounds. It slows your heart rate without taking your focus away.', []],
  ['Health & focus', 'Sleep is a study tool', 'A full night of sleep helps memory more than an extra hour of cramming. Put the cards down 30 minutes before bed.', []],
  ['Health & focus', 'Compare yourself to yesterday', 'Someone else\'s score is not your scoreboard. Track your own known cards, missed questions and practice minutes. Progress is the goal.', []],
  ['Health & focus', 'Take a real break between rounds', 'After a test or skill, step away for 10 minutes: water, a snack, a short walk. Rehashing every answer keeps your stress high for the next round.', []],
];

export const TIPS: Tip[] = RAW.map(([category, title, body, eventTags], i) => ({
  id: `tip-${i + 1}`,
  category,
  title,
  body,
  eventTags,
}));

export const TIP_CATEGORIES: Tip['category'][] = [
  'Competition day',
  'Study plan',
  'Tests',
  'Skills',
  'Speaking & roleplay',
  'Medical spelling',
  'Health & focus',
];
