/**
 * PURE MULTI-EXAM CHAPTER ENGINE (no bank-array or storage imports).
 *
 * Turns classified first-party rows from the MDCAT and BFAP Pre-Medical original
 * banks into three honest chapter catalogs:
 *   • mdcat — official PMDC-2025 units first, then FSc-extra and broader groupings
 *   • nums  — official NUMS-2026 TOS content areas (shared MDCAT+BFAP core only;
 *             PMDC-only units disclosed separately; NUMS recall kept as its own set)
 *   • bfap  — HEC Pre-Medical science chapters (BFAP own + shared FSc originals)
 *             plus its own Verbal & Quantitative sections
 *
 * Every run is own-bank rows first, then non-duplicate shared rows. Unkeyed or
 * incomplete rows never enter scored runs; twins with disagreeing keys are kept
 * and flagged rather than silently dropped.
 */

import {
  EXAM_TRACK_IDS,
  NUMS_CONTENT_AREAS,
  NUMS_EXCLUDED_PMDC_UNITS,
  NATIONAL_MDCAT_LR_THEMES,
  isExamMetaStem,
  type ExamTrackId,
} from "./exam-overlap.ts";
import {
  PMDC_UNITS,
  notesHrefForUnit,
  pmdcUnit,
  type PmdcUnit,
} from "./pmdc-curriculum.ts";
import { fnv1a } from "./bundled-practice-core.ts";
import type { OptionLetter } from "./questions.ts";

const ANSWER_LETTERS: readonly string[] = ["A", "B", "C", "D"];

export { EXAM_TRACK_IDS };
export type { ExamTrackId };

export type OriginalBankId = "mdcat" | "bfap";
export type ChapterKind =
  | "official_unit"
  | "nums_area"
  | "bfap_section"
  | "fsc_extra"
  | "broader_grouping"
  | "legacy_grouping";

export type ClassifiedOriginalRow = {
  key: string;
  bank: OriginalBankId;
  subject: string;
  topic: string;
  stem: string;
  answer: string;
  correctOptionText: string;
  /** Sorted normalised option texts — required before collapsing option-carried stems. */
  optionsSig: string;
  playable: boolean;
  examMeta: boolean;
  /** Primary chapter target: `unit:B-04`, `fsc:fsc-bio-ecology`, `group:Biology:Ecology`, `bfap-group:Quantitative:…` */
  target: string;
  targetKind: ChapterKind;
  /** Taxonomy chapter name when target is a broader/legacy grouping. */
  groupingChapter?: string;
  disposition?: "map" | "review" | "legacy" | "hold";
  primaryUnitId?: string | null;
};

export type PublicDrillSummary = {
  href: string;
  title: string;
  count: number;
  keyedCount: number;
  exact: boolean;
};

export type DeckSummaryInput = {
  id: string;
  subject: string;
  cardCount: number;
  unitIds: readonly string[];
  primaryUnitId: string | null;
  bfapSection?: "Quantitative" | "Verbal" | "Biology" | "Chemistry" | "Physics";
  nums: "yes" | "partial" | "no";
  bfap: "own" | "shared" | "no";
  /** Supplied by the live deckFitForTrack seam; pure fixtures may use fallback rules. */
  eligibleTracks?: readonly ExamTrackId[];
};

export type ChapterEntry = {
  id: string;
  subject: string;
  code: string | null;
  title: string;
  kind: ChapterKind;
  officialNote: string | null;
  overlaps: ExamTrackId[];
  ownCount: number;
  sharedCount: number;
  playableCount: number;
  duplicatesCollapsed: number;
  unplayableCount: number;
  publicDrill: PublicDrillSummary | null;
  extraPublicDrills: PublicDrillSummary[];
  notesHref: string | null;
  deckIds: string[];
  cardCount: number;
  status: "ready" | "shared_only" | "public_drill_only" | "notes_or_cards_only" | "scope_pending";
};

export type SubjectCatalog = {
  name: string;
  weightLabel: string | null;
  playableCount: number;
  publicCount: number;
  cardCount: number;
  chapters: ChapterEntry[];
};

/**
 * Split the rows a navigator should present as its syllabus spine from extra
 * FSc / broader / pre-2025 drills. For National MDCAT the spine is exactly the
 * 61 PMDC-2025 unit rows — never the 18 supplemental groupings. NUMS uses its
 * own TOS areas; BFAP has its own sections plus the disclosed shared FSc core.
 */
export function partitionTrackChapters(
  chapters: readonly ChapterEntry[],
  track: ExamTrackId,
): { primary: ChapterEntry[]; supplemental: ChapterEntry[] } {
  const primary: ChapterEntry[] = [];
  const supplemental: ChapterEntry[] = [];
  for (const chapter of chapters) {
    const isPrimary =
      track === "mdcat"
        ? chapter.kind === "official_unit"
        : track === "nums"
          ? chapter.kind === "nums_area"
          : chapter.kind === "bfap_section" || chapter.kind === "official_unit";
    (isPrimary ? primary : supplemental).push(chapter);
  }
  return { primary, supplemental };
}

export type SpecialSetSummary = {
  id: string;
  title: string;
  note: string;
  href: string | null;
  count: number;
  bySubject: Record<string, number>;
};

export type ExcludedUnitNote = {
  unitId: string;
  title: string;
  reason: string;
};

export type TrackTotals = {
  ownPlayable: number;
  sharedPlayable: number;
  playable: number;
  publicTopical: number;
  publicKeyed: number;
  decks: number;
  cards: number;
  chaptersTotal: number;
  chaptersPlayable: number;
  chaptersWithPublicDrill: number;
  duplicatesCollapsed: number;
};

export type ExamTrackCatalog = {
  id: ExamTrackId;
  label: string;
  shortLabel: string;
  body: string;
  readiness: string;
  readinessTone: "beta" | "progress";
  pattern: string;
  differentiator: string;
  syllabusHref: string;
  guideHref: string;
  flashcardsHref: string;
  subjects: SubjectCatalog[];
  totals: TrackTotals;
  specialSets: SpecialSetSummary[];
  excludedUnits: ExcludedUnitNote[];
};

export type ChapterRunPlan = {
  runId: string;
  track: ExamTrackId;
  chapterId: string;
  subject: string;
  title: string;
  code: string | null;
  ownKeys: string[];
  sharedKeys: string[];
  orderedKeys: string[];
  keyOrigin: Record<string, "own" | "shared">;
  keySourceBank: Record<string, OriginalBankId>;
  fingerprint: string;
  notesHref: string | null;
  publicDrillHref: string | null;
  duplicatesCollapsed: number;
  sameStemVariantsKept: number;
};

export type CatalogBuildInput = {
  rows: readonly ClassifiedOriginalRow[];
  decks: readonly DeckSummaryInput[];
  publicDrillForUnit: (unitId: string) => PublicDrillSummary | null;
  publicDrillForGrouping?: (subject: string, chapterTitle: string) => PublicDrillSummary | null;
  numsRecallBySubject?: Record<string, number>;
  numsRecallTotal?: number;
};

export type CatalogBuildResult = {
  tracks: Record<ExamTrackId, ExamTrackCatalog>;
  runs: Record<string, ChapterRunPlan>;
  accounting: {
    inputRows: number;
    playableRows: number;
    unplayableRows: number;
    placedByBankAndTarget: Record<string, number>;
    unplacedRows: string[];
    collapsedPairs: { track: ExamTrackId; chapterId: string; kept: string; dropped: string; bank: OriginalBankId }[];
    sameStemVariantsKept: { track: ExamTrackId; chapterId: string; a: string; b: string }[];
    mdcatAccounted: number;
    bfapAccounted: number;
  };
};

// ── Stem normalisation & safe twin detection ────────────────────────────────

const STOPWORDS = new Set([
  "the", "a", "an", "of", "to", "in", "on", "for", "and", "or", "by", "with", "from",
  "at", "are", "is", "was", "were", "be", "been", "being", "which", "what", "following",
  "one", "that", "this", "it", "its", "as", "into", "when", "how", "does", "do",
]);

export function normalizeStem(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/^(?:which(?:\s+one)?\s+of\s+the\s+following\s+|the\s+|an?\s+)/, "")
    .replace(/\bis\s+the\s*:?\s*$/, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function informativeTokens(normalized: string): Set<string> {
  return new Set(
    normalized
      .split(" ")
      .filter((w) => w.length > 1 && !STOPWORDS.has(w))
  );
}

function numberSignature(normalized: string): string {
  return (normalized.match(/\d+(?:\.\d+)?/g) ?? []).sort().join(",");
}

const OPTION_CARRIED_STEM =
  /spelt|spelled|spelling|grammatically correct sentence|subject.verb agreement|punctuation|correctly (?:written|formed) sentence/i;

function normalizeOption(text: string): string {
  return text.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function optionsSignature(q: {
  option_a?: string | null;
  option_b?: string | null;
  option_c?: string | null;
  option_d?: string | null;
}): string {
  return [q.option_a, q.option_b, q.option_c, q.option_d]
    .map((o) => normalizeOption(o ?? ""))
    .sort()
    .join(" | ");
}

function answerTokenMultiset(text: string): string {
  return normalizeOption(text)
    .split(" ")
    .filter((w) => w && !STOPWORDS.has(w))
    .sort()
    .join(" ");
}

export function stemsAreTwins(a: ClassifiedOriginalRow, b: ClassifiedOriginalRow): boolean {
  if (a.subject !== b.subject) return false;
  const na = normalizeStem(a.stem);
  const nb = normalizeStem(b.stem);
  if (!na || !nb || na.length < 24 || nb.length < 24) return false;
  const numA = numberSignature(na);
  const numB = numberSignature(nb);
  // Different explicit numbers = a different numerical item, never collapse.
  if (numA !== numB) return false;
  const ta = informativeTokens(na);
  const tb = informativeTokens(nb);
  const minSize = Math.min(ta.size, tb.size);
  // Short / option-carried stems ("Pick the correctly spelled word.", "Choose the
  // grammatically correct sentence") are only twins when ALL FOUR options match too.
  if (minSize < 5 || OPTION_CARRIED_STEM.test(a.stem) || OPTION_CARRIED_STEM.test(b.stem)) {
    return na === nb && a.optionsSig === b.optionsSig;
  }
  if (na === nb) return true;
  let inter = 0;
  for (const w of ta) if (tb.has(w)) inter++;
  const union = ta.size + tb.size - inter;
  const jaccard = union ? inter / union : 0;
  if (jaccard >= 0.80) return true;
  return minSize >= 6 && inter / minSize >= 0.92;
}

function sameAnswerMeaning(a: ClassifiedOriginalRow, b: ClassifiedOriginalRow): boolean {
  if (a.answer === b.answer) return true;
  const x = normalizeOption(a.correctOptionText);
  const y = normalizeOption(b.correctOptionText);
  if (x.length > 0 && x === y) return true;
  // Parenthetical re-ordering: "Oviduct (fallopian tube)" == "Fallopian tube (oviduct)".
  const tx = answerTokenMultiset(a.correctOptionText);
  const ty = answerTokenMultiset(b.correctOptionText);
  return tx.length >= 3 && tx === ty;
}

export type PoolSelection = {
  own: ClassifiedOriginalRow[];
  shared: ClassifiedOriginalRow[];
  collapsed: { kept: string; dropped: string; bank: OriginalBankId }[];
  /** Same/near stem kept as a separate variant (reworded or differently ordered options). */
  variantsKept: { a: string; b: string }[];
  unplayable: number;
};

/**
 * Own-bank playable rows in bank order, then shared-core playable rows that are
 * neither exam-meta nor safe twins of an already-accepted row. Key conflicts stay.
 */
export function selectChapterPool(
  ownCandidates: readonly ClassifiedOriginalRow[],
  sharedCandidates: readonly ClassifiedOriginalRow[],
): PoolSelection {
  const own: ClassifiedOriginalRow[] = [];
  const shared: ClassifiedOriginalRow[] = [];
  const accepted: ClassifiedOriginalRow[] = [];
  const collapsed: PoolSelection["collapsed"] = [];
  const variantsKept: PoolSelection["variantsKept"] = [];
  let unplayable = 0;
  const seenKeys = new Set<string>();

  const offer = (row: ClassifiedOriginalRow, isOwn: boolean) => {
    if (seenKeys.has(row.key)) return;
    seenKeys.add(row.key);
    if (!row.playable) {
      unplayable++;
      return;
    }
    if (!isOwn && row.examMeta) return;
    for (const prior of accepted) {
      if (!stemsAreTwins(prior, row)) continue;
      if (!sameAnswerMeaning(prior, row)) {
        variantsKept.push({ a: prior.key, b: row.key });
        continue; // reworded/re-ordered variants stay visible rather than being judged silently
      }
      collapsed.push({ kept: prior.key, dropped: row.key, bank: row.bank });
      return;
    }
    accepted.push(row);
    if (isOwn) own.push(row);
    else shared.push(row);
  };

  for (const row of ownCandidates) offer(row, true);
  for (const row of sharedCandidates) offer(row, false);
  return { own, shared, collapsed, variantsKept, unplayable };
}

export function runFingerprint(orderedKeys: readonly string[]): string {
  return `v1-${fnv1a(orderedKeys.join("|")).toString(36)}-${orderedKeys.length}`;
}

// ── Track metadata (verified patterns only) ─────────────────────────────────

const SCIENCE_SUBJECTS = ["Biology", "Chemistry", "Physics"] as const;

const TRACK_META: Record<
  ExamTrackId,
  Omit<ExamTrackCatalog, "subjects" | "totals" | "specialSets" | "excludedUnits">
> = {
  mdcat: {
    id: "mdcat",
    label: "PMDC MDCAT",
    shortLabel: "MDCAT",
    body: "PM&DC national medical & dental admission test",
    readiness: "Beta — growing original bank",
    readinessTone: "beta",
    pattern: "180 MCQs · 3h 30m · no negative marking",
    differentiator: "All 61 PMDC-2025 units mapped, with FSc broader chapters kept separate from exact unit drills.",
    syllabusHref: "/syllabus/mdcat",
    guideHref: "/portal/mdcat",
    flashcardsHref: "/flashcards?exam=mdcat",
  },
  nums: {
    id: "nums",
    label: "NUMS MDCAT",
    shortLabel: "NUMS",
    body: "National University of Medical Sciences — own TOS",
    readiness: "Content in progress · shared core live",
    readinessTone: "progress",
    pattern: "Paper-I 150 MCQs · 2h 45m (+ Paper-II 50 psych · 15m)",
    differentiator: "Chapter list follows NUMS's 2026 TOS areas — PMDC-only units like C-20, P-12 and LR are not passed off as NUMS.",
    syllabusHref: "/syllabus/nums",
    guideHref: "/portal/mdcat",
    flashcardsHref: "/flashcards?exam=nums",
  },
  bfap: {
    id: "bfap",
    label: "HEC Pre-Medical (BFAP)",
    shortLabel: "HEC Pre-Med",
    body: "HEC Balochistan & ex-FATA scholarship — Pre-Medical",
    readiness: "Beta · 100-MCQ scholarship pattern",
    readinessTone: "beta",
    pattern: "100 MCQs · 100 min · 50% pass · no essays",
    differentiator: "Combines its own Quant/Verbal/science bank with shared FSc science originals — distinct from 75-MCQ + essay USAT-M.",
    syllabusHref: "/notes/usat-m",
    guideHref: "/usat/practice",
    flashcardsHref: "/flashcards?exam=bfap",
  },
};

const MDCAT_WEIGHTS: Record<string, string> = {
  Biology: "81 MCQs · 45% · 16 units",
  Chemistry: "45 MCQs · 25% · 20 units",
  Physics: "36 MCQs · 20% · 16 units",
  English: "9 MCQs · 5% · 3 skill areas",
  "Logical Reasoning": "9 MCQs · 5% · 6 themes",
};

const NUMS_WEIGHTS: Record<string, string> = {
  Biology: "55 MCQs · 37% · 13 TOS areas",
  Chemistry: "40 MCQs · 26.5% · 19 TOS areas",
  Physics: "40 MCQs · 26.5% · 13 TOS areas",
  English: "15 MCQs · 10% · 6 benchmarks",
};

const BFAP_WEIGHTS: Record<string, string> = {
  Biology: "20 MCQs · Batch-IV",
  Chemistry: "11 MCQs · Batch-IV",
  Physics: "11 MCQs · Batch-IV",
  Verbal: "26 MCQs · Batch-IV",
  Quantitative: "32 MCQs · Batch-IV",
};

// ── Assembly helpers ────────────────────────────────────────────────────────

type MutableChapter = ChapterEntry & {
  ownCandidates: ClassifiedOriginalRow[];
  sharedCandidates: ClassifiedOriginalRow[];
  unitIds: string[];
  sortGroup: number;
  sortOrder: number;
};

function statusFor(ch: { playableCount: number; ownCount: number; publicDrill: PublicDrillSummary | null; cardCount: number; notesHref: string | null; kind: ChapterKind }): ChapterEntry["status"] {
  if (ch.playableCount > 0) return ch.ownCount > 0 ? "ready" : "shared_only";
  if (ch.publicDrill && ch.publicDrill.count > 0) return "public_drill_only";
  if (ch.cardCount > 0 || ch.notesHref) return "notes_or_cards_only";
  return "scope_pending";
}

function uniquePublicDrills(drills: (PublicDrillSummary | null | undefined)[]): PublicDrillSummary[] {
  const seen = new Set<string>();
  const out: PublicDrillSummary[] = [];
  for (const d of drills) {
    if (!d || seen.has(d.href)) continue;
    seen.add(d.href);
    out.push(d);
  }
  return out;
}

function deckEligibleForTrack(d: DeckSummaryInput, track: ExamTrackId): boolean {
  if (d.eligibleTracks) return d.eligibleTracks.includes(track);
  if (track === "mdcat") return d.bfap !== "own" || (d.primaryUnitId !== null && d.nums === "yes");
  if (track === "nums") return d.nums !== "no";
  return d.bfap !== "no";
}

function decksForUnits(
  decks: readonly DeckSummaryInput[],
  track: ExamTrackId,
  unitIds: readonly string[],
  exactPrimaryOnly: boolean,
): DeckSummaryInput[] {
  return decks.filter((d) => {
    if (!deckEligibleForTrack(d, track)) return false;
    if (track === "bfap" && d.bfap === "own" && d.bfapSection && !SCIENCE_SUBJECTS.includes(d.bfapSection as (typeof SCIENCE_SUBJECTS)[number])) {
      return false;
    }
    return exactPrimaryOnly
      ? Boolean(d.primaryUnitId && unitIds.includes(d.primaryUnitId))
      : d.unitIds.some((u) => unitIds.includes(u));
  });
}

function finalizeTrack(
  track: ExamTrackId,
  chapters: MutableChapter[],
  weights: Record<string, string>,
  allDecks: readonly DeckSummaryInput[],
  runs: Record<string, ChapterRunPlan>,
  accounting: CatalogBuildResult["accounting"],
  specialSets: SpecialSetSummary[],
  excludedUnits: ExcludedUnitNote[],
): ExamTrackCatalog {
  chapters.sort((a, b) => {
    const order = Object.keys(weights);
    const subjDiff = order.indexOf(a.subject) - order.indexOf(b.subject);
    if (subjDiff !== 0) return subjDiff;
    return a.sortGroup - b.sortGroup || a.sortOrder - b.sortOrder || a.title.localeCompare(b.title);
  });

  const trackDecks = new Set<string>();
  const subjects: SubjectCatalog[] = Object.keys(weights).map((name) => {
    const list = chapters.filter((c) => c.subject === name);
    const out: ChapterEntry[] = [];
    for (const ch of list) {
      const pool = selectChapterPool(ch.ownCandidates, ch.sharedCandidates);
      const ownKeys = pool.own.map((r) => r.key);
      const sharedKeys = pool.shared.map((r) => r.key);
      const orderedKeys = [...ownKeys, ...sharedKeys];
      const keyOrigin: Record<string, "own" | "shared"> = {};
      const keySourceBank: Record<string, OriginalBankId> = {};
      for (const r of pool.own) {
        keyOrigin[r.key] = "own";
        keySourceBank[r.key] = r.bank;
      }
      for (const r of pool.shared) {
        keyOrigin[r.key] = "shared";
        keySourceBank[r.key] = r.bank;
      }
      const drills = uniquePublicDrills([ch.publicDrill, ...ch.extraPublicDrills]);
      const primaryDrill = drills[0] ?? null;
      for (const id of ch.deckIds) trackDecks.add(id);
      for (const c of pool.collapsed) accounting.collapsedPairs.push({ track, chapterId: ch.id, ...c });
      for (const d of pool.variantsKept) accounting.sameStemVariantsKept.push({ track, chapterId: ch.id, ...d });

      const entry: ChapterEntry = {
        id: ch.id,
        subject: ch.subject,
        code: ch.code,
        title: ch.title,
        kind: ch.kind,
        officialNote: ch.officialNote,
        overlaps: ch.overlaps,
        ownCount: ownKeys.length,
        sharedCount: sharedKeys.length,
        playableCount: orderedKeys.length,
        duplicatesCollapsed: pool.collapsed.length,
        unplayableCount: pool.unplayable,
        publicDrill: primaryDrill,
        extraPublicDrills: drills.slice(1),
        notesHref: ch.notesHref,
        deckIds: ch.deckIds,
        cardCount: ch.cardCount,
        status: "scope_pending",
      };
      entry.status = statusFor(entry);
      out.push(entry);

      if (orderedKeys.length > 0) {
        const runId = `${track}:${ch.id}`;
        runs[runId] = {
          runId,
          track,
          chapterId: ch.id,
          subject: ch.subject,
          title: ch.title,
          code: ch.code,
          ownKeys,
          sharedKeys,
          orderedKeys,
          keyOrigin,
          keySourceBank,
          fingerprint: runFingerprint(orderedKeys),
          notesHref: ch.notesHref,
          publicDrillHref: primaryDrill?.href ?? null,
          duplicatesCollapsed: pool.collapsed.length,
          sameStemVariantsKept: pool.variantsKept.length,
        };
      }
    }
    const subjDecks = new Set(out.flatMap((c) => c.deckIds));
    return {
      name,
      weightLabel: weights[name] ?? null,
      playableCount: out.reduce((n, c) => n + c.playableCount, 0),
      publicCount: uniquePublicDrills(out.flatMap((c) => [c.publicDrill, ...c.extraPublicDrills])).reduce(
        (n, d) => n + (d?.count ?? 0),
        0,
      ),
      cardCount: allDecks
        .filter((d) => subjDecks.has(d.id))
        .reduce((n, d) => n + d.cardCount, 0),
      chapters: out,
    };
  });

  const activeDecks = allDecks.filter((d) => trackDecks.has(d.id));
  // Decks that span several chapters are counted once at track level.
  const multiDecks = allDecks.filter((d) => !trackDecks.has(d.id) && deckEligibleForTrack(d, track));
  const countedDecks = [...activeDecks, ...multiDecks];
  const allEntries = subjects.flatMap((s) => s.chapters);
  const publicDrills = uniquePublicDrills(
    allEntries.flatMap((c) => [c.publicDrill, ...c.extraPublicDrills]),
  );

  return {
    ...TRACK_META[track],
    subjects,
    totals: {
      ownPlayable: allEntries.reduce((n, c) => n + c.ownCount, 0),
      sharedPlayable: allEntries.reduce((n, c) => n + c.sharedCount, 0),
      playable: allEntries.reduce((n, c) => n + c.playableCount, 0),
      publicTopical: publicDrills.reduce((n, d) => n + d.count, 0),
      publicKeyed: publicDrills.reduce((n, d) => n + d.keyedCount, 0),
      decks: countedDecks.length,
      cards: countedDecks.reduce((n, d) => n + d.cardCount, 0),
      chaptersTotal: allEntries.length,
      chaptersPlayable: allEntries.filter((c) => c.playableCount > 0).length,
      chaptersWithPublicDrill: allEntries.filter((c) => c.publicDrill !== null).length,
      duplicatesCollapsed: allEntries.reduce((n, c) => n + c.duplicatesCollapsed, 0),
    },
    specialSets,
    excludedUnits,
  };
}

function makeUnitChapter(
  unit: PmdcUnit,
  track: ExamTrackId,
  decks: readonly DeckSummaryInput[],
  publicDrill: PublicDrillSummary | null,
): MutableChapter {
  const overlapTracks: ExamTrackId[] =
    track === "mdcat"
      ? (["mdcat", ...(unitIsInNums(unit.id) ? (["nums"] as const) : []), ...(isScience(unit) ? (["bfap"] as const) : [])] as ExamTrackId[])
      : track === "bfap"
        ? (["bfap", "mdcat", ...(unitIsInNums(unit.id) ? (["nums"] as const) : [])] as ExamTrackId[])
        : (["nums", "mdcat", ...(isScience(unit) ? (["bfap"] as const) : [])] as ExamTrackId[]);
  const matchedDecks = decksForUnits(decks, track, [unit.id], true);
  const scopePending = unit.title_status === "scope_only_pending_pdf_transcription";
  const lrTheme = NATIONAL_MDCAT_LR_THEMES.find((t) => t.unit_id === unit.id);
  return {
    id: unit.id,
    subject: unit.subject,
    code: unit.id,
    title: lrTheme ? lrTheme.title : scopePending ? `${unit.title} (PDF heading pending)` : unit.title,
    kind: "official_unit",
    officialNote:
      unit.title_status === "inferred_from_outcomes"
        ? "PMDC-2025 unit title inferred from official outcomes (PDF unit cell skips 4)."
        : lrTheme
          ? `National MDCAT LR theme ${unit.id} (transcribed from NUMS-2026 TOS §6 annex p.${lrTheme.pdf_page}; PMDC PDF cross-check pending).`
          : scopePending
          ? "Unit count verified; verbatim PMDC PDF heading pending transcription."
          : track === "bfap"
            ? `PMDC-2025 ${unit.id} · shared FSc Pre-Medical core (HEC publishes subject counts, not a BFAP unit list).`
            : `PMDC-2025 ${unit.id} · Unit ${unit.unit}`,
    overlaps: overlapTracks,
    ownCount: 0,
    sharedCount: 0,
    playableCount: 0,
    duplicatesCollapsed: 0,
    unplayableCount: 0,
    publicDrill,
    extraPublicDrills: [],
    notesHref: notesHrefForUnit(unit.id),
    deckIds: matchedDecks.map((d) => d.id),
    cardCount: matchedDecks.reduce((n, d) => n + d.cardCount, 0),
    status: "scope_pending",
    ownCandidates: [],
    sharedCandidates: [],
    unitIds: [unit.id],
    sortGroup: 0,
    sortOrder: unit.unit,
  };
}

function isScience(unit: PmdcUnit): boolean {
  return SCIENCE_SUBJECTS.includes(unit.subject as (typeof SCIENCE_SUBJECTS)[number]);
}

function unitIsInNums(unitId: string): boolean {
  return NUMS_CONTENT_AREAS.some(
    (a) => a.pmdc_unit_ids.includes(unitId) || (a.partial_unit_ids ?? []).includes(unitId),
  );
}

/** Build all three track catalogs + their resumable chapter run plans. */
export function buildExamCatalogs(
  input: CatalogBuildInput,
  extra: {
    fscExtras: Record<string, { subject: string; title: string; note: string }>;
    lrGroupingThemes?: Record<string, string>;
  },
): CatalogBuildResult {
  const runs: Record<string, ChapterRunPlan> = {};
  const accounting: CatalogBuildResult["accounting"] = {
    inputRows: input.rows.length,
    playableRows: input.rows.filter((r) => r.playable).length,
    unplayableRows: input.rows.filter((r) => !r.playable).length,
    placedByBankAndTarget: {},
    unplacedRows: [],
    collapsedPairs: [],
    sameStemVariantsKept: [],
    mdcatAccounted: 0,
    bfapAccounted: 0,
  };

  const byBankTarget = new Map<string, ClassifiedOriginalRow[]>();
  for (const row of input.rows) {
    if (!row.target) {
      accounting.unplacedRows.push(row.key);
      continue;
    }
    if (row.bank === "mdcat") accounting.mdcatAccounted++;
    else accounting.bfapAccounted++;
    const k = `${row.bank}|${row.target}`;
    byBankTarget.set(k, [...(byBankTarget.get(k) ?? []), row]);
    const statKey = `${row.bank}|${row.targetKind}`;
    accounting.placedByBankAndTarget[statKey] = (accounting.placedByBankAndTarget[statKey] ?? 0) + 1;
  }
  const rowsFor = (bank: OriginalBankId, target: string): ClassifiedOriginalRow[] =>
    byBankTarget.get(`${bank}|${target}`) ?? [];

  // ── MDCAT ────────────────────────────────────────────────────────────────
  const mdcatChapters: MutableChapter[] = PMDC_UNITS.map((u) =>
    makeUnitChapter(u, "mdcat", input.decks, input.publicDrillForUnit(u.id)),
  );
  const mdcatById = new Map(mdcatChapters.map((c) => [c.id, c]));
  for (const ch of mdcatChapters) {
    ch.ownCandidates = rowsFor("mdcat", `unit:${ch.id}`);
    // BFAP science originals join only transferable FSc science chapters (never Quant/Verbal).
    ch.sharedCandidates = isScience(pmdcUnit(ch.id)!) ? rowsFor("bfap", `unit:${ch.id}`) : [];
  }

  // FSc-extra nodes and broader/legacy groupings that actually hold rows.
  const extraTargets = new Set<string>();
  for (const r of input.rows) {
    if (r.target.startsWith("fsc:") || r.target.startsWith("group:")) extraTargets.add(r.target);
  }
  let extraOrder = 0;
  for (const target of [...extraTargets].sort()) {
    const sample = input.rows.find((r) => r.target === target)!;
    extraOrder++;
    if (target.startsWith("fsc:")) {
      const fscId = target.slice(4);
      const def = extra.fscExtras[fscId];
      if (!def) continue;
      if (mdcatById.has(target)) continue;
      const own = rowsFor("mdcat", target);
      const shared = rowsFor("bfap", target);
      if (own.length + shared.length === 0) continue;
      mdcatChapters.push({
        id: target,
        subject: def.subject,
        code: "FSc",
        title: def.title,
        kind: "fsc_extra",
        officialNote: def.note,
        overlaps: ["mdcat", "bfap"],
        ownCount: 0, sharedCount: 0, playableCount: 0, duplicatesCollapsed: 0, unplayableCount: 0,
        publicDrill: null,
        extraPublicDrills: [],
        notesHref: null,
        deckIds: [],
        cardCount: 0,
        status: "scope_pending",
        ownCandidates: own,
        sharedCandidates: shared,
        unitIds: [],
        sortGroup: 1,
        sortOrder: extraOrder,
      });
    } else {
      const rest = target.slice("group:".length);
      const sep = rest.indexOf(":");
      const subject = rest.slice(0, sep);
      const chapterName = rest.slice(sep + 1);
      if (subject === "English") continue; // English topics already roll into E-01/E-02/E-03
      const own = rowsFor("mdcat", target);
      if (own.length === 0) continue;
      const pub = input.publicDrillForGrouping?.(subject, chapterName) ?? null;
      const isLegacy = sample.targetKind === "legacy_grouping";
      const primaryUnit = sample.primaryUnitId ? pmdcUnit(sample.primaryUnitId) : null;
      const theme = extra.lrGroupingThemes?.[chapterName];
      const note = theme
        ? `National MDCAT LR practice grouping · ${theme}`
        : isLegacy
          ? "Pre-2025 / FSc chapter kept separate from exact PMDC-2025 unit counts."
          : `Broader chapter grouping${primaryUnit ? ` · primary ${primaryUnit.id} (${primaryUnit.title}); spans unit boundaries` : ""}.`;
      mdcatChapters.push({
        id: target,
        subject,
        code: primaryUnit ? `${primaryUnit.id}*` : isLegacy ? "FSc" : null,
        title: chapterName,
        kind: sample.targetKind,
        officialNote: note,
        overlaps: ["mdcat"],
        ownCount: 0, sharedCount: 0, playableCount: 0, duplicatesCollapsed: 0, unplayableCount: 0,
        publicDrill: pub,
        extraPublicDrills: [],
        notesHref: primaryUnit ? notesHrefForUnit(primaryUnit.id) : null,
        deckIds: [],
        cardCount: 0,
        status: "scope_pending",
        ownCandidates: own,
        sharedCandidates: [],
        unitIds: primaryUnit ? [primaryUnit.id] : [],
        sortGroup: isLegacy ? 3 : 2,
        sortOrder: extraOrder,
      });
    }
  }

  // ── BFAP Pre-Medical ─────────────────────────────────────────────────────
  const bfapChapters: MutableChapter[] = PMDC_UNITS.filter((u) => isScience(u)).map((u) =>
    makeUnitChapter(u, "bfap", input.decks, input.publicDrillForUnit(u.id)),
  );
  for (const ch of bfapChapters) {
    ch.subject = pmdcUnit(ch.id)!.subject;
    ch.ownCandidates = rowsFor("bfap", `unit:${ch.id}`);
    ch.sharedCandidates = rowsFor("mdcat", `unit:${ch.id}`);
  }
  let bfapExtraOrder = 0;
  for (const target of [...extraTargets].sort()) {
    bfapExtraOrder++;
    if (target.startsWith("fsc:")) {
      const def = extra.fscExtras[target.slice(4)];
      if (!def) continue;
      const own = rowsFor("bfap", target);
      const shared = rowsFor("mdcat", target);
      if (own.length + shared.length === 0) continue;
      bfapChapters.push({
        id: target,
        subject: def.subject,
        code: "FSc",
        title: def.title,
        kind: "fsc_extra",
        officialNote: def.note,
        overlaps: ["bfap", "mdcat"],
        ownCount: 0, sharedCount: 0, playableCount: 0, duplicatesCollapsed: 0, unplayableCount: 0,
        publicDrill: null, extraPublicDrills: [], notesHref: null, deckIds: [], cardCount: 0,
        status: "scope_pending",
        ownCandidates: own,
        sharedCandidates: shared,
        unitIds: [],
        sortGroup: 1,
        sortOrder: bfapExtraOrder,
      });
    } else {
      const rest = target.slice("group:".length);
      const sep = rest.indexOf(":");
      const subject = rest.slice(0, sep);
      const chapterName = rest.slice(sep + 1);
      if (!SCIENCE_SUBJECTS.includes(subject as (typeof SCIENCE_SUBJECTS)[number])) continue;
      const shared = rowsFor("mdcat", target);
      if (shared.length === 0) continue;
      const sample = input.rows.find((r) => r.target === target)!;
      const isLegacy = sample.targetKind === "legacy_grouping";
      const primaryUnit = sample.primaryUnitId ? pmdcUnit(sample.primaryUnitId) : null;
      bfapChapters.push({
        id: target,
        subject,
        code: primaryUnit ? `${primaryUnit.id}*` : "FSc",
        title: chapterName,
        kind: sample.targetKind,
        officialNote: isLegacy
          ? "Shared FSc chapter from the MDCAT original bank (pre-2025 FSc heading)."
          : `Shared broader chapter · primary ${primaryUnit?.id ?? "multi-unit"}; spans unit boundaries.`,
        overlaps: ["bfap", "mdcat"],
        ownCount: 0, sharedCount: 0, playableCount: 0, duplicatesCollapsed: 0, unplayableCount: 0,
        publicDrill: input.publicDrillForGrouping?.(subject, chapterName) ?? null,
        extraPublicDrills: [],
        notesHref: primaryUnit ? notesHrefForUnit(primaryUnit.id) : null,
        deckIds: [],
        cardCount: 0,
        status: "scope_pending",
        ownCandidates: [],
        sharedCandidates: shared,
        unitIds: primaryUnit ? [primaryUnit.id] : [],
        sortGroup: isLegacy ? 3 : 2,
        sortOrder: bfapExtraOrder,
      });
    }
  }
  // BFAP Verbal & Quantitative sections (own bank only).
  const bfapSectionTargets = [
    ...new Set(input.rows.filter((r) => r.target.startsWith("bfap-group:")).map((r) => r.target)),
  ];
  bfapSectionTargets.forEach((target, idx) => {
    const [, subject, ...rest] = target.split(":");
    const name = rest.join(":");
    const own = rowsFor("bfap", target);
    const matchedDecks = input.decks.filter((d) => d.bfap === "own" && d.bfapSection === subject);
    const relatedDecks =
      subject === "Verbal" ? input.decks.filter((d) => d.primaryUnitId === "E-02" && d.bfap === "shared") : [];
    const decks = [...matchedDecks, ...relatedDecks];
    bfapChapters.push({
      id: target,
      subject,
      code: "BFAP",
      title: name,
      kind: "bfap_section",
      officialNote: `HEC Pre-Medical ${subject} bank section (Batch-IV: ${subject === "Verbal" ? "26" : "32"} MCQs on paper).`,
      overlaps: ["bfap"],
      ownCount: 0, sharedCount: 0, playableCount: 0, duplicatesCollapsed: 0, unplayableCount: 0,
      publicDrill: null,
      extraPublicDrills: [],
      notesHref: "/notes/usat-m",
      deckIds: decks.map((d) => d.id),
      cardCount: decks.reduce((n, d) => n + d.cardCount, 0),
      status: "scope_pending",
      ownCandidates: own,
      sharedCandidates: [],
      unitIds: [],
      sortGroup: 0,
      sortOrder: idx,
    });
  });

  // ── NUMS (official 2026 TOS areas; NE-03..05 merge into NE-02) ─────────────
  const numsChapters: MutableChapter[] = [];
  for (const area of NUMS_CONTENT_AREAS) {
    if (["NE-03", "NE-04", "NE-05"].includes(area.id)) continue;
    const unitIds =
      area.id === "NE-02"
        ? ["E-02"]
        : [...area.pmdc_unit_ids, ...(area.partial_unit_ids ?? [])];
    const fscGroupings = new Set(area.fsc_groupings ?? []);
    const fscChapters = new Set(area.fsc_chapter_ids ?? []);

    // MDCAT rows: exact mapped units + named FSc grouping chapters + English topic mapping.
    const mdcatCandidates = input.rows.filter((r) => {
      if (r.bank !== "mdcat" || r.subject !== area.subject) return false;
      if (area.subject === "English") {
        if (area.id === "NE-01") return r.topic === "Vocabulary";
        if (area.id === "NE-02") return r.topic === "Grammar" || r.topic === "Sentence Completion";
        if (area.id === "NE-06") return r.topic === "Comprehension";
        return false;
      }
      if (r.target.startsWith("unit:") && unitIds.includes(r.target.slice(5))) return true;
      if (r.groupingChapter && fscGroupings.has(r.groupingChapter)) return true;
      if (r.target.startsWith("fsc:") && fscChapters.has(r.target.slice(4))) return true;
      return false;
    });
    const bfapCandidates = input.rows.filter((r) => {
      if (r.bank !== "bfap" || r.subject !== area.subject || !SCIENCE_SUBJECTS.includes(area.subject as (typeof SCIENCE_SUBJECTS)[number])) return false;
      if (r.target.startsWith("unit:") && unitIds.includes(r.target.slice(5))) return true;
      if (r.target.startsWith("fsc:") && fscChapters.has(r.target.slice(4))) return true;
      return false;
    });

    const drills = uniquePublicDrills([
      ...area.pmdc_unit_ids.map((id) => input.publicDrillForUnit(id)),
      ...(area.subject !== "English"
        ? [...fscGroupings].map((g) => input.publicDrillForGrouping?.(area.subject, g) ?? null)
        : []),
    ]);
    const matchedDecks = decksForUnits(input.decks, "nums", unitIds, true);
    // Multi-chapter decks attach to their primary unit only so cards are not double-counted.
    const primaryUnit = area.pmdc_unit_ids[0] ?? (area.id === "NE-06" ? "E-01" : area.id.startsWith("NE-") ? "E-02" : null);
    const title =
      area.id === "NE-02"
        ? "Tenses, Sentence Structure, Agreement & Error ID (Benchmarks 2–5)"
        : area.title;
    const overlaps: ExamTrackId[] = ["nums", "mdcat"];
    if (bfapCandidates.length > 0 || area.pmdc_unit_ids.some((id) => isScience(pmdcUnit(id)!))) overlaps.push("bfap");

    numsChapters.push({
      id: area.id,
      subject: area.subject,
      code: area.id,
      title,
      kind: "nums_area",
      officialNote: `NUMS-2026 TOS p.${area.pdf_page} · ${area.relation.replace(/_/g, " ")}. ${area.note}${
        (area.partial_unit_ids ?? []).length > 0
          ? ` Partial overlap: ${(area.partial_unit_ids ?? []).join(", ")} (renal excretion depth not listed).`
          : ""
      }`,
      overlaps,
      ownCount: 0, sharedCount: 0, playableCount: 0, duplicatesCollapsed: 0, unplayableCount: 0,
      publicDrill: drills.find((d) => d.exact) ?? drills[0] ?? null,
      extraPublicDrills: drills.filter((d) => d !== (drills.find((x) => x.exact) ?? drills[0])),
      notesHref: primaryUnit ? notesHrefForUnit(primaryUnit) : null,
      deckIds: matchedDecks.map((d) => d.id),
      cardCount: matchedDecks.reduce((n, d) => n + d.cardCount, 0),
      status: "scope_pending",
      ownCandidates: [],
      sharedCandidates: [...mdcatCandidates, ...bfapCandidates],
      unitIds,
      sortGroup: 0,
      sortOrder: area.order,
    });
  }

  const excludedUnits: ExcludedUnitNote[] = NUMS_EXCLUDED_PMDC_UNITS
    .filter((e) => !e.unit_id.startsWith("LR-"))
    .map((e) => ({
      unitId: e.unit_id,
      title: pmdcUnit(e.unit_id)?.title ?? e.unit_id,
      reason: e.reason,
    }))
    .concat({
      unitId: "LR-01…LR-06",
      title: "Logical Reasoning (6 themes)",
      reason: "TOS Section 6 states Logical Reasoning is for National MDCAT only — not NUMS Paper-I.",
    });

  const specialSets: SpecialSetSummary[] =
    input.numsRecallTotal && input.numsRecallTotal > 0
      ? [
          {
            id: "nums-2025-recall",
            title: "NUMS 2025 memory-based recall set",
            note: "80 complete items printed by two third-party recall documents (6 shared items carry disagreeing keys). Sources print no chapters, so these stay a separate subject-level recall set — never mixed into chapter drills.",
            href: "/practice/session?exam=nums&set=nums-2025-recall",
            count: input.numsRecallTotal,
            bySubject: input.numsRecallBySubject ?? {},
          },
        ]
      : [];

  const tracks = {
    mdcat: finalizeTrack("mdcat", mdcatChapters, MDCAT_WEIGHTS, input.decks, runs, accounting, [], []),
    nums: finalizeTrack("nums", numsChapters, NUMS_WEIGHTS, input.decks, runs, accounting, specialSets, excludedUnits),
    bfap: finalizeTrack("bfap", bfapChapters, BFAP_WEIGHTS, input.decks, runs, accounting, [], []),
  };
  return { tracks, runs, accounting };
}

/** Classify a bundled row's completeness without importing any bank. */
export function isCompleteKeyedShape(q: {
  question_text?: string | null;
  option_a?: string | null;
  option_b?: string | null;
  option_c?: string | null;
  option_d?: string | null;
  correct_answer?: string | null;
}): boolean {
  if (!q.question_text?.trim()) return false;
  if (!ANSWER_LETTERS.includes((q.correct_answer ?? "").trim())) return false;
  return [q.option_a, q.option_b, q.option_c, q.option_d].every((o) => Boolean(o && o.trim()));
}

export function optionTextForLetter(
  q: { option_a?: string | null; option_b?: string | null; option_c?: string | null; option_d?: string | null },
  letter: string,
): string {
  const map: Record<string, string | null | undefined> = {
    A: q.option_a,
    B: q.option_b,
    C: q.option_c,
    D: q.option_d,
  };
  return map[letter as OptionLetter]?.trim() ?? "";
}

export { isExamMetaStem, NATIONAL_MDCAT_LR_THEMES };
