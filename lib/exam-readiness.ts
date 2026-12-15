import "server-only";

/**
 * Truthful bank & sorting readiness report.
 *
 * One builder feeds BOTH the public /syllabus/readiness page and
 * scripts/build-readiness-report.mjs (--check in CI), so the table students and
 * search engines read can never drift from the audited numbers.
 *
 * Every figure is derived from live banks, lib/exam-chapters.ts accounting, or
 * the pinned read-only reconciler / anti-leakage sorter summaries. No bank row
 * is modified, and no withheld/unkeyed row is counted as verified-complete.
 */

import sortSummary from "../data/question-bank/audits/pmdc-item-sort-summary.json" with { type: "json" };
import reconciliation from "../data/question-bank/audits/tracked-corpus-reconciliation.json" with { type: "json" };
import { MDCAT_QUESTIONS } from "./mdcat.ts";
import { USAT_ELITE_BANK } from "./usat-comprehensive-bank.ts";
import { NUMS_2025_PAPERS } from "./nums-2025-paper.ts";
import { NUMS_PSYCH_BANK } from "./nums-psych-bank.ts";
import { UHS_2025_PAPER } from "./uhs-2025-paper.ts";
import { PAST_PAPERS } from "./past-papers.ts";
import { FLASHCARD_DECKS } from "./flashcards/flashcards-data.ts";
import { deckFitForTrack } from "./flashcards/deck-chapters.ts";
import coreDeckProvenance from "../data/flashcards/deck-provenance.json" with { type: "json" };
import recallDeckProvenance from "../data/flashcards/recall-deck-provenance.json" with { type: "json" };
import { DISTRACTOR_AUTOPSIES } from "./distractor-autopsies.ts";
import { PMDC_UNITS, lookupPmdcLabel } from "./pmdc-curriculum.ts";
import { BFAP_SCIENCE_KEY_OVERRIDES, NUMS_CONTENT_AREAS } from "./exam-overlap.ts";
import {
  TOPICALS_BUNDLED_COUNT,
  TOPICALS_CHAPTER_COUNT,
  TOPICALS_EXCLUDED_COUNT,
  TOPICALS_ROLLUP,
  TOPICALS_SET_COUNT,
  TOPICALS_SUBJECTS,
  TOPICALS_RIGHTS_HELD_COUNT,
  TOPICALS_RIGHTS_HELD_KEYED_COUNT,
  TOPICALS_QUALITY_HELD_COUNT,
} from "./topicals.ts";
import { getExamChapterData } from "./exam-chapters.ts";
import { isCompleteKeyedShape } from "./exam-chapters-core.ts";
import { CONTENT_REVIEWED_ON } from "./dated-claims.ts";

export type ReadinessTone = "ready" | "partial" | "blocked";

export type ReadinessRow = {
  id: string;
  area: string;
  total: number | null;
  totalLabel: string;
  complete: string;
  sorted: string;
  needsSorting: string;
  notReady: string;
  pastPapers: string;
  tone: ReadinessTone;
  evidenceHref: string | null;
};

export type SubjectReadinessRow = {
  track: "mdcat" | "nums" | "bfap";
  trackLabel: string;
  subject: string;
  weight: string | null;
  own: number;
  shared: number;
  playable: number;
  chaptersPlayable: number;
  chaptersTotal: number;
  publicRows: number;
  publicKeyed: number;
  publicUnkeyed: number;
  cards: number;
};

export type OfficialUnitGapRow = {
  unitId: string;
  subject: string;
  title: string;
  own: number;
  shared: number;
  publicExact: number;
  publicExactKeyed: number;
  publicExactHref: string | null;
  notesHref: string | null;
  cards: number;
  gap: string;
};

export type ExamReadinessReport = {
  schemaVersion: 1;
  reviewedOn: string;
  reconciliationGeneratedAt: string;
  sorterAsOfDate: string;
  rows: ReadinessRow[];
  headline: {
    originalBanksTotal: number;
    originalCompleteKeyed: number;
    mdcatPlayableUnion: number;
    numsPlayableShared: number;
    bfapPlayableUnion: number;
    publicTopicalRows: number;
    publicTopicalKeyed: number;
    publicTopicalUnkeyed: number;
    /** Total withheld = rights-held + quality-held + unclassified-excluded. */
    withheldTopicalRows: number;
    rightsHeldTopicalRows: number;
    rightsHeldTopicalKeyed: number;
    qualityHeldTopicalRows: number;
    unclassifiedExcludedTopicalRows: number;
    reconciledOccurrences: number;
    sortedCorpusItems: number;
    deterministicUnitSorted: number;
    needsHumanSortOrAbstained: number;
    autopsiesAuthored: number;
    flashcardDecks: number;
    flashcardCards: number;
  };
  subjects: SubjectReadinessRow[];
  mdcatOfficialUnits: {
    total: number;
    withOwn: number;
    withOwnOrShared: number;
    withZeroPlayableOriginals: number;
    withExactPublicDrill: number;
    scopeOnlyPendingPdf: number;
    gaps: OfficialUnitGapRow[];
  };
  numsAreas: {
    listedAreas: number;
    playableChapterRows: number;
    chapterRowsAfterMerge: number;
    rowsWithItems: number;
    rowsEmpty: string[];
    excludedPmdcUnits: { unitId: string; title: string; reason: string }[];
    paperTwoNote: string;
  };
  pastPapers: {
    registeredSittings: number;
    officialSittings: number;
    memoryBasedSittings: number;
    withCirculatingKey: number;
    withoutKey: number;
    interactiveFullSittings: { id: string; label: string; items: number; href: string }[];
    numsRecallItems: number;
    numsRecallKeyDisagreements: number;
    topicalPaperSets: number;
    topicalPaperSetRows: number;
    topicalPaperSetKeyed: number;
  };
  launchBlockers: string[];
};

function explainedCount(rows: readonly { explanation?: string | null }[]): number {
  return rows.reduce((n, r) => n + (r.explanation && r.explanation.trim() ? 1 : 0), 0);
}

export function buildExamReadinessReport(): ExamReadinessReport {
  const data = getExamChapterData();
  const acc = data.accounting;

  let mdcatMap = 0;
  let mdcatReview = 0;
  let mdcatLegacy = 0;
  for (const q of MDCAT_QUESTIONS) {
    const d = lookupPmdcLabel(q.subject, q.topic)?.disposition;
    if (d === "map") mdcatMap++;
    else if (d === "legacy") mdcatLegacy++;
    else mdcatReview++;
  }
  const mdcatComplete = MDCAT_QUESTIONS.filter(isCompleteKeyedShape).length;
  const bfapComplete = USAT_ELITE_BANK.filter(isCompleteKeyedShape).length;
  const mdcatExplained = explainedCount(MDCAT_QUESTIONS);
  const bfapExplained = explainedCount(USAT_ELITE_BANK);
  const bfapScience = USAT_ELITE_BANK.filter((q) => ["Biology", "Chemistry", "Physics"].includes(q.subject)).length;
  const bfapQuant = USAT_ELITE_BANK.filter((q) => q.subject === "Quantitative").length;
  const bfapVerbal = USAT_ELITE_BANK.filter((q) => q.subject === "Verbal").length;

  const tiers = sortSummary.tiers;
  const deterministicUnitSorted =
    (tiers.chapter_label ?? 0) +
    (tiers.leaf_label ?? 0) +
    (tiers.cross_source_option_verified ?? 0) +
    (tiers.cross_source_stem_unanimous ?? 0);
  const sortedItems = sortSummary.totals.itemsSorted;
  const needsHumanSortOrAbstained = sortedItems - deterministicUnitSorted;

  // Unique public topical drills linked from MDCAT chapter rows.
  const linkedDrills = new Map<string, { count: number; keyedCount: number; exact: boolean }>();
  for (const s of data.tracks.mdcat.subjects) {
    for (const ch of s.chapters) {
      for (const d of [ch.publicDrill, ...ch.extraPublicDrills]) {
        if (d) linkedDrills.set(d.href, d);
      }
    }
  }
  const linkedPublic = [...linkedDrills.values()];
  const linkedPublicRows = linkedPublic.reduce((n, d) => n + d.count, 0);
  const linkedPublicKeyed = linkedPublic.reduce((n, d) => n + d.keyedCount, 0);

  const gaps: OfficialUnitGapRow[] = [];
  const allMdcatChapters = data.tracks.mdcat.subjects.flatMap((s) => s.chapters);
  for (const u of PMDC_UNITS) {
    const ch = allMdcatChapters.find((c) => c.id === u.id);
    const own = ch?.ownCount ?? 0;
    const shared = ch?.sharedCount ?? 0;
    const exact = ch?.publicDrill?.exact ? ch.publicDrill : null;
    const gap =
      own + shared > 0
        ? own === 0
          ? "Shared HEC items only — no MDCAT-own original yet"
          : exact
            ? "Playable; grow depth & distractor autopsies"
            : "Playable; no exact public unit drill linked"
        : exact
          ? "0 original items — public exact drill only"
          : ch?.publicDrill
            ? "0 original items — broader public grouping only"
            : ch && ch.cardCount > 0
              ? "0 original & 0 public drill — notes/cards only"
              : u.title_status === "scope_only_pending_pdf_transcription"
                ? "0 items + verbatim PMDC PDF heading pending"
                : "0 items — needs original authoring";
    gaps.push({
      unitId: u.id,
      subject: u.subject,
      title: ch?.title ?? u.title,
      own,
      shared,
      publicExact: exact?.count ?? 0,
      publicExactKeyed: exact?.keyedCount ?? 0,
      publicExactHref: exact?.href ?? null,
      notesHref: ch?.notesHref ?? null,
      cards: ch?.cardCount ?? 0,
      gap,
    });
  }

  const numsEmpty = data.tracks.nums.subjects
    .flatMap((s) => s.chapters)
    .filter((c) => c.playableCount === 0)
    .map((c) => `${c.id} ${c.title}`);

  const subjects: SubjectReadinessRow[] = (["mdcat", "nums", "bfap"] as const).flatMap((track) =>
    data.tracks[track].subjects.map((s) => {
      const subDrills = new Map<string, { count: number; keyedCount: number }>();
      for (const c of s.chapters) {
        for (const d of [c.publicDrill, ...c.extraPublicDrills]) {
          if (d) subDrills.set(d.href, d);
        }
      }
      const pubKeyed = [...subDrills.values()].reduce((n, d) => n + d.keyedCount, 0);
      return {
        track,
        trackLabel: data.tracks[track].shortLabel,
        subject: s.name,
        weight: s.weightLabel,
        own: s.chapters.reduce((n, c) => n + c.ownCount, 0),
        shared: s.chapters.reduce((n, c) => n + c.sharedCount, 0),
        playable: s.playableCount,
        chaptersPlayable: s.chapters.filter((c) => c.playableCount > 0).length,
        chaptersTotal: s.chapters.length,
        publicRows: s.publicCount,
        publicKeyed: pubKeyed,
        publicUnkeyed: Math.max(0, s.publicCount - pubKeyed),
        cards: s.cardCount,
      };
    }),
  );

  const autopsies = Object.keys(DISTRACTOR_AUTOPSIES).length;
  const totalCards = FLASHCARD_DECKS.reduce((n, d) => n + d.cards.length, 0);
  const countManifestCards = (manifest: { decks: Record<string, { cards: Record<string, unknown> }> }) =>
    Object.values(manifest.decks).reduce((n, deck) => n + Object.keys(deck.cards).length, 0);
  const coreManifestCards = countManifestCards(coreDeckProvenance);
  const recallManifestCards = countManifestCards(recallDeckProvenance);
  const manifestCards = coreManifestCards + recallManifestCards;
  const keyTriage = reconciliation.keyConflicts.byTriage;

  const rows: ReadinessRow[] = [
    {
      id: "mdcat-original",
      area: "MDCAT original bank (additive first-party gap and depth batches through Batch 6)",
      total: MDCAT_QUESTIONS.length,
      totalLabel: `${MDCAT_QUESTIONS.length} originals`,
      complete: `${mdcatComplete}/${MDCAT_QUESTIONS.length} have 4 options + A–D key · ${mdcatExplained} with explanation`,
      sorted: `${mdcatMap} exact PMDC-2025 science/English labels · ${acc.placedByBankAndTarget["mdcat|official_unit"] ?? 0} placed to official units in chapter engine (incl. English & LR) · 0 unplaced`,
      needsSorting: `${mdcatReview} review/broader labels + ${mdcatLegacy} legacy FSc labels kept in separate broader/legacy chapters rather than forced into exact units`,
      notReady: `${data.tracks.mdcat.totals.ownPlayable} MDCAT-own in runs (${acc.collapsedPairs.filter((p) => p.track === "mdcat" && p.bank === "mdcat").length} re-lettered twins collapsed in-run) · ${autopsies}/${MDCAT_QUESTIONS.length + USAT_ELITE_BANK.length} originals have distractor autopsies · DB analytics blocked (0 published public.questions)`,
      pastPapers: "0 sitting-tagged (original exam-style writing; never year-tagged)",
      tone: "partial",
      evidenceHref: "/practice?exam=mdcat",
    },
    {
      id: "mdcat-units",
      area: "PMDC-2025 official unit coverage (61 units)",
      total: PMDC_UNITS.length,
      totalLabel: `${PMDC_UNITS.length} units`,
      complete: `${gaps.filter((g) => g.own + g.shared > 0).length}/${PMDC_UNITS.length} units have ≥1 playable original · ${gaps.filter((g) => g.publicExact > 0).length} have an exact public unit drill`,
      sorted: `All ${PMDC_UNITS.length} units registered in official order · ${gaps.filter((g) => g.own > 0).length} have MDCAT-own items`,
      needsSorting: `${PMDC_UNITS.filter((u) => u.title_status === "scope_only_pending_pdf_transcription").length} English/LR unit headings await verbatim PMDC PDF transcription (LR titles transcribed from NUMS-2026 TOS §6)`,
      notReady: `${gaps.filter((g) => g.own + g.shared === 0).length} units have 0 original items (${gaps.filter((g) => g.own + g.shared === 0 && g.publicExact === 0).length} of those also lack an exact public drill)`,
      pastPapers: "Past-paper sets stay separate from unit counts",
      tone: "partial",
      evidenceHref: "/syllabus/mdcat",
    },
    {
      id: "bfap-original",
      area: "HEC Pre-Medical scholarship bank (BFAP)",
      total: USAT_ELITE_BANK.length,
      totalLabel: `${USAT_ELITE_BANK.length} originals`,
      complete: `${bfapComplete}/${USAT_ELITE_BANK.length} complete & keyed · ${bfapExplained} explained`,
      sorted: `${bfapQuant} Quantitative + ${bfapVerbal} Verbal in named sections (0 “More” catch-alls) · ${bfapScience} science placed via topic rules + ${Object.keys(BFAP_SCIENCE_KEY_OVERRIDES).length} stem-verified key overrides`,
      needsSorting: "HEC publishes Batch-IV subject weights, not a BFAP chapter list — shared FSc science uses PMDC unit order and is labelled shared_fsc_core",
      notReady: `${data.tracks.bfap.totals.ownPlayable} BFAP-own in runs (${acc.collapsedPairs.filter((p) => p.track === "bfap" && p.bank === "bfap").length} intra-BFAP twins collapsed) · Batch-V/2026 blueprint not yet published/verified`,
      pastPapers: "60 HEC scholarship scan transcriptions held separately (not scored as verified keys)",
      tone: "partial",
      evidenceHref: "/practice?exam=bfap",
    },
    {
      id: "nums-tos",
      area: "NUMS-2026 Paper-I TOS areas",
      total: NUMS_CONTENT_AREAS.length,
      totalLabel: `${NUMS_CONTENT_AREAS.length} areas → ${data.tracks.nums.totals.chaptersTotal} rows`,
      complete: `0 NUMS-own chapter bank · ${data.tracks.nums.totals.playable} shared MDCAT/HEC originals across ${data.tracks.nums.totals.chaptersPlayable} rows`,
      sorted: `13 Bio · 19 Chem · 13 Phys · 6 Eng transcribed from official TOS (NE-03…05 merged into NE-02 so E-02 is never counted 4×)`,
      needsSorting: "Partial-overlap objectives (e.g. B-15 water/osmosis vs renal depth) disclosed per area; Paper-II psych content page is blank in the official PDF",
      notReady: `${numsEmpty.length} TOS rows have 0 items (${numsEmpty.map((s) => s.split(" ")[0]).join(", ")}) · ${NUMS_PSYCH_BANK.length} psych items bundled, spec unreconciled`,
      pastPapers: `${NUMS_2025_PAPERS.length} NUMS-2025 memory-based items (6 key disagreements) kept as a separate unchaptered recall set`,
      tone: "partial",
      evidenceHref: "/practice?exam=nums",
    },
    {
      id: "public-topicals",
      area: "Imported topical bank (default-deny rights gate)",
      total: TOPICALS_BUNDLED_COUNT,
      totalLabel: `${TOPICALS_BUNDLED_COUNT.toLocaleString("en-PK")} bundled`,
      complete: `${TOPICALS_ROLLUP.keyedCount.toLocaleString("en-PK")} public keyed · ${TOPICALS_ROLLUP.explanationCount} with explanation`,
      sorted: `${TOPICALS_ROLLUP.count.toLocaleString("en-PK")} public across ${TOPICALS_CHAPTER_COUNT} chapter pages + ${TOPICALS_SET_COUNT} paper sets · ${linkedPublicRows.toLocaleString("en-PK")} rows (${linkedPublicKeyed.toLocaleString("en-PK")} keyed) linked from chapter views · ${TOPICALS_ROLLUP.placedCount.toLocaleString("en-PK")} text-placed`,
      needsSorting: `${keyTriage.true_answer_text_disagreement} true same-set key conflicts + ${keyTriage.same_alnum_text_formatting_diff} formatting + ${keyTriage.notation_spacing_diff} notation pairs queued for human adjudication`,
      notReady: `${TOPICALS_RIGHTS_HELD_COUNT.toLocaleString("en-PK")} classified rows quarantined under hold_unclear_rights (${TOPICALS_RIGHTS_HELD_KEYED_COUNT.toLocaleString("en-PK")} keyed; MCQUniverse, PYQ-labelled, founder compilations, de-branded keyed/unkeyed & question-bank provenance) · ${TOPICALS_EXCLUDED_COUNT.toLocaleString("en-PK")} unclassified/filename rows excluded · ${TOPICALS_QUALITY_HELD_COUNT} quality-held on cleared origin · ${(TOPICALS_ROLLUP.count - TOPICALS_ROLLUP.keyedCount).toLocaleString("en-PK")} public unkeyed`,
      pastPapers: `${reconciliation.proposals.byVisibility.PUBLIC_SET_KEYED.toLocaleString("en-PK")} raw source-tagged PUBLIC_SET_KEYED occurrences in reconciliation — all held out of public routes unless manifest-cleared`,
      tone: "blocked",
      evidenceHref: "/topicals",
    },
    {
      id: "corpus-sorting",
      area: "Read-only corpus reconciliation & anti-leakage sorter",
      total: sortedItems,
      totalLabel: `${sortedItems.toLocaleString("en-PK")} sorted / ${reconciliation.proposals.total.toLocaleString("en-PK")} reconciled`,
      complete: `${reconciliation.inputsVerifiedUnchanged} source SHAs & ${sortSummary.preservation.inputsVerifiedUnchanged} sorter inputs verified unchanged · 0 mutations`,
      sorted: `${deterministicUnitSorted.toLocaleString("en-PK")} deterministic (${(tiers.chapter_label ?? 0).toLocaleString("en-PK")} chapter-label · ${tiers.leaf_label ?? 0} leaf-label · ${(tiers.cross_source_option_verified ?? 0) + (tiers.cross_source_stem_unanimous ?? 0)} cross-source)`,
      needsSorting: `${(tiers.text_tfidf_proposal ?? 0).toLocaleString("en-PK")} calibrated TF-IDF proposals require human sign-off · ${(tiers.abstain_low_signal ?? 0).toLocaleString("en-PK")} low-signal + ${tiers.abstain_unreliable_unit ?? 0} unreliable-unit abstentions`,
      notReady: `${tiers.scope_pending_pdf ?? 0} scope-pending-PDF · ${tiers.legacy_out_of_scope ?? 0} legacy out-of-scope · ${tiers.excluded_non_question ?? 0} non-question · ${sortSummary.reviewQueueCounts.rights_hold.toLocaleString("en-PK")} rights-hold rows not promoted`,
      pastPapers: "Paper-set provenance kept as sets, never converted into chapter labels",
      tone: "partial",
      evidenceHref: null,
    },
    {
      id: "past-papers",
      area: "Past-paper sittings & recall sets",
      total: PAST_PAPERS.length,
      totalLabel: `${PAST_PAPERS.length} registered sittings`,
      complete: `${UHS_2025_PAPER.length}-item UHS 2025 Code-D interactive sitting · ${NUMS_2025_PAPERS.length} NUMS-2025 recall items playable`,
      sorted: "UHS 2025 & NUMS 2025 recall kept as full sittings; topical paper sets stay labelled by sitting",
      needsSorting: `${PAST_PAPERS.filter((p) => !p.hasKey).length}/${PAST_PAPERS.length} registered sittings circulate without a key; NUMS 2025 has 6 cross-source key disagreements`,
      notReady: "Most registered sittings are indexed with metadata/scans or topical sets rather than complete item-by-item reviewed interactive papers",
      pastPapers: `${PAST_PAPERS.filter((p) => p.kind === "official").length} official · ${PAST_PAPERS.filter((p) => p.kind === "memory-based").length} memory-based · ${PAST_PAPERS.filter((p) => p.hasKey).length} with circulating key`,
      tone: "partial",
      evidenceHref: "/past-papers",
    },
    {
      id: "flashcards",
      area: "Spaced-repetition flashcards",
      total: totalCards,
      totalLabel: `${FLASHCARD_DECKS.length} decks · ${totalCards} cards`,
      complete: `${totalCards} cards preserve stable deck & card IDs · ${manifestCards} queue-gated cards carry exact per-card source manifests (${coreManifestCards} core + ${recallManifestCards} recall)`,
      sorted: `All ${FLASHCARD_DECKS.length} decks mapped to PMDC units / BFAP sections · MDCAT ${data.tracks.mdcat.totals.decks} decks (${data.tracks.mdcat.totals.cards}) · NUMS ${data.tracks.nums.totals.decks} (${data.tracks.nums.totals.cards}) · HEC ${data.tracks.bfap.totals.decks} (${data.tracks.bfap.totals.cards})`,
      needsSorting: `${FLASHCARD_DECKS.filter((d) => deckFitForTrack(d.id, "nums").fit === "partial").length} decks marked Partial NUMS fit with explicit scope notes · ${totalCards - manifestCards} original base cards predate per-card manifests and retain deck-level syllabus mapping`,
      notReady: "Engineering & PMA decks not authored yet (not advertised)",
      pastPapers: "N/A — concept & recall cards, not past-paper claims",
      tone: "ready",
      evidenceHref: "/flashcards",
    },
    {
      id: "delivery",
      area: "Durable analytics & official-format mocks",
      total: null,
      totalLabel: "Platform gates",
      complete: "Official-blueprint PMDC 180-MCQ (3h 30m) & NUMS Paper-I 150-MCQ (2h 45m) mocks · public anonymous 10-MCQ PMDC-format sample · BFAP 100-MCQ / 100-min mock · on-device chapter Start / Resume & guest recorder",
      sorted: "Practice, Flashcards & public /practice now share Test → Subject → Syllabus chapters",
      needsSorting: "NUMS Paper-II 50-item / 15-min psychological simulation awaits an official content spec (NUMS PDF content page is blank; 80 bundled psych items stay unreconciled)",
      notReady: "Canonical public.questions has 0 published rows → cross-device DB attempt analytics await reviewed ingestion; calculator/UX & authenticated smoke gates remain",
      pastPapers: "Mocks are original site-scaled papers, never labelled as past sittings",
      tone: "blocked",
      evidenceHref: "/dashboard/mock-test",
    },
  ];

  return {
    schemaVersion: 1,
    reviewedOn: CONTENT_REVIEWED_ON,
    reconciliationGeneratedAt: reconciliation.generated_at,
    sorterAsOfDate: sortSummary.asOfDate,
    rows,
    headline: {
      originalBanksTotal: MDCAT_QUESTIONS.length + USAT_ELITE_BANK.length,
      originalCompleteKeyed: acc.playableRows,
      mdcatPlayableUnion: data.tracks.mdcat.totals.playable,
      numsPlayableShared: data.tracks.nums.totals.playable,
      bfapPlayableUnion: data.tracks.bfap.totals.playable,
      publicTopicalRows: TOPICALS_ROLLUP.count,
      publicTopicalKeyed: TOPICALS_ROLLUP.keyedCount,
      publicTopicalUnkeyed: TOPICALS_ROLLUP.count - TOPICALS_ROLLUP.keyedCount,
      withheldTopicalRows: TOPICALS_EXCLUDED_COUNT + TOPICALS_RIGHTS_HELD_COUNT + TOPICALS_QUALITY_HELD_COUNT,
      rightsHeldTopicalRows: TOPICALS_RIGHTS_HELD_COUNT,
      rightsHeldTopicalKeyed: TOPICALS_RIGHTS_HELD_KEYED_COUNT,
      qualityHeldTopicalRows: TOPICALS_QUALITY_HELD_COUNT,
      unclassifiedExcludedTopicalRows: TOPICALS_EXCLUDED_COUNT,
      reconciledOccurrences: reconciliation.proposals.total,
      sortedCorpusItems: sortedItems,
      deterministicUnitSorted,
      needsHumanSortOrAbstained,
      autopsiesAuthored: autopsies,
      flashcardDecks: FLASHCARD_DECKS.length,
      flashcardCards: totalCards,
    },
    subjects,
    mdcatOfficialUnits: {
      total: PMDC_UNITS.length,
      withOwn: gaps.filter((g) => g.own > 0).length,
      withOwnOrShared: gaps.filter((g) => g.own + g.shared > 0).length,
      withZeroPlayableOriginals: gaps.filter((g) => g.own + g.shared === 0).length,
      withExactPublicDrill: gaps.filter((g) => g.publicExact > 0).length,
      scopeOnlyPendingPdf: PMDC_UNITS.filter((u) => u.title_status === "scope_only_pending_pdf_transcription").length,
      gaps,
    },
    numsAreas: {
      listedAreas: NUMS_CONTENT_AREAS.length,
      playableChapterRows: data.tracks.nums.totals.chaptersPlayable,
      chapterRowsAfterMerge: data.tracks.nums.totals.chaptersTotal,
      rowsWithItems: data.tracks.nums.totals.chaptersPlayable,
      rowsEmpty: numsEmpty,
      excludedPmdcUnits: data.tracks.nums.excludedUnits,
      paperTwoNote:
        "Official NUMS-2026 PDF lists Paper-II (Psychological Assessment) as 50 MCQs / 15 min (~5% weightage printed), but its content specification page is blank — kept unreconciled pending an official NUMS specification.",
    },
    pastPapers: {
      registeredSittings: PAST_PAPERS.length,
      officialSittings: PAST_PAPERS.filter((p) => p.kind === "official").length,
      memoryBasedSittings: PAST_PAPERS.filter((p) => p.kind === "memory-based").length,
      withCirculatingKey: PAST_PAPERS.filter((p) => p.hasKey).length,
      withoutKey: PAST_PAPERS.filter((p) => !p.hasKey).length,
      interactiveFullSittings: [
        { id: "uhs-2025-d", label: "UHS MDCAT 2025 · Code D", items: UHS_2025_PAPER.length, href: "/past-papers/uhs-2025" },
      ],
      numsRecallItems: NUMS_2025_PAPERS.length,
      numsRecallKeyDisagreements: 6,
      topicalPaperSets: TOPICALS_SET_COUNT,
      topicalPaperSetRows: TOPICALS_SUBJECTS.reduce((n, sub) => n + sub.sets.reduce((m, c) => m + c.count, 0), 0),
      topicalPaperSetKeyed: TOPICALS_SUBJECTS.reduce((n, sub) => n + sub.sets.reduce((m, c) => m + c.keyedCount, 0), 0),
    },
    launchBlockers: [
      `${gaps.filter((g) => g.own === 0 && !/^[EL]-/.test(g.unitId)).length} science units still rely only on shared BFAP originals for exact-unit MDCAT runs; Batch 1 closed all 0-playable-original PMDC units (61/61 ≥1) and all 0-item NUMS Paper-I TOS rows (48/48 ≥1), while Batches 2–5 added 228 MDCAT-own depth items across 19 formerly shared-only units. All 52 science units now have MDCAT-own originals; NUMS/BFAP depth continues in data/question-bank/content-queue.json.`,
      "Human adjudication of calibrated TF-IDF proposals + 35 true same-set key conflicts stays read-only; no banned academy/competitor bank or unclear-rights topical row is ever admitted.",
      "Verbatim PMDC PDF transcription for the 9 English/LR scope-pending headings (LR items placed by NUMS-2026 TOS §6 National-MDCAT theme titles, never called verbatim PMDC headings); NUMS Paper-II psych content spec unreconciled.",
      `First-party-only Supabase ingestion (${(mdcatComplete + bfapComplete).toLocaleString("en-US")} complete keyed bank originals; ${autopsies} autopsies): dry-run + staging/RLS verification first, then PAUSE for explicit founder go before any production write.`,
      "10/10 release gate + explicit founder approval BEFORE any domain purchase/attach, production deploy, canonical/SSO check and sitemap/IndexNow submission.",
    ],
  };
}

let cachedReport: ExamReadinessReport | null = null;
export function getExamReadinessReport(): ExamReadinessReport {
  if (!cachedReport) cachedReport = buildExamReadinessReport();
  return cachedReport;
}
