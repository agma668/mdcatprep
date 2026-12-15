// Bundled first-party practice fallback for signed-in drills.
//
// WHY THIS EXISTS: TopicDrill counts bundled hand-written rows (MDCAT_QUESTIONS /
// USAT_ELITE_BANK), while /dashboard/practice/quiz used to read ONLY
// public.questions. With edweb public.questions empty, every topic tile opened
// "No questions match your filters". Canonical published DB rows still win;
// when none match, this seam serves the matching bundled rows with their stable
// `key` (and `id` left undefined) so McqPlayer records through
// recordBundledAnswer → recordAttemptByQuestionKey, queueing on-device until
// canonical question rows exist instead of pretending analytics were saved.
//
// SERVER-ONLY loader below; the pure picker is exported separately for tests.

import "server-only";
import { MDCAT_QUESTIONS } from "./mdcat";
import { USAT_ELITE_BANK } from "./usat-comprehensive-bank";
import { toQuizQuestion, type QuestionLike } from "./questions";
import {
  pickBundledPracticeQuestions,
  type BundledPracticeFilters,
  type BundledPracticeQuestion,
} from "./bundled-practice-core";

export type { BundledPracticeFilters, BundledPracticeQuestion };
export type BundledBankId = "medical" | "usat";

const ANSWER_KEY = /^[A-D]$/;

/** True when a bundled row is complete and keyed for scored drill play. */
export function isScoredBundledRow(q: QuestionLike): boolean {
  const key = typeof q.key === "string" ? q.key.trim() : "";
  if (!key) return false;
  if (typeof q.question_text !== "string" || !q.question_text.trim()) return false;
  if (typeof q.correct_answer !== "string" || !ANSWER_KEY.test(q.correct_answer.trim())) return false;
  return [q.option_a, q.option_b, q.option_c, q.option_d].every(
    (opt) => typeof opt === "string" && opt.trim().length > 0,
  );
}

/** Load and deterministically rotate matching bundled rows for one student/day. */
export function loadBundledPracticeQuestions(
  filters: BundledPracticeFilters & { limit: number; seed: string; bank?: BundledBankId },
): BundledPracticeQuestion[] {
  const source: readonly QuestionLike[] =
    filters.bank === "usat" ? USAT_ELITE_BANK : MDCAT_QUESTIONS;
  return pickBundledPracticeQuestions(source, filters, { isPlayable: isScoredBundledRow, normalize: toQuizQuestion });
}
