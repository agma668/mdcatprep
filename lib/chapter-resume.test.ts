import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MAX_SAVED_CHAPTER_RUNS,
  chapterResumeStorageKey,
  parseResumeIndex,
  pruneResumeIndex,
  sanitizeChapterResume,
  summarizeChapterResume,
  shouldShowResumeGate,
} from "./chapter-resume-core.ts";

const expected = { runId: "mdcat:B-04", fingerprint: "fp-abc", total: 22 };
const valid = {
  v: 1 as const,
  runId: "mdcat:B-04",
  fingerprint: "fp-abc",
  total: 22,
  idx: 6,
  answers: { 0: "A", 1: "C", 6: "B" },
  finished: false,
  track: "mdcat",
  title: "Cell Structure and Function",
  subject: "Biology",
  href: "/practice/session?exam=mdcat&chapter=B-04",
  updatedAt: "2026-12-10T12:00:00.000Z",
};

test("durable chapter resume round-trips cursor + answers", () => {
  const parsed = sanitizeChapterResume(JSON.parse(JSON.stringify(valid)), expected);
  assert.ok(parsed);
  assert.equal(parsed.idx, 6);
  assert.deepEqual(parsed.answers, { 0: "A", 1: "C", 6: "B" });
  const summary = summarizeChapterResume(parsed);
  assert.equal(summary.answered, 3);
  // Cursor 6 is already answered -> resume points to first unanswered after it (Q8).
  assert.equal(summary.nextQuestion, 8);
  assert.equal(summary.finished, false);
});

test("fingerprint, run-id, total or schema drift rejects saved state safely", () => {
  assert.equal(sanitizeChapterResume(valid, { ...expected, fingerprint: "fp-new" }), null);
  assert.equal(sanitizeChapterResume(valid, { ...expected, runId: "mdcat:B-05" }), null);
  assert.equal(sanitizeChapterResume(valid, { ...expected, total: 23 }), null);
  assert.equal(sanitizeChapterResume({ ...valid, v: 2 }, expected), null);
  assert.equal(sanitizeChapterResume(null, expected), null);
  assert.equal(sanitizeChapterResume({ ...valid, idx: 22 }, expected), null);
  assert.equal(sanitizeChapterResume({ ...valid, idx: -1 }, expected), null);
  assert.equal(sanitizeChapterResume({ ...valid, idx: 1.5 }, expected), null);
});

test("corrupt/out-of-range answers and non-relative hrefs are sanitized, valid answers kept", () => {
  const parsed = sanitizeChapterResume(
    {
      ...valid,
      href: "https://evil.example/steal",
      answers: { 0: "A", 1: "Z", 2: "", 22: "B", "-1": "C", 3: "D", nope: "A" },
    },
    expected,
  );
  assert.ok(parsed);
  assert.deepEqual(parsed.answers, { 0: "A", 3: "D" });
  assert.equal(parsed.href, "/practice");
});

test("last-question answered run summarizes as finished", () => {
  const small = { runId: "mdcat:P-01", fingerprint: "fp-1", total: 2 };
  const rec = sanitizeChapterResume(
    { ...valid, ...small, idx: 1, answers: { 0: "B", 1: "C" }, finished: false },
    small,
  );
  assert.ok(rec);
  const sum = summarizeChapterResume(rec);
  assert.equal(sum.finished, true);
  assert.equal(sum.nextQuestion, 2);
});

test("resume index keeps most-recent unique runs and evicts beyond the cap", () => {
  // Index is stored most-recent-first: run-0 newest, run-64 oldest; run-3 was already seen.
  const older = Array.from({ length: MAX_SAVED_CHAPTER_RUNS + 5 }, (_, i) => `run-${i}`);
  const { kept, evicted } = pruneResumeIndex([...older, "run-3"], "run-3");
  assert.equal(kept[0], "run-3");
  assert.equal(kept[1], "run-0");
  assert.equal(kept.length, MAX_SAVED_CHAPTER_RUNS);
  assert.equal(new Set(kept).size, kept.length);
  assert.equal(kept.at(-1), `run-${MAX_SAVED_CHAPTER_RUNS - 1}`);
  assert.ok(evicted.length > 0);
  // Re-touching an existing run moves it to the front without duplicating it.
  const again = pruneResumeIndex(kept, "run-2");
  assert.equal(again.kept[0], "run-2");
  assert.equal(again.kept[1], "run-3");
  assert.equal(new Set(again.kept).size, MAX_SAVED_CHAPTER_RUNS);
});

test("parseResumeIndex tolerates corrupt JSON and de-duplicates strings", () => {
  assert.deepEqual(parseResumeIndex("not-json"), []);
  assert.deepEqual(parseResumeIndex('{"x":1}'), []);
  assert.deepEqual(parseResumeIndex('["a","a","",7,"b"]'), ["a", "b"]);
  assert.equal(chapterResumeStorageKey("bfap:bfap-group:Verbal:Synonyms & Antonyms"),
    `med-prep:chapter-run:v1:${encodeURIComponent("bfap:bfap-group:Verbal:Synonyms & Antonyms")}`);
});

test("start=1 with saved answers still gates until explicit reset; resume=1 bypasses", () => {
  const base = { hydrated: true, decided: false, resumeRequested: false, answeredCount: 2 };
  assert.equal(shouldShowResumeGate(base), true);
  // Regression: startFresh must NOT bypass the gate when answers exist.
  assert.equal(shouldShowResumeGate({ ...base, answeredCount: 1 }), true);
  assert.equal(shouldShowResumeGate({ ...base, answeredCount: 0 }), false);
  assert.equal(shouldShowResumeGate({ ...base, resumeRequested: true }), false);
  assert.equal(shouldShowResumeGate({ ...base, decided: true }), false);
  assert.equal(shouldShowResumeGate({ ...base, hydrated: false }), false);
  // Regression: saving Q1 of a freshly entered run notifies the store; that
  // same active session must NOT be bounced into its own resume gate.
  assert.equal(shouldShowResumeGate({ ...base, activeSession: true }), false);
});
