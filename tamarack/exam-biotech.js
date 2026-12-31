// HOSA Biotechnology mock exam bank: 125 original questions.
// 60 base items plus 15 added in round 3: industry practices and careers (+4), biotechnology in health (+4), government regulation (+4), microbiology and cell culture (+1), bacterial transformation (+1), immunological applications (+1).
// Round 6 added 30 more: industry practices and careers (+3), biotechnology in health (+3), government regulation (+3), basic laboratory skills (+4), microbiology and cell culture (+2), DNA structure and analysis (+3), bacterial transformation (+3), PCR (+3), protein structure and analysis (+3), immunological applications (+3). Every topic now has 10 to 12 questions.
// Round 7 added 20 more: +2 to each of the ten topics (industry practices and careers, biotechnology in health, government regulation, basic laboratory skills, microbiology and cell culture, DNA structure and analysis, bacterial transformation, PCR, protein structure and analysis, immunological applications). Every topic now has 12 to 14 questions.
// Source basis: 2026–27 HOSA Biotechnology event guidelines and introductory biotechnology course content. These are original practice items, not official HOSA questions.
STUDY_DATA.examBanks["biotechnology"] = [
  {
    topic: "Industry practices & careers",
    q: "Which description best fits the daily work of a biomanufacturing technician?",
    options: [
      "Designing city water systems",
      "Running and monitoring equipment that produces biological products",
      "Studying fossil fuels in geology labs",
      "Selling medical insurance plans"
    ],
    answer: 1,
    why: "Biomanufacturing technicians operate, monitor, and troubleshoot equipment such as bioreactors that make products like insulin or antibodies."
  },
  {
    topic: "Industry practices & careers",
    q: "A company uses engineered yeast to produce a fragrance compound in large tanks. Which field does this most directly illustrate?",
    options: [
      "Industrial biotechnology",
      "Forensic anthropology",
      "Marine ecology",
      "Health insurance analytics"
    ],
    answer: 0,
    why: "Industrial biotechnology uses engineered cells or enzymes to make useful products at large scale, including fragrances, fuels, and chemicals."
  },
  {
    topic: "Industry practices & careers",
    q: "Which pair correctly matches a biotechnology career with its main focus?",
    options: [
      "Bioinformatics — designing clothing for lab workers",
      "Quality control — writing advertising campaigns",
      "Bioinformatics — analyzing biological data with computers",
      "Regulatory affairs — diagnosing patients in clinics"
    ],
    answer: 2,
    why: "Bioinformatics combines biology, computer science, and statistics to analyze sequences and other biological data."
  },
  {
    topic: "Biotechnology in health",
    q: "A patient with diabetes uses human insulin made by genetically modified bacteria. This is an example of:",
    options: [
      "Recombinant protein therapy",
      "Gene therapy",
      "Organ transplantation",
      "Radiation therapy"
    ],
    answer: 0,
    why: "Human insulin produced by bacteria carrying the human insulin gene is a recombinant protein medicine."
  },
  {
    topic: "Biotechnology in health",
    q: "Which statement best explains how an mRNA vaccine helps protect against a virus?",
    options: [
      "It contains live virus that permanently changes your DNA.",
      "It carries genetic instructions for a viral protein, so immune cells learn to recognize it.",
      "It directly kills all bacteria in the blood.",
      "It replaces damaged organs with new tissue."
    ],
    answer: 1,
    why: "The mRNA gives cells temporary instructions to make a viral protein. The immune system then recognizes that protein and remembers it."
  },
  {
    topic: "Biotechnology in health",
    q: "A biotechnology company develops a test that detects a cancer-related mutation in a tumor sample. This test is best described as:",
    options: [
      "A vaccine adjuvant",
      "A food additive",
      "An industrial enzyme",
      "A diagnostic test"
    ],
    answer: 3,
    why: "A diagnostic test detects a disease, condition, or genetic change in a sample so a provider can make a care decision."
  },
  {
    topic: "Government regulation",
    q: "In the United States, which agency reviews and approves a new prescription medicine before it can be sold?",
    options: [
      "EPA",
      "FDA",
      "USDA",
      "CDC"
    ],
    answer: 1,
    why: "The Food and Drug Administration (FDA) reviews and approves new prescription drugs for safety and effectiveness."
  },
  {
    topic: "Government regulation",
    q: "Which U.S. agency mainly regulates pesticides, including those produced by pest-resistant genetically modified crops?",
    options: [
      "EPA",
      "FDA",
      "USDA",
      "NASA"
    ],
    answer: 0,
    why: "The Environmental Protection Agency (EPA) regulates pesticides under federal law, including plant-incorporated protectants in some GM crops."
  },
  {
    topic: "Government regulation",
    q: "Before a university can test a new gene-editing treatment in human volunteers, the study must first be reviewed by:",
    options: [
      "Only the student newspaper",
      "The local chamber of commerce",
      "A single volunteer, without oversight",
      "An institutional review board (IRB) and appropriate federal regulators"
    ],
    answer: 3,
    why: "Human-subjects research requires ethics review by an IRB and must follow federal rules for informed consent and safety."
  },
  {
    topic: "Basic laboratory skills",
    q: "Which micropipette should a student choose to measure 25 µL most accurately?",
    options: [
      "P10 (1–10 µL)",
      "P20 (2–20 µL)",
      "P200 (20–200 µL)",
      "P1000 (100–1000 µL)"
    ],
    answer: 2,
    why: "A 25 µL volume falls within the range of a P200 micropipette, so it gives a more accurate reading than a pipette with a much larger range."
  },
  {
    topic: "Basic laboratory skills",
    q: "A student presses the micropipette plunger to the second stop to draw up liquid. What is wrong with this technique?",
    options: [
      "Nothing is wrong; the second stop is used for aspiration.",
      "The second stop is for dispensing, so using it to aspirate may draw too much liquid.",
      "The second stop should be used only with a serological pipette.",
      "The second stop prevents the tip from sealing."
    ],
    answer: 1,
    why: "Aspirate to the first stop and dispense to the second stop. Using the second stop to aspirate draws extra liquid and makes the volume inaccurate."
  },
  {
    topic: "Basic laboratory skills",
    q: "How should a student hold a micropipette while aspirating to avoid liquid entering the body of the pipette?",
    options: [
      "At any angle, as long as the tip is submerged",
      "At about 45 degrees with the tip pressed against the side of the tube",
      "Nearly vertical, with the tip just below the liquid surface",
      "Horizontally, with the tip at the bottom of the tube"
    ],
    answer: 2,
    why: "Hold the micropipette nearly vertical and keep the tip just below the surface. Tilting or submerging it deeply can pull liquid into the shaft."
  },
  {
    topic: "Basic laboratory skills",
    q: "A balance reads 0.842 g. The student records 0.84 g. What was done?",
    options: [
      "Rounded to two decimal places",
      "Converted grams to milligrams",
      "Subtracted the tare weight",
      "Multiplied by 10"
    ],
    answer: 0,
    why: "Recording 0.84 g instead of 0.842 g keeps two decimal places, which is rounding the measurement."
  },
  {
    topic: "Basic laboratory skills",
    q: "How many grams of NaCl are needed to make 250 mL of a 2.0% (w/v) NaCl solution?",
    options: [
      "0.5 g",
      "2.0 g",
      "5.0 g",
      "50 g"
    ],
    answer: 2,
    why: "A 2.0% (w/v) solution has 2.0 g per 100 mL. For 250 mL: 2.0 g × 2.5 = 5.0 g."
  },
  {
    topic: "Basic laboratory skills",
    q: "A student needs 100 mL of a 1:5 dilution of a stock solution. What volumes should be combined?",
    options: [
      "1 mL stock + 5 mL water",
      "20 mL stock + 80 mL water",
      "5 mL stock + 100 mL water",
      "50 mL stock + 50 mL water"
    ],
    answer: 1,
    why: "A 1:5 dilution has 1 part stock and 4 parts diluent, for 5 parts total. One-fifth of 100 mL is 20 mL stock, plus 80 mL water."
  },
  {
    topic: "Basic laboratory skills",
    q: "A student wears gloves while working with a sample. Which action is acceptable?",
    options: [
      "Touch a phone screen, then return to the sample.",
      "Adjust safety glasses with a gloved hand.",
      "Remove gloves and wash hands before leaving the lab.",
      "Wash gloved hands with soap and water."
    ],
    answer: 2,
    why: "Gloves are removed before leaving the lab, then hands are washed. Gloved hands should not touch personal items or be washed like bare hands."
  },
  {
    topic: "Basic laboratory skills",
    q: "A liquid spills on the benchtop during a lab. What should the student do first?",
    options: [
      "Tell the teacher and follow the spill procedure for that substance.",
      "Wipe it up with a bare hand.",
      "Ignore it if it is clear.",
      "Pour another chemical on it to dilute it."
    ],
    answer: 0,
    why: "Report the spill and use the correct spill procedure for that chemical. Some spills need special cleanup or PPE before anyone wipes them."
  },
  {
    topic: "Microbiology & cell culture",
    q: "Why does a student flame the mouth of a culture tube after opening it and before replacing the cap?",
    options: [
      "To warm the tube so cells divide faster",
      "To create an updraft that helps keep airborne contaminants out",
      "To sterilize the cells inside the tube",
      "To add carbon dioxide to the culture"
    ],
    answer: 1,
    why: "Flaming the tube mouth creates an updraft near the opening that helps prevent airborne microbes from falling into the culture."
  },
  {
    topic: "Microbiology & cell culture",
    q: "Which medium would be best for growing a bacterial culture when the exact nutrient needs are unknown?",
    options: [
      "Distilled water only",
      "A defined medium with one vitamin",
      "Antibiotic-free saline",
      "A complex medium such as nutrient agar or LB broth"
    ],
    answer: 3,
    why: "Complex media contain yeast extract, peptones, or other digests that supply many nutrients, so they support a wide range of bacteria."
  },
  {
    topic: "Microbiology & cell culture",
    q: "A culture tube of clear broth becomes cloudy after incubation. What is the most likely explanation?",
    options: [
      "The broth has frozen.",
      "The bacteria have all died.",
      "The bacteria have grown and multiplied.",
      "The pH has become perfectly neutral."
    ],
    answer: 2,
    why: "Cloudiness, or turbidity, happens when many bacterial cells scatter light in the broth, which shows growth."
  },
  {
    topic: "Microbiology & cell culture",
    q: "A cell culture is growing in a CO2 incubator. Why is CO2 important?",
    options: [
      "It kills all fungi in the incubator.",
      "It helps maintain the pH of the culture medium.",
      "It provides the main source of carbon for cell division.",
      "It replaces the need for sterile technique."
    ],
    answer: 1,
    why: "Carbon dioxide works with bicarbonate in the medium to keep the pH near the range cells need for healthy growth."
  },
  {
    topic: "Microbiology & cell culture",
    q: "Which observation most strongly suggests contamination in a cell culture flask?",
    options: [
      "Cells are attached and dividing as expected.",
      "The medium is clear and pink-red.",
      "Sudden cloudiness, odd color change, and many tiny moving particles appear.",
      "The incubator door is closed."
    ],
    answer: 2,
    why: "Cloudiness, a rapid color shift, and tiny moving particles can signal bacterial or fungal growth. Healthy medium is normally clear."
  },
  {
    topic: "Microbiology & cell culture",
    q: "Why are antibiotics sometimes added to cell culture media?",
    options: [
      "To help animal cells grow larger",
      "To prevent bacterial growth and protect the culture",
      "To turn the cells into bacteria",
      "To replace the need for incubation"
    ],
    answer: 1,
    why: "Antibiotics in culture media help suppress bacterial contamination, though they do not replace aseptic technique."
  },
  {
    topic: "Microbiology & cell culture",
    q: "A student streaks a plate and sees well-separated colonies after incubation. What is the main purpose of this technique?",
    options: [
      "To produce a pure culture and isolate single colonies",
      "To count viruses",
      "To dye the bacteria different colors",
      "To make all bacteria grow in one large lawn"
    ],
    answer: 0,
    why: "Streaking dilutes the cells across the agar so individual cells can grow into separate colonies, which helps isolate a pure culture."
  },
  {
    topic: "DNA structure & analysis",
    q: "Which statement correctly describes antiparallel strands in DNA?",
    options: [
      "Both strands run in the same 5′ to 3′ direction.",
      "One strand runs 5′ to 3′ while the other runs 3′ to 5′.",
      "One strand is made of RNA and one is made of protein.",
      "The strands are held together by peptide bonds."
    ],
    answer: 1,
    why: "The two DNA strands lie in opposite directions: one runs 5′ to 3′ and the complementary strand runs 3′ to 5′."
  },
  {
    topic: "DNA structure & analysis",
    q: "A DNA sample has 30% adenine. What percentage of guanine should it have?",
    options: [
      "20%",
      "30%",
      "40%",
      "70%"
    ],
    answer: 0,
    why: "A = T = 30%, so A + T = 60%. The remaining 40% is split equally between C and G, giving 20% guanine."
  },
  {
    topic: "DNA structure & analysis",
    q: "Which enzyme unwinds the DNA double helix during replication?",
    options: [
      "Ligase",
      "RNA polymerase",
      "Helicase",
      "Amylase"
    ],
    answer: 2,
    why: "Helicase breaks the hydrogen bonds between bases and unwinds the double helix so replication can begin."
  },
  {
    topic: "DNA structure & analysis",
    q: "A restriction enzyme recognizes the sequence GAATTC and cuts between G and A. What type of end does this commonly produce?",
    options: [
      "Blunt ends",
      "Sticky ends with a single-stranded overhang",
      "Peptide bonds",
      "Double-stranded RNA"
    ],
    answer: 1,
    why: "EcoRI cuts GAATTC to leave an AATT single-stranded overhang. Ends like this are called sticky ends."
  },
  {
    topic: "DNA structure & analysis",
    q: "In gel electrophoresis, four DNA fragments have sizes 200, 500, 900, and 1500 bp. Which fragment should travel farthest from the well?",
    options: [
      "200 bp",
      "500 bp",
      "900 bp",
      "1500 bp"
    ],
    answer: 0,
    why: "Smaller DNA fragments move more easily through the pores of the gel, so the 200 bp fragment travels farthest."
  },
  {
    topic: "DNA structure & analysis",
    q: "A student loads DNA samples into wells near the negative electrode. Why?",
    options: [
      "DNA is positively charged and moves toward the negative electrode.",
      "DNA is negatively charged and moves toward the positive electrode at the far end.",
      "The wells need to be positive for DNA to dissolve.",
      "DNA moves by gravity only."
    ],
    answer: 1,
    why: "The phosphate groups make DNA negative, so it migrates away from the negative electrode and toward the positive electrode."
  },
  {
    topic: "DNA structure & analysis",
    q: "A gel shows a sample lane with bands at 800 bp and 300 bp, while an uncut control shows one band at 1100 bp. What is the best conclusion?",
    options: [
      "The enzyme did not cut the sample.",
      "The sample DNA was cut into two fragments whose sizes add to about 1100 bp.",
      "The DNA sample was single-stranded RNA.",
      "The 300 bp fragment is larger than the 800 bp fragment."
    ],
    answer: 1,
    why: "The two sample bands total about 1100 bp, the same size as the uncut control, so the enzyme likely cut the DNA into two pieces."
  },
  {
    topic: "DNA structure & analysis",
    q: "A researcher wants to detect a specific DNA sequence among many fragments. Which method is designed for this?",
    options: [
      "Bradford assay",
      "ELISA",
      "Southern blot",
      "SDS-PAGE"
    ],
    answer: 2,
    why: "A Southern blot separates DNA fragments, transfers them to a membrane, and uses a labeled probe to find a specific sequence."
  },
  {
    topic: "Bacterial transformation",
    q: "What is the purpose of using calcium chloride and heat shock in a bacterial transformation protocol?",
    options: [
      "To cut the plasmid into smaller pieces",
      "To turn the plasmid into RNA",
      "To kill bacteria that do not take up plasmid",
      "To make the bacterial cell membrane more able to take up plasmid DNA"
    ],
    answer: 3,
    why: "Calcium chloride and a brief heat shock make competent cells more permeable so plasmid DNA can enter."
  },
  {
    topic: "Bacterial transformation",
    q: "A plasmid used for transformation carries an ampicillin resistance gene. After heat shock, the cells are plated on ampicillin agar. What does growth on the plate show?",
    options: [
      "All cells on the plate are untransformed.",
      "The growing colonies likely took up the plasmid.",
      "The bacteria can now make human insulin without any gene insert.",
      "Ampicillin caused the plasmid to replicate outside the cell."
    ],
    answer: 1,
    why: "Only cells that took up the plasmid with the ampicillin resistance gene can survive and grow on the antibiotic plate."
  },
  {
    topic: "Bacterial transformation",
    q: "Which plasmid feature allows it to be copied inside a bacterial host?",
    options: [
      "A selectable marker",
      "A promoter",
      "An origin of replication",
      "A restriction site"
    ],
    answer: 2,
    why: "The origin of replication is the site where DNA replication begins, so the plasmid can be copied in the host cell."
  },
  {
    topic: "Bacterial transformation",
    q: "A student calculates transformation efficiency. There are 240 colonies on the plate, and 0.5 µg of plasmid DNA was used. What is the transformation efficiency?",
    options: [
      "120 transformants/µg",
      "240 transformants/µg",
      "480 transformants/µg",
      "4,800 transformants/µg"
    ],
    answer: 2,
    why: "Transformation efficiency = colonies ÷ DNA used = 240 ÷ 0.5 = 480 transformants per µg."
  },
  {
    topic: "Bacterial transformation",
    q: "In a blue-white screening experiment, a colony is white on a plate containing X-gal. What is the most likely explanation?",
    options: [
      "It contains a recombinant plasmid with an interrupted lacZ gene.",
      "It has no plasmid at all.",
      "It is a contaminating virus.",
      "Its lacZ gene is working normally."
    ],
    answer: 0,
    why: "Inserting DNA into lacZ stops the enzyme from making blue product, so recombinant colonies usually stay white."
  },
  {
    topic: "Bacterial transformation",
    q: "Which sequence correctly describes the main steps of a simple heat-shock transformation?",
    options: [
      "Plate cells on antibiotic → heat shock → add plasmid → incubate",
      "Add plasmid to competent cells → incubate on ice → heat shock → ice → add recovery broth → plate on selective medium",
      "Heat shock cells → add antibiotic → add plasmid → freeze",
      "Add plasmid → immediately plate on antibiotic → heat shock"
    ],
    answer: 1,
    why: "Cells are made competent, mixed with plasmid on ice, heat shocked, chilled, given recovery broth, and then plated on selective medium."
  },
  {
    topic: "PCR",
    q: "What is the function of primers in PCR?",
    options: [
      "They join Okazaki fragments.",
      "They cut the template DNA.",
      "They provide a starting point for DNA polymerase by binding to complementary sequences.",
      "They proofread the new DNA strand."
    ],
    answer: 2,
    why: "Primers are short single-stranded DNA pieces that bind the template and give DNA polymerase a free 3′ end to extend."
  },
  {
    topic: "PCR",
    q: "A PCR reaction starts with one double-stranded DNA target. How many target copies are present after 5 perfect cycles?",
    options: [
      "5",
      "10",
      "25",
      "32"
    ],
    answer: 3,
    why: "The target doubles each cycle: 2^5 = 32 copies after five perfect cycles."
  },
  {
    topic: "PCR",
    q: "Which reagent is missing from this PCR mixture: template DNA, forward primer, reverse primer, dNTPs, buffer, and MgCl2?",
    options: [
      "Taq DNA polymerase",
      "Agarose",
      "Ethidium bromide",
      "A restriction enzyme"
    ],
    answer: 0,
    why: "Taq DNA polymerase is required to add nucleotides and extend the new DNA strands. Agarose and stains are used later for gel analysis."
  },
  {
    topic: "PCR",
    q: "During the annealing step of PCR, what happens?",
    options: [
      "Hydrogen bonds between complementary bases break.",
      "Primers bind to complementary sequences on the single-stranded template.",
      "Taq polymerase adds nucleotides to the primer.",
      "The DNA fragments are stained and viewed under UV light."
    ],
    answer: 1,
    why: "Annealing is the cooler step where primers base-pair with their complementary target sequences so polymerase can begin."
  },
  {
    topic: "PCR",
    q: "A PCR machine holds the reaction at 95°C for 30 seconds. What is the purpose of this step?",
    options: [
      "To separate the two DNA strands by breaking hydrogen bonds",
      "To allow primers to bind",
      "To activate Taq polymerase at its best temperature",
      "To cool the reaction for storage"
    ],
    answer: 0,
    why: "High temperature denatures the double-stranded DNA by breaking the hydrogen bonds between complementary bases."
  },
  {
    topic: "PCR",
    q: "A scientist runs PCR with a primer that binds perfectly to a sequence found only in the target gene. What does this mainly help ensure?",
    options: [
      "The DNA polymerase will not need dNTPs.",
      "The reaction will amplify the wrong region.",
      "The amplified product will be specifically from the target region.",
      "The DNA will separate into single genes."
    ],
    answer: 2,
    why: "Primer specificity controls which region is copied. A primer that matches only the target sequence helps amplify that region rather than random DNA."
  },
  {
    topic: "PCR",
    q: "A PCR reaction shows a product in the positive control lane but no product in the patient sample lane. What is the best next interpretation?",
    options: [
      "The PCR machine definitely failed, because the positive control worked.",
      "The patient sample definitely contains more target DNA than the control.",
      "The negative control must have been contaminated.",
      "The patient sample may lack the target sequence, or its DNA may be degraded or inhibited."
    ],
    answer: 3,
    why: "A working positive control shows the reaction can amplify. A blank patient lane may mean the target is absent, the DNA is degraded, or an inhibitor is present."
  },
  {
    topic: "PCR",
    q: "Why is a negative control, containing no template DNA, included in a PCR experiment?",
    options: [
      "To show whether contamination or primer dimers created a false product",
      "To guarantee that the target sequence will amplify",
      "To measure the exact concentration of protein in the sample",
      "To keep Taq polymerase from working"
    ],
    answer: 0,
    why: "A no-template control should show no product. If it does show a band, contamination or primer dimers may be causing a false positive."
  },
  {
    topic: "Protein structure & analysis",
    q: "Which bond links amino acids together in a protein chain?",
    options: [
      "Hydrogen bond",
      "Glycosidic bond",
      "Phosphodiester bond",
      "Peptide bond"
    ],
    answer: 3,
    why: "Peptide bonds form between the amino group of one amino acid and the carboxyl group of the next, creating the protein backbone."
  },
  {
    topic: "Protein structure & analysis",
    q: "A protein's function is most directly determined by which combination?",
    options: [
      "Its three-dimensional shape and chemical properties",
      "Its color and temperature only",
      "Its ability to dissolve in water only",
      "The number of hydrogen atoms only"
    ],
    answer: 0,
    why: "A protein's shape, especially its active site or binding surfaces, and its chemical properties determine how it interacts with other molecules."
  },
  {
    topic: "Protein structure & analysis",
    q: "During the Bradford assay, a student records absorbance at 595 nm. What does a higher absorbance reading generally indicate?",
    options: [
      "A lower concentration of protein in the sample",
      "The complete absence of protein",
      "A larger DNA fragment",
      "A higher concentration of protein in the sample"
    ],
    answer: 3,
    why: "More protein binds more Coomassie dye, which increases absorbance at 595 nm within the assay's linear range."
  },
  {
    topic: "Protein structure & analysis",
    q: "A Bradford standard curve gives the equation y = 0.025x + 0.05, where y is absorbance and x is protein concentration in µg/mL. A sample has absorbance 0.30. What is its protein concentration?",
    options: [
      "10 µg/mL",
      "12 µg/mL",
      "20 µg/mL",
      "30 µg/mL"
    ],
    answer: 0,
    why: "Subtract the intercept: 0.30 − 0.05 = 0.25. Divide by the slope: 0.25 ÷ 0.025 = 10 µg/mL."
  },
  {
    topic: "Protein structure & analysis",
    q: "Why is bovine serum albumin (BSA) used in a Bradford assay?",
    options: [
      "It is an enzyme that digests unknown proteins.",
      "It is a dye that turns blue only in the presence of DNA.",
      "It is an antibiotic that selects transformed bacteria.",
      "It is a standard protein of known concentration used to build a calibration curve."
    ],
    answer: 3,
    why: "Known BSA concentrations are measured to make a standard curve, which converts sample absorbance into protein concentration."
  },
  {
    topic: "Protein structure & analysis",
    q: "Which treatment would most likely denature a protein and destroy its function?",
    options: [
      "Cooling it to 4°C",
      "Adding a buffer at its normal pH",
      "Keeping it in its normal folded shape",
      "Heating it to a very high temperature or changing its pH drastically"
    ],
    answer: 3,
    why: "Extreme heat or large pH changes disrupt hydrogen bonds and other interactions that hold the protein in its working shape."
  },
  {
    topic: "Protein structure & analysis",
    q: "A student measures the same protein sample three times and gets 0.48, 0.49, and 0.48 absorbance. What do these results show?",
    options: [
      "High accuracy but poor precision",
      "Poor precision, because the readings are not identical",
      "The assay definitely failed",
      "High precision, because the readings are close together"
    ],
    answer: 3,
    why: "Precision describes how close repeated measurements are to each other. These readings are close together, so precision is high; accuracy cannot be judged without a known value."
  },
  {
    topic: "Protein structure & analysis",
    q: "A protein sample has a high absorbance in the Bradford assay, but the student used a standard curve made with a different dye. What is the main problem with this analysis?",
    options: [
      "A standard curve can never be used to estimate protein concentration.",
      "Higher absorbance always means lower protein concentration.",
      "The standard curve must match the assay conditions and reagent so the comparison is valid.",
      "BSA standards should be measured at 260 nm instead."
    ],
    answer: 2,
    why: "A standard curve is only valid for the same assay chemistry, wavelength, and conditions. A curve made with a different dye cannot be compared directly."
  },
  {
    topic: "Immunological applications",
    q: "Which statement best describes an antibody?",
    options: [
      "A protein that cuts DNA at specific sequences",
      "A sugar that provides energy to immune cells",
      "An enzyme that copies RNA into DNA",
      "A protein made by B cells that binds to a specific antigen"
    ],
    answer: 3,
    why: "Antibodies are proteins produced by B cells (plasma cells) that recognize and bind specific antigens with high selectivity."
  },
  {
    topic: "Immunological applications",
    q: "In a sandwich ELISA, what is the role of the capture antibody?",
    options: [
      "It binds the target antigen to the well so it can be detected.",
      "It cuts the antigen into smaller pieces.",
      "It amplifies the antigen DNA by PCR.",
      "It washes away all proteins, including the target."
    ],
    answer: 0,
    why: "The capture antibody coats the well and binds the target antigen. A second, detection antibody then binds the captured antigen to produce a signal."
  },
  {
    topic: "Immunological applications",
    q: "A student forgets to wash the wells after adding the detection antibody in an ELISA. What is the most likely result?",
    options: [
      "The substrate cannot react at all, so every well stays colorless.",
      "The capture antibody will be destroyed by the enzyme.",
      "Only true positive samples will show color.",
      "Extra enzyme-linked antibody remains, causing false color in negative wells."
    ],
    answer: 3,
    why: "Washing removes unbound detection antibody. Without it, leftover enzyme can change the substrate and create a false positive signal."
  },
  {
    topic: "Immunological applications",
    q: "Which statement best explains why a monoclonal antibody is useful in a diagnostic test?",
    options: [
      "It binds to many different proteins at once.",
      "It is made by a single bacterial colony.",
      "It binds to one specific target, which makes the test selective.",
      "It changes the patient's DNA to stop the disease."
    ],
    answer: 2,
    why: "A monoclonal antibody comes from one clone of cells and recognizes one specific target, so the test is less likely to react with unrelated molecules."
  },
  {
    topic: "Immunological applications",
    q: "A patient's blood sample gives a positive result in an ELISA for antibodies against a virus. What does this most likely show?",
    options: [
      "The patient has no immune response to the virus.",
      "The patient is currently infected with every virus tested.",
      "The patient's red blood cells have been destroyed.",
      "The patient has antibodies that recognize the viral antigen, which may come from past infection or vaccination."
    ],
    answer: 3,
    why: "An antibody test detects the immune response, not necessarily active virus. Antibodies can remain after past infection or vaccination."
  },
  {
    topic: "Immunological applications",
    q: "Why is a blocking step, such as adding bovine serum albumin, used in an ELISA?",
    options: [
      "To amplify the target antigen using PCR",
      "To make the target antigen dissolve in the wash buffer",
      "To cut the detection antibody into smaller pieces",
      "To cover empty binding sites on the well and reduce non-specific background signal"
    ],
    answer: 3,
    why: "Blocking proteins coat open surfaces in the well so antibodies do not stick directly to the plastic, which lowers background color."
  },
  {
    topic: "Industry practices & careers",
    q: "Which professional focuses on the ethical, legal, and social questions raised by gene editing and other biotechnology?",
    options: ["A bioethicist", "A quality assurance technician", "A biomanufacturing operator", "A sales representative"],
    answer: 0,
    why: "A bioethicist studies the moral and policy questions that new biological technology creates, such as consent, fairness, and limits on gene editing."
  },
  {
    topic: "Industry practices & careers",
    q: "What is the main job of a quality assurance (QA) technician in a biotechnology company?",
    options: ["Designing new marketing campaigns", "Repairing computers in the office", "Checking that processes and products meet standards and documented procedures", "Managing payroll for the company"],
    answer: 2,
    why: "QA staff audit records, equipment, and products against written standards so that every batch is safe, consistent, and traceable."
  },
  {
    topic: "Industry practices & careers",
    q: "Corn engineered to resist insect pests is an example of which field of biotechnology?",
    options: ["Medical biotechnology", "Agricultural biotechnology", "Industrial biotechnology", "Forensic biotechnology"],
    answer: 1,
    why: "Agricultural biotechnology improves crops and animals for farming, such as pest-resistant corn or drought-tolerant plants."
  },
  {
    topic: "Industry practices & careers",
    q: "A biomanufacturing technician works under good manufacturing practice (GMP). Which habit best follows GMP?",
    options: ["Recording each step and measurement accurately at the time it is done", "Writing batch records from memory at the end of the week", "Changing the written procedure when a step feels slow", "Skipping training after the first month on the job"],
    answer: 0,
    why: "GMP requires accurate, timely records that show exactly what was done and by whom. The record proves the product was made the same safe way every time."
  },
  {
    topic: "Biotechnology in health",
    q: "What is the main goal of gene therapy for a disease caused by a single faulty gene?",
    options: ["To kill all bacteria in the patient's body", "To replace the patient's whole immune system", "To lower the price of the patient's medicine", "To deliver a working copy of the gene or correct the faulty gene in the patient's cells"],
    answer: 3,
    why: "Gene therapy aims to fix the cause of a genetic disease by adding a working gene or editing the faulty one in target cells."
  },
  {
    topic: "Biotechnology in health",
    q: "A lab tests a patient's gene variants to predict how well a medicine may work and what dose is safe. This is called:",
    options: ["Pharmacogenomics", "Forensic DNA profiling", "Cloning", "Bioinformatics"],
    answer: 0,
    why: "Pharmacogenomics links a person's genes to drug response. The results help doctors choose medicines and doses that fit the patient."
  },
  {
    topic: "Biotechnology in health",
    q: "A measurable biological sign, such as a protein or gene change, that helps detect a disease or track treatment is called a:",
    options: ["Plasmid", "Biomarker", "Buffer", "Contaminant"],
    answer: 1,
    why: "A biomarker is a biological indicator that can be measured and linked to a health condition or treatment response."
  },
  {
    topic: "Biotechnology in health",
    q: "The hepatitis B vaccine is made by putting a gene for a viral surface protein into yeast cells. This is an example of:",
    options: ["A live weakened whole virus", "An antibiotic", "A recombinant protein vaccine", "A monoclonal antibody"],
    answer: 2,
    why: "The yeast cells read the inserted gene and produce a viral surface protein. The immune system learns to recognize that protein without being exposed to a whole virus."
  },
  {
    topic: "Government regulation",
    q: "Which U.S. agency inspects meat and poultry and also oversees rules for some genetically engineered crops?",
    options: ["FDA", "EPA", "FTC", "USDA"],
    answer: 3,
    why: "The U.S. Department of Agriculture manages farm and food rules, including meat and poultry inspection and regulation of genetically engineered organisms."
  },
  {
    topic: "Government regulation",
    q: "What is the FDA's main role when a company wants to sell a new at-home diagnostic test kit?",
    options: ["To set the retail price of the kit", "To review evidence that the test is safe and works as claimed before it is marketed", "To write the company's advertising", "To collect the tax on the kit"],
    answer: 1,
    why: "The FDA regulates medical devices, including at-home tests. The review checks that the test is accurate and safe for users before it reaches the market."
  },
  {
    topic: "Government regulation",
    q: "What is the purpose of good laboratory practice (GLP) rules?",
    options: ["To make lab studies faster by skipping records", "To replace safety training in labs", "To make sure study data are reliable, planned, recorded, and traceable", "To keep study results secret from regulators"],
    answer: 2,
    why: "GLP sets standards for how studies are planned, performed, recorded, and reported so regulators can trust the data."
  },
  {
    topic: "Government regulation",
    q: "What is the main job of an institutional review board (IRB) at a research hospital?",
    options: ["To recruit patients for studies", "To set the price of new drugs", "To run laboratory equipment", "To protect the rights and welfare of human research participants"],
    answer: 3,
    why: "An IRB reviews research plans and consent forms before and during a study to make sure human participants are informed, safe, and treated fairly."
  },
  {
    topic: "Microbiology & cell culture",
    q: "Why is a cell culture often handled inside a biosafety cabinet or laminar flow hood?",
    options: ["Filtered airflow helps protect the culture from contamination and can also protect the worker", "It keeps the culture warm without an incubator", "It speeds up cell growth", "It removes nutrients from the air"],
    answer: 0,
    why: "The cabinet pulls air through filters and moves it in a controlled flow. That keeps airborne microbes away from the sterile work area and limits exposure for the worker."
  },
  {
    topic: "Bacterial transformation",
    q: "In a heat-shock transformation, why are the bacteria kept on ice after the plasmid is added?",
    options: ["To speed up cell division before the heat step", "To keep the cells cold and stable so the plasmid can associate with the competent cells before heat shock", "To kill cells that did not take up plasmid", "To melt the plasmid so it can enter the cell"],
    answer: 1,
    why: "Cold keeps the competent cells stable and lets plasmid DNA interact with the cell surface. The short heat shock then helps the DNA enter."
  },
  {
    topic: "Immunological applications",
    q: "Why does a second exposure to the same antigen often produce a faster and stronger antibody response than the first?",
    options: ["The antigen becomes weaker each time", "The body stops making antibodies after the first exposure", "Memory B and T cells from the first exposure respond quickly", "The second exposure uses a different kind of antibody"],
    answer: 2,
    why: "The first exposure creates memory cells. On the second exposure those cells multiply fast and make more antibodies in less time."
  },
  {
    topic: "Industry practices & careers",
    q: "A biotech company keeps a written document that gives the exact steps a technician must follow to run a routine lab procedure the same way every time. What is this document called?",
    options: [
      "A standard operating procedure (SOP)",
      "A marketing plan",
      "A patent application",
      "A purchase order"
    ],
    answer: 0,
    why: "An SOP gives step-by-step instructions for a task so that every worker gets consistent, safe results. A marketing plan, patent, and purchase order do not give lab steps."
  },
  {
    topic: "Industry practices & careers",
    q: "A company wants to move a lab process from a 2 L flask to a 2,000 L bioreactor. Which team mainly works on mixing, oxygen supply, and temperature control at the larger size?",
    options: [
      "Sales representatives",
      "Process development engineers",
      "Patent lawyers",
      "Billing specialists"
    ],
    answer: 1,
    why: "Process development engineers scale up a process and adjust conditions such as mixing, aeration, and temperature so cells stay healthy in large tanks. Sales and legal staff do not design the process."
  },
  {
    topic: "Industry practices & careers",
    q: "Why must a technician record lab data with the date, initials, and clear corrections that show what changed?",
    options: [
      "To make the notebook look neat for visitors",
      "To use extra pages in the notebook",
      "To keep a traceable record that others can check and trust",
      "To avoid writing a standard operating procedure"
    ],
    answer: 2,
    why: "Good documentation lets a reviewer see who did what and when, which supports quality and safety. Neatness alone is not the reason for signing, dating, and correcting entries."
  },
  {
    topic: "Biotechnology in health",
    q: "A company uses bacteria to make human growth hormone instead of extracting it from human tissue. What is the main advantage of this method?",
    options: [
      "It guarantees the hormone needs no quality testing",
      "It gives a reliable supply with lower risk of human disease transmission",
      "It makes the hormone chemically identical to plastic",
      "It can only be made inside a patient's body"
    ],
    answer: 1,
    why: "Recombinant bacteria can be grown in large amounts and do not carry human tissue pathogens. Quality testing is still required, and the product is a protein, not plastic."
  },
  {
    topic: "Biotechnology in health",
    q: "A company makes a rapid home test that detects a viral protein from a nasal swab in 15 minutes. Which health benefit does it most directly provide?",
    options: [
      "A permanent cure for the virus",
      "A way to edit the person's genes",
      "A replacement for all hospital labs",
      "Faster results that help people decide on care and isolate sooner"
    ],
    answer: 3,
    why: "A rapid test gives a quick result so a person can seek advice and limit contact with others sooner. It does not cure the virus or change genes, and it does not replace hospital testing."
  },
  {
    topic: "Biotechnology in health",
    q: "Why do scientists use animal models in early biomedical research before human trials?",
    options: [
      "To skip regulatory review",
      "To replace all cell studies",
      "To study disease and test safety in a living system before testing in people",
      "To make human trials longer"
    ],
    answer: 2,
    why: "Animal studies can show how a treatment affects a whole living system before it is given to people. They add to cell studies; they do not replace ethics review or safety rules."
  },
  {
    topic: "Government regulation",
    q: "A lab plans work that involves recombinant DNA. Which campus group must review the work for biosafety before it starts?",
    options: [
      "The Institutional Review Board (IRB)",
      "The Institutional Biosafety Committee (IBC)",
      "The marketing department",
      "The billing office"
    ],
    answer: 1,
    why: "An IBC reviews research with recombinant DNA and biohazardous agents and sets containment rules. An IRB reviews studies with human participants, not lab biosafety."
  },
  {
    topic: "Government regulation",
    q: "Before a company can sell a new prescription medicine in the United States, which agency must approve the drug?",
    options: [
      "The Food and Drug Administration (FDA)",
      "The local chamber of commerce",
      "The Occupational Safety and Health Administration (OSHA)",
      "The Department of Transportation"
    ],
    answer: 0,
    why: "The FDA reviews safety and effectiveness data before approving a new drug for sale. OSHA protects workers, and the other groups have no role in drug approval."
  },
  {
    topic: "Government regulation",
    q: "Which situation is most directly covered by OSHA rules?",
    options: [
      "The price of a new lab instrument",
      "The patent on a new gene",
      "The size of a company's marketing budget",
      "Required safety training and protection from hazards for workers"
    ],
    answer: 3,
    why: "OSHA sets workplace safety rules, including training and protection from hazards. Prices, patents, and marketing budgets are not workplace safety rules."
  },
  {
    topic: "Basic laboratory skills",
    q: "A student needs to weigh 1.5 g of a powder on an analytical balance. Which tool should the student use to hold and adjust the powder?",
    options: [
      "A clean spatula and a weighing boat",
      "A 10 mL graduated cylinder",
      "A micropipette with a 1000 µL tip",
      "A classroom thermometer"
    ],
    answer: 0,
    why: "A spatula and weighing boat let the student add and remove powder safely without spilling on the balance. A cylinder, pipette, and thermometer are not used to hold dry powder for weighing."
  },
  {
    topic: "Basic laboratory skills",
    q: "How should a student read the volume in a graduated cylinder to reduce error?",
    options: [
      "Read from above so the numbers are visible",
      "Read the bottom of the meniscus at eye level",
      "Read the top of the liquid at an angle",
      "Estimate from the side and add 10%"
    ],
    answer: 1,
    why: "Reading at eye level at the bottom of the curved meniscus avoids parallax error. Viewing from above or at an angle gives a volume that is too high or too low."
  },
  {
    topic: "Basic laboratory skills",
    q: "What is the main reason to label a reagent bottle with its name, concentration, and date prepared?",
    options: [
      "To make the bottle heavier",
      "To change the chemical's properties",
      "To identify the contents and prevent misuse or wrong mixing",
      "To make the label easier to recycle"
    ],
    answer: 2,
    why: "A clear label tells everyone what is in the bottle and how old it is, which prevents wrong use or dangerous mixing. Labels do not change the chemical."
  },
  {
    topic: "Basic laboratory skills",
    q: "A student finishes an experiment with used tips, gloves, and a leftover chemical solution. What is the best cleanup practice?",
    options: [
      "Put everything in the regular trash to save time",
      "Pour the chemical down the sink without checking the rules",
      "Leave the items on the bench for the next class",
      "Follow the lab's waste rules and place each item in the correct container"
    ],
    answer: 3,
    why: "Different wastes need different containers, and some chemicals must not go down the sink. Leaving waste on the bench also creates a hazard for others."
  },
  {
    topic: "Microbiology & cell culture",
    q: "Which biosafety level is used for work with dangerous agents that can cause serious or deadly disease and often require special containment and vaccines?",
    options: [
      "BSL-1",
      "BSL-2",
      "BSL-3",
      "BSL-4"
    ],
    answer: 3,
    why: "BSL-4 is the highest containment level and is used for dangerous agents with no or few treatments. BSL-1 and BSL-2 handle lower-risk agents, and BSL-3 handles serious but more treatable agents."
  },
  {
    topic: "Microbiology & cell culture",
    q: "A student wants to move cells into a new flask. Which practice best protects the culture from contamination?",
    options: [
      "Work swiftly with sterile pipettes and flasks, and close containers when not in use",
      "Touch the inside of the flask neck with ungloved fingers",
      "Leave the flask open so fresh room air can enter",
      "Reuse a pipette from another sample if it looks clean"
    ],
    answer: 0,
    why: "Aseptic technique keeps microbes out by using sterile tools and keeping containers closed when possible. Touching the neck, leaving the flask open, or reusing a pipette can add contaminants."
  },
  {
    topic: "DNA structure & analysis",
    q: "Which base-pairing rule is correct for a DNA double helix?",
    options: [
      "A pairs with G; C pairs with T",
      "A pairs with C; T pairs with G",
      "A pairs with T; C pairs with G",
      "A pairs with A; T pairs with T"
    ],
    answer: 2,
    why: "Adenine pairs with thymine through two hydrogen bonds, and cytosine pairs with guanine through three. The other pairings do not fit the shape and bonding of the bases."
  },
  {
    topic: "DNA structure & analysis",
    q: "In a simple DNA extraction from fruit, why is ice-cold alcohol added to the filtered mixture?",
    options: [
      "DNA is insoluble in cold alcohol and forms a visible precipitate",
      "Alcohol cuts DNA into small fragments",
      "Alcohol adds positive charge to DNA",
      "Alcohol turns DNA into protein"
    ],
    answer: 0,
    why: "DNA dissolves in water but comes out of solution in cold alcohol, so it collects as a white stringy layer. Alcohol does not cut DNA or change it into protein."
  },
  {
    topic: "DNA structure & analysis",
    q: "A single base pair in a DNA sequence is changed to a different base. What is this change called?",
    options: [
      "A plasmid",
      "A karyotype",
      "A point mutation",
      "A restriction site"
    ],
    answer: 2,
    why: "A point mutation is a change at one base pair position. A plasmid is a small circle of DNA, a karyotype is a picture of chromosomes, and a restriction site is a sequence an enzyme cuts."
  },
  {
    topic: "Bacterial transformation",
    q: "Which part of an engineered plasmid is designed as a short region with several restriction sites where a new gene can be inserted?",
    options: [
      "A multiple cloning site (polylinker)",
      "The origin of replication",
      "A ribosomal RNA gene",
      "The bacterial chromosome"
    ],
    answer: 0,
    why: "A multiple cloning site has several unique restriction sites so a gene can be inserted in a planned spot. The origin of replication is for copying the plasmid, and the chromosome is separate DNA."
  },
  {
    topic: "Bacterial transformation",
    q: "After heat shock, a student adds warm nutrient broth and waits before plating the cells. Why is this recovery period important?",
    options: [
      "It kills bacteria that did not take up a plasmid",
      "It makes the antibiotic stronger",
      "It removes the plasmid from the cells",
      "It lets cells recover and express the antibiotic resistance gene before they face antibiotic plates"
    ],
    answer: 3,
    why: "The cells need time to repair the heat shock and make the resistance protein before they meet antibiotic. The broth does not kill cells or remove plasmid."
  },
  {
    topic: "Bacterial transformation",
    q: "A plasmid carries the gene for green fluorescent protein (GFP). How could a student tell that some bacteria took up the plasmid?",
    options: [
      "The colonies grow only without antibiotic",
      "The colonies glow under blue or ultraviolet light",
      "The agar turns blue in the dark",
      "The bacteria become eukaryotic"
    ],
    answer: 1,
    why: "Bacteria that take up the plasmid make GFP and glow under blue or ultraviolet light. The other results do not follow from the GFP gene."
  },
  {
    topic: "PCR",
    q: "What is the role of magnesium ions (Mg2+) in a PCR mixture?",
    options: [
      "They unwind the DNA helix",
      "They join primers to each other",
      "They act as a cofactor that helps DNA polymerase work",
      "They destroy extra dNTPs"
    ],
    answer: 2,
    why: "Mg2+ is a cofactor that DNA polymerase needs to add nucleotides. Heat separates the strands, and primers bind to the template rather than to each other."
  },
  {
    topic: "PCR",
    q: "A PCR machine holds the reaction at 72°C. What happens at this step?",
    options: [
      "Hydrogen bonds break and the strands separate",
      "Primers bind to the template",
      "The DNA is cut into fragments",
      "DNA polymerase adds nucleotides to the primer and builds the new strand"
    ],
    answer: 3,
    why: "72°C is the extension step, where DNA polymerase builds the new strand. Strands separate near 95°C, and primers anneal around 50 to 65°C."
  },
  {
    topic: "PCR",
    q: "In RT-PCR, what is the first step after RNA is extracted?",
    options: [
      "Convert the RNA into complementary DNA (cDNA) using reverse transcriptase",
      "Separate RNA fragments on an agarose gel",
      "Add restriction enzymes to cut the RNA",
      "Add ligase to join RNA primers"
    ],
    answer: 0,
    why: "Reverse transcriptase makes a DNA copy of the RNA, which can then be amplified by PCR. Restriction enzymes and agarose gels are not the first step of RT-PCR."
  },
  {
    topic: "Protein structure & analysis",
    q: "Which level of protein structure describes the overall three-dimensional fold of a single polypeptide chain?",
    options: [
      "Primary",
      "Secondary",
      "Tertiary",
      "Quaternary"
    ],
    answer: 2,
    why: "Tertiary structure is the overall 3D fold of one chain. Primary is the amino acid order, secondary is local helices and sheets, and quaternary is the joining of several chains."
  },
  {
    topic: "Protein structure & analysis",
    q: "What does SDS-PAGE mainly separate proteins by?",
    options: [
      "Their net positive charge only",
      "Their molecular weight after SDS gives them a uniform negative charge",
      "Their color",
      "Their DNA sequence"
    ],
    answer: 1,
    why: "SDS coats proteins with a uniform negative charge and unfolds them, so they move through the gel based on size. Larger proteins move slower than smaller ones."
  },
  {
    topic: "Protein structure & analysis",
    q: "After Coomassie staining, a protein gel shows one band in lane 1 at the expected size, while lane 2 shows the expected band plus several extra bands. What is the best conclusion?",
    options: [
      "Lane 2 contains extra proteins or breakdown products, so it is less pure",
      "Lane 2 has more DNA",
      "Lane 1 is empty",
      "Both lanes contain the same pure protein"
    ],
    answer: 0,
    why: "Each extra band points to another protein or a broken piece of the target protein in lane 2. Lane 1 looks purer because it has only the expected band."
  },
  {
    topic: "Immunological applications",
    q: "Which immune cells produce antibodies?",
    options: [
      "Red blood cells",
      "Platelets",
      "Neutrophils only",
      "Plasma cells (differentiated B cells)"
    ],
    answer: 3,
    why: "Plasma cells are B cells that have been activated to release antibodies. Red blood cells carry oxygen, and platelets help blood clot."
  },
  {
    topic: "Immunological applications",
    q: "Why is a Western blot often used after an ELISA gives a positive result?",
    options: [
      "It amplifies DNA using primers",
      "It separates proteins by size and uses antibodies to show the specific target protein",
      "It counts red blood cells",
      "It measures pH"
    ],
    answer: 1,
    why: "A Western blot confirms the result by separating proteins by size and detecting the exact target with antibodies. It does not amplify DNA or count cells."
  },
  {
    topic: "Immunological applications",
    q: "In an ELISA, what is the purpose of the enzyme linked to the detection antibody?",
    options: [
      "It cuts the antibody into pieces",
      "It amplifies DNA",
      "It converts a substrate into a colored product that can be measured",
      "It binds the plastic well directly"
    ],
    answer: 2,
    why: "The enzyme turns a colorless substrate into a colored product, so the amount of color shows how much target is present. It does not cut antibodies or amplify DNA."
  },
  {
    topic: "Industry practices & careers",
    q: "A biotech startup wants to protect a new lab technique so competitors cannot use it without permission. Which protection is designed for a new invention or process?",
    options: [
      "A copyright on a training manual",
      "A trademark on the company logo",
      "A patent on the invention",
      "A lease on the lab building"
    ],
    answer: 2,
    why: "A patent gives the inventor the right to stop others from making or using a new invention or process for a set period. Copyrights cover creative works, trademarks protect brand names and logos, and a lease is a rental contract."
  },
  {
    topic: "Industry practices & careers",
    q: "Which task is most typical for a quality control technician at a biomanufacturing plant?",
    options: [
      "Designing the company website",
      "Negotiating the lease for new office space",
      "Writing the company's television advertisements",
      "Testing each batch to confirm it meets purity and potency standards"
    ],
    answer: 3,
    why: "Quality control checks raw materials, processes, and finished batches against set standards so every product is safe and works the same way. Website design, leasing, and advertising are not quality control duties."
  },
  {
    topic: "Biotechnology in health",
    q: "A vaccine uses a harmless virus that carries the genetic instructions for one viral protein. What is the main goal of this approach?",
    options: [
      "To replace the patient's red blood cells",
      "To teach the immune system to recognize that protein",
      "To cure every genetic disease at birth",
      "To sterilize the patient's blood"
    ],
    answer: 1,
    why: "The harmless carrier delivers instructions for making one viral protein, so immune cells learn to recognize that protein and respond quickly to the real virus later. It does not replace blood cells, cure all genetic disease, or sterilize blood."
  },
  {
    topic: "Biotechnology in health",
    q: "A hospital uses a genetic test to check whether a patient's tumor has a specific mutation before choosing a targeted drug. What is this approach called?",
    options: [
      "Personalized medicine based on genetic information",
      "Standardized antibiotic treatment",
      "Physical therapy planning",
      "Blood transfusion matching"
    ],
    answer: 0,
    why: "Using a patient's genetic or molecular test results to pick a treatment that is likely to work is personalized medicine. The other choices do not match treatment to a specific mutation."
  },
  {
    topic: "Government regulation",
    q: "Which U.S. agency is responsible for enforcing rules that protect workers from bloodborne pathogens in a lab?",
    options: [
      "Food and Drug Administration (FDA)",
      "Environmental Protection Agency (EPA)",
      "Occupational Safety and Health Administration (OSHA)",
      "United States Department of Agriculture (USDA)"
    ],
    answer: 2,
    why: "OSHA sets and enforces workplace safety rules, including the bloodborne pathogens standard that protects lab and health care workers. FDA regulates drugs and medical products, EPA regulates pesticides and environmental issues, and USDA oversees agriculture."
  },
  {
    topic: "Government regulation",
    q: "A company wants to market a new laboratory test that diagnoses a disease in patients. In the United States, which agency reviews the test for safety and effectiveness before it can be sold?",
    options: [
      "Food and Drug Administration (FDA)",
      "Environmental Protection Agency (EPA)",
      "Occupational Safety and Health Administration (OSHA)",
      "Department of Agriculture (USDA)"
    ],
    answer: 0,
    why: "Diagnostic tests sold to patients are medical devices regulated by the FDA, which reviews evidence that they are safe and work as claimed. EPA handles pesticides and the environment, OSHA handles worker safety, and USDA handles agriculture."
  },
  {
    topic: "Basic laboratory skills",
    q: "A student needs to prepare 500 mL of a 0.5 M solution from a 2.0 M stock. What volume of stock is needed?",
    options: [
      "125 mL",
      "250 mL",
      "375 mL",
      "500 mL"
    ],
    answer: 0,
    why: "Use C1V1 = C2V2: (2.0 M)(V1) = (0.5 M)(500 mL), so V1 = 250 / 2.0 = 125 mL. The student dilutes 125 mL of stock to a final volume of 500 mL."
  },
  {
    topic: "Basic laboratory skills",
    q: "What is the correct way to swirl a flask when mixing a solution so no liquid splashes out?",
    options: [
      "Cap the flask and shake it hard up and down",
      "Swirl gently in a circular motion on the bench",
      "Blow into the flask to stir the liquid",
      "Turn the flask upside down without a cap"
    ],
    answer: 1,
    why: "A gentle circular swirl mixes the liquid without splashing or creating aerosols. Hard shaking, blowing into the flask, or turning it over can spill the sample and add contamination."
  },
  {
    topic: "Microbiology & cell culture",
    q: "A student must transfer bacteria from one tube to another while keeping the work area sterile. Which tool is designed to be sterilized and used for this transfer?",
    options: [
      "A plastic transfer pipette used on the bench",
      "A glass stirring rod rinsed with tap water",
      "A metal inoculation loop flamed until red hot and cooled",
      "A paper towel folded into a strip"
    ],
    answer: 2,
    why: "Flame-sterilizing a metal loop and letting it cool kills microbes on the wire before it touches the culture. A used plastic pipette, a tap-water rod, and a paper towel can carry contaminants."
  },
  {
    topic: "Microbiology & cell culture",
    q: "Why are Petri dishes stored upside down (lid on bottom) during incubation?",
    options: [
      "To keep the agar from drying out completely",
      "To stop condensation from dripping onto the colonies",
      "To make the colonies grow faster",
      "To keep the plate from receiving oxygen"
    ],
    answer: 1,
    why: "Water condenses on the lid during incubation. Storing plates upside down keeps those drops from falling onto the agar and spreading colonies. It does not speed growth or block oxygen."
  },
  {
    topic: "DNA structure & analysis",
    q: "Which statement correctly describes complementary base pairing in DNA?",
    options: [
      "Adenine pairs with guanine and cytosine pairs with thymine",
      "Each base pairs with another base of the same type",
      "Adenine pairs with uracil in DNA",
      "Adenine pairs with thymine and guanine pairs with cytosine"
    ],
    answer: 3,
    why: "In DNA, adenine pairs with thymine through two hydrogen bonds and guanine pairs with cytosine through three. Uracil replaces thymine in RNA, not in DNA."
  },
  {
    topic: "DNA structure & analysis",
    q: "A student cuts a plasmid with a restriction enzyme that produces sticky ends. Why are sticky ends useful in cloning?",
    options: [
      "They seal the DNA without any enzyme",
      "They separate DNA by charge during electrophoresis",
      "They can base-pair with matching cut ends so DNA pieces can be joined",
      "They convert RNA into DNA"
    ],
    answer: 2,
    why: "Sticky ends are short single-stranded overhangs. Matching overhangs base-pair with each other, and DNA ligase then seals the sugar-phosphate backbone. They do not seal DNA by themselves or convert RNA."
  },
  {
    topic: "Bacterial transformation",
    q: "In which stage of bacterial growth are cells most commonly made competent for transformation?",
    options: [
      "During the stationary phase when nutrients are gone",
      "Only after the cells form spores",
      "During the death phase when most cells have lysed",
      "During the log (exponential) phase when cells are actively dividing"
    ],
    answer: 3,
    why: "Cells in the log phase are dividing rapidly and have intact, growing cell walls that take up plasmid DNA well after chemical treatment and heat shock. Stationary and death phase cells are less reliable, and not all lab bacteria form spores."
  },
  {
    topic: "Bacterial transformation",
    q: "A student plates transformed bacteria on agar containing two antibiotics to check which cells received a plasmid with both resistance genes. What does growth on the double-antibiotic plate show?",
    options: [
      "Every cell survived heat shock",
      "The plasmid was cut by a restriction enzyme",
      "Cells that carry both resistance genes grew on the plate",
      "The bacteria became resistant to all antibiotics"
    ],
    answer: 2,
    why: "Only cells that took up the plasmid and express both resistance genes can grow when both antibiotics are present. Untransformed cells die, and resistance to these two drugs does not mean resistance to every antibiotic."
  },
  {
    topic: "PCR",
    q: "Which component of a PCR mixture provides the building blocks (nucleotides) for the new DNA strands?",
    options: [
      "The primers",
      "The agarose gel",
      "The template RNA",
      "The dNTPs (deoxynucleotide triphosphates)"
    ],
    answer: 3,
    why: "dNTPs are the free nucleotides that DNA polymerase adds to the growing strand. Primers supply starting points, the gel is used later to check products, and PCR uses a DNA template."
  },
  {
    topic: "PCR",
    q: "A PCR reaction is set to 94°C, 55°C, and 72°C for 35 cycles. What is the main reason for repeating these three steps many times?",
    options: [
      "To degrade the primers after each cycle",
      "To double the target DNA region in each complete cycle",
      "To separate proteins from DNA",
      "To cool the machine between uses"
    ],
    answer: 1,
    why: "Each full cycle copies the target region, so the amount roughly doubles every cycle and grows exponentially. Primers are not degraded, proteins are not separated, and the changes in temperature are required for each step of the reaction."
  },
  {
    topic: "Protein structure & analysis",
    q: "Which level of protein structure is formed by the interaction of two or more polypeptide chains?",
    options: [
      "Primary structure",
      "Secondary structure",
      "Tertiary structure",
      "Quaternary structure"
    ],
    answer: 3,
    why: "Quaternary structure is the arrangement of multiple polypeptide subunits in one protein, such as the four chains of hemoglobin. Primary is the amino acid sequence, secondary is local folding like helices, and tertiary is the overall fold of one chain."
  },
  {
    topic: "Protein structure & analysis",
    q: "A student uses Coomassie blue to stain a polyacrylamide gel after electrophoresis. What should the student see in the gel?",
    options: [
      "Colored bands where proteins are located",
      "A colored band only where the ladder was loaded",
      "No color because Coomassie binds only to DNA",
      "Colored bands that show the order of DNA bases"
    ],
    answer: 0,
    why: "Coomassie blue binds proteins and makes them visible as blue bands after destaining. It does not stain DNA, and a ladder is only a size reference rather than the main sample result."
  },
  {
    topic: "Immunological applications",
    q: "Which statement best explains how an indirect ELISA can detect a patient's antibodies after a viral infection?",
    options: [
      "It uses an enzyme that multiplies viral DNA",
      "It separates white blood cells by size in a gel",
      "It measures the color of the patient's blood cells directly",
      "It uses a labeled secondary antibody that binds to the patient's antibodies"
    ],
    answer: 3,
    why: "In an indirect ELISA, the patient's antibodies bind a coated antigen, and a labeled secondary antibody then binds those antibodies. The enzyme on the secondary antibody makes a measurable color change. No DNA is amplified and cells are not separated by size."
  },
  {
    topic: "Immunological applications",
    q: "Which immune response is the first to respond when the body meets a new pathogen, before a strong antibody response develops?",
    options: [
      "Innate immunity using barriers and white blood cells",
      "Memory B cells",
      "A specific antibody response from plasma cells",
      "A secondary immune response"
    ],
    answer: 0,
    why: "Innate immunity acts quickly and is not tailored to one pathogen; it includes skin and mucous barriers, inflammation, and white blood cells such as phagocytes. Memory B cells, plasma cell antibodies, and secondary responses belong to the slower, specific adaptive immune response."
  }
];
