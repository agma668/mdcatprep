// Batch t7-recall-decks: 54 original recall cards in six subject-clean decks.
//
// MDCAT P-14/P-15/P-16 cards deepen (rather than repeat) the short base cards.
// NUMS-informed cards rewrite standard FSc concepts from non-overlapping,
// independently checked memory-based anchors; they are NOT an official NUMS
// paper or key. BFAP decks retain tests: ['HEC USAT-M'] and draw only on clean
// lib/usat-notes.ts sections 3 & 5 plus academically checked keyed rows.
// Exact per-card provenance lives in data/flashcards/recall-deck-provenance.json;
// NUMS anchor checks live in data/flashcards/nums-recall-key-audit.json.

import type { FlashcardDeck } from './flashcards-data.ts'

export const FLASHCARD_RECALL_DECKS: FlashcardDeck[] = [
  {
    id: 'physics-atomic-nuclear',
    title: 'Quantum, Atomic & Nuclear Depth (P-14 · P-15 · P-16)',
    subject: 'Physics',
    icon: '⚛️',
    description: 'Deeper MDCAT/NUMS recall for modern physics, hydrogen spectra and nuclear physics: transformations, limits, worked relations and the traps behind the short base cards.',
    cards: [
      {
        id: 'phy-atn-01',
        front: 'How did Planck’s oscillator rule remove the ultraviolet catastrophe, beyond simply writing E = hf?',
        back: 'Oscillators exchange energy in quanta Eₙ = nhf. When hf ≫ k_BT, high-frequency modes are thermally suppressed, so radiated power falls instead of diverging at short wavelength.',
        hint: 'Discrete energy + Boltzmann occupation.',
      },
      {
        id: 'phy-atn-02',
        front: 'Einstein photoelectric equation: connect work function φ, threshold frequency f₀, K_max and stopping potential V_s.',
        back: 'K_max = hf − φ = eV_s, with f₀ = φ/h. Below f₀ no intensity causes emission; above f₀, greater intensity raises photoelectron count/current, not K_max or V_s.',
      },
      {
        id: 'phy-atn-03',
        front: 'Which frames measure proper time τ₀ and proper length L₀, and how do moving-frame intervals compare?',
        back: 'τ₀ uses one clock where both events co-occur; Δt = γτ₀ is longer. L₀ is measured in the object’s rest frame; length parallel to motion is L = L₀/γ, while transverse length is unchanged.',
        hint: 'At 0.60c, γ = 1.25.',
      },
      {
        id: 'phy-atn-04',
        front: 'Distinguish rest energy, total relativistic energy and kinetic energy for a particle of rest mass m.',
        back: 'E₀ = mc², E = γmc² and K = (γ − 1)mc². At 0.60c, K = 0.25mc² (classical ½mv² gives 0.18mc²); reaching c would require infinite energy for m > 0.',
      },
      {
        id: 'phy-atn-05',
        front: 'Compton scattering: why does scattered wavelength increase, and which angle gives the largest shift?',
        back: 'The photon transfers energy and momentum to a recoiling quasi-free electron, so hf′ < hf and λ′ > λ. Δλ = [h/(m_e c)](1 − cos θ) is maximal at 180°: 2h/(m_e c) ≈ 4.86 pm.',
      },
      {
        id: 'phy-atn-06',
        front: 'If an electron’s position uncertainty is reduced by a factor of ten, what happens to its minimum momentum uncertainty?',
        back: 'The lower bound rises tenfold: Δp_x,min = ħ/(2Δx), because Δx Δp_x ≥ ħ/2 = h/(4π). This reciprocal spread is intrinsic to the quantum state, not merely an imperfect detector.',
      },
      {
        id: 'phy-atn-07',
        front: 'Why does electron–positron pair production near a heavy nucleus require ≈1.02 MeV and the nucleus’s presence?',
        back: 'Creating both rest masses needs at least 2m_ec² = 2(0.511 MeV) = 1.022 MeV. The heavy nucleus absorbs recoil so energy and momentum can both be conserved.',
      },
      {
        id: 'phy-atn-08',
        front: 'In Bohr’s model, how do orbital angular momentum L_n and radius r_n scale with n and nuclear charge Z?',
        back: 'L_n = mvr_n = nħ = nh/(2π), so L_n ∝ n. For a one-electron species, r_n = a₀n²/Z (a₀ = 0.529 Å); He⁺ at n = 2 has r₂ = 2a₀ = 1.058 Å.',
      },
      {
        id: 'phy-atn-09',
        front: 'Hydrogen excitation versus ionisation: compare ground → n = 2 with ionisation from n = 1 and from n = 2.',
        back: 'Using E_n = −13.6/n² eV: ground → n = 2 needs 10.2 eV; ground ionisation needs 13.6 eV; ionising an atom already at n = 2 needs only 3.40 eV (ionisation potential 3.40 V).',
      },
      {
        id: 'phy-atn-10',
        front: 'How does hydrogen-like energy scaling change the ground-state binding energy of He⁺ (Z = 2)?',
        back: 'E_n = −13.6 Z²/n² eV, so He⁺ ground energy is −13.6 × 4 = −54.4 eV and its ionisation energy is +54.4 eV—four times hydrogen’s.',
      },
      {
        id: 'phy-atn-11',
        front: 'Calculate the energy and approximate wavelength of hydrogen’s Hα line (n = 3 → n = 2).',
        back: 'ΔE = 13.6(1/2² − 1/3²) = 1.89 eV. With hc ≈ 1240 eV·nm, λ = hc/ΔE ≈ 656 nm: the red Balmer line.',
        hint: 'Energy gap first, then λ = hc/E.',
      },
      {
        id: 'phy-atn-12',
        front: 'For any hydrogen series, which transitions give its longest-wavelength line and its series limit?',
        back: 'Longest λ: (n_f + 1) → n_f (smallest gap). Series limit (shortest λ, highest f): ∞ → n_f. Thus Lyman’s longest line is 2 → 1 (122 nm), while Balmer’s limit is ∞ → 2 (3.40 eV); Paschen ends on n = 3 in infrared.',
      },
      {
        id: 'phy-atn-13',
        front: 'Many hydrogen atoms are excited to n = 4: at most how many distinct lines can the ensemble emit, and how many photons can one atom emit?',
        back: 'The ensemble can show C(4,2) = 4(4 − 1)/2 = 6 distinct wavelengths, one per level pair. One atom follows a single cascade: at most 3 photons (4 → 3 → 2 → 1), or as few as 1 directly.',
      },
      {
        id: 'phy-atn-14',
        front: 'Why do 12.5 eV electrons excite hydrogen to n = 2 and n = 3, whereas a photon needs an exact line energy?',
        back: 'A bound–bound photon absorption must match ΔE (within linewidth), producing dark absorption lines from white light. A colliding electron may donate 10.2 or 12.09 eV and keep the remainder, but 12.5 eV cannot reach n = 4 (12.75 eV) or ionise (13.6 eV).',
      },
      {
        id: 'phy-atn-15',
        front: 'How do α, β⁻ and γ emissions change A and Z—and what daughter follows ⁶⁰₂₇Co β⁻ decay then γ emission?',
        back: 'α: A − 4, Z − 2. β⁻: A unchanged, Z + 1. γ: neither changes. Therefore ⁶⁰₂₇Co → ⁶⁰₂₈Ni* → ⁶⁰₂₈Ni; γ only releases excitation energy.',
      },
      {
        id: 'phy-atn-16',
        front: 'Activity–half-life workflow: relate A, λ and T₁/₂, then find T₁/₂ when counts fall 520 → 100 min⁻¹ in 90 min with 40 min⁻¹ background.',
        back: 'A = λN and T₁/₂ = ln2/λ. Subtract background first: 480 → 60 min⁻¹ is 1/8 = (1/2)³, so three half-lives elapsed and T₁/₂ = 90/3 = 30 min. Equal N with λ_P = 4λ_Q gives A_P:A_Q = 4:1 and T_P:T_Q = 1:4.',
      },
      {
        id: 'phy-atn-17',
        front: 'An undecayed nucleus has already survived ten half-lives: is it more likely to decay in the next minute than a newly formed identical nucleus?',
        back: 'No. Radioactive decay is memoryless: every undecayed nucleus of that isotope has the same probability λΔt in the next short interval, regardless of its previous survival time.',
      },
      {
        id: 'phy-atn-18',
        front: 'Why can both heavy-nucleus fission and light-nucleus fusion release energy—and how is Q found from binding energies?',
        back: 'Products move toward higher binding energy per nucleon near the iron/nickel peak. Q = BE_final − BE_initial; two deuterons (2.2 MeV each) forming He-4 (28.3 MeV) release 28.3 − 4.4 = 23.9 MeV.',
      },
      {
        id: 'phy-atn-19',
        front: 'Absorbed dose versus equivalent dose: a 0.25 kg organ receives 0.010 J from α (w_R = 20) and 0.015 J from γ (w_R = 1).',
        back: 'Absorbed dose D = E/m in gray: 0.04 Gy + 0.06 Gy = 0.10 Gy. Equivalent dose H = Σw_RD_R in sievert: 20(0.04) + 1(0.06) = 0.86 Sv. Gy measures energy; Sv weights biological effect.',
      },
      {
        id: 'phy-atn-20',
        front: 'A point γ source gives dose rate D at 1 m: where is it D/9, and why is Tc-99m preferable to an implanted α tracer for imaging?',
        back: 'At 3.0 m, because dose rate follows 1/r² (neglecting attenuation/scatter). Tc-99m’s γ photons escape for external detection and its ≈6 h half-life limits residual dose; α is short-range and highly damaging inside tissue.',
      },
    ],
  },
  {
    id: 'nums-shared-fsc-bio',
    title: 'Shared FSc Recall — Biology (NUMS-informed)',
    subject: 'Biology',
    icon: '🧬',
    description: 'Six original FSc concept cards informed only by independently checked, non-overlapping NUMS-2025 memory-based anchors. Shared syllabus revision—not an official NUMS paper or key.',
    cards: [
      {
        id: 'nums-bio-01',
        front: 'After complete hydrolysis of table sugar, which two monosaccharides appear—and why is the parent disaccharide non-reducing?',
        back: 'Sucrose yields glucose + fructose. Its glycosidic bond joins glucose C1 to fructose C2, locking both anomeric carbons, so neither ring can open to a free reducing form.',
      },
      {
        id: 'nums-bio-02',
        front: 'During ventricular systole, which left-sided atrioventricular valve closes to stop atrial reflux, and what anchors its cusps?',
        back: 'The mitral (bicuspid) valve between the left atrium and left ventricle. Chordae tendineae attached to papillary muscles stop its cusps everting into the atrium as ventricular pressure rises.',
      },
      {
        id: 'nums-bio-03',
        front: 'A whale flipper and a bat wing share the pentadactyl limb plan despite different jobs: name this relationship and its insect-wing contrast.',
        back: 'They are homologous forelimbs—shared structural ancestry with divergent modification. Insect and bat wings are analogous as wings: similar flight function from different structural origins (convergent evolution).',
      },
      {
        id: 'nums-bio-04',
        front: 'A flood leaves a few survivors whose allele sample differs by chance from the original population: name the event and predict its genetic effect.',
        back: 'A population bottleneck: drastic size reduction randomly loses alleles and lowers genetic diversity, making later genetic drift stronger. A founder effect is the related chance sampling when a small group starts a new colony.',
      },
      {
        id: 'nums-bio-05',
        front: 'On a transfer-RNA cloverleaf, where are the codon-recognition triplet and amino-acid attachment site—and what reads 5′-AUG-3′?',
        back: 'The anticodon loop carries 3′-UAC-5′, antiparallel and complementary to AUG; the 3′-CCA acceptor stem carries the amino acid. The D and TΨC loops do not carry the anticodon.',
      },
      {
        id: 'nums-bio-06',
        front: 'Arrange the first fossil appearances of fishes, amphibians, reptiles and birds—and why is this not a ladder of living species transforming?',
        back: 'Fishes → amphibians → reptiles → birds records first appearances of broad vertebrate grades. Evolution branches through common ancestors; modern groups did not turn into one another, and birds are theropod dinosaurs.',
      },
    ],
  },
  {
    id: 'nums-shared-fsc-chem',
    title: 'Shared FSc Recall — Chemistry (NUMS-informed)',
    subject: 'Chemistry',
    icon: '⚗️',
    description: 'Five original FSc quantitative and concept cards built from independently verified, non-overlapping NUMS-2025 memory-based anchors. Shared syllabus revision—not an official NUMS paper or key.',
    cards: [
      {
        id: 'nums-chem-01',
        front: 'First balance sodium hydroxide neutralised by sulfuric acid. If 40 g NaOH meets 49 g H₂SO₄, how much water forms?',
        back: '2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O. Here 1.0 mol NaOH and 0.50 mol acid are in exact 2:1 ratio, giving 1.0 mol H₂O = 18 g ≈ 6.022 × 10²³ molecules (6 × 10²³ rounded).',
      },
      {
        id: 'nums-chem-02',
        front: 'Identical shallow dishes hold 50 cm³ and 100 cm³ of water at equal temperature and humidity: compare initial evaporation rates and drying times.',
        back: 'With equal exposed area and conditions, initial evaporation rates are equal; liquid amount does not set the rate. The 100 cm³ sample takes about twice as long. Temperature, exposed area, humidity/airflow and intermolecular forces do affect rate.',
      },
      {
        id: 'nums-chem-03',
        front: 'Why does ethanoic acid boil higher than ethanol despite comparable molecular size, and what associated structure explains it?',
        back: 'Carboxylic acids hydrogen-bond strongly: two molecules often form a cyclic dimer held by two O–H···O=C interactions. This roughly doubles effective particle size and raises boiling point beyond a comparable alcohol.',
      },
      {
        id: 'nums-chem-04',
        front: 'MO filling for O₂ gives 10 bonding and 6 antibonding electrons: calculate link multiplicity and predict the effect of adding one π* electron.',
        back: 'Bond order = (N_b − N_a)/2 = (10 − 6)/2 = 2. Adding an electron to π* forms O₂⁻ with bond order (10 − 7)/2 = 1.5: a longer, weaker bond, still with one unpaired electron.',
      },
      {
        id: 'nums-chem-05',
        front: 'Two moles of HBr add successively to one mole of HC≡CH under Markovnikov conditions: show both stages and name the final product.',
        back: 'HC≡CH + HBr → CH₂=CHBr; a second HBr gives CH₃–CHBr₂, 1,1-dibromoethane (a geminal dibromide), not the 1,2-isomer. The second H adds to the CH₂ carbon.',
      },
    ],
  },
  {
    id: 'nums-shared-fsc-physics',
    title: 'Shared FSc Recall — Physics (NUMS-informed)',
    subject: 'Physics',
    icon: '📡',
    description: 'Five original FSc derivation and concept cards from independently verified, non-overlapping NUMS-2025 memory-based anchors. Shared syllabus revision—not an official NUMS paper or key.',
    cards: [
      {
        id: 'nums-phy-01',
        front: 'An electric heater draws 2.0 kW for 30 minutes: how many kWh and joules are billed, and why is kWh not a power unit?',
        back: 'Energy = 2.0 kW × 0.5 h = 1.0 kWh. Since 1 kWh = 1000 W × 3600 s = 3.6 × 10⁶ J = 3.6 MJ, the heater uses 3.6 MJ; power × time is energy.',
      },
      {
        id: 'nums-phy-02',
        front: 'For a stationary double-source fringe pattern, which phase and path relations give maxima and minima, and what coherence condition is required?',
        back: 'Sources need the same frequency and constant phase difference. Maxima: Δφ = 2πm or Δr = mλ. Minima: Δφ = (2m + 1)π or Δr = (m + ½)λ (m = 0, 1, 2, …).',
      },
      {
        id: 'nums-phy-03',
        front: 'A crate is dragged around a closed loop on a rough floor: why is kinetic-friction work nonzero over the loop, unlike gravity’s?',
        back: 'Friction is non-conservative and path-dependent: W = −f_k s < 0 on every segment, converting mechanical energy to thermal energy. Gravity and ideal spring force give zero net work around a closed path.',
      },
      {
        id: 'nums-phy-04',
        front: 'A proton is initially at rest in a region containing only uniform B: what is its magnetic acceleration, and what changes if it already moves perpendicular to B?',
        back: 'At rest, F = qv × B = 0, so magnetic acceleration is zero. If already moving perpendicular to B, |F| = |q|vB bends it into uniform circular motion without changing speed or kinetic energy.',
      },
      {
        id: 'nums-phy-05',
        front: 'At fixed launch speed on a flat field without drag, derive the angle for longest horizontal carry and name the angle sharing 30°’s carry.',
        back: 'R = u²sin(2θ)/g is maximal when sin(2θ) = 1, so θ = 45° and R_max = u²/g. Complementary angles give equal range: 30° and 60°.',
      },
    ],
  },
  {
    id: 'hec-pre-med-bio',
    title: 'HEC Pre-Medical: Biology Rapid Recall',
    subject: 'Biology',
    icon: '🧫',
    description: 'Twelve original cards weighted for BFAP Pre-Medical Biology (20 of 100 MCQs), distilled from clean section-5 notes and academically checked keyed first-party concepts.',
    tests: ['HEC USAT-M'],
    cards: [
      {
        id: 'hec-bio-01',
        front: 'An enzyme’s protein part needs a helper before it becomes catalytically active: name the three enzyme-component terms.',
        back: 'Apoenzyme = protein portion; cofactor = non-protein helper; apoenzyme + cofactor = active holoenzyme. Metal-ion cofactors are inorganic; coenzymes are organic, often vitamin-derived.',
      },
      {
        id: 'hec-bio-02',
        front: 'In the textbook Michaelis–Menten model, how do competitive and pure non-competitive inhibition differ in K_m, V_max and substrate rescue?',
        back: 'Competitive: apparent K_m rises, V_max is unchanged, and excess substrate can outcompete inhibitor at the active site. Pure non-competitive: V_max falls, K_m is unchanged, and extra substrate cannot restore full rate.',
      },
      {
        id: 'hec-bio-03',
        front: 'Mitosis checkpoint: what distinguishes metaphase from anaphase, and where do animal-cell spindle asters originate?',
        back: 'Metaphase aligns duplicated chromosomes at the equatorial plate with opposite-pole kinetochore attachment. Anaphase separates sister chromatids toward opposite poles; animal asters organise around centrioles (most higher plants lack them).',
      },
      {
        id: 'hec-bio-04',
        front: 'Contrast mature human and frog red blood cells—and what metabolic advantage does the human design provide?',
        back: 'Mature human RBCs are enucleated, biconcave and lack mitochondria; frog RBCs are nucleated. Human RBCs gain haemoglobin space/surface area and use glycolysis, so they do not consume the oxygen they carry.',
      },
      {
        id: 'hec-bio-05',
        front: 'Which photosystem oxidises water, what complex performs the chemistry, and why is “680 nm has more energy than 700 nm” an incomplete explanation?',
        back: 'PSII’s oxygen-evolving Mn₄Ca complex uses the strong oxidant P680⁺ to strip electrons from water: 2H₂O → O₂ + 4H⁺ + 4e⁻. PSI instead re-energises electrons for NADP⁺ reduction; specialised reaction-centre redox chemistry, not wavelength alone, splits water.',
      },
      {
        id: 'hec-bio-06',
        front: 'In C₄ photosynthesis, what is fixed onto PEP in mesophyll, and how does the four-carbon shuttle help Rubisco?',
        back: 'PEP carboxylase fixes bicarbonate (from CO₂) onto PEP → oxaloacetate, commonly converted to malate. Malate carries CO₂ to bundle-sheath cells, concentrating it around Rubisco and suppressing photorespiration.',
      },
      {
        id: 'hec-bio-07',
        front: 'Put morula, blastula, gastrula and neurula in order after cleavage, with one diagnostic feature of each.',
        back: 'Morula = solid ball of blastomeres → blastula = hollow ball with blastocoel (blastocyst in mammals) → gastrula = ectoderm, mesoderm and endoderm form → neurula = neural tube/neural plate development.',
      },
      {
        id: 'hec-bio-08',
        front: 'Red × white flowers give pink F₁, but IAIB blood gives both A and B antigens: distinguish the two inheritance patterns.',
        back: 'Pink F₁ is incomplete dominance: an intermediate heterozygote, with 1 red : 2 pink : 1 white in F₂. AB blood is codominance: both alleles’ products are fully expressed, not blended.',
      },
      {
        id: 'hec-bio-09',
        front: 'A dominant-phenotype plant is crossed with a homozygous recessive tester: what do recessive versus all-dominant offspring show?',
        back: 'Any recessive offspring proves the unknown parent is heterozygous; a large 1:1 dominant:recessive sample fits Dd × dd. All-dominant offspring support DD (but a small finite sample cannot prove it).',
      },
      {
        id: 'hec-bio-10',
        front: 'Match hydrostatic skeleton, exoskeleton and endoskeleton to their physical support and a standard animal example.',
        back: 'Hydrostatic: muscle acts on incompressible cavity fluid (earthworm/cnidarian). Exoskeleton: external chitinous covering, moulted for growth (arthropod). Endoskeleton: internal living bone/cartilage support (vertebrate).',
      },
      {
        id: 'hec-bio-11',
        front: 'Peripheral nerves: distinguish cranial from spinal nerves by origin, count and signal composition.',
        back: 'Twelve cranial pairs arise from the brain/brainstem and may be sensory, motor or mixed. Thirty-one spinal pairs arise from the spinal cord (8 cervical, 12 thoracic, 5 lumbar, 5 sacral, 1 coccygeal) and are mixed.',
      },
      {
        id: 'hec-bio-12',
        front: 'Why does the thick ascending limb of Henle dilute tubular fluid while increasing medullary interstitial osmolarity?',
        back: 'It is impermeable to water but reabsorbs Na⁺, K⁺ and 2Cl⁻ through NKCC2: salt leaves without water following. The descending thin limb instead allows water loss; ADH acts later on collecting ducts.',
      },
    ],
  },
  {
    id: 'hec-pre-med-phys',
    title: 'HEC Pre-Medical: Physics Rapid Recall',
    subject: 'Physics',
    icon: '🧲',
    description: 'Six original cards for BFAP Pre-Medical Physics (11 of 100 MCQs), using clean section-3 notes and verified keyed concepts while correcting quantity-versus-unit traps.',
    tests: ['HEC USAT-M'],
    cards: [
      {
        id: 'hec-phy-01',
        front: 'Write all seven SI base quantity → unit pairs, and explain why “length” itself is not a base unit.',
        back: 'Length → metre (m); mass → kilogram (kg); time → second (s); current → ampere (A); temperature → kelvin (K); amount → mole (mol); luminous intensity → candela (cd). Length is the quantity; metre is its unit.',
      },
      {
        id: 'hec-phy-02',
        front: 'When sound enters water from air and light enters glass from air, what happens to frequency, speed and wavelength in each case?',
        back: 'Frequency stays source-fixed in both. Sound speeds up in water, so λ = v/f increases. Light slows in higher-index glass, so λ decreases and an oblique ray bends toward the normal: n₁sin i = n₂sin r.',
      },
      {
        id: 'hec-phy-03',
        front: 'For ideal SHM of amplitude A, where do kinetic and potential energies become equal, and where are speed and acceleration extreme?',
        back: 'E = ½kA², K = ½k(A² − x²), U = ½kx². K = U = E/2 at x = ±A/√2. Speed is maximal (ωA) and acceleration zero at x = 0; at x = ±A, speed is zero and |a| = ω²A.',
      },
      {
        id: 'hec-phy-04',
        front: 'A charge moves perpendicular to uniform B: derive its orbital radius and period, then predict the effect of doubling momentum.',
        back: '|q|vB = mv²/r gives r = mv/(|q|B) = p/(|q|B), while T = 2πm/(|q|B) (non-relativistic). Doubling p doubles r but leaves T unchanged.',
      },
      {
        id: 'hec-phy-05',
        front: 'How is a galvanometer (resistance G, full-scale I_g) converted into an ammeter of range I and a voltmeter of range V?',
        back: 'Ammeter: connect a LOW shunt in parallel, S = I_gG/(I − I_g). Voltmeter: connect a HIGH multiplier in series, R = V/I_g − G. Hence ideal ammeters have very low and voltmeters very high resistance.',
      },
      {
        id: 'hec-phy-06',
        front: 'For two-input A = 1, B = 0, give AND, OR, NAND and NOR outputs—and which two gates are universal?',
        back: 'AND = 0 (all inputs must be 1); OR = 1 (at least one 1); NAND = 1 (NOT AND); NOR = 0 (NOT OR). NAND and NOR are universal: either alone can build every logic function.',
      },
    ],
  },
]
