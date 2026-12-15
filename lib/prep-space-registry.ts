/**
 * Canonical product catalogue for exam-specific Prep Spaces.
 *
 * Metadata only: no question arrays, counts, auth state, entitlements, or DB
 * access. Stable IDs are intended to be shared by routing, onboarding,
 * navigation and future student_goals.
 *
 * Legacy routes remain aliases until each consumer is migrated. A route or
 * bundled question bank alone never makes a Prep Space "Available".
 */
export type PrepSpaceReadiness = "beta" | "content_in_progress" | "coming_soon";

export type PrepSpaceCapability =
  | "mcq_practice"
  | "scaled_timed_mock"
  | "flashcards"
  | "concept_notes"
  | "released_past_papers"
  | "verbal_nonverbal_drills";

export interface PrepSpaceDefinition {
  /** Stable ID persisted in student_goals; never derive it from display text. */
  id: string;
  slug: string;
  name: string;
  category: "medical" | "engineering" | "defence" | "scholarship";
  readiness: PrepSpaceReadiness;
  summary: string;
  capabilities: readonly PrepSpaceCapability[];
  /** Existing route kept as a compatibility alias during migration. */
  legacyRoute: string | null;
}

export const PREP_SPACES = [
  {
    id: "pmdc-mdcat",
    slug: "pmdc-mdcat",
    name: "PMDC MDCAT",
    category: "medical",
    readiness: "beta",
    summary:
      "Chapter-wise practice, whole-paper sets and released board papers with their keys. The current custom mock is not an official-format 2026 full paper.",
    capabilities: [
      "mcq_practice",
      "scaled_timed_mock",
      "flashcards",
      "concept_notes",
      "released_past_papers",
    ],
    legacyRoute: "/dashboard",
  },
  {
    id: "nums-mdcat",
    slug: "nums-mdcat",
    name: "NUMS MDCAT",
    category: "medical",
    // NUMS has a live practice surface (the shared medical bank) and its own
    // released papers in the library. It said "Not open for practice" next to a
    // working link, which is the contradiction a visitor notices first.
    readiness: "beta",
    summary:
      "Practises on the shared medical bank, and its released papers are in the paper library. A separately weighted NUMS bank is not split out yet.",
    capabilities: ["mcq_practice", "released_past_papers"],
    legacyRoute: "/topicals",
  },
  {
    id: "hec-bfap-scholarship-pre-medical",
    slug: "hec-bfap-scholarship",
    name: "HEC Balochistan & Ex-FATA Scholarship — Pre-Medical",
    // Pre-Medical stream of HEC's Balochistan & ex-FATA undergraduate scholarship
    // test: students meet it alongside MDCAT and NUMS. Stable ID and slug stay
    // unchanged so goals/entitlements keep resolving; only the catalogue group moves.
    category: "medical",
    readiness: "beta",
    summary:
      "HEC's Pre-Medical scholarship test for Balochistan & ex-FATA (Batch-IV: 100 MCQs / 100 min, 50% pass; Verbal 26 · Quant 32 · Physics 11 · Chemistry 11 · Biology 20). Own bank, notes and decks — not standard HEC USAT-M.",
    capabilities: ["mcq_practice", "scaled_timed_mock", "flashcards", "concept_notes"],
    legacyRoute: "/usat/practice",
  },
  {
    id: "hec-usat",
    slug: "hec-usat",
    name: "HEC USAT",
    category: "scholarship",
    // /usat/practice serves the 100-MCQ BFAP Pre-Medical scholarship bank, NOT
    // mainstream USAT (75 MCQs / 100 min + two essays / 40 min across six streams).
    // Pointing both cards at that drill made one bank look like two live tests.
    // Match EXAM-READINESS-MATRIX.md ("Coming soon") and offer the honest guide.
    readiness: "coming_soon",
    summary:
      "Mainstream HEC admission test across six streams: USAT-M is 75 MCQs (100 min) plus two essays (40 min). No dedicated standard-USAT bank is released yet; the guide compares its published structure with the separate Pre-Medical scholarship paper under Medical.",
    capabilities: [],
    legacyRoute: "/notes/usat-m",
  },
  {
    id: "nust-net-engineering",
    slug: "nust-net-engineering",
    name: "NUST NET — Engineering",
    category: "engineering",
    readiness: "beta",
    summary:
      "Maths 50%, physics 30%, English 20% on the verified NET-Engineering weighting — the paper has no chemistry section. Not a full-length 200-question simulation.",
    capabilities: ["mcq_practice", "scaled_timed_mock"],
    legacyRoute: "/nust/practice",
  },
  {
    id: "giki-undergraduate-test",
    slug: "giki-undergraduate-test",
    name: "GIKI Undergraduate Admission Test",
    category: "engineering",
    readiness: "beta",
    summary:
      "GIKI's own admission test covers intermediate physics, maths and English and carries 85% of admission merit. Practice sits on the shared engineering bank; GIKI publishes no MCQ count or duration, so this is not a timed GIKI simulation.",
    capabilities: ["mcq_practice"],
    legacyRoute: "/giki/practice",
  },
  {
    id: "lums-sbasse-lcat",
    slug: "lums-sbasse-lcat",
    name: "LUMS SBASSE — LCAT route",
    category: "engineering",
    // No practice tools are open for LUMS: the route is a guide to SAT/ACT/LCAT
    // and the published LCAT structure, not a drill. Calling this "beta" put a
    // primary "Open Prep Space" button on a card whose own capability list said
    // "No learning tools are open yet."
    readiness: "content_in_progress",
    summary:
      "LUMS sets no subject paper: applicants submit SAT, ACT or LCAT. The LCAT structure is documented, but this site holds no LCAT-format bank, so there is guidance rather than a drill.",
    capabilities: [],
    legacyRoute: "/lums/practice",
  },
  {
    id: "pma-long-course",
    slug: "pma-long-course",
    name: "PMA Long Course",
    category: "defence",
    readiness: "beta",
    summary:
      "Initial-test practice across verbal, non-verbal and academic questions, timed at 20 seconds a question. Full PMA selection is not simulated.",
    capabilities: ["mcq_practice", "scaled_timed_mock", "verbal_nonverbal_drills"],
    legacyRoute: "/pma/practice",
  },
  {
    id: "issb-selection",
    slug: "issb-selection",
    name: "ISSB Selection Preparation",
    category: "defence",
    readiness: "beta",
    summary:
      "Verbal and non-verbal reasoning drills inside the defence practice surface. The multi-day ISSB selection process itself is not simulated.",
    capabilities: ["verbal_nonverbal_drills"],
    legacyRoute: "/pma/practice",
  },
] as const satisfies readonly PrepSpaceDefinition[];

export type PrepSpaceId = (typeof PREP_SPACES)[number]["id"];

/** What a catalogue card may offer: a real practice entry, a guide, or nothing. */
export type PrepSpaceEntry = "practice" | "guide" | "none";

/**
 * A card may only offer practice when the space actually has a released tool.
 * A route alone is not a prep space — the LUMS route is a guide page, and a
 * button that says "Open Prep Space" on a card with zero capabilities is the
 * exact contradiction this rule removes.
 */
export function prepSpaceEntry(space: {
  readiness: PrepSpaceReadiness;
  capabilities: readonly PrepSpaceCapability[];
  legacyRoute: string | null;
}): PrepSpaceEntry {
  if (!space.legacyRoute) return "none";
  if (space.readiness === "beta" && space.capabilities.length > 0) return "practice";
  return "guide";
}

const PREP_SPACE_BY_SLUG = new Map<string, (typeof PREP_SPACES)[number]>(
  PREP_SPACES.map((space) => [space.slug, space]),
);

export function getPrepSpaceBySlug(
  slug: string,
): (typeof PREP_SPACES)[number] | undefined {
  return PREP_SPACE_BY_SLUG.get(slug);
}

export function getPrepSpacesByCategory(
  category: PrepSpaceDefinition["category"],
): readonly (typeof PREP_SPACES)[number][] {
  return PREP_SPACES.filter((space) => space.category === category);
}
