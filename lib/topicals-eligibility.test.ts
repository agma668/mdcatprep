import assert from "node:assert/strict";
import { test } from "node:test";
import { isPubliclyEligibleQuestion } from "./question-eligibility.ts";

function question(overrides: Record<string, string> = {}) {
  return {
    question_text: "A complete question?",
    option_a: "Alpha",
    option_b: "Beta",
    option_c: "Gamma",
    option_d: "Delta",
    ...overrides,
  };
}

test("public eligibility rejects blank stems and incomplete options", () => {
  assert.equal(isPubliclyEligibleQuestion(question({ question_text: "  " })), false);
  assert.equal(isPubliclyEligibleQuestion(question({ option_c: "  " })), false);
});

test("public eligibility rejects repeated options after whitespace normalization", () => {
  assert.equal(isPubliclyEligibleQuestion(question({ option_d: "  Alpha  " })), false);
});

test("public eligibility preserves case-sensitive scientific distinctions", () => {
  assert.equal(
    isPubliclyEligibleQuestion(
      question({ option_a: "TT", option_b: "Tt", option_c: "tt", option_d: "T T" }),
    ),
    true,
  );
});
