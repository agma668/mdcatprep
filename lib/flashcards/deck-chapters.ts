/**
 * Flashcard deck ↔ syllabus-chapter metadata (pure; no review-state or bank imports).
 *
 * Why: the deck grid used to treat `tests` as the only axis, which hid every shared
 * FSc science deck from BFAP Pre-Medical students and showed PMDC-only material to
 * NUMS students without warning. Every deck declares the PMDC units it actually
 * spans (checked against card-level provenance), whether NUMS-2026 covers all or
 * part of it, and which BFAP section it serves. Card IDs and `tests` stay stable.
 */

import type { ExamTrackId } from "../exam-overlap.ts";
import { pmdcUnit } from "../pmdc-curriculum.ts";

export type DeckTrackFit = "own" | "shared" | "partial" | "no";

export type DeckChapterMeta = {
  deckId: string;
  /** PMDC-2025 unit ids covered by at least one card, in official order. */
  unitIds: readonly string[];
  /** Primary chapter anchor (exact unit, or first unit for a revision deck). */
  primaryUnitId: string | null;
  /** BFAP section label when this deck belongs to BFAP's own set. */
  bfapSection?: "Quantitative" | "Verbal" | "Biology" | "Chemistry" | "Physics";
  label: string;
  nums: Exclude<DeckTrackFit, "own" | "shared"> | "yes";
  numsNote?: string;
  bfap: "own" | "shared" | "no";
  bfapNote?: string;
};

export const DECK_CHAPTER_META: readonly DeckChapterMeta[] = [
  {
    deckId: "usat-m-core",
    unitIds: [],
    primaryUnitId: null,
    bfapSection: "Quantitative",
    label: "Quantitative formulas & paper facts",
    nums: "no",
    bfap: "own",
    bfapNote: "17 quantitative formula cards + 9 rapid science/paper facts + Batch-IV blueprint.",
  },
  {
    deckId: "usat-m-vocab",
    unitIds: [],
    primaryUnitId: null,
    bfapSection: "Verbal",
    label: "Verbal synonyms, antonyms & analogies",
    nums: "no",
    bfap: "own",
  },
  {
    deckId: "hec-pre-med-chem",
    unitIds: ["C-01", "C-02", "C-03", "C-06", "C-08", "C-09", "C-10", "C-11", "C-13"],
    primaryUnitId: "C-01",
    bfapSection: "Chemistry",
    label: "HEC Pre-Medical Chemistry rapid recall",
    nums: "yes",
    bfap: "own",
  },
  {
    deckId: "hec-pre-med-bio",
    unitIds: ["B-02", "B-04", "B-05", "B-06", "B-08", "B-09", "B-10", "B-11", "B-15"],
    primaryUnitId: "B-02",
    bfapSection: "Biology",
    label: "HEC Pre-Medical Biology rapid recall",
    nums: "partial",
    numsNote: "Most cards match shared FSc units; the morula/blastula/gastrula embryology card extends NB-11's human-reproduction focus for BFAP.",
    bfap: "own",
  },
  {
    deckId: "hec-pre-med-phys",
    unitIds: ["P-06", "P-09", "P-10", "P-13"],
    primaryUnitId: "P-06",
    bfapSection: "Physics",
    label: "HEC Pre-Medical Physics rapid recall",
    nums: "partial",
    numsNote: "Waves, current instruments, magnetism and logic gates are shared; the SI base-quantity card is BFAP measurement revision outside NUMS's 13 standalone Physics areas.",
    bfap: "own",
  },
  {
    deckId: "physics-atomic-nuclear",
    unitIds: ["P-14", "P-15", "P-16"],
    primaryUnitId: "P-14",
    label: "P-14 Modern Physics · P-15 Atomic Spectra · P-16 Nuclear Physics",
    nums: "yes",
    bfap: "shared",
  },
  {
    deckId: "nums-shared-fsc-bio",
    unitIds: ["B-03", "B-07", "B-10", "B-11"],
    primaryUnitId: "B-03",
    label: "Shared FSc Biology — independently checked NUMS-informed concepts",
    nums: "yes",
    numsNote: "Original FSc rewrites of independently checked memory-based concepts; not an official NUMS paper or key.",
    bfap: "shared",
  },
  {
    deckId: "nums-shared-fsc-chem",
    unitIds: ["C-01", "C-04", "C-10", "C-14", "C-18"],
    primaryUnitId: "C-01",
    label: "Shared FSc Chemistry — independently checked NUMS-informed concepts",
    nums: "yes",
    numsNote: "Original FSc rewrites of independently checked memory-based concepts; not an official NUMS paper or key.",
    bfap: "shared",
  },
  {
    deckId: "nums-shared-fsc-physics",
    unitIds: ["P-02", "P-03", "P-06", "P-09", "P-10"],
    primaryUnitId: "P-02",
    label: "Shared FSc Physics — independently checked NUMS-informed concepts",
    nums: "yes",
    numsNote: "Original FSc rewrites of independently checked memory-based concepts; not an official NUMS paper or key.",
    bfap: "shared",
  },
  {
    deckId: "bio-cell",
    unitIds: ["B-04"],
    primaryUnitId: "B-04",
    label: "B-04 · Cell Structure and Function",
    nums: "yes",
    bfap: "shared",
  },
  {
    deckId: "bio-molecules",
    unitIds: ["B-03", "B-06"],
    primaryUnitId: "B-03",
    label: "B-03 Biological Molecules · B-06 Enzymes",
    nums: "yes",
    bfap: "shared",
  },
  {
    deckId: "bio-physiology",
    unitIds: ["B-05", "B-08", "B-09", "B-11", "B-13", "B-14", "B-15"],
    primaryUnitId: "B-11",
    label: "Human physiology (B-05 · B-08 · B-09 · B-11 · B-13 · B-14 · B-15)",
    nums: "partial",
    numsNote: "NUMS area 9 covers circulation, respiration, digestion and plant osmosis; nephron/ADH excretion cards are PMDC/BFAP depth.",
    bfap: "shared",
  },
  {
    deckId: "bio-genetics",
    unitIds: ["B-04", "B-10"],
    primaryUnitId: "B-10",
    label: "B-10 Inheritance · B-04 cell division",
    nums: "yes",
    bfap: "shared",
  },
  {
    deckId: "bio-bioenergetics-immunity",
    unitIds: ["B-01", "B-02", "B-12", "B-15", "B-16"],
    primaryUnitId: "B-02",
    label: "B-02 Bioenergetics · B-01 · B-12 · B-15 · B-16",
    nums: "partial",
    numsNote: "Photosynthesis/respiration, viruses, immunity and plant osmosis are in NUMS; B-16 biotechnology cards are MDCAT/BFAP only.",
    bfap: "shared",
  },
  {
    deckId: "chem-foundation",
    unitIds: ["C-02", "C-10", "C-11", "C-12"],
    primaryUnitId: "C-02",
    label: "C-02 Atomic Structure · C-10 Bonding · C-11/C-12 Blocks",
    nums: "yes",
    bfap: "shared",
  },
  {
    deckId: "chem-reactions",
    unitIds: ["C-06", "C-07", "C-08", "C-09", "C-14", "C-20"],
    primaryUnitId: "C-08",
    label: "Physical chemistry & industrial processes (C-06…C-09 · C-14 · C-20)",
    nums: "partial",
    numsNote: "Haber/Contact process catalyst cards belong to C-20 Industrial Chemistry, which NUMS's 19-area list omits.",
    bfap: "shared",
  },
  {
    deckId: "chem-organic",
    unitIds: ["C-13", "C-14", "C-15", "C-16", "C-17", "C-18", "C-19"],
    primaryUnitId: "C-13",
    label: "Organic sequence (C-13…C-19)",
    nums: "yes",
    bfap: "shared",
  },
  {
    deckId: "physics-motion",
    unitIds: ["P-01", "P-02", "P-03", "P-04", "P-05"],
    primaryUnitId: "P-02",
    label: "Mechanics (P-01…P-05)",
    nums: "partial",
    numsNote: "Force, work-energy and circular motion match NUMS NP-01…NP-03; vector-product, torque and fluid-pressure cards support PMDC P-01/P-05.",
    bfap: "shared",
  },
  {
    deckId: "physics-vectors-ac",
    unitIds: ["P-01", "P-12"],
    primaryUnitId: "P-01",
    label: "P-01 Vectors & Equilibrium · P-12 Alternating Current",
    nums: "no",
    numsNote: "Neither P-01 nor P-12 is a standalone NUMS-2026 content area (vectors remain a mechanics prerequisite).",
    bfap: "shared",
  },
  {
    deckId: "physics-waves-electricity",
    unitIds: ["P-06", "P-07", "P-09", "P-10", "P-11", "P-12", "P-14", "P-15", "P-16"],
    primaryUnitId: "P-06",
    label: "Waves, electricity & modern physics (P-06…P-16)",
    nums: "partial",
    numsNote: "Most cards match NUMS waves, current, magnetism, induction and modern physics; the transformer/AC card is PMDC P-12.",
    bfap: "shared",
  },
  {
    deckId: "eng-vocab",
    unitIds: ["E-02"],
    primaryUnitId: "E-02",
    label: "E-02 Grammar & lexis — high-frequency vocabulary",
    nums: "yes",
    bfap: "shared",
    bfapNote: "Supports HEC Pre-Medical Verbal alongside the dedicated synonym/antonym deck.",
  },
  {
    deckId: "english-grammar-vocab",
    unitIds: ["E-02"],
    primaryUnitId: "E-02",
    label: "E-02 Grammar, tenses & usage",
    nums: "yes",
    bfap: "shared",
    bfapNote: "Sentence correction and usage practice for HEC Verbal.",
  },
];

const META_BY_DECK = new Map(DECK_CHAPTER_META.map((m) => [m.deckId, m]));

export function deckChapterMeta(deckId: string): DeckChapterMeta | null {
  return META_BY_DECK.get(deckId) ?? null;
}

export type DeckTrackInfo = {
  eligible: boolean;
  fit: DeckTrackFit;
  note: string | null;
  overlaps: ExamTrackId[];
};

/** How one deck serves one exam track — never silently dropping shared FSc decks. */
export function deckFitForTrack(deckId: string, track: ExamTrackId): DeckTrackInfo {
  const meta = META_BY_DECK.get(deckId);
  if (!meta) return { eligible: true, fit: "shared", note: null, overlaps: ["mdcat", "nums", "bfap"] };
  // A BFAP-authored science deck may serve MDCAT only when every mapped unit is
  // shared core (`nums: yes`). Partial decks stay visible to NUMS with their exact
  // scope note, but are not presented to MDCAT as whole-deck syllabus matches.
  const mdcatEligible = meta.bfap !== "own" || (meta.unitIds.length > 0 && meta.nums === "yes");
  const numsEligible = meta.nums !== "no";
  const bfapEligible = meta.bfap !== "no";
  const overlaps: ExamTrackId[] = [
    ...(mdcatEligible ? (["mdcat"] as const) : []),
    ...(numsEligible ? (["nums"] as const) : []),
    ...(bfapEligible ? (["bfap"] as const) : []),
  ];
  if (track === "mdcat") {
    if (!mdcatEligible) return { eligible: false, fit: "no", note: null, overlaps };
    return {
      eligible: true,
      fit: meta.bfap === "own" || meta.unitIds.length > 1 ? "shared" : "own",
      note:
        meta.bfap === "own"
          ? "Authored as HEC Pre-Medical rapid recall; every mapped unit is shared PMDC core."
          : null,
      overlaps,
    };
  }
  if (track === "nums") {
    return {
      eligible: numsEligible,
      fit: meta.nums === "yes" ? "shared" : meta.nums === "partial" ? "partial" : "no",
      note: meta.numsNote ?? null,
      overlaps,
    };
  }
  return {
    eligible: bfapEligible,
    fit: meta.bfap === "own" ? "own" : meta.bfap === "shared" ? "shared" : "no",
    note: meta.bfapNote ?? null,
    overlaps,
  };
}

export type DeckChapterGroup = {
  key: string;
  subject: string;
  title: string;
  unitIds: readonly string[];
  notesHref: string | null;
  multiChapter: boolean;
  deckIds: string[];
};

/**
 * Group eligible decks inside one subject: exact single-unit decks sit under that
 * official chapter; multi-chapter revision decks sit in one honest trailing group
 * so cards are never counted twice across chapters.
 */
export function groupDecksForTrack<T extends { id: string; subject: string }>(
  decks: readonly T[],
  track: ExamTrackId,
  notesHrefFor: (unitId: string) => string | null,
): { byDeckId: Map<string, DeckTrackInfo & { meta: DeckChapterMeta | null }>; groups: DeckChapterGroup[] } {
  const byDeckId = new Map<string, DeckTrackInfo & { meta: DeckChapterMeta | null }>();
  const single = new Map<string, string[]>();
  const multi = new Map<string, string[]>();

  for (const deck of decks) {
    const fit = deckFitForTrack(deck.id, track);
    const meta = deckChapterMeta(deck.id);
    byDeckId.set(deck.id, { ...fit, meta });
    if (!fit.eligible) continue;
    if (track === "bfap" && meta?.bfap === "own" && meta.bfapSection) {
      const key = `bfap-section:${meta.bfapSection}`;
      single.set(key, [...(single.get(key) ?? []), deck.id]);
    } else if (meta?.primaryUnitId && meta.unitIds.length === 1) {
      single.set(`unit:${meta.primaryUnitId}`, [...(single.get(`unit:${meta.primaryUnitId}`) ?? []), deck.id]);
    } else {
      const subj = deckSubjectForTrack(deck, track);
      multi.set(subj, [...(multi.get(subj) ?? []), deck.id]);
    }
  }

  const groups: DeckChapterGroup[] = [];
  for (const [key, deckIds] of single) {
    const firstMeta = deckChapterMeta(deckIds[0]);
    const firstDeck = decks.find((d) => d.id === deckIds[0])!;
    if (key.startsWith("unit:")) {
      const unitId = key.slice(5);
      const unit = pmdcUnit(unitId);
      groups.push({
        key,
        subject: deckSubjectForTrack(firstDeck, track),
        title: unit ? `${unit.id} · ${unit.title}` : firstMeta?.label ?? key,
        unitIds: [unitId],
        notesHref: notesHrefFor(unitId),
        multiChapter: false,
        deckIds,
      });
    } else {
      groups.push({
        key,
        subject: deckSubjectForTrack(firstDeck, track),
        title: `${firstMeta?.bfapSection ?? deckSubjectForTrack(firstDeck, track)} — HEC Pre-Medical deck`,
        unitIds: firstMeta?.unitIds ?? [],
        notesHref: null,
        multiChapter: false,
        deckIds,
      });
    }
  }
  for (const [subject, deckIds] of multi) {
    const unitIds = [...new Set(deckIds.flatMap((id) => deckChapterMeta(id)?.unitIds ?? []))];
    groups.push({
      key: `multi:${track}:${subject}`,
      subject,
      title: track === "nums" ? `Cross-chapter revision (check NUMS notes)` : `Cross-chapter ${subject} revision`,
      unitIds,
      notesHref: unitIds.map(notesHrefFor).find((h): h is string => Boolean(h)) ?? null,
      multiChapter: true,
      deckIds,
    });
  }
  // Official unit order first, then BFAP sections / multi-chapter revision groups.
  groups.sort((a, b) => {
    if (a.subject !== b.subject) {
      const order = TRACK_SUBJECT_ORDER[track];
      const ai = order.indexOf(a.subject);
      const bi = order.indexOf(b.subject);
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi) || a.subject.localeCompare(b.subject);
    }
    if (a.multiChapter !== b.multiChapter) return a.multiChapter ? 1 : -1;
    const au = a.unitIds[0] ? pmdcUnit(a.unitIds[0])?.unit ?? 999 : 998;
    const bu = b.unitIds[0] ? pmdcUnit(b.unitIds[0])?.unit ?? 999 : 998;
    return au - bu || a.title.localeCompare(b.title);
  });
  return { byDeckId, groups };
}

export const TRACK_SUBJECT_ORDER: Record<ExamTrackId, readonly string[]> = {
  mdcat: ["Biology", "Chemistry", "Physics", "English"],
  nums: ["Biology", "Chemistry", "Physics", "English"],
  bfap: ["Biology", "Chemistry", "Physics", "Verbal", "Quantitative"],
};

/** Exam-facing subject tab for a deck (HEC Quant & Verbal use the paper's section names). */
export function deckSubjectForTrack(deck: { id: string; subject: string }, track: ExamTrackId): string {
  if (track !== "bfap") return deck.subject;
  const meta = META_BY_DECK.get(deck.id);
  if (meta?.bfapSection) return meta.bfapSection;
  if (deck.subject === "English") return "Verbal";
  if (deck.subject === "Mathematics") return "Quantitative";
  return deck.subject;
}

/** Decks ineligible for a track, with the reason they are held back (never silent). */
export function ineligibleDeckReason(deckId: string, track: ExamTrackId): string | null {
  if (deckFitForTrack(deckId, track).eligible) return null;
  const meta = META_BY_DECK.get(deckId);
  if (track === "nums") return meta?.numsNote ?? "Not part of the NUMS-2026 Paper-I TOS.";
  if (meta?.bfap === "own" && meta.unitIds.length > 0 && meta.nums === "partial") {
    return `HEC Pre-Medical ${meta.bfapSection} deck — includes BFAP-specific extras beyond a whole-deck PMDC MDCAT match.`;
  }
  return meta?.bfapSection
    ? `HEC Pre-Medical ${meta.bfapSection} deck — not part of PMDC MDCAT.`
    : "Not mapped to this exam's syllabus.";
}
