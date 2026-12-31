// HOSA Medical Assisting mock exam bank: 130 original questions.
// 60 base items, plus 15 in round 3 (professionalism +4, communication +4, physical examinations +3, office procedures +2, legal and ethical +1, anatomy and terminology +1), plus 35 in round 6.
// Round 6 adds 35 items so every blueprint topic has 10: professionalism +3, communication +2, anatomy/physiology/terminology +3, legal and ethical +3, office procedures +2, insurance and coding +4, infection control +4, specimens +4, diagnostic testing +4, clinical procedures and equipment +4, physical examinations +2.
// Round 7 adds 20 items, 2 in each of ten topics (communication, anatomy/physiology/terminology, legal and ethical, office procedures, insurance and coding, infection control, specimens, diagnostic testing, clinical procedures and equipment, physical examinations).
// Source basis: 2026–27 HOSA Medical Assisting event guidelines and standard medical assisting course content. These are original practice items, not official HOSA questions.
STUDY_DATA.examBanks["medical-assisting"] = [
  {
    topic: "Professionalism",
    q: "A coworker asks a medical assistant to give a medication that is outside the assistant's training and state scope of practice. What is the best response?",
    options: ["Give it if the coworker stays in the room to supervise", "Ask another medical assistant to give it instead", "Give it now and document it later in the chart", "Refuse, explain the scope-of-practice limit, and tell the provider or office manager"],
    answer: 3,
    why: "A medical assistant must work within state law, training, and employer policy. Giving a medication outside that scope is unsafe and can lead to discipline or legal liability, even with supervision."
  },
  {
    topic: "Professionalism",
    q: "Which behavior best shows strong work ethic and professionalism at the start of a shift?",
    options: ["Arrive early, review the schedule, and tell the supervisor if a delay is likely", "Clock in on time and handle personal tasks for the first 15 minutes", "Share patient updates with friends in the waiting room", "Skip hand hygiene when the previous shift was busy"],
    answer: 0,
    why: "Reliability includes punctuality, preparation, and speaking up early about problems. Personal tasks, sharing patient information, and skipping hand hygiene all harm patients or the team."
  },
  {
    topic: "Professionalism",
    q: "A patient angrily says they have been waiting for over an hour. Which response best shows professionalism?",
    options: ["I am sorry for the wait. Let me check where things stand and give you a clear update.", "Other offices are slower, so you should be glad you are here.", "That is not my problem. I only schedule appointments.", "Please calm down. You are making the other patients uncomfortable."],
    answer: 0,
    why: "A professional response acknowledges the patient's experience, takes action, and communicates clearly. Arguing, blaming, and telling a patient to calm down increase tension."
  },
  {
    topic: "Communication",
    q: "An older patient has trouble hearing. Which approach best supports clear communication?",
    options: ["Speak clearly at a normal pace in a quiet area, face the patient, and confirm understanding", "Shout from the doorway while looking at the chart", "Hand the patient a small-print English handout and leave", "Speak only to the family and avoid the patient"],
    answer: 0,
    why: "Hearing is easier in a quiet space when the speaker faces the patient and speaks clearly without shouting. Confirming understanding checks that the message was received."
  },
  {
    topic: "Communication",
    q: "Which reply is the best example of active listening and therapeutic communication?",
    options: ["You should not feel that way.", "So you are worried the dizziness will make you fall at home. Tell me more about when it happens.", "Many patients have dizziness, so it is probably not serious.", "Let's talk about something happier while I take your blood pressure."],
    answer: 1,
    why: "Restating the patient's concern and asking for more detail shows you heard them and invites them to explain. Dismissing the concern or changing the subject blocks communication."
  },
  {
    topic: "Communication",
    q: "A caller asks for a neighbor's test results and says, 'I am sure she would not mind.' What should the medical assistant do?",
    options: ["Read the results because the caller knows the patient", "Ask the caller to confirm the neighbor's address, then share the results", "Politely decline, verify the caller's identity only if policy allows, and follow privacy rules", "Leave the results on the caller's voicemail"],
    answer: 2,
    why: "Test results are protected health information. The assistant must verify that the caller is authorized to receive them and must not share them based on a personal request."
  },
  {
    topic: "Communication",
    q: "A patient with limited English needs to learn how to care for a new dressing. What is the best approach?",
    options: ["Use a qualified medical interpreter, speak in short sentences, and confirm understanding with teach-back", "Ask the patient's young child to translate all the medical details", "Speak louder in English and repeat the same words", "Give an English handout and assume the patient understands"],
    answer: 0,
    why: "A qualified interpreter supports accurate communication, and teach-back confirms that the patient can explain the care in their own words. Children should not be used as medical interpreters."
  },
  {
    topic: "Anatomy, physiology & terminology",
    q: "Which term describes a structure closer to the point where a limb attaches to the trunk?",
    options: ["Distal", "Lateral", "Superficial", "Proximal"],
    answer: 3,
    why: "Proximal means closer to the point of attachment or the trunk. Distal means farther away, as the wrist is distal to the elbow."
  },
  {
    topic: "Anatomy, physiology & terminology",
    q: "A patient says the pain is at the wrist. In anatomical terms, the wrist is ___ to the elbow.",
    options: ["Proximal", "Superior", "Distal", "Medial"],
    answer: 2,
    why: "The wrist is farther from the trunk and from the elbow's point of attachment, so it is distal to the elbow. Proximal means closer to the trunk."
  },
  {
    topic: "Anatomy, physiology & terminology",
    q: "Which body cavity contains the heart, lungs, and esophagus?",
    options: ["Abdominal cavity", "Cranial cavity", "Pelvic cavity", "Thoracic cavity"],
    answer: 3,
    why: "The thoracic cavity is the chest cavity and contains the heart, lungs, and esophagus. The abdominal and pelvic cavities are below the diaphragm."
  },
  {
    topic: "Anatomy, physiology & terminology",
    q: "Which blood vessels carry blood away from the heart?",
    options: ["Veins", "Capillaries", "Arteries", "Venules"],
    answer: 2,
    why: "Arteries carry blood away from the heart. Veins return blood toward the heart, and capillaries are the tiny exchange vessels between them."
  },
  {
    topic: "Anatomy, physiology & terminology",
    q: "In medical terminology, which combining form means kidney?",
    options: ["hepat/o", "nephr/o", "cardi/o", "gastr/o"],
    answer: 1,
    why: "nephr/o means kidney, as in nephrology. hepat/o means liver, cardi/o means heart, and gastr/o means stomach."
  },
  {
    topic: "Anatomy, physiology & terminology",
    q: "In the term bradycardia, what does the prefix brady- mean?",
    options: ["Fast", "Irregular", "Slow", "Absent"],
    answer: 2,
    why: "brady- means slow, so bradycardia is a slow heart rate. tachy- means fast, as in tachycardia."
  },
  {
    topic: "Legal & ethical issues",
    q: "A 15-year-old arrives for a minor procedure without a parent. What should the medical assistant do first?",
    options: ["Ask the patient to sign the consent form and proceed", "Refuse to let the patient speak with the provider", "Ask another patient in the waiting room to witness the consent", "Check office policy and state law on minor consent, then contact the provider or guardian as required"],
    answer: 3,
    why: "Consent for a minor depends on state law and procedure type. The assistant should follow policy and get the provider or guardian involved rather than deciding alone."
  },
  {
    topic: "Legal & ethical issues",
    q: "While searching for another patient's file, a medical assistant opens the electronic chart of a famous local athlete. What is the best action?",
    options: ["Read it quickly to see why the athlete was seen", "Share the information with coworkers at lunch", "Close the record without reading further and access it only if needed for assigned care", "Take a photo of the screen to show friends"],
    answer: 2,
    why: "Access must be limited to patients the assistant is caring for. Looking at a record out of curiosity violates privacy rules and can lead to discipline."
  },
  {
    topic: "Legal & ethical issues",
    q: "What is the main purpose of informed consent?",
    options: ["To protect the clinic from every possible lawsuit", "To confirm that the patient understands the procedure, risks, benefits, and alternatives and agrees voluntarily", "To transfer the provider's duties to the medical assistant", "To guarantee that the procedure will succeed"],
    answer: 1,
    why: "Informed consent is an ongoing process of clear communication and voluntary agreement. It does not guarantee outcomes or transfer the provider's responsibilities."
  },
  {
    topic: "Legal & ethical issues",
    q: "Which action is an example of invasion of privacy?",
    options: ["Giving a patient a qualified interpreter for a visit", "Discussing a patient's diagnosis in a public elevator where others can hear", "Documenting a patient's vital signs in the medical record", "Asking the patient to verify their name and date of birth"],
    answer: 1,
    why: "Patients have a right to keep their health information private. Discussing a diagnosis in a public place exposes protected information to people with no need to know."
  },
  {
    topic: "Legal & ethical issues",
    q: "A competent adult patient refuses a blood draw. What should the medical assistant do?",
    options: ["Hold the patient's arm and draw the blood anyway", "Tell the patient they cannot see the provider unless they agree", "Respect the refusal, notify the provider, and document the refusal and who was told", "Ask another medical assistant to force the test"],
    answer: 2,
    why: "A competent adult can refuse treatment. The assistant should honor that right, inform the provider, and document the conversation without pressure or restraint."
  },
  {
    topic: "Legal & ethical issues",
    q: "Which action is a breach of patient confidentiality?",
    options: ["Sharing a patient's test result with the provider who ordered it", "Sending records to a specialist after the patient signs a valid authorization", "Posting a photo of a patient's chart on a private social media page with the name covered", "Giving a verbal report to the oncoming nurse at shift change"],
    answer: 2,
    why: "Posting patient information online is a privacy breach even if the name is covered or the page is private. The other actions are allowed when done for treatment or with proper authorization."
  },
  {
    topic: "Office procedures",
    q: "A patient calls the office reporting chest pain and shortness of breath. What should the medical assistant do first?",
    options: ["Schedule a routine appointment for next week", "Place the caller on hold for 10 minutes while pulling the chart", "Tell the patient to drive to the office right away", "Follow the emergency protocol: keep the patient on the line, activate emergency help, and notify the provider immediately"],
    answer: 3,
    why: "Chest pain with shortness of breath is a medical emergency. The assistant should follow the office emergency plan at once, not schedule a routine visit or give unsafe directions."
  },
  {
    topic: "Office procedures",
    q: "Which scheduling practice best helps a busy clinic reduce gaps and long delays?",
    options: ["Double-book every slot without any triage", "Group similar visit types and keep buffer time for urgent visits", "Schedule only new patients and stop following up with established patients", "Let patients pick times without recording the reason for the visit"],
    answer: 1,
    why: "Grouping similar visits improves flow, and buffer time leaves room for urgent needs. Booking every slot with no triage tends to create long waits."
  },
  {
    topic: "Office procedures",
    q: "A medical assistant notices that the supply of glove boxes has reached the reorder point. What should the assistant do?",
    options: ["Wait until the supply is completely gone before telling anyone", "Borrow gloves from another office without telling the manager", "Throw away the empty boxes and ignore the stock level", "Notify the person responsible for ordering and record the item and quantity needed"],
    answer: 3,
    why: "The reorder point is the stock level that signals it is time to order more. Reporting the item and quantity helps prevent a shortage without interrupting patient care."
  },
  {
    topic: "Office procedures",
    q: "A letter marked 'confidential' arrives at the front desk for a patient. What is the best action?",
    options: ["Leave it on the counter where all patients can see it", "Open it and read the contents aloud to the office", "Route it according to office policy without sharing its contents, such as placing it with the patient's records for the provider", "Hand it to another patient with the same last name"],
    answer: 2,
    why: "Confidential mail should be handled only by staff who need it, following office policy. Reading it aloud, leaving it visible, or giving it to the wrong person can expose private information."
  },
  {
    topic: "Office procedures",
    q: "Which entry is the best example of objective charting?",
    options: ["Patient is anxious and difficult.", "Patient states, 'I feel dizzy.'", "Blood pressure 118/76 mmHg; pulse 82 beats per minute.", "Patient probably did not take the medicine."],
    answer: 2,
    why: "Objective charting records measurable or observed facts, such as vital signs. 'Anxious and difficult' and 'probably' are opinions, and the patient's quote is subjective data."
  },
  {
    topic: "Office procedures",
    q: "Before placing a patient in an examination room, which action should the medical assistant take?",
    options: ["Identify the patient with two identifiers, verify the reason for the visit and provider, and note allergies", "Ask only for the last name and skip allergy review", "Place the patient in any open room without checking identity", "Collect payment before checking who the patient is"],
    answer: 0,
    why: "Verifying identity with two identifiers, confirming the visit details, and checking allergies prevent wrong-patient care and reactions. Payment never comes before safe identification."
  },
  {
    topic: "Insurance & coding",
    q: "A covered service costs $1,000. The patient has a $500 deductible, has already met $300 of it, and has 20% coinsurance. Ignoring copays, how much does the patient pay?",
    options: ["$200", "$300", "$500", "$360"],
    answer: 3,
    why: "The patient pays the remaining $200 of the deductible, then 20% of the remaining $800 ($160). Total patient cost = $200 + $160 = $360."
  },
  {
    topic: "Insurance & coding",
    q: "What does a copayment mean in a health insurance plan?",
    options: ["A fixed dollar amount the patient pays for a covered service", "The total amount the patient pays before insurance begins to pay", "The percentage of a charge the patient pays after meeting the deductible", "The monthly amount paid to keep the policy active"],
    answer: 0,
    why: "A copay is a set dollar amount for a visit or service, such as $25 for an office visit. The deductible, coinsurance, and premium are different terms."
  },
  {
    topic: "Insurance & coding",
    q: "Which code set describes diagnoses and the reason for a patient's visit?",
    options: ["CPT", "HCPCS Level II", "NDC", "ICD-10-CM"],
    answer: 3,
    why: "ICD-10-CM codes describe diagnoses and reasons for the visit. CPT codes describe procedures and services, and NDC identifies drugs."
  },
  {
    topic: "Insurance & coding",
    q: "Which code set describes medical procedures and services for billing?",
    options: ["ICD-10-CM", "NDC", "CPT", "DRG"],
    answer: 2,
    why: "Current Procedural Terminology (CPT) codes describe procedures and services. ICD-10-CM codes describe diagnoses."
  },
  {
    topic: "Insurance & coding",
    q: "An insurer denies a claim because prior authorization was not obtained for an MRI. What is the best explanation?",
    options: ["MRI scans are never covered by insurance plans", "The plan required approval before the service, so the claim may be denied unless a retroactive approval or appeal is allowed", "The patient automatically owes nothing when a claim is denied", "CPT codes are not used for MRI scans"],
    answer: 1,
    why: "Prior authorization means the plan must approve certain services in advance. Missing that step can cause a denial, and the office may need to request retroactive approval or file an appeal."
  },
  {
    topic: "Insurance & coding",
    q: "Which is an example of health care fraud rather than a simple billing error?",
    options: ["Correcting a typing mistake in a patient's address", "Billing for a service that was never provided", "Submitting a claim before the filing deadline", "Verifying a patient's insurance eligibility before the visit"],
    answer: 1,
    why: "Fraud is intentional deception for gain, such as billing for care that was not given. Fixing a typo, filing on time, and checking eligibility are proper office tasks."
  },
  {
    topic: "Infection control",
    q: "A patient is placed in airborne precautions for suspected tuberculosis. Which PPE is required when entering the room?",
    options: ["A surgical mask only", "Gloves only", "No PPE if the door is closed", "A fit-tested N95 or higher respirator, plus standard PPE as indicated"],
    answer: 3,
    why: "Airborne precautions require a fit-tested N95 or higher respirator to protect against small droplet nuclei. Standard precautions such as gloves may also be needed based on the task."
  },
  {
    topic: "Infection control",
    q: "Which sequence follows the recommended order for removing contaminated PPE, followed by hand hygiene?",
    options: ["Gloves, then goggles or face shield, then gown, then mask or respirator", "Mask or respirator, then gloves, then gown, then goggles", "Gown, then mask, then gloves, then goggles", "Goggles, then gown, then mask, then gloves, then gloves again"],
    answer: 0,
    why: "Gloves are removed first because they are usually the most contaminated, and the respirator or mask is removed last. Hand hygiene follows, and staff should follow their facility's specific policy."
  },
  {
    topic: "Infection control",
    q: "Which action is an example of medical asepsis rather than surgical asepsis?",
    options: ["Sterilizing instruments in an autoclave", "Performing a surgical hand scrub", "Cleaning a counter with an approved disinfectant", "Maintaining a sterile field during a procedure"],
    answer: 2,
    why: "Medical asepsis reduces pathogens in the everyday environment, such as cleaning and disinfecting surfaces. Sterilization, surgical scrubs, and sterile fields are surgical asepsis practices."
  },
  {
    topic: "Infection control",
    q: "A medical assistant has a small cut on one hand and will assist with a blood draw. What should the assistant do?",
    options: ["Cover the cut with a waterproof dressing and wear gloves, following exposure-control policy", "Wash the hands and work without gloves", "Put on gloves without covering the cut", "Ask the patient to hold the supplies instead"],
    answer: 0,
    why: "Open skin can let germs enter or leave the assistant's body. A waterproof dressing and gloves protect both the assistant and the patient; the cut should be reported if required by policy."
  },
  {
    topic: "Infection control",
    q: "Which patient needs contact precautions in addition to standard precautions?",
    options: ["A patient with suspected pulmonary tuberculosis", "A patient with a Clostridioides difficile infection", "A patient with measles", "A patient with a mild common cold"],
    answer: 1,
    why: "C. difficile spreads mainly by contact with contaminated hands or surfaces, so contact precautions are used. Tuberculosis and measles need airborne precautions."
  },
  {
    topic: "Infection control",
    q: "A chemical splashes into a medical assistant's eye. What should the assistant do first?",
    options: ["Go to the eyewash station and flush the eye as required by policy, then notify the supervisor and seek care", "Rub the eye with a gloved finger", "Finish the current procedure before doing anything", "Put medicated ointment in the eye and keep working"],
    answer: 0,
    why: "Immediate, prolonged flushing at an eyewash station is the first step for a chemical eye splash. Then the assistant should report the exposure and get medical care according to policy."
  },
  {
    topic: "Specimens",
    q: "A patient brings a urine sample from home in a cup with no label. What should the medical assistant do?",
    options: ["Accept it and write the patient's name on the cup", "Do not process it; explain that a properly collected and labeled specimen is needed, following office policy", "Pour it into a clean cup and label it with the room number", "Test it first and label it only if the results are abnormal"],
    answer: 1,
    why: "An unlabeled specimen cannot be confirmed as belonging to the patient, so it should not be processed. The assistant should follow policy and obtain a correctly collected and labeled sample."
  },
  {
    topic: "Specimens",
    q: "Which instruction is correct for a clean-catch midstream urine specimen?",
    options: ["Collect the first stream of urine directly in the cup", "Collect at any time without cleaning the area", "Collect urine over a full 24-hour period", "Clean the area, void a little into the toilet, collect the middle portion, finish in the toilet, then cap and label per policy"],
    answer: 3,
    why: "A midstream clean-catch sample reduces contamination from the skin. The first and last parts of the stream go into the toilet, and only the middle portion is collected."
  },
  {
    topic: "Specimens",
    q: "After drawing a blood sample, which action is most important?",
    options: ["Shake the tubes hard to mix the blood quickly", "Leave the tubes on the desk and label them at the end of the day", "Store the tubes at room temperature for 48 hours", "Label the tubes at the patient's side with the required identifiers and send them promptly with proper handling"],
    answer: 3,
    why: "Specimens must be labeled with the patient's information at the time of collection and handled as required for the test. Shaking hemolyzes blood, delayed labeling invites errors, and improper storage can ruin the sample."
  },
  {
    topic: "Specimens",
    q: "A medical assistant is preparing to draw blood from a patient who has fainted during past draws. What is the best action?",
    options: ["Have the patient stand with the knees locked", "Draw the blood in a chair without any special steps", "Have the patient lie down or recline safely, explain the procedure, and watch for signs of fainting", "Ask the patient to hyperventilate before the draw"],
    answer: 2,
    why: "Lying or reclining reduces the risk of injury if the patient faints. The assistant should explain the steps, watch the patient, and be ready to stop and help if symptoms begin."
  },
  {
    topic: "Specimens",
    q: "A patient is asked to collect a sputum specimen for tuberculosis testing. Which instruction is best?",
    options: ["Collect saliva from the mouth only", "Rinse the mouth with water, cough deeply, and collect the sputum in an approved container", "Collect a 24-hour urine sample instead", "Swab the inside of the nose with a dry swab"],
    answer: 1,
    why: "Sputum comes from deep in the lungs, not saliva. Rinsing with water and coughing deeply helps collect a usable sample, and the container should be handled per policy."
  },
  {
    topic: "Specimens",
    q: "Which action is correct when handling any blood specimen?",
    options: ["Wear gloves, follow standard precautions, and treat every specimen as potentially infectious", "Use bare hands if the patient looks healthy", "Blow on the tube to help the blood clot faster", "Recap needles and carry tubes in an open hand"],
    answer: 0,
    why: "Standard precautions apply to all blood because any patient could carry an infection. Gloves and safe handling protect the assistant, and needles must never be recapped by hand."
  },
  {
    topic: "Diagnostic testing",
    q: "During an electrocardiogram, where is electrode V1 normally placed?",
    options: ["At the fourth intercostal space at the right sternal border", "At the left lower rib cage in the midclavicular line", "On the left upper arm", "On the right thigh"],
    answer: 0,
    why: "V1 goes at the fourth intercostal space at the right sternal border, and V2 goes at the same level on the left. Leads V1 through V6 move across the chest toward the left side."
  },
  {
    topic: "Diagnostic testing",
    q: "What should the medical assistant do before applying ECG electrodes to get an accurate tracing?",
    options: ["Apply the electrodes over thick chest hair without any preparation", "Clean and dry the skin, clip hair if needed, and place electrodes at the correct sites", "Place the electrodes over the patient's clothing", "Ask the patient to hold their breath for the entire test"],
    answer: 1,
    why: "Oils, sweat, and hair can raise resistance and create a poor tracing. Skin preparation and correct placement improve contact, while the patient should breathe normally and stay still."
  },
  {
    topic: "Diagnostic testing",
    q: "A urine dipstick is positive for glucose. What does this finding most likely suggest?",
    options: ["Dehydration only", "Glucose is present in the urine, which may occur with diabetes", "A urinary tract infection only", "Kidney stones"],
    answer: 1,
    why: "Glucose in the urine can happen when blood glucose is high, as in diabetes. The assistant should report the result to the provider, who will interpret it with the patient's history and other tests."
  },
  {
    topic: "Diagnostic testing",
    q: "A patient is scheduled for a guaiac fecal occult blood test. Which instruction should the medical assistant give?",
    options: ["Follow the lab's diet and medicine restrictions, such as avoiding red meat, vitamin C, and certain NSAIDs for the required period before collecting the sample", "Eat a large steak and take vitamin C before the test", "Collect only clear water in the container", "Ignore all food and medicine restrictions because none affect the test"],
    answer: 0,
    why: "Guaiac tests can react to red meat, vitamin C, and some medicines, causing false results. The patient should follow the exact restrictions supplied by the lab."
  },
  {
    topic: "Diagnostic testing",
    q: "A patient is scheduled for a fasting blood glucose test. Which statement shows correct understanding?",
    options: ["I can eat a full breakfast before the test.", "I can drink orange juice before the test.", "Fasting means I only need to skip dinner the night before.", "I should avoid food and most drinks, except small sips of water, for the required time before the test."],
    answer: 3,
    why: "Fasting means taking in no calories for the required time, usually overnight. Small sips of water are generally allowed, but juice, coffee with sugar, and food can change the result."
  },
  {
    topic: "Diagnostic testing",
    q: "Which test is used to check visual acuity?",
    options: ["Otoscopy", "Tympanometry", "Snellen chart", "Spirometry"],
    answer: 2,
    why: "The Snellen chart measures how clearly a person sees letters at a set distance. Otoscopy looks at the ear canal and eardrum, tympanometry checks middle-ear function, and spirometry measures lung function."
  },
  {
    topic: "Clinical procedures & equipment",
    q: "Which needle angle is usually used for an intramuscular injection?",
    options: ["5 to 15 degrees", "25 degrees", "45 degrees", "90 degrees"],
    answer: 3,
    why: "An intramuscular injection goes deep into muscle, so the needle is usually inserted at a 90-degree angle. A 5- to 15-degree angle is used for intradermal injections, and 45 degrees is common for subcutaneous injections."
  },
  {
    topic: "Clinical procedures & equipment",
    q: "Which site is preferred for a subcutaneous injection?",
    options: ["The deltoid muscle", "Fatty tissue of the abdomen or upper arm", "The inner forearm dermis", "The dorsogluteal muscle"],
    answer: 1,
    why: "Subcutaneous injections go into fatty tissue beneath the skin, such as the abdomen or upper arm. The deltoid and dorsogluteal are intramuscular sites, and the inner forearm dermis is used for intradermal tests."
  },
  {
    topic: "Clinical procedures & equipment",
    q: "While setting up a sterile field, a medical assistant sees a sterile gauze pad touch the edge of the table. What should the assistant do?",
    options: ["Use the gauze anyway because most of it is still on the field", "Wipe the gauze with a tissue and continue", "Put the gauze back into its package for later", "Consider the gauze contaminated and replace it with a new sterile piece"],
    answer: 3,
    why: "The edge of the table is not considered sterile, so the gauze is no longer sterile. It must be replaced to protect the patient from infection."
  },
  {
    topic: "Clinical procedures & equipment",
    q: "When cleansing a wound, which direction is correct?",
    options: ["Clean from the least contaminated area toward the most contaminated area, using sterile technique as ordered", "Clean from the most contaminated area toward the least contaminated area", "Touch the sterile dressing with bare fingers before applying it", "Reuse the old dressing if it looks clean"],
    answer: 0,
    why: "Cleaning from clean to dirty moves germs away from the cleaner tissue and reduces the chance of spreading infection. Sterile supplies and proper disposal are also required."
  },
  {
    topic: "Clinical procedures & equipment",
    q: "Which information must be checked before administering any medication?",
    options: ["The order, patient identifiers, drug, dose, route, time, and allergies", "Only the patient's room number", "Just the color of the pill", "Whether the patient is hungry"],
    answer: 0,
    why: "Safe medication administration checks the order and the rights of medication administration, confirms the patient with two identifiers, and reviews allergies. Room number and pill color are not reliable identifiers."
  },
  {
    topic: "Clinical procedures & equipment",
    q: "A patient feels faint during a venipuncture. What is the best action?",
    options: ["Continue the draw and ignore the symptom", "Stop the procedure, remove the tourniquet and needle safely if indicated, help the patient lie down, and call for help", "Shake the patient and tell them to breathe faster", "Sit the patient upright quickly and finish the draw"],
    answer: 1,
    why: "Safety comes first when a patient feels faint. Stopping the procedure, removing the tourniquet, helping the patient lie down safely, and getting help reduce the risk of injury."
  },
  {
    topic: "Physical examinations",
    q: "Which position is commonly used for a pelvic or vaginal examination?",
    options: ["Dorsal recumbent", "Sims", "Trendelenburg", "Lithotomy"],
    answer: 3,
    why: "In the lithotomy position, the patient lies on their back with hips and knees flexed and feet supported in stirrups. It gives the provider clear access for a pelvic exam."
  },
  {
    topic: "Physical examinations",
    q: "A medical assistant is preparing a patient for a physical examination. Which action is appropriate?",
    options: ["Ask the patient to undress before explaining the exam, then leave without instructions", "Provide privacy, a gown, clear instructions about what to remove and how to drape, and place the call light within reach", "Leave the exam room door open so staff can see the patient", "Keep the patient in street clothes for every type of exam"],
    answer: 1,
    why: "Patients need privacy, clear instructions, and a way to call for help. Explaining what to remove and how to drape helps the patient feel prepared and respected."
  },
  {
    topic: "Physical examinations",
    q: "A provider is about to examine a patient's painful knee. Which position is best for the assistant to help the patient into?",
    options: ["Supine or seated with the knee supported and able to flex", "Lithotomy position with both feet in stirrups", "Prone with the lower leg hanging off the end of the table", "Standing on one foot without support"],
    answer: 0,
    why: "A supine or seated position with the knee supported lets the provider inspect and move the knee safely. Lithotomy is for pelvic exams, and unsupported positions increase the risk of pain or falls."
  },
  {
    topic: "Physical examinations",
    q: "Which method is correct for counting an adult patient's respirations?",
    options: ["Tell the patient you are counting and ask them to breathe deeply", "Count while the patient is talking", "Count after measuring the pulse without announcing it, watching the chest rise and fall; if the rhythm is regular, count for 30 seconds and multiply by 2", "Ask the patient to hold their breath for 30 seconds"],
    answer: 2,
    why: "Patients can change their breathing if they know it is being counted. Watching the chest rise and fall after the pulse check gives a more natural reading; an irregular rhythm needs a full 60-second count."
  },
  {
    topic: "Physical examinations",
    q: "Which blood pressure finding should be reported to the provider promptly?",
    options: ["118/76 mmHg in a resting adult", "122/78 mmHg in a patient who just walked in", "86/54 mmHg with dizziness in a patient who takes a blood-pressure medicine", "110/70 mmHg in a calm adult"],
    answer: 2,
    why: "86/54 mmHg is low, and dizziness suggests the patient may not be getting enough blood flow to the brain. This needs prompt reporting and evaluation, while the other readings are not emergencies."
  },
  {
    topic: "Professionalism",
    q: "A patient asks a medical assistant to connect on the assistant's personal social media. What is the best response?",
    options: ["Accept the request but never post about work", "Politely decline and explain that office policy keeps patient care professional and separate from personal accounts", "Accept the request and ask the patient not to message about health", "Block the patient without saying anything"],
    answer: 1,
    why: "Personal social media can blur professional boundaries and risk patient privacy. A polite, clear explanation protects the patient and the assistant."
  },
  {
    topic: "Professionalism",
    q: "A medical assistant notices a coworker arrives late almost every day, leaving the front desk short-staffed. What is the most professional first step?",
    options: ["Complain about the coworker to other staff members", "Ignore it so the team stays friendly", "Tell the supervisor privately and stick to facts about the effect on patients and the schedule", "Post a reminder about lateness in the break room"],
    answer: 2,
    why: "Lateness that affects patients and staffing is a supervisor's responsibility. Reporting facts privately is respectful and avoids gossip."
  },
  {
    topic: "Professionalism",
    q: "After a blood draw, a grateful patient offers a medical assistant a $50 tip. Office policy says staff may not accept gifts or money. What should the assistant do?",
    options: ["Take the money and share it with the team", "Take the money but write a note in the chart", "Ignore the patient and walk away", "Thank the patient warmly and politely decline, explaining that the care is part of the job"],
    answer: 3,
    why: "Accepting money can look like payment for special treatment and breaks office policy. A warm thank-you protects the relationship and the assistant's professionalism."
  },
  {
    topic: "Professionalism",
    q: "A medical assistant accidentally schedules two patients for the same 10:00 a.m. slot. What is the best professional response?",
    options: ["Tell the supervisor and patients right away, apologize, and help find the fastest solution", "Wait to see whether one patient cancels", "Blame the scheduling software if anyone notices", "Move both patients to a later day without telling them"],
    answer: 0,
    why: "Owning a mistake early gives the team time to fix it and keeps patients informed. Hiding the error or shifting blame damages trust."
  },
  {
    topic: "Communication",
    q: "A patient becomes tearful when told they need more tests. What is the best response from the medical assistant?",
    options: ["Change the subject to keep the visit moving", "Tell the patient not to worry because the tests are routine", "Acknowledge the feeling, allow a pause, and ask what questions you can bring to the provider", "Leave the room until the patient stops crying"],
    answer: 2,
    why: "Acknowledging emotion shows respect and builds trust. Offering to pass questions to the provider supports the patient without giving medical advice."
  },
  {
    topic: "Communication",
    q: "A medical assistant finishes giving home-care instructions. Which action best checks that the patient understands?",
    options: ["Ask the patient to repeat the steps in their own words", "Ask 'Do you understand?' and move on when the patient nods", "Hand the patient a pamphlet and leave the room", "Speak faster so the visit ends on time"],
    answer: 0,
    why: "Teach-back asks patients to explain the steps in their own words. It shows real understanding, while a nod or 'yes' can hide confusion."
  },
  {
    topic: "Communication",
    q: "A patient asks what a new lab result means. What is the best response from the medical assistant?",
    options: ["Give a diagnosis based on the result", "Tell the patient the result is normal so they do not worry", "Share the result with the patient's family instead", "Explain that the provider will review the result and offer to pass the patient's question to the provider"],
    answer: 3,
    why: "Medical assistants are not trained or licensed to interpret results or diagnose. Routing the question to the provider keeps the patient safe and informed."
  },
  {
    topic: "Communication",
    q: "A patient who uses a wheelchair comes to the front desk with a friend who does the talking. How should the medical assistant communicate?",
    options: ["Speak only to the friend because they offered to help", "Speak directly to the patient at eye level and include the patient in every question", "Speak louder to the patient because of the wheelchair", "Hand written notes to the patient and skip conversation"],
    answer: 1,
    why: "Respectful care focuses on the patient, not the disability or the companion. Speaking at eye level shows attention and keeps the patient in control of their visit."
  },
  {
    topic: "Anatomy, physiology & terminology",
    q: "Which plane divides the body into right and left portions?",
    options: ["Sagittal plane", "Transverse plane", "Frontal plane", "Oblique plane"],
    answer: 0,
    why: "A sagittal plane divides the body into right and left portions. A transverse plane divides top from bottom, and a frontal plane divides front from back."
  },
  {
    topic: "Legal & ethical issues",
    q: "A medical assistant receives a subpoena for a patient's records without the patient's authorization. What should the assistant do?",
    options: ["Email the records right away because a subpoena is a court order", "Copy the records and hand them to the person who delivered the subpoena", "Follow office policy and tell the provider or office manager before releasing any records", "Delete the records so they cannot be released"],
    answer: 2,
    why: "Release of records must follow state law and office policy. The provider or manager checks that the request is valid and follows the right process before anything is shared."
  },
  {
    topic: "Office procedures",
    q: "A patient arrives for a routine visit with a new cough and fever. What should the front desk do first?",
    options: ["Give the patient a mask, move them away from other patients if possible, and alert clinical staff", "Send the patient straight to the crowded waiting room", "Ask the patient to come back next week without telling anyone", "Take the patient's temperature in the lobby and discuss it aloud"],
    answer: 0,
    why: "Respiratory symptoms call for immediate infection-control steps: source control with a mask, separation from others, and quick notice to clinical staff. This protects patients and staff."
  },
  {
    topic: "Office procedures",
    q: "A clinic wants to reduce no-shows for scheduled appointments. Which practice is most effective?",
    options: ["Stop scheduling appointments in advance", "Send reminders ahead of time with an easy way to confirm or reschedule", "Call only patients who have missed twice before", "Charge every patient a fee before the visit"],
    answer: 1,
    why: "Reminders with easy confirmation and rescheduling help patients keep or release their slot. That lowers no-shows and lets other patients use the time."
  },
  {
    topic: "Physical examinations",
    q: "Which examination position places the patient on their back with knees bent and the soles of the feet flat on the table?",
    options: ["Sims' position", "Lithotomy position", "Prone position", "Dorsal recumbent position"],
    answer: 3,
    why: "In the dorsal recumbent position, the patient lies on their back with knees bent and feet flat on the table. Lithotomy uses stirrups, and prone means lying face down."
  },
  {
    topic: "Physical examinations",
    q: "Which position is best for a patient who is short of breath during a physical examination?",
    options: ["Fowler's or semi-Fowler's position", "Prone position", "Trendelenburg position", "Sims' position"],
    answer: 0,
    why: "In Fowler's position the patient sits upright or partly upright, which helps the lungs expand and eases breathing. Lying flat or head-down can make shortness of breath worse."
  },
  {
    topic: "Physical examinations",
    q: "A provider asks for orthostatic vital signs. What is the correct action?",
    options: ["Measure blood pressure only while the patient is standing", "Measure blood pressure and pulse while the patient lies down, then after standing for about 1 to 3 minutes", "Measure blood pressure in both arms at the same time", "Measure blood pressure after the patient exercises"],
    answer: 1,
    why: "Orthostatic vital signs compare readings from lying to standing. A drop in blood pressure or a rise in pulse on standing can help explain dizziness."
  },
  {
    topic: "Professionalism",
    q: "A patient asks a medical assistant to write a note saying the patient was at the clinic all afternoon, though the visit lasted 10 minutes. What is the best response?",
    options: ["Write the note because the patient is the customer", "Politely explain that the note can only show the actual visit times, and offer the patient their real arrival and departure times", "Ask the provider to sign any note the patient wants", "Refuse without a word and walk away"],
    answer: 1,
    why: "Honest records are part of professionalism. A false note can mislead the patient's employer, while a polite explanation with the true times still helps the patient without lying."
  },
  {
    topic: "Professionalism",
    q: "A clinic buys a new blood pressure device. A medical assistant has not been trained on it, but the room is busy. What is the best professional action?",
    options: ["Use the device anyway and hope the reading is close", "Ask the patient how the device works", "Tell the supervisor that training is needed before using it, and use the device they are trained on in the meantime", "Skip all blood pressure checks for the rest of the day"],
    answer: 2,
    why: "A medical assistant should only use equipment they are trained on so readings and patient care stay safe. Speaking up early and using a familiar device keeps care moving without guessing."
  },
  {
    topic: "Professionalism",
    q: "At the end of a shift, a medical assistant realizes a labeled specimen was never picked up by the lab. What is the best action?",
    options: ["Tell the supervisor right away so the lab and provider can decide about a recollect", "Place the specimen in the refrigerator and say nothing", "Throw the specimen away and hope no one asks about it", "Wait until the next shift and let a coworker find it"],
    answer: 0,
    why: "Prompt honesty lets the team act while the specimen is still usable and lets the provider order a new collection if needed. Hiding the delay or discarding the specimen can harm the patient and the clinic."
  },
  {
    topic: "Communication",
    q: "A patient says, 'I do not think I can afford this prescription.' What is the best response from the medical assistant?",
    options: ["Tell the patient to skip doses until they have more money", "Tell the patient that cost is not the clinic's concern", "Acknowledge the concern, share it with the provider, and suggest asking the pharmacist or office about lower-cost options", "Promise that the clinic will pay for the medication"],
    answer: 2,
    why: "Listening and showing empathy build trust, and the care team can often help with generic choices or assistance programs. Skipping doses is unsafe, and the assistant cannot promise payment."
  },
  {
    topic: "Communication",
    q: "Which action best shows closed-loop communication when taking a telephone message for a provider?",
    options: ["Write only the patient's first name on a scrap of paper", "Ask the patient to call back when the provider is free", "Send the message in a group text to all staff", "Repeat the patient's name, callback number, and reason for the call back to the patient before ending the call"],
    answer: 3,
    why: "Reading the message back lets the patient correct any wrong number or detail right away. One clear written message also protects privacy better than a group text."
  },
  {
    topic: "Anatomy, physiology & terminology",
    q: "In medical terminology, which combining form means stomach?",
    options: ["Gastr/o", "Enter/o", "Hepat/o", "Nephr/o"],
    answer: 0,
    why: "Gastr/o means stomach, as in gastritis. Enter/o means intestine, hepat/o means liver, and nephr/o means kidney."
  },
  {
    topic: "Anatomy, physiology & terminology",
    q: "Which word part means surgical removal?",
    options: ["-otomy", "-ectomy", "-scopy", "-plasty"],
    answer: 1,
    why: "-ectomy means surgical removal, as in appendectomy. -otomy means a cutting into, -scopy means viewing with a scope, and -plasty means surgical repair."
  },
  {
    topic: "Anatomy, physiology & terminology",
    q: "A patient has inflammation of the liver. Which term describes this condition?",
    options: ["Gastritis", "Nephritis", "Hepatitis", "Dermatitis"],
    answer: 2,
    why: "Hepat/o means liver and -itis means inflammation, so hepatitis is inflammation of the liver. Gastritis affects the stomach, nephritis the kidneys, and dermatitis the skin."
  },
  {
    topic: "Legal & ethical issues",
    q: "A patient asks to see a copy of their own medical record. What should the medical assistant do?",
    options: ["Tell the patient that medical records are never shared with patients", "Follow the office release-of-information policy and help route the request to the records staff", "Hand over the original chart without any process", "Ask the patient to write an online review first"],
    answer: 1,
    why: "Patients have a legal right to access their records under privacy law, but the office must verify identity and keep the original record safe. Following the release policy protects both the patient and the clinic."
  },
  {
    topic: "Legal & ethical issues",
    q: "A patient points out that their birth date is wrong in the chart. What is the correct action?",
    options: ["Cover the error with correction fluid and write the new date over it", "Delete the whole visit note", "Tell the patient to call back next year", "Report it to the supervisor and follow office policy to correct the record without hiding the original entry"],
    answer: 3,
    why: "A medical record must show what happened and who changed it. Correcting an error with a dated note or addendum keeps the record accurate and honest, while covering or deleting entries can look like alteration."
  },
  {
    topic: "Legal & ethical issues",
    q: "A medical assistant notices signs that may be child abuse during a visit. What should the assistant do?",
    options: ["Report the concern to the provider, who follows state reporting rules", "Confront the parent in the waiting room", "Wait for the next visit to see if the marks fade", "Keep it secret to protect the family's privacy"] , 
    answer: 0,
    why: "Health workers are mandatory reporters in most states. Sharing the concern with the provider lets the team follow the legal reporting process, while confronting the family or waiting can leave the child at risk."
  },
  {
    topic: "Office procedures",
    q: "What is the most important task for a medical assistant when opening the clinic in the morning?",
    options: ["Check the voicemail and answering service for urgent patient messages", "Order new waiting-room magazines", "Count the paper clips at the front desk", "Change the exam table paper in every room before checking messages"],
    answer: 0,
    why: "Urgent messages, such as a patient reporting severe symptoms, need action right away. Office supplies and room setup matter but can wait until patients and urgent calls are handled."
  },
  {
    topic: "Office procedures",
    q: "A patient needs to see a cardiologist. What is the best next step for the medical assistant?",
    options: ["Tell the patient to find a cardiologist alone and call back with the date", "Check whether a referral is needed and on file, then help the patient schedule the visit", "Send the patient to the emergency department for a routine referral", "File the request in the chart and wait for the patient to ask again"],
    answer: 1,
    why: "Many plans require a referral before a specialist visit, so checking first prevents a denied claim or delayed care. Helping the patient schedule gives clear follow-through."
  },
  {
    topic: "Insurance & coding",
    q: "What does an explanation of benefits (EOB) from a health plan usually show?",
    options: ["Only the patient's home address", "The provider's personal notes", "What the plan paid, what the patient may owe, and why a claim was denied", "The patient's next appointment time"],
    answer: 2,
    why: "An EOB is not a bill. It explains how the claim was processed, including the plan payment, patient responsibility, and any denial reason."
  },
  {
    topic: "Insurance & coding",
    q: "A fixed amount the patient pays each month to keep a health insurance plan active is called the:",
    options: ["Deductible", "Premium", "Copayment", "Coinsurance"],
    answer: 1,
    why: "The premium is the regular monthly payment for coverage. A deductible is paid before the plan shares costs, a copayment is a set amount for a visit or drug, and coinsurance is a percent of the cost."
  },
  {
    topic: "Insurance & coding",
    q: "What is a deductible in a health insurance plan?",
    options: ["A set amount the patient pays before the plan starts to pay for covered care", "The total cost of all health care for a year", "A payment the clinic makes to the insurer", "A penalty for cancelling an appointment"],
    answer: 0,
    why: "A deductible is the amount the patient owes for covered services before the plan begins to pay its share. After the deductible is met, copays or coinsurance usually apply."
  },
  {
    topic: "Insurance & coding",
    q: "An insurer denies a claim as 'not medically necessary.' What is the best next step for the office?",
    options: ["Change the diagnosis code to make the service look necessary", "Ignore the denial and bill the patient the full amount that day", "Tell the patient to buy a new insurance plan", "Review the denial with the provider and follow the plan's appeal process with supporting documentation"],
    answer: 3,
    why: "An appeal lets the provider send records that show why the service was needed. Changing a code to fit payment is fraud, and billing the patient before the appeal is resolved can be unfair."
  },
  {
    topic: "Infection control",
    q: "Which process destroys all microorganisms, including bacterial spores, on reusable equipment?",
    options: ["Washing with soap and water", "Sanitizing with a wipe", "Sterilization, such as in an autoclave", "Rinsing with cool water"],
    answer: 2,
    why: "Sterilization kills all microbes, including spores, and is used for items that enter sterile tissue or the bloodstream. Washing and sanitizing lower the germ count but do not destroy spores."
  },
  {
    topic: "Infection control",
    q: "How long should a medical assistant rub their hands together with soap and water during routine hand hygiene?",
    options: ["At least 5 seconds", "At least 10 seconds", "At least 20 seconds", "At least 2 minutes every time"],
    answer: 2,
    why: "Health agencies recommend scrubbing all hand surfaces for at least 20 seconds, then rinsing and drying well. A quick rinse does not remove germs well."
  },
  {
    topic: "Infection control",
    q: "Standard precautions should be used:",
    options: ["Only when a patient has a known infection", "Only in the emergency department", "Only for patients who look sick", "For every patient, every time"],
    answer: 3,
    why: "Standard precautions treat all blood and body fluids as potentially infectious, because many patients can spread germs before they show signs. They apply in every setting, for every patient."
  },
  {
    topic: "Infection control",
    q: "Which condition usually calls for droplet precautions?",
    options: ["Tuberculosis", "Chickenpox", "Influenza", "Scabies"],
    answer: 2,
    why: "Influenza spreads by large respiratory droplets, so a surgical mask and extra protection for close care are used. Tuberculosis and chickenpox need airborne precautions, and scabies needs contact precautions."
  },
  {
    topic: "Specimens",
    q: "Which instruction is correct for a 24-hour urine collection?",
    options: ["Collect the first morning urine, then stop collecting for the rest of the day", "Discard the first morning void, then collect all urine for the next 24 hours, ending with the next morning's void", "Collect urine only when the patient feels symptoms", "Keep the container at room temperature next to the bed for two days"],
    answer: 1,
    why: "The timing starts after the first morning void is discarded, and every later void is collected through the next morning. The full container is kept cool and labeled per lab instructions."
  },
  {
    topic: "Specimens",
    q: "What is the most important step before collecting a blood culture to reduce contamination?",
    options: ["Draw from the antecubital vein without cleansing the skin", "Cleanse the site with an antiseptic and let it air dry before venipuncture", "Leave the tourniquet tight for at least 5 minutes before the draw", "Collect the blood into an unlabeled tube with no additive"],
    answer: 1,
    why: "Skin germs can get into the culture and cause a false result. Cleansing with an antiseptic and letting it dry keeps the site germ-free, and good labels keep the sample tied to the right patient."
  },
  {
    topic: "Specimens",
    q: "Which tube is commonly used for a complete blood count (CBC)?",
    options: ["Lavender-top tube with EDTA", "Red-top tube with no additive", "Gray-top tube with sodium fluoride", "Sterile urine cup with no preservative"],
    answer: 0,
    why: "EDTA in a lavender-top tube keeps blood from clotting and preserves blood cells for counting. Red-top and gray-top tubes are used for chemistry tests such as cholesterol and glucose."
  },
  {
    topic: "Specimens",
    q: "A provider orders a first-void morning urine specimen. Which instruction is correct?",
    options: ["Collect urine after drinking a large glass of water at noon", "Collect the first urine of the morning in a clean container and deliver it soon after collection, following the lab's time limits", "Collect only a few drops onto a cotton swab", "Store the container in a warm place for 24 hours"],
    answer: 1,
    why: "A first-void morning sample is more concentrated, which helps detect some substances and bacteria. It must be collected correctly, labeled, and delivered within the lab's time limit."
  },
  {
    topic: "Diagnostic testing",
    q: "A patient is scheduled for spirometry. Which instruction should the medical assistant give?",
    options: ["Wear tight clothing and hold your breath for one minute before the test", "Loosen tight clothing and follow the coach to breathe in fully, then blow out hard and long", "Eat a heavy meal right before the test", "Avoid all liquids for 24 hours before the test"],
    answer: 1,
    why: "Spirometry measures how much air the lungs can hold and how fast it moves out. Loose clothing and full, hard breaths give the best test, while a very full stomach can make breathing uncomfortable."
  },
  {
    topic: "Diagnostic testing",
    q: "A provider uses tuning fork tests (Rinne and Weber) on a patient. Which sense is being evaluated?",
    options: ["Vision", "Smell", "Hearing", "Touch"],
    answer: 2,
    why: "Rinne and Weber tests compare how well a patient hears sound through the air and through the skull bones. They are part of a hearing exam."
  },
  {
    topic: "Diagnostic testing",
    q: "A urine pregnancy test checks for which hormone?",
    options: ["Insulin", "Hemoglobin", "Thyroid-stimulating hormone", "Human chorionic gonadotropin (hCG)"],
    answer: 3,
    why: "hCG is produced during pregnancy and appears in both blood and urine soon after a missed period. Insulin controls blood sugar, hemoglobin carries oxygen, and TSH controls the thyroid."
  },
  {
    topic: "Diagnostic testing",
    q: "After completing an electrocardiogram, which information should be documented on the tracing?",
    options: ["Patient identifiers, date, time, and any symptoms noted during the test", "Only the name of the medical assistant", "The patient's billing address", "The brand of the ECG machine only"],
    answer: 0,
    why: "The tracing becomes part of the patient's record, so it must be linked to the right patient with the date and time. Noting symptoms during the test helps the provider interpret the rhythm."
  },
  {
    topic: "Clinical procedures & equipment",
    q: "A patient needs a capillary fingerstick for a blood glucose test. Which action is correct?",
    options: ["Cleanse the fingertip with an alcohol pad, let it dry, puncture the side of the fingertip, and follow the meter directions for the first drop", "Puncture the center of the thumb pad and squeeze the finger hard until a large drop forms", "Use a lancet that is already used if it looks clean", "Wear no gloves and wipe the site with water only"],
    answer: 0,
    why: "The side of the fingertip has fewer nerve endings and good blood flow. Letting the alcohol dry prevents stinging and diluted results, and a new lancet plus gloves protects the patient and the medical assistant from infection."
  },
  {
    topic: "Clinical procedures & equipment",
    q: "Which action is correct right after giving an intramuscular injection?",
    options: ["Recap the needle with two hands and place it in the trash", "Place the used needle in a sharps container without recapping, observe the patient, and document the injection", "Have the patient leave before checking for any reaction", "Give the next patient an injection with the same needle"],
    answer: 1,
    why: "Used needles go straight into a sharps container to prevent needlesticks. Watching the patient for a few minutes and documenting the site and dose protects them and keeps the record complete."
  },
  {
    topic: "Clinical procedures & equipment",
    q: "A patient is prescribed an epinephrine auto-injector for severe allergies. Which instruction should the medical assistant reinforce?",
    options: ["Inject into the outer thigh and call for emergency help right away", "Inject into the shoulder and wait a day to see if symptoms improve", "Use it only after the symptoms have stopped", "Keep it in the glove box of a hot car"],
    answer: 0,
    why: "Epinephrine is given into the outer thigh during a severe allergic reaction, and emergency care is still needed because symptoms can return. The device should be stored at the temperature on its label, not in a hot car."
  },
  {
    topic: "Clinical procedures & equipment",
    q: "What is the correct technique for collecting a throat swab for strep testing?",
    options: ["Swab the tongue and the front teeth only", "Touch the swab to the cheeks before use", "Sweep the swab across the tonsils and the back of the throat, avoiding the tongue, and place it in transport medium", "Leave the swab uncovered on the counter to dry for an hour"],
    answer: 2,
    why: "Strep bacteria sit on the tonsils and the back of the throat. Touching the tongue or teeth adds saliva and germs that can spoil the sample, and keeping the swab clean and covered protects the result."
  },
  {
    topic: "Physical examinations",
    q: "Which position is commonly used for a rectal examination?",
    options: ["Sims' position", "Lithotomy position", "Trendelenburg position", "Standing position"],
    answer: 0,
    why: "Sims' position places the patient on the left side with the right knee and thigh drawn up, which gives the provider easy access for a rectal exam. Lithotomy is used for pelvic exams, and Trendelenburg tilts the head lower than the feet."
  },
  {
    topic: "Physical examinations",
    q: "Which technique is correct when measuring an infant's length?",
    options: ["Hold the infant upright against a wall and mark only the head", "Lay the infant on a flat measuring board, have a helper hold the head straight, and gently straighten the legs to measure", "Measure the infant while they sit in a car seat", "Estimate the length from the infant's weight"],
    answer: 1,
    why: "Infants cannot stand still, so length is measured lying on a flat board with the head and legs gently aligned. Two people make the measurement safer and more accurate than guessing or holding the baby upright."
  },
  {
    topic: "Communication",
    q: "A medical assistant must tell an already upset patient that the provider is running 40 minutes behind. Which approach best supports clear communication?",
    options: ["Avoid the patient until the schedule clears up", "Blame the scheduling software and walk away", "Speak quickly so the conversation ends sooner", "Acknowledge the patient's frustration, explain the delay plainly, and offer options such as rescheduling or waiting"],
    answer: 3,
    why: "Acknowledging feelings and giving a clear explanation with choices shows respect and keeps the patient informed. Avoiding the patient, blaming a system, or rushing away increases frustration without solving the problem."
  },
  {
    topic: "Communication",
    q: "Which statement is an example of a patronizing response that a medical assistant should avoid?",
    options: ["I will explain each step and answer your questions.", "Please tell me what you understand so far.", "Do not worry about that, it is too complicated for you to understand.", "Let me show you how to use the inhaler."],
    answer: 2,
    why: "Telling a patient that something is too complicated for them dismisses their concerns and discourages questions. Explaining steps, checking understanding, and showing how to use equipment all support the patient."
  },
  {
    topic: "Anatomy, physiology & terminology",
    q: "Which term describes a structure located closer to the midline of the body?",
    options: ["Lateral", "Distal", "Medial", "Proximal"],
    answer: 2,
    why: "Medial means toward the midline. Lateral means away from the midline, while proximal and distal describe distance from the point where a limb attaches to the trunk."
  },
  {
    topic: "Anatomy, physiology & terminology",
    q: "A patient's chart notes hepatomegaly. What does this term mean?",
    options: ["Inflammation of the liver", "Surgical removal of the liver", "Pain in the liver", "Enlargement of the liver"],
    answer: 3,
    why: "Hepat/o means liver and -megaly means enlargement, so hepatomegaly is an enlarged liver. Inflammation is hepatitis, removal is hepatectomy, and liver pain is described with hepat/o plus -algia."
  },
  {
    topic: "Legal & ethical issues",
    q: "A patient's adult daughter calls and asks for her mother's test results. The patient has not authorized anyone to receive her information. What should the medical assistant do?",
    options: ["Read the results because the caller is family", "Share only the name of the test that was done", "Mail a copy of the report to the daughter", "Refuse to share the results and explain that the patient must authorize release first"],
    answer: 3,
    why: "Confidentiality protects the patient's information from everyone who is not authorized by the patient or by law, including family members. The office can share results only after the patient gives permission using the office release process."
  },
  {
    topic: "Legal & ethical issues",
    q: "What is an advance directive?",
    options: ["A legal document that states a person's wishes for medical care if they cannot make decisions", "A billing form that lists a patient's insurance benefits", "A note from an employer that excuses an absence", "A prescription that allows refills for one year"],
    answer: 0,
    why: "An advance directive records a person's health care preferences, such as a living will or a health care proxy, before they lose the ability to decide. It is not a billing form, absence excuse, or prescription."
  },
  {
    topic: "Office procedures",
    q: "A patient arrives 20 minutes late for a 15-minute appointment and the schedule is fully booked. What is the best action for the medical assistant?",
    options: ["Tell the patient to leave and never come back", "Squeeze the patient in and let every later patient wait without notice", "Change the appointment time in the record to make it look on time", "Check with the provider about whether the visit can still fit, then offer the next available appointment or wait option and document the situation"],
    answer: 3,
    why: "The medical assistant should check what the provider can handle and give the patient honest choices about waiting or rebooking, then note what happened. Refusing care, making other patients wait without notice, or altering the record are not appropriate."
  },
  {
    topic: "Office procedures",
    q: "What is the main purpose of a patient recall system in a medical office?",
    options: ["To remind patients when preventive care or follow-up visits are due", "To collect unpaid balances from insurance companies", "To schedule staff vacations", "To order new office furniture"],
    answer: 0,
    why: "A recall system tracks patients who are due for routine care, such as annual exams, immunizations, or follow-up visits, and reminds them to book. It supports preventive care rather than billing, staffing, or purchasing."
  },
  {
    topic: "Insurance & coding",
    q: "What does the allowed amount mean on a health insurance claim?",
    options: ["The maximum amount a health plan will pay a provider for a covered service under its agreement", "The full price a patient is always charged before insurance is checked", "The amount of money a patient pays each month for coverage", "The fine a provider pays for filing a claim late"],
    answer: 0,
    why: "The allowed amount is the agreed maximum payment for a covered service. The plan and the patient share that amount according to the deductible, coinsurance, and copays; it is not the monthly premium or a penalty."
  },
  {
    topic: "Insurance & coding",
    q: "A patient hands the medical assistant a new insurance card at check-in. What should the assistant do first?",
    options: ["Verify the patient's coverage and update the insurance information in the record", "Ask the patient to pay the full cash price for the visit", "Bill the old insurance plan and wait for a denial", "Ignore the card until the next visit"],
    answer: 0,
    why: "Updating the record and verifying coverage at check-in helps the claim go to the right plan and reduces denials. Charging the full cash price, billing the wrong plan, or waiting only creates billing problems."
  },
  {
    topic: "Infection control",
    q: "Which type of precautions requires a private room with negative pressure ventilation when one is available?",
    options: ["Standard precautions only", "Contact precautions", "Droplet precautions", "Airborne precautions"],
    answer: 3,
    why: "Airborne precautions are used for diseases spread by small particles that stay in the air, such as tuberculosis, measles, and chickenpox. A private room with negative pressure ventilation helps keep those particles from spreading to other areas."
  },
  {
    topic: "Infection control",
    q: "A medical assistant finds a small blood spill on the floor. Which action is correct?",
    options: ["Wipe it up with a tissue and throw the tissue in a regular trash can", "Put on gloves, absorb the spill, clean the area with an EPA-registered disinfectant, and follow the office exposure plan", "Cover it with paper towels and leave it for the next shift", "Spray air freshener over the area and keep working"],
    answer: 1,
    why: "Blood spills must be handled with gloves and cleaned with a disinfectant that is registered for the germ risk, then the waste is disposed of correctly. Wiping with a tissue, leaving the spill, or using air freshener does not clean or disinfect the area."
  },
  {
    topic: "Specimens",
    q: "A patient is asked to collect a stool specimen for ova and parasites testing. Which instruction is best?",
    options: ["Collect the sample in a clean container without urine or toilet water and deliver it promptly as the lab directs", "Mix the sample with water from the toilet bowl to make it easier to pour", "Keep the sample in a warm car for several days before bringing it in", "Use a tissue to collect a tiny smear and store it in a paper bag"],
    answer: 0,
    why: "Urine, toilet water, and toilet paper can contaminate the specimen and harm organisms that the lab needs to find. A clean container delivered promptly, following the lab instructions, gives the most accurate result."
  },
  {
    topic: "Specimens",
    q: "When one venipuncture requires several blood tubes, why should the tubes be filled in the recommended order of draw?",
    options: ["It makes each tube easier to label after the draw", "It prevents additives from one tube from carrying over and changing results in the next tube", "It reduces the number of needle changes to zero", "It replaces the need to invert the tubes after filling"],
    answer: 1,
    why: "Filling tubes in the recommended order keeps additives from an earlier tube from contaminating a later tube and affecting test results. Tubes still need proper labeling and gentle inversion after they are filled."
  },
  {
    topic: "Diagnostic testing",
    q: "Which diagnostic test records the electrical activity of the brain?",
    options: ["Electrocardiogram (ECG)", "Spirometry", "Electroencephalogram (EEG)", "Holter monitor"],
    answer: 2,
    why: "An electroencephalogram records electrical activity in the brain using electrodes on the scalp. An ECG records the heart's electrical activity, spirometry measures breathing, and a Holter monitor records the heart rhythm over time."
  },
  {
    topic: "Diagnostic testing",
    q: "A patient is scheduled for a colonoscopy. Which instruction should the medical assistant reinforce?",
    options: ["Eat a large breakfast the morning of the test", "Follow the bowel preparation and clear liquid diet exactly as ordered", "Stop taking all medications without asking the provider", "Skip the test if there is any cramping"],
    answer: 1,
    why: "The colon must be clear for the provider to see the lining well, so the bowel preparation and diet instructions must be followed exactly. The care team manages medication changes, and the provider should be told about new symptoms rather than canceling the test."
  },
  {
    topic: "Clinical procedures & equipment",
    q: "A medical assistant is applying a pulse oximeter to a patient's finger. Which action helps get an accurate reading?",
    options: ["Place it over dark nail polish so the light does not blind the patient", "Use a cold, blue finger and read the number immediately", "Clean the finger if needed, place the sensor on a warm finger, and wait for the reading to settle", "Have the patient run in place while the sensor is on"],
    answer: 2,
    why: "Nail polish, dirt, cold fingers, and motion can interfere with the light sensor. Cleaning the finger if needed, keeping the hand warm, and waiting for a steady reading give more reliable results."
  },
  {
    topic: "Clinical procedures & equipment",
    q: "Which action is correct when collecting a capillary blood sample from an infant's heel?",
    options: ["Puncture the center of the heel as deeply as the lancet allows", "Puncture the outer side of the heel with a lancet designed for infants and wipe away the first drop", "Use an adult lancet on the big toe instead", "Squeeze the heel hard and repeatedly until enough blood appears"],
    answer: 1,
    why: "The outer side of the heel has less risk of hitting bone or nerves than the center, and an infant lancet controls depth. Wiping away the first drop reduces tissue fluid in the sample, and forceful squeezing can hemolyze the blood."
  },
  {
    topic: "Physical examinations",
    q: "Which examination position places the patient face down on the table and is commonly used to examine the back?",
    options: ["Supine", "Prone", "Fowler's", "Lithotomy"],
    answer: 1,
    why: "Prone means lying face down, which gives the provider access to the back and posterior body. Supine is face up, Fowler's is sitting up at an angle, and lithotomy is used for pelvic examinations."
  },
  {
    topic: "Physical examinations",
    q: "Which action is correct when measuring an adult patient's height with a stadiometer?",
    options: ["Ask the patient to look up at the ceiling and rise on their toes", "Measure the patient while seated in a chair", "Have the patient stand straight with heels together, back and head aligned, and lower the headpiece to the top of the head", "Estimate the height from the patient's arm span"],
    answer: 2,
    why: "A standing height is accurate when the patient stands straight with heels together and the head held level so the headpiece rests flat on top. Looking up, rising on the toes, sitting, or estimating does not give a true height."
  }
];
