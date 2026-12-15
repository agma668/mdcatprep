import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import {
  auditFlashcardDeck,
  auditMcqBatch,
  runContentQueueAudit,
} from "./content-batch-runner.mjs";
import { PHYSICS_GAP_QUESTIONS } from "../lib/physics-gap-questions.ts";
import { CHEMISTRY_GAP_QUESTIONS } from "../lib/chemistry-gap-questions.ts";
import { LR_GAP_QUESTIONS } from "../lib/lr-gap-questions.ts";
import { MDCAT_OWN_DEPTH_QUESTIONS } from "../lib/mdcat-own-depth-questions.ts";
import { MDCAT_OWN_DEPTH_B3_QUESTIONS } from "../lib/mdcat-own-depth-b3-questions.ts";
import { MDCAT_OWN_DEPTH_B4_QUESTIONS } from "../lib/mdcat-own-depth-b4-questions.ts";
import { MDCAT_OWN_DEPTH_B5_QUESTIONS } from "../lib/mdcat-own-depth-b5-questions.ts";
import { MDCAT_OWN_DEPTH_B6_QUESTIONS } from "../lib/mdcat-own-depth-b6-questions.ts";
import { BFAP_OWN_EXPANSION_B6_QUESTIONS } from "../lib/bfap-own-expansion-b6-questions.ts";
import { MDCAT_QUESTIONS } from "../lib/mdcat.ts";
import { USAT_ELITE_BANK } from "../lib/usat-comprehensive-bank.ts";
import { NUMS_2025_PAPERS } from "../lib/nums-2025-paper.ts";
import { FLASHCARD_DECKS } from "../lib/flashcards/flashcards-data.ts";
import { lookupPmdcLabel } from "../lib/pmdc-curriculum.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPORT_PATH = path.join(ROOT, "data/question-bank/audits/content-batch-report.json");
const PROVENANCE = JSON.parse(readFileSync(path.join(ROOT, "data/flashcards/deck-provenance.json"), "utf8"));
const CONTENT_QUEUE = JSON.parse(readFileSync(path.join(ROOT, "data/question-bank/content-queue.json"), "utf8"));
const UNITS = new Set(
  (JSON.parse(readFileSync(path.join(ROOT, "data/question-bank/pmdc-2025-units.json"), "utf8")).units ??
    JSON.parse(readFileSync(path.join(ROOT, "data/question-bank/pmdc-2025-units.json"), "utf8"))).map((u) => u.id),
);

function snapshotAudits(dir) {
  const out = {};
  for (const name of ["content-batch-report.json", "pmdc-item-sort-summary.json", "tracked-corpus-reconciliation.json"]) {
    out[name] = readFileSync(path.join(dir, name), "utf8");
  }
  return out;
}

const mcqTask = () => ({
  id: "fixture-mcq",
  targetCount: 4,
  slices: [{ keyPrefix: "fx-p01-", unitId: "P-01", subject: "Physics", topic: "Vectors and Equilibrium", count: 4 }],
});

function validMcqFixtures() {
  const letters = ["A", "B", "C", "D"];
  return letters.map((letter, i) => ({
    key: `fx-p01-0${i + 1}`,
    subject: "Physics",
    topic: "Vectors and Equilibrium",
    question_text: `Fixture ${i + 1}: distinct beam lever scenario ${["alpha", "beta", "gamma", "delta"][i]} computes moment arm?`,
    option_a: `${i + 1} N·m`,
    option_b: `${i + 5} N·m`,
    option_c: `${i + 9} N·m`,
    option_d: `${i + 13} N·m`,
    correct_answer: letter,
    explanation: "Worked fixture rationale: multiply the perpendicular force component by its moment arm about the pivot.",
    difficulty: "medium",
    source: "PMDC 2025 Exam Style (MED Prep original)",
  }));
}

const deckTask = () => ({
  id: "fixture-deck",
  deckId: "physics-vectors-ac",
  idPrefix: "phy-vac-",
  targetCount: 24,
  provenanceFile: "data/flashcards/deck-provenance.json",
  expectedTests: null,
});

function bankFixture() {
  const map = new Map(MDCAT_QUESTIONS.map((q) => [q.key, q]));
  map.set("unkeyed-fixture", { ...MDCAT_QUESTIONS[0], key: "unkeyed-fixture", correct_answer: "" });
  map.set("hecsch-2099-001", { ...MDCAT_QUESTIONS[0], key: "hecsch-2099-001", correct_answer: "A" });
  return map;
}

const cloneProv = () => JSON.parse(JSON.stringify(PROVENANCE));
const deckErrors = (prov, decks = FLASHCARD_DECKS, task = deckTask()) =>
  auditFlashcardDeck(task, decks, prov, bankFixture(), UNITS, 5).errors;

test("real content queue passes every gate and canonical report is fresh (test never mutates data/)", async () => {
  const auditDir = path.join(ROOT, "data/question-bank/audits");
  const before = snapshotAudits(auditDir);
  const tmp = mkdtempSync(path.join(os.tmpdir(), "content-batch-"));
  try {
    const { report, errors, queue } = await runContentQueueAudit();
    assert.deepEqual(errors, []);
    assert.equal(report.totals.tasks, 21);
    assert.equal(report.totals.shipped, 19);
    assert.equal(report.totals.ready_to_author, 0);
    assert.equal(report.totals.blocked_external, 2);
    assert.equal(report.totals.shippedMcqs, 535); // prior 415 + 120 Batch-6 shared/FSc/BFAP/LR originals
    assert.equal(report.totals.shippedFlashcards, 120); // 66 Batch-3 + 54 verified-recall originals
    assert.equal(report.totals.verifiedRecallCards, 16);
    assert.equal(report.totals.flashcardDecksTotal, 22);
    assert.equal(report.totals.flashcardCardsTotal, 463);

    // Deterministic report: a second run must serialise identically to canonical.
    const again = await runContentQueueAudit();
    const canonical = readFileSync(REPORT_PATH, "utf8");
    assert.equal(`${JSON.stringify(report, null, 2)}\n`, canonical);
    assert.equal(`${JSON.stringify(again.report, null, 2)}\n`, canonical);
    assert.ok(existsSync(REPORT_PATH));

    // CLI --out-dir writes identical bytes; --next stays read-only and orders MDCAT -> NUMS -> HEC.
    execFileSync(process.execPath, ["--no-warnings", "scripts/content-batch-runner.mjs", "--out-dir", tmp], { cwd: ROOT });
    assert.equal(readFileSync(path.join(tmp, "content-batch-report.json"), "utf8"), canonical);
    const ranks = report.nextActions.map((a) => queue.tracks[a.track].rank);
    assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b));
    assert.deepEqual(report.nextActions, [], "all three previously ready recall tasks are now shipped");
    const nextOut = execFileSync(process.execPath, ["--no-warnings", "scripts/content-batch-runner.mjs", "--next"], { cwd: ROOT, encoding: "utf8" });
    assert.match(nextOut, /19 shipped · 0 ready · 2 blocked/);
    assert.equal(report.blocked.length, 2);
    assert.deepEqual(report.blocked.map((b) => queue.tracks[b.track].rank), [2, 3]);
    assert.ok(report.blocked.every((b) => b.blocker.length > 30));
    assert.deepEqual(snapshotAudits(auditDir), before);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("real P-01/P-12 batch has 20 items per unit with 5/5/5/5 keys and high-confidence crosswalk", () => {
  const realTask = {
    id: "real",
    targetCount: 40,
    slices: [
      { keyPrefix: "phy-p01-", unitId: "P-01", subject: "Physics", topic: "Vectors and Equilibrium", count: 20 },
      { keyPrefix: "phy-p12-", unitId: "P-12", subject: "Physics", topic: "Alternating Current", count: 20 },
    ],
  };
  const res = auditMcqBatch(realTask, PHYSICS_GAP_QUESTIONS, MDCAT_QUESTIONS, { lookupPmdcLabel });
  assert.deepEqual(res.errors, []);
  for (const s of res.slices) {
    assert.equal(s.count, 20);
    assert.deepEqual(s.keyDistribution, { A: 5, B: 5, C: 5, D: 5 });
  }
});

test("real Batch-1 gap batches conserve 84 Chemistry + 60 Physics + 3 LR rows with balanced keys and zero gate errors", () => {
  const all = [...MDCAT_QUESTIONS];
  const chem = auditMcqBatch({
    id: "b1-chem", targetCount: 60,
    slices: [
      { keyPrefix: "chem-c04-", unitId: "C-04", subject: "Chemistry", topic: "Liquids", count: 12 },
      { keyPrefix: "chem-c07-", unitId: "C-07", subject: "Chemistry", topic: "Reaction Kinetics", count: 12 },
      { keyPrefix: "chem-c17-", unitId: "C-17", subject: "Chemistry", topic: "Aldehydes and Ketones", count: 12 },
      { keyPrefix: "chem-c19-", unitId: "C-19", subject: "Chemistry", topic: "Macromolecules", count: 12 },
      { keyPrefix: "chem-c20-", unitId: "C-20", subject: "Chemistry", topic: "Industrial Chemistry", count: 12 },
    ],
  }, CHEMISTRY_GAP_QUESTIONS, all);
  assert.deepEqual(chem.errors, []);
  for (const s of chem.slices) assert.deepEqual(s.keyDistribution, { A: 3, B: 3, C: 3, D: 3 });

  const phys = auditMcqBatch({
    id: "b1-phys", targetCount: 60,
    slices: [
      { keyPrefix: "phy-p04-", unitId: "P-04", subject: "Physics", topic: "Rotational and Circular Motion", count: 12 },
      { keyPrefix: "phy-p08-", unitId: "P-08", subject: "Physics", topic: "Electrostatics", count: 16 },
      { keyPrefix: "phy-p11-", unitId: "P-11", subject: "Physics", topic: "Electromagnetic Induction", count: 12 },
      { keyPrefix: "phy-p13-", unitId: "P-13", subject: "Physics", topic: "Electronics", count: 20 },
    ],
  }, PHYSICS_GAP_QUESTIONS, all);
  assert.deepEqual(phys.errors, []);
  assert.deepEqual(phys.slices.map((s) => s.keyDistribution), [
    { A: 3, B: 3, C: 3, D: 3 }, { A: 4, B: 4, C: 4, D: 4 },
    { A: 3, B: 3, C: 3, D: 3 }, { A: 5, B: 5, C: 5, D: 5 },
  ]);

  const lrTask = {
    id: "b1-lr", targetCount: 3,
    slices: [
      { keyPrefix: "lr-b1-t01-", unitId: "LR-01", subject: "Logical Reasoning", topic: "Critical Thinking", count: 2, placement: "national_mdcat_lr_theme" },
      { keyPrefix: "lr-b1-t05-", unitId: "LR-05", subject: "Logical Reasoning", topic: "Course of Action", count: 1, placement: "national_mdcat_lr_theme" },
    ],
  };
  assert.deepEqual(auditMcqBatch(lrTask, LR_GAP_QUESTIONS, all).errors, []);

  // Negative paths: non-verbatim NUMS TOS title, wrong unit, or science-style high-map claim on LR must fail.
  const badTitle = structuredClone(lrTask);
  badTitle.slices[0].topic = "Cause and Effect";
  assert.match(auditMcqBatch(badTitle, LR_GAP_QUESTIONS, all).errors.join("\n"), /verbatim NUMS-2026 TOS §6|lr-themes\.ts must place/);
  const badUnit = structuredClone(lrTask);
  badUnit.slices[1].unitId = "LR-04";
  assert.match(auditMcqBatch(badUnit, LR_GAP_QUESTIONS, all).errors.join("\n"), /verbatim NUMS-2026 TOS §6/);
  const noPlacement = structuredClone(lrTask);
  delete noPlacement.slices[0].placement;
  assert.match(auditMcqBatch(noPlacement, LR_GAP_QUESTIONS, all).errors.join("\n"), /crosswalk must map high-confidence/);
});

test("real Batch-2 own-depth batch conserves 60 rows across 5 exact-map units with 3/3/3/3 keys and zero errors", () => {
  const rep = auditMcqBatch({
    id: "t5-batch2-depth", targetCount: 60,
    slices: [
      { keyPrefix: "bio-b12-", unitId: "B-12", subject: "Biology", topic: "Immunity", count: 12 },
      { keyPrefix: "phy-p15-", unitId: "P-15", subject: "Physics", topic: "Atomic Spectra", count: 12 },
      { keyPrefix: "bio-b07-", unitId: "B-07", subject: "Biology", topic: "Evolution", count: 12 },
      { keyPrefix: "phy-p14-", unitId: "P-14", subject: "Physics", topic: "Dawn of Modern Physics", count: 12 },
      { keyPrefix: "bio-b16-", unitId: "B-16", subject: "Biology", topic: "Biotechnology", count: 12 },
    ],
  }, MDCAT_OWN_DEPTH_QUESTIONS, [...MDCAT_QUESTIONS]);
  assert.deepEqual(rep.errors, []);
  for (const s of rep.slices) assert.deepEqual(s.keyDistribution, { A: 3, B: 3, C: 3, D: 3 });
});

test("real Batch-3 own-depth batch conserves 60 rows across 5 exact-map units with 3/3/3/3 keys and zero errors", () => {
  const rep = auditMcqBatch({
    id: "t5-batch3-depth", targetCount: 60,
    slices: [
      { keyPrefix: "bio-b14-", unitId: "B-14", subject: "Biology", topic: "Digestion", count: 12 },
      { keyPrefix: "chem-c12-", unitId: "C-12", subject: "Chemistry", topic: "Transition Elements", count: 12 },
      { keyPrefix: "chem-c13-", unitId: "C-13", subject: "Chemistry", topic: "Fundamental Principles of Organic Chemistry", count: 12 },
      { keyPrefix: "chem-c15-", unitId: "C-15", subject: "Chemistry", topic: "Alkyl Halides", count: 12 },
      { keyPrefix: "chem-c16-", unitId: "C-16", subject: "Chemistry", topic: "Alcohols and Phenols", count: 12 },
    ],
  }, MDCAT_OWN_DEPTH_B3_QUESTIONS, [...MDCAT_QUESTIONS]);
  assert.deepEqual(rep.errors, []);
  for (const s of rep.slices) assert.deepEqual(s.keyDistribution, { A: 3, B: 3, C: 3, D: 3 });
});

test("real Batch-4 own-depth batch conserves 60 rows across 5 exact-map units with 3/3/3/3 keys and zero errors", () => {
  const rep = auditMcqBatch({
    id: "t5-batch4-depth", targetCount: 60,
    slices: [
      { keyPrefix: "bio-b01-", unitId: "B-01", subject: "Biology", topic: "Acellular Life", count: 12 },
      { keyPrefix: "bio-b06-", unitId: "B-06", subject: "Biology", topic: "Enzymes", count: 12 },
      { keyPrefix: "bio-b11-", unitId: "B-11", subject: "Biology", topic: "Circulation", count: 12 },
      { keyPrefix: "chem-c01-", unitId: "C-01", subject: "Chemistry", topic: "Fundamental Concepts of Chemistry", count: 12 },
      { keyPrefix: "chem-c18-", unitId: "C-18", subject: "Chemistry", topic: "Carboxylic Acids", count: 12 },
    ],
  }, MDCAT_OWN_DEPTH_B4_QUESTIONS, [...MDCAT_QUESTIONS]);
  assert.deepEqual(rep.errors, []);
  for (const s of rep.slices) assert.deepEqual(s.keyDistribution, { A: 3, B: 3, C: 3, D: 3 });
});

test("real Batch-5 own-depth batch closes all 4 remaining units with 3/3/3/3 keys and zero errors", () => {
  const rep = auditMcqBatch({
    id: "t5-batch5-depth", targetCount: 48,
    slices: [
      { keyPrefix: "bio-b13-", unitId: "B-13", subject: "Biology", topic: "Human Respiratory System", count: 12 },
      { keyPrefix: "phy-p02-", unitId: "P-02", subject: "Physics", topic: "Force, Momentum and Collisions", count: 12 },
      { keyPrefix: "phy-p09-", unitId: "P-09", subject: "Physics", topic: "Current Electricity", count: 12 },
      { keyPrefix: "phy-p16-", unitId: "P-16", subject: "Physics", topic: "Nuclear Physics", count: 12 },
    ],
  }, MDCAT_OWN_DEPTH_B5_QUESTIONS, [...MDCAT_QUESTIONS]);
  assert.deepEqual(rep.errors, []);
  for (const s of rep.slices) assert.deepEqual(s.keyDistribution, { A: 3, B: 3, C: 3, D: 3 });
});

test("real Batch-6 MDCAT, NUMS-FSc and BFAP tasks pass exact placement and balanced-key gates", () => {
  const all = [...MDCAT_QUESTIONS, ...USAT_ELITE_BANK, ...NUMS_2025_PAPERS];
  const mdcatTask = CONTENT_QUEUE.tasks.find((t) => t.id === "q-mcat-batch6-shared-science-lr-mcq");
  const numsTask = CONTENT_QUEUE.tasks.find((t) => t.id === "q-nums-batch6-fsc-monera-diversity-mcq");
  const bfapTask = CONTENT_QUEUE.tasks.find((t) => t.id === "q-hec-batch6-bfap-quant-verbal-mcq");
  const mdcat = auditMcqBatch(mdcatTask, MDCAT_OWN_DEPTH_B6_QUESTIONS, all);
  const nums = auditMcqBatch(numsTask, BFAP_OWN_EXPANSION_B6_QUESTIONS, all);
  const bfap = auditMcqBatch(bfapTask, BFAP_OWN_EXPANSION_B6_QUESTIONS, all);
  assert.deepEqual(mdcat.errors, []);
  assert.deepEqual(nums.errors, []);
  assert.deepEqual(bfap.errors, []);
  assert.equal(mdcat.count, 72);
  assert.equal(nums.count + bfap.count, 48);
  for (const s of [...mdcat.slices, ...nums.slices, ...bfap.slices]) {
    const counts = Object.values(s.keyDistribution);
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, s.keyPrefix);
  }
  for (const s of mdcat.slices.slice(0, 5)) assert.deepEqual(s.keyDistribution, { A: 3, B: 3, C: 3, D: 3 });
  assert.deepEqual(nums.slices.map((s) => [s.chapterId, s.numsAreaId]), [
    ["fsc-bio-monera", "NB-10"],
    ["fsc-bio-diversity", "NB-06"],
  ]);
  assert.deepEqual(bfap.slices.map((s) => s.count), [8, 4, 6, 6]);
});

test("BFAP MCQ gate rejects wrong FSc/NUMS chapters, undeclared topics and misrouted drill sections", () => {
  const all = [...MDCAT_QUESTIONS, ...USAT_ELITE_BANK, ...NUMS_2025_PAPERS];
  const numsTask = CONTENT_QUEUE.tasks.find((t) => t.id === "q-nums-batch6-fsc-monera-diversity-mcq");
  const bfapTask = CONTENT_QUEUE.tasks.find((t) => t.id === "q-hec-batch6-bfap-quant-verbal-mcq");
  let task = structuredClone(numsTask);
  task.slices[0].numsAreaId = "NB-06";
  assert.match(auditMcqBatch(task, BFAP_OWN_EXPANSION_B6_QUESTIONS, all).errors.join("\n"), /official FSc chapter for NUMS area/);
  task = structuredClone(numsTask);
  delete task.slices[0].topics;
  assert.match(auditMcqBatch(task, BFAP_OWN_EXPANSION_B6_QUESTIONS, all).errors.join("\n"), /explicit non-empty fine-topics/);
  task = structuredClone(bfapTask);
  task.slices[0].section = "Numbers, Ratios & Fractions";
  assert.match(auditMcqBatch(task, BFAP_OWN_EXPANSION_B6_QUESTIONS, all).errors.join("\n"), /BFAP drill must place/);
  task = structuredClone(bfapTask);
  task.slices[2].topics = ["Parts of speech — modal auxiliaries"];
  assert.match(auditMcqBatch(task, BFAP_OWN_EXPANSION_B6_QUESTIONS, all).errors.join("\n"), /a declared fine topic/);
});

test("MCQ gate rejects unbalanced keys, wrong crosswalk, past-paper tags, third-party sources, key collisions and near-dup stems", () => {
  const base = validMcqFixtures();
  const run = (mutate, extraOutside = []) => {
    const rows = base.map((r) => ({ ...r }));
    mutate(rows);
    return auditMcqBatch(mcqTask(), rows, [...MDCAT_QUESTIONS, ...extraOutside], { lookupPmdcLabel }).errors;
  };
  assert.deepEqual(run(() => {}), []);
  assert.match(run((r) => { r[3].correct_answer = "A"; }).join("\n"), /unbalanced answer keys/);
  assert.match(run((r) => { r[0].topic = "Measurement"; }).join("\n"), /crosswalk must map high-confidence/);
  assert.match(run((r) => { r[1].explanation = "Too short."; }).join("\n"), /at least 40 characters/);
  assert.match(run((r) => { r[2].pastPaper = { exam: "MDCAT", year: 2024 }; }).join("\n"), /pastPaper tag/);
  assert.match(run((r) => { r[0].source = "KIPS practice"; }).join("\n"), /forbidden third-party source/);
  assert.match(
    run(() => {}, [{ ...MDCAT_QUESTIONS[0], key: "fx-p01-01" }]).join("\n"),
    /collides with an existing row/,
  );
  assert.match(
    run((r) => { r[1].key = r[0].key; }).join("\n"),
    /collides with an existing row/,
  );
  assert.match(run((r) => { r[0].option_b = r[0].option_a; }).join("\n"), /four distinct non-empty options/);
  assert.match(run((r) => { r[0].question_text = MDCAT_QUESTIONS[1].question_text; }).join("\n"), /exact stem duplicate/);
  const near = `${MDCAT_QUESTIONS[2].question_text} Please?`;
  assert.match(run((r) => { r[0].question_text = near; }).join("\n"), /near-duplicate stem/);
});

test("flashcard gate rejects unkeyed rows, hecsch scans, deep auto-notes, missing/orphan provenance and wrong tests", () => {
  assert.deepEqual(deckErrors(cloneProv()), []);

  let p = cloneProv();
  p.decks["physics-vectors-ac"].cards["phy-vac-01"].questionKeys = ["unkeyed-fixture"];
  assert.match(deckErrors(p).join("\n"), /unkeyed or incomplete/);

  p = cloneProv();
  p.decks["physics-vectors-ac"].cards["phy-vac-01"].questionKeys = ["hecsch-2099-001"];
  assert.match(deckErrors(p).join("\n"), /unkeyed scan transcription/);

  p = cloneProv();
  p.decks["physics-vectors-ac"].cards["phy-vac-23"].note = "From lib/mcat-physics-notes.ts bullets";
  assert.match(deckErrors(p).join("\n"), /deep auto-converted/);

  p = cloneProv();
  delete p.decks["physics-vectors-ac"].cards["phy-vac-02"];
  assert.match(deckErrors(p).join("\n"), /phy-vac-02: no provenance record/);

  p = cloneProv();
  p.decks["physics-vectors-ac"].cards["phy-vac-99"] = { kind: "concept", unitIds: ["P-01"] };
  assert.match(deckErrors(p).join("\n"), /phy-vac-99 has no card/);

  p = cloneProv();
  p.decks["physics-vectors-ac"].cards["phy-vac-23"].unitIds = ["P-99"];
  assert.match(deckErrors(p).join("\n"), /unknown PMDC unit P-99/);

  const hecTask = { ...deckTask(), deckId: "hec-pre-med-chem", idPrefix: "hec-chem-", targetCount: 18, expectedTests: ["HEC USAT-M"] };
  p = cloneProv();
  p.decks["hec-pre-med-chem"].cards["hec-chem-01"].notesSections = [9];
  assert.match(deckErrors(p, FLASHCARD_DECKS, hecTask).join("\n"), /notes section 9 outside/);

  const mislabeled = FLASHCARD_DECKS.map((d) => (d.id === "hec-pre-med-chem" ? { ...d, tests: undefined } : d));
  assert.match(deckErrors(cloneProv(), mislabeled, hecTask).join("\n"), /tests null != expected/);
});

test("flashcard near-duplicate check is scoped to decks that share an audience", () => {
  const twin = {
    id: "twin-deck",
    title: "Twin",
    subject: "Physics",
    icon: "x",
    description: "x",
    cards: [{ id: "twin-01", front: "Torque formula and meaning of moment arm today?" }],
  };
  // Same PMDC-family audience -> flagged against phy-vac-10.
  assert.match(deckErrors(cloneProv(), [...FLASHCARD_DECKS, twin]).join("\n"), /same-audience near-duplicate/);
  // HEC-only twin does not share an audience with PMDC-family decks -> not flagged.
  const hecTwin = { ...twin, tests: ["HEC USAT-M"] };
  assert.deepEqual(deckErrors(cloneProv(), [...FLASHCARD_DECKS, hecTwin]), []);
});

test("multi-deck flashcard spec parser enforces subject-clean counts and unique prefixes", async () => {
  const { flashcardDeckSpecs } = await import("./content-batch-runner.mjs");
  const good = {
    id: "fixture",
    targetCount: 3,
    decks: [
      { deckId: "fixture-bio", idPrefix: "fx-bio-", subject: "Biology", targetCount: 1, unitIds: ["B-03"] },
      { deckId: "fixture-phys", idPrefix: "fx-phys-", subject: "Physics", targetCount: 2, unitIds: ["P-02"] },
    ],
  };
  const parsed = flashcardDeckSpecs(good);
  assert.deepEqual(parsed.errors, []);
  assert.equal(parsed.specs.length, 2);
  assert.equal(parsed.specs[1].targetCount, 2);
  assert.equal(parsed.specs[1].taskTargetCount, 3);

  const bad = flashcardDeckSpecs({
    ...good,
    deckId: "forbidden-parent-id",
    targetCount: 99,
    decks: [
      { deckId: "fixture-bio", idPrefix: "same-", subject: "Biology", targetCount: 1, unitIds: ["B-03"] },
      { deckId: "fixture-bio", idPrefix: "same-", subject: "Botany", targetCount: 0 },
    ],
  });
  assert.ok(bad.errors.some((e) => e.includes("sum to 1, expected task targetCount 99")));
  assert.ok(bad.errors.some((e) => e.includes("parent") || e.includes("inside each decks[] spec")));
  assert.ok(bad.errors.some((e) => e.includes("duplicate deckId")));
  assert.ok(bad.errors.some((e) => e.includes("duplicate idPrefix")));
  assert.ok(bad.errors.some((e) => e.includes("invalid or missing subject")));
  assert.ok(bad.errors.some((e) => e.includes("explicit unitIds")));
});

test("audience dedupe follows real chapter eligibility, including BFAP-authored partial-fit science", async () => {
  const { auditFlashcardDeck } = await import("./content-batch-runner.mjs");
  const { FLASHCARD_DECKS } = await import("../lib/flashcards/flashcards-data.ts");
  const prov = JSON.parse(readFileSync(new URL("../data/flashcards/recall-deck-provenance.json", import.meta.url), "utf8"));
  const sharedCard = FLASHCARD_DECKS.find((d) => d.id === "physics-atomic-nuclear").cards[0];
  const collision = structuredClone(FLASHCARD_DECKS.find((d) => d.id === "hec-pre-med-phys"));
  // BFAP-only `tests` must not hide a prompt from a shared deck: both appear to
  // BFAP learners (and both are NUMS-eligible with an honest partial-fit badge).
  collision.cards[0].front = `${sharedCard.front} Recheck.`;
  const res = auditFlashcardDeck(
    {
      deckId: collision.id,
      idPrefix: "hec-phy-",
      subject: "Physics",
      batchId: "t7-recall-decks",
      targetCount: 6,
      unitIds: ["P-06", "P-09", "P-10", "P-13"],
      expectedTests: ["HEC USAT-M"],
      provenanceFile: "fixture.json",
    },
    FLASHCARD_DECKS.map((d) => (d.id === collision.id ? collision : d)),
    prov,
    new Map(),
    new Set(["P-06", "P-09", "P-10", "P-13"]),
    6,
  );
  assert.ok(res.errors.some((e) => e.includes("same-audience near-duplicate prompt") && e.includes(sharedCard.id)));
});

test("default-deny NUMS recall gate rejects overlap keys, uncorroborated anchors and option/key tampering", async () => {
  const { auditFlashcardDeck } = await import("./content-batch-runner.mjs");
  const { FLASHCARD_DECKS } = await import("../lib/flashcards/flashcards-data.ts");
  const { NUMS_2025_PAPERS } = await import("../lib/nums-2025-paper.ts");
  const { MDCAT_QUESTIONS } = await import("../lib/mdcat.ts");
  const { USAT_ELITE_BANK } = await import("../lib/usat-comprehensive-bank.ts");
  const { PMDC_UNITS } = await import("../lib/pmdc-curriculum.ts");
  const deck = FLASHCARD_DECKS.find((d) => d.id === "nums-shared-fsc-bio");
  const prov = JSON.parse(readFileSync(new URL("../data/flashcards/recall-deck-provenance.json", import.meta.url), "utf8"));
  const audit = JSON.parse(readFileSync(new URL("../data/flashcards/nums-recall-key-audit.json", import.meta.url), "utf8"));
  const bank = new Map([...MDCAT_QUESTIONS, ...USAT_ELITE_BANK, ...NUMS_2025_PAPERS].map((q) => [q.key, q]));
  const units = new Set(PMDC_UNITS.map((u) => u.unit_id));
  const task = {
    deckId: deck.id,
    idPrefix: "nums-bio-",
    subject: "Biology",
    batchId: "t7-recall-decks",
    targetCount: 6,
    unitIds: ["B-03", "B-07", "B-10", "B-11"],
    expectedTests: null,
    provenanceFile: "provenance.json",
    verificationFile: "audit.json",
  };
  const clone = (x) => structuredClone(x);

  const overlapProv = clone(prov);
  overlapProv.decks[deck.id].cards["nums-bio-01"].questionKeys = [audit.excludedOverlapFamily.keys[0]];
  let res = auditFlashcardDeck(task, FLASHCARD_DECKS, overlapProv, bank, units, 6, audit);
  assert.ok(res.errors.some((e) => e.includes("conservatively banned cross-source overlap/disagreement family")));

  const unverifiedProv = clone(prov);
  unverifiedProv.decks[deck.id].cards["nums-bio-01"].questionKeys = ["nums2025-solved-49"];
  res = auditFlashcardDeck(task, FLASHCARD_DECKS, unverifiedProv, bank, units, 6, audit);
  assert.ok(res.errors.some((e) => e.includes("not in the independently verified NUMS anchor allowlist")));

  const copiedDeck = clone(deck);
  copiedDeck.cards[0].front = bank.get("nums2025-solved-57").question_text;
  res = auditFlashcardDeck(task, FLASHCARD_DECKS.map((d) => (d.id === deck.id ? copiedDeck : d)), prov, bank, units, 6, audit);
  assert.ok(res.errors.some((e) => e.includes("must rewrite the standard concept")));

  const nearCopiedDeck = clone(deck);
  nearCopiedDeck.cards[0].front = `${bank.get("nums2025-solved-57").question_text} Recheck.`;
  res = auditFlashcardDeck(task, FLASHCARD_DECKS.map((d) => (d.id === deck.id ? nearCopiedDeck : d)), prov, bank, units, 6, audit);
  assert.ok(res.errors.some((e) => e.includes("must rewrite the standard concept")));

  const noCorroboration = clone(audit);
  delete noCorroboration.anchors["nums2025-solved-84"].corroboratingQuestionKeys;
  res = auditFlashcardDeck(task, FLASHCARD_DECKS, prov, bank, units, 6, noCorroboration);
  assert.ok(res.errors.some((e) => e.includes("explicit corroboratingQuestionKeys")));

  const incompleteCorroborator = new Map(bank);
  incompleteCorroborator.set("bio-b11-12", { ...bank.get("bio-b11-12"), correct_answer: null });
  res = auditFlashcardDeck(task, FLASHCARD_DECKS, prov, incompleteCorroborator, units, 6, audit);
  assert.ok(res.errors.some((e) => e.includes("corroborating key bio-b11-12 is missing, incomplete or unkeyed")));

  const wrongOption = clone(audit);
  wrongOption.anchors["nums2025-solved-57"].verifiedOption = "Glucose and galactose";
  res = auditFlashcardDeck(task, FLASHCARD_DECKS, prov, bank, units, 6, wrongOption);
  assert.ok(res.errors.some((e) => e.includes("printed correct option differs")));

  const droppedOverlap = clone(audit);
  droppedOverlap.excludedOverlapFamily.keys.pop();
  res = auditFlashcardDeck(task, FLASHCARD_DECKS, prov, bank, units, 6, droppedOverlap);
  assert.ok(res.errors.some((e) => e.includes("complete current keypdf overlap family")));
});

test("all 54 recall cards have exact provenance, 16 one-to-one NUMS anchors and honest track placement", async () => {
  const { FLASHCARD_DECKS } = await import("../lib/flashcards/flashcards-data.ts");
  const { DECK_CHAPTER_META, deckFitForTrack } = await import("../lib/flashcards/deck-chapters.ts");
  const { runContentQueueAudit } = await import("./content-batch-runner.mjs");
  const prov = JSON.parse(readFileSync(new URL("../data/flashcards/recall-deck-provenance.json", import.meta.url), "utf8"));
  const numsAudit = JSON.parse(readFileSync(new URL("../data/flashcards/nums-recall-key-audit.json", import.meta.url), "utf8"));
  const recall = FLASHCARD_DECKS.filter((d) => prov.decks[d.id]);
  assert.equal(recall.length, 6);
  assert.equal(recall.reduce((n, d) => n + d.cards.length, 0), 54);
  assert.deepEqual(
    Object.fromEntries(recall.map((d) => [d.id, d.cards.length])),
    {
      "physics-atomic-nuclear": 20,
      "nums-shared-fsc-bio": 6,
      "nums-shared-fsc-chem": 5,
      "nums-shared-fsc-physics": 5,
      "hec-pre-med-bio": 12,
      "hec-pre-med-phys": 6,
    },
  );
  for (const deck of recall) {
    const meta = DECK_CHAPTER_META.find((m) => m.deckId === deck.id);
    assert.ok(meta, `${deck.id} chapter metadata`);
    const cardUnits = [...new Set(Object.values(prov.decks[deck.id].cards).flatMap((p) => p.unitIds ?? []))].sort();
    assert.deepEqual([...meta.unitIds].sort(), cardUnits, `${deck.id} units match every card`);
    if (deck.id.startsWith("hec-pre-med-") && deck.id !== "hec-pre-med-chem") {
      assert.deepEqual(deck.tests, ["HEC USAT-M"]);
      assert.equal(deckFitForTrack(deck.id, "bfap").fit, "own");
      assert.equal(deckFitForTrack(deck.id, "nums").fit, "partial");
      assert.equal(deckFitForTrack(deck.id, "mdcat").eligible, false);
    }
  }
  const usedAnchors = recall
    .filter((d) => d.id.startsWith("nums-shared-"))
    .flatMap((d) => d.cards.map((c) => prov.decks[d.id].cards[c.id].questionKeys[0]));
  assert.equal(usedAnchors.length, 16);
  assert.equal(new Set(usedAnchors).size, 16);
  assert.deepEqual([...usedAnchors].sort(), Object.keys(numsAudit.anchors).sort());
  assert.ok(usedAnchors.every((key) => key.startsWith("nums2025-solved-") && !key.startsWith("nums2025-keypdf-")));

  const { report, errors } = await runContentQueueAudit();
  assert.deepEqual(errors, []);
  assert.equal(report.totals.shippedFlashcards, 120);
  assert.equal(report.totals.verifiedRecallCards, 16);
  assert.equal(report.totals.flashcardDecksTotal, 22);
  assert.equal(report.totals.flashcardCardsTotal, 463);
  assert.equal(report.totals.ready_to_author, 0);
  assert.equal(report.totals.blocked_external, 2);
});

test("recall deck gate rejects wrong subjects, dirty notes sections and unreviewed HEC recall anchors", async () => {
  const { auditFlashcardDeck } = await import("./content-batch-runner.mjs");
  const { FLASHCARD_DECKS } = await import("../lib/flashcards/flashcards-data.ts");
  const { USAT_ELITE_BANK } = await import("../lib/usat-comprehensive-bank.ts");
  const prov = JSON.parse(readFileSync(new URL("../data/flashcards/recall-deck-provenance.json", import.meta.url), "utf8"));
  const task = {
    deckId: "hec-pre-med-bio",
    idPrefix: "hec-bio-",
    subject: "Biology",
    batchId: "t7-recall-decks",
    requireAcademicReview: true,
    targetCount: 12,
    unitIds: ["B-02", "B-04", "B-05", "B-06", "B-08", "B-09", "B-10", "B-11", "B-15"],
    expectedTests: ["HEC USAT-M"],
    allowedNotesSections: [3, 5],
    allowedQuestionKeyPrefixes: ["usat-el-"],
    allowedQuestionKeys: ["usat-hec3-515", "usat-hec3-518", "usat-hec3-526", "usat-hec3-534", "usat-hec3-546", "usat-hec3-527", "usat-hec3-508"],
    provenanceFile: "provenance.json",
  };
  const bank = new Map(USAT_ELITE_BANK.map((q) => [q.key, q]));
  const units = new Set(task.unitIds);
  const dirtyNotes = structuredClone(prov);
  dirtyNotes.decks["hec-pre-med-bio"].cards["hec-bio-01"].notesSections = [4];
  let res = auditFlashcardDeck(task, FLASHCARD_DECKS, dirtyNotes, bank, units, 6);
  assert.ok(res.errors.some((e) => e.includes("outside allowed clean sections 3, 5")));

  const rejected = structuredClone(prov);
  rejected.decks["hec-pre-med-bio"].cards["hec-bio-01"].questionKeys = ["usat-hec3-513"];
  res = auditFlashcardDeck(task, FLASHCARD_DECKS, rejected, bank, units, 6);
  assert.ok(res.errors.some((e) => e.includes("academically rejected anchor usat-hec3-513")));

  const unreviewed = structuredClone(prov);
  unreviewed.decks["hec-pre-med-bio"].cards["hec-bio-01"].questionKeys = ["usat-hec3-519"];
  res = auditFlashcardDeck(task, FLASHCARD_DECKS, unreviewed, bank, units, 6);
  assert.ok(res.errors.some((e) => e.includes("outside the task's corroborated source allowlist")));

  res = auditFlashcardDeck({ ...task, subject: "Chemistry" }, FLASHCARD_DECKS, prov, bank, units, 6);
  assert.ok(res.errors.some((e) => e.includes("subject Biology != declared Chemistry")));

  const noReview = structuredClone(prov);
  delete noReview.decks["hec-pre-med-bio"].academicReview;
  res = auditFlashcardDeck(task, FLASHCARD_DECKS, noReview, bank, units, 6);
  assert.ok(res.errors.some((e) => e.includes("missing substantive independent academicReview")));
});
