// Pure selection/rotation rules behind lib/bundled-practice.ts (no bank imports,
// no server-only boundary) so the exact picker can be unit-tested with fixtures.

import type { QuizQuestion, QuestionLike } from "./questions.ts";

export type BundledPracticeQuestion = QuizQuestion & { id?: undefined; key: string };

export type BundledPracticeFilters = {
  subject?: string;
  topic?: string;
  difficulty?: string;
};

/** 32-bit FNV-1a — deterministic across Node and browsers, never Math.random(). */
export function fnv1a(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const clean = (value: string | undefined): string | undefined => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

/**
 * Filter playable bundled rows in bank order, then rotate by a seeded offset and
 * stable per-row tie-break so repeat renders for one student/day are identical
 * while a different day/subject starts elsewhere in the pool without dropping rows.
 */
export function pickBundledPracticeQuestions(
  rows: readonly QuestionLike[],
  filters: BundledPracticeFilters & { limit: number; seed: string },
  io: {
    isPlayable: (q: QuestionLike) => boolean;
    normalize: (q: QuestionLike) => QuizQuestion;
  },
): BundledPracticeQuestion[] {
  const subject = clean(filters.subject);
  const topic = clean(filters.topic);
  const difficulty = clean(filters.difficulty)?.toLowerCase();
  const limit = Math.max(0, Math.min(50, Math.floor(filters.limit) || 0));
  if (limit === 0) return [];

  const matched: BundledPracticeQuestion[] = [];
  const seen = new Set<string>();
  for (const raw of rows) {
    if (!io.isPlayable(raw)) continue;
    if (subject && raw.subject !== subject) continue;
    if (topic && raw.topic !== topic) continue;
    if (difficulty && String(raw.difficulty ?? "").toLowerCase() !== difficulty) continue;
    const key = (raw.key as string).trim();
    if (seen.has(key)) continue;
    seen.add(key);
    const normalized = io.normalize({ ...raw, id: undefined, key });
    matched.push({ ...normalized, id: undefined, key });
  }
  if (matched.length <= limit) return matched;

  const scope = `${filters.seed}|${subject ?? ""}|${topic ?? ""}|${difficulty ?? ""}`;
  const offset = fnv1a(scope) % matched.length;
  return matched
    .map((q, i) => ({ q, rank: (i - offset + matched.length) % matched.length }))
    .sort((a, b) => a.rank - b.rank || fnv1a(`${scope}|${a.q.key}`) - fnv1a(`${scope}|${b.q.key}`))
    .slice(0, limit)
    .map((entry) => entry.q);
}
