import "server-only";

/**
 * Server seam over lib/exam-chapters-core.ts: classifies the real bundled banks,
 * attaches public topical drills, deep notes anchors, flashcard decks and the
 * NUMS 2025 recall set, and resolves playable runs for /practice/session.
 * No bank row, key, option or stored label is modified.
 */

import { MDCAT_QUESTIONS } from "./mdcat.ts";
import { USAT_ELITE_BANK } from "./usat-comprehensive-bank.ts";
import { NUMS_2025_PAPERS } from "./nums-2025-paper.ts";
import { deriveUsatDrill } from "./usat-drill.ts";
import {
  lookupPmdcLabel,
  pmdcSubject,
  type PmdcLabelMapping,
} from "./pmdc-curriculum.ts";
import { MDCAT_TAXONOMY, taxonomyChapterForTopic } from "./mdcat-topics.ts";
import {
  topicalChapterForUnit,
  topicalSubject,
  topicSlug,
  type TopicChapter,
} from "./topicals.ts";
import { FLASHCARD_DECKS } from "./flashcards/flashcards-data.ts";
import { DECK_CHAPTER_META, deckFitForTrack } from "./flashcards/deck-chapters.ts";
import { BFAP_FSC_EXTRA_CHAPTERS, bfapScienceTarget, type ExamTrackId } from "./exam-overlap.ts";
import {
  buildExamCatalogs,
  isCompleteKeyedShape,
  isExamMetaStem,
  optionTextForLetter,
  optionsSignature,
  runFingerprint,
  selectChapterPool,
  type CatalogBuildResult,
  type ChapterRunPlan,
  type ClassifiedOriginalRow,
  type PublicDrillSummary,
} from "./exam-chapters-core.ts";
import { LR_KEY_THEME_OVERRIDES, LR_TOPIC_TO_THEME } from "./lr-themes.ts";
import type { QuestionLike, QuizQuestion } from "./questions.ts";

// Mirrors toQuizQuestion field defaults without pulling Next-style extensionless
// ./sci resolution into plain `node --test` (same pattern as bundled-practice.test.ts).
function toSessionQuestion(q: QuestionLike): QuizQuestion {
  return {
    id: typeof q.id === "string" ? q.id : undefined,
    key: typeof q.key === "string" ? q.key : undefined,
    subject: q.subject ?? "",
    topic: q.topic ?? null,
    question_text: q.question_text ?? "",
    option_a: q.option_a ?? "",
    option_b: q.option_b ?? "",
    option_c: q.option_c ?? null,
    option_d: q.option_d ?? null,
    correct_answer: q.correct_answer ?? "",
    explanation: q.explanation ?? null,
    difficulty: q.difficulty ?? null,
    college: q.college ?? null,
    past_paper_exam: q.past_paper_exam ?? null,
    past_paper_year: q.past_paper_year ?? null,
    past_paper_section: q.past_paper_section ?? null,
  };
}

export type {
  ChapterEntry,
  ChapterRunPlan,
  ExamTrackCatalog,
  ExamTrackId,
  SubjectCatalog,
} from "./exam-chapters-core.ts";

const LR_GROUPING_THEMES: Record<string, string> = {
  "Verbal Reasoning": "related themes LR-01 Critical Thinking · LR-03 Logical Deduction · LR-06 Cause & Effect",
  "Non-Verbal Reasoning": "related theme LR-02 Letter & Symbol Series",
  "Analytical Reasoning": "related themes LR-04 Logical Problems · LR-05 Course of Action",
};

function publicSummary(
  subjectSlug: string,
  chapter: TopicChapter,
  exact: boolean,
): PublicDrillSummary {
  return {
    href: `/topicals/${subjectSlug}/${chapter.slug}`,
    title: chapter.title,
    count: chapter.count,
    keyedCount: chapter.keyedCount,
    exact,
  };
}

function publicDrillForUnit(unitId: string): PublicDrillSummary | null {
  const unitSubject = unitId.startsWith("B-")
    ? "biology"
    : unitId.startsWith("C-")
      ? "chemistry"
      : unitId.startsWith("P-")
        ? "physics"
        : unitId.startsWith("E-")
          ? "english"
          : null;
  if (!unitSubject) return null;
  const hit = topicalChapterForUnit(unitSubject, unitId);
  if (!hit || hit.chapter.count === 0) return null;
  return publicSummary(hit.subject.slug, hit.chapter, hit.exact);
}

function publicDrillForGrouping(subject: string, chapterTitle: string): PublicDrillSummary | null {
  const subj = pmdcSubject(subject);
  const slug = subj?.slug ?? topicSlug(subject);
  const topical = topicalSubject(slug);
  if (!topical) return null;
  const wanted = topicSlug(chapterTitle.replace(/\s*\(Elasticity — legacy\)\s*$/i, ""));
  const chapter = topical.chapters.find(
    (c) =>
      c.curriculumStatus !== "set" &&
      (topicSlug(c.title) === topicSlug(chapterTitle) || c.slug === wanted),
  );
  return chapter && chapter.count > 0 ? publicSummary(topical.slug, chapter, false) : null;
}

function classifyMdcatRow(q: (typeof MDCAT_QUESTIONS)[number]): ClassifiedOriginalRow {
  const mapping: PmdcLabelMapping | null = lookupPmdcLabel(q.subject, q.topic);
  const chapterName = taxonomyChapterForTopic(q.subject, q.topic) ?? q.topic;
  const disposition = mapping?.disposition;
  const unitId = mapping?.unit_id ?? null;
  let target: string;
  let targetKind: ClassifiedOriginalRow["targetKind"];
  let groupingChapter: string | undefined;

  if (q.subject === "Biology" && q.topic === "Ecology") {
    target = "fsc:fsc-bio-ecology";
    targetKind = "fsc_extra";
  } else if (q.subject === "Physics" && q.topic === "Measurement") {
    target = "fsc:fsc-phy-measurements";
    targetKind = "fsc_extra";
  } else if (q.subject === "English" && unitId) {
    // E-01/E-02/E-03 are broad official skill areas; all English topics stay visible under them.
    target = `unit:${unitId}`;
    targetKind = "official_unit";
  } else if (q.subject === "Logical Reasoning" && (LR_KEY_THEME_OVERRIDES[q.key] ?? LR_TOPIC_TO_THEME[q.topic])) {
    target = `unit:${LR_KEY_THEME_OVERRIDES[q.key] ?? LR_TOPIC_TO_THEME[q.topic]}`;
    targetKind = "official_unit";
  } else if (disposition === "map" && unitId) {
    target = `unit:${unitId}`;
    targetKind = "official_unit";
  } else {
    target = `group:${q.subject}:${chapterName}`;
    targetKind = disposition === "legacy" ? "legacy_grouping" : "broader_grouping";
    groupingChapter = chapterName;
  }

  const answer = String(q.correct_answer ?? "").trim();
  return {
    key: q.key,
    bank: "mdcat",
    subject: q.subject,
    topic: q.topic,
    stem: q.question_text,
    answer,
    correctOptionText: optionTextForLetter(q, answer),
    optionsSig: optionsSignature(q),
    playable: isCompleteKeyedShape(q),
    examMeta: isExamMetaStem(q.question_text),
    target,
    targetKind,
    groupingChapter,
    disposition: disposition ?? "hold",
    primaryUnitId: unitId,
  };
}

function classifyBfapRows(bank: typeof USAT_ELITE_BANK): ClassifiedOriginalRow[] {
  const drill = deriveUsatDrill(bank);
  const sectionBySubjectTopic = new Map<string, string>();
  for (const [subject, sections] of Object.entries(drill)) {
    if (subject !== "Quantitative" && subject !== "Verbal") continue;
    for (const sec of sections) {
      for (const topic of sec.topics) {
        sectionBySubjectTopic.set(`${subject}|${topic.toLowerCase()}`, `bfap-group:${subject}:${sec.name}`);
      }
    }
  }

  return bank.map((q) => {
    const topic = typeof q.topic === "string" ? q.topic.replace(/\\(["'])/g, "$1") : "";
    let target = "";
    let targetKind: ClassifiedOriginalRow["targetKind"];
    if (q.subject === "Quantitative" || q.subject === "Verbal") {
      target = sectionBySubjectTopic.get(`${q.subject}|${topic.toLowerCase()}`) ?? "";
      targetKind = "bfap_section";
    } else {
      const sciTarget = bfapScienceTarget(q.subject, topic, q.key);
      if (sciTarget) target = sciTarget.startsWith("fsc-") ? `fsc:${sciTarget}` : `unit:${sciTarget}`;
      targetKind = target.startsWith("fsc:") ? "fsc_extra" : target ? "official_unit" : "broader_grouping";
    }
    const answer = String(q.correct_answer ?? "").trim();
    return {
      key: q.key,
      bank: "bfap",
      subject: q.subject,
      topic,
      stem: q.question_text,
      answer,
      correctOptionText: optionTextForLetter(q, answer),
    optionsSig: optionsSignature(q),
      playable: isCompleteKeyedShape(q),
      examMeta: isExamMetaStem(q.question_text),
      target,
      targetKind,
      primaryUnitId: target.startsWith("unit:") ? target.slice(5) : null,
    };
  });
}

function buildCatalog(): CatalogBuildResult & {
  questionByKey: Map<string, QuizQuestion>;
  bankByKey: Map<string, "mdcat" | "bfap">;
  classifiedRows: ClassifiedOriginalRow[];
  numsRecall: { total: number; playable: number; bySubject: Record<string, number>; questions: QuizQuestion[] };
} {
  const mdcatRows = MDCAT_QUESTIONS.map(classifyMdcatRow);
  const bfapRows = classifyBfapRows(USAT_ELITE_BANK);
  const rows = [...mdcatRows, ...bfapRows];

  const decks = FLASHCARD_DECKS.map((d) => {
    const meta = DECK_CHAPTER_META.find((m) => m.deckId === d.id);
    return {
      id: d.id,
      subject: d.subject,
      cardCount: d.cards.length,
      unitIds: meta?.unitIds ?? [],
      primaryUnitId: meta?.primaryUnitId ?? null,
      bfapSection: meta?.bfapSection,
      nums: meta?.nums ?? ("yes" as const),
      bfap: meta?.bfap ?? ("shared" as const),
      eligibleTracks: (["mdcat", "nums", "bfap"] as const).filter(
        (track) => deckFitForTrack(d.id, track).eligible,
      ),
    };
  });

  const recallQuestions = NUMS_2025_PAPERS.filter(isCompleteKeyedShape).map((q) => ({
    ...toSessionQuestion(q),
    topic: q.subject,
    past_paper_exam: "NUMS 2025 (memory-based recall)",
    past_paper_year: null,
    past_paper_section: q.subject,
  }));
  const recallBySubject: Record<string, number> = {};
  for (const q of recallQuestions) recallBySubject[q.subject] = (recallBySubject[q.subject] ?? 0) + 1;

  const built = buildExamCatalogs(
    {
      rows,
      decks,
      publicDrillForUnit,
      publicDrillForGrouping,
      numsRecallBySubject: recallBySubject,
      numsRecallTotal: recallQuestions.length,
    },
    { fscExtras: BFAP_FSC_EXTRA_CHAPTERS, lrGroupingThemes: LR_GROUPING_THEMES },
  );

  const questionByKey = new Map<string, QuizQuestion>();
  const bankByKey = new Map<string, "mdcat" | "bfap">();
  for (const q of MDCAT_QUESTIONS) {
    questionByKey.set(q.key, toSessionQuestion(q));
    bankByKey.set(q.key, "mdcat");
  }
  for (const q of USAT_ELITE_BANK) {
    questionByKey.set(q.key, toSessionQuestion(q));
    bankByKey.set(q.key, "bfap");
  }
  // Verify taxonomy lookup itself covers every MDCAT row (throws at build if a topic orphaned).
  for (const q of MDCAT_QUESTIONS) {
    if (!MDCAT_TAXONOMY[q.subject] || !taxonomyChapterForTopic(q.subject, q.topic)) {
      throw new Error(`Unmapped MDCAT taxonomy topic: ${q.key} ${q.subject}/${q.topic}`);
    }
  }

  return {
    ...built,
    questionByKey,
    bankByKey,
    classifiedRows: rows,
    numsRecall: {
      total: NUMS_2025_PAPERS.length,
      playable: recallQuestions.length,
      bySubject: recallBySubject,
      questions: recallQuestions,
    },
  };
}

let cached: ReturnType<typeof buildCatalog> | null = null;
export function getExamChapterData(): ReturnType<typeof buildCatalog> {
  if (!cached) cached = buildCatalog();
  return cached;
}

export function getExamTrackCatalog(track: ExamTrackId) {
  return getExamChapterData().tracks[track];
}

export type ResolvedSessionRun = {
  questions: QuizQuestion[];
  plan: ChapterRunPlan;
};

/** Resolve a chapter run (`mdcat:B-04`, `nums:NB-04`, `bfap:bfap-group:Quantitative:…`). */
export function resolveChapterSession(runId: string, limit?: number | null): ResolvedSessionRun | null {
  const data = getExamChapterData();
  const plan = data.runs[runId];
  if (!plan) return null;
  const keys =
    limit && limit > 0 && limit < plan.orderedKeys.length
      ? plan.orderedKeys.slice(0, limit)
      : plan.orderedKeys;
  const questions = keys
    .map((k) => data.questionByKey.get(k))
    .filter((q): q is QuizQuestion => Boolean(q));
  return {
    questions,
    plan: {
      ...plan,
      orderedKeys: keys,
      fingerprint: runFingerprint(keys),
    },
  };
}

/** Subject or full-track run from the same classified pools (own first, then shared). */
export function resolveTrackSession(
  track: ExamTrackId,
  subject?: string | null,
  limit?: number | null,
): ResolvedSessionRun | null {
  const data = getExamChapterData();
  const catalog = data.tracks[track];
  const ownCandidates: ClassifiedOriginalRow[] = [];
  const sharedCandidates: ClassifiedOriginalRow[] = [];
  const wanted = subject?.toLowerCase() ?? null;
  const seen = new Set<string>();

  for (const subj of catalog.subjects) {
    if (wanted && subj.name.toLowerCase() !== wanted) continue;
    for (const ch of subj.chapters) {
      const plan = data.runs[`${track}:${ch.id}`];
      if (!plan) continue;
      for (const key of plan.ownKeys) {
        if (seen.has(key)) continue;
        seen.add(key);
        const row = data.classifiedRows.find((r) => r.key === key);
        if (row) ownCandidates.push(row);
      }
      for (const key of plan.sharedKeys) {
        if (seen.has(key)) continue;
        seen.add(key);
        const row = data.classifiedRows.find((r) => r.key === key);
        if (row) sharedCandidates.push(row);
      }
    }
  }
  const pool = selectChapterPool(ownCandidates, sharedCandidates);
  let ordered = [...pool.own, ...pool.shared];
  if (limit && limit > 0 && limit < ordered.length) ordered = ordered.slice(0, limit);
  const keys = ordered.map((r) => r.key);
  if (keys.length === 0) return null;
  const keySet = new Set(keys);
  const ownSet = new Set(pool.own.map((r) => r.key));
  const keyOrigin: Record<string, "own" | "shared"> = {};
  const keySourceBank: Record<string, "mdcat" | "bfap"> = {};
  for (const r of ordered) {
    keyOrigin[r.key] = ownSet.has(r.key) ? "own" : "shared";
    keySourceBank[r.key] = r.bank;
  }
  const chapterId = wanted ? `subject:${subject}` : "full";
  const runId = `${track}:${chapterId}`;
  return {
    questions: keys.map((k) => data.questionByKey.get(k)).filter((q): q is QuizQuestion => Boolean(q)),
    plan: {
      runId,
      track,
      chapterId,
      subject: subject ?? "All subjects",
      title: wanted ? `${subject} — all chapters` : `${catalog.shortLabel} full original + shared run`,
      code: null,
      ownKeys: pool.own.filter((r) => keySet.has(r.key)).map((r) => r.key),
      sharedKeys: pool.shared.filter((r) => keySet.has(r.key)).map((r) => r.key),
      orderedKeys: keys,
      keyOrigin,
      keySourceBank,
      fingerprint: runFingerprint(keys),
      notesHref: null,
      publicDrillHref: null,
      duplicatesCollapsed: pool.collapsed.length,
      sameStemVariantsKept: pool.variantsKept.length,
    },
  };
}

/** NUMS 2025 recall set — kept separate from chapter drills because sources print no chapters. */
export function resolveNumsRecallSession(subject?: string | null): ResolvedSessionRun | null {
  const data = getExamChapterData();
  const wanted = subject?.toLowerCase() ?? null;
  const questions = data.numsRecall.questions.filter(
    (q) => !wanted || q.subject.toLowerCase() === wanted,
  );
  if (questions.length === 0) return null;
  const keys = questions.map((q) => q.key!).filter(Boolean);
  const keyOrigin: Record<string, "own" | "shared"> = {};
  const keySourceBank: Record<string, "mdcat" | "bfap"> = {};
  for (const k of keys) {
    keyOrigin[k] = "own";
    keySourceBank[k] = "mdcat";
  }
  const chapterId = wanted ? `recall:${subject}` : "recall:all";
  return {
    questions,
    plan: {
      runId: `nums:${chapterId}`,
      track: "nums",
      chapterId,
      subject: subject ?? "All subjects",
      title: subject ? `NUMS 2025 recall · ${subject}` : "NUMS 2025 memory-based recall",
      code: "RECALL",
      ownKeys: keys,
      sharedKeys: [],
      orderedKeys: keys,
      keyOrigin,
      keySourceBank,
      fingerprint: runFingerprint(keys),
      notesHref: null,
      publicDrillHref: "/syllabus/nums",
      duplicatesCollapsed: 0,
      sameStemVariantsKept: 6,
    },
  };
}

export type ChapterRunIndexEntry = {
  fingerprint: string;
  total: number;
  ownCount: number;
  sharedCount: number;
};

/** Compact fingerprint+length map shipped to clients for honest resume badges. */
export function getChapterRunIndex(): Record<string, ChapterRunIndexEntry> {
  const data = getExamChapterData();
  const out: Record<string, ChapterRunIndexEntry> = {};
  for (const [runId, plan] of Object.entries(data.runs)) {
    out[runId] = {
      fingerprint: plan.fingerprint,
      total: plan.orderedKeys.length,
      ownCount: plan.ownKeys.length,
      sharedCount: plan.sharedKeys.length,
    };
  }
  return out;
}

/** Next playable chapter in the same subject's official syllabus order. */
export function nextPlayableChapter(
  track: ExamTrackId,
  chapterId: string,
): { id: string; code: string | null; title: string; count: number } | null {
  const catalog = getExamTrackCatalog(track);
  for (const subj of catalog.subjects) {
    const idx = subj.chapters.findIndex((c) => c.id === chapterId);
    if (idx < 0) continue;
    const next = subj.chapters.slice(idx + 1).find((c) => c.playableCount > 0);
    return next ? { id: next.id, code: next.code, title: next.title, count: next.playableCount } : null;
  }
  return null;
}
