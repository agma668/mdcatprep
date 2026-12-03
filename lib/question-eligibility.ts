/**
 * Structural eligibility for public text-based Topicals MCQs.
 * Whitespace is normalized for exact duplicate detection; case and symbols are preserved.
 */
export function isPubliclyEligibleQuestion(q: {
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
}): boolean {
  const stem = String(q.question_text ?? "").trim();
  const options = [q.option_a, q.option_b, q.option_c, q.option_d].map((value) =>
    String(value ?? "").replace(/\s+/g, " ").trim()
  );
  return stem.length > 0 && options.every(Boolean) && new Set(options).size === 4;
}
