export type QuestionBankRecord = {
  key?: unknown;
  subject?: unknown;
  category?: unknown;
  question_text?: unknown;
  option_a?: unknown;
  option_b?: unknown;
  option_c?: unknown;
  option_d?: unknown;
  correct_answer?: unknown;
  explanation?: unknown;
  figure?: unknown;
};

export type QuestionBankIssue = {
  index: number;
  key: string | null;
  code:
    | "missing_key"
    | "duplicate_key"
    | "missing_question_text"
    | "duplicate_question_text"
    | "answer_key_conflict"
    | "missing_subject_or_category"
    | "invalid_correct_answer"
    | "missing_option"
    | "answer_points_to_empty_option"
    | "duplicate_option"
    | "missing_explanation";
  detail: string;
};

export type QuestionBankAuditOptions = {
  /**
   * Extracted practice banks use `correct_answer: null` when the source printed no key:
   * those rows are unscored practice, not malformed keys. Default false (hand-written banks
   * must be keyed).
   */
  allowUnkeyed?: boolean;
  /** Extracted banks mostly lack source explanations; default true for hand-written banks. */
  requireExplanation?: boolean;
};

const VALID_ANSWERS = new Set(["A", "B", "C", "D"]);
const OPTION_FIELDS = ["option_a", "option_b", "option_c", "option_d"] as const;

/**
 * Stem normalization: NFKC folds ligatures (ﬀ → ff) and compatibility forms while
 * whitespace/case folding ignores layout differences. Math signs and radicals stay.
 */
export function normalizeStemText(value: unknown): string {
  return typeof value === "string"
    ? value.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("en")
    : "";
}

/**
 * Deliberately conservative option normalization: NFKC + whitespace/case folding only.
 * Signs (+/−), inequalities (<, >), radicals (√) and punctuation (including apostrophes
 * and ?/. in English grammar items) are preserved so distinct distractors never collapse.
 */
export function normalizeOptionText(value: unknown): string {
  return normalizeStemText(value);
}

function normalizedText(value: unknown): string {
  return normalizeStemText(value);
}

function answerLetter(value: unknown): "A" | "B" | "C" | "D" | "" {
  const answer = typeof value === "string" ? value.trim().toUpperCase() : "";
  return VALID_ANSWERS.has(answer) ? (answer as "A" | "B" | "C" | "D") : "";
}

function correctOptionText(
  question: QuestionBankRecord,
  answer: "A" | "B" | "C" | "D" | ""
): string {
  if (!answer) return "";
  const field = OPTION_FIELDS["ABCD".indexOf(answer)];
  return normalizeOptionText(question[field]);
}

/**
 * A duplicate is the same stem AND the same unordered option set AND the same
 * correct option text. Comparing unordered options catches option-reshuffled copies;
 * comparing correct option TEXT (not just the letter) separates a reshuffle from a real
 * key conflict. Generic stems such as "Pick the correctly spelled word" are reused by
 * legitimately different option sets, so stem text alone never marks a duplicate.
 */
function optionSetSignature(question: QuestionBankRecord): string | null {
  const stem = normalizeStemText(question.question_text);
  const options = OPTION_FIELDS.map((field) => normalizeOptionText(question[field])).sort();
  if (!stem) return null;
  return JSON.stringify([stem, options]);
}

function exactContentSignature(
  question: QuestionBankRecord,
  answer: "A" | "B" | "C" | "D" | ""
): string | null {
  const base = optionSetSignature(question);
  if (!base) return null;
  return JSON.stringify([base, correctOptionText(question, answer)]);
}

/**
 * Read-only structural audit for a bundled question bank.
 *
 * It deliberately does not attempt to judge whether an answer is academically
 * correct or whether a question belongs to a particular exam. Those require
 * human content review and an explicit exam/variant mapping. Key conflicts and
 * exact duplicates are reported for review — never auto-merged or deleted.
 */
export function auditQuestionBank(
  questions: readonly QuestionBankRecord[],
  options: QuestionBankAuditOptions = {}
): QuestionBankIssue[] {
  const { allowUnkeyed = false, requireExplanation = true } = options;
  const issues: QuestionBankIssue[] = [];
  const seenKeys = new Map<string, number>();
  const seenQuestions = new Map<string, number>();
  // Keyed option-set -> first correct option text (only complete, keyed text rows).
  const keyedOptionSets = new Map<string, { index: number; answerText: string }>();

  questions.forEach((question, index) => {
    const key = typeof question.key === "string" ? question.key.trim() : "";
    const keyOrNull = key || null;
    const questionText = normalizedText(question.question_text);
    const hasFigure = question.figure !== undefined && question.figure !== null;
    const answer = answerLetter(question.correct_answer);
    const isUnkeyed =
      question.correct_answer === null ||
      question.correct_answer === undefined ||
      (typeof question.correct_answer === "string" && question.correct_answer.trim() === "");
    const exactSignature = exactContentSignature(question, answer);

    if (!key) {
      issues.push({
        index,
        key: null,
        code: "missing_key",
        detail: "Every question needs a stable non-empty key.",
      });
    } else if (seenKeys.has(key)) {
      issues.push({
        index,
        key,
        code: "duplicate_key",
        detail: `Key already appears at index ${seenKeys.get(key)}.`,
      });
    } else {
      seenKeys.set(key, index);
    }

    if (!questionText) {
      issues.push({
        index,
        key: keyOrNull,
        code: "missing_question_text",
        detail: "Question text is empty.",
      });
    } else if (exactSignature !== null && seenQuestions.has(exactSignature)) {
      issues.push({
        index,
        key: keyOrNull,
        code: "duplicate_question_text",
        detail: `The same question text, option set and correct option text already appear at index ${seenQuestions.get(exactSignature)}.`,
      });
    } else if (exactSignature !== null) {
      seenQuestions.set(exactSignature, index);
    }

    if (!hasFigure && answer) {
      const setSignature = optionSetSignature(question);
      const answerText = correctOptionText(question, answer);
      const rawOptions = OPTION_FIELDS.map((field) => normalizeOptionText(question[field]));
      if (setSignature && answerText && rawOptions.every(Boolean)) {
        const prior = keyedOptionSets.get(setSignature);
        if (prior && prior.answerText !== answerText) {
          issues.push({
            index,
            key: keyOrNull,
            code: "answer_key_conflict",
            detail: `Same question text and option set as index ${prior.index}, but keyed to different option text ("${prior.answerText}" vs "${answerText}"). Requires human review; do not auto-merge.`,
          });
        } else if (!prior) {
          keyedOptionSets.set(setSignature, { index, answerText });
        }
      }
    }

    if (!normalizedText(question.subject) && !normalizedText(question.category)) {
      issues.push({
        index,
        key: keyOrNull,
        code: "missing_subject_or_category",
        detail: "Question needs a subject or category.",
      });
    }

    if (!answer && !(allowUnkeyed && isUnkeyed)) {
      issues.push({
        index,
        key: keyOrNull,
        code: "invalid_correct_answer",
        detail: allowUnkeyed
          ? "Correct answer must be A, B, C, D or null (unkeyed practice)."
          : "Correct answer must be A, B, C or D.",
      });
    }

    if (!hasFigure) {
      const seenOptionIndexes = new Map<string, string>();
      for (const field of OPTION_FIELDS) {
        const optionText = normalizeOptionText(question[field]);
        if (!optionText) {
          issues.push({
            index,
            key: keyOrNull,
            code: "missing_option",
            detail: `${field} is empty on a text-based question.`,
          });
          continue;
        }
        const priorField = seenOptionIndexes.get(optionText);
        if (priorField) {
          issues.push({
            index,
            key: keyOrNull,
            code: "duplicate_option",
            detail: `${field} repeats ${priorField} ("${optionText}").`,
          });
        } else {
          seenOptionIndexes.set(optionText, field);
        }
      }
      if (answer) {
        const answerField = OPTION_FIELDS["ABCD".indexOf(answer)];
        if (!normalizeOptionText(question[answerField])) {
          issues.push({
            index,
            key: keyOrNull,
            code: "answer_points_to_empty_option",
            detail: `correct_answer ${answer} points to an empty ${answerField}.`,
          });
        }
      }
    }

    if (requireExplanation && !normalizedText(question.explanation)) {
      issues.push({
        index,
        key: keyOrNull,
        code: "missing_explanation",
        detail: "Every student-facing question needs an explanation.",
      });
    }
  });

  return issues;
}
