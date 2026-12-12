// Tests for scripts/audit-held-rights-clearance.mjs — read-only, metadata-only clearance audit.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { CLEARANCE_CLASSES, DEFAULT_OUT_DIR, ROOT, runClearanceAudit } from "./audit-held-rights-clearance.mjs";
import { partitionImportedTopicals } from "../lib/topicals.ts";

function fixtureRow(over) {
  return {
    key: "fx-1",
    subject: "Chemistry",
    chapter: "Gases",
    source: "Founder bank — fixture",
    question_text: "A sealed rigid steel cylinder holds two moles of nitrogen gas at constant temperature while the external pressure doubles.",
    option_a: "Volume halves",
    option_b: "Volume doubles",
    option_c: "Pressure halves",
    option_d: "Temperature doubles",
    correct_answer: "A",
    explanation: "Boyle's law at fixed temperature and moles.",
    ...over,
  };
}

test("clearance audit never clears value-tweaked or option-shuffled copies of third-party-tagged text", () => {
  const tpStem = "A sample of ideal monoatomic gas expands isothermally from two litres to four litres while absorbing heat from the reservoir.";
  const tp = fixtureRow({
    key: "tp-original",
    source: "MCQ Universe (curated extraction)",
    question_text: tpStem,
    option_a: "ΔU = 0 and q = w magnitude",
    option_b: "ΔU increases linearly",
    option_c: "Temperature falls to zero",
    option_d: "Entropy of gas decreases",
    correct_answer: "A",
  });
  const tweaked = fixtureRow({
    key: "fx-tweaked",
    // Only numeric values changed: still derivative third-party text.
    question_text: "A sample of ideal monoatomic gas expands isothermally from three litres to nine litres while absorbing heat from the reservoir.",
    option_a: "ΔU = 0 and q = w magnitude",
    option_b: "ΔU increases linearly",
    option_c: "Temperature falls to zero",
    option_d: "Entropy of gas decreases",
  });
  const shuffled = fixtureRow({
    key: "fx-shuffled",
    question_text: tpStem,
    option_a: "ΔU increases linearly",
    option_b: "ΔU = 0 and q = w magnitude",
    option_c: "Temperature falls to zero",
    option_d: "Entropy of gas decreases",
    correct_answer: "B",
  });
  const genuine = fixtureRow({ key: "fx-genuine" });
  const unkeyed = fixtureRow({ key: "fx-unkeyed", correct_answer: "" });
  const textPlaced = fixtureRow({
    key: "fx-text-placed",
    question_text: "During adiabatic free expansion of an ideal gas into an evacuated insulated chamber no heat enters and no external work is done on the gas.",
    source: "Founder bank — fixture · chapter placed from the question text",
  });
  const { summary } = runClearanceAudit({ write: false, heldRows: [tp, tweaked, shuffled, genuine, unkeyed, textPlaced] });
  assert.equal(summary.totals.founderEligibleCandidates, 1);
  assert.equal(summary.totals.founderNeedsChapterLabelCorroboration, 1);
  assert.equal(summary.totals.founderMatchesThirdPartyText, 2);
  assert.equal(summary.totals.founderBlockedQualityKeyOrMapping, 1);
  assert.deepEqual(summary.founder.eligibleCandidates.map((c) => c.id), ["fx-genuine"]);
  assert.deepEqual(summary.founder.corroborationCandidates.map((c) => c.id), ["fx-text-placed"]);
  const matchedIds = summary.founder.thirdPartyMatchSamples.map((m) => m.founderId).sort();
  assert.deepEqual(matchedIds, ["fx-shuffled", "fx-tweaked"]);
  assert.equal(summary.founder.thirdPartyMatchSamples.find((m) => m.founderId === "fx-tweaked")?.matchKind, "value_tweaked_stem");
  assert.equal(summary.byOrigin["mcq-universe"].clearanceClass, CLEARANCE_CLASSES.TP_TAGGED);
});

test("full held-bank clearance audit conserves all 12,191 held rows, is deterministic and leaks no question text", () => {
  const held = partitionImportedTopicals().heldRights;
  assert.equal(held.length, 12191);
  const a = runClearanceAudit({ write: false });
  const b = runClearanceAudit({ write: false });
  assert.deepEqual(a.summary, b.summary);
  assert.equal(a.markdown, b.markdown);
  assert.equal(a.summary.totals.heldRowsReviewed, 12191);
  assert.equal(a.summary.totals.founderRows, 1090);
  assert.equal(
    a.summary.totals.founderEligibleCandidates +
      a.summary.totals.founderNeedsChapterLabelCorroboration +
      a.summary.totals.founderMatchesThirdPartyText +
      a.summary.totals.founderBlockedQualityKeyOrMapping,
    1090,
  );
  assert.equal(a.summary.totals.founderEligibleCandidates, a.summary.founder.eligibleCandidates.length);
  assert.equal(new Set(a.summary.founder.eligibleCandidates.map((c) => c.id)).size, a.summary.founder.eligibleCandidates.length);
  assert.equal(a.summary.policy.grantsVisibility, false);

  const t1 = mkdtempSync(path.join(tmpdir(), "clearance-a-"));
  const t2 = mkdtempSync(path.join(tmpdir(), "clearance-b-"));
  try {
    runClearanceAudit({ write: true, outDir: t1 });
    runClearanceAudit({ write: true, outDir: t2 });
    for (const f of ["held-rights-clearance.json", "held-rights-clearance.md"]) {
      assert.equal(readFileSync(path.join(t1, f), "utf8"), readFileSync(path.join(t2, f), "utf8"), `${f} not byte-deterministic`);
    }
    // No held stem substring may appear in either artifact.
    const blob = readFileSync(path.join(t1, "held-rights-clearance.json"), "utf8") + readFileSync(path.join(t1, "held-rights-clearance.md"), "utf8");
    for (const q of held.slice(0, 50)) {
      const probe = q.question_text.trim().slice(0, 48);
      if (probe.length >= 30) assert.ok(!blob.includes(probe), `stem text leaked for ${q.key}`);
    }
  } finally {
    rmSync(t1, { recursive: true, force: true });
    rmSync(t2, { recursive: true, force: true });
  }
});

test("CLI --check writes nothing into data/question-bank/audits", () => {
  if (!existsSync(path.join(DEFAULT_OUT_DIR, "held-rights-clearance.json"))) return;
  const snap = () => Object.fromEntries(readdirSync(DEFAULT_OUT_DIR).sort().map((f) => [f, readFileSync(path.join(DEFAULT_OUT_DIR, f), "utf8").length]));
  const before = snap();
  const stdout = execFileSync(process.execPath, ["--no-warnings", "scripts/audit-held-rights-clearance.mjs", "--check"], {
    cwd: ROOT,
    encoding: "utf8",
    timeout: 90_000,
  });
  assert.match(stdout, /CLEARANCE_CHECK_OK held=12191/);
  assert.deepEqual(snap(), before);
});
