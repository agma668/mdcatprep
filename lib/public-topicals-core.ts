// Pure provenance + default-deny public-rights policy for imported topical rows.
// No bank imports here so plain-Node tests can verify the policy on fixtures;
// lib/topicals.ts re-exports these helpers and partitions ALL_ROWS through them.

export type TopicalOrigin =
  | "founder"
  | "mcq-universe"
  | "curated-collection"
  | "pyq-extraction"
  | "keyed-collection"
  | "question-bank-keyed"
  | "practice-unkeyed"
  | "hec-usat"
  | "hec-compilation"
  | "other";

export const TOPICAL_ORIGIN_LABELS: Record<TopicalOrigin, string> = {
  founder: "Founder compilation (rights review pending)",
  "mcq-universe": "MCQ Universe (third-party extraction)",
  "curated-collection": "Curated MCQ collection (third-party extraction)",
  "pyq-extraction": "PYQ-labelled extraction (unverified provenance)",
  "keyed-collection": "Keyed third-party collection (de-branded ≠ cleared)",
  "question-bank-keyed": "Question-bank past-paper-provenance rows (unverified)",
  "practice-unkeyed": "Unkeyed third-party practice extraction",
  "hec-usat": "Official USAT sample paper (HEC)",
  "hec-compilation": "HEC past-paper compilation (worked answer)",
  other: "Unclassified source label",
};

export type TopicalRightsRow = {
  id?: string;
  subject: string;
  chapter: string;
  source: string;
  option_a: string | null;
  option_b: string | null;
  option_c: string | null;
  option_d: string | null;
  question_text: string;
  correct_answer?: string | null;
};

export type PublicTopicalsManifest = {
  schemaVersion: 1;
  reviewedOn: string;
  /** Default-deny: anything not affirmatively cleared is held out of public routes & counts. */
  policy: "default_deny";
  approvedOrigins: readonly TopicalOrigin[];
  approvedIds: readonly string[];
  /** Exact base source labels (before any " · chapter placed…" suffix) cleared for public serving. */
  approvedSourceLabels: readonly string[];
  requireCompleteOptions: boolean;
  requireNoEncodingDamage: boolean;
  notes: string;
};

export type TopicalHoldDecision =
  | { decision: "approved_public"; origin: TopicalOrigin }
  | { decision: "excluded_unclassified"; origin: TopicalOrigin; reason: string }
  | { decision: "held_unclear_rights"; origin: TopicalOrigin; reason: string }
  | { decision: "held_quality"; origin: TopicalOrigin; reason: string };

export function isUnclassifiedBucket(title: string): boolean {
  return (
    /^(?:mixed|full)\s*bank$/i.test(title) ||
    /final\s*jets/i.test(title) ||
    /most\s+powerful/i.test(title)
  );
}

export function baseSourceLabel(source: string): string {
  return source.replace(/\s*·\s*chapter placed from the question text\s*$/i, "").trim();
}

/** Exact provenance bucket from a row's immutable `source` label. */
export function topicalOrigin(source: string): TopicalOrigin {
  const base = baseSourceLabel(source);
  if (/^Founder bank\b/i.test(base)) return "founder";
  if (/^MCQ Universe\b/i.test(base)) return "mcq-universe";
  if (/^MCQ collection \(curated extraction\)$/i.test(base)) return "curated-collection";
  if (/^Past-paper PYQs\b/i.test(base)) return "pyq-extraction";
  if (/^Keyed collection$/i.test(base)) return "keyed-collection";
  if (/^Question bank — past-paper provenance$/i.test(base)) return "question-bank-keyed";
  if (/^(?:Practice \(no printed key\)|Question bank — practice \(no printed key\))$/i.test(base)) {
    return "practice-unkeyed";
  }
  if (/^Official USAT sample paper \(HEC\)$/i.test(base)) return "hec-usat";
  if (/^HEC past-paper compilation \(worked answer\)$/i.test(base)) return "hec-compilation";
  return "other";
}

export function isTextPlaced(row: Pick<TopicalRightsRow, "source">): boolean {
  return row.source.includes("chapter placed from the question text");
}

/** An option that is empty or holds only OCR punctuation (`.`, `-`, `—_`) rather than content. */
export function hasIncompleteOptions(row: Pick<TopicalRightsRow, "option_a" | "option_b" | "option_c" | "option_d">): boolean {
  return [row.option_a, row.option_b, row.option_c, row.option_d].some(
    (opt) => !opt || !/[\p{L}\p{N}]/u.test(opt),
  );
}

/** Replacement characters (U+FFFD) or raw control bytes left by PDF/OCR extraction. */
export function hasEncodingDamage(row: Pick<TopicalRightsRow, "question_text" | "option_a" | "option_b" | "option_c" | "option_d">): boolean {
  const text = [row.question_text, row.option_a, row.option_b, row.option_c, row.option_d].join("\n");
  if (text.includes("\uFFFD")) return true;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if ((code < 32 && ch !== "\n" && ch !== "\r" && ch !== "\t") || code === 127) return true;
  }
  return false;
}

/**
 * Single gate used at build/prerender, server/API and sitemap boundaries.
 * Order matters: unclassified buckets first, then rights clearance, then quality
 * gates on otherwise-cleared rows. De-branding a third-party row never clears it.
 */
export function classifyTopicalRowForPublic(
  row: TopicalRightsRow,
  manifest: PublicTopicalsManifest,
): TopicalHoldDecision {
  const origin = topicalOrigin(row.source);
  if (isUnclassifiedBucket(row.chapter)) {
    return { decision: "excluded_unclassified", origin, reason: "Unclassified mixed/filename bucket." };
  }
  const cleared =
    (row.id !== undefined && manifest.approvedIds.includes(row.id)) ||
    manifest.approvedSourceLabels.includes(baseSourceLabel(row.source)) ||
    manifest.approvedOrigins.includes(origin);
  if (!cleared) {
    return {
      decision: "held_unclear_rights",
      origin,
      reason: `Origin "${origin}" is not in the approved public manifest; republication rights unverified.`,
    };
  }
  if (manifest.requireCompleteOptions && hasIncompleteOptions(row)) {
    return { decision: "held_quality", origin, reason: "Cleared source, but one or more options are empty/punctuation-only." };
  }
  if (manifest.requireNoEncodingDamage && hasEncodingDamage(row)) {
    return { decision: "held_quality", origin, reason: "Cleared source, but text carries OCR replacement/control characters." };
  }
  return { decision: "approved_public", origin };
}

export type TopicalPartition<T extends TopicalRightsRow> = {
  publicRows: T[];
  heldRights: T[];
  heldQuality: T[];
  excludedUnclassified: T[];
  heldByOrigin: Partial<Record<TopicalOrigin, number>>;
  heldKeyedRights: number;
};

export function partitionTopicalRows<T extends TopicalRightsRow>(
  rows: readonly T[],
  manifest: PublicTopicalsManifest,
): TopicalPartition<T> {
  const out: TopicalPartition<T> = {
    publicRows: [],
    heldRights: [],
    heldQuality: [],
    excludedUnclassified: [],
    heldByOrigin: {},
    heldKeyedRights: 0,
  };
  for (const row of rows) {
    const c = classifyTopicalRowForPublic(row, manifest);
    if (c.decision === "approved_public") out.publicRows.push(row);
    else if (c.decision === "excluded_unclassified") out.excludedUnclassified.push(row);
    else if (c.decision === "held_quality") out.heldQuality.push(row);
    else {
      out.heldRights.push(row);
      out.heldByOrigin[c.origin] = (out.heldByOrigin[c.origin] ?? 0) + 1;
      if (row.correct_answer) out.heldKeyedRights += 1;
    }
  }
  return out;
}

export type TopicalRollup = {
  count: number;
  keyedCount: number;
  explanationCount: number;
  placedCount: number;
  incompleteOptionCount: number;
  encodingIssueCount: number;
  origins: Partial<Record<TopicalOrigin, number>>;
};

export function summarizeTopicalRowsPure(
  rows: readonly (TopicalRightsRow & { explanation?: string | null })[],
): TopicalRollup {
  const origins: Partial<Record<TopicalOrigin, number>> = {};
  let keyedCount = 0;
  let explanationCount = 0;
  let placedCount = 0;
  let incompleteOptionCount = 0;
  let encodingIssueCount = 0;
  for (const row of rows) {
    if (row.correct_answer != null && row.correct_answer !== "") keyedCount += 1;
    if (row.explanation && row.explanation.trim()) explanationCount += 1;
    if (isTextPlaced(row)) placedCount += 1;
    if (hasIncompleteOptions(row)) incompleteOptionCount += 1;
    if (hasEncodingDamage(row)) encodingIssueCount += 1;
    const origin = topicalOrigin(row.source);
    origins[origin] = (origins[origin] ?? 0) + 1;
  }
  return { count: rows.length, keyedCount, explanationCount, placedCount, incompleteOptionCount, encodingIssueCount, origins };
}
