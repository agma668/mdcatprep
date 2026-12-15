/**
 * Canonical subject list for the PMDC MDCAT syllabus, used by the notes
 * upload dropdown and the subject tiles on the student practice/notes pages.
 */
export const CCH_SUBJECTS = [
  { name: 'Biology', icon: '🧬' },
  { name: 'Chemistry', icon: '⚗️' },
  { name: 'Physics', icon: '⚛️' },
  { name: 'English', icon: '📖' },
  { name: 'Logical Reasoning', icon: '🧠' },
] as const

export const CCH_SUBJECT_NAMES: readonly string[] = CCH_SUBJECTS.map(s => s.name)

/** Best-effort icon for a subject name (falls back to a generic book icon). */
export function subjectIcon(name: string | null | undefined): string {
  const match = CCH_SUBJECTS.find(
    s => s.name.toLowerCase() === (name ?? '').trim().toLowerCase()
  )
  return match?.icon ?? '📚'
}


/**
 * Exam-specific subject mappings. National MDCAT follows PMDC-2025 (81 Bio ·
 * 45 Chem · 36 Phys · 9 English · 9 Logical Reasoning). NUMS-2026 Paper-I has
 * its own TOS (55/40/40/15 across 4 subjects): TOS §6 lists Logical Reasoning
 * for National MDCAT only, so NUMS does NOT list it here.
 */
const NATIONAL_MDCAT_SUBJECTS = ['Biology', 'Chemistry', 'Physics', 'English', 'Logical Reasoning'] as const
const NUMS_PAPER_ONE_SUBJECTS = ['Biology', 'Chemistry', 'Physics', 'English'] as const
/**
 * Subject names of the HEC USAT bank (lib/usat-comprehensive-bank.ts) — these
 * literal strings must match the bank's `subject` values exactly, because
 * they drive the practice-session filter for USAT runs.
 */
export const USAT_SUBJECTS: readonly string[] = [
  'Quantitative',
  'Verbal',
  'Biology',
  'Chemistry',
  'Physics',
]

export const COLLEGE_SUBJECTS: Record<string, readonly string[]> = {
  'MDCAT': NATIONAL_MDCAT_SUBJECTS,
  'NUMS': NUMS_PAPER_ONE_SUBJECTS,
  'UHS': NATIONAL_MDCAT_SUBJECTS,
  'SZABMU': NATIONAL_MDCAT_SUBJECTS,
  'ETEA': NATIONAL_MDCAT_SUBJECTS,
  // Matches the signup value "HEC USAT-M" (and any USAT.* target text).
  'USAT-M': USAT_SUBJECTS,
  'USAT': USAT_SUBJECTS,
  'BIOLOGY': ['Biology'],
  'CHEMISTRY': ['Chemistry'],
  'PHYSICS': ['Physics'],
  'ENGLISH': ['English'],
}

/**
 * The full subject taxonomy the product covers — the union of every exam's
 * subject mapping. National MDCAT boards share 5 subjects (incl. Logical
 * Reasoning), NUMS Paper-I has 4; the BFAP bank adds Quantitative & Verbal.
 */
export function coveredSubjectCount(): number {
  const all = new Set<string>()
  for (const subjects of Object.values(COLLEGE_SUBJECTS)) {
    for (const s of subjects) all.add(s)
  }
  return all.size
}

/**
 * True when a student's target exam (free text) is an HEC USAT test. Such
 * students practise from the USAT bank (lib/usat-comprehensive-bank.ts) via
 * /practice/session?bank=usat — NOT the MDCAT bank the rest of the medical
 * chooser serves. Signup offers the literal value "HEC USAT-M".
 */
export function isUsatTarget(examTarget: string | null | undefined): boolean {
  return /usat/i.test(examTarget ?? '')
}

/**
 * Given a student's exam_target (free text), return the relevant subjects.
 * Falls back to showing all subjects if no exam match is found.
 */
export function getSubjectsForCollege(
  examTarget: string | null | undefined,
  allSubjects: string[]
): string[] {
  // Canonical `public.questions` is currently empty: never let an empty DB
  // read collapse the exam's real bundled subjects to [].
  const available = allSubjects.length > 0 ? allSubjects : null
  if (!examTarget) {
    return available ?? [...new Set([...CCH_SUBJECT_NAMES, ...USAT_SUBJECTS])]
  }

  const target = examTarget.toLowerCase()

  // Find matching exam keywords
  const matchedSubjects = new Set<string>()
  for (const [keyword, subjects] of Object.entries(COLLEGE_SUBJECTS)) {
    if (target.includes(keyword.toLowerCase())) {
      for (const s of subjects) matchedSubjects.add(s)
    }
  }

  // If we matched at least one subject, filter; otherwise show all
  if (matchedSubjects.size === 0) {
    return available ?? [...new Set([...CCH_SUBJECT_NAMES, ...USAT_SUBJECTS])]
  }

  // Preserve canonical exam order; when DB rows exist, restrict to those present.
  const ordered = [...new Set([...CCH_SUBJECT_NAMES, ...USAT_SUBJECTS, ...matchedSubjects])]
    .filter((s) => matchedSubjects.has(s))
  return available ? available.filter((s) => matchedSubjects.has(s)) : ordered
}
