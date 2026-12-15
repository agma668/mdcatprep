/**
 * PURE durable chapter-run resume rules (no window/localStorage imports).
 *
 * Previously quiz-session saved only to sessionStorage: closing the tab lost a
 * student's place in a 40-question chapter, and index-only records had no guard
 * against a chapter gaining questions. Records here carry the run's ordered-key
 * fingerprint + total; any mismatch resets safely instead of misattributing answers.
 */

import type { OptionLetter } from "./questions.ts";

export const CHAPTER_RESUME_SCHEMA = 1;
export const CHAPTER_RESUME_PREFIX = "med-prep:chapter-run:v1:";
export const CHAPTER_RESUME_INDEX_KEY = "med-prep:chapter-run:index:v1";
export const CHAPTER_RESUME_EVENT = "med-prep-chapter-resume";
export const MAX_SAVED_CHAPTER_RUNS = 60;

const LETTERS: readonly string[] = ["A", "B", "C", "D"];

export type ChapterResumeRecord = {
  v: typeof CHAPTER_RESUME_SCHEMA;
  runId: string;
  fingerprint: string;
  total: number;
  idx: number;
  answers: Record<number, OptionLetter>;
  finished: boolean;
  /** Display context so a Continue card works even before a catalog lookup. */
  track: string;
  title: string;
  subject: string;
  href: string;
  updatedAt: string;
};

export type ChapterResumeSummary = {
  runId: string;
  track: string;
  title: string;
  subject: string;
  href: string;
  total: number;
  /** 1-based question to show on "Resume Q n". */
  nextQuestion: number;
  answered: number;
  finished: boolean;
  updatedAt: string;
};

export function chapterResumeStorageKey(runId: string): string {
  return `${CHAPTER_RESUME_PREFIX}${encodeURIComponent(runId)}`;
}

/** Strict validation: wrong schema/run/fingerprint/total -> null (caller starts at Q1). */
export function sanitizeChapterResume(
  raw: unknown,
  expected: { runId: string; fingerprint: string; total: number },
): ChapterResumeRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<ChapterResumeRecord>;
  if (r.v !== CHAPTER_RESUME_SCHEMA) return null;
  if (r.runId !== expected.runId) return null;
  if (r.fingerprint !== expected.fingerprint) return null;
  if (r.total !== expected.total || expected.total <= 0) return null;
  if (typeof r.idx !== "number" || !Number.isInteger(r.idx) || r.idx < 0 || r.idx >= expected.total) {
    return null;
  }
  const answers: Record<number, OptionLetter> = {};
  if (r.answers && typeof r.answers === "object") {
    for (const [k, v] of Object.entries(r.answers)) {
      const i = Number(k);
      if (Number.isInteger(i) && i >= 0 && i < expected.total && typeof v === "string" && LETTERS.includes(v)) {
        answers[i] = v as OptionLetter;
      }
    }
  }
  return {
    v: CHAPTER_RESUME_SCHEMA,
    runId: r.runId,
    fingerprint: r.fingerprint,
    total: expected.total,
    idx: r.idx,
    answers,
    finished: r.finished === true,
    track: typeof r.track === "string" ? r.track : "",
    title: typeof r.title === "string" ? r.title : r.runId,
    subject: typeof r.subject === "string" ? r.subject : "",
    href: typeof r.href === "string" && r.href.startsWith("/") ? r.href : "/practice",
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : "",
  };
}

export function summarizeChapterResume(record: ChapterResumeRecord): ChapterResumeSummary {
  const answered = Object.keys(record.answers).length;
  // Point at the first unanswered question at or after the cursor, else stay on cursor.
  let nextIdx = record.idx;
  if (!record.finished && record.answers[nextIdx] !== undefined) {
    for (let i = nextIdx + 1; i < record.total; i++) {
      if (record.answers[i] === undefined) {
        nextIdx = i;
        break;
      }
    }
  }
  return {
    runId: record.runId,
    track: record.track,
    title: record.title,
    subject: record.subject,
    href: record.href,
    total: record.total,
    nextQuestion: Math.min(nextIdx + 1, record.total),
    answered,
    finished: record.finished || (answered >= record.total && record.idx === record.total - 1),
    updatedAt: record.updatedAt,
  };
}

/** Most-recent-first unique run ids, capped so localStorage never grows unbounded. */
export function pruneResumeIndex(
  existing: readonly string[],
  touchedRunId: string,
  max: number = MAX_SAVED_CHAPTER_RUNS,
): { kept: string[]; evicted: string[] } {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const id of [touchedRunId, ...existing]) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    ordered.push(id);
  }
  return { kept: ordered.slice(0, max), evicted: ordered.slice(max) };
}

export function parseResumeIndex(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((x): x is string => typeof x === "string" && x.length > 0))];
  } catch {
    return [];
  }
}

/**
 * Pure gate rule: ANY saved answers require an explicit choice before mounting
 * the player — including `?start=1`. Otherwise a Start-from-beginning link
 * would mount at Q1 with empty answers and silently overwrite saved progress
 * on the next pick. Only an explicit `?resume=1` (or a user decision made this
 * mount) bypasses the gate.
 */
export function shouldShowResumeGate(input: {
  hydrated: boolean;
  decided: boolean;
  resumeRequested: boolean;
  answeredCount: number;
  /** True once THIS mounted player has emitted its own progress/restart. */
  activeSession?: boolean;
}): boolean {
  return (
    input.hydrated &&
    !input.decided &&
    !input.resumeRequested &&
    !input.activeSession &&
    input.answeredCount > 0
  );
}
