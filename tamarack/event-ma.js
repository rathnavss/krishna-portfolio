STUDY_DATA.events.push({
  id: "medical-assisting",
  org: "HOSA",
  name: "Medical Assisting",
  emoji: "🩺",
  accent: "#4a7f95",
  accentSoft: "#e3edf1",
  accentInk: "#2c5565",
  tagline: "Clinical know-how meets calm, organized care.",
  blurb: "Master the administrative and clinical tasks a medical assistant handles every day, from vitals and asepsis to records, billing, and patient communication.",
  tool: null,
  formatLabel: "2026–27 HOSA guidelines",
  formatNote: "Two rounds. Top scores from Round One advance.",
  format: [
    { label: "Round 1 · Written test", text: "50 multiple-choice questions in 60 minutes." },
    { label: "Round 2 · Skills assessment", text: "Top scorers advance and perform selected clinical or administrative skills. Scenarios may combine more than one skill." },
    { label: "Skills to expect", text: "Telephone screening, new-patient intake and charting, health history, infant head and chest circumference, routine physical exam prep, visual acuity, urine reagent strip, and sterile gloving." },
    { label: "Bring to the event", text: "Photo ID, two #2 pencils, barrier devices, non-latex sterile gloves, and a manual watch with a second hand." }
  ],
  scoring: {
    title: "What judges score",
    note: "Round 1 is machine scored. Round 2 uses a standardized rating sheet with critical steps, so the same safety habits count in every scenario. Confirm the exact sheet in your official HOSA guidelines.",
    items: [
      { label: "Round 1 · Written test", detail: "One point for each correct answer out of 50. Questions cover all 11 areas in the blueprint below." },
      { label: "Round 2 · Skills rating sheet", detail: "Judges score each required step as done or not done. Critical steps must be completed to pass the skill." },
      { label: "Safety and infection control", detail: "Hand hygiene, two patient identifiers, privacy, correct PPE, and safe sharps or biohazard disposal are checked in almost every skill." },
      { label: "Communication and patient care", detail: "Greeting the patient, explaining each step, checking comfort, and accurate charting earn points in most scenarios." },
      { label: "Accuracy and order", detail: "Correct sequence, correct math, and complete documentation show you can follow office policy under time." }
    ]
  },
  skills: [
    { label: "Administrative skills", detail: "Telephone screening, appointment scheduling, new-patient intake, health history, charting, and supply checks." },
    { label: "Vital signs and measurements", detail: "Blood pressure, pulse, respirations, temperature, height, weight, and infant head and chest circumference." },
    { label: "Asepsis and safety", detail: "Hand hygiene, medical and surgical asepsis, sterile gloving, PPE, and biohazard disposal." },
    { label: "Clinical procedures", detail: "Exam prep and positioning, visual acuity, urine reagent strips, specimen handling, and assisting the provider." }
  ],
  materials: [
    "Photo ID and two #2 pencils for the written test.",
    "Barrier devices such as gloves and CPR shields, per your conference list.",
    "Non-latex sterile gloves.",
    "A manual watch with a second hand for pulse and respirations.",
    "Check your official HOSA guidelines for the full list and any conference rules."
  ],
  mistakes: [
    "Skipping hand hygiene or patient identifiers to save time.",
    "Forgetting to explain the procedure or give the patient privacy.",
    "Staying silent when a supply is not in the room. Verbalize each required step instead.",
    "Recapping a needle by hand or leaving a used sharp on the tray.",
    "Guessing on scope or emergency questions instead of choosing the safest patient-first action.",
    "Charting opinions or assumptions instead of objective, measurable facts."
  ],
  checklist: {
    title: "Skill check: every medical assisting scenario",
    note: "Tap each step as you practice. These habits score across vitals, injections, specimen collection, and office tasks.",
    items: [
      { key: "read-scenario", label: "Read the scenario and name the task", detail: "Identify what you must do, the supplies you need, and any safety flags before you touch equipment." },
      { key: "hand-hygiene", label: "Hand hygiene first", detail: "Wash hands or use hand rub at the start, before putting on gloves, and after removing them." },
      { key: "identifiers", label: "Identify the patient with two identifiers", detail: "Use name plus date of birth or another approved identifier. Also check allergies when relevant." },
      { key: "explain-privacy", label: "Explain the procedure and give privacy", detail: "Say what you will do, why, and how long it takes. Close the door or use a screen." },
      { key: "supplies", label: "Gather supplies and check them", detail: "Check package integrity, expiration dates, and that the order matches the scenario." },
      { key: "ppe", label: "Use the right PPE", detail: "Clean gloves for contact with body fluids; add goggles, mask, or gown when splashes or sprays are likely." },
      { key: "technique", label: "Perform the skill in the correct order", detail: "Follow the steps for that skill: vitals, sterile field, injection angle, wound cleansing, or exam prep." },
      { key: "comfort", label: "Check the patient and explain aftercare", detail: "Ask how the patient feels, give simple home-care instructions, and use teach-back." },
      { key: "disposal", label: "Dispose of wastes safely", detail: "Place sharps in a sharps container immediately. Put biohazard waste in the correct bag." },
      { key: "document", label: "Document and finish with hand hygiene", detail: "Record objective facts, the date and time, and your name or initials. Remove gloves and wash hands." }
    ]
  },
  topics: [
    { name: "Professionalism", weight: 4, detail: "Work ethic, scope of practice, teamwork, appearance." },
    { name: "Communication", weight: 6, detail: "Active listening, patient teaching, phone and written communication." },
    { name: "Anatomy, physiology, and terminology", weight: 10, detail: "Body systems, directional terms, roots and suffixes." },
    { name: "Legal and ethical issues", weight: 10, detail: "Consent, confidentiality, HIPAA, torts, scope of practice." },
    { name: "Office procedures", weight: 10, detail: "Scheduling, records, mail, supplies, safety, and emergencies." },
    { name: "Health insurance and coding", weight: 10, detail: "Premiums, deductibles, copays, coinsurance, claims, ICD and CPT basics." },
    { name: "Infection control", weight: 10, detail: "Chain of infection, hand hygiene, PPE, medical and surgical asepsis." },
    { name: "Collecting and processing specimens", weight: 10, detail: "Patient ID, labeling, urine and blood collection, transport." },
    { name: "Diagnostic testing", weight: 10, detail: "ECG, urinalysis, vision and hearing screening, allergy testing." },
    { name: "Clinical procedures and equipment", weight: 10, detail: "Sterile technique, instruments, medications, injections, wound care." },
    { name: "Physical examinations", weight: 10, detail: "Vital signs, positioning, exam prep, assisting the provider." }
  ],
  notes: [
    {
      title: "Vital signs: the numbers to know",
      items: [
        "Adult resting pulse: 60–100 beats per minute. Below 60 is bradycardia; above 100 is tachycardia.",
        "Adult respirations: 12–20 breaths per minute.",
        "Normal adult oral temperature: about 98.6°F (37°C). A fever is generally at or above 100.4°F (38°C).",
        "Normal adult blood pressure: below 120/80 mmHg. Rest the patient quietly for about 5 minutes before measuring."
      ]
    },
    {
      title: "Asepsis and safety",
      items: [
        "Medical asepsis reduces the number of pathogens. Surgical asepsis destroys all microorganisms, including spores.",
        "Hand hygiene is the single most effective way to prevent infection. Use it before and after every patient contact.",
        "A sterile field must stay in view and above waist level. Only sterile items may touch it.",
        "Never recap a needle by hand. Dispose of sharps immediately in a sharps container."
      ]
    },
    {
      title: "The administrative trail",
      items: [
        "Subjective data are what the patient reports: symptoms, history, and chief complaint. Objective data are measurable findings: vitals, exam results, labs.",
        "SOAP note: Subjective, Objective, Assessment, Plan.",
        "HIPAA protects patient health information. Share only the minimum necessary and never share passwords.",
        "Premium is the amount paid for coverage. A deductible is paid before insurance begins to pay. A copay is a fixed visit charge. Coinsurance is the patient's percentage."
      ]
    },
    {
      title: "Skills round: say it, show it, safety first",
      items: [
        "Greet the patient, identify them with two identifiers, explain the procedure, and provide privacy.",
        "Wash hands, gather supplies, and check the order or scenario before you begin.",
        "Verbalize every required step if the equipment is unavailable. The rating sheet checks each step.",
        "Finish with patient comfort, safe disposal, hand hygiene, and documentation."
      ]
    }
  ],
  tips: [
    "Use two patient identifiers, such as name and date of birth, every time.",
    "For every skill, look for safety steps: hand hygiene, privacy, correct ID, and sharps disposal.",
    "When two answers look right, choose the one that protects the patient first.",
    "For insurance math, remember: the patient pays the deductible first.",
    "On skills, explain what you are doing before you do it. Silence loses points."
  ],
  flashcards: [
    { term: "Tachycardia", definition: "A resting heart rate above 100 beats per minute." },
    { term: "Bradycardia", definition: "A resting heart rate below 60 beats per minute." },
    { term: "Medical asepsis", definition: "Practices that reduce the number and spread of pathogens, such as hand hygiene and cleaning." },
    { term: "Surgical asepsis", definition: "Practices that destroy all microorganisms, including spores, such as sterilization. Also called sterile technique." },
    { term: "Standard precautions", definition: "Treat all blood, body fluids, secretions, excretions, non-intact skin, and mucous membranes as potentially infectious." },
    { term: "Subjective data", definition: "Information the patient reports, such as pain, symptoms, medical history, and chief complaint." },
    { term: "Objective data", definition: "Measurable or observable findings, such as vital signs, exam findings, and lab results." },
    { term: "SOAP note", definition: "A documentation format: Subjective, Objective, Assessment, Plan." },
    { term: "Premium", definition: "The amount paid, usually monthly, to keep an insurance policy active." },
    { term: "Deductible", definition: "The amount a patient pays for covered care before the insurance plan begins to pay." },
    { term: "Copay", definition: "A fixed dollar amount a patient pays for a visit or service at the time of care." },
    { term: "Sterile field", definition: "An area free of all microorganisms. Only sterile items may touch it, and it must stay in view and above waist level." }
  ],
  quiz: [
    {
      q: "A patient reports a headache and says it started last night. How is this information classified?",
      options: ["Administrative data", "Subjective data", "Objective data", "Identifiable data"],
      answer: 1,
      why: "Information the patient reports, such as symptoms, history, and chief complaint, is subjective. Objective data are measurable or observed."
    },
    {
      q: "What is the normal resting heart rate for an average adult?",
      options: ["40–60 bpm", "60–100 bpm", "100–120 bpm", "120–150 bpm"],
      answer: 1,
      why: "The normal adult resting pulse is 60–100 beats per minute. Below 60 is bradycardia; above 100 is tachycardia."
    },
    {
      q: "Which action is the single best way to prevent the spread of infection?",
      options: ["Wearing gloves at all times", "Changing the exam table paper", "Performing hand hygiene", "Opening a window"],
      answer: 2,
      why: "Hand hygiene is the single most effective way to prevent the spread of infection."
    },
    {
      q: "A patient's insurance has a $75 deductible. What does this mean?",
      options: ["The patient pays a fixed $75 copay for every visit", "The patient pays the first $75 of covered care before insurance begins to pay", "The insurance pays $75 of every bill", "The patient pays 75% of all charges"],
      answer: 1,
      why: "A deductible is the amount the patient pays before the insurance plan begins to pay for covered care."
    },
    {
      q: "A resting pulse rate of 52 beats per minute in an adult is called:",
      options: ["Tachycardia", "Bradycardia", "Hypertension", "Dyspnea"],
      answer: 1,
      why: "Bradycardia is a resting heart rate below 60 beats per minute."
    },
    {
      q: "Which practice is an example of surgical asepsis?",
      options: ["Cleaning the counter with a disinfectant wipe", "Wearing clean gloves to empty a trash can", "Sterilizing a surgical instrument before use", "Washing your hands after removing gloves"],
      answer: 2,
      why: "Surgical asepsis destroys all microorganisms, including spores. Sterilization is a surgical asepsis practice."
    },
    {
      q: "Before taking a routine blood pressure reading, what should the medical assistant do first?",
      options: ["Ask the patient to stand for 5 minutes", "Have the patient sit quietly for about 5 minutes", "Inflate the cuff to 300 mmHg", "Place the cuff over the patient's sleeve"],
      answer: 1,
      why: "Resting quietly for about 5 minutes helps avoid falsely high readings. The patient should sit with feet flat and back supported."
    },
    {
      q: "In the SOAP note format, what does the “A” stand for?",
      options: ["Action", "Assessment", "Allergies", "Administration"],
      answer: 1,
      why: "SOAP stands for Subjective, Objective, Assessment, Plan."
    },
    {
      q: "What is the correct way to dispose of a used needle?",
      options: ["Recap it carefully by hand", "Place it in a sharps container immediately", "Wrap it in paper and put it in the trash", "Set it on the counter until the exam ends"],
      answer: 1,
      why: "Never recap by hand. Place used sharps in a puncture-resistant sharps container immediately after use."
    },
    {
      q: "Which set of vital signs is within normal adult ranges?",
      options: ["Pulse 110, respirations 24, BP 150/95", "Pulse 78, respirations 16, BP 118/76", "Pulse 48, respirations 10, BP 90/60", "Pulse 95, respirations 22, BP 142/90"],
      answer: 1,
      why: "Pulse 78 (60–100), respirations 16 (12–20), and BP 118/76 (below 120/80) are all within normal adult ranges."
    }
  ]
});
