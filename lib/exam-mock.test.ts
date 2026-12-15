import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assembleOfficialPaper,
  CUSTOM_MOCK_SPECS,
  MockSupplyError,
  NUMS_PAPER1_MOCK_SPEC,
  PMDC_MOCK_SPEC,
  PMDC_SAMPLE_SPEC,
  normalizeSeed,
  scoringRuleLabel,
  seededRandom,
  specTotal,
  twinSignature,
  type MockCandidate,
} from "./exam-mock-core.ts";

function cand(key: string, subject: string, unitId: string, own = true): MockCandidate {
  return {
    key,
    subject,
    unitId,
    own,
    question_text: `Unique stem for ${key}`,
    option_a: `${key} opt A`,
    option_b: `${key} opt B`,
    option_c: `${key} opt C`,
    option_d: `${key} opt D`,
    correct_answer: "B",
  };
}

test("official PMDC & NUMS Paper-I specs match verified official counts, clocks and no-negative rule", () => {
  assert.equal(specTotal(PMDC_MOCK_SPEC), 180);
  assert.equal(PMDC_MOCK_SPEC.minutes, 210);
  assert.deepEqual(
    PMDC_MOCK_SPEC.sections.map((s) => [s.subject, s.count]),
    [["Biology", 81], ["Chemistry", 45], ["Physics", 36], ["English", 9], ["Logical Reasoning", 9]],
  );
  assert.equal(specTotal(NUMS_PAPER1_MOCK_SPEC), 150);
  assert.equal(NUMS_PAPER1_MOCK_SPEC.minutes, 165);
  assert.deepEqual(
    NUMS_PAPER1_MOCK_SPEC.sections.map((s) => [s.subject, s.count]),
    [["Biology", 55], ["Chemistry", 40], ["Physics", 40], ["English", 15]],
  );
  assert.equal(PMDC_MOCK_SPEC.negativeMarking, false);
  assert.equal(NUMS_PAPER1_MOCK_SPEC.negativeMarking, false);
  assert.match(scoringRuleLabel(), /no negative marking/i);
  assert.equal(specTotal(PMDC_SAMPLE_SPEC), 10);
});

test("same seed is byte-identical; different seeds vary selection/order; PRNG stays in [0,1)", () => {
  const pool: MockCandidate[] = [];
  for (const s of PMDC_MOCK_SPEC.sections) {
    for (let u = 0; u < 10; u++) for (let i = 0; i < 20; i++) pool.push(cand(`${s.subject}-U${u}-${i}`, s.subject, `U${u}`));
  }
  const a = assembleOfficialPaper(pool, PMDC_MOCK_SPEC, { seed: "alpha-1" });
  const b = assembleOfficialPaper(pool, PMDC_MOCK_SPEC, { seed: "alpha-1" });
  const c = assembleOfficialPaper(pool, PMDC_MOCK_SPEC, { seed: "beta-2" });
  assert.equal(a.questions.length, 180);
  assert.deepEqual(a.questions.map((q) => q.key), b.questions.map((q) => q.key));
  assert.notDeepEqual(a.questions.map((q) => q.key), c.questions.map((q) => q.key));
  assert.equal(new Set(a.questions.map((q) => q.key)).size, 180);
  for (const sec of a.sections) {
    assert.equal(sec.served, sec.requested);
    assert.ok(sec.unitsCovered >= 9, `${sec.subject} unitsCovered=${sec.unitsCovered}`);
  }
  const rand = seededRandom("x");
  for (let i = 0; i < 100; i++) {
    const v = rand();
    assert.ok(v >= 0 && v < 1);
  }
});

test("unit spread never overdraws an early unit while other units still have untouched supply", () => {
  // Biology needs 4 in sample; 4 units each hold 5 items -> each chosen from a distinct unit.
  const pool: MockCandidate[] = [];
  for (const s of PMDC_SAMPLE_SPEC.sections) {
    const units = s.subject === "Biology" ? 4 : s.count;
    for (let u = 0; u < units; u++) for (let i = 0; i < 5; i++) pool.push(cand(`${s.subject}-${u}-${i}`, s.subject, `U${u}`, i > 0));
  }
  // Force unit U0 first alphabetically with 20 Biology items; round-robin must still pick U0..U3 once each.
  for (let i = 0; i < 15; i++) pool.push(cand(`Biology-0-extra-${i}`, "Biology", "U0"));
  const paper = assembleOfficialPaper(pool, PMDC_SAMPLE_SPEC, { seed: "spread" });
  const bio = paper.questions.filter((q) => q.subject === "Biology");
  assert.equal(new Set(bio.map((q) => q.unitId)).size, 4);
  // Within U0, the own item comes before shared items when U0 is drawn first per pass.
  assert.equal(paper.collapsedTwins, 0);
});

test("re-lettered exact twins collapse even with different keys; incomplete items are excluded", () => {
  const base = cand("own-1", "English", "E-01", true);
  const relettered: MockCandidate = {
    ...cand("shared-twin", "English", "E-01", false),
    question_text: base.question_text,
    option_a: base.option_b,
    option_b: base.option_a,
    option_c: base.option_c,
    option_d: base.option_d,
    correct_answer: "A",
  };
  assert.equal(twinSignature(base), twinSignature(relettered));
  const broken = { ...cand("broken", "English", "E-01"), correct_answer: "" };
  const spec = { ...PMDC_SAMPLE_SPEC, id: "mini", sections: [{ subject: "English", count: 1 }] };
  const res = assembleOfficialPaper([relettered, broken, base], spec, { seed: "t" });
  assert.equal(res.questions.length, 1);
  assert.equal(res.questions[0].key, "own-1");
  assert.equal(res.collapsedTwins, 1);
});

test("strict official assembly throws MockSupplyError on shortfall instead of shipping a short paper; non-strict reports it", () => {
  const thin = [cand("e1", "English", "E-01")];
  assert.throws(() => assembleOfficialPaper(thin, PMDC_MOCK_SPEC, { seed: "s" }), MockSupplyError);
  const soft = assembleOfficialPaper(thin, PMDC_SAMPLE_SPEC, { seed: "s", strict: false });
  assert.equal(soft.questions.length, 1);
  assert.equal(soft.shortfalls.length, 4);
});

test("seed validation rejects injection / oversized strings; custom drills are explicitly non-official", () => {
  assert.equal(normalizeSeed("abc-DEF_012"), "abc-DEF_012");
  assert.equal(normalizeSeed("a".repeat(65)), "");
  assert.equal(normalizeSeed("x'; DROP TABLE"), "");
  assert.equal(normalizeSeed(null), "");
  for (const spec of Object.values(CUSTOM_MOCK_SPECS)) {
    assert.equal(spec.kind, "custom");
    assert.match(spec.provenance, /not (the official|an official)/i);
  }
  assert.equal(CUSTOM_MOCK_SPECS.full.minutes, 100);
});

test("live first-party banks strictly fill PMDC 180, NUMS Paper-I 150, sample 10 and custom drills with explanations and no twins", async () => {
  const { buildTrackMockPaper } = await import("./exam-mock.ts");
  const { getExamChapterData } = await import("./exam-chapters.ts");
  const data = getExamChapterData();
  const cases = [
    ["mdcat", PMDC_MOCK_SPEC, 180],
    ["nums", NUMS_PAPER1_MOCK_SPEC, 150],
    ["mdcat", PMDC_SAMPLE_SPEC, 10],
    ["mdcat", CUSTOM_MOCK_SPECS.full, 100],
    ["mdcat", CUSTOM_MOCK_SPECS["bio-heavy"], 40],
    ["mdcat", CUSTOM_MOCK_SPECS.quick, 25],
  ] as const;
  for (const [track, spec, total] of cases) {
    const built = buildTrackMockPaper(track, spec, { seed: "ci-live-check" });
    assert.equal(built.questions.length, total, `${track}:${spec.id}`);
    assert.equal(built.shortfalls.length, 0);
    assert.equal(new Set(built.questions.map((q) => q.key)).size, total);
    assert.equal(new Set(built.questions.map((q) => twinSignature(q))).size, total, `${spec.id} twin`);
    for (const q of built.questions) {
      const full = data.questionByKey.get(q.key);
      assert.ok(full?.explanation?.trim(), `${q.key} needs explanation`);
    }
    if (spec.id === "pmdc-180") {
      // Every PMDC English & LR unit has supply; English 9 items must span all 3 English units.
      const eng = built.sections.find((s) => s.subject === "English")!;
      assert.equal(eng.unitsCovered, 3);
      const lr = built.sections.find((s) => s.subject === "Logical Reasoning")!;
      assert.ok(lr.unitsCovered >= 5);
      assert.equal(built.questions.some((q) => q.subject === "Quantitative" || q.subject === "Verbal"), false);
    }
    if (spec.id === "nums-150") {
      // NUMS Paper-I has no Logical Reasoning section.
      assert.equal(built.questions.some((q) => q.subject === "Logical Reasoning"), false);
    }
  }
});
