// PMDC MDCAT topic taxonomy.
// Organises the four subjects into chapters → topics so the practice page can
// render a structured drill-down navigator.  The leaf `topics` arrays contain
// the exact strings stored in each question's `topic` field.
//
// Unit placement is validated against lib/pmdc-curriculum.ts (never asserted by
// chapter position alone): `taxonomyChapterPlacement` downgrades any chapter whose
// leaves cross unit boundaries, and `singleLeafTopicForMapping` is the ONLY seam
// auditors may use for single-leaf topic inference.

import {
  lookupPmdcLabel,
  normalizeChapterLabel,
  pmdcUnit,
  type PmdcLabelMapping,
  type PmdcUnit,
} from './pmdc-curriculum.ts'

export type TopicEntry = {
  /** Display name shown in the UI. */
  name: string
  /** Approximate PMDC sub-topics (informational — not matched against questions). */
  subtopics?: string[]
}

export type ChapterEntry = {
  name: string
  topics: TopicEntry[]
  /**
   * Canonical PMDC-2025 unit id from data/question-bank/pmdc-2025-units.json.
   * Kept after `topics` so metadata stays decoupled from the exact `question.topic`
   * leaf strings (and from the single-leaf rule in scripts/audit-mdcat-practice-bank.mjs).
   */
  pmdcUnitId?: string
  /** Official PMDC-2025 unit title where the navigator chapter uses a textbook/runtime alias. */
  officialTitle?: string
  /** `pmdc-2025` = one official unit; `combined` = spans several units; `legacy` = pre-2025 / FSc heading. */
  unitStatus?: 'pmdc-2025' | 'combined' | 'legacy'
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
        // Broad legacy label stays combined/review because it also attracts cellular
        // respiration (B-02). Batch-5 uses the dedicated exact-unit tile below.
        name: 'Respiration',
        topics: [{ name: 'Respiration', subtopics: ['Human respiratory system', 'Gas exchange'] }],
      },
      {
        name: 'Human Respiratory System',
        topics: [
          {
            name: 'Human Respiratory System',
            subtopics: ['Ventilation mechanics', 'Alveolar gas exchange', 'Gas transport', 'Control of breathing'],
          },
        ],
        pmdcUnitId: 'B-13',
        unitStatus: 'pmdc-2025',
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
        // Public /topicals and registry runtime_title for PMDC u1. Previously this tile held
        // the hand-written "States of Matter" leaf while a second C-01 tile held mole concept,
        // which made single-leaf inference file Basic Concept items as States of Matter.
        name: 'Basic Concepts',
        topics: [
          {
            name: 'Fundamental Concepts of Chemistry',
            subtopics: ['Mole concept', 'Stoichiometry', 'Limiting reactants', 'Percentage yield', 'Solution concentration'],
          },
        ],
        pmdcUnitId: 'C-01',
        officialTitle: 'Fundamental Concepts of Chemistry',
        unitStatus: 'pmdc-2025',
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
        // Hand-written leaf spans gas laws, vapour pressure/boiling, phase changes and plasma:
        // C-03 / C-04 / C-05 plus pre-2025 FSc state-of-matter items, never one PMDC-2025 unit.
        name: 'States of Matter',
        topics: [
          {
            name: 'States of Matter',
            subtopics: ['Gases', 'Liquids', 'Solids', 'Phase changes', 'Intermolecular forces'],
          },
        ],
        unitStatus: 'legacy',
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
        // Exact official C-13 leaf used by Batch-3 originals. Keep it separate from
        // the broad "Organic Chemistry" grouping, whose leaves span C-13…C-18.
        name: 'Fundamental Principles of Organic Chemistry',
        topics: [
          {
            name: 'Fundamental Principles of Organic Chemistry',
            subtopics: ['IUPAC nomenclature', 'Functional groups & classification', 'Isomerism', 'Hybridization & qualitative analysis'],
          },
        ],
        pmdcUnitId: 'C-13',
        unitStatus: 'pmdc-2025',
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
        // Keep the broad P-01/P-02 label in review. Exact P-02 originals use the
        // dedicated dynamics-only tile rather than promoting legacy kinematics rows.
        name: 'Force and Motion',
        topics: [{ name: 'Force and Motion', subtopics: ['Newton laws of motion', 'Linear momentum', 'Collisions', 'Projectile motion'] }],
      },
      {
        name: 'Force, Momentum and Collisions',
        topics: [
          {
            name: 'Force, Momentum and Collisions',
            subtopics: ['Newton’s laws & free-body diagrams', 'Impulse and momentum', 'Explosive forces', 'Elastic and inelastic collisions'],
          },
        ],
        pmdcUnitId: 'P-02',
        unitStatus: 'pmdc-2025',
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
          {
            name: 'Simple Harmonic Motion',
            subtopics: ['Displacement & restoring force', 'Mass-spring & simple pendulum', 'Energy in SHM'],
          },
          {
            name: 'Electromagnetic Waves',
            subtopics: ['EM spectrum', 'Frequency & wavelength', 'Properties of EM radiation'],
          },
        ],
        pmdcUnitId: 'P-06',
        officialTitle: 'Waves',
        unitStatus: 'pmdc-2025',
      },
      {
        // The hand-written bank's "Solid State" items are Hooke's law, stress/strain
        // and Young's modulus (legacy FSc elasticity) — NOT semiconductors (P-13) or
        // crystal lattices (Chemistry C-05). PMDC-2025 has no standalone elasticity unit.
        name: 'Physics of Solids (Elasticity — legacy)',
        topics: [
          {
            name: 'Solid State',
            subtopics: ['Hooke\'s law', 'Stress & strain', 'Young\'s modulus', 'Elastic limit'],
          },
        ],
        unitStatus: 'legacy',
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
        name: 'Electrostatics',
        topics: [
          {
            name: 'Electrostatics',
            subtopics: ['Coulomb\'s law', 'Electric field & potential', 'Capacitance & RC charging'],
          },
        ],
        pmdcUnitId: 'P-08',
        unitStatus: 'pmdc-2025',
      },
      {
        name: 'Current Electricity',
        topics: [
          {
            name: 'Current Electricity',
            subtopics: ['Ohm\'s law', 'Resistivity & temperature coefficient', 'EMF & internal resistance', 'Maximum power output'],
          },
        ],
        pmdcUnitId: 'P-09',
        unitStatus: 'pmdc-2025',
      },
      {
        name: 'Electromagnetism',
        topics: [
          {
            name: 'Electromagnetism',
            subtopics: ['Magnetic flux & flux density', 'Force on a current-carrying conductor', 'Motion of charged particles'],
          },
        ],
        pmdcUnitId: 'P-10',
        unitStatus: 'pmdc-2025',
      },
      {
        name: 'Electromagnetic Induction',
        topics: [
          {
            name: 'Electromagnetic Induction',
            subtopics: ['Faraday\'s law', 'Lenz\'s law', 'Induced EMF', 'Transformers'],
          },
        ],
        pmdcUnitId: 'P-11',
        unitStatus: 'pmdc-2025',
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
        pmdcUnitId: 'P-10',
        unitStatus: 'combined',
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
          {
            name: 'Spelling',
            subtopics: ['Commonly misspelled words', 'Double consonants', 'Correct orthography'],
          },
        ],
        officialTitle: 'Grammar and lexis / orthography (scope labels — exact PMDC headings pending)',
        unitStatus: 'combined',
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
            name: 'Critical Thinking',
            subtopics: ['Necessary assumptions', 'Conclusion support & flaws (NUMS-2026 TOS §6 LR-01)'],
          },
          {
            name: 'Letter Coding',
            subtopics: ['Letter shifts', 'Substitution codes', 'Word patterns'],
          },
          {
            name: 'Word Pattern',
            subtopics: ['Word codes', 'Analogies', 'Opposites & verbal relations'],
          },
        ],
        unitStatus: 'combined',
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
          {
            name: 'Course of Action',
            subtopics: ['Problem–action practicality', 'Decision vs consequence (NUMS-2026 TOS §6 LR-05)'],
          },
          {
            name: 'Clock and Calendar',
            subtopics: ['Clock angles', 'Odd days & leap years', 'Calendar puzzles (NUMS-style)'],
          },
        ],
        unitStatus: 'combined',
      },
    ],
  },
}

export type TaxonomyChapterStatus = NonNullable<ChapterEntry['unitStatus']>

export type TaxonomyLeafPlacement = {
  topic: TopicEntry
  mapping: PmdcLabelMapping | null
  /** Unit id only when the leaf itself is a deterministic `map`. */
  mappedUnitId: string | null
}

export type TaxonomyChapterPlacement = {
  chapter: ChapterEntry
  mapping: PmdcLabelMapping | null
  /** Primary PMDC unit for single-unit chapters and combined groupings alike (null for legacy/LR). */
  unit: PmdcUnit | null
  status: TaxonomyChapterStatus
  isLegacy: boolean
  isCombined: boolean
  leaves: TaxonomyLeafPlacement[]
  /** Non-empty whenever chapter metadata over-claims relative to its leaves or registry row. */
  issues: string[]
}

const CHAPTERS_BY_KEY = new Map<string, ChapterEntry[]>()
for (const [subject, tax] of Object.entries(MDCAT_TAXONOMY)) {
  for (const chapter of tax.chapters) {
    const key = `${subject}|${normalizeChapterLabel(chapter.name)}`
    const list = CHAPTERS_BY_KEY.get(key) ?? []
    list.push(chapter)
    CHAPTERS_BY_KEY.set(key, list)
  }
}

/**
 * Derive a navigator chapter's honest curriculum status from BOTH its own row and every leaf.
 * A `map` chapter that contains a leaf mapped to another unit or a legacy leaf is downgraded to
 * `combined` and flagged in `issues`, so navigator badges and single-leaf inference cannot drift.
 */
export function taxonomyChapterPlacement(
  subject: string,
  chapter: ChapterEntry
): TaxonomyChapterPlacement {
  const mapping = lookupPmdcLabel(subject, chapter.name)
  const primaryUnitId =
    chapter.pmdcUnitId ??
    (mapping?.disposition === 'map' || mapping?.disposition === 'review' ? mapping.unit_id : null)
  const unit = primaryUnitId ? pmdcUnit(primaryUnitId) : null
  const leaves: TaxonomyLeafPlacement[] = chapter.topics.map((topic) => {
    const leafMapping = lookupPmdcLabel(subject, topic.name)
    return {
      topic,
      mapping: leafMapping,
      mappedUnitId: leafMapping?.disposition === 'map' ? leafMapping.unit_id : null,
    }
  })

  const issues: string[] = []
  if (!mapping) issues.push('chapter_missing_from_registry')
  if (chapter.pmdcUnitId && mapping?.disposition === 'map' && mapping.unit_id !== chapter.pmdcUnitId) {
    issues.push(`explicit_unit_${chapter.pmdcUnitId}_disagrees_with_registry_${mapping.unit_id}`)
  }
  if (primaryUnitId && !unit) issues.push(`unknown_unit_${primaryUnitId}`)

  const isLegacy = chapter.unitStatus === 'legacy' || mapping?.disposition === 'legacy'
  const foreignLeaf = isLegacy
    ? leaves.find((leaf) => !leaf.mapping || (leaf.mappedUnitId !== null && leaf.mapping?.disposition === 'map'))
    : leaves.find(
        (leaf) =>
          !leaf.mapping ||
          leaf.mapping.disposition === 'legacy' ||
          leaf.mapping.disposition === 'hold' ||
          (leaf.mappedUnitId !== null && primaryUnitId !== null && leaf.mappedUnitId !== primaryUnitId)
      )
  if (foreignLeaf) {
    issues.push(
      `leaf_${foreignLeaf.topic.name.replace(/\s+/g, '_')}_is_${foreignLeaf.mapping?.disposition ?? 'unmapped'}${
        foreignLeaf.mappedUnitId ? `_${foreignLeaf.mappedUnitId}` : ''
      }`
    )
  }
  const scopeOnly = unit?.title_status === 'scope_only_pending_pdf_transcription'
  const wantsSingleUnit =
    !isLegacy &&
    mapping?.disposition !== 'hold' &&
    chapter.unitStatus !== 'combined' &&
    (chapter.unitStatus === 'pmdc-2025' || mapping?.disposition === 'map') &&
    unit !== null

  let status: TaxonomyChapterStatus = isLegacy ? 'legacy' : wantsSingleUnit ? 'pmdc-2025' : 'combined'
  if (status === 'pmdc-2025' && (foreignLeaf || scopeOnly || issues.length > 0)) {
    if (scopeOnly) issues.push(`unit_${unit?.id}_scope_only_pending_pdf_transcription`)
    if (chapter.unitStatus === 'pmdc-2025' || mapping?.disposition === 'map') {
      issues.push('single_unit_claim_downgraded_to_combined')
    }
    status = 'combined'
  }

  return {
    chapter,
    mapping,
    unit,
    status,
    isLegacy: status === 'legacy',
    isCombined: status === 'combined',
    leaves,
    issues,
  }
}

/** Exact normalized chapter-name match; null if absent or ambiguous. */
export function taxonomyChapter(subject: string, chapterName: string): ChapterEntry | null {
  const list = CHAPTERS_BY_KEY.get(`${subject}|${normalizeChapterLabel(chapterName)}`) ?? []
  return list.length === 1 ? list[0] : null
}

const PLACEMENT_BY_CHAPTER = new Map<string, TaxonomyChapterPlacement>()
function placementOf(subject: string, chapter: ChapterEntry): TaxonomyChapterPlacement {
  const key = `${subject}|${chapter.name}`
  let placed = PLACEMENT_BY_CHAPTER.get(key)
  if (!placed) {
    placed = taxonomyChapterPlacement(subject, chapter)
    PLACEMENT_BY_CHAPTER.set(key, placed)
  }
  return placed
}

/**
 * Resolve any source label, crosswalk candidate chapter, or registry `runtime_title` to the ONE
 * taxonomy chapter that holds that unit. Direct chapter-name match wins; otherwise a `map` label
 * resolves only when exactly one `pmdc-2025` taxonomy chapter in that subject carries its unit.
 */
export function resolveTaxonomyChapter(
  subject: string,
  ...titles: Array<string | null | undefined>
): ChapterEntry | null {
  const candidates = titles.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
  for (const title of candidates) {
    const direct = taxonomyChapter(subject, title)
    if (direct) return direct
  }
  for (const title of candidates) {
    const mapping = lookupPmdcLabel(subject, title)
    if (mapping?.disposition !== 'map' || !mapping.unit_id) continue
    const matches = (MDCAT_TAXONOMY[subject]?.chapters ?? []).filter((chapter) => {
      const placed = placementOf(subject, chapter)
      return placed.status === 'pmdc-2025' && placed.unit?.id === mapping.unit_id
    })
    if (matches.length === 1) return matches[0]
  }
  return null
}

/**
 * The ONLY approved single-leaf topic inference: requires a `map` label, a `pmdc-2025` chapter
 * for the SAME unit with zero placement issues, exactly one leaf, and that leaf itself `map`-ping
 * to the same unit. Anything broader or inconsistent returns null (human/item-level review).
 */
export function singleLeafTopicForMapping(
  subject: string,
  mapping: PmdcLabelMapping | null | undefined
): string | null {
  if (!mapping || mapping.disposition !== 'map' || !mapping.unit_id) return null
  const chapter = resolveTaxonomyChapter(subject, mapping.runtime_title, mapping.label)
  if (!chapter) return null
  const placed = placementOf(subject, chapter)
  if (placed.status !== 'pmdc-2025' || placed.unit?.id !== mapping.unit_id || placed.issues.length > 0) {
    return null
  }
  if (placed.leaves.length !== 1) return null
  const only = placed.leaves[0]
  if (only.mapping?.disposition !== 'map' || only.mappedUnitId !== mapping.unit_id) return null
  return only.topic.name
}

/** Leaf names for a resolved chapter ONLY when every leaf stays inside `expectedUnitId`. */
export function taxonomyLeavesForUnit(
  subject: string,
  expectedUnitId: string | null | undefined,
  ...titles: Array<string | null | undefined>
): string[] {
  if (!expectedUnitId) return []
  const chapter = resolveTaxonomyChapter(subject, ...titles)
  if (!chapter) return []
  const placed = placementOf(subject, chapter)
  if (placed.status !== 'pmdc-2025' || placed.unit?.id !== expectedUnitId || placed.issues.length > 0) {
    return []
  }
  return placed.leaves.map((leaf) => leaf.topic.name)
}

/** Owning chapter for a hand-written `question.topic` leaf; null if missing or duplicated. */
export function taxonomyChapterForTopic(subject: string, topic: string): string | null {
  const owners = (MDCAT_TAXONOMY[subject]?.chapters ?? []).filter((chapter) =>
    chapter.topics.some((t) => t.name === topic)
  )
  return owners.length === 1 ? owners[0].name : null
}
