#!/usr/bin/env node
/**
 * READ-ONLY academic follow-up for the 112 founder-labelled text-placed candidates.
 *
 *   Write: node scripts/review-held-clearance-candidates.mjs [--out-dir <dir>]
 *   Check: node scripts/review-held-clearance-candidates.mjs --check
 *   Test:  node --import ./scripts/_jev-serveronly-hook.mjs --test scripts/review-held-clearance-candidates.test.mjs
 *
 * Inputs:
 *   - data/question-bank/audits/held-rights-clearance.json (structural/textual screen)
 *   - data/question-bank/held-founder-candidate-review.json (ID+SHA-pinned human decisions)
 *
 * Hard boundaries:
 *   - Conserves all 112 candidates and verifies every decision against the live held row's SHA-16.
 *   - Never emits question stems/options, never changes source banks or the public manifest,
 *     never re-keys a conflict, and never writes to Supabase.
 *   - "readyForFounderAttestation" is only the NEXT review gate, NOT public clearance.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { isTextPlaced, partitionImportedTopicals, topicalOrigin } from "../lib/topicals.ts";
import { CONTENT_REVIEWED_ON } from "../lib/dated-claims.ts";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const DEFAULT_OUT_DIR = path.join(ROOT, "data/question-bank/audits");
export const REVIEW_PATH = "data/question-bank/held-founder-candidate-review.json";
export const CLEARANCE_PATH = "data/question-bank/audits/held-rights-clearance.json";

export const CHAPTER_VERDICTS = new Set(["corroborated", "mismatch", "ambiguous"]);
export const CONTENT_VERDICTS = new Set([
  "key_options_reviewed",
  "repair_required",
  "key_adjudication_required",
  "malformed_reject_or_rewrite",
]);
const DECISION_KEYS = new Set([
  "id", "sha", "chapterVerdict", "suggestedUnitId", "suggestedSubject", "contentVerdict", "issues", "note",
]);

const WATCHED_INPUTS = [
  "lib/topicals-bank.ts",
  "lib/founder-bank.ts",
  "lib/pipeline-bank.ts",
  "lib/topicals.ts",
  "lib/public-topicals-core.ts",
  "lib/pmdc-curriculum.ts",
  "data/question-bank/pmdc-2025-units.json",
  "data/question-bank/public-topicals-manifest.json",
  CLEARANCE_PATH,
  REVIEW_PATH,
];

const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const sha16 = (value) => sha256(value).slice(0, 16);
const sha256File = (rel) => sha256(readFileSync(path.join(ROOT, rel)));
const inc = (obj, key, by = 1) => { obj[key] = (obj[key] ?? 0) + by; };

export function fingerprintCandidateRow(row) {
  const options = [row.option_a, row.option_b, row.option_c, row.option_d];
  const letter = String(row.correct_answer ?? "").trim().toUpperCase();
  return sha16(JSON.stringify([row.question_text, options, letter, row.source]));
}

/**
 * Pure schema/conservation validator. Unknown keys are rejected deliberately so a
 * future `approvedForPublic: true` / `visibility: "public"` field cannot slip into
 * an academic worksheet and masquerade as a rights grant.
 */
export function validateReviewDecisions(candidates, decisions, units) {
  const errors = [];
  if (!Array.isArray(candidates) || !Array.isArray(decisions)) return ["candidates and decisions must be arrays"];
  const unitById = new Map(units.map((u) => [u.id, u]));
  const candidateById = new Map();
  for (const c of candidates) {
    if (!c?.id || candidateById.has(c.id)) errors.push(`duplicate/missing candidate id ${c?.id}`);
    else candidateById.set(c.id, c);
  }
  const seen = new Set();
  for (const [idx, d] of decisions.entries()) {
    const where = d?.id ?? `decision[${idx}]`;
    if (!d || typeof d !== "object" || Array.isArray(d)) { errors.push(`${where}: must be an object`); continue; }
    for (const k of Object.keys(d)) if (!DECISION_KEYS.has(k)) errors.push(`${where}: forbidden/unknown field ${k}`);
    const c = candidateById.get(d.id);
    if (!c) { errors.push(`${where}: not present in clearance candidate set`); continue; }
    if (seen.has(d.id)) errors.push(`${where}: duplicate decision`);
    seen.add(d.id);
    if (!/^[0-9a-f]{16}$/.test(String(d.sha ?? "")) || d.sha !== c.sha) {
      errors.push(`${where}: SHA-16 drift (review=${d.sha} live=${c.sha}); re-review edited row`);
    }
    if (!CHAPTER_VERDICTS.has(d.chapterVerdict)) errors.push(`${where}: invalid chapterVerdict ${d.chapterVerdict}`);
    if (!CONTENT_VERDICTS.has(d.contentVerdict)) errors.push(`${where}: invalid contentVerdict ${d.contentVerdict}`);
    if (typeof d.note !== "string" || d.note.trim().length < 20) errors.push(`${where}: review note is missing/thin`);
    if (!Array.isArray(d.issues) || d.issues.some((x) => typeof x !== "string" || !/^[a-z0-9_]+$/.test(x))) {
      errors.push(`${where}: issues must be snake_case strings`);
    } else {
      if (new Set(d.issues).size !== d.issues.length) errors.push(`${where}: duplicate issue flags`);
      if (d.contentVerdict === "key_options_reviewed" && d.issues.length) errors.push(`${where}: reviewed-clean row cannot carry content issues`);
      if (d.contentVerdict !== "key_options_reviewed" && d.issues.length === 0) errors.push(`${where}: non-clean row needs explicit issue flags`);
    }
    const target = d.suggestedUnitId ?? null;
    if (target !== null && !unitById.has(target)) errors.push(`${where}: unknown suggestedUnitId ${target}`);
    const targetSubject = d.suggestedSubject ?? c.subject;
    if (target !== null && unitById.get(target)?.subject !== targetSubject) {
      errors.push(`${where}: ${target} belongs to ${unitById.get(target)?.subject}, not ${targetSubject}`);
    }
    if (d.suggestedSubject && !target) errors.push(`${where}: suggestedSubject requires a suggestedUnitId`);
    if (d.chapterVerdict === "corroborated") {
      if (target !== c.unitId || d.suggestedSubject) errors.push(`${where}: corroborated row must keep ${c.subject}/${c.unitId}`);
    } else if (d.chapterVerdict === "mismatch") {
      if (target === c.unitId && targetSubject === c.subject) errors.push(`${where}: mismatch must change unit/subject or use null target`);
    } else if (d.chapterVerdict === "ambiguous" && (target !== null || d.suggestedSubject)) {
      errors.push(`${where}: ambiguous row must keep suggested target null`);
    }
  }
  for (const id of candidateById.keys()) if (!seen.has(id)) errors.push(`${id}: missing academic review decision`);
  if (decisions.length !== candidates.length) errors.push(`decision count ${decisions.length} != candidate count ${candidates.length}`);
  return errors;
}

function nextStepFor(d) {
  if (d.contentVerdict === "key_adjudication_required") return "human_key_option_adjudication_no_silent_rekey";
  if (d.contentVerdict === "malformed_reject_or_rewrite") return "reconstruct_from_verified_original_or_discard";
  if (d.chapterVerdict === "ambiguous") return "human_unit_and_stem_adjudication";
  if (d.contentVerdict === "repair_required") return "repair_text_then_repeat_clearance_and_unit_review";
  if (d.chapterVerdict === "mismatch") return "founder_attestation_then_remap_explanation_autopsy_and_manifest_review";
  return "founder_attestation_then_explanation_autopsy_and_manifest_review";
}

export function runCandidateCorroboration({
  write = true,
  outDir = DEFAULT_OUT_DIR,
  heldRows = null,
  clearanceCandidates = null,
  review = null,
} = {}) {
  const before = Object.fromEntries(WATCHED_INPUTS.map((f) => [f, sha256File(f)]));
  const partition = partitionImportedTopicals();
  const held = heldRows ?? partition.heldRights;
  const heldById = new Map(held.map((r) => [r.key, r]));
  const clearance = clearanceCandidates ?? JSON.parse(readFileSync(path.join(ROOT, CLEARANCE_PATH), "utf8")).founder.corroborationCandidates;
  const ledger = review ?? JSON.parse(readFileSync(path.join(ROOT, REVIEW_PATH), "utf8"));
  const registryRaw = JSON.parse(readFileSync(path.join(ROOT, "data/question-bank/pmdc-2025-units.json"), "utf8"));
  const units = registryRaw.units ?? registryRaw;
  const unitById = new Map(units.map((u) => [u.id, u]));

  assert.equal(ledger.policy?.grantsVisibility, false, "review ledger must explicitly deny visibility grants");
  assert.equal(ledger.policy?.manifestChanges, 0, "review ledger must declare zero manifest changes");
  assert.equal(ledger.policy?.supabaseWrites, 0, "review ledger must declare zero Supabase writes");
  assert.equal(ledger.policy?.silentRekeys, 0, "review ledger must declare zero silent rekeys");
  assert.equal(ledger.scope?.candidateCount, clearance.length, "ledger candidate count drifted");

  const liveCandidates = clearance.map((c) => {
    const row = heldById.get(c.id);
    assert.ok(row, `${c.id}: clearance candidate is no longer in heldRights`);
    assert.equal(topicalOrigin(row.source), "founder", `${c.id}: origin changed`);
    assert.equal(isTextPlaced(row), true, `${c.id}: text-placement flag changed; repeat clearance audit`);
    assert.equal(row.source, ledger.scope.sourceLabel, `${c.id}: source label changed; provenance review is stale`);
    return { ...c, liveSha: fingerprintCandidateRow(row), sourceLabel: row.source };
  });
  for (const c of liveCandidates) assert.equal(c.liveSha, c.sha, `${c.id}: live row differs from clearance SHA-16`);

  const errors = validateReviewDecisions(liveCandidates, ledger.decisions, units);
  assert.deepEqual(errors, [], `candidate review validation failed:\n${errors.join("\n")}`);
  const decisionById = new Map(ledger.decisions.map((d) => [d.id, d]));

  const byChapterVerdict = { corroborated: 0, mismatch: 0, ambiguous: 0 };
  const byContentVerdict = {
    key_options_reviewed: 0,
    repair_required: 0,
    key_adjudication_required: 0,
    malformed_reject_or_rewrite: 0,
  };
  const byCurrentUnit = {};
  const destinationMap = new Map();
  let readyForFounderAttestation = 0;
  let soundContentNeedsUnitRemap = 0;
  let rowsWithWorkedExplanation = 0;

  const decisions = liveCandidates.map((c) => {
    const d = decisionById.get(c.id);
    const row = heldById.get(c.id);
    const ready = d.chapterVerdict === "corroborated" && d.contentVerdict === "key_options_reviewed";
    const cleanMove = d.chapterVerdict === "mismatch" && d.contentVerdict === "key_options_reviewed";
    inc(byChapterVerdict, d.chapterVerdict);
    inc(byContentVerdict, d.contentVerdict);
    byCurrentUnit[c.unitId] ??= {
      unitId: c.unitId,
      title: unitById.get(c.unitId)?.title ?? c.unitId,
      total: 0,
      corroborated: 0,
      mismatch: 0,
      ambiguous: 0,
      readyForFounderAttestation: 0,
    };
    const bucket = byCurrentUnit[c.unitId];
    bucket.total += 1;
    inc(bucket, d.chapterVerdict);
    if (ready) { readyForFounderAttestation += 1; bucket.readyForFounderAttestation += 1; }
    if (cleanMove) soundContentNeedsUnitRemap += 1;
    if (typeof row.explanation === "string" && row.explanation.trim().length >= 40) rowsWithWorkedExplanation += 1;
    if (d.suggestedUnitId && d.chapterVerdict === "mismatch") {
      const subject = d.suggestedSubject ?? c.subject;
      const key = `${subject}|${d.suggestedUnitId}`;
      if (!destinationMap.has(key)) {
        destinationMap.set(key, {
          subject,
          unitId: d.suggestedUnitId,
          title: unitById.get(d.suggestedUnitId).title,
          rows: 0,
          keyOptionsReviewed: 0,
        });
      }
      const dest = destinationMap.get(key);
      dest.rows += 1;
      if (d.contentVerdict === "key_options_reviewed") dest.keyOptionsReviewed += 1;
    }
    return {
      id: c.id,
      sha: c.sha,
      subject: c.subject,
      currentUnitId: c.unitId,
      chapterVerdict: d.chapterVerdict,
      suggestedSubject: d.suggestedSubject ?? c.subject,
      suggestedUnitId: d.suggestedUnitId,
      contentVerdict: d.contentVerdict,
      issues: d.issues,
      note: d.note,
      nextStep: nextStepFor(d),
      readyForFounderAttestation: ready,
    };
  }).sort((a, b) => a.id.localeCompare(b.id));

  const needsRepairKeyAdjudicationOrRewrite = decisions.length - readyForFounderAttestation - soundContentNeedsUnitRemap;
  assert.equal(
    byChapterVerdict.corroborated + byChapterVerdict.mismatch + byChapterVerdict.ambiguous,
    decisions.length,
  );
  assert.equal(Object.values(byContentVerdict).reduce((a, b) => a + b, 0), decisions.length);
  assert.equal(readyForFounderAttestation + soundContentNeedsUnitRemap, byContentVerdict.key_options_reviewed);

  // Even the 18 academically clean rows are still inside heldRights: this report grants nothing.
  const publicIds = new Set(partition.publicRows.map((r) => r.key));
  for (const d of decisions) {
    assert.equal(publicIds.has(d.id), false, `${d.id}: held candidate unexpectedly became public`);
    assert.equal(heldById.has(d.id), true, `${d.id}: missing from held partition`);
  }

  const after = Object.fromEntries(WATCHED_INPUTS.map((f) => [f, sha256File(f)]));
  assert.deepEqual(after, before, "read-only corroboration review mutated a watched input");

  const summary = {
    schemaVersion: 1,
    reviewId: ledger.reviewId,
    asOfDate: CONTENT_REVIEWED_ON,
    mode: write ? "write" : "check_no_writes",
    policy: {
      ...ledger.policy,
      sourceLabel: ledger.scope.sourceLabel,
      clearanceAudit: CLEARANCE_PATH,
      reviewLedger: REVIEW_PATH,
      readyDefinition: "chapterVerdict=corroborated AND contentVerdict=key_options_reviewed; still held and NOT public-cleared",
    },
    totals: {
      candidatesReviewed: decisions.length,
      readyForFounderAttestation,
      soundContentNeedsUnitRemap,
      needsRepairKeyAdjudicationOrRewrite,
      rowsWithWorkedExplanation,
      publicVisibilityGranted: 0,
      byChapterVerdict,
      byContentVerdict,
    },
    byCurrentUnit: Object.values(byCurrentUnit).sort((a, b) => a.unitId.localeCompare(b.unitId)),
    suggestedDestinations: [...destinationMap.values()].sort((a, b) =>
      b.keyOptionsReviewed - a.keyOptionsReviewed || b.rows - a.rows || a.unitId.localeCompare(b.unitId)),
    decisions,
    inputsVerifiedUnchanged: WATCHED_INPUTS.length,
  };

  const serialized = JSON.stringify(summary);
  for (const banned of ["question_text", "option_a", "option_b", "option_c", "option_d", "correct_answer", "explanation"]) {
    assert.ok(!serialized.includes(`"${banned}"`), `corroboration report leaked payload key ${banned}`);
  }
  const markdown = renderMarkdown(summary);
  if (write) {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(path.join(outDir, "held-founder-candidate-corroboration.json"), JSON.stringify(summary, null, 2) + "\n");
    writeFileSync(path.join(outDir, "held-founder-candidate-corroboration.md"), markdown);
  }
  return { summary, markdown };
}

function renderMarkdown(s) {
  const t = s.totals;
  const lines = [
    "# Founder text-placed candidates — academic chapter & key corroboration (read-only)",
    "",
    `Reviewed: **${s.asOfDate}** · candidates conserved: **${t.candidatesReviewed}** · public visibility granted: **0**`,
    "",
    "> Source label under review: `" + s.policy.sourceLabel + "`.",
    "> The label itself says **mixed past-paper compilation**. Even where the founder asserts original authorship,",
    "> that provenance contradiction needs a written per-source attestation/correction before any manifest clearance.",
    "",
    "## Outcome partition (all 112 rows)",
    "",
    "| Bucket | Rows | What can happen next |",
    "| --- | ---: | --- |",
    `| **Current unit corroborated + stem/key/4 options reviewed** | **${t.readyForFounderAttestation}** | Founder attestation → add worked explanation + per-option autopsy → manifest approval review |`,
    `| **Sound stem/key/options but wrong chapter** | **${t.soundContentNeedsUnitRemap}** | Same rights/explanation/autopsy gates, plus explicit remap to the suggested unit |`,
    `| Repairable stem/option/footer/wording defects | ${t.byContentVerdict.repair_required} | Repair text, recheck all four options, then repeat clearance + unit review |`,
    `| Wrong or ambiguous key / non-universal statement | ${t.byContentVerdict.key_adjudication_required} | Human key-option adjudication; **never silently re-key** |`,
    `| Severely split, fused or missing-context extraction | ${t.byContentVerdict.malformed_reject_or_rewrite} | Reconstruct from a verified original or discard; do not guess |`,
    "",
    `Chapter labels: **${t.byChapterVerdict.corroborated}** corroborated · **${t.byChapterVerdict.mismatch}** mismatch · **${t.byChapterVerdict.ambiguous}** ambiguous.`,
    `Rows already carrying a ≥40-character worked explanation: **${t.rowsWithWorkedExplanation}/${t.candidatesReviewed}**. Every candidate also still needs an autopsy and rights sign-off.`,
    "",
    "## Current-unit triage",
    "",
    "| Current unit | Candidates | Corroborated | Mismatch | Ambiguous | Ready for founder-attestation gate |",
    "| --- | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const u of s.byCurrentUnit) {
    lines.push(`| ${u.unitId} ${u.title} | ${u.total} | ${u.corroborated} | ${u.mismatch} | ${u.ambiguous} | **${u.readyForFounderAttestation}** |`);
  }
  lines.push(
    "",
    "## Suggested destinations for misplaced rows",
    "",
    "| Suggested destination | Total misplaced | Of which key/options already reviewed |",
    "| --- | ---: | ---: |",
  );
  for (const d of s.suggestedDestinations) lines.push(`| ${d.subject} · ${d.unitId} ${d.title} | ${d.rows} | **${d.keyOptionsReviewed}** |`);

  const ready = s.decisions.filter((d) => d.readyForFounderAttestation);
  const moves = s.decisions.filter((d) => d.chapterVerdict === "mismatch" && d.contentVerdict === "key_options_reviewed");
  lines.push(
    "",
    `## ${ready.length} rows through the current-unit + key/option screen (STILL HELD)`,
    "",
    "These IDs may enter the founder-attestation stage. They are **not** in `approvedIds`, have no visibility grant, and still need explanations + autopsies.",
    "",
    "| ID | SHA-16 | Unit | Academic basis |",
    "| --- | --- | --- | --- |",
  );
  for (const d of ready) lines.push(`| \`${d.id}\` | \`${d.sha}\` | ${d.currentUnitId} | ${d.note.replaceAll("|", "\\|")} |`);
  lines.push(
    "",
    `## ${moves.length} additional sound rows needing only a unit/subject remap after rights attestation`,
    "",
    "| ID | Current | Suggested | Academic basis |",
    "| --- | --- | --- | --- |",
  );
  for (const d of moves) lines.push(`| \`${d.id}\` | ${d.currentUnitId} | ${d.suggestedSubject} ${d.suggestedUnitId} | ${d.note.replaceAll("|", "\\|")} |`);

  const remaining = s.decisions.filter((d) => !d.readyForFounderAttestation && !(d.chapterVerdict === "mismatch" && d.contentVerdict === "key_options_reviewed"));
  lines.push(
    "",
    `## Remaining ${remaining.length} repair / adjudication / rewrite worksheet`,
    "",
    "Full evidence notes are in the sibling JSON. No suggested key is supplied for a conflicted row.",
    "",
    "| ID | Current unit | Chapter verdict | Suggested unit | Content verdict | Issue flags |",
    "| --- | --- | --- | --- | --- | --- |",
  );
  for (const d of remaining) {
    const target = d.suggestedUnitId ? `${d.suggestedSubject} ${d.suggestedUnitId}` : "—";
    lines.push(`| \`${d.id}\` | ${d.currentUnitId} | ${d.chapterVerdict} | ${target} | ${d.contentVerdict} | ${d.issues.map((x) => `\`${x}\``).join(", ")} |`);
  }
  lines.push(
    "",
    "## Mandatory gates before ANY of these rows can become public",
    "",
    ...s.policy.rules.map((r, i) => `${i + 1}. ${r}`),
    "4. Re-run `audit-held-rights-clearance.mjs` after every text/key/unit edit: any edit changes SHA-16 and invalidates this review until re-signed.",
    "",
  );
  return lines.join("\n");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const check = process.argv.includes("--check");
  const outIdx = process.argv.indexOf("--out-dir");
  const outDir = outIdx > -1 ? process.argv[outIdx + 1] : DEFAULT_OUT_DIR;
  const { summary } = runCandidateCorroboration({ write: !check, outDir });
  if (check) {
    const { summary: fresh, markdown } = runCandidateCorroboration({ write: false });
    const expectedJson = JSON.stringify({ ...fresh, mode: "write" }, null, 2) + "\n";
    assert.equal(
      readFileSync(path.join(DEFAULT_OUT_DIR, "held-founder-candidate-corroboration.json"), "utf8"),
      expectedJson,
      "held-founder-candidate-corroboration.json is stale; re-run scripts/review-held-clearance-candidates.mjs",
    );
    assert.equal(
      readFileSync(path.join(DEFAULT_OUT_DIR, "held-founder-candidate-corroboration.md"), "utf8"),
      markdown,
      "held-founder-candidate-corroboration.md is stale",
    );
    console.log(`CORROBORATION_CHECK_OK candidates=${summary.totals.candidatesReviewed} ready=${summary.totals.readyForFounderAttestation} cleanMoves=${summary.totals.soundContentNeedsUnitRemap} blocked=${summary.totals.needsRepairKeyAdjudicationOrRewrite}`);
  } else {
    console.log(JSON.stringify({ outDir, ...summary.totals, inputsVerifiedUnchanged: summary.inputsVerifiedUnchanged }, null, 2));
  }
}
