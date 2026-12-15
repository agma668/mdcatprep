#!/usr/bin/env node
/**
 * READ-ONLY held-bank clearance audit (rights + quality + textual independence).
 *
 *   Write: node scripts/audit-held-rights-clearance.mjs [--out-dir <dir>]
 *   Check: node scripts/audit-held-rights-clearance.mjs --check
 *   Test:  node --import ./scripts/_jev-serveronly-hook.mjs --test scripts/audit-held-rights-clearance.test.mjs
 *
 * Purpose: when the founder asserts authorship over held material, separate three very
 * different things instead of bulk-flipping a public flag:
 *   1. Founder-labelled rows that are complete, keyed, OCR-clean, exactly unit-mapped AND
 *      textually independent of every third-party-tagged bucket -> eligible candidates for a
 *      documented per-source founder attestation + human key/unit sign-off in
 *      data/question-bank/public-topicals-manifest.json (approvedIds / approvedSourceLabels).
 *   2. Founder-labelled rows that match third-party-tagged text (exact stem/option-set,
 *      number-neutral stem equality, or Jaccard >= 0.80) -> stay held. Changing numbers,
 *      values or wording is still derivative copying (ROADMAP-AGENT-BOARD.md 2026-11-28
 *      rule 5) and is NEVER a clearance path.
 *   3. Rows carrying explicit third-party/past-paper source tags -> need a documented licence
 *      from the original publisher OR correction of a mis-applied source label with evidence;
 *      unkeyed / OCR-damaged / unmapped rows additionally need content repair first.
 *
 * Hard boundaries:
 *   - NEVER edits banks, manifests, content/, knowledge-base/ or Supabase; grants zero PUBLIC_*.
 *   - NEVER emits stems or option text into reports (IDs, SHA-256 fingerprints and scores only).
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  hasEncodingDamage,
  hasIncompleteOptions,
  isSetChapter,
  isTextPlaced,
  isUnclassifiedBucket,
  partitionImportedTopicals,
  resolveChapter,
  topicalOrigin,
} from "../lib/topicals.ts";
import { lookupPmdcLabel } from "../lib/pmdc-curriculum.ts";
import { CONTENT_REVIEWED_ON } from "../lib/dated-claims.ts";
import {
  contentTokens,
  correctOptionOf,
  exactContentKey,
  findNearDuplicatePairs,
  optionSetKey,
  sha16,
  stemKey,
} from "./reconcile-tracked-questions.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const DEFAULT_OUT_DIR = path.join(ROOT, "data/question-bank/audits");

/** Origins whose own immutable source labels attest outside extraction/compilation. */
export const THIRD_PARTY_TEXT_ORIGINS = new Set([
  "mcq-universe",
  "pyq-extraction",
  "question-bank-keyed",
  "keyed-collection",
  "practice-unkeyed",
  "hec-compilation",
  "curated-collection",
  "other",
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
];

export const CLEARANCE_CLASSES = {
  ELIGIBLE: "eligible_founder_original_candidate",
  NEEDS_CORROBORATION: "candidate_needs_chapter_label_corroboration",
  MATCHES_TP: "matches_third_party_text",
  BLOCKED: "blocked_quality_key_or_mapping",
  TP_TAGGED: "third_party_tagged_requires_licence_or_tag_correction",
};

export const JACCARD_THRESHOLD = 0.8; // aligned with scripts/content-batch-runner.mjs auditMcqBatch
const NUMBER_WORD = /^(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|half|halves|double|doubled|triple|tripled|twice|thrice|quarter)$/;

/**
 * Value-neutral stem signature: every numeric literal and English number/quantity word
 * becomes `#`. Changing "two litres to four litres" into "three litres to nine litres"
 * therefore keeps the SAME signature, so value-editing cannot launder a copied stem.
 * Requires >=6 remaining content tokens to avoid matching ultra-generic numeric stems.
 */
export function numericNeutralStemKey(stem) {
  const keyed = stemKey(stem);
  if (!keyed) return null;
  const neutral = keyed
    .split(" ")
    .map((tok) => (/^\d+(?:\.\d+)?$/.test(tok) || NUMBER_WORD.test(tok) ? "#" : tok))
    .join(" ")
    .replace(/(?:#\s*){2,}/g, "# ")
    .trim();
  const substantive = contentTokens(neutral).filter((t) => t !== "#");
  if (substantive.length < 6) return null;
  return neutral;
}

function sha256File(rel) {
  return createHash("sha256").update(readFileSync(path.join(ROOT, rel))).digest("hex");
}

function structuralReview(row) {
  const origin = topicalOrigin(row.source);
  const excluded = isUnclassifiedBucket(row.chapter);
  const resolved = excluded ? null : resolveChapter(row.subject, row.chapter);
  const isSet = !excluded && isSetChapter(resolved);
  const mapping = !excluded && !isSet
    ? (lookupPmdcLabel(row.subject, resolved) ?? lookupPmdcLabel(row.subject, row.chapter))
    : null;
  const options = [row.option_a, row.option_b, row.option_c, row.option_d];
  const letter = (row.correct_answer ?? "").trim().toUpperCase();
  const keyed = /^[A-D]$/.test(letter) && Boolean(correctOptionOf(options, letter)?.trim());
  const complete = !hasIncompleteOptions(row);
  const encodingClean = !hasEncodingDamage(row);
  const inlineOptionsInStem = /\b[A-D][.)]\s+\S+.*\b[B-D][.)]\s+/.test(row.question_text) && options.some((o) => !String(o ?? "").trim());
  const gluedFifthOption = /\b[A-E]\.\s*$/.test(row.option_d ?? "") && !row.correct_answer;
  const leadingOptionFragment = /^\s*A[.)]\s+/.test(row.question_text) && !row.correct_answer;
  const exactUnitMapped = mapping?.disposition === "map" && Boolean(mapping.unit_id);
  const textPlaced = isTextPlaced(row);
  const blockers = [];
  if (excluded) blockers.push("unclassified_bucket");
  else if (isSet) blockers.push("paper_set_provenance_not_unit_chapter");
  if (!keyed) blockers.push("missing_or_invalid_answer_key");
  if (!complete) blockers.push("incomplete_four_options");
  if (!encodingClean) blockers.push("ocr_encoding_damage");
  if (inlineOptionsInStem || leadingOptionFragment) blockers.push("inline_options_or_fragment_in_stem");
  if (gluedFifthOption) blockers.push("glued_fifth_option_in_d");
  if (!exactUnitMapped && !excluded && !isSet) blockers.push(mapping ? `mapping_${mapping.disposition}_not_exact_unit` : "no_pmdc_unit_mapping");
  if (textPlaced) blockers.push("text_placed_label_needs_corroboration");
  const structurallyEligible = blockers.length === 0;
  return {
    origin,
    keyed,
    complete,
    encodingClean,
    exactUnitMapped,
    unitId: exactUnitMapped ? mapping.unit_id : null,
    structurallyEligible,
    blockers,
    options,
    letter: keyed ? letter : null,
  };
}

export function runClearanceAudit({ write = true, outDir = DEFAULT_OUT_DIR, heldRows = null } = {}) {
  const before = Object.fromEntries(WATCHED_INPUTS.map((f) => [f, sha256File(f)]));
  const rows = heldRows ?? partitionImportedTopicals().heldRights;

  const reviewed = rows.map((row) => ({ row, rev: structuralReview(row) }));
  const thirdPartyByStem = new Map();
  const thirdPartyByNeutralStem = new Map();
  const thirdPartyByContent = new Map();
  const founder = [];
  const nearInput = [];

  for (const { row, rev } of reviewed) {
    const sKey = `${row.subject}|${stemKey(row.question_text)}`;
    const neutral = numericNeutralStemKey(row.question_text);
    const nKey = neutral ? `${row.subject}|${neutral}` : null;
    const cKey = exactContentKey({
      subject: row.subject,
      stem: row.question_text,
      options: rev.options,
      correctText: rev.letter ? correctOptionOf(rev.options, rev.letter) : null,
    });
    const oKey = optionSetKey({ subject: row.subject, stem: row.question_text, options: rev.options });
    if (THIRD_PARTY_TEXT_ORIGINS.has(rev.origin)) {
      if (stemKey(row.question_text)) {
        if (!thirdPartyByStem.has(sKey)) thirdPartyByStem.set(sKey, []);
        thirdPartyByStem.get(sKey).push(row.key);
      }
      if (nKey) {
        if (!thirdPartyByNeutralStem.has(nKey)) thirdPartyByNeutralStem.set(nKey, []);
        thirdPartyByNeutralStem.get(nKey).push(row.key);
      }
      for (const k of [cKey, oKey]) {
        if (!k) continue;
        if (!thirdPartyByContent.has(k)) thirdPartyByContent.set(k, []);
        thirdPartyByContent.get(k).push(row.key);
      }
      nearInput.push({ id: row.key, subject: row.subject, bucket: "held", origin: rev.origin, stem: row.question_text, exactId: sKey });
    } else if (rev.origin === "founder") {
      founder.push({ row, rev, sKey, nKey, cKey, oKey });
      nearInput.push({ id: row.key, subject: row.subject, bucket: "held", origin: rev.origin, stem: row.question_text, exactId: sKey });
    }
  }

  // Cross-origin near-duplicate detection (>=0.80 token Jaccard, rare-token blocked),
  // PLUS number-neutral stem equality above so numeric edits do NOT clear a copy.
  const { pairs, truncated } = findNearDuplicatePairs(nearInput, { threshold: JACCARD_THRESHOLD, maxPairs: 20000 });
  assert.equal(truncated, false, "near-duplicate pair cap reached; raise maxPairs before trusting clearance counts");
  const founderById = new Map(founder.map((f) => [f.row.key, f]));
  const nearMatchesByFounder = new Map();
  for (const p of pairs) {
    const aFounder = founderById.has(p.a);
    const bFounder = founderById.has(p.b);
    if (aFounder === bFounder) continue; // founder-founder or thirdparty-thirdparty: not a cross-origin match
    const founderId = aFounder ? p.a : p.b;
    const thirdPartyId = aFounder ? p.b : p.a;
    if (!nearMatchesByFounder.has(founderId)) nearMatchesByFounder.set(founderId, []);
    nearMatchesByFounder.get(founderId).push({ thirdPartyId, jaccard: p.jaccard });
  }

  const inc = (obj, key, by = 1) => { obj[key] = (obj[key] ?? 0) + by; };
  const byOrigin = {};
  for (const { rev } of reviewed) {
    byOrigin[rev.origin] ??= { rows: 0, keyed: 0, structurallyEligible: 0, clearanceClass: null };
    byOrigin[rev.origin].rows += 1;
    if (rev.keyed) byOrigin[rev.origin].keyed += 1;
    if (rev.structurallyEligible) byOrigin[rev.origin].structurallyEligible += 1;
  }

  const founderCounts = { rows: founder.length, eligible: 0, needsCorroboration: 0, matchesThirdParty: 0, blocked: 0, blockerCounts: {} };
  const eligibleCandidates = [];
  const corroborationCandidates = [];
  const thirdPartyMatchSamples = [];
  for (const f of founder) {
    const exactStemTwins = thirdPartyByStem.get(f.sKey) ?? [];
    const neutralTwins = f.nKey ? (thirdPartyByNeutralStem.get(f.nKey) ?? []) : [];
    const exactContentTwins = [...new Set([
      ...(f.cKey ? (thirdPartyByContent.get(f.cKey) ?? []) : []),
      ...(f.oKey ? (thirdPartyByContent.get(f.oKey) ?? []) : []),
    ])];
    const nearTwins = nearMatchesByFounder.get(f.row.key) ?? [];
    let cls;
    if (exactStemTwins.length || exactContentTwins.length || neutralTwins.length || nearTwins.length) {
      cls = CLEARANCE_CLASSES.MATCHES_TP;
      founderCounts.matchesThirdParty += 1;
      if (thirdPartyMatchSamples.length < 500) {
        thirdPartyMatchSamples.push({
          founderId: f.row.key,
          matchKind: exactContentTwins.length
            ? "exact_option_set"
            : exactStemTwins.length
              ? "exact_stem"
              : neutralTwins.length
                ? "value_tweaked_stem"
                : "near_duplicate",
          thirdPartyIds: [...new Set([...exactContentTwins, ...exactStemTwins, ...neutralTwins])].slice(0, 5),
          bestJaccard: nearTwins.length ? Math.max(...nearTwins.map((t) => t.jaccard)) : 1,
        });
      }
    } else if (f.rev.blockers.length === 1 && f.rev.blockers[0] === "text_placed_label_needs_corroboration") {
      cls = CLEARANCE_CLASSES.NEEDS_CORROBORATION;
      founderCounts.needsCorroboration += 1;
      corroborationCandidates.push({
        id: f.row.key,
        subject: f.row.subject,
        unitId: f.rev.unitId,
        sha: sha16(JSON.stringify([f.row.question_text, f.rev.options, f.rev.letter, f.row.source])),
      });
    } else if (!f.rev.structurallyEligible) {
      cls = CLEARANCE_CLASSES.BLOCKED;
      founderCounts.blocked += 1;
      for (const b of f.rev.blockers) inc(founderCounts.blockerCounts, b);
    } else {
      cls = CLEARANCE_CLASSES.ELIGIBLE;
      founderCounts.eligible += 1;
      eligibleCandidates.push({
        id: f.row.key,
        subject: f.row.subject,
        unitId: f.rev.unitId,
        sha: sha16(JSON.stringify([f.row.question_text, f.rev.options, f.rev.letter, f.row.source])),
      });
    }
    byOrigin.founder.clearanceClass ??= {};
    inc(byOrigin.founder.clearanceClass, cls);
  }

  for (const { rev } of reviewed) {
    if (rev.origin === "founder") continue;
    byOrigin[rev.origin].clearanceClass = CLEARANCE_CLASSES.TP_TAGGED;
  }

  // Conservation invariants.
  assert.equal(reviewed.length, rows.length);
  assert.equal(Object.values(byOrigin).reduce((n, o) => n + o.rows, 0), rows.length);
  assert.equal(
    founderCounts.eligible + founderCounts.needsCorroboration + founderCounts.matchesThirdParty + founderCounts.blocked,
    founderCounts.rows,
    "founder clearance classes must partition every founder-labelled row",
  );
  eligibleCandidates.sort((a, b) => a.id.localeCompare(b.id));
  corroborationCandidates.sort((a, b) => a.id.localeCompare(b.id));
  thirdPartyMatchSamples.sort((a, b) => a.founderId.localeCompare(b.founderId));

  const after = Object.fromEntries(WATCHED_INPUTS.map((f) => [f, sha256File(f)]));
  assert.deepEqual(after, before, "read-only clearance audit must not mutate watched inputs");

  const summary = {
    schemaVersion: 1,
    asOfDate: CONTENT_REVIEWED_ON,
    mode: write ? "write" : "check_no_writes",
    policy: {
      manifest: "data/question-bank/public-topicals-manifest.json",
      grantsVisibility: false,
      nearDuplicateThreshold: JACCARD_THRESHOLD,
      numericNeutralMinContentTokens: 6,
      rules: [
        "Eligible candidates are NOT auto-published: each source label still needs a signed founder authorship attestation (correcting any wrong source tag) plus human key & exact-unit sign-off before adding approvedIds/approvedSourceLabels to the manifest.",
        "Rows matching third-party-tagged text (exact stem/option-set, number-neutral stem equality, or Jaccard >= 0.80) stay held; editing values, numbers or wording is derivative copying and never clears them.",
        "Third-party-tagged buckets require a documented publisher licence or evidence-backed correction of a mis-applied source label; unkeyed/OCR/unmapped rows also require content repair.",
      ],
    },
    totals: {
      heldRowsReviewed: rows.length,
      founderRows: founderCounts.rows,
      founderEligibleCandidates: founderCounts.eligible,
      founderNeedsChapterLabelCorroboration: founderCounts.needsCorroboration,
      founderMatchesThirdPartyText: founderCounts.matchesThirdParty,
      founderBlockedQualityKeyOrMapping: founderCounts.blocked,
      founderExactUnitEligibleSum: Object.values(byOrigin).reduce((n, o) => n + o.structurallyEligible, 0),
    },
    byOrigin,
    founder: {
      blockerCounts: founderCounts.blockerCounts,
      eligibleCandidates,
      corroborationCandidates,
      thirdPartyMatchSampleCount: thirdPartyMatchSamples.length,
      thirdPartyMatchSamples,
    },
    inputsVerifiedUnchanged: WATCHED_INPUTS.length,
  };

  // Metadata-only guard: no stem/option payload keys anywhere in the report.
  const serialized = JSON.stringify(summary);
  for (const banned of ["question_text", "option_a", "option_b", "option_c", "option_d"]) {
    assert.ok(!serialized.includes(`"${banned}"`), `report leaked payload key ${banned}`);
  }

  const md = renderMarkdown(summary);
  if (write) {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(path.join(outDir, "held-rights-clearance.json"), JSON.stringify(summary, null, 2) + "\n");
    writeFileSync(path.join(outDir, "held-rights-clearance.md"), md);
  }
  return { summary, markdown: md };
}

function renderMarkdown(s) {
  const lines = [
    "# Held-bank rights & quality clearance audit (read-only)",
    "",
    `Reviewed: **${s.asOfDate}** · held imported rows: **${s.totals.heldRowsReviewed.toLocaleString("en-US")}** · near-duplicate threshold: **${s.policy.nearDuplicateThreshold}**`,
    "",
    "> This audit changes **no** visibility, rights or Supabase state. It identifies which held rows could",
    "> legitimately move through `public-topicals-manifest.json` once provenance is documented and keys/units",
    "> are signed off — and which rows can never be cleared by editing values or wording.",
    "",
    "## Rules",
    ...s.policy.rules.map((r) => `- ${r}`),
    "",
    "## Per-origin clearance position",
    "",
    "| Origin | Rows | Keyed | Structurally eligible (4 opts + key + clean + exact unit) | Clearance position |",
    "| --- | ---: | ---: | ---: | --- |",
  ];
  for (const [origin, o] of Object.entries(s.byOrigin).sort((a, b) => b[1].rows - a[1].rows)) {
    const cls = typeof o.clearanceClass === "string"
      ? `\`${o.clearanceClass}\``
      : `eligible **${o.clearanceClass?.eligible_founder_original_candidate ?? 0}** · needs label corroboration **${o.clearanceClass?.candidate_needs_chapter_label_corroboration ?? 0}** · third-party text match **${o.clearanceClass?.matches_third_party_text ?? 0}** · quality/key/mapping blocked **${o.clearanceClass?.blocked_quality_key_or_mapping ?? 0}**`;
    lines.push(`| \`${origin}\` | ${o.rows} | ${o.keyed} | ${o.structurallyEligible} | ${cls} |`);
  }
  lines.push("", "## Founder-labelled blockers (non-matching rows)", "");
  const blockers = Object.entries(s.founder.blockerCounts).sort((a, b) => b[1] - a[1]);
  if (!blockers.length) lines.push("- None.");
  for (const [b, n] of blockers) lines.push(`- \`${b}\`: **${n}**`);
  lines.push(
    "",
    "## Next actions to grow the public bank legitimately",
    "",
    `1. Review the **${s.totals.founderEligibleCandidates}** \`eligible_founder_original_candidate\` IDs and **${s.totals.founderNeedsChapterLabelCorroboration}** \`candidate_needs_chapter_label_corroboration\` IDs in \`held-rights-clearance.json\` (stems/options stay in the source bank, never in this report). Corroborate each text-placed chapter against its stem, then for each source label the founder actually wrote record an authorship attestation in \`public-topicals-manifest.json\`, verify keys + exact PMDC unit, add per-option autopsies, and clear via \`approvedIds\` / \`approvedSourceLabels\`.`,
    `2. **${s.totals.founderMatchesThirdPartyText}** founder-labelled rows textually match third-party-tagged buckets: correct the source label if it was mis-tagged with documentary evidence, otherwise leave them held. Do **not** edit values to disguise them.`,
    `3. Repair or exclude the **${s.totals.founderBlockedQualityKeyOrMapping}** founder-labelled rows blocked for missing keys, OCR damage, set/review labels or text-placed chapters.`,
    "4. Continue authoring new original MCQs (Batch 1 / Batch 2 pattern) — zero rights risk and the fastest clean supply growth.",
    "",
  );
  return lines.join("\n");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const check = process.argv.includes("--check");
  const outIdx = process.argv.indexOf("--out-dir");
  const outDir = outIdx > -1 ? process.argv[outIdx + 1] : DEFAULT_OUT_DIR;
  const { summary } = runClearanceAudit({ write: !check, outDir });
  if (check) {
    // Byte-compare against committed artifacts when present.
    const jsonPath = path.join(DEFAULT_OUT_DIR, "held-rights-clearance.json");
    const mdPath = path.join(DEFAULT_OUT_DIR, "held-rights-clearance.md");
    const { summary: fresh, markdown } = runClearanceAudit({ write: false });
    const expectedJson = JSON.stringify({ ...fresh, mode: "write" }, null, 2) + "\n";
    assert.equal(readFileSync(jsonPath, "utf8"), expectedJson, "held-rights-clearance.json is stale; re-run scripts/audit-held-rights-clearance.mjs");
    assert.equal(readFileSync(mdPath, "utf8"), markdown, "held-rights-clearance.md is stale");
    console.log(`CLEARANCE_CHECK_OK held=${summary.totals.heldRowsReviewed} founderEligible=${summary.totals.founderEligibleCandidates} founderMatchesTP=${summary.totals.founderMatchesThirdPartyText} founderBlocked=${summary.totals.founderBlockedQualityKeyOrMapping}`);
  } else {
    console.log(JSON.stringify({
      outDir,
      held: summary.totals.heldRowsReviewed,
      founderEligible: summary.totals.founderEligibleCandidates,
      founderMatchesTP: summary.totals.founderMatchesThirdPartyText,
      founderBlocked: summary.totals.founderBlockedQualityKeyOrMapping,
      inputsVerifiedUnchanged: summary.inputsVerifiedUnchanged,
    }, null, 2));
  }
}
