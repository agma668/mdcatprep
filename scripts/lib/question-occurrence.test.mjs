import assert from "node:assert/strict";
import { test } from "node:test";
import { createOccurrenceIds, questionEligibilityReason } from "./question-occurrence.mjs";

const base = {
  source: "Founder bank — mixed past-paper compilation",
  subject: "Biology",
  question_text: "Which genotype is heterozygous?",
  option_a: "TT", option_b: "Tt", option_c: "tt", option_d: "T T",
  correct_answer: "B",
};

test("eligibility quarantines blank stems, missing options, repeated options and malformed keys", () => {
  assert.equal(questionEligibilityReason({ ...base, question_text: " " }), "missing-stem");
  assert.equal(questionEligibilityReason({ ...base, option_c: "" }), "missing-option");
  assert.equal(questionEligibilityReason({ ...base, option_d: " TT " }), "duplicate-options");
  assert.equal(questionEligibilityReason({ ...base, correct_answer: "E" }), "invalid-answer-key");
});

test("case-sensitive scientific option distinctions are retained", () => {
  assert.equal(questionEligibilityReason(base), null);
});

test("same stem with different options receives different occurrence IDs", () => {
  const second = { ...base, option_a: "AA", option_b: "Aa", option_c: "aa", option_d: "A a" };
  const ids = createOccurrenceIds([base, second]);
  assert.notEqual(ids[0].id, ids[1].id);
});

test("separate source occurrence IDs remain separate even for identical content", () => {
  const ids = createOccurrenceIds([
    { ...base, source_occurrence_id: "paper-a:p2:q4" },
    { ...base, source_occurrence_id: "paper-b:p7:q4" },
  ]);
  assert.notEqual(ids[0].id, ids[1].id);
  assert.equal(ids[0].identityQuality, "explicit");
});

test("document/page/question locators are deterministic", () => {
  const row = { ...base, source_file: "paper-2024.pdf", page_number: 3, question_number: 8 };
  assert.deepEqual(createOccurrenceIds([row]), createOccurrenceIds([row]));
  assert.equal(createOccurrenceIds([row])[0].identityQuality, "document-locator");
});

test("identical fallback occurrences are both retained with stable ordinals", () => {
  const ids = createOccurrenceIds([base, base]);
  assert.notEqual(ids[0].id, ids[1].id);
  assert.deepEqual(ids, createOccurrenceIds([base, base]));
});
