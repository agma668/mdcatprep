import assert from "node:assert/strict";
import { test } from "node:test";
import { MDCAT_QUESTIONS } from "./mdcat.ts";
import { USAT_ELITE_BANK } from "./usat-comprehensive-bank.ts";
import type { QuestionLike, QuizQuestion } from "./questions.ts";
import { pickBundledPracticeQuestions } from "./bundled-practice-core.ts";

// Plain-node normalizer mirroring toQuizQuestion's field defaults without pulling
// Next-style extensionless ./sci resolution into node:test.
const normalize = (q: QuestionLike): QuizQuestion => ({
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
});

const isPlayable = (q: QuestionLike): boolean =>
  Boolean(
    q.key?.trim() &&
      q.question_text?.trim() &&
      /^[A-D]$/.test(q.correct_answer ?? "") &&
      [q.option_a, q.option_b, q.option_c, q.option_d].every((o) => typeof o === "string" && o.trim()),
  );

const pick = (
  rows: Parameters<typeof pickBundledPracticeQuestions>[0],
  filters: Parameters<typeof pickBundledPracticeQuestions>[1],
  ) => pickBundledPracticeQuestions(rows, filters, { isPlayable, normalize });

test("bundled picker filters subject, topic and difficulty while keeping stable keys and no fake DB id", () => {
  const out = pick(MDCAT_QUESTIONS, {
    subject: "Chemistry",
    topic: "States of Matter",
    limit: 10,
    seed: "student-1|2026-12-10",
  });
  assert.equal(out.length, 10);
  for (const q of out) {
    assert.equal(q.subject, "Chemistry");
    assert.equal(q.topic, "States of Matter");
    assert.equal(q.id, undefined);
    assert.ok(q.key.length > 0);
    assert.match(q.correct_answer, /^[A-D]$/);
  }

  const hard = pick(MDCAT_QUESTIONS, {
    subject: "Physics",
    topic: "Measurement",
    difficulty: "HARD",
    limit: 50,
    seed: "s",
  });
  assert.ok(hard.length > 0);
  assert.ok(hard.every((q) => q.difficulty === "hard"));
});

test("bundled picker is deterministic for the same seed, rotates across days, and conserves the pool", () => {
  const base = { subject: "Biology", limit: 10 };
  const a1 = pick(MDCAT_QUESTIONS, { ...base, seed: "u1|2026-12-10" }).map((q) => q.key);
  const a2 = pick(MDCAT_QUESTIONS, { ...base, seed: "u1|2026-12-10" }).map((q) => q.key);
  const nextDay = pick(MDCAT_QUESTIONS, { ...base, seed: "u1|2026-12-11" }).map((q) => q.key);
  assert.deepEqual(a1, a2);
  const pool = MDCAT_QUESTIONS.filter((q) => q.subject === "Biology" && isPlayable(q));
  assert.ok(pool.length > 10);
  assert.notDeepEqual(a1, nextDay);
  assert.equal(new Set([...a1, ...nextDay]).size >= 10, true);
  for (const key of [...a1, ...nextDay]) assert.ok(pool.some((q) => q.key === key));

  const clamped = pick(MDCAT_QUESTIONS, { subject: "Biology", limit: 500, seed: "u1" });
  assert.equal(clamped.length, Math.min(50, new Set(pool.map((q) => q.key)).size));
  assert.deepEqual(pick(MDCAT_QUESTIONS, { subject: "Biology", limit: 0, seed: "u1" }), []);
});

test("unkeyed or incomplete fixtures never enter a scored bundled run", () => {
  const fixtures = [
    { ...MDCAT_QUESTIONS[0], key: "ok-1" },
    { ...MDCAT_QUESTIONS[0], key: "no-key", correct_answer: "" as "A" },
    { ...MDCAT_QUESTIONS[0], key: "blank-opt", option_c: "   " },
    { ...MDCAT_QUESTIONS[0], key: "no-stem", question_text: " " },
    { ...MDCAT_QUESTIONS[0], key: "ok-1" }, // duplicate key kept once
  ];
  const out = pick(fixtures, { limit: 10, seed: "s" });
  assert.deepEqual(out.map((q) => q.key), ["ok-1"]);
});

test("every non-empty TopicDrill leaf in MDCAT_TAXONOMY resolves bundled rows and USAT stays separate", async () => {
  const { MDCAT_TAXONOMY } = await import("./mdcat-topics.ts");
  let nonEmptyLeaves = 0;
  for (const [subject, tax] of Object.entries(MDCAT_TAXONOMY)) {
    if (subject === "Logical Reasoning") continue;
    for (const chapter of tax.chapters) {
      for (const topic of chapter.topics) {
        const pool = MDCAT_QUESTIONS.filter((q) => q.subject === subject && q.topic === topic.name);
        if (pool.length === 0) continue;
        nonEmptyLeaves += 1;
        const out = pick(MDCAT_QUESTIONS, { subject, topic: topic.name, limit: 10, seed: "t" });
        assert.equal(out.length, Math.min(10, pool.filter(isPlayable).length), `${subject}/${topic.name}`);
      }
    }
  }
  assert.ok(nonEmptyLeaves >= 15);

  const usat = pick(USAT_ELITE_BANK, { subject: "Quantitative", limit: 5, seed: "u1" });
  assert.equal(usat.length, 5);
  assert.ok(usat.every((q) => q.subject === "Quantitative" && q.key.startsWith("usat-")));
});
