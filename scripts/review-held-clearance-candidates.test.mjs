import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { partitionImportedTopicals } from "../lib/topicals.ts";
import {
  DEFAULT_OUT_DIR,
  ROOT,
  REVIEW_PATH,
  runCandidateCorroboration,
  validateReviewDecisions,
} from "./review-held-clearance-candidates.mjs";

const FORBIDDEN_PAYLOAD_KEYS = new Set([
  "question_text", "question", "stem", "options", "option_a", "option_b", "option_c", "option_d",
  "correct_answer", "explanation", "approvedForPublic", "visibility",
]);
const sha256File = (rel) => createHash("sha256").update(readFileSync(path.join(ROOT, rel))).digest("hex");

function assertMetadataOnly(value, where = "root") {
  if (Array.isArray(value)) { value.forEach((v, i) => assertMetadataOnly(v, `${where}[${i}]`)); return; }
  if (!value || typeof value !== "object") return;
  for (const [k, v] of Object.entries(value)) {
    assert.ok(!FORBIDDEN_PAYLOAD_KEYS.has(k), `forbidden payload/grant key ${k} at ${where}`);
    assertMetadataOnly(v, `${where}.${k}`);
  }
}

function snapshotDir(dir) {
  return Object.fromEntries(readdirSync(dir).sort().map((name) => [
    name,
    createHash("sha256").update(readFileSync(path.join(dir, name))).digest("hex"),
  ]));
}

test("canonical 112-row corroboration is deterministic, metadata-only and grants zero visibility", () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "held-corroboration-test-"));
  const beforeAudit = snapshotDir(DEFAULT_OUT_DIR);
  const watched = [
    "lib/topicals-bank.ts", "lib/founder-bank.ts", "lib/pipeline-bank.ts",
    "data/question-bank/public-topicals-manifest.json", REVIEW_PATH,
  ];
  const beforeHashes = Object.fromEntries(watched.map((f) => [f, sha256File(f)]));
  try {
    const first = runCandidateCorroboration({ write: true, outDir: tmp });
    const second = runCandidateCorroboration({ write: false });
    const t = first.summary.totals;
    assert.equal(t.candidatesReviewed, 112);
    assert.equal(t.readyForFounderAttestation, 18);
    assert.equal(t.soundContentNeedsUnitRemap, 11);
    assert.equal(t.needsRepairKeyAdjudicationOrRewrite, 83);
    assert.deepEqual(t.byChapterVerdict, { corroborated: 72, mismatch: 34, ambiguous: 6 });
    assert.deepEqual(t.byContentVerdict, {
      key_options_reviewed: 29,
      repair_required: 48,
      key_adjudication_required: 26,
      malformed_reject_or_rewrite: 9,
    });
    assert.equal(t.rowsWithWorkedExplanation, 0);
    assert.equal(t.publicVisibilityGranted, 0);
    assert.equal(first.summary.policy.grantsVisibility, false);
    assert.equal(first.summary.inputsVerifiedUnchanged, 10);
    assert.equal(first.summary.decisions.length, 112);
    assert.equal(new Set(first.summary.decisions.map((d) => d.id)).size, 112);
    assertMetadataOnly(first.summary);
    assertMetadataOnly(second.summary);

    const json = `${JSON.stringify({ ...second.summary, mode: "write" }, null, 2)}\n`;
    assert.equal(readFileSync(path.join(tmp, "held-founder-candidate-corroboration.json"), "utf8"), json);
    assert.equal(readFileSync(path.join(DEFAULT_OUT_DIR, "held-founder-candidate-corroboration.json"), "utf8"), json);
    assert.equal(readFileSync(path.join(DEFAULT_OUT_DIR, "held-founder-candidate-corroboration.md"), "utf8"), second.markdown);
    assert.equal(first.markdown, second.markdown);

    const heldIds = new Set(partitionImportedTopicals().heldRights.map((r) => r.key));
    const publicIds = new Set(partitionImportedTopicals().publicRows.map((r) => r.key));
    for (const d of first.summary.decisions) {
      assert.ok(heldIds.has(d.id), `${d.id} must remain held`);
      assert.ok(!publicIds.has(d.id), `${d.id} must not be public`);
    }

    execFileSync(process.execPath, [
      "--no-warnings", "--import", "./scripts/_jev-serveronly-hook.mjs",
      "scripts/review-held-clearance-candidates.mjs", "--check",
    ], { cwd: ROOT, stdio: "pipe" });
    assert.deepEqual(snapshotDir(DEFAULT_OUT_DIR), beforeAudit, "checks/tests must not rewrite canonical audits");
    const afterHashes = Object.fromEntries(watched.map((f) => [f, sha256File(f)]));
    assert.deepEqual(afterHashes, beforeHashes);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("pure review validator rejects SHA drift, missing/extra IDs, bad placements and grant-like fields", () => {
  const candidates = [
    { id: "fx-b", subject: "Biology", unitId: "B-03", sha: "aaaaaaaaaaaaaaaa" },
    { id: "fx-c", subject: "Biology", unitId: "B-04", sha: "bbbbbbbbbbbbbbbb" },
  ];
  const units = [
    { id: "B-03", subject: "Biology" },
    { id: "B-04", subject: "Biology" },
    { id: "C-10", subject: "Chemistry" },
  ];
  const valid = [
    {
      id: "fx-b", sha: "aaaaaaaaaaaaaaaa", chapterVerdict: "corroborated", suggestedUnitId: "B-03",
      contentVerdict: "key_options_reviewed", issues: [], note: "A complete academic rationale for this reviewed row.",
    },
    {
      id: "fx-c", sha: "bbbbbbbbbbbbbbbb", chapterVerdict: "mismatch", suggestedUnitId: "C-10",
      suggestedSubject: "Chemistry", contentVerdict: "repair_required", issues: ["wrong_subject"],
      note: "This bonding item needs its subject corrected before later review.",
    },
  ];
  const run = (fn) => {
    const d = structuredClone(valid);
    fn(d);
    return validateReviewDecisions(candidates, d, units).join("\n");
  };
  assert.deepEqual(validateReviewDecisions(candidates, valid, units), []);
  assert.match(run((d) => d.pop()), /missing academic review decision|decision count/);
  assert.match(run((d) => { d[0].id = "fx-extra"; }), /not present in clearance candidate set/);
  assert.match(run((d) => { d[0].sha = "cccccccccccccccc"; }), /SHA-16 drift/);
  assert.match(run((d) => { d[0].approvedForPublic = true; }), /forbidden\/unknown field approvedForPublic/);
  assert.match(run((d) => { d[0].visibility = "public"; }), /forbidden\/unknown field visibility/);
  assert.match(run((d) => { d[0].issues = ["nonstandard_wording"]; }), /reviewed-clean row cannot carry content issues/);
  assert.match(run((d) => { d[1].issues = []; }), /non-clean row needs explicit issue flags/);
  assert.match(run((d) => { d[0].suggestedUnitId = "B-04"; }), /corroborated row must keep/);
  assert.match(run((d) => { d[1].suggestedUnitId = "B-04"; delete d[1].suggestedSubject; }), /mismatch must change unit\/subject/);
  assert.match(run((d) => { d[1].suggestedSubject = "Biology"; }), /belongs to Chemistry, not Biology/);
  assert.equal(run((d) => {
    d[1].chapterVerdict = "ambiguous"; d[1].suggestedUnitId = null; delete d[1].suggestedSubject;
  }), "");
  assert.match(run((d) => { d[1].chapterVerdict = "ambiguous"; }), /ambiguous row must keep suggested target null/);
  assert.match(run((d) => { d[1].suggestedUnitId = null; }), /suggestedSubject requires a suggestedUnitId/);
});

test("any live text edit or policy/ledger tampering invalidates the review instead of clearing a row", () => {
  const held = partitionImportedTopicals().heldRights;
  const review = JSON.parse(readFileSync(path.join(ROOT, REVIEW_PATH), "utf8"));
  const readyId = review.decisions.find((d) =>
    d.chapterVerdict === "corroborated" && d.contentVerdict === "key_options_reviewed").id;
  const tweaked = held.map((r) => r.key === readyId ? { ...r, question_text: `${r.question_text} value edited` } : r);
  assert.throws(
    () => runCandidateCorroboration({ write: false, heldRows: tweaked, review }),
    new RegExp(`${readyId}: live row differs from clearance SHA-16`),
  );

  const grant = structuredClone(review);
  grant.policy.grantsVisibility = true;
  assert.throws(() => runCandidateCorroboration({ write: false, review: grant }), /must explicitly deny visibility grants/);

  const rekey = structuredClone(review);
  rekey.policy.silentRekeys = 1;
  assert.throws(() => runCandidateCorroboration({ write: false, review: rekey }), /zero silent rekeys/);

  const smuggled = structuredClone(review);
  smuggled.decisions[0].approvedForPublic = true;
  assert.throws(() => runCandidateCorroboration({ write: false, review: smuggled }), /forbidden\/unknown field approvedForPublic/);
});
