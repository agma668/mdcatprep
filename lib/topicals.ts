// TOPICALS SEAM — one place that groups lib/topicals-bank.ts, lib/founder-bank.ts and
// lib/pipeline-bank.ts into subjects, PMDC-2025 units, broader/legacy groupings and paper sets.
// Counts, key coverage, explanation coverage, quality flags and provenance are computed from the
// rows at module scope; nothing is hardcoded, reworded or invented, and no stored bank label changes.

import { TOPICALS_BANK, type TopicalsQuestion } from "./topicals-bank.ts";
import { FOUNDER_BANK } from "./founder-bank.ts";
import { PIPELINE_BANK } from "./pipeline-bank.ts";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  classifyTopicalRowForPublic,
  hasEncodingDamage,
  hasIncompleteOptions,
  isTextPlaced,
  isUnclassifiedBucket,
  partitionTopicalRows,
  summarizeTopicalRowsPure,
  topicalOrigin,
  type PublicTopicalsManifest,
} from "./public-topicals-core.ts";
import {
  lookupPmdcLabel,
  notesHrefForUnit,
  pmdcUnit,
  pmdcUnitsForSubject,
  unitBadge,
  type LabelDisposition,
  type MappingConfidence,
  type PmdcUnit,
} from "./pmdc-curriculum.ts";

// One bank for the pages: the curated extraction, the founder's own papers and the import-ready rows
// of the question bank. Each row keeps its own source label, so it is never presented as something
// it is not.
const ALL_ROWS: TopicalsQuestion[] = [...TOPICALS_BANK, ...FOUNDER_BANK, ...PIPELINE_BANK];

/** Total bundled medical rows before the unclassified-bucket filter (16,647 at last audit). */
export const TOPICALS_BUNDLED_COUNT: number = ALL_ROWS.length;

export { classifyTopicalRowForPublic, hasEncodingDamage, hasIncompleteOptions, isTextPlaced, isUnclassifiedBucket, topicalOrigin };
export type { PublicTopicalsManifest, TopicalHoldDecision } from "./public-topicals-core.ts";

/**
 * Public-rights gate (2026-12-11 founder decision `hold_unclear_rights`).
 * Default-deny: ONLY rows affirmatively cleared in data/question-bank/public-topicals-manifest.json
 * enter `BANK`, from which every public count, chapter route, sitemap drill URL, notes link and
 * exam-chapter public-drill summary is derived. Unclear-rights third-party / founder / pipeline rows
 * stay quarantined in the audit partition below — never served, never counted as public.
 */
export const PUBLIC_TOPICALS_MANIFEST = JSON.parse(
  readFileSync(path.join(process.cwd(), "data/question-bank/public-topicals-manifest.json"), "utf8"),
) as PublicTopicalsManifest;
const PARTITION = partitionTopicalRows(ALL_ROWS, PUBLIC_TOPICALS_MANIFEST);

/** Read-only audit view of the full imported partition (for tests and readiness/hub disclosure). */
export function partitionImportedTopicals() {
  return PARTITION;
}

/** Rows withheld because their chapter is an unclassified mixed/filename bucket. */
export const TOPICALS_EXCLUDED_COUNT: number = PARTITION.excludedUnclassified.length;
/** Classified rows quarantined because republication rights are not affirmatively documented. */
export const TOPICALS_RIGHTS_HELD_COUNT: number = PARTITION.heldRights.length;
export const TOPICALS_RIGHTS_HELD_KEYED_COUNT: number = PARTITION.heldKeyedRights;
export const TOPICALS_RIGHTS_HELD_BY_ORIGIN = PARTITION.heldByOrigin;
/** Otherwise-cleared rows withheld by the incomplete-option / encoding-damage quality gate. */
export const TOPICALS_QUALITY_HELD_COUNT: number = PARTITION.heldQuality.length;

const BANK: TopicalsQuestion[] = PARTITION.publicRows;

export type { TopicalsQuestion };

export function topicSlug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export { TOPICAL_ORIGIN_LABELS } from "./public-topicals-core.ts";
export type { TopicalOrigin } from "./public-topicals-core.ts";

export type { TopicalRollup } from "./public-topicals-core.ts";
import type { TopicalRollup } from "./public-topicals-core.ts";

export function summarizeTopicalRows(rows: readonly TopicalsQuestion[]): TopicalRollup {
  return summarizeTopicalRowsPure(rows);
}

export type ChapterCurriculumStatus = "pmdc-2025" | "review" | "legacy" | "set";

export type TopicChapter = TopicalRollup & {
  /** URL-safe slug, e.g. "acellular-life". Unchanged for existing pages and redirects. */
  slug: string;
  /** Canonical display title, e.g. "Work and Energy". */
  title: string;
  /** Primary PMDC-2025 unit id (`B-03`) when one is mapped or proposed; null for sets/legacy/hold. */
  unitId: string | null;
  /** Short badge such as "PMDC B-03 · Unit 3" (single mapped/proposed science units only). */
  unitBadge: string | null;
  /** Official PMDC-2025 unit title where known. */
  unitTitle: string | null;
  unitNumber: number | null;
  curriculumStatus: ChapterCurriculumStatus;
  mappingDisposition: LabelDisposition | null;
  mappingConfidence: MappingConfidence | null;
  mappingNote: string | null;
  candidateUnitIds: string[];
  /** Deep-link into the matching exam-depth notes unit (science units with single-unit chapters). */
  notesHref: string | null;
};

export type UnitCoverageStatus = "exact" | "broad" | "notes_only" | "scope_only";

/**
 * One entry per official PMDC-2025 unit in official unit order.
 * `exact` = dedicated public unit drill; `broad` = no dedicated drill, but a `review` public
 * chapter names this as its primary unit (only part of that chapter belongs here);
 * `notes_only` = science unit with deep notes and neither public chapter type;
 * `scope_only` = English / Logical Reasoning unit whose verbatim PDF heading is pending.
 */
export type TopicUnitCoverage = {
  unit: PmdcUnit;
  status: UnitCoverageStatus;
  exactChapter: TopicChapter | null;
  broadChapter: TopicChapter | null;
  notesHref: string | null;
};

export type TopicSubject = TopicalRollup & {
  /** URL-safe slug, e.g. "biology". */
  slug: string;
  name: string;
  icon: string;
  /** Non-set chapters: PMDC-2025 units first (official unit order), then broader/review and legacy. */
  chapters: TopicChapter[];
  /** Chapters mapped to one PMDC-2025 unit (`disposition: "map"`), in official unit order. */
  pmdcChapters: TopicChapter[];
  /** Broad multi-unit (`review`) or pre-2025 FSc (`legacy`) groupings, kept apart from official units. */
  groupedChapters: TopicChapter[];
  /** Every official unit for this subject in official unit order (16 / 20 / 16 / 3; 0 for Math/Reasoning). */
  unitCoverage: TopicUnitCoverage[];
  /** Science units with NO dedicated drill whose primary unit appears in a broader `review` chapter. */
  broadOnlyUnits: { unit: PmdcUnit; chapter: TopicChapter; notesHref: string | null }[];
  /** Science units with notes and NEITHER a dedicated unit drill nor a broader primary-unit chapter. */
  notesOnlyUnits: { unit: PmdcUnit; notesHref: string | null }[];
  /** Whole-paper sets ("Past Paper 2023", worksheets) — provenance groupings, not chapters. */
  sets: TopicChapter[];
};

/**
 * True for a bank entry that is a whole-paper set rather than a syllabus
 * chapter. The year in the name comes from the source extraction, not from a
 * verified sitting, so callers must not present these as official papers.
 */
export function isSetChapter(title: string): boolean {
  return (
    /^past\s*paper\b/i.test(title) ||
    /^(?:mixed|full)\s*bank$/i.test(title) ||
    /^mock\b/i.test(title) ||
    /^worksheet\b/i.test(title)
  );
}

/**
 * Two banks sometimes name the same chapter differently. Left alone, each spelling became its own
 * page, and two spellings that slug the same ("Work And Energy" / "Work and Energy") collided on one
 * URL. Chapters are grouped by slug, true synonyms fold here, and display casing comes from the
 * canonical PMDC label registry so "Work And Energy" never becomes the page H1.
 */
const CHAPTER_ALIAS: Record<string, string> = {
  "Biology|Genetics": "Inheritance",
  "Biology|Cell Structure": "Cell Biology",
  "Physics|Kinematics": "Force And Motion",
  "Physics|Oscillations and Waves": "Waves",
};

/** The chapter name a question is served under, after synonyms are folded together. */
export function resolveChapter(subject: string, chapter: string): string {
  const alias = CHAPTER_ALIAS[`${subject}|${chapter}`];
  if (alias) return alias;
  // "Balochistan · MDCAT · 2022" is a paper label that landed in the chapter
  // column. It belongs with the year's paper set, not in a chapter list.
  const paperLabel = chapter.match(/^Balochistan · MDCAT · (\d{4})$/);
  if (paperLabel) return `Past Paper ${paperLabel[1]}`;
  return chapter;
}

function canonicalChapterTitle(subject: string, slug: string, fallback: string): string {
  const mapped = lookupPmdcLabel(subject, fallback)?.runtime_title;
  const title = mapped ?? fallback;
  // Title-case "And" from MCQUniverse headings (slugs are unchanged).
  if (/^s and p /i.test(title)) return title;
  return title.replace(/ And /g, " and ");
}

function chapterCurriculumStatus(
  isSet: boolean,
  disposition: LabelDisposition | undefined
): ChapterCurriculumStatus {
  if (isSet) return "set";
  if (disposition === "map") return "pmdc-2025";
  if (disposition === "legacy") return "legacy";
  return "review";
}

const STATUS_RANK: Record<ChapterCurriculumStatus, number> = {
  "pmdc-2025": 0,
  review: 1,
  legacy: 2,
  set: 3,
};

function compareChapters(a: TopicChapter, b: TopicChapter): number {
  const rankDiff = STATUS_RANK[a.curriculumStatus] - STATUS_RANK[b.curriculumStatus];
  if (rankDiff !== 0) return rankDiff;
  if (a.curriculumStatus === "pmdc-2025" && a.unitNumber !== null && b.unitNumber !== null) {
    return a.unitNumber - b.unitNumber || a.title.localeCompare(b.title);
  }
  return b.count - a.count || a.title.localeCompare(b.title);
}

function buildChapter(
  subjectName: string,
  slug: string,
  firstTitle: string,
  rows: TopicalsQuestion[]
): TopicChapter {
  const title = canonicalChapterTitle(subjectName, slug, firstTitle);
  const isSet = isSetChapter(title);
  const mapping = isSet ? null : (lookupPmdcLabel(subjectName, title) ?? lookupPmdcLabel(subjectName, firstTitle));
  const unit = mapping?.disposition === "legacy" || mapping?.disposition === "hold"
    ? null
    : pmdcUnit(mapping?.unit_id);
  const curriculumStatus = chapterCurriculumStatus(isSet, mapping?.disposition);
  return {
    slug,
    title,
    ...summarizeTopicalRows(rows),
    unitId: unit?.id ?? null,
    unitBadge: curriculumStatus === "legacy" ? null : unitBadge(unit?.id),
    unitTitle: unit?.title ?? null,
    unitNumber: unit?.unit ?? null,
    curriculumStatus,
    mappingDisposition: mapping?.disposition ?? null,
    mappingConfidence: mapping?.confidence ?? null,
    mappingNote: mapping?.evidence ?? null,
    candidateUnitIds: mapping?.candidate_unit_ids ?? [],
    // Exact unit chapters link to their unit; review chapters link to their primary unit's notes
    // and the UI states that the chapter spans unit boundaries.
    notesHref: curriculumStatus === "legacy" ? null : notesHrefForUnit(unit?.id),
  };
}

function buildSubjects(): TopicSubject[] {
  // Every subject the bank actually carries is listed here; ingest allow-lists must match it.
  const order = [
    { name: "Biology", icon: "🧬" },
    { name: "Chemistry", icon: "⚗️" },
    { name: "Physics", icon: "⚛️" },
    { name: "English", icon: "📖" },
    { name: "Mathematics", icon: "📐" },
    { name: "Reasoning", icon: "🧩" },
  ];
  const subjects: TopicSubject[] = [];
  for (const s of order) {
    const rows = BANK.filter((q) => q.subject === s.name);
    const bySlug = new Map<string, { firstTitle: string; rows: TopicalsQuestion[] }>();
    for (const q of rows) {
      const resolved = resolveChapter(q.subject, q.chapter);
      const slug = topicSlug(resolved);
      const entry = bySlug.get(slug);
      if (entry) entry.rows.push(q);
      else bySlug.set(slug, { firstTitle: resolved, rows: [q] });
    }
    const all = [...bySlug.entries()]
      .map(([slug, { firstTitle, rows: chapterRows }]) =>
        buildChapter(s.name, slug, firstTitle, chapterRows)
      )
      .sort(compareChapters);
    const chapters = all.filter((c) => c.curriculumStatus !== "set");
    const sets = all
      .filter((c) => c.curriculumStatus === "set")
      .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));
    const pmdcChapters = chapters.filter((c) => c.curriculumStatus === "pmdc-2025");
    const groupedChapters = chapters.filter((c) => c.curriculumStatus !== "pmdc-2025");
    const broadReviewChapters = groupedChapters.filter((c) => c.curriculumStatus === "review");
    const unitCoverage: TopicUnitCoverage[] = pmdcUnitsForSubject(s.name).map((unit) => {
      const exactChapter = pmdcChapters.find((c) => c.unitId === unit.id) ?? null;
      const broadChapter = exactChapter
        ? null
        : (broadReviewChapters.find((c) => c.unitId === unit.id) ?? null);
      const notesHref = notesHrefForUnit(unit.id);
      const status: UnitCoverageStatus =
        unit.title_status === "scope_only_pending_pdf_transcription"
          ? "scope_only"
          : exactChapter
            ? "exact"
            : broadChapter
              ? "broad"
              : "notes_only";
      return { unit, status, exactChapter, broadChapter, notesHref };
    });
    const broadOnlyUnits = unitCoverage
      .filter((u): u is TopicUnitCoverage & { broadChapter: TopicChapter } => u.status === "broad" && u.broadChapter !== null)
      .map(({ unit, broadChapter, notesHref }) => ({ unit, chapter: broadChapter, notesHref }));
    const notesOnlyUnits = unitCoverage
      .filter((u) => u.status === "notes_only" && u.unit.notes_unit !== null)
      .map(({ unit, notesHref }) => ({ unit, notesHref }));
    subjects.push({
      slug: topicSlug(s.name),
      name: s.name,
      icon: s.icon,
      ...summarizeTopicalRows(rows),
      chapters,
      pmdcChapters,
      groupedChapters,
      unitCoverage,
      broadOnlyUnits,
      notesOnlyUnits,
      sets,
    });
  }
  return subjects;
}

export const TOPICALS_SUBJECTS: TopicSubject[] = buildSubjects();

/** Subjects with at least one public row (English, Mathematics and Reasoning currently have 0). */
export const TOPICALS_VISIBLE_SUBJECTS: TopicSubject[] = TOPICALS_SUBJECTS.filter((s) => s.count > 0);

export const TOPICALS_ROLLUP: TopicalRollup = summarizeTopicalRows(BANK);
export const TOPICALS_TOTAL: number = TOPICALS_ROLLUP.count;
export const TOPICALS_KEYED_COUNT: number = TOPICALS_ROLLUP.keyedCount;
export const TOPICALS_EXPLANATION_COUNT: number = TOPICALS_ROLLUP.explanationCount;
export const TOPICALS_PLACED_COUNT: number = TOPICALS_ROLLUP.placedCount;

/** Non-set public chapter pages only — paper sets are not chapters. */
export const TOPICALS_CHAPTER_COUNT: number = TOPICALS_SUBJECTS.reduce(
  (n, s) => n + s.chapters.length,
  0
);

/** Whole-paper sets ("Past Paper <year>", worksheets) across all subjects. */
export const TOPICALS_SET_COUNT: number = TOPICALS_SUBJECTS.reduce(
  (n, s) => n + s.sets.length,
  0
);

export function topicalSubject(slug: string): TopicSubject | null {
  return TOPICALS_SUBJECTS.find((s) => s.slug === slug) ?? null;
}

/** Chapter or set by subject+chapter slug; null for an unknown pair (caller 404s). */
export function topicalChapter(
  subjectSlug: string,
  chapterSlug: string
): { subject: TopicSubject; chapter: TopicChapter; questions: TopicalsQuestion[] } | null {
  const subject = topicalSubject(subjectSlug);
  if (!subject) return null;
  // Sets keep their existing URLs: /topicals/biology/past-paper-2023 resolves
  // whether it is listed as a chapter or as a set.
  const chapter =
    subject.chapters.find((c) => c.slug === chapterSlug) ??
    subject.sets.find((c) => c.slug === chapterSlug);
  if (!chapter) return null;
  const questions = BANK.filter(
    (q) =>
      q.subject === subject.name &&
      topicSlug(resolveChapter(q.subject, q.chapter)) === chapter.slug
  );
  return { subject, chapter, questions };
}

/**
 * Public drill for a PMDC-2025 unit id (`B-03`) when one exists, preferring an exact unit chapter
 * over a broader `review` chapter whose primary unit matches. Used by /notes/[subject] unit cards.
 */
export function topicalChapterForUnit(
  subjectSlug: string,
  unitId: string
): { subject: TopicSubject; chapter: TopicChapter; exact: boolean } | null {
  const subject = topicalSubject(subjectSlug);
  if (!subject) return null;
  const exact = subject.pmdcChapters.find((c) => c.unitId === unitId);
  if (exact) return { subject, chapter: exact, exact: true };
  const broad = subject.groupedChapters.find(
    (c) => c.curriculumStatus === "review" && c.unitId === unitId
  );
  return broad ? { subject, chapter: broad, exact: false } : null;
}
