// PMDC MDCAT topic taxonomy.
// Organises the four subjects into chapters → topics so the practice page can
// render a structured drill-down navigator.  The leaf `topics` arrays contain
// the exact strings stored in each question's `topic` field.

export type TopicEntry = {
  /** Display name shown in the UI. */
  name: string
  /** Approximate PMDC sub-topics (informational — not matched against questions). */
  subtopics?: string[]
}

export type ChapterEntry = {
  name: string
  topics: TopicEntry[]
}

export type SubjectTaxonomy = {
  icon: string
  chapters: ChapterEntry[]
}

export const MDCAT_TAXONOMY: Record<string, SubjectTaxonomy> = {
  Biology: {
    icon: '🧬',
    chapters: [
      {
        name: 'Acellular Life',
        topics: [{ name: 'Acellular Life', subtopics: ['Viruses', 'Viral structure and classification'] }],
      },
      {
        name: 'Cell Biology',
        topics: [
          {
            name: 'Cell Structure',
            subtopics: [
              'Cell membrane & organelles',
              'Prokaryotic vs eukaryotic cells',
              'Endomembrane system',
            ],
          },
        ],
      },
      {
        name: 'Biological Molecules',
        topics: [
          {
            name: 'Biological Molecules',
            subtopics: [
              'Carbohydrates',
              'Lipids',
              'Proteins',
              'Nucleic acids',
              'Enzymes',
            ],
          },
        ],
      },
      {
        name: 'Bioenergetics',
        topics: [
          {
            name: 'Bioenergetics',
            subtopics: [
              'Photosynthesis',
              'Cellular respiration',
              'Energy transfer',
            ],
          },
        ],
      },
      {
        name: 'Enzymes',
        topics: [{ name: 'Enzymes', subtopics: ['Mode of enzyme action', 'Factors affecting enzyme activity', 'Enzyme inhibition'] }],
      },
      {
        name: 'Evolution',
        topics: [{ name: 'Evolution', subtopics: ['Concept of evolution', 'Lamarckism', 'Darwinism'] }],
      },
      {
        name: 'Coordination and Control',
        topics: [
          {
            name: 'Coordination and Control',
            subtopics: [
              'Nervous system',
              'Endocrine system',
              'Sensory organs',
              'Reflex arcs',
            ],
          },
        ],
      },
      {
        name: 'Circulation',
        topics: [{ name: 'Circulation', subtopics: ['Human heart', 'Cardiac cycle', 'Blood vessels', 'Blood circulation'] }],
      },
      {
        name: 'Immunity',
        topics: [{ name: 'Immunity', subtopics: ['Lymphatic system', 'Specific defence mechanisms'] }],
      },
      {
        name: 'Respiration',
        topics: [{ name: 'Respiration', subtopics: ['Human respiratory system', 'Gas exchange'] }],
      },
      {
        name: 'Digestion',
        topics: [{ name: 'Digestion', subtopics: ['Human digestive system', 'Digestion and absorption'] }],
      },
      {
        name: 'Homeostasis',
        topics: [
          {
            name: 'Homeostasis',
            subtopics: [
              'Osmoregulation',
              'Kidney structure & function',
              'Thermoregulation',
              'Blood sugar regulation',
            ],
          },
        ],
      },
      {
        name: 'Support and Movement',
        topics: [
          {
            name: 'Support and Movement',
            subtopics: [
              'Skeletal system',
              'Muscular system',
              'Joints & movement',
            ],
          },
        ],
      },
      {
        name: 'Biotechnology',
        topics: [{ name: 'Biotechnology', subtopics: ['Biotechnology and health', 'Applications of biotechnology'] }],
      },
      {
        name: 'Genetics',
        topics: [
          {
            name: 'Genetics',
            subtopics: [
              'Mendelian genetics',
              'Molecular genetics',
              'Chromosomes & inheritance',
              'DNA replication & protein synthesis',
            ],
          },
        ],
      },
      {
        name: 'Reproduction',
        topics: [
          {
            name: 'Reproduction',
            subtopics: [
              'Asexual reproduction',
              'Sexual reproduction',
              'Human reproductive system',
              'Gametogenesis',
            ],
          },
        ],
      },
      {
        name: 'Ecology',
        topics: [
          {
            name: 'Ecology',
            subtopics: [
              'Ecosystems & energy flow',
              'Biodiversity',
              'Environmental issues',
              'Succession',
            ],
          },
        ],
      },
    ],
  },

  Chemistry: {
    icon: '⚗️',
    chapters: [
      {
        name: 'Basic Concepts',
        topics: [
          {
            name: 'States of Matter',
            subtopics: ['Gases', 'Liquids', 'Solids', 'Intermolecular forces'],
          },
        ],
      },
      {
        name: 'Fundamental Concepts of Chemistry',
        topics: [{ name: 'Fundamental Concepts of Chemistry', subtopics: ['Mole concept', 'Stoichiometry', 'Limiting reactants', 'Percentage yield'] }],
      },
      {
        name: 'Gases',
        topics: [{ name: 'Gases', subtopics: ['Kinetic molecular theory', 'Gas laws', 'Ideal gas equation', 'Real gases'] }],
      },
      {
        name: 'Liquids',
        topics: [{ name: 'Liquids', subtopics: ['Vapour pressure', 'Boiling point', 'Evaporation', 'Hydrogen bonding'] }],
      },
      {
        name: 'Solids',
        topics: [{ name: 'Solids', subtopics: ['Crystal structures', 'Crystal lattice', 'Lattice energy'] }],
      },
      {
        name: 'Atomic Structure',
        topics: [
          {
            name: 'Atomic Structure',
            subtopics: ['Bohr model', 'Quantum numbers', 'Electronic configuration', 'Isotopes'],
          },
        ],
      },
      {
        name: 'Chemical Bonding',
        topics: [
          {
            name: 'Chemical Bonding',
            subtopics: ['Ionic bonding', 'Covalent bonding', 'Metallic bonding', 'VSEPR theory'],
          },
        ],
      },
      {
        name: 'Reaction Kinetics',
        topics: [{ name: 'Reaction Kinetics', subtopics: ['Rate of reaction', 'Factors affecting reaction rate', 'Order of reaction', 'Rate constant'] }],
      },
      {
        name: 'Chemical Energetics',
        topics: [
          {
            name: 'Chemical Energetics',
            subtopics: ['Enthalpy', 'Hess\'s law', 'Bond energies', 'Entropy'],
          },
        ],
      },
      {
        name: 'Chemical Equilibrium',
        topics: [
          {
            name: 'Chemical Equilibrium',
            subtopics: ['Le Chatelier\'s principle', 'Equilibrium constant', 'Dynamic equilibrium'],
          },
        ],
      },
      {
        name: 'Acids, Bases and Salts',
        topics: [
          {
            name: 'Acids and Bases',
            subtopics: ['pH scale', 'Buffer solutions', 'Neutralisation', 'Salt hydrolysis'],
          },
        ],
      },
      {
        name: 's and p Block Elements',
        topics: [
          {
            name: 's and p Block Elements',
            subtopics: ['Alkali metals', 'Alkaline earth metals', 'Halogens', 'Noble gases'],
          },
        ],
      },
      {
        name: 'Transition Elements',
        topics: [{ name: 'Transition Elements', subtopics: ['Transition element properties', 'Characteristic reactions'] }],
      },
      {
        name: 'Organic Chemistry',
        topics: [
          {
            name: 'Organic Chemistry',
            subtopics: ['IUPAC nomenclature', 'Functional groups', 'Isomerism', 'Reactions & mechanisms'],
          },
          {
            name: 'Hydrocarbons and Fuels',
            subtopics: ['Alkanes', 'Alkenes', 'Alkynes', 'Aromatic hydrocarbons', 'Combustion'],
          },
        ],
      },
      {
        name: 'Chemistry of Hydrocarbons',
        topics: [{ name: 'Chemistry of Hydrocarbons', subtopics: ['Alkanes', 'Alkenes', 'Alkynes', 'Benzene and aromatic compounds'] }],
      },
      {
        name: 'Alkyl Halides',
        topics: [{ name: 'Alkyl Halides', subtopics: ['Nomenclature', 'Structure and reactivity', 'Substitution and elimination'] }],
      },
      {
        name: 'Alcohols and Phenols',
        topics: [{ name: 'Alcohols and Phenols', subtopics: ['Nomenclature', 'Structure and reactivity', 'Alcohols', 'Phenols'] }],
      },
      {
        name: 'Aldehydes and Ketones',
        topics: [{ name: 'Aldehydes and Ketones', subtopics: ['Nomenclature', 'Preparation', 'Structure and reactivity'] }],
      },
      {
        name: 'Carboxylic Acids',
        topics: [{ name: 'Carboxylic Acids', subtopics: ['Preparation', 'Properties', 'Chemical reactions'] }],
      },
      {
        name: 'Macromolecules',
        topics: [{ name: 'Macromolecules', subtopics: ['Proteins', 'Enzymes', 'Biological macromolecules'] }],
      },
      {
        name: 'Industrial Chemistry',
        topics: [{ name: 'Industrial Chemistry', subtopics: ['Biocatalysts', 'Adhesives', 'Dyes', 'Polymers'] }],
      },
      {
        name: 'Electrochemistry',
        topics: [
          {
            name: 'Electrochemistry',
            subtopics: ['Electrochemical cells', 'Electrolysis', 'Faraday\'s laws', 'Electrode potentials'],
          },
        ],
      },
    ],
  },

  Physics: {
    icon: '⚛️',
    chapters: [
      {
        name: 'Measurements',
        topics: [
          {
            name: 'Measurement',
            subtopics: ['SI units', 'Significant figures', 'Errors & uncertainties', 'Vernier & screw gauge'],
          },
        ],
      },
      {
        name: 'Vectors and Equilibrium',
        topics: [{ name: 'Vectors and Equilibrium', subtopics: ['Vector addition', 'Rectangular components', 'Scalar product', 'Vector product', 'Equilibrium'] }],
      },
      {
        name: 'Force and Motion',
        topics: [{ name: 'Force and Motion', subtopics: ['Newton laws of motion', 'Linear momentum', 'Collisions', 'Projectile motion'] }],
      },
      {
        name: 'Rotational and Circular Motion',
        topics: [{ name: 'Rotational and Circular Motion', subtopics: ['Angular displacement', 'Angular velocity', 'Angular and linear quantities'] }],
      },
      {
        name: 'Kinematics',
        topics: [
          {
            name: 'Kinematics',
            subtopics: ['Linear motion', 'Equations of motion', 'Projectile motion', 'Graphs of motion'],
          },
        ],
      },
      {
        name: 'Dynamics',
        topics: [
          {
            name: 'Dynamics',
            subtopics: ['Newton\'s laws', 'Friction', 'Momentum', 'Centre of mass'],
          },
        ],
      },
      {
        name: 'Work and Energy',
        topics: [
          {
            name: 'Work and Energy',
            subtopics: ['Work-energy theorem', 'Conservation of energy', 'Power', 'Efficiency'],
          },
        ],
      },
      {
        name: 'Oscillations and Waves',
        topics: [
          {
            name: 'Oscillations and Waves',
            subtopics: ['Simple harmonic motion', 'Sound waves', 'Electromagnetic waves', 'Superposition'],
          },
        ],
      },
      {
        name: 'Fluid Dynamics',
        topics: [
          {
            name: 'Fluid Dynamics',
            subtopics: ['Pressure', 'Bernoulli\'s principle', 'Viscosity', 'Surface tension'],
          },
        ],
      },
      {
        name: 'Heat and Thermodynamics',
        topics: [
          {
            name: 'Heat and Thermodynamics',
            subtopics: ['Thermal equilibrium', 'Laws of thermodynamics', 'Ideal gas law', 'Heat transfer'],
          },
        ],
      },
      {
        name: 'Light and Optics',
        topics: [
          {
            name: 'Light and Optics',
            subtopics: ['Reflection', 'Refraction', 'Lenses', 'Diffraction & interference'],
          },
        ],
      },
      {
        name: 'Dawn of Modern Physics',
        topics: [{ name: 'Dawn of Modern Physics', subtopics: ['Quantum theory', 'Photoelectric effect', 'Wave-particle concepts'] }],
      },
      {
        name: 'Atomic Spectra',
        topics: [{ name: 'Atomic Spectra', subtopics: ['Atomic spectra', 'Hydrogen spectrum', 'Energy levels'] }],
      },
      {
        name: 'Nuclear Physics',
        topics: [{ name: 'Nuclear Physics', subtopics: ['Nuclear composition', 'Radioactive decay', 'Half-life', 'Medical uses of radiation'] }],
      },
      {
        name: 'Modern Physics',
        topics: [
          {
            name: 'Modern Physics',
            subtopics: ['Photoelectric effect', 'Atomic models', 'Nuclear physics', 'Radioactivity'],
          },
        ],
      },
      {
        name: 'Alternating Current',
        topics: [{ name: 'Alternating Current', subtopics: ['AC through resistors', 'AC through capacitors', 'AC through inductors', 'Phase relationships'] }],
      },
      {
        name: 'Electronics',
        topics: [{ name: 'Electronics', subtopics: ['PN junction', 'Rectification', 'Electronic components'] }],
      },
      {
        name: 'Electricity and Magnetism',
        topics: [
          {
            name: 'Electricity and Magnetism',
            subtopics: ['Coulomb\'s law', 'Electric circuits', 'Capacitance', 'Electromagnetic induction'],
          },
          {
            name: 'Magnetism',
            subtopics: ['Magnetic fields', 'Force on a current-carrying conductor', 'Electromagnets'],
          },
        ],
      },
    ],
  },

  English: {
    icon: '📖',
    chapters: [
      {
        name: 'Vocabulary',
        topics: [
          {
            name: 'Vocabulary',
            subtopics: ['Synonyms', 'Antonyms', 'Word meanings', 'Context clues'],
          },
        ],
      },
      {
        name: 'Grammar',
        topics: [
          {
            name: 'Grammar',
            subtopics: ['Tenses', 'Subject-verb agreement', 'Articles & determiners', 'Prepositions'],
          },
        ],
      },
      {
        name: 'Sentence Skills',
        topics: [
          {
            name: 'Sentence Completion',
            subtopics: ['Fill in the blanks', 'Choose the correct word/phrase'],
          },
        ],
      },
      {
        name: 'Reading Comprehension',
        topics: [
          {
            name: 'Comprehension',
            subtopics: ['Passage reading', 'Inference', 'Main idea', 'Detail questions'],
          },
        ],
      },
    ],
  },

  // NUMS Paper-I carries a reasoning section, which the first three subjects
  // never covered — this is the taxonomy for it.
  'Logical Reasoning': {
    icon: '🧠',
    chapters: [
      {
        name: 'Verbal Reasoning',
        topics: [
          {
            name: 'Logical Deduction',
            subtopics: ['Syllogisms', 'Valid conclusions', 'Middle-term fallacies'],
          },
          {
            name: 'Cause and Effect',
            subtopics: ['Assumptions', 'Strong vs weak arguments'],
          },
          {
            name: 'Letter Coding',
            subtopics: ['Letter shifts', 'Substitution codes', 'Word patterns'],
          },
        ],
      },
      {
        name: 'Non-Verbal Reasoning',
        topics: [
          {
            name: 'Letter Series',
            subtopics: ['Alphabet sequences', 'Alternating series'],
          },
          {
            name: 'Number Series',
            subtopics: ['Differences', 'Squares and cubes', 'Mixed patterns'],
          },
          {
            name: 'Direction Sense',
            subtopics: ['Displacement', 'Relative directions'],
          },
        ],
      },
      {
        name: 'Analytical Reasoning',
        topics: [
          {
            name: 'Blood Relations',
            subtopics: ['Family trees', 'Relation puzzles'],
          },
          {
            name: 'Analytical Reasoning',
            subtopics: ['Course of action', 'Arrangements', 'Grouping'],
          },
        ],
      },
    ],
  },
}
