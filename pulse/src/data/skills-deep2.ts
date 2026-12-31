import type { SkillGuide, SkillStep } from '../types';

// Full skill guides for the four events deepened in round two:
// Clinical Laboratory Science, Dental Science, Nursing Assisting and Pharmacy Science.
// Steps follow the 2026-27 HOSA skill rating sheets in research/pdfs.

const steps = (...labels: string[]): SkillStep[] => labels.map((label, i) => ({ id: `s${i + 1}`, label }));

const NO_PREP = 'No official prep time. Use the scenario in the guideline. Timing starts when the scenario is presented.';

const CLS_SOURCE = 'HOSA Clinical Laboratory Science 2026-27 guideline.';
const DS_SOURCE = 'HOSA Dental Science 2026-27 guideline.';
const NA_SOURCE = 'HOSA Nursing Assisting 2026-27 guideline.';
const RX_SOURCE = 'HOSA Pharmacy Science 2026-27 guideline.';

export const DEEP2_SKILL_GUIDES: SkillGuide[] = [
  // ---------------- Clinical Laboratory Science ----------------
  {
    id: 'cls-microscope',
    eventId: 'clinical-laboratory-science',
    title: 'Using a Microscope: Low Power to Oil Immersion',
    kind: 'Skill',
    timeLabel: '10:00',
    seconds: 600,
    prepSeconds: 0,
    prepLabel: NO_PREP,
    scenario:
      'You are alone at a lab bench with a monocular microscope, lens paper and lens cleaner, immersion oil, a prepared slide in a slide box and disinfectant. The judge hands you a scenario asking you to focus the specimen under low power, high power and oil immersion, then leave the microscope clean and ready for the next user. You have 10 minutes.',
    steps: steps(
      'Wash your hands or use hand rub and put on gloves and the PPE the scenario requires.',
      'Assemble the microscope, lens paper, lens cleaner, prepared slide and slide box. Clean the eyepiece and every objective with lens paper.',
      'Raise the nosepiece with the coarse adjustment, raise the condenser, rotate the 10× low-power objective into place, turn on the light and open the iris diaphragm.',
      'Place the prepared slide on the stage, specimen side up, and secure it. Lower the condenser until it is almost touching the slide.',
      'While watching from the side, turn the coarse adjustment until the low-power objective is as close to the slide as it will go.',
      'Look through the ocular and slowly turn the coarse adjustment the other way until the image appears, then fine-focus. Have the judge confirm the focus.',
      'Rotate the 40× high-power objective into place while watching that it clears the slide. Fine-focus only with the fine adjustment. Have the judge confirm the focus.',
      'Swing the high-power objective slightly aside, place one drop of immersion oil over the condenser area, rotate the oil-immersion objective into the oil so the 40× lens never drags through it, and fine-focus. Have the judge confirm the focus.',
      'Rotate the 10× objective back into place without touching the oil. Remove the slide, blot off the oil and return it to the slide box. Clean the oculars, objectives, stage and condenser; lower the nosepiece; turn off and unplug the light; center the stage and cover the microscope.',
      'Disinfect the work area, remove gloves into the proper container and wash your hands or use hand rub.',
    ),
    judgeQuestions: [
      'Why do you start with the 10× objective instead of the oil-immersion objective?',
      'When may you use the coarse adjustment, and how do you protect the slide with the 40× and 100× lenses?',
      'How do you know the oil-immersion objective is in contact with the oil drop?',
      'Which lens must never pass through the immersion oil, and how do you avoid that?',
      'Walk me through cleaning the slide, lenses, stage and condenser at the end. What is the last thing you do?',
    ],
    proTip:
      'Never turn the coarse adjustment while using the 40× or 100× objective. If the image is lost at high power, go back to low power and start again.',
    source: CLS_SOURCE,
  },
  {
    id: 'cls-abo-grouping',
    eventId: 'clinical-laboratory-science',
    title: 'ABO Grouping: Slide Method',
    kind: 'Skill',
    timeLabel: '6:00',
    seconds: 360,
    prepSeconds: 0,
    prepLabel: NO_PREP,
    scenario:
      'A simulated patient blood sample arrives for forward ABO grouping. On the bench are a two-well slide, anti-A serum, anti-B serum, disposable stirrers, the ABO worksheet and Laboratory Report form, gloves and a biohazard container. Label the slide, test the sample against both sera and record the blood type in 6 minutes.',
    steps: steps(
      'Assemble the equipment and materials. Wash your hands or use hand rub, then put on gloves.',
      'Label the two-well slide with the simulated patient\'s name.',
      'Place three drops of the patient\'s blood in each well (A and B). Do not let the dropper touch the slide.',
      'Place three drops of anti-A serum in the A well and three drops of anti-B serum in the B well.',
      'Stir the A well with one clean toothpick for 30 seconds. Use a second clean toothpick for the B well for 30 seconds. Do not splatter or mix the wells.',
      'Look for agglutination (clumping). Record the A-well and B-well results on the ABO worksheet.',
      'Determine the blood type and the transfusion response on the Laboratory Report form: clumping in A only is type A, B only is type B, both is type AB, and neither is type O.',
      'Discard the disposable labware and stirrers into the biohazard container. Return the simulated blood, reagents and unused supplies to storage.',
      'Remove gloves into the biohazard container, then wash your hands or use hand rub.',
    ),
    judgeQuestions: [
      'What does clumping in the B well only tell you about the blood type, and what would clumping in both wells mean?',
      'How many drops go in each well, and how long do you stir each well?',
      'Why must you use a separate stirrer for each well?',
      'What do you record on the worksheet before you clean up?',
      'What is the last step of the skill, and why does it matter?',
    ],
    proTip:
      'Do not touch the dropper to the slide or well. After 30 seconds of stirring each well, look at the well against a light background before you decide.',
    source: CLS_SOURCE,
  },

  // ---------------- Dental Science ----------------
  {
    id: 'ds-seat-prepare-dismiss',
    eventId: 'dental-science',
    title: 'Seat, Prepare and Dismiss a Patient for a Periodic Oral Evaluation',
    kind: 'Skill',
    timeLabel: '10:00',
    seconds: 600,
    prepSeconds: 0,
    prepLabel: NO_PREP,
    scenario:
      'A new adult patient arrives for a periodic oral evaluation. The treatment room is ready for you to check, the dental chair is in position and the instruments for the scenario are laid out. Greet and seat the patient, prepare the chair and tray, and dismiss the patient to the business office. The judge will say "Treatment is complete" when it is time to dismiss. You have 10 minutes.',
    steps: steps(
      'Check that the treatment room is clean and prepared, position the chair and make sure the path is clear. Set up the instruments and materials for the scenario.',
      'Greet the patient courteously with eye contact and a smile. Introduce yourself, identify the patient and escort them to the treatment area. Place personal items in a safe place.',
      'Ask whether the patient has any questions about the scheduled treatment.',
      'Seat the patient: have them sit on the side of the chair, swing their legs onto the chair base, place the arm in position and ask them to slide up until their head is even with the top of the headrest.',
      'Place the disposable patient napkin over the patient\'s chest and clamp the corners with the napkin chain.',
      'Tell the patient before you move the chair. Adjust the chair slowly to the proper position so the patient\'s face is 12–14 inches from your face. Position the operating light over the chest and turn it on.',
      'Check that the tray is organized. Wash your hands or use hand rub, then put on your PPE (mask, protective eyewear, gloves and gown as indicated).',
      'After the judge says "Treatment is complete": move the light out of the patient\'s way. Warn the patient not to get up until the chair stops, then use the reset button to lower the chair upright.',
      'Remove the bib into the infectious waste container. Remove and dispose of PPE properly, then wash your hands or use hand rub. Complete the patient record and give any postoperative instructions.',
      'Clear the path, position the armrest to release the patient, help the patient out of the chair, return personal items and escort the patient to the business office. Use courteous verbal and nonverbal communication throughout.',
    ),
    judgeQuestions: [
      'How do you seat the patient from the doorway to the headrest, and when do you place the bib?',
      'What do you tell the patient before moving the chair, and how far should your face be from the patient\'s face?',
      'What do you do after the judge says treatment is complete and before the patient stands up?',
      'What goes in the patient record, and what postoperative instruction would you give?',
      'When do you perform hand hygiene during this skill?',
    ],
    proTip:
      'Look at the patient, not the equipment, when you greet and seat them. A slow chair adjustment after a clear warning protects the patient and earns communication points.',
    source: DS_SOURCE,
  },
  {
    id: 'ds-brushing-flossing',
    eventId: 'dental-science',
    title: 'Oral Hygiene Instruction: Brushing and Flossing',
    kind: 'Skill',
    timeLabel: '7:00',
    seconds: 420,
    prepSeconds: 0,
    prepLabel: NO_PREP,
    scenario:
      'An adult patient is due for oral hygiene instruction. You have a toothbrush, a dental demonstration model (typodont), floss and your PPE. Teach the patient how to brush and floss correctly, check that they understand, clean the model and finish with hand hygiene in 7 minutes.',
    steps: steps(
      'Assemble the toothbrush, demonstration model, floss and PPE. Wash your hands or use hand rub, then put on PPE.',
      'Greet the patient, introduce yourself and identify the patient. Explain why correct brushing matters.',
      'Suggest a soft-textured brush unless the dentist has recommended another type. Show on the model how to begin at the facial surface of the right rear teeth and brush each tooth systematically.',
      'Place the brush at a 45-degree angle to the gumline, rotate it slightly and gently push the bristles between the teeth. Use short, light, back-and-forth vibrating strokes.',
      'Show the lingual surfaces with the brush held vertically, and clean the biting surfaces with short vibrating motions. Ask the patient whether they understand or have questions.',
      'Explain why flossing matters. Remove 12–18 inches of floss and wrap the ends around the middle fingers of both hands, unrolling clean floss as you go.',
      'For upper teeth, guide the floss with the index finger of one hand and the thumb of the other (or two thumbs). For lower teeth, use the index fingers of both hands. Keep the fingers 1–2 inches apart.',
      'Gently insert the floss between the teeth without snapping it into the gum. Slide it to the gumline until you feel resistance, curve it into a C shape around one tooth and move it up and down away from the gum. Repeat for every tooth and use clean floss when it becomes soiled.',
      'Tell the patient that some bleeding and soreness may happen the first few times they floss, but they should stop and notify the dentist if it continues. Ask whether they understand or have questions.',
      'Clean the typodont or dentoform. Remove and dispose of PPE, then wash your hands or use hand rub.',
    ),
    judgeQuestions: [
      'At what angle do you hold the toothbrush, and what kind of strokes do you use?',
      'How do you brush the lingual and biting surfaces differently from the facial surfaces?',
      'How much floss should you remove, and where do you wrap it?',
      'How do you guide the floss on upper teeth compared with lower teeth?',
      'What do you tell a patient who sees a little bleeding the first few times they floss?',
    ],
    proTip:
      'Teach the way you would explain it to a nervous patient: show each step on the model, then ask them to tell you or show you the step back before you move on.',
    source: DS_SOURCE,
  },

  // ---------------- Nursing Assisting ----------------
  {
    id: 'na-donning-doffing-ppe',
    eventId: 'nursing-assisting',
    title: 'Donning and Doffing a Full Set of PPE',
    kind: 'Skill',
    timeLabel: '4:00',
    seconds: 240,
    prepSeconds: 0,
    prepLabel: NO_PREP,
    scenario:
      'You enter a simulated patient room under precautions that require full PPE: gown, mask, goggles and gloves. Assemble your supplies, don the full set correctly, then remove it when the judge says, "Skill is complete, remove PPE." You have 4 minutes.',
    steps: steps(
      'Assemble the gown, mask, goggles and gloves. Wash your hands or use hand rub.',
      'Open the gown in front of your body and let it unfold without shaking it. Face the back opening, put your arms through the sleeves, fasten the neck and pull the gown until it covers all clothing. Secure the waist.',
      'Pick up the mask by the top strings or elastic strap without touching the inside. Fit the top strings or strap first, then the bottom. Pinch the strip at the top to fit around the nose and fit the mask snugly below the chin.',
      'Place goggles over your eyes and make sure they fit snugly.',
      'Put on the first glove. Use the gloved hand to slide the other hand into the second glove. Interlace your fingers to smooth the folds and check the gloves for tears, holes, cracks or discolored spots. Pull the glove cuffs over the gown sleeves.',
      'Remove gloves when the judge tells you: touch only the outside of one glove at the palm and pull it off. Hold the removed glove in the fingertips of the gloved hand. Slide two ungloved fingers under the other glove at the wrist without touching its outside, then pull it down and turn it inside out over the first glove. Drop both into the proper container.',
      'Remove your goggles.',
      'Unfasten the gown at the neck and waist. Remove it without touching the outside by rolling the dirty side in and holding it away from your body. Discard it in the proper container.',
      'Untie the mask and remove it without touching the mask. Discard it in the proper container. Wash your hands or use hand rub.',
    ),
    judgeQuestions: [
      'What is the correct order for putting on the full set of PPE?',
      'How do you pick up the mask and fit it without contaminating the inside?',
      'Walk me through removing your gloves without touching your skin with the outside of the glove.',
      'How do you remove the gown and the mask without touching the contaminated outside?',
      'When do you perform hand hygiene during this skill?',
    ],
    proTip:
      'Say what you are doing as you do it, especially when the rating sheet says "verbalize." Gloves come off first, the mask comes off last, and hand hygiene closes the skill.',
    source: NA_SOURCE,
  },
  {
    id: 'na-occupied-bed',
    eventId: 'nursing-assisting',
    title: 'Make an Occupied Bed',
    kind: 'Skill',
    timeLabel: '10:00',
    seconds: 600,
    prepSeconds: 0,
    prepLabel: NO_PREP,
    scenario:
      'A patient in a hospital bed needs the linens changed without leaving the bed. Assemble clean linens in the order you will use them, explain the skill, keep the patient covered and safe, change the top and bottom linens, and leave the bed and patient ready. You have 10 minutes.',
    steps: steps(
      'Assemble the linens in the order you will use them. Wash your hands or use hand rub and put on non-latex gloves if indicated. Greet the patient, introduce yourself, identify the patient and explain the skill.',
      'Lock the bed wheels and raise the bed to hip level. Lower the side rail on your working side, remove the call light from the bed and make sure the bed is flat unless the plan of care says otherwise. Loosen the top linen at the foot of the bed.',
      'Place a bath blanket over the top linens and ask the patient to hold the top edge or tuck it under their shoulders. Remove the top linens without exposing the patient and place them in the hamper.',
      'Gently help the patient roll to the side farthest from you, and ask them to grasp the side rail. Move the pillow with the patient. Loosen the soiled bottom linens from the head of the bed down and tuck them against the patient\'s back.',
      'Place the fitted sheet with its center crease in the center of the bed. Pull the corners tight and smooth, then roll the extra material toward the patient. Place the drawsheet or absorbent pad, tuck it under the mattress and fan-fold it toward the center.',
      'Turn the patient toward you and explain that they will roll over the linen. Raise the side rail, move to the other side and lower that side rail. Remove the soiled bottom linen by rolling it from head to foot without touching your skin or clothing, and place it in the hamper.',
      'Pull the clean linen through quickly. Pull the fitted sheet tight and smooth over the corners, and tuck the drawsheet firmly under the mattress without wrinkles. Help the patient roll back to the center on their back and raise the side rail. Change the pillowcases and place the pillows under the patient\'s head.',
      'Unfold the top sheet and center it over the patient over the bath blanket. Ask the patient to hold the top sheet, then pull the bath blanket out from underneath and place it in the hamper. Center the spread or blanket, tuck and miter the corners at the foot, add toe pleats if needed, and fold the top sheet over the spread to make a 6-inch cuff.',
      'Before you leave the patient: place the call signal within easy reach, lower the bed, check that the patient is in good body alignment and report any changes to the nurse or judge. Remove gloves if worn and wash your hands or use hand rub. Keep talking to the patient and use standard precautions throughout.',
    ),
    judgeQuestions: [
      'Why do you lock the bed wheels and raise the bed to hip level before you start?',
      'How do you keep the patient covered and warm while you change the top linens?',
      'What do you do with the soiled bottom linen when you roll the patient toward you?',
      'What are the before-leaving checks you complete before you step away from the bed?',
      'When do you wear gloves, and what do you do with them when the skill is done?',
    ],
    proTip:
      'Gather the clean linen in the exact order you will place it. That saves steps and keeps your hands from touching clean and soiled linen in the wrong order.',
    source: NA_SOURCE,
  },

  // ---------------- Pharmacy Science ----------------
  {
    id: 'ps-controlled-substance-rx',
    eventId: 'pharmacy-science',
    title: 'Verify a Controlled Substance Prescription and DEA Number',
    kind: 'Skill',
    timeLabel: '6:00',
    seconds: 360,
    prepSeconds: 0,
    prepLabel: NO_PREP,
    scenario:
      'A controlled substance prescription is presented for verification. It is missing some required information and contains a DEA number. In 6 minutes, list the five missing components, write the DEA number, show the five-step validity check, state whether the number is valid, and check the prescription for dangerous abbreviations.',
    steps: steps(
      'Read the prescription carefully. List the five required components that are missing, such as patient information, date, drug name and strength, quantity, directions, prescriber information or signature, as the scenario requires.',
      'Write the DEA number exactly as it appears on the prescription.',
      'Check the format: two letters followed by seven digits. The first letter shows the registrant type; the second letter is the first letter of the registrant\'s last name or business name.',
      'Run the five-step check-digit test: add the 1st, 3rd and 5th digits. Add the 2nd, 4th and 6th digits and multiply that sum by 2. Add the two totals. The last digit of that total must match the 7th digit of the DEA number.',
      'Write "valid" or "invalid" and state your conclusion based on the check. Show your work for every step.',
      'Check the prescription for dangerous abbreviations, acronyms or symbols from the Joint Commission Do Not Use lists, such as "U" for units, "QD" or "QOD", a trailing zero, or a missing leading zero. List any that you find.',
      'If the prescription lacks required elements, explain the next steps: do not fill it yet. Contact the prescriber to verify or clarify the missing information, document the conversation and follow pharmacy policy and law.',
    ),
    judgeQuestions: [
      'Which five required elements are missing from this prescription?',
      'What are the five steps you use to check a DEA number, and is this one valid?',
      'What do the two letters in a DEA number tell you?',
      'Which dangerous abbreviations did you find, and why are they unsafe?',
      'What would you do next if the prescriber could not be reached?',
    ],
    proTip:
      'Write each arithmetic step on its own line. Judges award points for the work, not only for the final yes or no.',
    source: RX_SOURCE,
  },
  {
    id: 'ps-withdrawing-vial',
    eventId: 'pharmacy-science',
    title: 'Withdrawing Liquid from a Vial',
    kind: 'Skill',
    timeLabel: '15:00',
    seconds: 900,
    prepSeconds: 0,
    prepLabel: NO_PREP,
    scenario:
      'A medication order calls for a measured volume from a vial of liquid medication. You will calculate the amount, work in a simulated clean room hood, withdraw the medication aseptically, label the syringe and clean up. All medications are simulated. You have 15 minutes.',
    steps: steps(
      'Obtain the medication order and calculate the volume needed, showing your work. Obtain the supplies and place them in the transport vehicle. Verbalize that you have donned PPE, washed your hands and donned sterile gloves.',
      'Verbalize cleaning the hood, naming each surface and the supplies you use. Place the supplies in the outer 6-inch staging area and the vial in the Direct Compounding Area (DCA).',
      'Remove the vial\'s flip-top cap and place it in the discard pile. Open an alcohol swab in the DCA, swab the top of the vial and discard the swab.',
      'Aseptically attach the needle to the syringe and gently screw the hub onto the syringe tip. Pull the plunger back to slightly less than the amount needed. Remove the needle cap and place it on the alcohol swab.',
      'Stabilize the vial on the hood work surface with the thumb and forefinger of your nondominant hand. Insert the needle bevel up at a 45-degree angle through the stopper. Gently push the air from the syringe into the vial.',
      'Invert the vial so the needle and syringe are below it, using your nondominant hand for the vial and your dominant hand for the syringe. Let fluid flow into the syringe, then pull back on the plunger to the desired amount if needed.',
      'Check the syringe for bubbles. Tap the syringe to move bubbles toward the hub, then push the bubbles back into the vial. Withdraw the needle and carefully recap it.',
      'Have the judge verify the correct medication and volume. Label the syringe and place the completed syringe and supplies on the transport vehicle.',
      'Discard waste in the proper containers and return unused supplies to storage. Verbalize removing all PPE in the anteroom, then wash your hands or use hand rub.',
    ),
    judgeQuestions: [
      'How do you calculate the volume you need, and what does your answer mean in milliliters?',
      'At what angle do you insert the needle through the stopper, and why do you push air into the vial first?',
      'How do you remove air bubbles from the syringe without contaminating it?',
      'Where do the vial and supplies go inside the hood, and why?',
      'What do you do after the judge verifies the volume, before you leave the hood?',
    ],
    proTip:
      'The judge awards points for the check, not only the final syringe. Ask the judge to verify the medication and volume before you cap, label or clean up.',
    source: RX_SOURCE,
  },
];
