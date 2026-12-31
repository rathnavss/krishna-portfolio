import type { PulseEvent } from '../../types';

// Extra depth for four Health Professions events, merged over the base catalog
// entries in src/data/events/index.ts. Facts and timings follow the 2026-27 HOSA
// guidelines (the local digests and rating sheets in research/pdfs). Test-plan
// percentages are only used where the guideline publishes them.

export const DEEP_EVENT_DETAILS: Record<string, Partial<PulseEvent>> = {
  'clinical-laboratory-science': {
    summary:
      'The medical lab behind diagnosis: specimens, microscopy, blood banking, microbiology, urinalysis, clinical chemistry and infection control.',
    judgesScore: [
      'Round One test plan: clinical lab professions 8%, biological safety 12%, laboratory math 6%, hematology and hemostasis 14%, immunology 16%, urinalysis 8%, clinical chemistry 14%, clinical microbiology 14%, parasitology 8%',
      'Round Two skill rating sheets: hand hygiene and PPE, equipment assembly, labeling, specimen handling, aseptic technique, accuracy, calculations, waste disposal, cleanup and a final hand hygiene check',
      'Round Two skills: instrument identification 15 min · infection control and transmission-based precautions 5 min · microscope use 10 min · ABO grouping 6 min · blood film prep 5 min · blood film stain 10 min · urine physical exam 6 min · agar streak 5 min',
      'Final rank: Round One test score plus Round Two skill score. A tie goes to the higher test score. You need at least 70% on the combined skills (excluding the test and instrument ID) to earn an ILC award.',
      'Dress code: proper business attire, official HOSA uniform or occupational attire. Bonus points are awarded for proper dress.',
    ],
    timing: [
      { label: 'Round One', detail: '50 multiple-choice questions in 60 minutes in the Testing Center. There are no spoken time warnings.' },
      { label: 'Round Two', detail: 'Selected skill(s) from the list. The written scenario is the same for every competitor, and timing starts when the scenario is presented. Body fluids are simulated products.' },
      {
        label: 'Skill times',
        detail:
          'Instrument ID 15 min · Infection control 5 min · Microscope 10 min · ABO grouping 6 min · Blood smear prep 5 min · Blood smear stain 10 min · Urine physical exam 6 min · Agar streak 5 min',
      },
      { label: 'Combined with the test', detail: 'Skill I (instrument identification) may be given with the Round One test. If so, the skill time is added to the test time.' },
    ],
    materials: [
      'Photo ID for both rounds',
      'Two non-mechanical #2 pencils with eraser for the test',
      'Neon foam earplugs for noise control (optional, Round One only; earbuds are not allowed)',
      'Safety glasses or goggles, disposable gown, disposable non-latex gloves (2 pairs), full-face shield (or equivalent PPE) and disposable masks with ties or loops',
      'Proper business attire or official HOSA uniform for Round One; occupational attire for Round Two. HOSA staff provide the lab equipment and supplies listed in Appendix I.',
    ],
    skills: [
      'Name laboratory instruments and their purpose',
      'Use a microscope correctly from low power through oil immersion',
      'Perform ABO grouping and read agglutination accurately',
      'Prepare and stain a blood film, examine urine physically, and streak an agar plate',
      'Follow standard precautions, label specimens and dispose of waste correctly',
    ],
    commonMistakes: [
      'Using the coarse adjustment with the 40× or 100× objective and cracking the slide or losing the field of view.',
      'Dragging the 40× objective through the immersion oil when rotating to the oil-immersion lens.',
      'Forgetting to label the ABO slide with the patient\'s name, or using the same stirrer in both wells and mixing the sera.',
      'Skipping hand hygiene, PPE order or the final cleanup and hand hygiene check.',
      'Handling simulated body fluids casually: not using a biohazard container or returning contaminated supplies to storage.',
    ],
    deckIds: ['clinical-lab', 'medical-terminology'],
    examTopics: ['clinical-lab-nursing-specialty', 'medical-terminology', 'biotechnology'],
  },

  'dental-science': {
    summary:
      'Dental care from the chair side: the dental team, tooth morphology, pathology, radiology, instruments, patient seating, barriers, oral hygiene teaching, alginate impressions, asepsis and dental office emergencies.',
    judgesScore: [
      'Round One test plan: dental team, specialties and history 10%; dental anatomy and physiology 10%; dental pathology 10%; tooth morphology 10%; infection control and occupational health and safety 10%; chairside assisting and instruments (including restorative and laboratory materials) 30%; radiology 10%; medical emergencies in the dental office 10%',
      'Round Two skill rating sheets: patient identification and greeting, patient comfort and safety, correct instrument names and purposes, correct technique, asepsis and barrier use, patient teaching with understanding check, cleanup and hand hygiene',
      'Round Two skills: instrument ID 15 min · anesthetic syringe assembly and disassembly 7 min · seat, prepare and dismiss patient 10 min · surface barriers 7 min · brushing and flossing instruction 7 min · alginate impressions 7 min · ultrasonic cleaner 5 min · PPE donning and doffing 5 min',
      'Final rank: Round One test score plus Round Two skill score. A tie goes to the higher test score. You need at least 70% on the combined skills (excluding the test and instrument ID) to earn an ILC award.',
      'Dress code: proper business attire, official HOSA uniform or occupational attire. Bonus points are awarded for proper dress.',
    ],
    timing: [
      { label: 'Round One', detail: '50 multiple-choice questions in 60 minutes in the Testing Center. There are no spoken time warnings.' },
      { label: 'Round Two', detail: 'Selected skill(s). The written scenario is the same for every competitor, and timing starts when the scenario is presented. Body fluids are simulated products.' },
      {
        label: 'Skill times',
        detail:
          'Instrument ID 15 min · Anesthetic syringe 7 min · Seat, prepare and dismiss patient 10 min · Surface barriers 7 min · Brushing and flossing teaching 7 min · Alginate impressions 7 min · Ultrasonic cleaner 5 min · PPE donning and doffing 5 min',
      },
      { label: 'Combined with the test', detail: 'Skill I (dental instrument identification) may be given with the Round One test. If so, the skill time is added to the test time.' },
    ],
    materials: [
      'Photo ID for both rounds',
      'Two non-mechanical #2 pencils with eraser for the test',
      'Neon foam earplugs for noise control (optional, Round One only; earbuds are not allowed)',
      'Disposable non-latex gloves and utility gloves (2 pairs), disposable mask and gown, protective eyewear',
      'Proper business attire or official HOSA uniform for Round One; occupational attire for Round Two. HOSA staff provide the dental models, instruments and supplies listed in Appendix I.',
    ],
    skills: [
      'Identify dental instruments by name and purpose',
      'Assemble and disassemble an aspirating anesthetic syringe safely',
      'Seat, prepare and dismiss a patient for a periodic oral evaluation',
      'Teach brushing and flossing with a toothbrush and demonstration model',
      'Place and remove surface barriers, handle alginate impressions, operate an ultrasonic cleaner and don/doff PPE correctly',
    ],
    commonMistakes: [
      'Naming an instrument but not its purpose; the rating sheet asks for both.',
      'Rushing the patient greeting, identification or explanation of treatment before seating.',
      'Moving the dental chair without warning the patient, or failing to lower it upright with the reset button before dismissal.',
      'Forgetting to ask the patient whether they understand the brushing and flossing instructions.',
      'Touching the outside of PPE or barriers, or skipping hand hygiene before donning and after removing PPE.',
    ],
    deckIds: ['dental', 'medical-terminology'],
    examTopics: ['informatics-dental-rehab', 'medical-terminology'],
  },

  'nursing-assisting': {
    summary:
      'Patient care basics: hygiene, safety, infection control, mobility, vital signs, unoccupied and occupied bed making, admission, transfers and ostomy care.',
    judgesScore: [
      'Round One test plan: nursing assistant roles and responsibilities 6%, anatomy and physiology 20%, infection control and safety 14%, communication and culture 10%, providing and reporting care 30%, disabilities and disorders 20%',
      'Round Two skill rating sheets: hand hygiene, patient identification, privacy, explanation, body mechanics, standard precautions, correct technique, patient comfort, observation and reporting, documentation, cleanup and a final hand hygiene check',
      'Round Two skills: handwashing 3 min · donning and doffing full PPE 4 min · unoccupied bed 8 min · occupied bed 10 min · admitting a patient 8 min · bed-to-chair transfer 4 min · TPR and blood pressure 10 min · ostomy care 8 min',
      'Final rank: Round One test score plus Round Two skill score. A tie goes to the higher test score. You need at least 70% on the combined skills to earn an ILC award.',
      'Dress code: proper business attire, official HOSA uniform or occupational attire. Bonus points are awarded for proper dress.',
    ],
    timing: [
      { label: 'Round One', detail: '50 multiple-choice questions in 60 minutes in the Testing Center. There are no spoken time warnings.' },
      { label: 'Round Two', detail: 'Selected skill(s). The written scenario is the same for every competitor, and timing starts when the scenario is presented. Body fluids are simulated products.' },
      {
        label: 'Skill times',
        detail:
          'Handwashing 3 min · PPE donning and doffing 4 min · Unoccupied bed 8 min · Occupied bed 10 min · Admitting a patient 8 min · Bed-to-chair transfer 4 min · TPR and blood pressure 10 min · Ostomy care 8 min',
      },
      { label: 'Vital signs note', detail: 'A manual watch with a second hand is required for the vital signs skill. Smartwatches are not allowed.' },
    ],
    materials: [
      'Photo ID for both rounds',
      'Two non-mechanical #2 pencils with eraser for the test',
      'Neon foam earplugs for noise control (optional, Round One only; earbuds are not allowed)',
      'A manual watch with a second hand for the vital signs skill (no smartwatches)',
      'Barrier devices: non-latex gloves, gown, goggles or safety glasses, mask. A gait belt is provided by HOSA, or you may bring your own.',
      'Proper business attire or official HOSA uniform for Round One; occupational attire for Round Two. HOSA staff provide the bed, linens, equipment and supplies listed in Appendix I.',
    ],
    skills: [
      'Perform hand hygiene and don and doff a full set of PPE in the correct order',
      'Make an unoccupied and an occupied bed while keeping the patient covered and safe',
      'Admit a patient and explain care in clear, respectful language',
      'Transfer a patient from bed to chair with good body mechanics and a gait belt',
      'Measure and record TPR and blood pressure, and provide ostomy care with dignity',
    ],
    commonMistakes: [
      'Raising the bed before locking the wheels, or leaving the bed high instead of lowering it before leaving the patient.',
      'Not identifying the patient or explaining the procedure before touching the patient or the bed.',
      'Removing gloves or PPE in the wrong order, or touching the outside of contaminated items.',
      'Exposing the patient while changing linens, or forgetting the bath blanket during occupied bed making.',
      'Forgetting the before-leaving checks: call light within reach, side rails and bed height, patient alignment, and reporting changes to the nurse.',
    ],
    deckIds: ['nursing-care', 'medical-terminology'],
    examTopics: ['clinical-lab-nursing-specialty', 'medical-terminology', 'medical-assisting'],
  },

  'pharmacy-science': {
    summary:
      'Medications, prescriptions and the pharmacy workflow: pharmacy law and safety, terminology, dosage forms, sterile and non-sterile compounding, calculations, controlled substances and patient counseling.',
    judgesScore: [
      'Round One test plan: pharmacy practice history and settings 4%; pharmacy law, ethics, safety and infection control 10%; pharmacy terminology and abbreviations 10%; dosage formulations and administration routes 10%; sterile and non-sterile compounding 10%; concentration and dilutions 10%; disorders and treatments 46%',
      'Round Two skill rating sheets: accuracy of prescription checks and DEA validation, calculations shown, aseptic technique, labeling, waste disposal, patient screening and communication, garbing and hand hygiene',
      'Round Two skills: instrument and equipment identification 15 min · controlled substance prescription and DEA number check 6 min · withdrawing liquid from a vial 15 min · compounding an oral suspension 15 min · patient screening for pharmacist consultation 4 min · filling a prescription 5 min · aseptic garbing, hand washing and gloving 10 min',
      'Final rank: Round One test score plus Round Two skill score. A tie goes to the higher test score. You need at least 70% on the combined skills (excluding the test and identifying equipment) to earn an ILC award.',
      'Dress code: proper business attire, official HOSA uniform or occupational attire. Bonus points are awarded for proper dress.',
    ],
    timing: [
      { label: 'Round One', detail: '50 multiple-choice questions in 60 minutes in the Testing Center. There are no spoken time warnings. HOSA provides a basic handheld calculator; graphing calculators are not allowed.' },
      { label: 'Round Two', detail: 'Selected skill(s). The written scenario is the same for every competitor, and timing starts when the scenario is presented. Medications and body fluids are simulated products.' },
      {
        label: 'Skill times',
        detail:
          'Instrument and equipment ID 15 min · Controlled substance prescription and DEA check 6 min · Withdraw liquid from a vial 15 min · Oral suspension 15 min · Patient screening 4 min · Fill a prescription 5 min · Aseptic garbing and gloving 10 min',
      },
      { label: 'Combined with the test', detail: 'Skill I (instrument and equipment identification) may be given with the Round One test. If so, the skill time is added to the test time.' },
    ],
    materials: [
      'Photo ID for both rounds',
      'Two non-mechanical #2 pencils with eraser for the test',
      'Neon foam earplugs for noise control (optional, Round One only; earbuds are not allowed)',
      'Ink pen, shoe covers, face mask, hair cover and beard cover if appropriate, and a hair tie for long hair',
      'Non-shedding gown with snug-fitting cuffs, eye shields or goggles, and sterile powder-free latex-free gloves',
      'Proper business attire or official HOSA uniform for Round One; occupational attire for Round Two. HOSA staff provide the pharmacy equipment and simulated medications in Appendix I.',
    ],
    skills: [
      'Read a prescription and list its required elements',
      'Validate a DEA number using the five-step check-digit method',
      'Calculate quantities, concentrations and dilutions and show your work',
      'Withdraw liquid from a vial aseptically and check the syringe for bubbles',
      'Compound and label an oral suspension, screen a patient for consultation and follow garbing and hand hygiene rules',
    ],
    commonMistakes: [
      'Accepting a DEA number without showing the check-digit work or checking the two letters against the registrant type.',
      'Missing one of the five required prescription elements or ignoring a dangerous abbreviation from the Joint Commission Do Not Use list.',
      'Touching the needle tip or plunger shaft during vial withdrawal, or forgetting to push air into the vial before withdrawing.',
      'Leaving air bubbles in the syringe or failing to have the judge verify the medication and volume before labeling.',
      'Skipping hand hygiene or garbing steps, or failing to label the compound with the required information and beyond-use date.',
    ],
    deckIds: ['pharmacology', 'medical-math'],
    examTopics: ['nutrition-pharmacology', 'medical-math', 'medical-terminology'],
  },
};
