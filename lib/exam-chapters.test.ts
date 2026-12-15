import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BFAP_SCIENCE_KEY_OVERRIDES,
  NUMS_CONTENT_AREAS,
  bfapScienceTarget,
} from "./exam-overlap.ts";
import {
  optionsSignature,
  partitionTrackChapters,
  runFingerprint,
  selectChapterPool,
  stemsAreTwins,
  type ClassifiedOriginalRow,
} from "./exam-chapters-core.ts";
import { PMDC_SUBJECTS, PMDC_UNITS } from "./pmdc-curriculum.ts";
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

test("all 29 stem/topic-verified BFAP science overrides resolve to real bank rows", () => {
  const entries = Object.entries(BFAP_SCIENCE_KEY_OVERRIDES);
  assert.equal(entries.length, 29);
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

test("accounting conserves every MDCAT (1,376 after Batch 6) and BFAP (465) input row with zero unplaced", () => {
  const d = getExamChapterData();
  const mdcatTotal = MDCAT_QUESTIONS.length;
  assert.equal(mdcatTotal, 1376); // prior 1,304 + 72 Batch-6 shared-science/LR rows
  assert.equal(USAT_ELITE_BANK.length, 465);
  assert.equal(d.accounting.inputRows, mdcatTotal + 465);
  assert.equal(d.accounting.mdcatAccounted, mdcatTotal);
  assert.equal(d.accounting.bfapAccounted, 465);
  assert.deepEqual(d.accounting.unplacedRows, []);
  assert.equal(d.accounting.unplayableRows, 0);
  const officialRuns = Object.entries(d.runs).filter(([id]) => /^mdcat:(?:B|C|P|E|LR)-\d{2}$/.test(id));
  assert.equal(officialRuns.length, 61);
  assert.ok(officialRuns.every(([, run]) => run.ownKeys.length > 0), "all 61 PMDC units must have MDCAT-own originals");
  assert.equal(officialRuns.filter(([id]) => /^mdcat:[BCP]-/.test(id)).length, 52);

  const placedSum = Object.values(d.accounting.placedByBankAndTarget).reduce((a, b) => a + b, 0);
  assert.equal(placedSum, mdcatTotal + 465);

  // MDCAT own rows: playable + collapsed own = mdcatTotal.
  const mdcatOwnCollapsed = d.accounting.collapsedPairs.filter((p) => p.track === "mdcat" && p.bank === "mdcat").length;
  assert.equal(d.tracks.mdcat.totals.ownPlayable + mdcatOwnCollapsed, mdcatTotal);
  // BFAP own rows: playable + collapsed own = 465.
  const bfapOwnCollapsed = d.accounting.collapsedPairs.filter((p) => p.track === "bfap" && p.bank === "bfap").length;
  assert.equal(d.tracks.bfap.totals.ownPlayable + bfapOwnCollapsed, 465);
  // Cross-bank union on MDCAT = mdcatTotal MDCAT + 201 BFAP science (264 BFAP Quant/Verbal stay out).
  const bfapScience = USAT_ELITE_BANK.filter((q) => ["Biology", "Chemistry", "Physics"].includes(q.subject)).length;
  const mdcatCollapsedTotal = d.accounting.collapsedPairs.filter((p) => p.track === "mdcat").length;
  assert.equal(d.tracks.mdcat.totals.playable + mdcatCollapsedTotal, mdcatTotal + bfapScience);
  // Cross-bank union on BFAP = 465 BFAP + MDCAT science (MDCAT English + LR stay out).
  const mdcatScience = MDCAT_QUESTIONS.filter((q) => ["Biology", "Chemistry", "Physics"].includes(q.subject)).length;
  const bfapCollapsedTotal = d.accounting.collapsedPairs.filter((p) => p.track === "bfap").length;
  assert.equal(d.tracks.bfap.totals.playable + bfapCollapsedTotal, 465 + mdcatScience);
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

test("Batch 6 expands exact thin MDCAT/NUMS/BFAP decks without claiming FSc-only PMDC units", () => {
  const d = getExamChapterData();
  const chapter = (track: "mdcat" | "nums" | "bfap", id: string) =>
    d.tracks[track].subjects.flatMap((s) => s.chapters).find((c) => c.id === id);

  for (const [mdcatId, numsId] of [
    ["C-07", "NC-07"],
    ["C-17", "NC-17"],
    ["C-19", "NC-19"],
    ["P-04", "NP-03"],
    ["P-11", "NP-09"],
  ] as const) {
    assert.equal(chapter("mdcat", mdcatId)?.ownCount, 24, mdcatId);
    assert.equal(chapter("nums", numsId)?.playableCount, 24, numsId);
    assert.equal(chapter("bfap", mdcatId)?.playableCount, 24, `bfap:${mdcatId}`);
  }
  assert.equal(chapter("mdcat", "LR-05")?.ownCount, 8);
  assert.equal(chapter("mdcat", "LR-06")?.ownCount, 9);
  assert.equal(chapter("nums", "NB-10")?.playableCount, 15);
  assert.equal(chapter("nums", "NB-06")?.playableCount, 19);
  assert.equal(chapter("bfap", "fsc:fsc-bio-monera")?.ownCount, 15);
  assert.equal(chapter("bfap", "fsc:fsc-bio-diversity")?.ownCount, 19);

  // FSc-only Monera/Animalia supplement MDCAT's broader FSc union, never its 61-unit own count.
  assert.equal(chapter("mdcat", "NB-10"), undefined);
  assert.equal(Object.keys(d.runs).filter((id) => /^mdcat:(?:B|C|P|E|LR)-\d{2}$/.test(id)).length, 61);
  for (const k of ["bfap-b6-monera-01", "bfap-b6-monera-02", "bfap-b6-monera-12"]) {
    const q = USAT_ELITE_BANK.find((row) => row.key === k)!;
    assert.equal(bfapScienceTarget(q.subject, q.topic, q.key), "fsc-bio-monera");
  }
  assert.deepEqual(
    [d.tracks.mdcat.totals.playable, d.tracks.nums.totals.playable, d.tracks.bfap.totals.playable],
    [1573, 1230, 1603],
  );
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
  const sectionOf = (subject: string, topic: string) => deriveUsatDrill([{ subject, topic }])[subject][0]?.name;
  assert.equal(sectionOf("Quantitative", "Mensuration — Circle Sectors"), "Geometry, Mensuration & Trigonometry");
  assert.equal(sectionOf("Quantitative", "Time & Work — Partial Collaboration"), "Pipes, Cisterns & Work");
  assert.equal(sectionOf("Quantitative", "Time & Work — Wage Distribution"), "Pipes, Cisterns & Work");
  assert.equal(sectionOf("Verbal", "Parts of speech — verb form"), "Parts of Speech");
  assert.equal(sectionOf("Verbal", "Parts of speech — particles and prepositions"), "Parts of Speech");
  const d = getExamChapterData();
  assert.equal(d.runs["bfap:bfap-group:Quantitative:Geometry, Mensuration & Trigonometry"].orderedKeys.length, 21);
  assert.equal(d.runs["bfap:bfap-group:Quantitative:Pipes, Cisterns & Work"].orderedKeys.length, 14);
  assert.equal(d.runs["bfap:bfap-group:Verbal:Parts of Speech"].orderedKeys.length, 13);
  assert.equal(d.runs["bfap:bfap-group:Verbal:Comprehension & Idioms"].orderedKeys.length, 11);
  assert.ok(d.runs["bfap:bfap-group:Verbal:Parts of Speech"].orderedKeys.includes("usat-el-v-060"));
  assert.ok(d.runs["bfap:bfap-group:Verbal:Parts of Speech"].orderedKeys.includes("usat-el-v-059"));
});

test("all 22 flashcard decks have chapter metadata, real units and UI-consistent audience overlaps", () => {
  const d = getExamChapterData();
  const mdcatChapterIds = new Set(d.tracks.mdcat.subjects.flatMap((s) => s.chapters.map((c) => c.id)));
  assert.equal(FLASHCARD_DECKS.length, 22);
  assert.equal(FLASHCARD_DECKS.reduce((n, deck) => n + deck.cards.length, 0), 463);
  assert.equal(DECK_CHAPTER_META.length, FLASHCARD_DECKS.length);
  assert.equal(new Set(DECK_CHAPTER_META.map((m) => m.deckId)).size, FLASHCARD_DECKS.length);
  for (const deck of FLASHCARD_DECKS) {
    const meta = DECK_CHAPTER_META.find((m) => m.deckId === deck.id);
    assert.ok(meta, `deck ${deck.id} missing chapter meta`);
    for (const u of meta.unitIds) assert.ok(mdcatChapterIds.has(u), `${deck.id} references unknown unit ${u}`);
    if (meta.primaryUnitId) assert.ok(meta.unitIds.includes(meta.primaryUnitId));
    for (const track of ["mdcat", "nums", "bfap"] as const) {
      const fit = deckFitForTrack(deck.id, track);
      assert.equal(fit.eligible, fit.overlaps.includes(track), `${deck.id}/${track} eligibility and overlap badges agree`);
      assert.equal(new Set(fit.overlaps).size, fit.overlaps.length);
    }
  }
  assert.equal(FLASHCARD_DECKS.filter((deck) => deckFitForTrack(deck.id, "nums").fit === "partial").length, 7);
  assert.equal(deckFitForTrack("hec-pre-med-bio", "mdcat").eligible, false);
  assert.match(ineligibleDeckReason("hec-pre-med-bio", "mdcat") ?? "", /BFAP-specific extras/);
  assert.equal(deckFitForTrack("hec-pre-med-bio", "nums").fit, "partial");
  assert.deepEqual(deckFitForTrack("hec-pre-med-phys", "bfap").overlaps, ["nums", "bfap"]);
});

test("deckFitForTrack exposes shared FSc decks to HEC and holds PMDC-only decks back from NUMS", () => {
  const countFor = (track: "mdcat" | "nums" | "bfap") => {
    const eligible = FLASHCARD_DECKS.filter((d) => deckFitForTrack(d.id, track).eligible);
    return { decks: eligible.length, cards: eligible.reduce((n, d) => n + d.cards.length, 0) };
  };
  assert.deepEqual(countFor("bfap"), { decks: 22, cards: 463 });
  assert.deepEqual(countFor("mdcat"), { decks: 18, cards: 373 });
  assert.deepEqual(countFor("nums"), { decks: 19, cards: 367 });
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

test("MDCAT Practice lists all 5 subjects and all 61 official units in exact PMDC order, separate from 18 extras", () => {
  const d = getExamChapterData();
  const catalog = d.tracks.mdcat;
  const expectedOrder = ["Biology", "Chemistry", "Physics", "English", "Logical Reasoning"];
  assert.deepEqual(catalog.subjects.map((s) => s.name), expectedOrder);
  assert.deepEqual(PMDC_SUBJECTS.map((s) => s.subject), expectedOrder);

  let officialTotal = 0;
  let supplementalTotal = 0;
  let officialQuestions = 0;
  const seenUnitIds = new Set<string>();

  for (const subject of catalog.subjects) {
    const summary = PMDC_SUBJECTS.find((s) => s.subject === subject.name)!;
    const registryUnits = PMDC_UNITS.filter((u) => u.subject === subject.name);
    const { primary, supplemental } = partitionTrackChapters(subject.chapters, "mdcat");

    assert.equal(primary.length, summary.official_unit_count, subject.name);
    assert.deepEqual(primary.map((c) => c.id), registryUnits.map((u) => u.id), subject.name);
    assert.deepEqual(primary.map((c) => c.code), registryUnits.map((u) => u.id), subject.name);
    assert.equal(primary.length + supplemental.length, subject.chapters.length, subject.name);

    for (const chapter of primary) {
      assert.equal(chapter.kind, "official_unit", chapter.id);
      assert.ok(chapter.playableCount > 0, `${chapter.id} must have a playable run`);
      assert.ok(!seenUnitIds.has(chapter.id), `duplicate ${chapter.id}`);
      seenUnitIds.add(chapter.id);
      const run = resolveChapterSession(`mdcat:${chapter.id}`, 10);
      assert.ok(run, `${chapter.id} session resolves`);
      assert.equal(run.questions.length, Math.min(10, chapter.playableCount), chapter.id);
    }
    for (const chapter of supplemental) {
      assert.ok(
        ["fsc_extra", "broader_grouping", "legacy_grouping"].includes(chapter.kind),
        `${chapter.id} must remain explicitly supplemental`,
      );
      assert.ok(!seenUnitIds.has(chapter.id), `${chapter.id} cannot shadow an official unit`);
      assert.ok(chapter.playableCount > 0, `${chapter.id} supplemental run stays playable`);
    }

    officialTotal += primary.length;
    supplementalTotal += supplemental.length;
    officialQuestions += primary.reduce((sum, c) => sum + c.playableCount, 0);
  }

  assert.equal(officialTotal, 61);
  assert.equal(seenUnitIds.size, 61);
  assert.equal(supplementalTotal, 18);
  assert.equal(officialTotal + supplementalTotal, catalog.totals.chaptersTotal);
  assert.ok(officialQuestions < catalog.totals.playable);
  assert.equal(catalog.totals.playable, 1573);
});
