/**
 * CANONICAL PMDC-2025 CURRICULUM SEAM (also retained for MDCAT-2026).
 *
 * One versioned registry over the 61 official units (Biology 16, Chemistry 20,
 * Physics 16, English 3, Logical Reasoning 6) and every chapter/heading label
 * carried by the tracked MDCAT banks, the knowledge-base JSON/Markdown files,
 * and lib/mdcat-topics.ts.
 *
 * Boundaries (see QUESTION-BANK-REFINEMENT.md and data/question-bank/syllabus-versions.json):
 *  - This file never rewrites a question, option, answer key or stored bank label.
 *  - `map` means the whole heading belongs to one PMDC-2025 unit; `review` means a
 *    primary unit is proposed but the heading spans boundaries; `legacy` means a
 *    pre-2025 / FSc heading with no standalone PMDC-2025 unit; `hold` means the
 *    heading mixes concepts and needs item-level placement before publication.
 *  - PM&DC publishes subject weights, not per-unit weights — none are asserted here.
 *  - English and Logical Reasoning unit counts are verified (3 and 6), but their
 *    verbatim PDF headings are not in tracked files, so scope labels are flagged
 *    `scope_only_pending_pdf_transcription` rather than presented as official titles.
 *  - PMDC-2027 is unpublished; do not mutate PMDC-2025 rows for a future edition.
 */

import registry from "../data/question-bank/pmdc-2025-units.json" with { type: "json" };
import { PUBLIC_NOTES_SUBJECTS } from "./public-notes.ts";

export type CurriculumSubjectName =
  | "Biology"
  | "Chemistry"
  | "Physics"
  | "English"
  | "Logical Reasoning";

export type UnitTitleStatus =
  | "transcribed"
  | "inferred_from_outcomes"
  | "scope_only_pending_pdf_transcription";

export type PmdcUnit = {
  id: string;
  subject: CurriculumSubjectName;
  unit: number;
  title: string;
  official_heading: string | null;
  title_status: UnitTitleStatus;
  notes_unit: number | null;
  note: string;
};

export type PmdcSubjectSummary = {
  subject: CurriculumSubjectName;
  slug: string;
  paper_mcqs: number;
  paper_percent: number;
  official_unit_count: number;
  notes_slug: string | null;
  umbrella_label: string | null;
};

export type LabelDisposition = "map" | "review" | "legacy" | "hold";
export type MappingConfidence = "high" | "medium" | "low";

export type PmdcLabelMapping = {
  subject: string;
  label: string;
  disposition: LabelDisposition;
  unit_id: string | null;
  candidate_unit_ids: string[];
  confidence: MappingConfidence;
  /** Canonical public /topicals chapter title when this label is served as a chapter. */
  runtime_title: string | null;
  evidence: string;
};

const SUBJECT_NAMES = new Set<CurriculumSubjectName>([
  "Biology",
  "Chemistry",
  "Physics",
  "English",
  "Logical Reasoning",
]);
const TITLE_STATUSES = new Set<UnitTitleStatus>([
  "transcribed",
  "inferred_from_outcomes",
  "scope_only_pending_pdf_transcription",
]);
const DISPOSITIONS = new Set<LabelDisposition>(["map", "review", "legacy", "hold"]);
const CONFIDENCES = new Set<MappingConfidence>(["high", "medium", "low"]);

function requireMember<T>(set: Set<T>, value: string, field: string): T {
  if (!set.has(value as T)) {
    throw new Error(`Invalid PMDC registry ${field}: ${value}`);
  }
  return value as T;
}

/** Validate JSON-widened strings once at load instead of casting blindly. */
const VALIDATED_SUBJECTS: PmdcSubjectSummary[] = registry.subjects.map((s) => ({
  ...s,
  subject: requireMember(SUBJECT_NAMES, s.subject, "subject"),
}));
const VALIDATED_UNITS: PmdcUnit[] = registry.units.map((u) => ({
  ...u,
  subject: requireMember(SUBJECT_NAMES, u.subject, "subject"),
  title_status: requireMember(TITLE_STATUSES, u.title_status, "title_status"),
}));
const VALIDATED_LABELS: PmdcLabelMapping[] = registry.labels.map((l) => ({
  ...l,
  disposition: requireMember(DISPOSITIONS, l.disposition, "disposition"),
  confidence: requireMember(CONFIDENCES, l.confidence, "confidence"),
}));

export const PMDC_CURRICULUM_VERSION = registry.curriculum_version;
export const PMDC_PAPER = registry.paper;
export const PMDC_SUBJECTS: readonly PmdcSubjectSummary[] = VALIDATED_SUBJECTS;
export const PMDC_UNITS: readonly PmdcUnit[] = VALIDATED_UNITS;
export const PMDC_LABEL_MAPPINGS: readonly PmdcLabelMapping[] = VALIDATED_LABELS;

const UNIT_BY_ID = new Map(PMDC_UNITS.map((u) => [u.id, u]));
const SUBJECT_BY_NAME = new Map(PMDC_SUBJECTS.map((s) => [s.subject, s]));
const SUBJECT_BY_URL_KEY = new Map<string, PmdcSubjectSummary>();
for (const summary of PMDC_SUBJECTS) {
  for (const value of [summary.subject, summary.slug]) {
    SUBJECT_BY_URL_KEY.set(value.toLowerCase().replace(/[^a-z0-9]+/g, ""), summary);
  }
}

/** Same heading-slug rules as app/notes/[subject]/page.tsx so anchors match the DOM ids. */
export function notesHeadingId(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

const NOTES_ANCHOR_BY_UNIT_ID = new Map<string, string>();
for (const unit of PMDC_UNITS) {
  if (unit.notes_unit === null) continue;
  const subject = PUBLIC_NOTES_SUBJECTS.find(
    (s) => s.name.toLowerCase() === unit.subject.toLowerCase()
  );
  if (!subject) continue;
  const prefix = `u${unit.notes_unit} — `;
  const section = subject.deep.find((s) => s.title.startsWith(prefix));
  if (section) {
    NOTES_ANCHOR_BY_UNIT_ID.set(
      unit.id,
      `/notes/${subject.slug}#${notesHeadingId(section.title)}`
    );
  }
}

export function pmdcUnit(id: string | null | undefined): PmdcUnit | null {
  return id ? (UNIT_BY_ID.get(id) ?? null) : null;
}

export function pmdcSubject(
  name: string | null | undefined
): PmdcSubjectSummary | null {
  if (!name) return null;
  const exact = SUBJECT_BY_NAME.get(name as CurriculumSubjectName);
  if (exact) return exact;
  const key = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
  return SUBJECT_BY_URL_KEY.get(key) ?? null;
}

export function pmdcUnitsForSubject(subject: string): PmdcUnit[] {
  return PMDC_UNITS.filter((u) => u.subject === subject);
}

/** Deep-notes URL for a science unit (null for English/LR or an unknown id). */
export function notesHrefForUnit(id: string | null | undefined): string | null {
  return id ? (NOTES_ANCHOR_BY_UNIT_ID.get(id) ?? null) : null;
}

/**
 * Lookup key for a chapter/unit heading ONLY — never for question or option text.
 * Folds case, `&`/`And`, `Plant Functions` kept distinct, and an optional `-mcqs`
 * suffix from knowledge-base slugs (`cell-structure-and-function-mcqs`).
 */
export function normalizeChapterLabel(label: string): string {
  return label
    .trim()
    .replace(/-mcqs$/i, "")
    .replace(/&/g, " and ")
    .toLowerCase()
    .replace(/^s\s+and\s+p\s+block\b/, "s and p block")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const LABEL_BY_KEY = new Map<string, PmdcLabelMapping>();
for (const entry of PMDC_LABEL_MAPPINGS) {
  const key = `${entry.subject}|${normalizeChapterLabel(entry.label)}`;
  // First entry wins when two spellings normalize identically (e.g. s- and p-Block
  // vs s and p Block); both carry the same unit and disposition.
  if (!LABEL_BY_KEY.has(key)) LABEL_BY_KEY.set(key, entry);
}

export function lookupPmdcLabel(
  subject: string,
  label: string
): PmdcLabelMapping | null {
  return LABEL_BY_KEY.get(`${subject}|${normalizeChapterLabel(label)}`) ?? null;
}

/** Short badge such as "PMDC B-03 · Unit 3"; null when no single unit is mapped. */
export function unitBadge(id: string | null | undefined): string | null {
  const unit = pmdcUnit(id);
  if (!unit || unit.title_status === "scope_only_pending_pdf_transcription") return null;
  return `PMDC ${unit.id} · Unit ${unit.unit}`;
}
