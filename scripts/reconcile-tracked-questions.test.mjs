// Unit + read-only integration tests for scripts/reconcile-tracked-questions.mjs.
//
// Run: npm test  (or node --import ./scripts/_jev-serveronly-hook.mjs --test scripts/reconcile-tracked-questions.test.mjs)
// Nothing here mutates question banks, knowledge-base sources, content/, or Supabase.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import {
  ROOT,
  compactNotation,
  contentTokens,
  correctOptionOf,
  exactContentKey,
  findNearDuplicatePairs,
  jaccard,
  optionKey,
  optionSetKey,
  parseArkUnitwiseDump,
  parseHaziqMarkdown,
  parseMcqUniversePageDump,
  parseNumberedPageDump,
  parseQuotedSheetRows,
  parseRfc4180Csv,
  parseStructuredMcqUniverse,
  runReconciliation,
  sha256,
  stemKey,
  trailingPageNumberMatch,
} from "./reconcile-tracked-questions.mjs";

const AUDIT_DIR = path.join(ROOT, "data/question-bank/audits");

function snapshotDir(dir) {
  if (!existsSync(dir)) return null;
  const snap = {};
  for (const name of readdirSync(dir).sort()) {
    const full = path.join(dir, name);
    snap[name] = sha256(readFileSync(full));
  }
  return snap;
}

test("RFC4180 CSV parser handles commas, escaped quotes, CRLF, and embedded newlines", () => {
  const csv =
    'Q#,Subject,Question,Answer\r\n' +
    '1,Biology,"Which organelle, called the ""powerhouse"", makes ATP?",Mitochondrion\r\n' +
    '2,Chemistry,"Multi-line stem:\r\nWhat is pH of 0.01 M HCl?",2\r\n' +
    '\r\n';
  const rows = parseRfc4180Csv(csv);
  assert.equal(rows.length, 3);
  assert.deepEqual(rows[0], ["Q#", "Subject", "Question", "Answer"]);
  assert.equal(rows[1][2], 'Which organelle, called the "powerhouse", makes ATP?');
  assert.equal(rows[2][2], "Multi-line stem:\r\nWhat is pH of 0.01 M HCl?");
});

test("quote-aware sheet parser preserves five options A–E (including key E) and flags short rows", () => {
  const text = [
    "A\tB\tC\tD\tE\tQ#\tStatement\tAnswer\tExplanation",
    '"x + 1"\t"x - 1"\t"2x"\t"x²"\t"x² + 1"\t"7"\t"If f(x) = x, then f(x)² + 1 is:"\t"E"\t"Direct substitution."',
    '"α"\t"β"\t"γ"\t"δ"\t"ε" "Statement without Q# column"\t"A"\t"Because α."',
    '"only"\t"three"\t"fields"',
  ].join("\r\n");
  const { rows } = parseQuotedSheetRows(text);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].malformed, false);
  assert.equal(rows[0].options.length, 5);
  assert.equal(rows[0].options[4], "x² + 1");
  assert.equal(rows[0].questionNumber, "7");
  assert.equal(rows[0].stem, "If f(x) = x, then f(x)² + 1 is:");
  assert.equal(rows[0].answer, "E");
  assert.equal(rows[0].explanation, "Direct substitution.");
  assert.equal(rows[1].malformed, false);
  assert.equal(rows[1].options[4], "ε");
  assert.equal(rows[1].questionNumber, null);
  assert.equal(rows[1].answer, "A");
  assert.equal(rows[2].malformed, true);

  const real = parseQuotedSheetRows(readFileSync(path.join(ROOT, "knowledge-base/questions/new_mcqs_for_sheet.tsv"), "utf8"));
  assert.ok(real.rows.length > 0);
  for (const row of real.rows.filter((r) => !r.malformed)) {
    assert.equal(row.options.length, 5);
    assert.ok(row.options.every((o) => o.trim().length > 0));
    assert.match(row.answer, /^[A-E]$/);
  }
});

test("structured MCQUniverse parser accepts A.) markers, detects marked-vs-Answer mismatch, and keeps numeric options intact", () => {
  const md = [
    "## Force And Motion",
    "### Q1: A net force acts on a body; acceleration is:",
    "A.) 2 m/s²",
    "B.) 3 m/s²",
    "C.) 4 m/s² **(answer)**",
    "D.) 37",
    "**Answer: A** — Newton's second law gives F/m.",
    "### Q2. Which quantity is conserved?",
    "A. Momentum",
    "B. Force",
    "C. Power",
    "D. Pressure **(answer)**",
    "**Answer: D**",
  ].join("\n");
  const recs = parseStructuredMcqUniverse(md, "Physics", "fixture.md");
  assert.equal(recs.length, 2);
  assert.deepEqual(recs[0].options, ["2 m/s²", "3 m/s²", "4 m/s²", "37"]);
  assert.equal(recs[0].marked, "C");
  assert.equal(recs[0].answer, "A");
  assert.equal(recs[0].complete, true);
  assert.equal(recs[0].marked_vs_answer_mismatch, true);
  assert.equal(recs[1].marked_vs_answer_mismatch, false);
});

test("exact/option-set keys are sign-safe, order-independent for options, and keyed by correct option text", () => {
  assert.notEqual(optionKey("+4"), optionKey("-4"));
  assert.notEqual(optionKey("x > y"), optionKey("x < y"));
  assert.notEqual(optionKey("√2"), optionKey("2"));
  assert.equal(optionKey("PCl₃"), optionKey("PCl3"));
  assert.equal(stemKey("Cartilage is more diﬀicult to heal:"), stemKey("Cartilage is more difficult to heal"));

  const base = {
    subject: "Chemistry",
    stem: "Cartilage model: diﬀicult choice?",
    options: ["PCl₃", "PCl₅", "+2", "-2"],
    correctText: "PCl₅",
  };
  const reshuffledSameAnswer = {
    ...base,
    stem: "Cartilage model: difficult choice",
    options: ["-2", "PCl₅", "PCl₃", "+2"],
    correctText: correctOptionOf(["-2", "PCl₅", "PCl₃", "+2"], "B"),
  };
  assert.equal(exactContentKey(base), exactContentKey(reshuffledSameAnswer));
  assert.equal(optionSetKey(base), optionSetKey(reshuffledSameAnswer));

  const letterOnlyFlip = { ...reshuffledSameAnswer, correctText: "-2" };
  assert.equal(optionSetKey(base), optionSetKey(letterOnlyFlip));
  assert.notEqual(exactContentKey(base), exactContentKey(letterOnlyFlip));

  const signChanged = { ...base, options: ["PCl₃", "PCl₅", "+2", "+4"], correctText: "+4" };
  assert.notEqual(optionSetKey(base), optionSetKey(signChanged));
  assert.equal(exactContentKey({ ...base, options: ["", "b", "c", "d"] }), null);
});

test("trailingPageNumberMatch pairs alphabetic page-suffixed options but never strips numeric answers", () => {
  const a = [
    "The same atomic number but different atomic masses",
    "The same atomic mass but different atomic numbers",
    "Different numbers of protons and neutrons",
    "Different numbers of electrons 37",
  ];
  const b = [...a.slice(0, 3), "Different numbers of electrons"];
  assert.deepEqual(trailingPageNumberMatch(a, b), [
    { slot: "D", with_suffix: "Different numbers of electrons 37", clean: "Different numbers of electrons" },
  ]);
  assert.equal(trailingPageNumberMatch(["37", "b", "c", "d"], ["3", "b", "c", "d"]), null);
  assert.equal(trailingPageNumberMatch(["180 2", "b", "c", "d"], ["180", "b", "c", "d"]), null);
  assert.equal(trailingPageNumberMatch(["37", "b", "c", "d"], ["37", "b", "c", "d"]), null);
  assert.equal(trailingPageNumberMatch(["alpha 12", "b", "c", "d"], ["beta", "b", "c", "d"]), null);
});

test("numbered DONE_* page dump parser keeps pages, wrapped options, numeric stem continuations, and keys", () => {
  const dump = [
    "=== PAGE 4 ===",
    "1. In 2023, 15 g of solute was dissolved; molarity is:",
    "A. 0.1 M",
    "B. 0.5 M",
    "   (in dilute solution)",
    "C. 1.0 M",
    "D. 2.0 M",
    "Ans: B",
    "=== PAGE 5 ===",
    "2. Which organelle makes ATP?",
    "A) Nucleus",
    "B) Ribosome",
    "C) Mitochondrion",
    "D) Lysosome",
    "Answer: C",
  ].join("\n");
  const recs = parseNumberedPageDump(dump, { subject: "Chemistry", year: "2023", file: "pyq.txt" });
  assert.equal(recs.length, 2);
  assert.equal(recs[0].page, 4);
  assert.equal(recs[0].options[1], "0.5 M (in dilute solution)");
  assert.equal(recs[0].answer, "B");
  assert.equal(recs[1].page, 5);
  assert.equal(recs[1].answer, "C");
  assert.equal(recs[1].optionCount, 4);
});

test("Haziq parser: codes beat free-text words, SCI passages map to science reasoning, Part 2 never inherits stale subjects", () => {
  const md = [
    "# ━━━━ BIOLOGY ━━━━",
    "## BIO-05 — Enzymes & Biochemistry",
    "⭐ **Q1.** [ 2021] Which macromolecule catalyzes reactions?",
    "- A. Lipids",
    "- B. Enzymes",
    "- C. Starch",
    "**Answer: B** [Official Sample]",
    "## BIO-06 — Human Physiology: Blood Groups",
    "**Q2.** Universal donor blood group? **Answer: O** [Official Sample]",
    "# ━━━━ SCIENCE REASONING ━━━━",
    "## SCI-01 — Biology Reasoning Passages",
    "### Passage A: Enzymes",
    "**Q3.** Which factor denatures enzymes?",
    "- A. Heat",
    "- B. Salt",
    "- C. Water",
    "- D. Sugar",
    "**Answer: A**",
    "## EXTRA PHYSICS — From 2013 Paper",
    "🔥 **Q4.** Pfund series lies in:",
    "- A. UV",
    "- B. IR",
    "**Answer: B**",
    "# PART 2: EXTRA & UNCATEGORIZED PAST PAPER MCQS",
    "> **NOTE:** Re-numbered to continue the sequence.",
    "**Q5.** [ Past Paper] Which of the plastid derivatives is involved in pollination?",
    "- A. A",
    "- B. B",
    "- C. C",
    "- D. D",
    "**Answer: A**",
    "CHEMISTRY",
    "**Q6.** Henderson equation? **Answer:** pH = pKa + log[salt]/[acid]",
    "MATHS REASONING",
    "Q7.",
    "How many triangles are there in the figure?",
    "- A. 9",
    "- B. 10",
    "- C. 12",
    "- D. 13",
    "TEST SERIES",
    "**Q8.** Mixed next-paper item without a printed subject divider:",
    "- A. One",
    "- B. Two",
    "- C. Three",
    "- D. Four",
    "# 📊 FINAL STATISTICS",
    "**Q99.** Not a real question inside statistics",
  ].join("\n");
  const recs = parseHaziqMarkdown(md, "haziq.md");
  assert.equal(recs.length, 8);
  assert.equal(recs[0].subject, "Biology");
  assert.match(recs[0].section, /^BIO-05/);
  assert.equal(recs[0].officialSample, true);
  assert.deepEqual(recs[0].years, ["2021"]);
  assert.equal(recs[0].complete, false); // 3 options in source -> incomplete, never padded
  assert.equal(recs[1].subject, "Biology");
  assert.equal(recs[1].answer, null);
  assert.match(recs[1].freeTextAnswer, /^O\b/);
  assert.equal(recs[1].stem.includes("Answer"), false);
  assert.equal(recs[2].subject, "Biology");
  assert.equal(recs[2].format, "science_reasoning_passage");
  assert.match(recs[2].section, /^SCI-01/);
  assert.equal(recs[2].complete, true);
  assert.equal(recs[3].subject, "Physics");
  assert.match(recs[3].section, /^EXTRA PHYSICS/);
  assert.equal(recs[4].subject, null); // NOT Physics from Q4
  assert.equal(recs[4].uncategorized, true);
  assert.equal(recs[4].complete, true);
  assert.equal(recs[5].subject, "Chemistry");
  assert.match(recs[5].freeTextAnswer, /^pH = pKa/);
  assert.equal(recs[5].answer, null);
  assert.equal(recs[6].subject, "Mathematics");
  assert.equal(recs[6].recallNote, true);
  assert.equal(recs[6].diagram, true);
  assert.equal(recs[6].complete, false); // recall notes are never clean MCQs
  assert.equal(recs[7].subject, null); // TEST SERIES starts a fresh embedded paper
  assert.equal(recs[7].paperMarker, "TEST SERIES");
});

test("ARK parser assigns two-column options by printed slot, ignores all-caps option text as unit titles, and joins unit ANSWERS tables", () => {
  const ark = [
    "=== PAGE 2 ===",
    "MEDICAL COLLEGE APTITUDE",
    "TEST - PHYSICS",
    "=== PAGE 3 ===",
    "Page 2 of 47",
    "1. MODERN PHYSICS",
    "2012",
    "Q.1",
    "Charge is expressed in base units as:",
    "A) As",
    "C) Am",
    "B) Js-1",
    "D) G0",
    "Q.2",
    "Ratio value is:",
    "A) 2",
    "C) 4",
    "B) 1/2",
    "D) -3",
    "ANSWERS",
    "Q.1",
    "A",
    "Q.2",
    "X",
    "=== PAGE 4 ===",
    "Page 3 of 47",
    "FORCES",
    "2011",
    "Q.1",
    "Weight of person in lift moving up at constant speed:",
    "A) mg + mv",
    "C) mg - mv",
    "B) mg",
    "D) zero",
    "ANSWERS",
    "Q.1",
    "B",
  ].join("\r\n");
  const recs = parseArkUnitwiseDump(ark, "ark.txt");
  assert.equal(recs.length, 3); // answer-table Q.n rows are never emitted as questions
  assert.equal(recs.qMarkerCount, 3);
  assert.deepEqual(recs[0].options, ["As", "Js-1", "Am", "G0"]);
  assert.equal(recs[0].unitHeading, "1. MODERN PHYSICS");
  assert.equal(recs[0].year, "2012");
  assert.equal(recs[0].answer, "A");
  assert.equal(recs[0].keySource, "ark_unit_answer_table");
  assert.equal(recs[1].unitHeading, "1. MODERN PHYSICS"); // "B) 1/2" did not clobber the unit
  assert.deepEqual(recs[1].options, ["2", "1/2", "4", "-3"]);
  assert.equal(recs[1].answer, null);
  assert.equal(recs[1].keySource, "ark_unit_answer_table_cancelled_X");
  assert.equal(recs[2].unitHeading, "FORCES");
  assert.equal(recs[2].answer, "B");
  assert.deepEqual(recs.answerTableStats, {
    answerTableCount: 2,
    answerKeyEntries: 3,
    cancelledKeyEntries: 1,
    joinedKeys: 2,
    joinedCancelled: 1,
    ambiguousJoinSkipped: 0,
  });
});

test("MCQUniverse page-dump parser uses H1 subject over folder and filters navigation chrome", () => {
  const page = [
    "**[Contact Us](https://www.mcquniverse.pk/contact/)**",
    "# Most Important Atomic Spectra MCQs with Answers | Physics",
    "## Atomic Spectra MCQs with Answers",
    "Pfund series lies in which region of spectrum?",
    "",
    "The Pfund series lies in the infrared region.",
    "",
    "Leave a Reply",
    "Want to look through some MCQs?",
  ].join("\n");
  const parsed = parseMcqUniversePageDump(page, "Chemistry/atomic_spectra_mcqs.txt");
  assert.equal(parsed.subject, "Physics");
  assert.equal(parsed.chapter, "Atomic Spectra");
  assert.equal(parsed.stemCandidates.length, 1);
  assert.match(parsed.stemCandidates[0].stem, /Pfund series/);

  const rootDump = parseMcqUniversePageDump(
    "# Most Important Macromolecules MCQs with Answers\n## Macromolecules MCQs with Answers\n\nWhich element is always present in proteins?",
    "macromolecules_mcqs.txt"
  );
  assert.equal(rootDump.subject, null);
  assert.equal(rootDump.chapter, "Macromolecules");
});

test("compactNotation folds genotype/trailing-period spacing only for triage, never real answer differences", () => {
  assert.equal(compactNotation("IAIA or IAi."), compactNotation("I A I A or I A i"));
  assert.equal(compactNotation("IAIB"), compactNotation("I A I B"));
  assert.notEqual(compactNotation("24 hours"), compactNotation("Equal to the rotational period of the Earth"));
  assert.notEqual(compactNotation("PCl₃"), compactNotation("PCl₅"));
});

test("jaccard is finite for arrays/Sets and findNearDuplicatePairs enforces threshold, exactId collapse, and maxPairs", () => {
  assert.equal(jaccard([], []), 1);
  assert.equal(jaccard(["a", "b"], ["c"]), 0);
  assert.equal(jaccard(["a", "b"], ["b", "c"]), 1 / 3);
  assert.equal(jaccard(new Set(["a", "b"]), ["a", "b"]), 1);

  const items = [
    { id: "r1", subject: "Physics", bucket: "P-02", stem: "Alpha beta gamma delta epsilon zeta eta theta", exactId: null },
    { id: "r2", subject: "Physics", bucket: "P-02", stem: "Alpha beta gamma delta epsilon zeta eta iota", exactId: null },
    { id: "r3", subject: "Physics", bucket: "P-02", stem: "Alpha beta gamma delta epsilon kappa lambda mu nu", exactId: null },
    { id: "r4", subject: "Physics", bucket: "P-02", stem: "Alpha beta gamma delta epsilon zeta eta theta", exactId: "same" },
    { id: "r5", subject: "Physics", bucket: "P-02", stem: "Alpha beta gamma delta epsilon zeta eta omega", exactId: "same" },
    { id: "short", subject: "Physics", bucket: "P-02", stem: "Alpha beta gamma", exactId: null },
    { id: "otherUnit", subject: "Physics", bucket: "P-03", stem: "Alpha beta gamma delta epsilon zeta eta theta", exactId: null },
  ];
  const { pairs, truncated } = findNearDuplicatePairs(items, { threshold: 0.85 });
  assert.equal(truncated, false);
  assert.ok(pairs.length >= 1);
  for (const p of pairs) {
    assert.ok(Number.isFinite(p.jaccard) && p.jaccard >= 0.85 && p.jaccard <= 1);
    assert.equal(p.subject, "Physics");
    assert.equal(p.bucket, "P-02");
    assert.ok(![p.a, p.b].includes("r3"));
    assert.ok(![p.a, p.b].includes("short"));
    assert.ok(![p.a, p.b].includes("otherUnit"));
    assert.ok(!(p.a === "r4" && p.b === "r5"));
  }
  const capped = findNearDuplicatePairs(items, { threshold: 0.85, maxPairs: 0 });
  assert.equal(capped.pairs.length, 0);
  assert.equal(capped.truncated, true);
  assert.ok(contentTokens(items[0].stem).length >= 6);
});

test("full read-only reconciliation conserves every input, makes KB buckets disjoint, and never publishes held candidates", () => {
  const { summary, proposals } = runReconciliation({ write: false });
  const kb = summary.kbReconciliation;

  assert.equal(summary.inputsVerifiedUnchanged, 157); // 143 base + 12 first-party bank files + manifest & core gate
  assert.deepEqual(summary.runtime.byPublicGate, {
    approved_public: 8,
    held_unclear_rights: 12191,
    excluded_unclassified: 4448,
  });
  assert.equal(Object.values(summary.runtime.byPublicGate).reduce((n, v) => n + v, 0), 16647);
  for (const u of summary.unitMatrix) {
    assert.ok(u.runtimeExactChapterRows <= u.runtimeLabelledExactChapterRows, `${u.unitId} public > labelled`);
    assert.equal(
      u.runtimeExactChapterRows + u.runtimeRightsHeldExactChapterRows,
      u.runtimeLabelledExactChapterRows,
      `${u.unitId} exact public + rights-held must conserve labelled rows`,
    );
  }
  assert.deepEqual(summary.unclassifiedParsers, []);
  assert.equal(summary.sourceAccounting.length, 76);
  for (const f of summary.sourceAccounting) {
    assert.ok(f.parser && f.parser !== "none", `unclassified parser for ${f.path}`);
    assert.match(f.sha256, /^[0-9a-f]{64}$/);
  }

  // KB <-> structured categories are mutually exclusive and sum to every KB row.
  assert.equal(kb.kbTotal, 3594);
  assert.equal(kb.mcqDiffWithStructured, kb.mcqDiffSameAnswerMinorDistractor + kb.mcqDiffNotationSpacingOnly + kb.mcqDiffTrueAnswerOrSetConflict);
  assert.equal(
    kb.completedShortAnswerFromStructured +
      kb.mcqAgreeConservative +
      kb.mcqAgreeAlnumOnlySignOrPunctDiff +
      kb.mcqDiffSameAnswerMinorDistractor +
      kb.mcqDiffNotationSpacingOnly +
      kb.mcqDiffTrueAnswerOrSetConflict +
      kb.incompleteWithStructuredTwin +
      kb.kbWithoutStructuredTwin,
    kb.kbTotal
  );
  const incompleteTotal = kb.incompleteByFormat.mcq + kb.incompleteByFormat.short_answer + kb.incompleteByFormat.other;
  assert.equal(kb.incompleteByFormat.short_answer, kb.byFormat.short_answer);
  assert.equal(kb.completedShortAnswerFromStructured + kb.kbStillIncompleteAfterStructured, incompleteTotal);

  // Exports of KB match as multisets (MD reorders chapters; CSV preserves row order).
  assert.equal(summary.kbPracticeParity.identicalMultiset, true);
  assert.equal(summary.kbPracticeParity.missingFromMd, 0);
  assert.equal(summary.kbPracticeParity.extraInMd, 0);
  assert.deepEqual(summary.kbPracticeParity.mdFormats, summary.kbPracticeParity.kbFormats);
  assert.equal(summary.csvParity.sameStemAtIndex, 3594);

  // Content tree = chapter/unfiled tree + past-paper tree, with zero missing/extra keys.
  const cp = summary.contentParity;
  assert.equal(cp.missingInContent, 0);
  assert.equal(cp.extraInContent, 0);
  assert.equal(cp.mcqTreeChapterAndUnfiledRows + cp.pastPaperTreeSetRows, cp.runtimeRows);
  assert.equal(cp.runtimeRows, summary.runtime.total);

  // Near-duplicates are finite and threshold-bounded (regression: Array.size produced NaN -> null).
  const dup = summary.duplicates;
  assert.equal(dup.nearDuplicateTruncated, false);
  assert.ok(dup.nearDuplicatePairs.length > 0);
  const bands = dup.nearDuplicateBands;
  assert.equal(
    bands["0.95_to_1.00"] + bands["0.90_to_0.94"] + bands["0.85_to_0.89"],
    dup.nearDuplicatePairs.length
  );
  for (const p of dup.nearDuplicatePairs) {
    assert.ok(Number.isFinite(p.jaccard) && p.jaccard >= dup.nearDuplicateThreshold && p.jaccard <= 1);
  }
  assert.ok(
    dup.runtimeExactClusters.some((c) => c.keys.includes("top-2073") && c.keys.includes("pipe-974cbbf1"))
  );
  assert.ok(
    dup.truncationPageCandidates.some(
      (p) =>
        (p.shorterKey === "pipe-c092b544" && p.fullerKey === "top-3073") ||
        (p.shorterKey === "top-3073" && p.fullerKey === "pipe-c092b544")
    )
  );

  // Cross-source conflicts are unique per (subject/stem, runtimeKey) and compare option TEXT, not letters alone.
  const kc = summary.keyConflicts;
  assert.equal(kc.records.length, kc.uniqueStemRuntimePairs);
  assert.equal(Object.values(kc.byTriage).reduce((n, v) => n + v, 0), kc.uniqueStemRuntimePairs);
  const seen = new Set();
  for (const rec of kc.records) {
    const id = `${rec.runtimeChapter}|${rec.stemFingerprint}|${rec.runtimeKey}`;
    assert.equal(seen.has(id), false, `duplicate conflict ${id}`);
    seen.add(id);
    assert.equal(typeof rec.runtimeCorrectText, "string");
    assert.equal(typeof rec.candidateCorrectText, "string");
    assert.ok(rec.runtimeCorrectText.length > 0 && rec.candidateCorrectText.length > 0);
  }

  // Known source traps stay visible and held.
  const byPath = new Map(summary.sourceAccounting.map((f) => [f.path, f]));
  const spectra = byPath.get("knowledge-base/questions/Chemistry/atomic_spectra_mcqs.txt");
  assert.equal(spectra.detectedSubject, "Physics");
  assert.ok(spectra.flags.includes("folder_subject_Chemistry_but_h1_subject_Physics"));
  const macro = byPath.get("knowledge-base/questions/macromolecules_mcqs.txt");
  assert.equal(macro.detectedSubject, "Chemistry");
  assert.ok(macro.flags.some((f) => f.startsWith("subject_corroborated_from_unique_kb_chapter:")));

  const ark = byPath.get("knowledge-base/questions/MDCAT_UnitWise_PastPapers_2011_2016_ARK.txt");
  assert.equal(ark.occurrences, ark.qMarkerCount);
  assert.equal(ark.answerTableStats.ambiguousJoinSkipped, 0);
  assert.ok(ark.answerTableStats.joinedKeys > 1200);
  for (const p of proposals.filter((x) => x.src.endsWith("MDCAT_UnitWise_PastPapers_2011_2016_ARK.txt"))) {
    assert.equal(p.rights, "HOLD_FOR_RIGHTS");
    assert.ok(!/^[A-E]\)\s/.test(p.label ?? ""), `option fragment leaked into ARK unit: ${p.label}`);
  }

  const haziq = byPath.get("knowledge-base/questions/Past_Papers_COMPLETE_Chapterwise.md");
  assert.equal(haziq.occurrences, haziq.qMarkerCount);
  assert.ok(haziq.recallNoteBlocks >= 6);
  assert.ok(haziq.dividerDisagreementBlocks > 0);
  assert.ok((haziq.declaredSubjectCounts.none ?? 0) > 0);

  // Preservation gate: only already-bundled runtime rows may carry PUBLIC_* visibility.
  assert.equal(proposals.length, summary.proposals.total);
  for (const p of proposals) {
    assert.ok(p.rights && p.vis && p.disp, `incomplete gate fields on ${p.id}`);
    if (!p.src.startsWith("lib/")) {
      assert.equal(p.vis.startsWith("PUBLIC_"), false, `non-runtime candidate marked public: ${p.id}`);
    }
    if (p.disp === "map") assert.ok(p.unit, `map disposition without unit on ${p.id}`);
  }
});

test("CLI --check exits cleanly and writes zero files into data/question-bank/audits", () => {
  const before = snapshotDir(AUDIT_DIR);
  const stdout = execFileSync(process.execPath, ["--no-warnings", "scripts/reconcile-tracked-questions.mjs", "--check"], {
    cwd: ROOT,
    encoding: "utf8",
    timeout: 90_000,
  });
  const report = JSON.parse(stdout);
  assert.equal(report.mode, "check_no_writes");
  assert.equal(report.outDir, null);
  assert.equal(report.inputsVerifiedUnchanged, 157);
  assert.deepEqual(report.unclassifiedParsers, []);
  const after = snapshotDir(AUDIT_DIR);
  // Identical filename set + SHA-256 per file proves --check created, deleted and modified nothing.
  assert.ok(after && Object.keys(after).length >= 2);
  assert.deepEqual(after, before);
});
