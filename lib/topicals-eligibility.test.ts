import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isPubliclyEligibleQuestion,
  TOPICALS_SUBJECTS,
  topicalChapter,
} from "./topicals.ts";
import type { TopicalsQuestion } from "./topicals-bank.ts";

function question(overrides: Partial<TopicalsQuestion> = {}): TopicalsQuestion {
  return {
    key: "fixture",
    subject: "Biology",
    chapter: "Test",
    question_text: "A complete question?",
    option_a: "Alpha",
    option_b: "Beta",
    option_c: "Gamma",
    option_d: "Delta",
    correct_answer: "A",
    source: "test fixture",
    ...overrides,
  };
}

test("public eligibility rejects blank stems and incomplete options", () => {
  assert.equal(isPubliclyEligibleQuestion(question({ question_text: "  " })), false);
  assert.equal(isPubliclyEligibleQuestion(question({ option_c: "  " })), false);
});

test("public eligibility rejects repeated options after whitespace normalization", () => {
  assert.equal(
    isPubliclyEligibleQuestion(question({ option_d: "  Alpha  " })),
    false,
  );
});

test("public eligibility preserves case-sensitive scientific distinctions", () => {
  assert.equal(
    isPubliclyEligibleQuestion(
      question({ option_a: "TT", option_b: "Tt", option_c: "tt", option_d: "T T" }),
    ),
    true,
  );
});

test("every question exposed by topical chapter lookup is structurally eligible", () => {
  for (const subject of TOPICALS_SUBJECTS) {
    for (const chapter of [...subject.chapters, ...subject.sets]) {
      const found = topicalChapter(subject.slug, chapter.slug);
      assert.ok(found, `missing chapter ${subject.slug}/${chapter.slug}`);
      for (const q of found.questions) {
        assert.equal(
          isPubliclyEligibleQuestion(q),
          true,
          `ineligible question reached public topical lookup: ${q.key}`,
        );
      }
    }
  }
});
