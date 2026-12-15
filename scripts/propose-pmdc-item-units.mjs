#!/usr/bin/env node
/**
 * Phase-2 READ-ONLY item-level PMDC-2025 sorter and 61-unit supply/gap report.
 *
 *   Write: node scripts/propose-pmdc-item-units.mjs [--out-dir <dir>]
 *   Check: node scripts/propose-pmdc-item-units.mjs --check
 *
 * Evidence ladder (QUESTION-BANK-REFINEMENT.md Phase 2):
 *   Tier 1  chapter_label / leaf_label       — explicit deterministic `map` heading or first-party leaf.
 *   Tier 2  cross_source_option_verified     — unanimous single-unit donors + conservative unordered option-set match.
 *         / cross_source_stem_unanimous      — unanimous single-unit donors, substantive stem (>=4 content unigrams),
 *                                             where one side has no complete four-option set to compare.
 *   Tier 3  text_tfidf_proposal              — class-balanced TF-IDF unit centroid, calibrated on a holdout grouped by
 *                                             same-stem UNION >=0.85 canonical near-dup UNION >=0.90 cross-bucket near-dup.
 *                                             Scoped to registry candidate units for review/hold/legacy headings when present.
 *   Abstain below threshold / donor conflict / legacy out-of-scope / Eng+LR scope-pending / promo boilerplate.
 *
 * Hard boundaries:
 *   - NEVER edits source files, runtime banks, content/, knowledge-base/, or Supabase.
 *   - NEVER emits question or option text into reports (IDs, hashes, scores and matched vocabulary terms only).
 *   - NEVER upgrades visibility/rights: every new or changed placement is `reviewOnly: true`, and readiness keeps
 *     key, structural, all-D scrape artefact, conflict and rights gates separate from syllabus placement.
 *   - Optionless short-answer stems are counted as optionless supply, never turned into four-option MCQs.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { TOPICALS_BANK } from "../lib/topicals-bank.ts";
import { FOUNDER_BANK } from "../lib/founder-bank.ts";
import { PIPELINE_BANK } from "../lib/pipeline-bank.ts";
import { MDCAT_QUESTIONS } from "../lib/mdcat.ts";
import {
  PMDC_CURRICULUM_VERSION,
  PMDC_UNITS,
  lookupPmdcLabel,
  notesHrefForUnit,
  pmdcUnit,
} from "../lib/pmdc-curriculum.ts";
import { singleLeafTopicForMapping } from "../lib/mdcat-topics.ts";
import {
  hasEncodingDamage,
  hasIncompleteOptions,
  isSetChapter,
  isTextPlaced,
  isUnclassifiedBucket,
  resolveChapter,
  topicalChapterForUnit,
  topicalOrigin,
  topicSlug,
} from "../lib/topicals.ts";
import { CONTENT_REVIEWED_ON } from "../lib/dated-claims.ts";
import {
  AUX_SUBJECT_WIDE_MIN_MARGIN,
  AUX_SUBJECT_WIDE_MIN_SCORE,
  DEFAULT_CALIBRATION_POLICY,
  UnionFind,
  calibrateThresholds,
  countContentUnigrams,
  isPromoOrNav,
  scoreStem,
  splitExamplesByCluster,
  trainSubjectCentroidModel,
} from "../lib/pmdc-item-sort.ts";
import {
  correctOptionOf,
  findNearDuplicatePairs,
  optionKey,
  parseStructuredMcqUniverse,
  sha16,
  stemKey,
} from "./reconcile-tracked-questions.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const DEFAULT_OUT_DIR = path.join(ROOT, "data/question-bank/audits");
const AUDIT_DIR = path.join(ROOT, "data/question-bank/audits");
const KB_DIR = path.join(ROOT, "knowledge-base/questions");
const SCIENCE_SUBJECTS = ["Biology", "Chemistry", "Physics"];

const STRUCTURED_SOURCES = [
  ["Biology/biology_mcquniverse.md", "Biology"],
  ["Biology/biology_mcquniverse_acellular_life_58.md", "Biology"],
  ["Chemistry/chemistry_mcquniverse.md", "Chemistry"],
  ["Physics/physics_mcquniverse.md", "Physics"],
];

const TRACKED_INPUT_FILES = [
  "data/question-bank/pmdc-2025-units.json",
  "data/question-bank/mdcat-chapter-crosswalk.json",
  "data/question-bank/public-topicals-manifest.json",
  "data/question-bank/audits/tracked-placement-proposals.jsonl",
  "data/question-bank/audits/tracked-corpus-reconciliation.json",
  "lib/topicals-bank.ts",
  "lib/founder-bank.ts",
  "lib/pipeline-bank.ts",
  "lib/mdcat.ts",
  "lib/past-paper-bank.ts",
  "lib/chemistry-questions.ts",
  "lib/chemistry-gap-questions.ts",
  "lib/physics-questions.ts",
  "lib/physics-gap-questions.ts",
  "lib/lr-gap-questions.ts",
  "lib/mdcat-own-depth-questions.ts",
  "lib/mdcat-own-depth-b3-questions.ts",
  "lib/mdcat-own-depth-b4-questions.ts",
  "lib/mdcat-own-depth-b5-questions.ts",
  "lib/mdcat-own-depth-b6-questions.ts",
  "lib/pmdc-curriculum.ts",
  "lib/public-topicals-core.ts",
  "lib/mdcat-topics.ts",
  "lib/topicals.ts",
  "lib/pmdc-item-sort.ts",
  "knowledge-base/questions/mdcat_question_bank.json",
  ...STRUCTURED_SOURCES.map(([f]) => `knowledge-base/questions/${f}`),
];

const round4 = (n) => Math.round(n * 1e4) / 1e4;
const round6 = (n) => Math.round(n * 1e6) / 1e6;
const inc = (obj, key, by = 1) => { obj[key] = (obj[key] ?? 0) + by; };

function snapshotInputHashes() {
  return Object.fromEntries(
    TRACKED_INPUT_FILES.map((rel) => {
      const buf = readFileSync(path.join(ROOT, rel));
      return [rel, { bytes: buf.byteLength, sha256: createHash("sha256").update(buf).digest("hex") }];
    })
  );
}

function conservativeOptionSet(options) {
  const opts = (options ?? []).map(optionKey);
  return opts.length === 4 && opts.every(Boolean) ? JSON.stringify(opts.slice().sort()) : null;
}

function answerTextOf(options, answer) {
  if (!answer) return null;
  if (/^[A-D]$/i.test(String(answer).trim()) && options?.length === 4) {
    return correctOptionOf(options, answer) || null;
  }
  return String(answer);
}

function isScopeOnlyUnit(unitId) {
  return pmdcUnit(unitId)?.title_status === "scope_only_pending_pdf_transcription";
}

/**
 * Load the 23,828 structured/stem-bearing items and join each to its canonical reconciler row
 * (visibility, rights, conflict/completion relation, flags) without re-interpreting either source.
 */
export function loadSortableCorpus() {
  const proposalsRaw = readFileSync(path.join(AUDIT_DIR, "tracked-placement-proposals.jsonl"), "utf8").trim().split("\n");
  const reconcilerById = new Map();
  for (const line of proposalsRaw) {
    const p = JSON.parse(line);
    assert.ok(!reconcilerById.has(p.id), `Duplicate reconciler proposal id ${p.id}`);
    reconcilerById.set(p.id, p);
  }
  const trackedSummary = JSON.parse(readFileSync(path.join(AUDIT_DIR, "tracked-corpus-reconciliation.json"), "utf8"));

  const items = [];
  const pushItem = (item) => {
    const rec = reconcilerById.get(item.id);
    assert.ok(rec, `Item ${item.id} missing from canonical tracked-placement-proposals.jsonl`);
    items.push({ ...item, rec });
  };

  // 1. Runtime topicals / founder / pipeline banks (16,647: public chapters + sets + withheld buckets).
  for (const [bank, rows] of [["TOPICALS_BANK", TOPICALS_BANK], ["FOUNDER_BANK", FOUNDER_BANK], ["PIPELINE_BANK", PIPELINE_BANK]]) {
    for (const q of rows) {
      const excluded = isUnclassifiedBucket(q.chapter);
      const resolved = excluded ? null : resolveChapter(q.subject, q.chapter);
      const isSet = !excluded && isSetChapter(resolved);
      const mapping = !excluded && !isSet
        ? (lookupPmdcLabel(q.subject, resolved) ?? lookupPmdcLabel(q.subject, q.chapter))
        : null;
      const disp = excluded
        ? (/final\s*jets|most\s+powerful/i.test(q.chapter) ? "withheld_file" : "unplaced_bucket")
        : isSet ? "set" : (mapping?.disposition ?? "unmapped");
      const bucket = excluded
        ? "withheld"
        : isSet
          ? "public_set"
          : disp === "map"
            ? "public_exact_chapter"
            : disp === "review"
              ? "public_review"
              : "public_legacy";
      const options = [q.option_a, q.option_b, q.option_c, q.option_d];
      const incomplete = hasIncompleteOptions(q);
      const encoding = hasEncodingDamage(q);
      const placed = isTextPlaced(q);
      const origin = topicalOrigin(q.source);
      pushItem({
        id: q.key,
        src: `lib/${bank === "TOPICALS_BANK" ? "topicals-bank" : bank === "FOUNDER_BANK" ? "founder-bank" : "pipeline-bank"}.ts`,
        grp: "runtime",
        bank,
        subject: q.subject,
        label: q.chapter,
        resolved,
        bucket,
        disp,
        mapping,
        placed,
        origin,
        stem: q.question_text,
        options,
        keyLetter: q.correct_answer ?? null,
        correctText: q.correct_answer ? correctOptionOf(options, q.correct_answer) || null : null,
        hasExplanation: Boolean(q.explanation?.trim()),
        incomplete,
        encoding,
        optionSet: incomplete ? null : conservativeOptionSet(options),
        rights: origin === "founder" ? "OWNER_COMPILATION_VERIFY_ITEMS" : origin === "hec-usat" ? "OFFICIAL_SAMPLE_HEC" : "HOLD_FOR_RIGHTS",
      });
    }
  }

  // 2. Knowledge-base JSON (3,594; many optionless short-answer rows).
  const kbJson = JSON.parse(readFileSync(path.join(KB_DIR, "mdcat_question_bank.json"), "utf8"));
  kbJson.forEach((r, idx) => {
    const mapping = lookupPmdcLabel(r.subject, r.chapter);
    const options = Array.isArray(r.options) ? r.options : [];
    const fmt = r.format === "mcq" ? "mcq" : r.format === "short_answer" ? "short_answer" : "other";
    const complete = fmt === "mcq" && conservativeOptionSet(options) !== null;
    const correctText = answerTextOf(options, r.answer);
    pushItem({
      id: `kb:${idx}`,
      src: "knowledge-base/questions/mdcat_question_bank.json",
      grp: "kb",
      bank: "KB_JSON",
      subject: r.subject,
      label: r.chapter,
      resolved: mapping?.runtime_title ?? null,
      bucket: "non_runtime",
      disp: mapping?.disposition ?? "unmapped",
      mapping,
      placed: false,
      origin: "kb_collection",
      stem: r.q,
      options,
      keyLetter: complete && /^[A-D]$/i.test(String(r.answer ?? "").trim()) ? String(r.answer).trim().toUpperCase() : null,
      correctText,
      hasExplanation: false,
      incomplete: !complete,
      encoding: [r.q, ...options].join("\n").includes("\uFFFD"),
      optionSet: complete ? conservativeOptionSet(options) : null,
      kbFormat: fmt,
      rights: "HOLD_FOR_RIGHTS",
    });
  });

  // 3. Structured MCQUniverse Markdown (2,698 across 4 files).
  for (const [relFile, subject] of STRUCTURED_SOURCES) {
    const full = `knowledge-base/questions/${relFile}`;
    const rows = parseStructuredMcqUniverse(readFileSync(path.join(KB_DIR, relFile), "utf8"), subject, full);
    for (const r of rows) {
      const mapping = lookupPmdcLabel(subject, r.chapter);
      const optionSet = r.complete ? conservativeOptionSet(r.options) : null;
      pushItem({
        id: r.id,
        src: r.file,
        grp: "structured",
        bank: "STRUCTURED_MD",
        subject,
        label: r.chapter,
        resolved: mapping?.runtime_title ?? null,
        bucket: "non_runtime",
        disp: mapping?.disposition ?? "unmapped",
        mapping,
        placed: false,
        origin: "mcq_universe_structured",
        stem: r.stem,
        options: r.options,
        keyLetter: r.answer || null,
        correctText: r.answer ? correctOptionOf(r.options, r.answer) || null : null,
        hasExplanation: Boolean(r.explanation?.trim()),
        incomplete: !r.complete,
        encoding: [r.stem, ...r.options].join("\n").includes("\uFFFD"),
        optionSet,
        rights: "HOLD_FOR_RIGHTS",
      });
    }
  }

  // 4. First-party hand-written bank (leaf labels live in `topic`).
  for (const q of MDCAT_QUESTIONS) {
    const mapping = lookupPmdcLabel(q.subject, q.topic);
    const options = [q.option_a, q.option_b, q.option_c, q.option_d];
    const optionSet = conservativeOptionSet(options);
    pushItem({
      id: q.key,
      src: "lib/mdcat.ts (hand-written banks)",
      grp: "first_party",
      bank: "MDCAT_QUESTIONS",
      subject: q.subject,
      label: q.topic,
      resolved: q.topic,
      bucket: "first_party",
      disp: mapping?.disposition ?? "unmapped",
      mapping,
      placed: false,
      origin: "first_party_original",
      stem: q.question_text,
      options,
      keyLetter: q.correct_answer ?? null,
      correctText: q.correct_answer ? correctOptionOf(options, q.correct_answer) || null : null,
      hasExplanation: Boolean(q.explanation?.trim()),
      incomplete: hasIncompleteOptions(q),
      encoding: hasEncodingDamage(q),
      optionSet,
      rights: "FIRST_PARTY_ORIGINAL",
    });
  }

  return { items, reconcilerById, trackedSummary, totalTrackedProposals: proposalsRaw.length };
}

function readinessFor(item, extraFlags) {
  const recFlags = item.rec.flags ?? [];
  const promo = extraFlags.includes("navigation_or_promotion_text");
  let structural = "complete_4_options";
  if (promo) structural = "non_question_boilerplate";
  else if (item.grp === "kb" && item.kbFormat === "short_answer") structural = "optionless_short_answer";
  else if (item.incomplete) structural = item.options.length === 0 ? "optionless_or_unparsed" : "incomplete_options";
  const encoding = item.encoding || recFlags.includes("encoding_damage");

  const keyConflict =
    item.rec.runtime === "key_conflict_with_runtime" ||
    recFlags.includes("runtime_key_conflict_review") ||
    recFlags.includes("kb_structured_conflict_review");
  const allDSuspect = item.grp === "structured" && item.keyLetter === "D";
  let key = item.keyLetter || item.correctText ? "keyed" : "unkeyed";
  if (keyConflict) key = "key_conflict_review";
  else if (allDSuspect) key = "keyed_scrape_d_artefact_suspect";

  let gate = "hold_for_review";
  if (item.grp === "first_party") gate = "signed_in_first_party";
  else if (promo) gate = "exclude_non_question";
  else if (keyConflict) gate = "hold_key_conflict";
  else if (item.bucket === "withheld") gate = "hold_unplaced_bucket_review";
  else if (item.bucket === "public_exact_chapter") gate = "already_public_exact_chapter";
  else if (item.bucket === "public_review") gate = "already_public_broad_grouping";
  else if (item.bucket === "public_legacy") gate = "already_public_legacy_grouping";
  else if (item.bucket === "public_set") gate = "already_public_set";
  else if (structural !== "complete_4_options") gate = "hold_for_quality_incomplete";
  else if (item.rights === "HOLD_FOR_RIGHTS") gate = "hold_for_rights";

  return { structural, encoding, key, rights: item.rec.rights ?? item.rights, gate, existingVisibility: item.rec.vis ?? null };
}

/**
 * Build donor labels from explicit `map` headings / first-party `map` leaves, keeping EXTERNAL
 * donors (KB JSON + structured MD + first-party) separate from runtime chapter rows so a runtime
 * row never "corroborates" itself. `trainingUnanimous` additionally requires that external donors
 * do not conflict and that non-text-placed runtime labels agree with external labels when both exist.
 */
function buildDonorIndex(items) {
  const byStem = new Map();
  const externalConflicts = [];
  const trainingConflicts = [];
  const externalConflictByKey = new Map();
  let promoStemsSkipped = 0;

  for (const item of items) {
    if (!SCIENCE_SUBJECTS.includes(item.subject)) continue;
    const sk = stemKey(item.stem);
    if (!sk) continue;
    const stemId = `${item.subject}|${sk}`;
    if (!byStem.has(stemId)) byStem.set(stemId, { subject: item.subject, sk, rows: [], external: [], runtimeMap: [], all: [] });
    const entry = byStem.get(stemId);
    entry.rows.push(item);

    const m = item.mapping;
    if (item.disp !== "map" || m?.disposition !== "map" || !m.unit_id || isScopeOnlyUnit(m.unit_id)) continue;
    if (isPromoOrNav(item.stem)) { promoStemsSkipped++; continue; }
    const donor = {
      id: item.id,
      grp: item.grp,
      src: item.src,
      unitId: m.unit_id,
      optionSet: item.optionSet,
      correctText: item.correctText ? optionKey(item.correctText) : null,
      clean: !item.incomplete && !item.encoding,
      keyed: Boolean(item.keyLetter || item.correctText),
      stem: item.stem,
    };
    if (item.grp === "runtime") {
      entry.runtimeMap.push(donor);
      // Ingest text-placed rows are never independent ground truth.
      if (!item.placed) entry.all.push(donor);
    } else {
      entry.external.push(donor);
      entry.all.push(donor);
    }
  }

  const externalUnanimous = new Map();
  const trainingUnanimous = new Map();
  for (const [stemId, entry] of byStem) {
    const extUnits = [...new Set(entry.external.map((d) => d.unitId))].sort();
    if (extUnits.length > 1) {
      const conflict = {
        subject: entry.subject,
        stemSha: sha16(entry.sk),
        units: extUnits,
        donorCount: entry.external.length,
        sampleDonors: entry.external.slice(0, 6).map((d) => ({ id: d.id, unitId: d.unitId })),
      };
      externalConflicts.push(conflict);
      externalConflictByKey.set(`${entry.subject}|${conflict.stemSha}`, conflict);
    } else if (extUnits.length === 1) {
      externalUnanimous.set(stemId, { unitId: extUnits[0], donors: entry.external });
    }

    const allUnits = [...new Set(entry.all.map((d) => d.unitId))].sort();
    if (allUnits.length > 1) {
      if (extUnits.length <= 1) {
        trainingConflicts.push({
          subject: entry.subject,
          stemSha: sha16(entry.sk),
          externalUnits: extUnits,
          runtimeUnits: [...new Set(entry.runtimeMap.filter((d) => !d.placed).map((d) => d.unitId))].sort(),
        });
      }
      continue;
    }
    if (allUnits.length === 1 && extUnits.length <= 1) {
      trainingUnanimous.set(stemId, { unitId: allUnits[0], donors: entry.all });
    }
  }

  return {
    byStem,
    externalUnanimous,
    trainingUnanimous,
    externalConflicts,
    trainingConflicts,
    promoStemsSkipped,
    conflictFor: (subject, sk) => (sk ? externalConflictByKey.get(`${subject}|${sha16(sk)}`) ?? null : null),
  };
}

/**
 * Connected components over same normalized stem + canonical >=0.85 near-dup pairs +
 * a cross-bucket >=0.90 pass so the same item filed under two headings cannot split train/holdout.
 */
function buildStemComponents(byStem, trackedSummary) {
  const uf = new UnionFind();
  const idToStemId = new Map();
  const uniqueForNear = [];
  for (const [stemId, entry] of byStem) {
    uf.find(stemId);
    let best = null;
    const rank = (row) => Number(!row.incomplete && !row.encoding) * 2 + Number(!row.placed);
    for (const row of entry.rows.slice().sort((a, b) => a.id.localeCompare(b.id))) {
      idToStemId.set(row.id, stemId);
      if (row.incomplete || isPromoOrNav(row.stem)) continue;
      if (!best || rank(row) > rank(best) || (rank(row) === rank(best) && row.stem.length > best.stem.length)) best = row;
    }
    const rep = best ?? entry.rows[0];
    if (rep) uniqueForNear.push({ id: stemId, subject: entry.subject, bucket: entry.subject, stem: rep.stem, exactId: stemId });
  }

  let canonicalEdges = 0;
  for (const pair of trackedSummary.duplicates?.nearDuplicatePairs ?? []) {
    const sa = idToStemId.get(pair.a);
    const sb = idToStemId.get(pair.b);
    if (sa && sb && sa !== sb) { uf.union(sa, sb); canonicalEdges++; }
  }
  const cross = findNearDuplicatePairs(uniqueForNear, { threshold: 0.9, maxPairs: 5000 });
  let crossBucketEdges = 0;
  for (const pair of cross.pairs) {
    if (pair.a !== pair.b) { uf.union(pair.a, pair.b); crossBucketEdges++; }
  }
  return {
    componentFor: (stemId) => uf.find(stemId),
    canonicalEdges,
    crossBucketEdges,
    crossBucketTruncated: cross.truncated,
  };
}

function pickTrainingStem(stemId, entry, donorInfo) {
  // Prefer clean complete donors, then clean incomplete/short-answer donors, longest stem, then id.
  const ranked = donorInfo.donors.slice().sort((a, b) =>
    Number(b.clean) - Number(a.clean) ||
    Number(Boolean(b.optionSet)) - Number(Boolean(a.optionSet)) ||
    b.stem.length - a.stem.length ||
    a.id.localeCompare(b.id)
  );
  const chosen = ranked[0];
  return { id: `donor:${sha16(stemId)}`, stemId, subject: entry.subject, unitId: donorInfo.unitId, stem: chosen.stem };
}

function matchDonorFor(item, stemId, donorInfo, donorsOverride = null) {
  if (!donorInfo) return null;
  const donors = donorsOverride ?? donorInfo.donors;
  if (!donors.length) return null;
  const srcs = [...new Set(donors.map((d) => d.grp))].sort();
  const donorIds = donors.slice(0, 4).map((d) => d.id);
  const sameOptionSet = item.optionSet
    ? donors.some((d) => d.optionSet && d.optionSet === item.optionSet)
    : false;
  const donorHasComplete = donors.some((d) => d.optionSet !== null);
  const keyAgrees =
    sameOptionSet && item.correctText
      ? donors.some((d) => d.optionSet === item.optionSet && (!d.correctText || d.correctText === optionKey(item.correctText)))
      : null;
  return {
    donorUnit: donorInfo.unitId,
    donorSrcs: srcs,
    donorIds,
    optionSetMatch: sameOptionSet,
    donorHasComplete,
    keyAgrees,
    unigrams: countContentUnigrams(item.stem),
    stemId,
  };
}

function scienceUnitIdsForSubject(subject) {
  return PMDC_UNITS.filter((u) => u.subject === subject && u.title_status !== "scope_only_pending_pdf_transcription").map((u) => u.id);
}

function classifyAll(items, donorIndex, models, calibrations, auxiliaryOnlyUnits) {
  const rows = [];
  const disagreements = [];
  const tierCounts = {};
  const bucketByTier = {};
  const reviewCounts = {};
  const labelCorroboration = { tier1Rows: 0, withExternalDonor: 0, withCrossGroupDonor: 0, optionVerifiedAgree: 0, stemAgree: 0, keyMismatchOnSameSet: 0, unitDisagreement: 0, donorUnitConflict: 0, textProfileAnomaly: 0 };

  for (const item of items) {
    const flags = [...(item.rec.flags ?? [])];
    const promo = isPromoOrNav(item.stem);
    if (promo && !flags.includes("navigation_or_promotion_text")) flags.push("navigation_or_promotion_text");
    if (item.encoding && !flags.includes("encoding_damage")) flags.push("encoding_damage");
    if (item.incomplete && item.grp === "runtime" && !flags.includes("incomplete_options")) flags.push("incomplete_options");
    const readiness = readinessFor(item, flags);

    const m = item.mapping;
    const currentUnit = item.disp === "map" || item.disp === "review" ? (m?.unit_id ?? null) : null;
    const cands = (m?.candidate_unit_ids ?? []).filter((id) => pmdcUnit(id)?.subject === item.subject);
    const sk = stemKey(item.stem);
    const stemId = `${item.subject}|${sk}`;
    const stemEntry = sk ? donorIndex.byStem.get(stemId) ?? null : null;
    const extInfo = sk ? donorIndex.externalUnanimous.get(stemId) ?? null : null;
    const trainInfo = sk ? donorIndex.trainingUnanimous.get(stemId) ?? null : null;
    const donorConflict = donorIndex.conflictFor(item.subject, sk);
    const hasDonorConflict = donorConflict !== null;
    const otherGroupExternal = extInfo
      ? extInfo.donors.filter((d) => d.id !== item.id && d.grp !== item.grp)
      : [];

    let tier = null;
    let proposedUnit = null;
    let topic = null;
    let confidence = null;
    let reviewOnly = true;
    let needsReview = false;
    let ev = null;
    let review = null;

    if (promo) {
      tier = "excluded_non_question";
      ev = { kind: "boilerplate_guard" };
      needsReview = false;
    } else if (!SCIENCE_SUBJECTS.includes(item.subject)) {
      tier = "scope_pending_pdf";
      proposedUnit = currentUnit;
      confidence = m?.confidence ?? "low";
      needsReview = true;
      ev = { kind: "verbatim_unit_heading_pending_pdf_transcription", cands };
    } else if (item.disp === "map" && m?.disposition === "map" && m.unit_id) {
      // ── Tier 1: explicit source chapter / first-party leaf label ────────────
      tier = item.grp === "first_party" ? "leaf_label" : "chapter_label";
      proposedUnit = m.unit_id;
      topic = singleLeafTopicForMapping(item.subject, m);
      confidence = item.placed ? "medium" : (m.confidence ?? "high");
      reviewOnly = false; // label already comes from source chapter; runtime routing itself is unchanged
      ev = { kind: tier, singleLeafVerified: Boolean(topic), ingestTextPlaced: item.placed };
      labelCorroboration.tier1Rows += 1;

      if (hasDonorConflict) {
        labelCorroboration.donorUnitConflict += 1;
        flags.push("donor_unit_conflict");
        needsReview = true;
        confidence = "low";
        inc(reviewCounts, "donor_unit_conflict");
        review = { kind: "donor_conflict", units: donorConflict.units, sampleDonors: donorConflict.sampleDonors };
      } else if (extInfo) {
        labelCorroboration.withExternalDonor += 1;
        const comparableExternal = item.grp === "runtime" ? extInfo.donors : extInfo.donors.filter((d) => d.id !== item.id);
        const match = matchDonorFor(item, stemId, extInfo, comparableExternal) ??
          matchDonorFor(item, stemId, extInfo);
        if (otherGroupExternal.length) labelCorroboration.withCrossGroupDonor += 1;
        if (match.donorUnit === proposedUnit) {
          const independentMatch = otherGroupExternal.length
            ? matchDonorFor(item, stemId, extInfo, otherGroupExternal)
            : null;
          if (independentMatch?.optionSetMatch) {
            labelCorroboration.optionVerifiedAgree += 1;
            if (independentMatch.keyAgrees === false) {
              labelCorroboration.keyMismatchOnSameSet += 1;
              flags.push("cross_source_same_set_key_mismatch");
              needsReview = true;
              inc(reviewCounts, "cross_source_same_set_key_mismatch");
            } else if (item.placed) {
              confidence = "high";
            }
            ev.corroboration = { kind: independentMatch.keyAgrees === false ? "same_options_key_mismatch" : "cross_source_option_verified", donorSrcs: independentMatch.donorSrcs };
          } else if (independentMatch) {
            labelCorroboration.stemAgree += 1;
            ev.corroboration = { kind: "cross_source_stem_agrees", donorSrcs: independentMatch.donorSrcs, donorHasComplete: independentMatch.donorHasComplete };
          }
          // For KB / structured rows, surface a disagreeing non-text-placed runtime chapter as review context.
          const runtimeUnits = [...new Set((stemEntry?.runtimeMap ?? []).filter((d) => d.id !== item.id).map((d) => d.unitId))];
          if (item.grp !== "runtime" && runtimeUnits.length === 1 && runtimeUnits[0] !== proposedUnit) {
            flags.push("runtime_chapter_disagrees_with_external_label");
            needsReview = true;
            inc(reviewCounts, "runtime_chapter_disagrees_with_external_label");
            ev.runtimeDisagreement = { runtimeUnit: runtimeUnits[0], runtimeIds: (stemEntry?.runtimeMap ?? []).slice(0, 3).map((d) => d.id) };
          }
        } else {
          labelCorroboration.unitDisagreement += 1;
          flags.push("cross_source_unit_disagreement");
          needsReview = true;
          confidence = "low";
          inc(reviewCounts, "cross_source_unit_disagreement");
          review = {
            kind: "label_disagreement",
            currentUnit: proposedUnit,
            suggestedUnit: match.donorUnit,
            optionSetMatch: match.optionSetMatch,
            donorSrcs: match.donorSrcs,
            donorIds: match.donorIds,
          };
          disagreements.push({
            id: item.id, src: item.src, subject: item.subject, bucket: item.bucket,
            label: item.resolved ?? item.label, placed: item.placed,
            currentUnit: proposedUnit, suggestedUnit: match.donorUnit,
            optionSetMatch: match.optionSetMatch, donorSrcs: match.donorSrcs, donorIds: match.donorIds,
            key: readiness.key, gate: readiness.gate, sha: item.rec.sha ?? null,
          });
        }
      } else if (item.placed) {
        needsReview = true; // ingest text-placement without independent chapter-labelled twin
      }

      // Diagnostic-only check on uncorroborated Tier-1 rows: a strong calibrated text profile pointing
      // elsewhere adds a review hint (e.g. misplaced short stems) without changing chapter or unit.
      if (!ev.corroboration && !review && SCIENCE_SUBJECTS.includes(item.subject)) {
        const model = models.get(item.subject);
        const th = calibrations.get(item.subject)?.chosen ?? null;
        const wide = model ? scoreStem(model, item.stem) : [];
        const top = wide[0];
        const margin = top ? (wide[1] ? round6(top.score - wide[1].score) : top.score) : 0;
        const curScore = wide.find((x) => x.unitId === proposedUnit)?.score ?? 0;
        if (
          top && th && top.unitId !== proposedUnit && !th.unreliableUnits[top.unitId] &&
          top.score >= Math.max(th.minScore, 0.15) &&
          margin >= Math.max(th.minMargin, 0.12) &&
          round6(top.score - curScore) >= 0.12
        ) {
          flags.push("text_profile_disagrees_with_chapter");
          needsReview = true;
          labelCorroboration.textProfileAnomaly += 1;
          inc(reviewCounts, "text_profile_disagrees_with_chapter");
          ev.textCheck = {
            best: top.unitId, s1: top.score, currentScore: curScore, margin,
            terms: top.supportingTerms.slice(0, 3).map((t) => t.term),
          };
        }
      }
    } else if (hasDonorConflict) {
      // Donors themselves disagree on unit: abstain rather than pick a convenient chapter.
      tier = "abstain_donor_conflict";
      needsReview = true;
      confidence = "low";
      flags.push("donor_unit_conflict");
      inc(reviewCounts, "donor_unit_conflict");
      review = { kind: "donor_conflict", units: donorConflict.units, sampleDonors: donorConflict.sampleDonors };
      ev = { kind: "donor_conflict_abstain" };
    } else if (extInfo || trainInfo) {
      // ── Tier 2: guarded cross-source transfer (external donors preferred) ──
      const usingExternal = Boolean(extInfo);
      const donorInfo = extInfo ?? trainInfo;
      const match = matchDonorFor(item, stemId, donorInfo);
      if (!match) throw new Error(`Empty donor match for ${item.id}`);
      const targetHasUnmatchedCompleteSet = Boolean(item.optionSet && match.donorHasComplete && !match.optionSetMatch);
      if (match.optionSetMatch) {
        tier = "cross_source_option_verified";
        proposedUnit = match.donorUnit;
        confidence = match.keyAgrees === false ? "low" : usingExternal ? "high" : "medium";
        needsReview = true;
        ev = { kind: tier, donorSrcs: match.donorSrcs, donorIds: match.donorIds, keyAgrees: match.keyAgrees, externalDonor: usingExternal };
        if (match.keyAgrees === false) {
          flags.push("cross_source_same_set_key_mismatch");
          inc(reviewCounts, "cross_source_same_set_key_mismatch");
          review = { kind: "same_options_key_mismatch", suggestedUnit: match.donorUnit, donorIds: match.donorIds };
        }
      } else if (!targetHasUnmatchedCompleteSet && match.unigrams >= 4) {
        tier = "cross_source_stem_unanimous";
        proposedUnit = match.donorUnit;
        confidence = usingExternal ? "medium" : "low";
        needsReview = true;
        ev = { kind: tier, donorSrcs: match.donorSrcs, donorIds: match.donorIds, unigrams: match.unigrams, donorHasComplete: match.donorHasComplete, externalDonor: usingExternal };
      }
      if (targetHasUnmatchedCompleteSet) {
        flags.push("same_stem_different_option_set");
        inc(reviewCounts, "same_stem_different_option_set");
      }
      // Falls through to Tier 3 only when Tier 2 could not verify (short generic stem or changed options).
    }

    if (!tier) {
      // ── Out-of-syllabus legacy with no PMDC candidate units (e.g. Ecology, Solid State elasticity) ──
      if ((item.disp === "legacy" || item.disp === "hold") && cands.length === 0 && item.bucket !== "withheld" && item.bucket !== "public_set") {
        tier = "legacy_out_of_scope";
        confidence = "low";
        needsReview = item.grp !== "runtime";
        reviewOnly = true;
        ev = { kind: "no_pmdc_2025_unit_or_candidates_for_heading" };
      } else {
        // ── Tier 3: calibrated TF-IDF unit proposal (always review-only) ──────
        const model = models.get(item.subject);
        const cal = calibrations.get(item.subject);
        const th = cal?.chosen ?? null;
        const scoped = cands.length > 0 && (item.disp === "review" || item.disp === "legacy" || item.disp === "hold");
        const allUnits = scienceUnitIdsForSubject(item.subject);
        const allowed = scoped ? cands : allUnits;
        const rankedAll = model ? scoreStem(model, item.stem) : [];
        const ranked = model ? scoreStem(model, item.stem, allowed) : [];
        const top = ranked[0] ?? null;
        const second = ranked[1] ?? null;
        const margin = top ? (second ? round6(top.score - second.score) : top.score) : 0;
        const topAll = rankedAll[0] ?? null;
        const marginAll = topAll ? (rankedAll[1] ? round6(topAll.score - rankedAll[1].score) : topAll.score) : 0;
        if (top && !model?.centroids.has(top.unitId)) {
          tier = "abstain_low_signal";
          ev = { kind: "no_unit_training_profile", scope: scoped ? "candidate_units" : "subject_wide" };
        }

        const singleCandidate = scoped && allowed.length === 1;
        const topIsAux = Boolean(top && auxiliaryOnlyUnits.get(item.subject)?.has(top.unitId));
        const needScore = th
          ? topIsAux && !scoped
            ? Math.max(th.minScore, AUX_SUBJECT_WIDE_MIN_SCORE)
            : th.minScore
          : Number.POSITIVE_INFINITY;
        const needMargin = th
          ? singleCandidate
            ? th.minMargin
            : topIsAux && !scoped
              ? Math.max(th.minMargin, AUX_SUBJECT_WIDE_MIN_MARGIN)
              : th.minMargin
          : Number.POSITIVE_INFINITY;
        const passes = Boolean(
          !tier &&
          top &&
          th &&
          model?.centroids.has(top.unitId) &&
          top.score >= needScore &&
          (singleCandidate
            ? top.score >= Math.max(th.minScore, 0.15) && (topAll?.unitId === top.unitId ? marginAll >= th.minMargin : top.score >= 0.22)
            : margin >= needMargin)
        );

        const unreliable = th && !topIsAux ? th.unreliableUnits?.[top?.unitId] ?? null : null;
        if (top && unreliable && top.score >= needScore && (singleCandidate || margin >= needMargin)) {
          tier = "abstain_unreliable_unit";
          confidence = "low";
          needsReview = true;
          reviewOnly = true;
          ev = {
            kind: "holdout_unit_precision_below_floor",
            best: top.unitId, s1: top.score, u2: second?.unitId ?? null, s2: second?.score ?? null, margin,
            unitHoldout: unreliable, th: { s: th.minScore, m: th.minMargin },
          };
          inc(reviewCounts, "abstain_unreliable_unit");
        } else if (passes) {
          const qualityDegraded = item.incomplete || item.encoding || readiness.key === "key_conflict_review";
          const provisional = th.provisionalUnits.includes(top.unitId);
          const auxOnly = auxiliaryOnlyUnits.get(item.subject)?.has(top.unitId) ?? false;
          tier = "text_tfidf_proposal";
          proposedUnit = top.unitId;
          confidence = cal.targetMet && !qualityDegraded && !singleCandidate && !provisional && !auxOnly ? "medium" : "low";
          needsReview = true;
          reviewOnly = true;
          ev = {
            kind: tier,
            scope: singleCandidate ? "single_candidate_text_checked" : scoped ? "candidate_units" : "subject_wide",
            s1: top.score,
            u2: second?.unitId ?? null,
            s2: second?.score ?? null,
            margin,
            wideBest: topAll?.unitId ?? null,
            wideS1: topAll?.score ?? null,
            terms: top.supportingTerms.slice(0, 4).map((t) => t.term),
            th: { s: th.minScore, m: th.minMargin },
            targetMet: cal.targetMet,
            unitGate: auxOnly ? "auxiliary_review_primary_profile" : provisional ? "provisional_holdout_sample" : "verified_holdout_unit",
          };
          if (topAll && topAll.unitId !== top.unitId && round6(topAll.score - top.score) > 0.08) {
            flags.push("candidate_scope_differs_from_subject_wide_best");
            confidence = "low";
            inc(reviewCounts, "candidate_scope_differs_from_subject_wide_best");
          }
          if (qualityDegraded) flags.push("proposal_quality_degraded");
        } else if (!tier) {
          tier = "abstain_low_signal";
          confidence = "low";
          needsReview = item.bucket === "withheld" || item.bucket === "public_review";
          ev = {
            kind: top ? "below_calibrated_threshold" : "no_known_vocabulary",
            scope: singleCandidate ? "single_candidate_text_checked" : scoped ? "candidate_units" : "subject_wide",
            best: top?.unitId ?? null,
            s1: top?.score ?? 0,
            u2: second?.unitId ?? null,
            s2: second?.score ?? null,
            margin,
            th: th ? { s: th.minScore, m: th.minMargin } : null,
          };
          if (scoped && allowed.some((u) => model && !model.centroids.has(u))) {
            flags.push("candidate_unit_lacks_training_profile");
            inc(reviewCounts, "candidate_unit_lacks_training_profile");
          }
        }
      }
    }

    if (readiness.key === "key_conflict_review") inc(reviewCounts, "key_conflict_review");
    if (readiness.key === "keyed_scrape_d_artefact_suspect") inc(reviewCounts, "keyed_scrape_d_artefact_suspect");
    if (readiness.rights === "HOLD_FOR_RIGHTS") inc(reviewCounts, "rights_hold");

    // Non-public candidates never receive a PUBLIC_* visibility; public runtime rows keep existing routing untouched.
    if (item.grp !== "runtime" && item.grp !== "first_party") reviewOnly = true;

    inc(tierCounts, tier);
    bucketByTier[item.bucket] ??= {};
    inc(bucketByTier[item.bucket], tier);

    const out = {
      id: item.id,
      src: item.src,
      grp: item.grp,
      subj: item.subject,
      bucket: item.bucket,
      label: item.label,
      resolved: item.resolved,
      disp: item.disp,
      currentUnit,
      cands,
      placed: item.placed || undefined,
      publicGate: item.rec?.publicGate || undefined,
      tier,
      unit: proposedUnit,
      topic,
      conf: confidence,
      reviewOnly,
      needsReview: needsReview || undefined,
      ev,
      readiness,
      flags: flags.length ? [...new Set(flags)] : undefined,
      review: review ?? undefined,
      sha: item.rec.sha ?? sha16(JSON.stringify([item.stem, item.options, item.keyLetter ?? item.correctText])),
    };
    if (out.placed === undefined) delete out.placed;
    if (out.needsReview === undefined) delete out.needsReview;
    if (out.flags === undefined) delete out.flags;
    if (out.review === undefined) delete out.review;
    rows.push(out);
  }

  return { rows, disagreements, tierCounts, bucketByTier, reviewCounts, labelCorroboration };
}

function gapClassFor(unit, m) {
  if (unit.title_status === "scope_only_pending_pdf_transcription") return "scope_only_pending_pdf";
  if (m.public.exactChapterRows > 0) return "exact_public_drill";
  const hasOptionSupply =
    m.nonRuntimeSupply.structuredCompleteAbsentFromRuntime > 0 ||
    m.nonRuntimeSupply.kbLosslessCompletionByStructured > 0;
  if (m.public.reviewPrimaryRows > 0) {
    return hasOptionSupply ? "broad_grouping_plus_rights_held_unit_supply" : "broad_grouping_only";
  }
  if (hasOptionSupply) return "rights_held_option_supply";
  if (m.nonRuntimeSupply.firstPartyMappedLeaf > 0) return "first_party_signed_in_only";
  if (m.nonRuntimeSupply.kbOptionlessStillIncomplete > 0 || m.nonRuntimeSupply.kbCompleteAlreadyInRuntimeOrConflict > 0) {
    return m.nonRuntimeSupply.kbOptionlessStillIncomplete > 0 ? "optionless_stems_only" : "supply_already_in_other_buckets_or_conflict";
  }
  return "zero_labelled_supply";
}

function nextActionFor(unit, m) {
  switch (m.gapClass) {
    case "exact_public_drill":
      return m.public.flaggedExactRows > 0
        ? `Keep drill; review ${m.public.flaggedExactRows} flagged exact-chapter rows (label disagreement / donor conflict / text-placed uncorroborated / key conflict) before any re-sort.`
        : "Maintain manifest-cleared public drill; document republication rights in public-topicals-manifest.json before adding any held candidates.";
    case "broad_grouping_plus_rights_held_unit_supply":
      return "Item-level split of broad public chapter can be reviewed now; dedicated unit-labelled candidates outside runtime also exist but stay held for rights + key review.";
    case "broad_grouping_only":
      return "Review candidate-scoped Tier-2/Tier-3 proposals inside the broad public chapter before creating a dedicated unit drill.";
    case "rights_held_option_supply":
      return "Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.";
    case "first_party_signed_in_only":
      return `First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction${m.held?.rightsHeldExactChapterRows ? ` (${m.held.rightsHeldExactChapterRows} same-label imported rows remain rights-held)` : ""}.`;
    case "optionless_stems_only":
      return "Only stem + answer-text rows exist locally (no four-option set). Needs a rights-clear option source or separate editorial approval; never AI-pad options.";
    case "supply_already_in_other_buckets_or_conflict":
      return "Resolve candidate-vs-runtime key/options conflicts or existing broad/set placement before counting as new supply.";
    case "zero_labelled_supply":
      return "No deterministically unit-labelled local items. Source rights-clear unit material or review candidate-scoped items inside adjacent broad chapters; do not synthesize filler.";
    default:
      return "Transcribe verbatim PMDC-2025 English / Logical Reasoning unit headings from the official PDF before asserting unit-level placement.";
  }
}

function buildUnitMatrix(sortRows) {
  return PMDC_UNITS.map((u) => {
    const subjectSlug = topicSlug(u.subject);
    const exactLink = u.notes_unit !== null ? topicalChapterForUnit(subjectSlug, u.id) : null;
    const exactChapter = exactLink?.exact ? exactLink.chapter : null;
    const broadChapter = exactLink && !exactLink.exact ? exactLink.chapter : null;

    const m = {
      unitId: u.id,
      subject: u.subject,
      unit: u.unit,
      title: u.title,
      titleStatus: u.title_status,
      notesHref: notesHrefForUnit(u.id),
      public: {
        exactChapterSlug: exactChapter?.slug ?? null,
        exactChapterRows: exactChapter?.count ?? 0,
        exactChapterKeyed: exactChapter?.keyedCount ?? 0,
        broadChapterSlug: broadChapter?.slug ?? null,
        reviewPrimaryRows: broadChapter?.count ?? 0,
        exactRowsCorroboratedByOptions: 0,
        exactRowsLabelDisagreement: 0,
        exactRowsDonorConflict: 0,
        exactRowsTextPlacedUncorroborated: 0,
        exactRowsTextProfileAnomaly: 0,
        flaggedExactRows: 0,
        broadRowsProposedHere: 0,
        legacyRowsProposedHere: 0,
        setRowsProposedHereReviewOnly: 0,
        withheldRowsProposedHereReviewOnly: 0,
      },
      held: {
        labelledExactChapterRows: 0,
        rightsHeldExactChapterRows: 0,
        labelledReviewPrimaryRows: 0,
        rightsHeldReviewPrimaryRows: 0,
      },
      itemSort: { tier1: 0, tier2: 0, tier3Review: 0 },
      nonRuntimeSupply: {
        structuredCompleteAbsentFromRuntime: 0,
        structuredCompleteKeyConflictWithRuntime: 0,
        structuredCompleteDSlotSuspectAbsent: 0,
        kbLosslessCompletionByStructured: 0,
        kbCompleteAbsentFromRuntime: 0,
        kbOptionlessStillIncomplete: 0,
        kbCompleteAlreadyInRuntimeOrConflict: 0,
        firstPartyMappedLeaf: 0,
        firstPartyReviewCandidateLeaf: 0,
      },
      gapClass: "",
      nextAction: "",
    };

    for (const r of sortRows) {
      // Pre-hold bucket names on sortRows describe source labels; only manifest-cleared rows enter m.public.*.
      const isClearedPublic = r.publicGate === "approved_public";
      const isCurrentExact = isClearedPublic && r.bucket === "public_exact_chapter" && r.currentUnit === u.id;
      if (isCurrentExact) {
        if (r.ev?.corroboration?.kind === "cross_source_option_verified") m.public.exactRowsCorroboratedByOptions += 1;
        if (r.review?.kind === "label_disagreement") m.public.exactRowsLabelDisagreement += 1;
        if (r.review?.kind === "donor_conflict") m.public.exactRowsDonorConflict += 1;
        if (r.placed && !r.ev?.corroboration) m.public.exactRowsTextPlacedUncorroborated += 1;
        if (r.ev?.textCheck) m.public.exactRowsTextProfileAnomaly += 1;
        if (
          r.review?.kind === "label_disagreement" ||
          r.review?.kind === "donor_conflict" ||
          r.ev?.textCheck ||
          r.readiness.key === "key_conflict_review"
        ) m.public.flaggedExactRows += 1;
      }

      if (r.grp === "runtime" && isClearedPublic) {
        if (r.bucket === "public_review" && r.unit === u.id && (r.tier === "text_tfidf_proposal" || r.tier.startsWith("cross_source_"))) {
          m.public.broadRowsProposedHere += 1;
        }
        if (r.bucket === "public_legacy" && r.unit === u.id && r.tier === "text_tfidf_proposal") m.public.legacyRowsProposedHere += 1;
        if (r.bucket === "public_set" && r.unit === u.id && r.tier === "text_tfidf_proposal") m.public.setRowsProposedHereReviewOnly += 1;
        if (r.bucket === "withheld" && r.unit === u.id && r.tier === "text_tfidf_proposal") m.public.withheldRowsProposedHereReviewOnly += 1;
      }

      if (r.tier === "chapter_label" && r.unit === u.id) m.itemSort.tier1 += 1;
      else if (r.tier.startsWith("cross_source_") && r.unit === u.id) m.itemSort.tier2 += 1;
      else if (r.tier === "text_tfidf_proposal" && r.unit === u.id) m.itemSort.tier3Review += 1;

      if (r.grp === "first_party") {
        if (r.tier === "leaf_label" && r.unit === u.id) m.nonRuntimeSupply.firstPartyMappedLeaf += 1;
        else if (r.cands.includes(u.id) && r.tier === "text_tfidf_proposal" && r.unit === u.id) m.nonRuntimeSupply.firstPartyReviewCandidateLeaf += 1;
      }
    }
    return { unit: u, m };
  });
}

function enrichNonRuntimeSupply(matrixEntries, sortRows, reconcilerById) {
  const byUnitId = new Map(matrixEntries.map((e) => [e.m.unitId, e]));
  for (const r of sortRows) {
    const rec = reconcilerById.get(r.id);
    const labelUnit = rec?.unit ?? r.currentUnit;
    if (!labelUnit) continue;
    const entry = byUnitId.get(labelUnit);
    if (!entry) continue;
    const s = entry.m.nonRuntimeSupply;
    if (r.grp === "structured" && rec.struct === "four_option_keyed_with_explanation") {
      if (rec.runtime === "absent_from_runtime" || rec.runtime === "same_stem_different_options") {
        s.structuredCompleteAbsentFromRuntime += 1;
        if (rec.key === "D") s.structuredCompleteDSlotSuspectAbsent += 1;
      } else if (rec.runtime === "key_conflict_with_runtime") {
        s.structuredCompleteKeyConflictWithRuntime += 1;
      }
    } else if (r.grp === "kb") {
      if (rec.rel === "short_answer_losslessly_completed_by_structured") s.kbLosslessCompletionByStructured += 1;
      else if (rec.struct === "four_option_mcq" && (rec.runtime === "absent_from_runtime" || rec.runtime === "same_stem_different_options")) {
        s.kbCompleteAbsentFromRuntime += 1;
      } else if (rec.struct !== "four_option_mcq" && rec.rel !== "short_answer_losslessly_completed_by_structured") {
        s.kbOptionlessStillIncomplete += 1;
      } else if (rec.struct === "four_option_mcq") {
        s.kbCompleteAlreadyInRuntimeOrConflict += 1;
      }
    }
  }
  for (const { unit, m } of matrixEntries) {
    m.gapClass = gapClassFor(unit, m);
    m.nextAction = nextActionFor(unit, m);
  }
  return matrixEntries.map(({ m }) => m);
}

function renderMarkdownReport(summary) {
  const lines = [];
  lines.push("# PMDC-2025 Item-Level Topical Sorting & 61-Unit Supply/Gap Report");
  lines.push("");
  lines.push(`**As of:** ${summary.asOfDate} · **Curriculum:** ${summary.curriculumVersion} · **Mode:** read-only metadata proposals (no source, bank, content or DB writes)`);
  lines.push("");
  lines.push("## What this pass does — and does not do");
  lines.push("");
  lines.push(`- Sorts **${summary.totals.itemsSorted.toLocaleString("en-US")}** structured/stem-bearing items: ${summary.totals.byGroup.runtime.toLocaleString("en-US")} bundled runtime rows (public chapters, paper sets and withheld buckets), ${summary.totals.byGroup.kb.toLocaleString("en-US")} KB JSON records, ${summary.totals.byGroup.structured.toLocaleString("en-US")} structured Markdown records, and ${summary.totals.byGroup.first_party.toLocaleString("en-US")} first-party hand-written items.`);
  lines.push(`- Leaves **${summary.totals.rightsHeldReferenceOnlyProposals.toLocaleString("en-US")}** additional reconciler proposals (page dumps, Haziq, ARK, CSV/TSV) in their existing parse/rights queues in \`tracked-source-accounting.json\`; none are promoted here.`);
  lines.push("- Reports carry IDs, content hashes, scores and matched vocabulary terms only — never copied question or option text.");
  lines.push("- Placement is orthogonal to publishability: rights (`HOLD_FOR_RIGHTS` / `OWNER_COMPILATION_VERIFY_ITEMS`), key status (unkeyed, all-D scrape artefact, key conflict) and structural completeness remain separate gates. Optionless short-answer stems are never converted into four-option MCQs.");
  lines.push("");
  lines.push("## Evidence tiers across all sorted items");
  lines.push("");
  lines.push("| Tier | Meaning | Items |");
  lines.push("| --- | --- | ---: |");
  const tierNotes = {
    chapter_label: "Explicit source chapter heading with deterministic `map` disposition",
    leaf_label: "First-party hand-written leaf with deterministic `map` disposition",
    cross_source_option_verified: "Unanimous single-unit donors + conservative unordered option-set match",
    cross_source_stem_unanimous: "Unanimous single-unit donors, >=4 content unigrams, no conflicting complete option set",
    text_tfidf_proposal: "Calibrated TF-IDF unit-centroid proposal (review only; candidate-scoped when heading supplies candidates)",
    abstain_low_signal: "Below calibrated score/margin threshold or unseen vocabulary — not force-placed",
    abstain_unreliable_unit: "Top unit failed its own holdout reliability gate (>=3 predictions, <60% precision) — suppressed",
    abstain_donor_conflict: "External chapter-labelled donors (KB / structured / first-party) disagree on unit — held for human resolution",
    legacy_out_of_scope: "Pre-2025 FSc heading with no PMDC-2025 unit and no candidate units (e.g. Ecology, elasticity)",
    scope_pending_pdf: "English / Logical Reasoning — verbatim PDF unit headings not yet transcribed",
    excluded_non_question: "Site/promo boilerplate detected by guard — never used as donor or training stem",
  };
  for (const [tier, count] of Object.entries(summary.tiers).sort((a, b) => b[1] - a[1])) {
    lines.push(`| \`${tier}\` | ${tierNotes[tier] ?? ""} | ${count.toLocaleString("en-US")} |`);
  }
  lines.push("");
  lines.push("### Runtime bucket × tier (no public route or bank label changed)");
  lines.push("");
  const allTiers = Object.keys(summary.tiers).sort();
  lines.push(`| Runtime bucket | Rows | ${allTiers.map((t) => `\`${t}\``).join(" | ")} |`);
  lines.push(`| --- | ---: | ${allTiers.map(() => "---:").join(" | ")} |`);
  for (const [bucket, byTier] of Object.entries(summary.bucketByTier)) {
    const total = Object.values(byTier).reduce((a, b) => a + b, 0);
    lines.push(`| ${bucket} | ${total.toLocaleString("en-US")} | ${allTiers.map((t) => (byTier[t] ?? 0).toLocaleString("en-US")).join(" | ")} |`);
  }
  lines.push("");

  lines.push("## Leakage-guarded holdout calibration (Tier 3)");
  lines.push("");
  lines.push("Gold training uses one representative stem per unique `subject|stemKey` from unanimous `map` donors (ingest text-placed rows, promo text, external-conflict stems and runtime-vs-external disagreements excluded). Where a unit has zero `map` donors but a narrow (≤2-candidate) `review` primary heading exists (B-13 Respiration, P-02 Force and Motion), clean unique stems from that heading form an auxiliary train-only reference profile — never gold holdout, and any proposal into such a unit is capped at low confidence. Train/holdout splits are stratified per unit over connected components of same-stem ∪ canonical ≥0.85 near-duplicates ∪ cross-bucket ≥0.90 near-duplicates. At each grid point, predicted units with ≥3 holdout predictions and <60% precision are suppressed per-unit; kept units with <5 predictions or <75% precision are capped at low confidence. Holdout measures chapter-labelled science stems; withheld mixed buckets and OCR-damaged sets can be noisier, so damaged/incomplete rows are also capped at low confidence and every Tier-3 row stays review-only.");
  lines.push("");
  lines.push("| Subject | Gold train / holdout | Aux train-only | Components (train / holdout) | Units w/o profile | Chosen (score, margin) | Kept cov. | Kept acc. | Suppressed (unreliable) | Target met |");
  lines.push("| --- | ---: | ---: | ---: | --- | --- | ---: | ---: | --- | --- |");
  for (const [subject, cal] of Object.entries(summary.calibration)) {
    const tr = summary.training[subject];
    const c = cal.chosen;
    const auxTotal = Object.values(tr.auxiliaryTrainDocsByUnit).reduce((a, b) => a + b, 0);
    const supp = c ? `${c.droppedUnreliable} (${Object.entries(c.unreliableUnits).map(([u, v]) => `${u} ${v.truePositive}/${v.predicted}`).join(", ") || "none"})` : "—";
    lines.push(
      `| ${subject} | ${tr.trainDocs} / ${tr.holdoutDocs} | ${auxTotal ? `${auxTotal} (${tr.auxiliaryOnlyUnits.join(", ")})` : "—"} | ${tr.trainGroups} / ${tr.holdoutGroups} | ${tr.unitsWithoutTrainingDocs.join(", ") || "—"} | ${c ? `(${c.minScore}, ${c.minMargin})` : "—"} | ${c ? `${(c.coverage * 100).toFixed(1)}%` : "—"} | ${c?.accuracy != null ? `${(c.accuracy * 100).toFixed(1)}%` : "—"} | ${supp} | ${cal.targetMet ? "yes" : "**no**"} |`
    );
  }
  lines.push("");
  for (const [subject, cal] of Object.entries(summary.calibration)) {
    if (!cal.confusion.length) continue;
    lines.push(`- **${subject} top holdout confusions at chosen threshold:** ${cal.confusion.slice(0, 6).map((x) => `${x.gold} → ${x.predicted} (${x.count})`).join("; ")}.`);
  }
  lines.push("");

  const lc = summary.labelCorroboration;
  lines.push("## Tier-1 cross-source audit & label disagreements");
  lines.push("");
  lines.push(`Of ${lc.tier1Rows.toLocaleString("en-US")} Tier-1 science rows, ${lc.withExternalDonor.toLocaleString("en-US")} have an external (KB / structured / first-party) chapter-labelled stem and ${lc.withCrossGroupDonor.toLocaleString("en-US")} have a cross-source-group donor: **${lc.optionVerifiedAgree.toLocaleString("en-US")}** agree with an independent conservative option-set match and ${lc.stemAgree.toLocaleString("en-US")} agree on stem across groups. **${lc.unitDisagreement}** Tier-1 rows point to a different unanimous external unit, **${lc.donorUnitConflict}** sit on stems whose external donors conflict across units, **${lc.keyMismatchOnSameSet}** share an option set but disagree on key text across groups, and **${lc.textProfileAnomaly}** otherwise-uncorroborated Tier-1 rows carry a diagnostic-only strong text-profile anomaly (\`text_profile_disagrees_with_chapter\`, never an auto-move).`);
  lines.push("");
  if (summary.disagreements.length) {
    lines.push("| Item ID | Bucket | Current label → unit | Unanimous donor unit | Option-set match | Text-placed | Donors |");
    lines.push("| --- | --- | --- | --- | --- | --- | --- |");
    for (const d of summary.disagreements.slice(0, 25)) {
      lines.push(`| \`${d.id}\` | ${d.bucket} | ${d.label} → ${d.currentUnit} | ${d.suggestedUnit} | ${d.optionSetMatch ? "yes" : "no"} | ${d.placed ? "yes" : "no"} | ${d.donorIds.map((x) => `\`${x}\``).join(", ")} |`);
    }
    lines.push("");
  }
  if (summary.donorIndex.multiUnitStems.length) {
    lines.push("Multi-unit donor stems (abstained for transfer and excluded from training):");
    for (const m of summary.donorIndex.multiUnitStems) {
      lines.push(`- ${m.subject} · stem hash \`${m.stemSha}\` → ${m.units.join(" / ")} · donors ${m.sampleDonors.map((d) => `\`${d.id}\`(${d.unitId})`).join(", ")}`);
    }
    lines.push("");
  }

  const gapClasses = {};
  for (const u of summary.unitMatrix) inc(gapClasses, u.gapClass);
  lines.push("## Units without a dedicated public exact-unit drill");
  lines.push("");
  for (const [cls, n] of Object.entries(gapClasses)) lines.push(`- \`${cls}\`: **${n}**`);
  lines.push("");
  lines.push("Columns: **Public exact** = manifest-cleared rows served on a dedicated PMDC unit chapter (keyed; default-deny `public-topicals-manifest.json`); **Held exact** = same-label imported runtime rows quarantined for unverified republication rights (never served); **Broad** = manifest-cleared rows in a `review` chapter whose primary unit is this one; **Broad/Leg → unit** = review-only Tier-2/3 proposals inside broad/legacy public chapters; **Set / Withheld prop.** = review-only Tier-3 proposals in paper sets or withheld buckets (not public unit supply); **4-opt held** = complete structured/KB candidates absent from runtime + KB short answers losslessly completed by structured (rights/key held; D-suspect subset in parentheses); **Optionless only** = KB stem+answer rows still lacking any four-option set; **1st-party** = hand-written `map` leaf items (signed-in).");
  lines.push("");
  lines.push("| Unit | Official unit title | Public exact (keyed) | Held exact | Broad | Broad/Leg → unit | Set / Withheld prop. | 4-opt held | Optionless only | 1st-party | Gap class |");
  lines.push("| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |");
  for (const u of summary.unitMatrix) {
    const held4 = u.nonRuntimeSupply.structuredCompleteAbsentFromRuntime + u.nonRuntimeSupply.kbCompleteAbsentFromRuntime + u.nonRuntimeSupply.kbLosslessCompletionByStructured;
    const heldNote = held4 ? `${held4} (${u.nonRuntimeSupply.structuredCompleteDSlotSuspectAbsent} D*)` : "0";
    lines.push(
      `| ${u.unitId} | ${u.title} | ${u.public.exactChapterRows ? `${u.public.exactChapterRows} (${u.public.exactChapterKeyed})` : "—"} | ${u.held?.rightsHeldExactChapterRows || "—"} | ${u.public.reviewPrimaryRows || "—"} | ${u.public.broadRowsProposedHere + u.public.legacyRowsProposedHere || "—"} | ${u.public.setRowsProposedHereReviewOnly} / ${u.public.withheldRowsProposedHereReviewOnly} | ${heldNote} | ${u.nonRuntimeSupply.kbOptionlessStillIncomplete || "—"} | ${u.nonRuntimeSupply.firstPartyMappedLeaf || "—"} | \`${u.gapClass}\` |`
    );
  }
  lines.push("");
  lines.push("### Next action per unit without an exact public drill");
  lines.push("");
  for (const u of summary.unitMatrix.filter((x) => x.gapClass !== "exact_public_drill")) {
    lines.push(`- **${u.unitId} ${u.title}** (\`${u.gapClass}\`): ${u.nextAction}`);
  }
  lines.push("");
  return lines.join("\n");
}

export function runItemSort({ write = true, outDir = DEFAULT_OUT_DIR } = {}) {
  const beforeHashes = snapshotInputHashes();
  const { items, reconcilerById, trackedSummary, totalTrackedProposals } = loadSortableCorpus();

  const donorIndex = buildDonorIndex(items);
  const components = buildStemComponents(donorIndex.byStem, trackedSummary);

  // One training example per unanimous independent donor stem with >=2 content unigrams.
  const candidatesBySubject = Object.fromEntries(SCIENCE_SUBJECTS.map((s) => [s, []]));
  const trainStats = Object.fromEntries(SCIENCE_SUBJECTS.map((s) => [s, {
    unanimousDonorStems: 0,
    multiUnitDonorStemsExcluded: 0,
    tooShortExcluded: 0,
    trainDocs: 0,
    holdoutDocs: 0,
    trainGroups: 0,
    holdoutGroups: 0,
    canonicalNearEdgesUnioned: components.canonicalEdges,
    crossBucketNearEdgesUnioned: components.crossBucketEdges,
    crossBucketNearTruncated: components.crossBucketTruncated,
    externalConflictStemsExcluded: 0,
    runtimeVsExternalConflictStemsExcluded: 0,
    auxiliaryTrainDocsByUnit: {},
    auxiliaryOnlyUnits: [],
    unitsWithoutTrainingDocs: [],
    topTermsByUnit: {},
  }]));
  for (const m of donorIndex.externalConflicts) {
    if (trainStats[m.subject]) trainStats[m.subject].externalConflictStemsExcluded += 1;
  }
  for (const m of donorIndex.trainingConflicts) {
    if (trainStats[m.subject]) trainStats[m.subject].runtimeVsExternalConflictStemsExcluded += 1;
  }
  const allExamples = [];
  const goldUnitByStemId = new Map();
  for (const [stemId, donorInfo] of donorIndex.trainingUnanimous) {
    const entry = donorIndex.byStem.get(stemId);
    const doc = pickTrainingStem(stemId, entry, donorInfo);
    const st = trainStats[doc.subject];
    if (!st) continue;
    st.unanimousDonorStems += 1;
    if (countContentUnigrams(doc.stem) < 2) { st.tooShortExcluded += 1; continue; }
    const ex = { ...doc, groupKey: components.componentFor(stemId) };
    goldUnitByStemId.set(stemId, doc.unitId);
    candidatesBySubject[doc.subject].push(ex);
    allExamples.push(ex);
  }

  const { splitByExampleId } = splitExamplesByCluster(allExamples, { holdoutEvery: 5 });
  // Auxiliary train-only reference stems for `map`-empty units whose `review` primary heading is
  // narrow (<=2 candidate units, e.g. B-13 Respiration, P-02 Force and Motion). Never gold holdout.
  const auxBySubject = Object.fromEntries(SCIENCE_SUBJECTS.map((s) => [s, []]));
  const auxSeenBySubject = Object.fromEntries(SCIENCE_SUBJECTS.map((s) => [s, new Set()]));
  for (const item of items) {
    if (!SCIENCE_SUBJECTS.includes(item.subject)) continue;
    const m = item.mapping;
    const cands = (m?.candidate_unit_ids ?? []).filter((id) => pmdcUnit(id)?.subject === item.subject);
    if (item.disp !== "review" || m?.disposition !== "review" || !m.unit_id || cands.length > 2 || !cands.includes(m.unit_id)) continue;
    const sk = stemKey(item.stem);
    if (!sk || isPromoOrNav(item.stem) || item.incomplete || item.encoding) continue;
    const stemId = `${item.subject}|${sk}`;
    if (goldUnitByStemId.has(stemId)) continue;
    if (countContentUnigrams(item.stem) < 2) continue;
    const seen = auxSeenBySubject[item.subject];
    if (seen.has(stemId)) continue;
    seen.add(stemId);
    auxBySubject[item.subject].push({ id: `aux:${sha16(stemId)}`, subject: item.subject, unitId: m.unit_id, stem: item.stem });
  }

  const models = new Map();
  const calibrations = new Map();
  const auxiliaryOnlyUnits = new Map();
  for (const subject of SCIENCE_SUBJECTS) {
    const st = trainStats[subject];
    const train = [];
    const holdout = [];
    const trainGroups = new Set();
    const holdoutGroups = new Set();
    for (const ex of candidatesBySubject[subject]) {
      if (splitByExampleId.get(ex.id) === "holdout") { holdout.push(ex); holdoutGroups.add(ex.groupKey); }
      else { train.push(ex); trainGroups.add(ex.groupKey); }
    }
    st.trainDocs = train.length;
    st.holdoutDocs = holdout.length;
    st.trainGroups = trainGroups.size;
    st.holdoutGroups = holdoutGroups.size;

    const goldModel = trainSubjectCentroidModel(subject, train);
    const missingAfterGold = scienceUnitIdsForSubject(subject).filter((id) => !goldModel.centroids.has(id));
    const auxTrain = auxBySubject[subject].filter((d) => missingAfterGold.includes(d.unitId));
    for (const d of auxTrain) inc(st.auxiliaryTrainDocsByUnit, d.unitId);
    const model = auxTrain.length ? trainSubjectCentroidModel(subject, [...train, ...auxTrain]) : goldModel;
    st.auxiliaryOnlyUnits = Object.keys(st.auxiliaryTrainDocsByUnit).sort();
    st.unitsWithoutTrainingDocs = scienceUnitIdsForSubject(subject).filter((id) => !model.centroids.has(id));
    st.topTermsByUnit = model.topTermsByUnit;
    models.set(subject, model);
    auxiliaryOnlyUnits.set(subject, new Set(st.auxiliaryOnlyUnits));

    const heldoutPreds = holdout.map((ex) => ({ id: ex.id, subject, goldUnitId: ex.unitId, ranked: scoreStem(model, ex.stem) }));
    const cal = calibrateThresholds(heldoutPreds, DEFAULT_CALIBRATION_POLICY, {
      auxiliaryOnlyUnits: st.auxiliaryOnlyUnits,
    });
    const unthresholdedCorrect = heldoutPreds.filter((p) => p.ranked[0]?.unitId === p.goldUnitId).length;
    calibrations.set(subject, {
      ...cal,
      // Keep full perUnit on `chosen`; non-chosen grid points retain scalar metrics + gates only.
      grid: cal.grid.map(({ perUnit: _perUnit, ...point }) => {
        void _perUnit;
        return point;
      }),
      unthresholded: {
        evaluated: heldoutPreds.length,
        correct: unthresholdedCorrect,
        accuracy: heldoutPreds.length ? round4(unthresholdedCorrect / heldoutPreds.length) : null,
      },
    });
  }

  const classified = classifyAll(items, donorIndex, models, calibrations, auxiliaryOnlyUnits);
  const matrixEntries = buildUnitMatrix(classified.rows);
  const unitMatrix = enrichNonRuntimeSupply(matrixEntries, classified.rows, reconcilerById);

  // Pre-hold source-label counts per (unit, bucket) must still conserve against the canonical reconciler.
  const sortRowCountByUnit = new Map();
  for (const it of items) {
    if (it.grp !== "runtime") continue;
    if (it.bucket === "public_exact_chapter" && it.rec?.disp === "map" && it.rec?.unit) {
      const k = `${it.rec.unit}:public_exact_chapter`;
      sortRowCountByUnit.set(k, (sortRowCountByUnit.get(k) ?? 0) + 1);
    }
    if (it.bucket === "public_review" && it.rec?.disp === "review" && it.rec?.unit) {
      const k = `${it.rec.unit}:public_review`;
      sortRowCountByUnit.set(k, (sortRowCountByUnit.get(k) ?? 0) + 1);
    }
  }

  // Cross-check deterministic supply against the canonical reconciler's unit matrix.
  const canonicalUnitById = new Map((trackedSummary.unitMatrix ?? []).map((u) => [u.unitId, u]));
  const unitCrossChecks = [];
  for (const row of unitMatrix) {
    const cu = canonicalUnitById.get(row.unitId);
    if (!cu) continue;
    const exactMatches = row.public.exactChapterRows === cu.runtimeExactChapterRows;
    const broadMatches = row.public.reviewPrimaryRows === cu.runtimeReviewPrimaryRows;
    const completionMatches = row.nonRuntimeSupply.kbLosslessCompletionByStructured === cu.kbCompletedByStructured;
    const labelledExact = sortRowCountByUnit.get(`${row.unitId}:public_exact_chapter`) ?? 0;
    const labelledBroad = sortRowCountByUnit.get(`${row.unitId}:public_review`) ?? 0;
    const labelledExactMatches = labelledExact === cu.runtimeLabelledExactChapterRows;
    const labelledBroadMatches = labelledBroad === cu.runtimeLabelledReviewPrimaryRows;
    row.held = {
      labelledExactChapterRows: cu.runtimeLabelledExactChapterRows ?? 0,
      rightsHeldExactChapterRows: cu.runtimeRightsHeldExactChapterRows ?? 0,
      labelledReviewPrimaryRows: cu.runtimeLabelledReviewPrimaryRows ?? 0,
      rightsHeldReviewPrimaryRows: cu.runtimeRightsHeldReviewPrimaryRows ?? 0,
    };
    if (!exactMatches || !broadMatches || !completionMatches || !labelledExactMatches || !labelledBroadMatches) {
      unitCrossChecks.push({
        unitId: row.unitId,
        exact: [row.public.exactChapterRows, cu.runtimeExactChapterRows],
        broad: [row.public.reviewPrimaryRows, cu.runtimeReviewPrimaryRows],
        labelledExact: [labelledExact, cu.runtimeLabelledExactChapterRows],
        labelledBroad: [labelledBroad, cu.runtimeLabelledReviewPrimaryRows],
        completed: [row.nonRuntimeSupply.kbLosslessCompletionByStructured, cu.kbCompletedByStructured],
      });
    }
    row.reconciler = {
      kbCompleteMcq: cu.kbCompleteMcq,
      kbOptionlessShortAnswer: cu.kbOptionlessShortAnswer,
      structuredTotal: cu.structuredTotal,
      structuredOnlyNotInKb: cu.structuredOnlyNotInKb,
      handWrittenRows: cu.handWrittenRows,
    };
  }
  assert.deepEqual(unitCrossChecks, [], `Unit matrix drifted from canonical reconciler: ${JSON.stringify(unitCrossChecks.slice(0, 5))}`);

  const afterHashes = snapshotInputHashes();
  assert.deepEqual(afterHashes, beforeHashes, "Read-only item sorter must not mutate any tracked input");

  const byGroup = {};
  const bySubject = {};
  for (const it of items) { inc(byGroup, it.grp); inc(bySubject, it.subject); }
  const gapClassCounts = {};
  for (const u of unitMatrix) inc(gapClassCounts, u.gapClass);

  const summary = {
    schemaVersion: 1,
    asOfDate: CONTENT_REVIEWED_ON,
    curriculumVersion: PMDC_CURRICULUM_VERSION,
    mode: "read_only_item_sort_proposals",
    preservation: {
      sourceOrBankRowsMutated: 0,
      publicRoutesChanged: 0,
      visibilityUpgradesGranted: 0,
      optionlessRowsPadded: 0,
      questionOrOptionTextEmitted: false,
      inputsVerifiedUnchanged: TRACKED_INPUT_FILES.length,
    },
    inputHashes: Object.fromEntries(Object.entries(beforeHashes).map(([k, v]) => [k, v.sha256])),
    totals: {
      itemsSorted: items.length,
      scienceItems: items.filter((i) => SCIENCE_SUBJECTS.includes(i.subject)).length,
      byGroup,
      bySubject,
      canonicalTrackedProposals: totalTrackedProposals,
      rightsHeldReferenceOnlyProposals: totalTrackedProposals - items.length,
    },
    tiers: classified.tierCounts,
    bucketByTier: classified.bucketByTier,
    labelCorroboration: classified.labelCorroboration,
    reviewQueueCounts: classified.reviewCounts,
    disagreements: classified.disagreements,
    donorIndex: {
      uniqueScienceStems: donorIndex.byStem.size,
      externalUnanimousStems: donorIndex.externalUnanimous.size,
      trainingUnanimousStems: donorIndex.trainingUnanimous.size,
      promoDonorRowsSkipped: donorIndex.promoStemsSkipped,
      externalConflictStems: donorIndex.externalConflicts.length,
      runtimeVsExternalConflictStems: donorIndex.trainingConflicts.length,
      multiUnitStems: donorIndex.externalConflicts,
      runtimeVsExternalConflicts: donorIndex.trainingConflicts,
    },
    antiLeakage: {
      method: "connected_components(same_stem UNION canonical_near_>=0.85 UNION cross_bucket_near_>=0.90), per-unit stratified 1-in-5 holdout",
      canonicalNearEdgesUnioned: components.canonicalEdges,
      crossBucketNearEdgesUnioned: components.crossBucketEdges,
      crossBucketNearTruncated: components.crossBucketTruncated,
    },
    training: trainStats,
    calibration: Object.fromEntries(calibrations),
    gapClassCounts,
    unitMatrix,
  };

  const jsonl = classified.rows.map((r) => JSON.stringify(r)).join("\n") + "\n";
  const summaryJson = JSON.stringify(summary, null, 2) + "\n";
  const markdown = renderMarkdownReport(summary);

  if (write) {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(path.join(outDir, "pmdc-item-sort-proposals.jsonl"), jsonl);
    writeFileSync(path.join(outDir, "pmdc-item-sort-summary.json"), summaryJson);
    writeFileSync(path.join(outDir, "pmdc-unit-coverage-gaps.md"), markdown);
  }
  return { summary, jsonl, summaryJson, markdown };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const started = Date.now();
  const checkOnly = process.argv.includes("--check");
  const outIdx = process.argv.indexOf("--out-dir");
  const outDir = outIdx > 0 && process.argv[outIdx + 1] ? path.resolve(process.argv[outIdx + 1]) : DEFAULT_OUT_DIR;
  const { summary } = runItemSort({ write: !checkOnly, outDir });
  console.log(JSON.stringify({
    mode: checkOnly ? "check_no_writes" : "wrote_item_sort_audits",
    outDir: checkOnly ? null : path.relative(ROOT, outDir),
    durationMs: Date.now() - started,
    itemsSorted: summary.totals.itemsSorted,
    tiers: summary.tiers,
    labelCorroboration: summary.labelCorroboration,
    calibration: Object.fromEntries(Object.entries(summary.calibration).map(([s, c]) => [s, {
      targetMet: c.targetMet,
      chosen: c.chosen ? { minScore: c.chosen.minScore, minMargin: c.chosen.minMargin, coverage: c.chosen.coverage, accuracy: c.chosen.accuracy, minUnitPrecision: c.chosen.minUnitPrecision } : null,
    }])),
    gapClassCounts: summary.gapClassCounts,
  }, null, 2));
}
