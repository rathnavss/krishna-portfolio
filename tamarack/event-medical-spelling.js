STUDY_DATA.events.push({
  id: "medical-spelling",
  org: "HOSA",
  name: "Medical Spelling",
  emoji: "🔤",
  accent: "#6b7c85",
  accentSoft: "#e9eef0",
  accentInk: "#3f4d54",
  tagline: "Learn the parts. Hear the word. Spell it with confidence.",
  blurb: "Build medical terms from roots, prefixes, and suffixes, then practice spelling them aloud and on paper under spelldown rules.",
  tool: "spelling",
  toolLabel: "Spell drill",
  toolBlurb: "Hear a term, read its definition, and type the spelling. A new drill uses 10 random terms from the bank.",
  formatLabel: "2026–27 HOSA guidelines",
  formatNote: "Two rounds. Top scores from Round One advance to the spelldown.",
  format: [
    { label: "Round 1 · Written test", text: "50 multiple-choice questions in 60 minutes. Questions cover spelling and the definitions of medical terms, based on Taber's Cyclopedic Medical Dictionary and its audio glossary." },
    { label: "Round 2 · Spelldown", text: "Top scorers advance. Competitors spell terms aloud in front of judges, starting with lower written scores." },
    { label: "On the word", text: "You have 2 minutes to finish spelling. You may ask for up to 3 extra pronunciations in total, plus another definition. No paper or pencil is allowed during the spelldown." },
    { label: "Spelldown habit", text: "Pronounce the term, pause, spell it syllable by syllable, then say the word again. If corrected, start the spelling over from the beginning." }
  ],
  scoring: {
    title: "What judges score",
    note: "Round 1 is a machine-scored written test. Round 2 is an oral spelldown judged on exact spelling and following the rules. Confirm the exact format in your official HOSA guidelines.",
    items: [
      { label: "Round 1 · Written test", detail: "One point for each correct answer out of 50. Questions test spelling and the meanings of terms from Taber's Cyclopedic Medical Dictionary." },
      { label: "Round 2 · Spelldown", detail: "Each speller is judged on whether the word is spelled correctly, letter by letter. A misspelling usually ends that speller's round." },
      { label: "Rules and timing", detail: "You have 2 minutes to finish spelling, with up to 3 extra pronunciations in total plus another definition. Follow the judge's signals." },
      { label: "Clear delivery", detail: "Judges must hear each letter and the final word. Speaking clearly and pausing between syllables prevents mistakes." }
    ]
  },
  skills: [
    { label: "Word-part analysis", detail: "Split a term into prefix, root, and suffix to rebuild the spelling and check the meaning." },
    { label: "Syllable spelling", detail: "Say the word in syllables, then spell it one syllable at a time instead of guessing from sound alone." },
    { label: "Using the rules", detail: "Ask for a repeat pronunciation or a definition before you start when you are unsure. You have 3 repeats in total." },
    { label: "Composure", detail: "Pause, keep calm, and restart from the beginning if the judges correct you." }
  ],
  materials: [
    "Photo ID and two #2 pencils for the written test, per your conference list.",
    "No paper or pencil is allowed during the spelldown.",
    "Study source: Taber's Cyclopedic Medical Dictionary and its audio glossary.",
    "Check your official HOSA guidelines for the full list and any conference rules."
  ],
  mistakes: [
    "Starting to spell before the judges say to begin.",
    "Forgetting to say the word again at the end.",
    "Mixing up similar word parts: hyper- and hypo-, brady- and tachy-, or -ectomy, -otomy, and -stomy.",
    "Dropping silent letters or double letters: pneum-, psych-, -rrhea, hemorrhage.",
    "Not asking for a definition or repeat when you are unsure.",
    "Rushing and exceeding the 2-minute limit.",
    "Continuing from the wrong letter after a correction instead of starting over."
  ],
  checklist: {
    title: "Spelldown check: every word",
    note: "Tap each step as you practice aloud. Say the word, spell it, and finish with the word every time.",
    items: [
      { key: "listen", label: "Listen to the whole word", detail: "Wait until the judge finishes and gives the signal before you speak." },
      { key: "ask", label: "Ask for a repeat or definition if unsure", detail: "You may ask for up to 3 extra pronunciations and another definition. Ask before you start spelling." },
      { key: "say-word", label: "Say the word first", detail: "Pronounce the term clearly so the judges know which word you are spelling." },
      { key: "pause", label: "Pause and plan the parts", detail: "Break the word into prefix, root, and suffix, and plan the syllables before the first letter." },
      { key: "spell", label: "Spell in clear syllables", detail: "Say each letter distinctly. Slow down at double letters, ph, rh, and silent letters." },
      { key: "repeat-word", label: "Say the word again at the end", detail: "Finish by saying the whole word so the judges know you are done." },
      { key: "restart", label: "Restart from the start if corrected", detail: "If the judges correct you, take a breath and spell the word again from the first letter." },
      { key: "time", label: "Stay inside 2 minutes", detail: "Do not rush, but keep moving. Practice aloud with a timer so the pace feels normal." },
      { key: "tricky", label: "Review the tricky pairs", detail: "Drill hyper- and hypo-, brady- and tachy-, -ectomy and -otomy, and words with rh, ph, and rrhea." }
    ]
  },
  topics: [
    { name: "Word roots", weight: null, detail: "The core meaning: cardi/o, gastr/o, nephr/o, hepat/o, neur/o." },
    { name: "Prefixes", weight: null, detail: "Change meaning or direction: hyper-, hypo-, tachy-, brady-, a-/an-." },
    { name: "Suffixes", weight: null, detail: "Show a condition or procedure: -itis, -ectomy, -ostomy, -emia, -penia." },
    { name: "Combining forms", weight: null, detail: "Root plus a combining vowel, usually o, such as cardi/o or gastr/o." },
    { name: "Definition matching", weight: null, detail: "Link a meaning to the correct spelling, not just a familiar sound." },
    { name: "Tricky spellings", weight: null, detail: "Silent letters, rh, ph, double letters, and -rrhea." }
  ],
  notes: [
    {
      title: "Build any term in three parts",
      items: [
        "Prefix + root + suffix. For example: hyper- (high) + glyc/o (sugar) + -emia (blood condition) = hyperglycemia.",
        "A combining vowel, usually o, links a root to a suffix that starts with a consonant: gastr/o + -logy.",
        "When the suffix starts with a vowel, you usually drop the combining vowel: gastr + -itis = gastritis.",
        "Read the definition first. Decide the suffix (condition? removal? pain?), then the root, then any prefix."
      ]
    },
    {
      title: "High-yield roots",
      items: [
        "cardi/o = heart · gastr/o = stomach · enter/o = intestine · hepat/o = liver · nephr/o = kidney.",
        "neur/o = nerve · pulmon/o = lung · hemat/o = blood · oste/o = bone · my/o = muscle.",
        "derm/o = skin · ot/o = ear · ophthalm/o = eye · rhin/o = nose · arthr/o = joint.",
        "glyc/o = sugar · cyt/o = cell · thromb/o = clot · cerebro = brain · vascul/o = blood vessel."
      ]
    },
    {
      title: "Prefixes and suffixes that flip the meaning",
      items: [
        "a-/an- = without · dys- = difficult or bad · hyper- = high or excess · hypo- = low or under.",
        "tachy- = fast · brady- = slow · poly- = many · leuk/o = white · erythr/o = red.",
        "-itis = inflammation · -ectomy = surgical removal · -ostomy = create an opening · -otomy = incision.",
        "-algia = pain · -rrhea = flow or discharge · -emia = blood condition · -uria = urine condition.",
        "-logy = study of · -gram = record · -megaly = enlargement · -penia = deficiency · -plegia = paralysis."
      ]
    },
    {
      title: "Spell the tricky parts",
      items: [
        "Use ph for the /f/ sound in ophthalmology and pharynx. Do not spell it “opthalmology.”",
        "rhin/o starts with rh: rhinorrhea, rhinitis. The -rrhea ending has a double r.",
        "pneumonia and psychology start with a silent letter: pneum- and psych-. Do not drop it when spelling.",
        "Watch double letters: hemorrhage, appendix, occlusion, cholecystectomy (chole-cyst-ectomy).",
        "Say the word in syllables: gas-tri-tis, cho-le-cys-tec-to-my, leu-ko-pe-ni-a."
      ]
    }
  ],
  tips: [
    "Use the audio button in the drill as your pronunciation model.",
    "Spell by syllable, not by sound alone: dys-pne-a, os-te-o-ar-thri-tis.",
    "In multiple-choice questions, split each option into prefix, root, and suffix to eliminate wrong spellings.",
    "In the spelldown, pause after you pronounce the word. Make sure the judges heard the word you mean to spell.",
    "If you are unsure, ask for a repeat or a definition before you start spelling. You have 3 total repeats."
  ],
  flashcards: [
    { term: "-algia", definition: "Pain. Example: arthralgia = joint pain." },
    { term: "-ectomy", definition: "Surgical removal. Example: appendectomy = removal of the appendix." },
    { term: "-itis", definition: "Inflammation. Example: gastritis = inflammation of the stomach." },
    { term: "-rrhea", definition: "Flow or discharge. Example: rhinorrhea = discharge from the nose." },
    { term: "-penia", definition: "Deficiency or low count. Example: leukopenia = low white blood cells." },
    { term: "-megaly", definition: "Enlargement. Example: cardiomegaly = enlarged heart." },
    { term: "-ostomy", definition: "Surgically create an opening. Example: colostomy." },
    { term: "cardi/o", definition: "Heart. Example: cardiology = study of the heart." },
    { term: "nephr/o", definition: "Kidney. Example: nephrologist = kidney specialist." },
    { term: "hepat/o", definition: "Liver. Example: hepatitis = inflammation of the liver." },
    { term: "hyper-", definition: "High, above normal, or excessive. Example: hypertension." },
    { term: "hypo-", definition: "Low, below normal, or under. Example: hypoglycemia." }
  ],
  quiz: [
    {
      q: "Which term means inflammation of the stomach?",
      options: ["Gastritis", "Gastritus", "Gastretis", "Gastratis"],
      answer: 0,
      why: "Gastr/o (stomach) + -itis (inflammation) = gastritis."
    },
    {
      q: "Which term means surgical removal of the gallbladder?",
      options: ["Colecystectomy", "Cholecystectomy", "Cholecistectomy", "Cholecystectomey"],
      answer: 1,
      why: "Cholecyst/o (gallbladder) + -ectomy (surgical removal) = cholecystectomy. Watch the chole- start and the cyst in the middle."
    },
    {
      q: "Which term means low blood sugar?",
      options: ["Hyperglycemia", "Hypoglycimia", "Hypoglycemia", "Hypogylcemia"],
      answer: 2,
      why: "Hypo- (low) + glyc/o (sugar) + -emia (blood condition) = hypoglycemia."
    },
    {
      q: "Which term means an abnormally fast heart rate?",
      options: ["Tachycardia", "Tachycardea", "Tacchycardia", "Tachycardiya"],
      answer: 0,
      why: "Tachy- (fast) + cardi/o (heart) + -ia (condition) = tachycardia."
    },
    {
      q: "Which term means pain in a joint?",
      options: ["Artralgia", "Arthralgia", "Arthralja", "Arthralgea"],
      answer: 1,
      why: "Arthr/o (joint) + -algia (pain) = arthralgia. The h after t comes from arthr/o."
    },
    {
      q: "Which term means a specialist in the kidneys?",
      options: ["Nephrologist", "Nefrologist", "Nephrolagist", "Nephroligist"],
      answer: 0,
      why: "Nephr/o (kidney) + -logist (specialist) = nephrologist. Use ph, not f."
    },
    {
      q: "Which term means a record of the heart's electrical activity?",
      options: ["Electrocardiogram", "Electrocardeogram", "Electrocardiagram", "Electrocardigram"],
      answer: 0,
      why: "Electr/o + cardi/o + -gram (record) = electrocardiogram."
    },
    {
      q: "Which term means a deficiency of white blood cells?",
      options: ["Leukopenia", "Leukopenya", "Lucopenia", "Leukopeenia"],
      answer: 0,
      why: "Leuk/o (white) + -penia (deficiency) = leukopenia."
    },
    {
      q: "Which term means discharge from the nose?",
      options: ["Rinorrhea", "Rhinorhea", "Rhinorrhea", "Rhinorreah"],
      answer: 2,
      why: "Rhin/o (nose) + -rrhea (flow or discharge) = rhinorrhea. It starts with rh and ends with rrhea."
    },
    {
      q: "Which term means high blood pressure?",
      options: ["Hypertention", "Hypertension", "Hipertension", "Hypertenshun"],
      answer: 1,
      why: "Hyper- (high) + tension = hypertension. The ending is -tension, not -tention."
    }
  ]
});

STUDY_DATA.spellTerms = [
  { word: "hypertension", definition: "High blood pressure in the arteries.", tip: "hyper- (high) + tension. End it with -tension, not -tention. Say: hy-per-TEN-shun." },
  { word: "hypotension", definition: "Abnormally low blood pressure.", tip: "hypo- (low) + tension. Say: hy-poh-TEN-shun." },
  { word: "tachycardia", definition: "A heart rate that is faster than normal.", tip: "tachy- (fast) + cardi(a) + -ia. Say: tak-ih-KAR-dee-uh." },
  { word: "bradycardia", definition: "A heart rate that is slower than normal.", tip: "brady- (slow) + cardi(a) + -ia. Say: bray-dih-KAR-dee-uh." },
  { word: "hyperglycemia", definition: "High blood glucose.", tip: "hyper- + glyc/o (sugar) + -emia (blood condition). Say: hy-per-gly-SEE-mee-uh." },
  { word: "hypoglycemia", definition: "Low blood glucose.", tip: "hypo- + glyc/o (sugar) + -emia. Say: hy-poh-gly-SEE-mee-uh." },
  { word: "appendectomy", definition: "Surgical removal of the appendix.", tip: "append/o + -ectomy. Double p, single c. Say: uh-pen-DEK-tuh-mee." },
  { word: "cholecystectomy", definition: "Surgical removal of the gallbladder.", tip: "cholecyst/o + -ectomy. Build it as chole-cyst-ectomy. Say: koh-lee-sis-TEK-tuh-mee." },
  { word: "gastritis", definition: "Inflammation of the stomach lining.", tip: "gastr/o + -itis. Say: gas-TRY-tis." },
  { word: "gastroenteritis", definition: "Inflammation of the stomach and intestines.", tip: "gastr/o + enter/o (intestines) + -itis. Say: gas-troh-en-tuh-RY-tis." },
  { word: "rhinorrhea", definition: "Discharge from the nose.", tip: "rhin/o + -rrhea. Starts with rh, ends with rrhea. Say: ry-noh-REE-uh." },
  { word: "otitis media", definition: "Inflammation or infection of the middle ear.", tip: "ot/o + -itis + media. Two words. Say: oh-TY-tis MEE-dee-uh." },
  { word: "ophthalmology", definition: "The study and treatment of the eye.", tip: "ophthalm/o + -logy. Use ophthalm-, not opth-. Say: off-thal-MOL-uh-jee." },
  { word: "electrocardiogram", definition: "A recording of the heart's electrical activity.", tip: "electr/o + cardi/o + -gram (record). One word. Say: eh-lek-troh-KAR-dee-oh-gram." },
  { word: "osteoarthritis", definition: "A degenerative joint disease that affects cartilage and bone.", tip: "oste/o + arthr/o + -itis. Say: os-tee-oh-ar-THRY-tis." },
  { word: "anemia", definition: "A condition with too few red blood cells or low hemoglobin.", tip: "an- (without) + -emia (blood condition). Say: uh-NEE-mee-uh." },
  { word: "leukopenia", definition: "A low white blood cell count.", tip: "leuk/o (white) + -penia (deficiency). Say: loo-koh-PEE-nee-uh." },
  { word: "thrombocytopenia", definition: "A low platelet count.", tip: "thromb/o + cyt/o + -penia. Say: throm-bo-cy-to-pe-ni-a." },
  { word: "myocardial infarction", definition: "A heart attack; blocked blood flow damages heart muscle.", tip: "my/o + cardi/o + -al + infarct + -ion. Two words. Say: my-oh-KAR-dee-ul in-FARK-shun." },
  { word: "cerebrovascular accident", definition: "A stroke; disrupted blood flow affects the brain.", tip: "cerebr/o + vascul/o + -ar + accident. Two words. Say: ser-eh-broh-VAS-kyuh-ler AK-sih-dent." },
  { word: "pneumonia", definition: "An infection and inflammation of the lungs.", tip: "pneumon/o + -ia. Silent p at the start. Say: noo-MOH-nee-uh." },
  { word: "dyspnea", definition: "Difficult or labored breathing.", tip: "dys- (difficult) + -pnea (breathing). Say: disp-NEE-uh." },
  { word: "anticoagulant", definition: "A medicine that slows blood clotting.", tip: "anti- (against) + coagul/o + -ant. One word. Say: an-tee-koh-AG-yuh-lunt." },
  { word: "prophylaxis", definition: "Action taken to prevent disease.", tip: "Ends with -phylaxis. Say: pro-phy-lax-is." },
  { word: "cardiomyopathy", definition: "A disease of the heart muscle that weakens its pumping.", tip: "cardi/o + my/o + -pathy. Say: kar-dee-oh-my-OP-uh-thee." },
  { word: "cystoscopy", definition: "A visual exam of the bladder using a thin scope.", tip: "cyst/o (bladder) + -scopy. Say: sis-TOS-kuh-pee." },
  { word: "hysterectomy", definition: "Surgical removal of the uterus.", tip: "hyster/o + -ectomy. Say: his-tuh-REK-tuh-mee." },
  { word: "mammography", definition: "X-ray imaging of the breast used to screen for disease.", tip: "mamm/o + -graphy. Say: muh-MOG-ruh-fee. Double m, single m later." },
  { word: "nephritis", definition: "Inflammation of the kidney.", tip: "nephr/o + -itis. Say: nuh-FRY-tis. Starts with neph-, not nef-." },
  { word: "dysphagia", definition: "Difficulty swallowing.", tip: "dys- + phag/o + -ia. Say: dis-FAY-juh. Ends in -phagia, not -phasia." },
  { word: "hemiplegia", definition: "Paralysis of one side of the body.", tip: "hemi- (half) + -plegia. Say: hem-ih-PLEE-juh." },
  { word: "leukocytosis", definition: "An increased white blood cell count.", tip: "leuk/o + cyt/o + -osis. Say: loo-koh-sy-TOH-sis." },
  { word: "electroencephalogram", definition: "A recording of the brain's electrical activity.", tip: "electr/o + encephal/o + -gram. Say: eh-lek-troh-en-SEF-uh-loh-gram." },
  { word: "arthroscopy", definition: "A visual exam of a joint using a small scope.", tip: "arthr/o + -scopy. Say: ar-THROS-kuh-pee." },
  { word: "laparoscopy", definition: "A visual exam of the abdomen using a small scope.", tip: "lapar/o (abdominal wall) + -scopy. Say: lap-uh-ROS-kuh-pee." },
  { word: "appendicitis", definition: "Inflammation of the appendix.", tip: "append/o (appendix) + -itis (inflammation). Say: uh-pen-dih-SY-tis. Double p, single c." },
  { word: "bronchoscopy", definition: "A visual exam of the airways using a thin scope.", tip: "bronch/o (windpipe) + -scopy. Say: brong-KOS-kuh-pee." },
  { word: "pyelonephritis", definition: "Inflammation of the kidney and the part that collects urine.", tip: "pyel/o (renal pelvis) + nephr/o (kidney) + -itis. Say: py-uh-loh-nuh-FRY-tis." },
  { word: "osteomyelitis", definition: "An infection and inflammation of bone.", tip: "oste/o + myel/o + -itis. Say: os-tee-oh-my-uh-LY-tis." },
  { word: "pancreatitis", definition: "Inflammation of the pancreas.", tip: "pancreat/o + -itis. Say: pan-kree-uh-TY-tis. End in -itis, not -itus." },
  { word: "pericarditis", definition: "Inflammation of the sac around the heart.", tip: "peri- (around) + cardi/o + -itis. Say: peh-rih-kar-DY-tis." },
  { word: "cholelithiasis", definition: "The presence of gallstones in the gallbladder or bile ducts.", tip: "chol/e (bile) + lith/o (stone) + -iasis (condition). Say: koh-lee-lih-THY-uh-sis." },
  { word: "splenectomy", definition: "Surgical removal of the spleen.", tip: "splen/o (spleen) + -ectomy (removal). Say: splih-NEK-tuh-mee." },
  { word: "hyperthyroidism", definition: "A condition caused by too much thyroid hormone.", tip: "hyper- (high) + thyroid/o + -ism. Say: hy-per-THY-roy-diz-um." }
];
