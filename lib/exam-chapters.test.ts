import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BFAP_SCIENCE_KEY_OVERRIDES,
  NUMS_CONTENT_AREAS,
  bfapScienceTarget,
} from "./exam-overlap.ts";
import {
  optionsSignature,
  runFingerprint,
  selectChapterPool,
  stemsAreTwins,
  type ClassifiedOriginalRow,
} from "./exam-chapters-core.ts";
import {
  getExamChapterData,
  resolveChapterSession,
  resolveNumsRecallSession,
  resolveTrackSession,
} from "./exam-chapters.ts";
import { MDCAT_QUESTIONS } from "./mdcat.ts";
import { USAT_ELITE_BANK } from "./usat-comprehensive-bank.ts";
import { deriveUsatDrill } from "./usat-drill.ts";
import { DECK_CHAPTER_META, deckFitForTrack, deckSubjectForTrack, ineligibleDeckReason } from "./flashcards/deck-chapters.ts";
import { FLASHCARD_DECKS } from "./flashcards/flashcards-data.ts";

function makeRow(over: Partial<ClassifiedOriginalRow> & { optionA?: string; optionB?: string; optionC?: string; optionD?: string }): ClassifiedOriginalRow {
  const q = {
    option_a: over.optionA ?? "Alpha option",
    option_b: over.optionB ?? "Beta option",
    option_c: over.optionC ?? "Gamma option",
    option_d: over.optionD ?? "Delta option",
  };
  return {
    key: "row-1",
    bank: "mdcat",
    subject: "Biology",
    topic: "Cell",
    stem: "Which organelle is the primary site of aerobic ATP synthesis in eukaryotic cells?",
    answer: "A",
    correctOptionText: q.option_a,
    optionsSig: optionsSignature(q),
    playable: true,
    examMeta: false,
    target: "unit:B-04",
    targetKind: "official_unit",
    primaryUnitId: "B-04",
    ...over,
  };
}

test("all 26 stem-verified BFAP science overrides resolve to real bank rows", () => {
  const entries = Object.entries(BFAP_SCIENCE_KEY_OVERRIDES);
  assert.equal(entries.length, 26);
  const byKey = new Map(USAT_ELITE_BANK.map((q) => [q.key, q]));
  for (const [key, target] of entries) {
    const q = byKey.get(key);
    assert.ok(q, `override key ${key} must exist in USAT_ELITE_BANK`);
    const topic = String(q.topic ?? "").replace(/\\(["'])/g, "$1");
    assert.equal(bfapScienceTarget(q.subject, topic, key), target, key);
  }
  // Chlorophyll-Mg twins must land in the same FSc plant-water/minerals chapter.
  for (const k of ["usat-el-b-030", "usat-hec3-535"]) {
    const q = byKey.get(k)!;
    assert.equal(bfapScienceTarget(q.subject, String(q.topic ?? ""), k), "fsc-bio-plant-water");
  }
});

test("stemsAreTwins number guard keeps 5 km vs 7 km items apart", () => {
  const a = makeRow({ stem: "A car accelerates from rest for 5 s at 2 m/s². What is its final speed?", subject: "Physics" });
  const b = makeRow({ key: "row-2", stem: "A car accelerates from rest for 7 s at 2 m/s². What is its final speed?", subject: "Physics" });
  assert.equal(stemsAreTwins(a, b), false);
});

test("option-carried short stems are twins only when all four options also match", () => {
  const a = makeRow({ stem: "Pick the correctly spelled word.", subject: "English" });
  const diffOptions = makeRow({
    key: "row-2",
    stem: "Pick the correctly spelled word.",
    subject: "English",
    optionsSig: "accomodate | accommodate | acommodate | accomodate",
  });
  assert.equal(stemsAreTwins(a, diffOptions), false);
  const sameFourReordered = makeRow({ key: "row-3", stem: "Pick the correctly spelled word:", subject: "English" });
  assert.equal(stemsAreTwins(a, sameFourReordered), true);
  // Tiny generic stems never match.
  assert.equal(
    stemsAreTwins(
      makeRow({ stem: "Light is a:", subject: "Physics" }),
      makeRow({ key: "row-4", stem: "Light is a:", subject: "Physics" }),
    ),
    false,
  );
});

test("true key conflict is retained and recorded, never silently collapsed", () => {
  const a = makeRow({ key: "own-1", answer: "A", correctOptionText: "Mitochondrion" });
  const b = makeRow({ key: "shared-1", bank: "bfap", answer: "C", correctOptionText: "Ribosome" });
  const pool = selectChapterPool([a], [b]);
  assert.equal(pool.collapsed.length, 0);
  assert.deepEqual(pool.variantsKept, [{ a: "own-1", b: "shared-1" }]);
  assert.deepEqual(pool.own.map((r) => r.key), ["own-1"]);
  assert.deepEqual(pool.shared.map((r) => r.key), ["shared-1"]);
});

test("re-lettered / parenthetical-reordered twins collapse while bank rows stay untouched", () => {
  const a = makeRow({
    key: "own-fert",
    stem: "In humans, fertilisation normally occurs in the:",
    answer: "D",
    correctOptionText: "Oviduct (fallopian tube)",
    target: "unit:B-08",
    primaryUnitId: "B-08",
  });
  const b = makeRow({
    key: "shared-fert",
    bank: "bfap",
    stem: "In humans, fertilisation normally occurs in the:",
    answer: "C",
    correctOptionText: "Fallopian tube (oviduct)",
    target: "unit:B-08",
    primaryUnitId: "B-08",
  });
  const pool = selectChapterPool([a], [b]);
  assert.equal(pool.collapsed.length, 1);
  assert.equal(pool.variantsKept.length, 0);
  assert.deepEqual(pool.shared, []);
  // Original MDCAT bank rows were not re-keyed or deleted.
  assert.equal(MDCAT_QUESTIONS.find((q) => q.key === "f5e4d3c2-b1a0-9f8e-7d6c-555555555504")?.correct_answer, "D");
  assert.equal(MDCAT_QUESTIONS.find((q) => q.key === "bank2-bio-007-fertilisation-site")?.correct_answer, "C");
});

test("accounting conserves every MDCAT (1,304 after Batch 5) and BFAP (417) input row with zero unplaced", () => {
  const d = getExamChapterData();
  const mdcatTotal = MDCAT_QUESTIONS.length;
  assert.equal(mdcatTotal, 1304); // 929 base + 147 Batch-1 + 180 Batch-2/3/4 + 48 Batch-5
  assert.equal(USAT_ELITE_BANK.length, 417);
  assert.equal(d.accounting.inputRows, mdcatTotal + 417);
  assert.equal(d.accounting.mdcatAccounted, mdcatTotal);
  assert.equal(d.accounting.bfapAccounted, 417);
  assert.deepEqual(d.accounting.unplacedRows, []);
  assert.equal(d.accounting.unplayableRows, 0);
  const officialRuns = Object.entries(d.runs).filter(([id]) => /^mdcat:(?:B|C|P|E|LR)-\d{2}$/.test(id));
  assert.equal(officialRuns.length, 61);
  assert.ok(officialRuns.every(([, run]) => run.ownKeys.length > 0), "all 61 PMDC units must have MDCAT-own originals");
  assert.equal(officialRuns.filter(([id]) => /^mdcat:[BCP]-/.test(id)).length, 52);

  const placedSum = Object.values(d.accounting.placedByBankAndTarget).reduce((a, b) => a + b, 0);
  assert.equal(placedSum, mdcatTotal + 417);

  // MDCAT own rows: playable + collapsed own = mdcatTotal.
  const mdcatOwnCollapsed = d.accounting.collapsedPairs.filter((p) => p.track === "mdcat" && p.bank === "mdcat").length;
  assert.equal(d.tracks.mdcat.totals.ownPlayable + mdcatOwnCollapsed, mdcatTotal);
  // BFAP own rows: playable + collapsed own = 417.
  const bfapOwnCollapsed = d.accounting.collapsedPairs.filter((p) => p.track === "bfap" && p.bank === "bfap").length;
  assert.equal(d.tracks.bfap.totals.ownPlayable + bfapOwnCollapsed, 417);
  // Cross-bank union on MDCAT = mdcatTotal MDCAT + 177 BFAP science (240 BFAP Quant/Verbal stay out).
  const bfapScience = USAT_ELITE_BANK.filter((q) => ["Biology", "Chemistry", "Physics"].includes(q.subject)).length;
  const mdcatCollapsedTotal = d.accounting.collapsedPairs.filter((p) => p.track === "mdcat").length;
  assert.equal(d.tracks.mdcat.totals.playable + mdcatCollapsedTotal, mdcatTotal + bfapScience);
  // Cross-bank union on BFAP = 417 BFAP + MDCAT science (MDCAT English + LR stay out).
  const mdcatScience = MDCAT_QUESTIONS.filter((q) => ["Biology", "Chemistry", "Physics"].includes(q.subject)).length;
  const bfapCollapsedTotal = d.accounting.collapsedPairs.filter((p) => p.track === "bfap").length;
  assert.equal(d.tracks.bfap.totals.playable + bfapCollapsedTotal, 417 + mdcatScience);
  // Verified cross-bank allosteric-inhibitor twin collapses inside B-06.
  const planB06 = d.runs["mdcat:B-06"];
  assert.ok(planB06.sharedKeys.includes("usat-el-b-013"));
  assert.ok(!planB06.sharedKeys.includes("usat-hec3-502"));
  assert.ok(planB06.duplicatesCollapsed >= 1);
  // Short 4-token magnetic-flux stems with differing distractors are conservatively kept.
  const planP10 = d.runs["mdcat:P-10"];
  assert.ok(planP10.ownKeys.includes("cd4480fd-4dcb-5100-9e80-9d966948d30d"));
  assert.ok(planP10.sharedKeys.includes("usat-el-p-007"));
});

test("own-first ordering holds for MDCAT, NUMS and BFAP chapter runs", () => {
  const d = getExamChapterData();
  const m = d.runs["mdcat:B-04"];
  assert.ok(m.ownKeys.length > 0 && m.sharedKeys.length > 0);
  assert.deepEqual(m.orderedKeys, [...m.ownKeys, ...m.sharedKeys]);
  for (const k of m.ownKeys) assert.equal(m.keySourceBank[k], "mdcat");
  for (const k of m.sharedKeys) assert.equal(m.keySourceBank[k], "bfap");

  const b = d.runs["bfap:B-04"];
  for (const k of b.ownKeys) assert.equal(b.keySourceBank[k], "bfap");
  for (const k of b.sharedKeys) assert.equal(b.keySourceBank[k], "mdcat");

  const n = d.runs["nums:NB-04"];
  assert.equal(n.ownKeys.length, 0);
  const firstBfap = n.orderedKeys.findIndex((k) => n.keySourceBank[k] === "bfap");
  const lastMdcat = n.orderedKeys.map((k, i) => (n.keySourceBank[k] === "mdcat" ? i : -1)).filter((i) => i >= 0).pop()!;
  if (firstBfap >= 0) assert.ok(lastMdcat < firstBfap);
  // Overlapping Cell chapter is genuinely playable in all three exams.
  assert.ok(m.orderedKeys.length >= 20 && b.orderedKeys.length >= 20 && n.orderedKeys.length >= 20);
});

test("NUMS merges NE-03..05 into NE-02 without counting E-02 four times", () => {
  const d = getExamChapterData();
  assert.equal(d.runs["nums:NE-03"], undefined);
  assert.equal(d.runs["nums:NE-04"], undefined);
  assert.equal(d.runs["nums:NE-05"], undefined);
  const ne02 = d.runs["nums:NE-02"];
  assert.ok(ne02.orderedKeys.length > 70);
  const seen = new Set<string>();
  for (const ch of d.tracks.nums.subjects.find((s) => s.name === "English")!.chapters) {
    for (const k of d.runs[`nums:${ch.id}`].orderedKeys) {
      assert.equal(seen.has(k), false, `NUMS English key ${k} appeared twice`);
      seen.add(k);
    }
  }
  assert.equal(
    NUMS_CONTENT_AREAS.filter((a) => a.subject === "English").length,
    6,
  );
  // LR themes are exposed on MDCAT and explicitly excluded from NUMS Paper-I.
  assert.ok(d.runs["mdcat:LR-05"].ownKeys.includes("bank2-lr-008-course-of-action"));
  assert.ok(d.tracks.nums.excludedUnits.some((e) => e.unitId.startsWith("LR-")));
  assert.ok(d.tracks.nums.specialSets[0].href?.includes("set=nums-2025-recall"));
});

test("run fingerprints are deterministic, order-sensitive, and slice-aware", () => {
  const d1 = getExamChapterData();
  const d2 = getExamChapterData();
  assert.equal(d1.runs["mdcat:B-04"].fingerprint, d2.runs["mdcat:B-04"].fingerprint);
  const keys = d1.runs["mdcat:B-04"].orderedKeys;
  assert.equal(runFingerprint(keys), runFingerprint([...keys]));
  assert.notEqual(runFingerprint(keys), runFingerprint([...keys].reverse()));
  assert.notEqual(runFingerprint(keys), runFingerprint([...keys, "extra-key"]));

  const full = resolveChapterSession("mdcat:B-04");
  const sliced = resolveChapterSession("mdcat:B-04", 10);
  assert.ok(full && sliced);
  assert.equal(sliced.questions.length, 10);
  assert.deepEqual(sliced.plan.orderedKeys, full.plan.orderedKeys.slice(0, 10));
  assert.notEqual(sliced.plan.fingerprint, full.plan.fingerprint);
  assert.equal(resolveChapterSession("mdcat:NOPE"), null);

  const lr = resolveChapterSession("mdcat:LR-01");
  assert.ok(lr && lr.questions.length >= 2);
  const recall = resolveNumsRecallSession("Biology");
  assert.ok(recall && recall.questions.length === 39);
  const subjRun = resolveTrackSession("mdcat", "Biology");
  assert.ok(subjRun && subjRun.questions.length === d1.tracks.mdcat.subjects.find((s) => s.name === "Biology")!.playableCount);
  const unique = new Set(subjRun.plan.orderedKeys);
  assert.equal(unique.size, subjRun.plan.orderedKeys.length);
});

test("BFAP drill has no catch-all More Verbal / More Quantitative buckets", () => {
  const drill = deriveUsatDrill(USAT_ELITE_BANK);
  for (const name of ["Verbal", "Quantitative"]) {
    assert.deepEqual(
      drill[name].filter((s) => s.name.startsWith("More ")).map((s) => s.name),
      [],
    );
  }
});

test("all 16 flashcard decks have chapter metadata and every unit reference is real", () => {
  const d = getExamChapterData();
  const mdcatChapterIds = new Set(d.tracks.mdcat.subjects.flatMap((s) => s.chapters.map((c) => c.id)));
  assert.equal(FLASHCARD_DECKS.length, 16);
  assert.equal(new Set(DECK_CHAPTER_META.map((m) => m.deckId)).size, 16);
  for (const deck of FLASHCARD_DECKS) {
    const meta = DECK_CHAPTER_META.find((m) => m.deckId === deck.id);
    assert.ok(meta, `deck ${deck.id} missing chapter meta`);
    for (const u of meta.unitIds) assert.ok(mdcatChapterIds.has(u), `${deck.id} references unknown unit ${u}`);
    if (meta.primaryUnitId) assert.ok(meta.unitIds.includes(meta.primaryUnitId));
  }
});

test("deckFitForTrack exposes shared FSc decks to HEC and holds PMDC-only decks back from NUMS", () => {
  const countFor = (track: "mdcat" | "nums" | "bfap") => {
    const eligible = FLASHCARD_DECKS.filter((d) => deckFitForTrack(d.id, track).eligible);
    return { decks: eligible.length, cards: eligible.reduce((n, d) => n + d.cards.length, 0) };
  };
  assert.deepEqual(countFor("bfap"), { decks: 16, cards: 409 });
  assert.deepEqual(countFor("mdcat"), { decks: 14, cards: 337 });
  assert.deepEqual(countFor("nums"), { decks: 13, cards: 313 });
  const d = getExamChapterData();
  for (const track of ["mdcat", "nums", "bfap"] as const) {
    assert.equal(d.tracks[track].totals.decks, countFor(track).decks);
    assert.equal(d.tracks[track].totals.cards, countFor(track).cards);
    assert.equal(deckFitForTrack("bio-cell", track).eligible, true);
  }
  assert.equal(deckFitForTrack("physics-vectors-ac", "nums").eligible, false);
  assert.match(ineligibleDeckReason("physics-vectors-ac", "nums") ?? "", /P-01/);
  assert.equal(deckFitForTrack("bio-physiology", "nums").fit, "partial");
  assert.equal(deckSubjectForTrack({ id: "usat-m-core", subject: "Mathematics" }, "bfap"), "Quantitative");
  assert.equal(deckSubjectForTrack({ id: "eng-vocab", subject: "English" }, "bfap"), "Verbal");
});
