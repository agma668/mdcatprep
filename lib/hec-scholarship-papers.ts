// HEC FATA/Balochistan scholarship — 2022 and 2023 pre-medical papers.
//
// SOURCE: one 34-page photo scan of the two printed papers (the "03-12-2023"
// blue booklet and the "02-03-2023" white one) that was shared as a PDF. It is a
// CamScanner capture of a printed booklet, not a digital original: most pages
// resolve to about 1080x1500 px, which is below what OCR needs on small print.
//
// HOW THESE ROWS CAME ABOUT: the PDF was OCR'd (text layer absent — every page
// is an image), and every page was then read back by eye. Only items whose stem
// and all four options are readable in the scan are here, transcribed as
// printed, including the paper's own spellings ("Conversation of alternating
// current", "Dopplers effect", "binery"-style slips are kept where the print has
// them). Nothing was reconstructed from context: items whose numbers, equations
// or options were ambiguous at this resolution were dropped, not guessed at.
//
// WHAT IS MISSING, ON PURPOSE:
//   - 21 of the 34 pages are too blurred to read and produced no items.
//   - 7 reading-comprehension items (English questions 7-9 and 22-25) need the
//     shared passage they belong to, and the library's record shape has no field
//     for a passage, so they are not here.
//   - No page of either paper prints an answer key, so `correct_answer` is null
//     for every row: these are practice-only and must never be scored.
//
// ATTRIBUTION: the year on each row is the paper code printed in that page's
// footer (`B-23-1138-PRE-MEDICAL-BLUE-031223-32027` = 2023,
// `B-22-1093-PRE-MEDICAL-WHITE-020323-31646` = 2022). Where the footer fell
// outside the photo, the page was attributed from the pages either side of it in
// the scan and from its question numbering (the 2022 Physics run goes 59-68
// across two pages, the 2022 Biology run 81-100 across three). Pages that could
// not be attributed either way were left out.
//
// NO BRAND NAMES: the compilation this scan came from carries a coaching
// imprint on its cover and footer watermarks; none of it is reproduced here.

export type HECScholarshipQuestion = {
  key: string;
  year: '2022' | '2023';
  subject: 'Physics' | 'Chemistry' | 'Biology' | 'English' | 'Quantitative';
  chapter: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: null;
  source: string;
};

const SRC_2023 =
  'HEC FATA/Balochistan scholarship paper 2023 (blue booklet, code 031223) — hand-transcribed from a photo scan; no printed key';
const SRC_2022 =
  'HEC FATA/Balochistan scholarship paper 2022 (white booklet, code 020323) — hand-transcribed from a photo scan; no printed key';

const q = (
  year: HECScholarshipQuestion['year'],
  subject: HECScholarshipQuestion['subject'],
  n: string | number,
  question_text: string,
  a: string,
  b: string,
  c: string,
  d: string
): HECScholarshipQuestion => ({
  key: `hecsch-${year}-${subject.toLowerCase().slice(0, 3)}-${n}`,
  year,
  subject,
  chapter: `Past Paper ${year}`,
  question_text,
  option_a: a,
  option_b: b,
  option_c: c,
  option_d: d,
  correct_answer: null,
  source: year === '2023' ? SRC_2023 : SRC_2022,
});

export const HEC_SCHOLARSHIP_PAPERS: HECScholarshipQuestion[] = [
  // ── 2023 · Physics (blue booklet, page 15, questions 59-63) ───────────────
  q(
    '2023',
    'Physics',
    59,
    'The combined effect of resistance and ______ in a circuit is known as impedance and is denoted by Z.',
    'current',
    'reactance',
    'thermal heat',
    'voltage'
  ),
  q(
    '2023',
    'Physics',
    60,
    'Which one of the following effects is being used for tracking a satellite?',
    "Compton's effect",
    'Dopplers effect',
    'Green house effects',
    'Photoelectric effect'
  ),
  q(
    '2023',
    'Physics',
    61,
    'Geothermal energy is due to ______.',
    'burning of fossil fuels on surface of earth',
    "earth's natural heat",
    'sun rises everyday',
    "sun's pull-on earth"
  ),
  q(
    '2023',
    'Physics',
    62,
    'Conversation of alternating current into direct current is known as ______.',
    'conversion',
    'impedance',
    'rectification',
    'transformation'
  ),
  q(
    '2023',
    'Physics',
    63,
    'A body is said to be in uniform velocity, if it travels ______ distance in ______ intervals of time in ______ direction.',
    'equal ... equal ... different',
    'equal ... equal ... same',
    'equal ... unequal ... different',
    'equal ... unequal ... same'
  ),

  // ── 2023 · Quantitative reasoning (blue booklet, pages 11 and 13) ─────────
  q(
    '2023',
    'Quantitative',
    44,
    '80% of which number is 45?',
    '8.1',
    '55.50',
    '56',
    '56.25'
  ),
  q(
    '2023',
    'Quantitative',
    45,
    'The total surface area of a topless box having dimensions length = 3, width = 6 and height = 10 is ______ sq units.',
    '156',
    '186',
    '198',
    '216'
  ),
  q(
    '2023',
    'Quantitative',
    46,
    'Which of the following is a rational number?',
    'π',
    '1.252729...',
    '7.323232...',
    '√27'
  ),
  q(
    '2023',
    'Quantitative',
    47,
    'The sum of, sum and product of roots of equation 3x² - 7x + 15 = 0 is ______.',
    '8/3',
    '5',
    '22/3',
    '35/3'
  ),
  q(
    '2023',
    'Quantitative',
    'p13-1',
    'The two angles whose sum is 90° are called ______ angles.',
    'complementary',
    'right',
    'obtuse',
    'supplementary'
  ),
  q(
    '2023',
    'Quantitative',
    'p13-2',
    'What is the area of a pavement 2-meter wide which is drawn inside a rectangular park of dimensions 16 by 20?',
    '16 m²',
    '32 m²',
    '128 m²',
    '160 m²'
  ),
  q(
    '2023',
    'Quantitative',
    'p13-3',
    'The cost of 6 bats and 3 balls is Rs. 4500 and cost of 3 bats and 6 balls is Rs. 3600. The cost of one bat and a ball is ______.',
    'Rs. 300',
    'Rs. 600',
    'Rs. 750',
    'Rs. 900'
  ),
  q(
    '2023',
    'Quantitative',
    28,
    'The number of 5-digit numbers, that can be formed from the digits 4, 3, 5, 7, 9 is ______.',
    '60',
    '120',
    '140',
    '180'
  ),
  q(
    '2023',
    'Quantitative',
    29,
    'The arithmetic mean of 15 numbers is 10. When two more values are added to the data the new arithmetic mean becomes 10. The value of two numbers is ______ if one number is 4 more than other.',
    '7, 11',
    '4, 16',
    '8, 12',
    '9, 13'
  ),
  q(
    '2023',
    'Quantitative',
    30,
    'Which of the following is a binary operation?',
    '4th root',
    'Cube',
    'Intersection',
    'Square'
  ),

  // ── 2023 · English (blue booklet, page 5, questions 15-19) ────────────────
  q(
    '2023',
    'English',
    15,
    'I think the material of the red shirt is different ______ the blue shirt.',
    'before',
    'for',
    'form',
    'from'
  ),
  q(
    '2023',
    'English',
    16,
    'She will not be able to secure victory ______ she goes through the required painstaking hard work.',
    'because',
    'until',
    'after',
    'habitually'
  ),
  q(
    '2023',
    'English',
    17,
    'He was ______ the moon when he heard the news of his position in the exams.',
    'over',
    'under',
    'upon',
    'inside'
  ),
  q(
    '2023',
    'English',
    18,
    'They were used to ______ to news on radio when they were students.',
    'listen',
    'listens',
    'listening',
    'listened'
  ),
  q(
    '2023',
    'English',
    19,
    'It was an ______ from his confusion that he was involved in the crime.',
    'evidence',
    'evidently',
    'incident',
    'evident'
  ),

  // ── 2022 · Physics (white booklet, questions 59-63) ───────────────────────
  q(
    '2022',
    'Physics',
    59,
    'Which one of the following is a base unit?',
    'Force',
    'Length',
    'Pressure',
    'Work'
  ),
  q(
    '2022',
    'Physics',
    60,
    'If two vectors have same magnitudes and directions, they are termed as ______.',
    'equal vectors',
    'null vectors',
    'position vectors',
    'unit vectors'
  ),
  q(
    '2022',
    'Physics',
    61,
    'The shortest distance between any two points is called ______.',
    'displacement',
    'distance',
    'speed',
    'velocity'
  ),
  q(
    '2022',
    'Physics',
    62,
    'How can we see image in a mirror?',
    'Due to deflection of light',
    'Due to interference of light',
    'Due to reflection of light',
    'Due to refraction of light'
  ),
  q(
    '2022',
    'Physics',
    63,
    'Which one of the following is also known as the law of conservation of energy?',
    "Carnot's Theorem",
    'First Law of Thermodynamics',
    'Law of Mass Action',
    'Second Law of Thermodynamics'
  ),
  q(
    '2022',
    'Physics',
    64,
    'Which one of the following is the SI unit of work?',
    'Coulomb',
    'Joule',
    'Meter',
    'Newton'
  ),
  q(
    '2022',
    'Physics',
    65,
    'A modified form of galvanometer used to measure the resistance is termed as ______.',
    'ammeter',
    'ohmmeter',
    'voltmeter',
    'Wheatstone bridge'
  ),
  q(
    '2022',
    'Physics',
    66,
    'Which of the following are the materials in which valance electrons are free and they can conduct electricity at normal temperatures?',
    'Conductors',
    'Insulators',
    'Semi-conductors',
    'Super conductor'
  ),
  q(
    '2022',
    'Physics',
    67,
    'In electronic circuits, when there are two or more inputs for a single output, and all of them are necessary for output, the Gate used is called ______.',
    'AND Gate',
    'NAND Gate',
    'NOR Gate',
    'OR Gate'
  ),
  q(
    '2022',
    'Physics',
    68,
    'The mass of the body can be converted into energy by expression ______.',
    'E = mc²',
    'E = m/c²',
    'E = m^c',
    'E = m²c'
  ),

  // ── 2022 · Quantitative reasoning (white booklet, questions 27-31, 53-57) ─
  q(
    '2022',
    'Quantitative',
    27,
    'The multiplicative inverse of -5/6 is ______.',
    '-5/6',
    '-6/5',
    '5/6',
    '6/5'
  ),
  q('2022', 'Quantitative', 28, '75% of what number is 51?', '38.25', '68', '100', '136'),
  q(
    '2022',
    'Quantitative',
    29,
    'Cost of 6 books is Rs. 968. The cost price of 3 books is ______.',
    'Rs. 161.333',
    'Rs. 322.667',
    'Rs. 484',
    'Rs. 4840'
  ),
  q(
    '2022',
    'Quantitative',
    30,
    '32 - [36 - 2{5 × 2 + 7 - 6}] = ______.',
    '-14',
    '2',
    '14',
    '18'
  ),
  q(
    '2022',
    'Quantitative',
    31,
    'What is the next term in the sequence 3, 7, 12, 18, 25, 33, ______.',
    '38',
    '39',
    '40',
    '42'
  ),
  q(
    '2022',
    'Quantitative',
    53,
    'Which of the following is a perfect number?',
    '24',
    '26',
    '28',
    '32'
  ),
  q(
    '2022',
    'Quantitative',
    54,
    'The sale price of a book is Rs. 855 with a loss of 5%. What is the cost price of a book?',
    'Rs. 870',
    'Rs. 900',
    'Rs. 910',
    'Rs. 993'
  ),
  q(
    '2022',
    'Quantitative',
    55,
    'Abdullah gave Rs. 60 to Umar and Umar gave Rs. 90 to Ahmed. After this, all of them have same money. How much more Umar has than Ahmed?',
    'Rs. 30',
    'Rs. 60',
    'Rs. 90',
    'Rs. 120'
  ),
  q(
    '2022',
    'Quantitative',
    56,
    'The average of first ten whole numbers is ______.',
    '3.5',
    '4.0',
    '4.5',
    '5.5'
  ),
  q(
    '2022',
    'Quantitative',
    57,
    'What amount is invested in the bank to get a profit of Rs. 3500 at a rate of 7% for 4 years?',
    '10000',
    '12500',
    '15000',
    '16500'
  ),

  // ── 2022 · Chemistry (white booklet, questions 70-74) ─────────────────────
  q(
    '2022',
    'Chemistry',
    70,
    'What will be the molecular mass of NaOH?',
    '1',
    '16',
    '23',
    '40'
  ),
  q(
    '2022',
    'Chemistry',
    71,
    'Pick the process used to separate mixture of inks on a blotting paper?',
    'Chromatography',
    'Crystallization',
    'Filtration',
    'Sublimation'
  ),
  q(
    '2022',
    'Chemistry',
    72,
    'Which one of the following law is related to the diffusion of gases?',
    "Avogadro's Law",
    "Boyle's Law",
    "Charles's Law",
    "Gram's Law"
  ),
  q(
    '2022',
    'Chemistry',
    73,
    'Conversion of liquid water into an ice in refrigerators is termed as ______.',
    'boiling',
    'evaporation',
    'freezing',
    'sublimation'
  ),
  q(
    '2022',
    'Chemistry',
    74,
    'Which of the following theories explain the shapes of molecules?',
    'Lewis Model',
    'Molecular orbital theory',
    'Valence bond theory',
    'Valence shell electron pair repulsion theory'
  ),

  // ── 2022 · Biology (white booklet, questions 81-85, 91-96, 97-100) ────────
  q(
    '2022',
    'Biology',
    81,
    'Nucleotides are held together by ______ to form polynucleotide chain.',
    'ester linkage',
    'glycosidic linkage',
    'peptide linkage',
    'phosphodiester linkage'
  ),
  q(
    '2022',
    'Biology',
    82,
    'Enzyme activities can be decelerated or inhibited by certain substances called ______.',
    'co-enzymes',
    'co-factors',
    'inhibitors',
    'prosthetic groups'
  ),
  q(
    '2022',
    'Biology',
    83,
    'Which of the following organelle is present in plant cell, specialized for photosynthesis?',
    'Chloroplast',
    'Endoplasmic reticulum',
    'Lysosomes',
    'Mitochondrion'
  ),
  q(
    '2022',
    'Biology',
    84,
    'Which one of the following virus attacks on human immune system?',
    'HAV',
    'HBV',
    'HCV',
    'HIV'
  ),
  q(
    '2022',
    'Biology',
    85,
    'During conjugation in sexual reproduction of Bacterial, they form conjugation bridge by using ______.',
    'capsule',
    'flagella',
    'pilli',
    'plasma membrane'
  ),
  q(
    '2022',
    'Biology',
    91,
    'Which of these organisms can do exchange of gases through skin, they also have lungs?',
    'Amphibians',
    'Birds',
    'Mammals',
    'Reptiles'
  ),
  q(
    '2022',
    'Biology',
    92,
    'The basic functional units of kidneys are ______.',
    'muscles',
    'nephrons',
    'neurons',
    'organelles'
  ),
  q(
    '2022',
    'Biology',
    93,
    'Paramecium moves with the help of ______.',
    'cilia',
    'flagella',
    'legs',
    'pseudopodia'
  ),
  q(
    '2022',
    'Biology',
    94,
    'How many pairs of nerves are originating from brain?',
    '10',
    '12',
    '31',
    '41'
  ),
  q(
    '2022',
    'Biology',
    95,
    'In female reproductive system, the site of oogenesis is called ______.',
    'cervix',
    'fallopian funnel',
    'ovary',
    'oviduct'
  ),
  q(
    '2022',
    'Biology',
    96,
    'When embryo has developed three distinct layers of ectoderm, mesoderm, and endoderm, it is termed as ______.',
    'Blastula',
    'Gastrula',
    'Morula',
    'Narula'
  ),
  q(
    '2022',
    'Biology',
    97,
    'Which of these crosses will be more appropriate, if we want to check the genotype of organism with dominant phenotype?',
    'Check cross',
    'Forward cross',
    'Reciprocal cross',
    'Test cross'
  ),
  q(
    '2022',
    'Biology',
    98,
    'Who from the following give the concept of inheritance of acquired characters to next generation?',
    'Darwin',
    'De Vries',
    'Jean Baptiste de Lamarck',
    'Weismann'
  ),
  q(
    '2022',
    'Biology',
    99,
    'All of these are abiotic factors of an ecosystem EXCEPT',
    'Atmosphere',
    'Microbes',
    'Temperature',
    'Water'
  ),
  q(
    '2022',
    'Biology',
    100,
    'Which one of the following ecosystems has least rainfall?',
    'Coniferous frosts',
    'Deserts',
    'Grass lands',
    'Tropical rain forests'
  ),
];
