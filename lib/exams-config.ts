export type ExamCategory = 'mdcat' | 'pma' | 'nust' | 'usat';

/**
 * Which practice bank a portal actually serves. The portal pages read the real
 * size of that bank from lib/stats.ts (server-only) — the count is NEVER
 * written down here. This module is imported by client components, so it must
 * stay pure data: no bank imports, no derived numbers.
 */
export type ExamBank = 'mdcat' | 'nust' | 'pma' | 'usat';

export interface ExamConfig {
  id: ExamCategory;
  name: string;
  tagline: string;
  badge: string;
  route: string;
  practiceRoute?: string;
  accentColor: string;
  /** The real bank behind this portal's practice sessions. */
  bank: ExamBank;
  /** `href` overrides the default `${route}?subtest=` link when a variation has its own page. */
  subtests: { id: string; name: string; description: string; href?: string }[];
  /** Syllabus modules of the portal. No counts here — the bank is the truth. */
  subjects: { id: string; name: string }[];
  features: {
    practice: boolean;
    mockTests: boolean;
    notes: boolean;
    flashcards: boolean;
    pastPapers: boolean;
    psychTest?: boolean;
    intelligenceTest?: boolean;
    practiceRoute?: string;
  };
}

export const EXAMS_CONFIG: Record<ExamCategory, ExamConfig> = {
  mdcat: {
    id: 'mdcat',
    name: 'Medical Super-Portal (MDCAT, NUMS, USAT-M, Balochistan & FATA)',
    tagline: 'Unified medical entrance preparation for PMDC MDCAT, NUMS, HEC USAT-M, Balochistan and FATA tests — the deepest bank on the platform',
    badge: 'Medical Flagship',
    route: '/dashboard',
    // /practice/session is public and is the full-focus run; /dashboard/practice
    // is login-gated, so the portal CTA used to dead-end for every visitor who
    // had not signed up yet.
    practiceRoute: '/practice/session',
    accentColor: 'from-emerald-500 to-teal-600',
    bank: 'mdcat',
    subtests: [
      { id: 'uhs-mdcat', name: 'UHS MDCAT (Punjab)', description: 'The standard PMDC MDCAT pattern used by Punjab and federal boards.' },
      { id: 'nums-mdcat', name: 'NUMS MDCAT (separate syllabus)', description: 'NUMS publishes a dedicated annual syllabus. The current question-bank mapping needs review before a full official-format mock is claimed.' },
      { id: 'hec-bfap-pre-medical', name: 'HEC Balochistan & Ex-FATA Scholarship (Pre-Medical)', description: '100 MCQs · 100 min · 50% pass (Batch-IV weightages). Live dedicated bank, notes and decks — separate from mainstream USAT-M.', href: '/usat/practice' },
      { id: 'usat-med', name: 'Mainstream HEC USAT-M (structure guide)', description: 'Six-stream HEC admission test: USAT-M runs 75 MCQs (100 min) plus two essays (40 min). Dedicated standard-USAT bank not split out yet.', href: '/notes/usat-m' },
      { id: 'balochistan-mdcat', name: 'Balochistan Medical Entry Test', description: 'BUMHS / Quetta sitting of the same PMDC science core.' },
      { id: 'fata-medical', name: 'FATA / KPK Medical Entry Test', description: 'KMU CAT and the erstwhile FATA regional quotas.' },
    ],
    subjects: [
      { id: 'biology', name: 'Biology (Botany & Zoology)' },
      { id: 'chemistry', name: 'Chemistry (Organic, Inorganic, Physical)' },
      { id: 'physics', name: 'Physics (Mechanics, Waves, Electromagnetism)' },
      { id: 'english', name: 'English Grammar & Comprehension' },
      { id: 'logical-reasoning', name: 'Logical Reasoning & IQ' },
    ],
    features: {
      practice: true,
      mockTests: true,
      notes: true,
      flashcards: true,
      pastPapers: true,
      psychTest: false, // Hide until a current official NUMS psychological-test component is verified.
    },
  },
  nust: {
    id: 'nust',
    name: 'Engineering & Computing (NUST, GIKI, LUMS & USAT-E)',
    tagline: 'Engineering & CS admissions practice for NUST NET, GIKI and HEC USAT-E, plus the LUMS SBASSE test guide — a young bank, growing',
    badge: 'Engineering & CS',
    route: '/nust/practice',
    practiceRoute: '/nust/practice',
    accentColor: 'from-blue-600 to-indigo-700',
    bank: 'nust',
    subtests: [
      { id: 'nust-net', name: 'NUST NET (Engineering & CS)', description: '200 MCQs, 180 minutes, no negative marking. Maths 50%, physics 30%, English 20% — no chemistry section.', href: '/nust/practice' },
      { id: 'giki-test', name: 'GIKI Engineering Entrance', description: "GIKI's own test: intermediate physics, maths and English, worth 85% of admission merit.", href: '/giki/practice' },
      { id: 'lums-sbasse', name: 'LUMS SBASSE Admission', description: 'No LUMS subject paper — applicants submit SAT, ACT or LCAT.', href: '/lums/practice' },
      { id: 'usat-eng', name: 'HEC USAT-E (Pre-Engineering)', description: 'The HEC test for pre-engineering applicants.' },
    ],
    subjects: [
      { id: 'net-math', name: 'Mathematics (50% of NET-Engineering)' },
      { id: 'net-physics', name: 'Physics (30% of NET-Engineering)' },
      { id: 'net-english', name: 'English (20% of NET-Engineering — no Chemistry section)' },
    ],
    features: {
      practice: true,
      mockTests: true,
      notes: false,
      flashcards: false,
      pastPapers: false,
      practiceRoute: '/nust/practice',
    },
  },
  pma: {
    id: 'pma',
    name: 'PMA Long Course & ISSB Reasoning Practice',
    tagline: 'PMA Long Course initial-test practice plus focused Verbal and Non-Verbal reasoning drills. Full ISSB selection preparation is not yet available.',
    badge: 'Military Defence',
    route: '/pma/practice',
    accentColor: 'from-amber-600 to-yellow-700',
    bank: 'pma',
    subtests: [
      { id: 'pma-initial', name: 'PMA Long Course Initial Test', description: 'Verbal, non-verbal and academic computer-based test.' },
      { id: 'issb-reasoning', name: 'ISSB Verbal & Non-Verbal Reasoning Drill', description: 'Limited MCQ-style reasoning practice only; this does not simulate the official multi-day ISSB selection process.' },
      { id: 'navy-afns', name: 'Navy & AFNS Nursing Entrance', description: 'Initial intelligence and medical nursing tests.' },
    ],
    subjects: [
      { id: 'verbal', name: 'Verbal Intelligence' },
      { id: 'non-verbal', name: 'Non-Verbal Intelligence' },
      { id: 'academic', name: 'Initial Academic (Math, English, GK, Islamiyat)' },
    ],
    features: {
      practice: true,
      mockTests: true,
      notes: false,
      flashcards: false,
      pastPapers: false,
      intelligenceTest: true,
    },
  },
  usat: {
    id: 'usat',
    name: 'HEC Pre-Medical Scholarship (Balochistan & ex-FATA)',
    tagline: 'Live 100-MCQ bank for HEC’s Balochistan & ex-FATA Pre-Medical scholarship test, plus the structure guide for mainstream six-stream HEC USAT',
    badge: 'HEC Pre-Medical',
    route: '/usat/practice',
    accentColor: 'from-purple-600 to-violet-700',
    bank: 'usat',
    subtests: [
      { id: 'hec-bfap-pre-medical', name: 'Balochistan & ex-FATA Scholarship — Pre-Medical', description: 'Live bank: 100 MCQs · 100 min · 50% pass (Verbal 26 · Quant 32 · Physics 11 · Chemistry 11 · Biology 20, Batch-IV).', href: '/usat/practice' },
      { id: 'usat-mainstream-guide', name: 'Mainstream HEC USAT (all six streams)', description: 'Separate HEC admission test: 75 MCQs / 100 min + two essays / 40 min (USAT-M: Verbal 20 · Quant 25 · Phys 8 · Chem 8 · Bio 14). Guide only — no dedicated standard-USAT, Arts or Commerce bank yet.', href: '/notes/usat-m' },
    ],
    subjects: [
      { id: 'quantitative', name: 'Quantitative Reasoning (32 in BFAP Pre-Medical)' },
      { id: 'verbal-reasoning', name: 'Verbal Reasoning (26 in BFAP Pre-Medical)' },
      { id: 'science', name: 'Science (Biology 20 · Physics 11 · Chemistry 11)' },
    ],
    features: {
      practice: true,
      mockTests: true,
      notes: true,
      flashcards: true,
      pastPapers: false,
    },
  },
};
