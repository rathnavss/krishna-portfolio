import type { QuestionTuple } from './core';

export const CORE_QUESTIONS_B: QuestionTuple[] = [
  // Medical Spelling (16)
  ['medical-spelling', 'A specialist in diseases of the nervous system', ['Neuralogist', 'Neurologist', 'Neologist', 'Nurologist'], 1, 'The root neur- means nerve and -logist means specialist: neurologist.', 'easy'],
  ['medical-spelling', 'The act of swallowing', ['Diglutition', 'Deglutation', 'Deglutition', 'Digluation'], 2, 'Deglutition is the act of swallowing.', 'medium'],
  ['medical-spelling', 'An obstructing infection in which pus collects in the renal pelvis or ureter', ['Pilonephritis', 'Pyonephrosis', 'Pyonefrosis', 'Pilonefritis'], 1, 'Pyonephrosis comes from py/o (pus) + nephr/o (kidney) + -osis (condition).', 'hard'],
  ['medical-spelling', 'A nosebleed', ['Epystaxis', 'Epistaxis', 'Epistacsis', 'Epystacsis'], 1, 'Epistaxis is spelled e-p-i-s-t-a-x-i-s.', 'medium'],
  ['medical-spelling', 'Coughing up blood or blood-stained sputum', ['Hemoptisis', 'Haemoptisis', 'Hemoptysis', 'Hemoptsis'], 2, 'Hemoptysis combines hem/o (blood) + -ptysis (spitting).', 'hard'],
  ['medical-spelling', 'An abnormally low number of platelets in the blood', ['Thrombocytopena', 'Thrombocytopenia', 'Thrombocitopenia', 'Thrompocytopenia'], 1, 'Thrombocytopenia = thromb/o (clot) + cyt/o (cell) + -penia (deficiency).', 'hard'],
  ['medical-spelling', 'An enlarged liver', ['Hepatomegally', 'Hepatomegaly', 'Hepathomegaly', 'Hepatomegali'], 1, 'Hepatomegaly = hepat/o (liver) + -megaly (enlargement).', 'medium'],
  ['medical-spelling', 'Surgical removal of the gallbladder', ['Cholecystectomy', 'Cholesystectomy', 'Cholecistectomy', 'Cholecystectomey'], 0, 'Cholecystectomy = chol/e (bile) + cyst/o (sac) + -ectomy (removal).', 'hard'],
  ['medical-spelling', 'Inflammation of the sac around the heart', ['Pericarditus', 'Pericardytis', 'Pericarditis', 'Pericarditiss'], 2, 'Pericarditis = peri- (around) + cardi- (heart) + -itis (inflammation).', 'medium'],
  ['medical-spelling', 'Ringing or buzzing in the ears with no outside sound', ['Tinitus', 'Tinnitis', 'Tinnitus', 'Tinituss'], 2, 'Tinnitus has two n\'s and one t before the second i: t-i-n-n-i-t-u-s.', 'hard'],
  ['medical-spelling', 'Difficulty swallowing', ['Dysphagia', 'Disphagia', 'Dysphagya', 'Dysfagia'], 0, 'Dysphagia = dys- (difficult) + -phagia (eating or swallowing). Note the ph.', 'medium'],
  ['medical-spelling', 'A bluish tint to the skin caused by low oxygen in the blood', ['Cyanosis', 'Cianosis', 'Cyanosus', 'Cyanossis'], 0, 'Cyanosis begins with cyan- (blue) and ends in -osis.', 'medium'],
  ['medical-spelling', 'An abnormally high level of glucose in the blood', ['Hyperglycemia', 'Hyperglyceamia', 'Hyperglycimia', 'Hyperglucemia'], 0, 'Hyperglycemia = hyper- (high) + glyc/o (sugar) + -emia (blood condition).', 'medium'],
  ['medical-spelling', 'Inflammation of the stomach and intestines, often from infection', ['Gastroenteritis', 'Gastroentiritis', 'Gastrointeritis', 'Gastroenteritus'], 0, 'Gastroenteritis = gastr/o (stomach) + enter/o (intestine) + -itis (inflammation).', 'medium'],
  ['medical-spelling', 'An inner ear condition that causes vertigo, hearing loss and ringing', ['Menieres disease', "Meniere's disease", "Meniere's diseace", "Menierre's disease"], 1, "The eponym is Meniere's disease, with an apostrophe before the s.", 'hard'],
  ['medical-spelling', 'Paralysis of one side of the body', ['Hemiplega', 'Hemiplegia', 'Hemiplegea', 'Hemiplegiea'], 1, 'Hemiplegia = hemi- (half) + -plegia (paralysis).', 'medium'],

  // Medical Terminology (8)
  ['medical-terminology', 'What does the suffix -ectomy mean?', ['Cutting into', 'Surgical removal', 'Creating an opening', 'Inflammation'], 1, '-ectomy means surgical removal, as in appendectomy. -otomy is cutting into and -ostomy is creating an opening.', 'easy'],
  ['medical-terminology', 'What does the suffix -ostomy mean?', ['Surgical removal', 'Visual examination', 'Creating a surgical opening', 'Pain'], 2, '-ostomy means creating an opening, such as a colostomy. The combining form often tells you the organ involved.', 'medium'],
  ['medical-terminology', 'What does the prefix brady- mean?', ['Fast', 'Slow', 'High', 'Difficult'], 1, 'Brady- means slow, as in bradycardia. Tachy- means fast.', 'easy'],
  ['medical-terminology', 'When is the combining vowel usually dropped?', ['When the suffix begins with a vowel', 'When the suffix begins with a consonant', 'When the root has two syllables', 'It is never dropped'], 0, 'Drop the combining vowel when the suffix starts with a vowel (cardi + ac = cardiac). Keep it before a consonant (cardi + o + logy).', 'medium'],
  ['medical-terminology', 'What is the correct plural of diagnosis?', ['Diagnosises', 'Diagnosis', 'Diagnoses', 'Diagnosi'], 2, 'Terms ending in -is usually form the plural by changing -is to -es: diagnosis → diagnoses.', 'medium'],
  ['medical-terminology', 'What does cardiomegaly mean?', ['Inflammation of the heart', 'Enlargement of the heart', 'Pain in the heart', 'Removal of the heart'], 1, 'Cardi/o = heart and -megaly = enlargement, so cardiomegaly is an enlarged heart.', 'easy'],
  ['medical-terminology', 'The root hepat- refers to which organ?', ['Kidney', 'Liver', 'Stomach', 'Lung'], 1, 'Hepat- means liver, as in hepatitis or hepatomegaly. Nephr- means kidney and gastr- means stomach.', 'easy'],
  ['medical-terminology', 'What does rhinorrhea mean?', ['Nosebleed', 'Runny nose', 'Sinus infection', 'Loss of smell'], 1, 'Rhin/o = nose and -rrhea = flow or discharge, so rhinorrhea is a runny nose.', 'medium'],

  // Medical Math (6)
  ['medical-math', 'A dose is ordered as 2,000 mcg. How many milligrams is that?', ['0.2 mg', '2 mg', '20 mg', '200 mg'], 1, '1 mg = 1,000 mcg, so divide by 1,000: 2,000 mcg = 2 mg.', 'easy'],
  ['medical-math', 'A patient drinks one cup of water. How many milliliters is that?', ['120 mL', '180 mL', '240 mL', '500 mL'], 2, 'One cup is 8 fl oz. At 30 mL per ounce, 8 × 30 = 240 mL.', 'easy'],
  ['medical-math', 'The order is 750 mg. Each tablet is 250 mg. How many tablets do you give?', ['2 tablets', '2.5 tablets', '3 tablets', '4 tablets'], 2, 'Dose = (Desired ÷ Have) × Quantity = (750 ÷ 250) × 1 = 3 tablets.', 'easy'],
  ['medical-math', 'An IV bag of 500 mL is to run over 4 hours. What is the rate in mL per hour?', ['100 mL/h', '125 mL/h', '150 mL/h', '200 mL/h'], 1, '500 mL ÷ 4 h = 125 mL/h.', 'easy'],
  ['medical-math', 'A child weighs 10 kg. The order is 4 mg/kg. What is the dose?', ['4 mg', '14 mg', '40 mg', '400 mg'], 2, '10 kg × 4 mg/kg = 40 mg. Always check the result against the maximum dose.', 'easy'],
  ['medical-math', 'Convert 37°C to Fahrenheit.', ['32°F', '98.6°F', '100.4°F', '212°F'], 1, '°F = (37 × 9/5) + 32 = 66.6 + 32 = 98.6°F.', 'easy'],

  // Anatomy & Pathophysiology (6)
  ['anatomy-pathophysiology', 'Where does gas exchange between air and blood occur?', ['Bronchi', 'Trachea', 'Alveoli', 'Pleura'], 2, 'Oxygen and carbon dioxide diffuse across the thin walls of the alveoli and their surrounding capillaries.', 'easy'],
  ['anatomy-pathophysiology', 'Which structure sets the normal resting heart rate?', ['Atrioventricular node', 'Sinoatrial node', 'Bundle of His', 'Purkinje fibers'], 1, 'The SA node in the right atrium is the natural pacemaker and fires at the normal resting rate.', 'medium'],
  ['anatomy-pathophysiology', 'Which pancreatic cells release insulin?', ['Alpha cells', 'Beta cells', 'Delta cells', 'Acinar cells'], 1, 'Beta cells in the islets of Langerhans release insulin when blood glucose is high. Alpha cells release glucagon.', 'medium'],
  ['anatomy-pathophysiology', 'What is the normal pH range of arterial blood?', ['7.25–7.35', '7.35–7.45', '7.45–7.55', '6.80–7.00'], 1, 'Arterial blood pH is tightly controlled at about 7.35–7.45. Below that is acidosis and above is alkalosis.', 'easy'],
  ['anatomy-pathophysiology', 'What is the functional unit of the kidney?', ['Ureter', 'Nephron', 'Glomerulus only', 'Renal pelvis'], 1, 'The nephron is the functional unit. It includes the glomerulus, Bowman\'s capsule and the tubules.', 'easy'],
  ['anatomy-pathophysiology', 'Which set lists the classic signs of inflammation?', ['Pallor, cold, numbness, fatigue', 'Redness, heat, swelling, pain', 'Cyanosis, bradycardia, fever', 'Rash, weight loss, hair loss'], 1, 'Inflammation causes redness (rubor), heat (calor), swelling (tumor) and pain (dolor), sometimes with loss of function.', 'easy'],
];
