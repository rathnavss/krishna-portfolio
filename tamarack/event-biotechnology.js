STUDY_DATA.events.push({
  id: "biotechnology",
  org: "HOSA",
  name: "Biotechnology",
  emoji: "🧬",
  accent: "#6b8f5a",
  accentSoft: "#e7efe2",
  accentInk: "#3c5a32",
  tagline: "Lab skills, DNA, and proteins, made clear.",
  blurb: "Learn the lab logic behind biotechnology: pipetting, PCR, gel electrophoresis, bacterial transformation, protein assays, and immunology.",
  tool: null,
  formatLabel: "2026–27 HOSA guidelines",
  formatNote: "Two rounds. A basic handheld calculator is provided for Round One.",
  format: [
    { label: "Round 1 · Written test", text: "50 multiple-choice questions in 60 minutes. A basic handheld calculator is provided." },
    { label: "Round 2 · Skills assessment", text: "Top scorers advance and complete selected lab skills from a written scenario. Protocols may be provided, but you should know the steps." },
    { label: "Skills to expect", text: "Micropipetting and balance use, restriction digestion, DNA gel electrophoresis and interpretation, Bradford protein assay, bacterial transformation, transformation efficiency, and qualitative ELISA." },
    { label: "Bring to the event", text: "Photo ID, two #2 pencils, safety glasses, a lab coat or apron, and disposable non-latex gloves. Check your official guidelines for the full list." }
  ],
  scoring: {
    title: "What judges score",
    note: "Round 1 is machine scored. Round 2 uses a lab skills rating sheet, so clean technique and safety steps earn points even when the result is not perfect. Confirm the exact sheet in your official HOSA guidelines.",
    items: [
      { label: "Round 1 · Written test", detail: "One point for each correct answer out of 50. Questions cover all 10 areas in the blueprint below." },
      { label: "Round 2 · Lab skills rating sheet", detail: "Judges score each required step, including safety and critical steps, as you complete the scenario." },
      { label: "Measurement and math", detail: "Correct pipette choice, accurate volumes, labeled tubes, and correct units carry real weight in most lab skills." },
      { label: "Technique and protocol", detail: "Following the written protocol in order, using sterile or aseptic technique, and including controls show lab readiness." },
      { label: "Results and records", detail: "Reading and recording data correctly, such as band sizes, absorbance, or colony counts, completes the skill." }
    ]
  },
  skills: [
    { label: "Micropipetting and measurement", detail: "Choose the right pipette range, use the first and second stops correctly, change tips, and read the balance accurately." },
    { label: "Solutions and dilutions", detail: "Percent solutions, molarity, serial dilutions, and unit conversions such as µL to mL." },
    { label: "DNA techniques", detail: "Restriction digestion, loading and running an agarose gel, reading a ladder, and explaining the bands." },
    { label: "Protein techniques", detail: "Bradford assay setup, BSA standard curve, and reading concentration from absorbance at 595 nm." },
    { label: "Transformation and immunoassays", detail: "Heat-shock steps, plate selection, transformation efficiency math, and a qualitative ELISA with washes and blocking." },
    { label: "Lab practice", detail: "PPE, aseptic and sterile habits, tube labels, waste disposal, and complete lab notes." }
  ],
  materials: [
    "Photo ID and two #2 pencils for the written test.",
    "Safety glasses or goggles and a lab coat or apron.",
    "Disposable non-latex gloves.",
    "A basic handheld calculator is provided for Round 1. Check whether you may bring one for Round 2.",
    "Check your official HOSA guidelines for the full list and any conference rules."
  ],
  mistakes: [
    "Forgetting safety glasses or gloves. PPE is a scored and critical step.",
    "Using the wrong pipette range or pressing to the second stop to draw up liquid.",
    "Leaving tubes unlabeled or leaving units off measurements and answers.",
    "Confusing which way DNA moves on a gel, or which bands are smallest.",
    "Skipping a positive or negative control, then trusting the result.",
    "Touching sterile tips or tubes and breaking aseptic technique.",
    "Rushing the heat-shock timing or incubation steps in transformation.",
    "Starting the equipment before reading the full protocol."
  ],
  checklist: {
    title: "Lab skill check: before, during, after",
    note: "Tap each step as you practice. Use this list for micropipetting, gels, assays, transformation, and ELISA.",
    items: [
      { key: "read-protocol", label: "Read the whole protocol first", detail: "Know the steps, timing, and what result you expect before you pick up equipment. Ask if something is unclear." },
      { key: "ppe", label: "Put on PPE", detail: "Safety glasses, lab coat or apron, and gloves before you touch samples or reagents." },
      { key: "label", label: "Label every tube and plate", detail: "Include your sample name, contents, and group or initials. Place labels so they stay readable." },
      { key: "pipette-range", label: "Choose the correct pipette and tip", detail: "Match the volume to the pipette range. Attach a fresh tip and keep the pipette nearly vertical." },
      { key: "pipette-stops", label: "Use the stops correctly", detail: "Press to the first stop to draw up liquid, then to the second stop to dispense it all." },
      { key: "math", label: "Show the math and units", detail: "Write the formula, substitute the numbers, and include units. Check whether the answer makes sense." },
      { key: "controls", label: "Include the controls", detail: "Run the positive and negative controls or the standard curve, and use a fresh tip for each sample." },
      { key: "aseptic", label: "Keep the work area clean", detail: "Do not let tips or tubes touch the bench or your gloves. Flame or use aseptic technique where the protocol says." },
      { key: "record", label: "Record results as you go", detail: "Write down readings, band sizes, or color changes when they happen. Do not rely on memory." },
      { key: "cleanup", label: "Clean up and wash hands", detail: "Dispose of tips and biohazard waste in the right containers. Wipe the bench and wash your hands." }
    ]
  },
  topics: [
    { name: "Biotech industry and careers", weight: 4, detail: "Key fields, jobs, products, and companies." },
    { name: "Biotechnology in health", weight: 4, detail: "Recombinant medicines, diagnostics, gene therapy, vaccines." },
    { name: "Government regulation", weight: 4, detail: "Roles of FDA, USDA, EPA, and institutional review." },
    { name: "Basic laboratory skills", weight: 14, detail: "PPE, micropipetting, solutions, molarity, dilutions, balance use." },
    { name: "Microbiology and cell culture", weight: 12, detail: "Aseptic technique, media, growth, contamination, cell lines." },
    { name: "DNA structure and analysis", weight: 14, detail: "Nucleotides, base pairing, replication, restriction enzymes, gels." },
    { name: "Bacterial transformation", weight: 10, detail: "Competent cells, plasmids, heat shock, selection, efficiency." },
    { name: "Polymerase chain reaction", weight: 14, detail: "Denature, anneal, extend, Taq polymerase, primers, cycles." },
    { name: "Protein structure and analysis", weight: 14, detail: "Amino acids, folding, Bradford assay, standards, spectrophotometry." },
    { name: "Immunological applications", weight: 10, detail: "Antibodies, antigens, ELISA, immune testing." }
  ],
  notes: [
    {
      title: "Central dogma and DNA",
      items: [
        "DNA → RNA → protein. Transcription makes RNA from a DNA template; translation builds a protein from mRNA.",
        "DNA is antiparallel and double-stranded. A pairs with T using two hydrogen bonds; C pairs with G using three.",
        "DNA replication is semiconservative: each new molecule keeps one original strand.",
        "PCR amplifies DNA in vitro. It copies the target region, not the whole genome."
      ]
    },
    {
      title: "PCR: three temperatures",
      items: [
        "Denaturation (about 94–98°C): hydrogen bonds break and the double strand separates.",
        "Annealing (about 50–65°C): primers bind to complementary sequences on each template strand.",
        "Extension (about 72°C): Taq polymerase adds nucleotides and builds the new strands.",
        "Each cycle doubles the target, so copies grow exponentially: 2ⁿ after n perfect cycles."
      ]
    },
    {
      title: "Gel electrophoresis",
      items: [
        "DNA has a negative charge from its phosphate groups, so it moves toward the positive electrode.",
        "The agarose gel acts like a sieve. Small fragments travel farther and faster than large fragments.",
        "A DNA ladder gives size reference bands. Stain the gel and view it under the right light.",
        "Restriction enzymes cut DNA at specific recognition sequences. Some leave sticky ends that can base-pair with complementary ends."
      ]
    },
    {
      title: "Transformation, proteins, and ELISA",
      items: [
        "A plasmid vector needs an origin of replication, a selectable marker, a promoter, and the gene of interest.",
        "Competent cells take up plasmid DNA. Heat shock or electroporation helps. Antibiotic plates select cells that got the plasmid.",
        "Transformation efficiency = number of transformants ÷ amount of DNA used (in µg).",
        "Bradford assay: Coomassie dye binds protein, and absorbance is read near 595 nm. Compare to a BSA standard curve.",
        "ELISA uses antibodies to detect an antigen or antibody. In a qualitative ELISA, a color change shows the target is present."
      ]
    }
  ],
  tips: [
    "For PCR questions, remember the order: Denature → Anneal → Extend.",
    "For gels, ask: which end is positive, and which fragments are smallest?",
    "Always wear gloves and safety glasses in lab scenarios. Point to PPE as a scored step.",
    "Show your units and label tube contents in calculations and lab skills.",
    "If a protocol is given, read it fully before touching equipment."
  ],
  flashcards: [
    { term: "Plasmid", definition: "A small circular DNA molecule that can replicate in a host cell and carry a gene of interest. Used as a vector." },
    { term: "Restriction enzyme", definition: "A protein that cuts DNA at a specific recognition sequence, often leaving sticky ends." },
    { term: "PCR", definition: "Polymerase chain reaction: repeated cycles of denaturation, primer annealing, and extension that copy a target DNA region." },
    { term: "Primer", definition: "A short single-stranded DNA sequence that binds to the template and gives polymerase a starting point." },
    { term: "Taq polymerase", definition: "A heat-stable DNA polymerase from Thermus aquaticus that is used in PCR." },
    { term: "Gel electrophoresis", definition: "A technique that separates DNA fragments by size as they move through an agarose gel toward the positive electrode." },
    { term: "Transformation", definition: "The uptake of foreign DNA, such as a plasmid, by a bacterial cell." },
    { term: "Competent cells", definition: "Cells treated so they can take up DNA more easily, for example by calcium chloride and heat shock." },
    { term: "CRISPR-Cas9", definition: "A gene-editing tool. A guide RNA directs the Cas9 enzyme to cut a specific DNA sequence." },
    { term: "Bradford assay", definition: "A protein concentration test. Coomassie dye binds protein and absorbance is read near 595 nm against a standard curve." },
    { term: "ELISA", definition: "Enzyme-linked immunosorbent assay: uses antibodies and an enzyme-linked color change to detect an antigen or antibody." },
    { term: "Recombinant DNA", definition: "DNA made by joining genetic material from different sources, such as a human gene inserted into a plasmid." }
  ],
  quiz: [
    {
      q: "What is the correct order of the central dogma?",
      options: ["RNA → DNA → protein", "DNA → RNA → protein", "Protein → RNA → DNA", "DNA → protein → RNA"],
      answer: 1,
      why: "Genetic information flows from DNA to RNA during transcription, then from RNA to protein during translation."
    },
    {
      q: "Which bond holds the two strands of a DNA double helix together?",
      options: ["Hydrogen bonds between complementary bases", "Peptide bonds between amino acids", "Phosphodiester bonds between sugars", "Ionic bonds between phosphates"],
      answer: 0,
      why: "Hydrogen bonds connect complementary bases across the two strands (two for A–T, three for C–G)."
    },
    {
      q: "During PCR, what happens at about 72°C?",
      options: ["DNA denatures into single strands", "Primers anneal to the template", "Taq polymerase extends the new DNA strand", "The DNA is cut into fragments"],
      answer: 2,
      why: "Extension happens near 72°C, the working temperature for Taq polymerase. Denaturation is hotter; annealing is cooler."
    },
    {
      q: "Restriction enzymes cut DNA at:",
      options: ["Random locations along the backbone", "Specific recognition sequences", "The 5′ end of every gene", "Only RNA molecules"],
      answer: 1,
      why: "Restriction enzymes recognize specific short sequences and cut at or near those sites."
    },
    {
      q: "Why is Taq polymerase useful in PCR?",
      options: ["It survives the high temperatures used to separate DNA strands", "It adds a poly-A tail to mRNA", "It joins amino acids into proteins", "It cuts DNA into smaller pieces"],
      answer: 0,
      why: "Taq polymerase is heat-stable, so it is not destroyed during the denaturation step."
    },
    {
      q: "Which property of a plasmid makes it useful as a vector?",
      options: ["It is a very large linear chromosome", "It can replicate inside a host cell and carry a gene of interest", "It destroys the host cell's DNA", "It cannot be taken up by bacteria"],
      answer: 1,
      why: "A plasmid is a small circular DNA molecule with its own origin of replication. It can carry a gene into a host cell and be selected for."
    },
    {
      q: "In gel electrophoresis, how does a DNA fragment move?",
      options: ["Toward the negative electrode because DNA is positive", "Toward the positive electrode because DNA is negatively charged", "Toward the positive electrode because DNA is positively charged", "It stays in the well"],
      answer: 1,
      why: "DNA is negatively charged, so it moves toward the positive electrode. Smaller fragments move farther through the gel."
    },
    {
      q: "What does a Bradford assay measure?",
      options: ["The size of DNA fragments", "Protein concentration", "The number of bacterial colonies", "The melting temperature of DNA"],
      answer: 1,
      why: "Coomassie dye binds protein and shifts absorbance. You compare the sample to a bovine serum albumin (BSA) standard curve."
    },
    {
      q: "In a qualitative ELISA, what does a color change usually indicate?",
      options: ["The target antigen or antibody is present", "The DNA has been cut", "The bacteria have been transformed", "The protein has been denatured"],
      answer: 0,
      why: "In a qualitative ELISA, an enzyme linked to an antibody changes the substrate color when the target is present. The test says yes or no, not how much."
    },
    {
      q: "What is the main job of CRISPR-Cas9?",
      options: ["Amplifying a target DNA sequence millions of times", "Cutting DNA at a target sequence guided by RNA", "Separating proteins by size", "Making copies of mRNA for translation"],
      answer: 1,
      why: "A guide RNA directs the Cas9 enzyme to a matching DNA sequence and cuts it. PCR amplifies DNA; CRISPR edits or cuts it."
    }
  ]
});
