// Read-only integration tests for scripts/propose-pmdc-item-units.mjs (Phase-2 item sorting).
// Writes only to a fresh os.tmpdir() folder and compares byte-for-byte with canonical audits;
// data/question-bank/audits, banks, knowledge-base/, content/ and Supabase are never mutated.

import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { isPromoOrNav } from "../lib/pmdc-item-sort.ts";
import { DEFAULT_OUT_DIR, loadSortableCorpus, runItemSort } from "./propose-pmdc-item-units.mjs";
import { sha256 } from "./reconcile-tracked-questions.mjs";

function snapshotAuditDir() {
  const snap = {};
  for (const name of readdirSync(DEFAULT_OUT_DIR).sort()) {
    snap[name] = sha256(readFileSync(path.join(DEFAULT_OUT_DIR, name)));
  }
  return snap;
}

const FORBIDDEN_PAYLOAD_KEYS = new Set([
  "question_text", "question", "prompt", "stem", "q", "options", "option_a", "option_b",
  "option_c", "option_d", "explanation", "correctText",
]);

function assertMetadataOnly(value, where = "root") {
  if (Array.isArray(value)) {
    value.forEach((v, i) => assertMetadataOnly(v, `${where}[${i}]`));
    return;
  }
  if (!value || typeof value !== "object") return;
  for (const [k, v] of Object.entries(value)) {
    assert.ok(!FORBIDDEN_PAYLOAD_KEYS.has(k), `Question/option payload key ${k} leaked at ${where}`);
    assertMetadataOnly(v, `${where}.${k}`);
  }
}

test("read-only PMDC item sorter matches canonical audits, conserves counts, and never publishes or rewrites held rows", () => {
  const beforeAudit = snapshotAuditDir();
  const tmp = mkdtempSync(path.join(tmpdir(), "pmdc-item-sort-test-"));
  try {
    const { summary, jsonl, summaryJson, markdown } = runItemSort({ write: true, outDir: tmp });
    const { items } = loadSortableCorpus();
    const itemById = new Map(items.map((it) => [it.id, it]));
    const rows = jsonl.trim().split("\n").map((line) => JSON.parse(line));
    const byId = new Map(rows.map((r) => [r.id, r]));

    // Canonical artifacts are fresh and deterministic (no wall-clock fields inside files).
    for (const [name, content] of [
      ["pmdc-item-sort-proposals.jsonl", jsonl],
      ["pmdc-item-sort-summary.json", summaryJson],
      ["pmdc-unit-coverage-gaps.md", markdown],
    ]) {
      const canonicalPath = path.join(DEFAULT_OUT_DIR, name);
      assert.ok(existsSync(canonicalPath), `Missing canonical ${name}; run node scripts/propose-pmdc-item-units.mjs`);
      assert.equal(
        readFileSync(canonicalPath, "utf8"),
        content,
        `Canonical ${name} drifted; regenerate with node scripts/propose-pmdc-item-units.mjs after review`
      );
      assert.equal(readFileSync(path.join(tmp, name), "utf8"), content);
    }
    assert.deepEqual(snapshotAuditDir(), beforeAudit, "Test must not modify canonical audit directory");

    // Accounting: every loaded item appears once, and totals reconcile with the whole-corpus reconciler.
    assert.equal(rows.length, items.length);
    assert.equal(rows.length, summary.totals.itemsSorted);
    assert.equal(byId.size, rows.length);
    assert.equal(
      summary.totals.byGroup.runtime + summary.totals.byGroup.kb + summary.totals.byGroup.first_party + summary.totals.byGroup.structured,
      rows.length
    );
    assert.equal(summary.totals.canonicalTrackedProposals - rows.length, summary.totals.rightsHeldReferenceOnlyProposals);
    assert.equal(Object.values(summary.tiers).reduce((a, b) => a + b, 0), rows.length);
    assert.equal(summary.preservation.sourceOrBankRowsMutated, 0);
    assert.equal(summary.preservation.visibilityUpgradesGranted, 0);
    assert.equal(summary.preservation.optionlessRowsPadded, 0);

    // Metadata-only payload: no stems, option arrays or explanations copied into JSONL / summary / disagreements.
    for (const r of rows) assertMetadataOnly(r, r.id);
    assertMetadataOnly(summary.disagreements, "summary.disagreements");
    assertMetadataOnly(summary.donorIndex, "summary.donorIndex");
    assert.ok(!jsonl.includes("The central dogma of molecular biology describes"));
    assert.ok(!jsonl.includes("Want to look through some MCQs"));

    // Visibility & review gates: no non-runtime row or Tier-2/3 proposal gains PUBLIC_* or auto-placement.
    for (const r of rows) {
      assert.equal(r.readiness.existingVisibility, itemById.get(r.id).rec.vis ?? null);
      if (r.grp === "kb" || r.grp === "structured") {
        assert.equal(r.reviewOnly, true, `${r.id} non-runtime row must stay review-only`);
        assert.ok(!String(r.readiness.existingVisibility).startsWith("PUBLIC_"));
      }
      if (r.tier === "text_tfidf_proposal" || r.tier.startsWith("cross_source_")) {
        assert.equal(r.reviewOnly, true, `${r.id} ${r.tier} must stay review-only`);
        assert.equal(r.needsReview, true);
        assert.ok(r.unit, `${r.id} proposal needs a unit`);
      }
      if (r.tier.startsWith("abstain_") || r.tier === "excluded_non_question" || r.tier === "legacy_out_of_scope") {
        assert.equal(r.unit, null, `${r.id} ${r.tier} must not assert a unit`);
      }
      if (r.ev?.unitGate === "auxiliary_review_primary_profile") {
        assert.equal(r.conf, "low", `${r.id} auxiliary-only unit must stay low confidence`);
      }
      const original = itemById.get(r.id);
      if (isPromoOrNav(original.stem)) {
        assert.equal(r.tier, "excluded_non_question", `Promo row ${r.id} was sorted as ${r.tier}`);
        assert.equal(r.unit, null);
      }
    }
    assert.ok(summary.tiers.excluded_non_question > 0);

    // C-01 single-leaf bug stays fixed everywhere in item sorting.
    const c1Topics = new Set(
      rows.filter((r) => r.subj === "Chemistry" && r.currentUnit === "C-01" && r.topic !== null).map((r) => r.topic)
    );
    assert.deepEqual([...c1Topics], ["Fundamental Concepts of Chemistry"]);

    // Known cross-source disagreements surface for review WITHOUT mutating the stored chapter's unit.
    const expectedDisagreements = [
      ["acad-afe5eb0d", "P-03", "P-07"],
      ["acadprac-f9434e2a", "C-10", "C-05"],
      ["acadprac-430c0db2", "C-11", "C-01"],
      ["acadprac-ded0b887", "C-11", "C-01"],
      ["acadprac-8ea9ba48", "P-03", "P-08"],
      ["pipe-331408d5", "B-03", "B-10"],
    ];
    for (const [id, keptUnit, suggestedUnit] of expectedDisagreements) {
      const r = byId.get(id);
      assert.equal(r.unit, keptUnit, `${id} must not be auto-moved`);
      assert.equal(r.review?.kind, "label_disagreement");
      assert.equal(r.review?.suggestedUnit, suggestedUnit);
      assert.equal(r.conf, "low");
    }
    // External multi-unit donor conflicts (Lenz P-10/P-11; rotational inertia P-03/P-04) abstain, never transfer.
    for (const id of ["kb:1434", "kb:1550", "kb:2977", "kb:3581"]) {
      assert.equal(byId.get(id)?.review?.kind, "donor_conflict", `${id} external conflict`);
    }

    // Calibration numbers are internally consistent and meet the stated target when targetMet is true.
    for (const [subject, cal] of Object.entries(summary.calibration)) {
      assert.ok(cal.chosen, `${subject} has no calibration point`);
      const c = cal.chosen;
      assert.equal(c.predictedBeforeGate - c.droppedUnreliable, c.predicted);
      assert.equal(c.evaluated - c.predicted, c.abstained);
      if (c.predicted > 0) {
        assert.equal(c.accuracy, Math.round((c.correct / c.predicted) * 1e6) / 1e6);
      }
      if (cal.targetMet) {
        assert.ok((c.accuracy ?? 0) >= cal.policy.targetAccuracy, `${subject} targetMet below target`);
        assert.ok(c.minScore >= cal.policy.minScoreFloor);
      }
    }

    // 61-unit matrix truth: manifest-cleared public exact rows are separated from
    // pre-hold same-label rows; pre-hold labelled counts still conserve bucketByTier.
    // T3 (P-01/P-12) and Batch-1 (C-04..P-13) first-party leaf items are never
    // silently called public topicals, and quarantined rows stay held.
    assert.equal(summary.unitMatrix.length, 61);
    const publicExactSum = summary.unitMatrix.reduce((n, u) => n + u.public.exactChapterRows, 0);
    const labelledExactSum = summary.unitMatrix.reduce((n, u) => n + u.held.labelledExactChapterRows, 0);
    const heldExactSum = summary.unitMatrix.reduce((n, u) => n + u.held.rightsHeldExactChapterRows, 0);
    assert.equal(publicExactSum, 4); // only manifest-cleared HEC USAT sample rows
    assert.equal(labelledExactSum, summary.bucketByTier.public_exact_chapter.chapter_label);
    assert.equal(publicExactSum + heldExactSum, labelledExactSum);
    for (const [id, minOwn] of [["C-04", 12], ["C-17", 12], ["C-19", 12], ["C-20", 12], ["P-11", 12], ["P-13", 20]]) {
      const u = summary.unitMatrix.find((x) => x.unitId === id);
      assert.equal(u.gapClass, "first_party_signed_in_only", `${id} gap class`);
      assert.ok(u.nonRuntimeSupply.firstPartyMappedLeaf >= minOwn, `${id} first-party Batch-1 missing`);
      assert.equal(u.public.exactChapterRows, 0);
    }
    for (const [id, minOwn] of [["C-07", 12], ["P-04", 12], ["P-08", 16]]) {
      const u = summary.unitMatrix.find((x) => x.unitId === id);
      assert.equal(u.gapClass, "rights_held_option_supply", `${id} gap class`);
      assert.ok(u.nonRuntimeSupply.firstPartyMappedLeaf >= minOwn, `${id} first-party Batch-1 missing`);
      assert.equal(u.public.exactChapterRows, 0);
    }
    for (const id of ["P-01", "P-12"]) {
      const u = summary.unitMatrix.find((x) => x.unitId === id);
      assert.equal(u.gapClass, "first_party_signed_in_only");
      assert.ok(u.nonRuntimeSupply.firstPartyMappedLeaf >= 20, `${id} first-party batch missing`);
      assert.equal(u.public.exactChapterRows, 0);
      assert.equal(u.nonRuntimeSupply.structuredCompleteAbsentFromRuntime, 0);
      assert.equal(u.nonRuntimeSupply.kbLosslessCompletionByStructured, 0);
      assert.equal(u.nonRuntimeSupply.kbOptionlessStillIncomplete, 0);
    }
    for (const id of ["E-01", "E-02", "E-03", "LR-01", "LR-06"]) {
      assert.equal(summary.unitMatrix.find((x) => x.unitId === id)?.gapClass, "scope_only_pending_pdf");
    }
    // Batch-3 exact-map units now carry 12 own originals each; rights-held supply
    // retains precedence for B-14, while C-12/13/15/16 move to first-party-only.
    for (const id of ["C-12", "C-13", "C-15", "C-16", "C-18"]) {
      const u = summary.unitMatrix.find((x) => x.unitId === id);
      assert.equal(u.gapClass, "first_party_signed_in_only", `${id} Batch-3 gap class`);
      assert.ok(u.nonRuntimeSupply.firstPartyMappedLeaf >= 12, `${id} Batch-3 originals missing`);
    }
    for (const id of ["B-14", "B-01", "B-06", "B-11", "C-01"]) {
      const u = summary.unitMatrix.find((x) => x.unitId === id);
      assert.equal(u.gapClass, "rights_held_option_supply", `${id} rights-held precedence`);
      assert.ok(u.nonRuntimeSupply.firstPartyMappedLeaf >= 12, `${id} own-depth originals missing`);
    }
    for (const id of ["B-13", "P-02", "P-09", "P-16"]) {
      const u = summary.unitMatrix.find((x) => x.unitId === id);
      assert.ok(u.nonRuntimeSupply.firstPartyMappedLeaf >= 12, `${id} Batch-5 originals missing`);
    }
    for (const id of ["C-07", "C-17", "C-19", "P-04", "P-11"]) {
      const u = summary.unitMatrix.find((x) => x.unitId === id);
      assert.ok(u.nonRuntimeSupply.firstPartyMappedLeaf >= 24, `${id} Batch-6 originals missing`);
    }
    // Optionless residue is still never reported as four-option fill supply after Batch 3.
    const c12 = summary.unitMatrix.find((x) => x.unitId === "C-12");
    assert.ok(c12.nonRuntimeSupply.kbOptionlessStillIncomplete > 0);
    assert.equal(c12.nonRuntimeSupply.structuredCompleteAbsentFromRuntime + c12.nonRuntimeSupply.kbLosslessCompletionByStructured, 0);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
