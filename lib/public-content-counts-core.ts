// Pure first-party public content counter (no bank imports).
// Hero / signup numbers count ONLY unique, complete, keyed, explained first-party
// originals — never third-party topical rows, and never a sum of overlapping
// own + shared track buckets.

import { normalizeSectionSubject, twinSignature } from "./exam-mock-core.ts";

export type CountableOriginal = {
  key: string;
  subject: string;
  question_text: string;
  option_a: string | null;
  option_b: string | null;
  option_c: string | null;
  option_d: string | null;
  correct_answer: string | null;
  explanation?: string | null;
};

export type FirstPartyCountSummary = {
  explainedOriginalMcqs: number;
  completeKeyedMcqs: number;
  subjects: number;
  subjectNames: string[];
  inputRows: number;
  incompleteOrUnkeyedRows: number;
  collapsedDuplicates: number;
};

const LETTERS = new Set(["A", "B", "C", "D"]);

export function summarizeFirstPartyOriginals(rows: readonly CountableOriginal[]): FirstPartyCountSummary {
  const seenKeys = new Set<string>();
  const seenTwins = new Set<string>();
  const explainedKeys = new Set<string>();
  const subjectNames = new Set<string>();
  let completeKeyedMcqs = 0;
  let incompleteOrUnkeyedRows = 0;
  let collapsedDuplicates = 0;

  for (const r of rows) {
    const complete = Boolean(
      r.question_text?.trim() &&
        r.option_a?.trim() &&
        r.option_b?.trim() &&
        r.option_c?.trim() &&
        r.option_d?.trim() &&
        LETTERS.has(r.correct_answer ?? ""),
    );
    if (!complete) {
      incompleteOrUnkeyedRows += 1;
      continue;
    }
    const key = r.key.trim();
    const sig = twinSignature({
      question_text: r.question_text,
      option_a: r.option_a!,
      option_b: r.option_b!,
      option_c: r.option_c!,
      option_d: r.option_d!,
    });
    if (seenKeys.has(key) || seenTwins.has(sig)) {
      collapsedDuplicates += 1;
      continue;
    }
    seenKeys.add(key);
    seenTwins.add(sig);
    completeKeyedMcqs += 1;
    if (r.explanation?.trim()) {
      explainedKeys.add(key);
      const subj = normalizeSectionSubject(r.subject ?? "");
      if (subj) subjectNames.add(subj);
    }
  }

  return {
    explainedOriginalMcqs: explainedKeys.size,
    completeKeyedMcqs,
    subjects: subjectNames.size,
    subjectNames: [...subjectNames].sort(),
    inputRows: rows.length,
    incompleteOrUnkeyedRows,
    collapsedDuplicates,
  };
}
