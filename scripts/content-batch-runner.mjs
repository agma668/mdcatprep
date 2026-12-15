#!/usr/bin/env node
// Repeatable, gated content-batch queue for MDCAT -> NUMS -> HEC.
//
// This is deliberately an in-repo queue + verifier, NOT a claimed always-on
// daemon:
//   node scripts/content-batch-runner.mjs --next    # read-only: next actionable work + blockers
//   node scripts/content-batch-runner.mjs --check   # verify shipped tasks & canonical report freshness
//   node scripts/content-batch-runner.mjs [--out-dir DIR]  # verify & write content-batch-report.json
//
// A task can only stay `shipped` when its real deliverables pass every gate:
//   • mcq_batch: exact counts, unique new keys, four distinct options, A–D key,
//     worked rationale, balanced keys per unit slice, exact high-confidence PMDC
//     crosswalk mapping (or verified National-LR / NUMS-FSc / BFAP-drill placement),
//     no past-paper tag, no third-party source marker, and no exact/near duplicate
//     stem against pre-existing hand-written rows.
//   • flashcard_deck: exact count, stable prefixed IDs, no same-audience
//     duplicate/near-duplicate prompt, complete card-level provenance, and every
//     `keyed_bank_item` citation resolving to a complete KEYED bundled row
//     (unkeyed rows and hecsch-* scan transcriptions are hard failures).

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { MDCAT_QUESTIONS } from "../lib/mdcat.ts";
import { USAT_ELITE_BANK } from "../lib/usat-comprehensive-bank.ts";
import { NUMS_2025_PAPERS } from "../lib/nums-2025-paper.ts";
import { FLASHCARD_DECKS } from "../lib/flashcards/flashcards-data.ts";
import { deckChapterMeta, deckFitForTrack } from "../lib/flashcards/deck-chapters.ts";
import { USAT_M_NOTES_SECTIONS } from "../lib/usat-notes.ts";
import { lookupPmdcLabel } from "../lib/pmdc-curriculum.ts";
import { lrThemeUnitFor, NUMS_TOS_LR_THEME_TITLE_TO_UNIT } from "../lib/lr-themes.ts";
import {
  BFAP_FSC_EXTRA_CHAPTERS,
  NUMS_CONTENT_AREAS,
  bfapScienceTarget,
} from "../lib/exam-overlap.ts";
import { deriveUsatDrill } from "../lib/usat-drill.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const QUEUE_PATH = "data/question-bank/content-queue.json";
const REPORT_NAME = "content-batch-report.json";
const DEFAULT_REPORT = path.join("data/question-bank/audits", REPORT_NAME);
const VALID_STATUSES = new Set(["shipped", "ready_to_author", "blocked_external"]);
const ANSWER_KEY = /^[A-D]$/;
const FORBIDDEN_SOURCE = /\b(kips|step\b|steps\b|nearpeer|mcquniverse|prep[\s-]?titans|medquack|prepdummy|catprep|aku\b)/i;
const UNKEYED_SCAN_PREFIX = /^hecsch[-_]/i;
const STOP_WORDS = new Set([
  "the", "and", "for", "with", "what", "which", "from", "does", "its", "are", "per", "into", "that", "between",
  "how", "why", "when", "than", "then", "each", "both", "over", "one", "two",
]);

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
const normText = (s) => String(s ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
const optionLetter = (q, key) => ({ A: q.option_a, B: q.option_b, C: q.option_c, D: q.option_d })[key];

export function tokenSet(text) {
  return new Set(
    normText(text)
      .replace(/[^a-z0-9²³πθφλ√ΔΣ−+% ]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w)),
  );
}

export function jaccard(a, b) {
  const A = a instanceof Set ? a : tokenSet(a);
  const B = b instanceof Set ? b : tokenSet(b);
  if (A.size === 0 && B.size === 0) return 1;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / (A.size + B.size - inter || 1);
}

/**
 * Stem near-duplicate rule: Jaccard >= 0.80 OR >= 90% of the shorter stem's
 * content tokens contained in the longer one (when both have >= 3 content
 * tokens), so appending "Please?" / a clause to a 5-token stem cannot slip past.
 */
export function isNearDuplicateTokens(a, b) {
  const A = a instanceof Set ? a : tokenSet(a);
  const B = b instanceof Set ? b : tokenSet(b);
  if (jaccard(A, B) >= 0.8) return true;
  const minSize = Math.min(A.size, B.size);
  if (minSize < 3) return false;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / minSize >= 0.9;
}

/** Recall stems can be very short ("Sucrose is made up of:"), leaving too few
 * content tokens for Jaccard. Containment plus character-bigram Dice catches an
 * appended instruction or small wording edit without blocking a genuine rewrite. */
export function isRecallStemReuse(front, anchorStem) {
  const clean = (value) => normText(value).replace(/[^a-z0-9]+/g, " ").trim();
  const a = clean(front);
  const b = clean(anchorStem);
  if (Math.min(a.length, b.length) < 12) return false;
  if (a.includes(b) || b.includes(a)) return true;
  if (isNearDuplicateTokens(front, anchorStem)) return true;
  const bigrams = (text) => {
    const counts = new Map();
    for (let i = 0; i < text.length - 1; i++) {
      const pair = text.slice(i, i + 2);
      counts.set(pair, (counts.get(pair) ?? 0) + 1);
    }
    return counts;
  };
  const A = bigrams(a);
  const B = bigrams(b);
  let overlap = 0;
  let totalA = 0;
  let totalB = 0;
  for (const count of A.values()) totalA += count;
  for (const count of B.values()) totalB += count;
  for (const [pair, count] of A) overlap += Math.min(count, B.get(pair) ?? 0);
  return (2 * overlap) / (totalA + totalB || 1) >= 0.82;
}

function isCompleteKeyedRow(q) {
  const opts = [q?.option_a, q?.option_b, q?.option_c, q?.option_d];
  if (!q || typeof q.question_text !== "string" || !q.question_text.trim()) return false;
  if (typeof q.correct_answer !== "string" || !ANSWER_KEY.test(q.correct_answer)) return false;
  if (!opts.every((o) => typeof o === "string" && o.trim().length > 0)) return false;
  return new Set(opts.map(normText)).size === 4;
}

function loadUnitIds() {
  const reg = JSON.parse(readFileSync(path.join(ROOT, "data/question-bank/pmdc-2025-units.json"), "utf8"));
  return new Set((reg.units ?? reg).map((u) => u.id));
}

const FLASHCARD_TRACKS = ["mdcat", "nums", "bfap"];
const FLASHCARD_SUBJECTS = new Set(["Biology", "Chemistry", "Physics", "English", "Mathematics"]);

function sameAudience(deckA, deckB) {
  if (deckA.id === deckB.id) return true;
  // Real registered decks use the exact same eligibility seam as the UI. This
  // catches duplicates between shared PMDC cards and BFAP-authored science decks
  // that are also shown to NUMS/BFAP learners. Unknown test fixtures retain the
  // original `tests`-based fallback.
  if (deckChapterMeta(deckA.id) && deckChapterMeta(deckB.id)) {
    return FLASHCARD_TRACKS.some(
      (track) => deckFitForTrack(deckA.id, track).eligible && deckFitForTrack(deckB.id, track).eligible,
    );
  }
  const a = deckA.tests ?? ["__PMDC_FAMILY__"];
  const b = deckB.tests ?? ["__PMDC_FAMILY__"];
  return a.some((t) => b.includes(t));
}

/** Normalise a single-deck task or a subject-clean multi-deck task. */
export function flashcardDeckSpecs(task) {
  const errors = [];
  if (!Array.isArray(task.decks)) {
    if (!task.deckId || !task.idPrefix || !Number.isInteger(task.targetCount)) {
      errors.push("single flashcard task needs deckId, idPrefix and integer targetCount");
    }
    return { errors, specs: [{ ...task, multiDeck: false }] };
  }
  if (task.decks.length < 2) errors.push("multi-deck task must declare at least two subject-clean decks");
  if (task.deckId || task.idPrefix) errors.push("multi-deck task must put deckId/idPrefix inside each decks[] spec");
  const ids = new Set();
  const prefixes = new Set();
  let sum = 0;
  const parent = Object.fromEntries(Object.entries(task).filter(([key]) => key !== "decks" && key !== "targetCount"));
  const specs = task.decks.map((spec, index) => {
    if (!spec?.deckId || ids.has(spec.deckId)) errors.push(`decks[${index}]: missing or duplicate deckId`);
    ids.add(spec?.deckId);
    if (!spec?.idPrefix || !/^[a-z0-9-]+$/.test(spec.idPrefix) || prefixes.has(spec.idPrefix)) {
      errors.push(`decks[${index}]: missing, invalid or duplicate idPrefix`);
    }
    prefixes.add(spec?.idPrefix);
    if (!FLASHCARD_SUBJECTS.has(spec?.subject)) errors.push(`decks[${index}]: invalid or missing subject`);
    if (!Number.isInteger(spec?.targetCount) || spec.targetCount < 1) {
      errors.push(`decks[${index}]: targetCount must be a positive integer`);
    } else sum += spec.targetCount;
    if (!Array.isArray(spec?.unitIds)) errors.push(`decks[${index}]: declare an explicit unitIds array (empty only for non-PMDC sections)`);
    return { ...parent, ...spec, targetCount: spec?.targetCount, taskTargetCount: task.targetCount, multiDeck: true };
  });
  if (sum !== task.targetCount) errors.push(`multi-deck counts sum to ${sum}, expected task targetCount ${task.targetCount}`);
  return { errors, specs };
}

/** Pure MCQ-batch gate (exported for negative-path unit tests). */
export function auditMcqBatch(task, rows, allBundledRows, deps = {}) {
  const lookup = deps.lookupPmdcLabel ?? lookupPmdcLabel;
  const lrUnitFor = deps.lrThemeUnitFor ?? lrThemeUnitFor;
  const lrTitles = deps.NUMS_TOS_LR_THEME_TITLE_TO_UNIT ?? NUMS_TOS_LR_THEME_TITLE_TO_UNIT;
  const scienceTarget = deps.bfapScienceTarget ?? bfapScienceTarget;
  const drillFor = deps.deriveUsatDrill ?? deriveUsatDrill;
  const errors = [];
  if (!Array.isArray(rows)) return { errors: [`Export ${task.exportName} is not an array`] };
  const batchRows = rows.filter((q) => task.slices.some((s) => String(q.key ?? "").startsWith(s.keyPrefix)));
  if (batchRows.length !== task.targetCount) {
    errors.push(`Expected ${task.targetCount} prefixed rows, found ${batchRows.length}`);
  }
  const outside = allBundledRows.filter((q) => !batchRows.includes(q));
  const outsideByKey = new Map(outside.filter((q) => q?.key).map((q) => [q.key, q]));
  const seenKeys = new Set();
  const sliceSummaries = [];

  for (const slice of task.slices) {
    const sliceRows = batchRows.filter((q) => String(q.key ?? "").startsWith(slice.keyPrefix));
    if (sliceRows.length !== slice.count) {
      errors.push(`${slice.keyPrefix}: expected ${slice.count} rows, found ${sliceRows.length}`);
    }
    const keyDist = { A: 0, B: 0, C: 0, D: 0 };
    const isLrTheme = slice.placement === "national_mdcat_lr_theme";
    const isBfapFsc = slice.placement === "bfap_fsc_extra";
    const isBfapAptitude = slice.placement === "bfap_aptitude";
    const hasFineTopics = isBfapFsc || isBfapAptitude;
    if (
      isLrTheme &&
      (slice.subject !== "Logical Reasoning" || lrTitles[slice.topic] !== slice.unitId)
    ) {
      errors.push(
        `${slice.keyPrefix}: ${slice.subject}/${slice.topic} is not a verbatim NUMS-2026 TOS §6 National-MDCAT theme title for ${slice.unitId}`,
      );
    }
    if (hasFineTopics && (!Array.isArray(slice.topics) || slice.topics.length === 0)) {
      errors.push(`${slice.keyPrefix}: BFAP placement requires an explicit non-empty fine-topics list`);
    }
    if (isBfapFsc) {
      const chapter = BFAP_FSC_EXTRA_CHAPTERS[slice.chapterId];
      const numsArea = NUMS_CONTENT_AREAS.find((a) => a.id === slice.numsAreaId);
      if (!chapter || chapter.subject !== slice.subject) {
        errors.push(`${slice.keyPrefix}: unknown or wrong-subject BFAP FSc chapter ${slice.chapterId}`);
      }
      if (!numsArea || !(numsArea.fsc_chapter_ids ?? []).includes(slice.chapterId)) {
        errors.push(`${slice.keyPrefix}: ${slice.chapterId} is not an official FSc chapter for NUMS area ${slice.numsAreaId}`);
      }
    }
    if (isBfapAptitude && !["Quantitative", "Verbal"].includes(slice.subject)) {
      errors.push(`${slice.keyPrefix}: BFAP aptitude placement is restricted to Quantitative/Verbal, got ${slice.subject}`);
    }
    for (const q of sliceRows) {
      const id = q.key ?? "(missing key)";
      if (!q.key || seenKeys.has(q.key) || outsideByKey.has(q.key)) {
        errors.push(`${id}: key missing or collides with an existing row (${outsideByKey.get(q.key)?.key ?? "in-batch"})`);
      }
      seenKeys.add(q.key);
      if (!isCompleteKeyedRow(q)) {
        errors.push(`${id}: needs non-empty stem, four distinct non-empty options and an A–D key`);
        continue;
      }
      keyDist[q.correct_answer]++;
      if (!optionLetter(q, q.correct_answer)?.trim()) errors.push(`${id}: keyed option is empty`);
      if (typeof q.explanation !== "string" || q.explanation.trim().length < 40) {
        errors.push(`${id}: worked rationale must be at least 40 characters`);
      }
      if (q.pastPaper) errors.push(`${id}: original item must not carry a pastPaper tag`);
      if (FORBIDDEN_SOURCE.test(String(q.source ?? ""))) errors.push(`${id}: forbidden third-party source ${q.source}`);
      const topicOk = hasFineTopics
        ? Array.isArray(slice.topics) && slice.topics.includes(q.topic)
        : q.topic === slice.topic;
      if (q.subject !== slice.subject || !topicOk) {
        errors.push(`${id}: expected ${slice.subject} / ${hasFineTopics ? "a declared fine topic" : slice.topic}, got ${q.subject} / ${q.topic}`);
      }
      if (isLrTheme) {
        const mapping = lookup(q.subject, q.topic);
        const themeUnit = lrUnitFor(q.key, q.topic);
        if (themeUnit !== slice.unitId) {
          errors.push(`${id}: lib/lr-themes.ts must place ${q.topic} to ${slice.unitId}, got ${themeUnit}`);
        }
        // PMDC-2025 verbatim 5.x headings are still untranscribed: never let an LR batch
        // pretend the PMDC registry itself is a verbatim high-confidence map.
        if (!mapping || mapping.disposition !== "review" || mapping.unit_id !== slice.unitId) {
          errors.push(`${id}: PMDC-PDF-pending LR registry entry must stay review:${slice.unitId}, got ${mapping?.disposition}:${mapping?.unit_id}`);
        }
      } else if (isBfapFsc) {
        const target = scienceTarget(q.subject, q.topic, q.key);
        if (target !== slice.chapterId) {
          errors.push(`${id}: BFAP science router must place ${q.topic} in ${slice.chapterId}, got ${target}`);
        }
      } else if (isBfapAptitude) {
        const sections = drillFor([{ subject: q.subject, topic: q.topic }])[q.subject] ?? [];
        if (!sections.some((s) => s.name === slice.section)) {
          errors.push(`${id}: BFAP drill must place ${q.topic} in ${slice.section}, got ${sections.map((s) => s.name).join(", ") || "unplaced"}`);
        }
      } else {
        const mapping = lookup(q.subject, q.topic);
        if (!mapping || mapping.disposition !== "map" || mapping.unit_id !== slice.unitId || mapping.confidence !== "high") {
          errors.push(`${id}: crosswalk must map high-confidence to ${slice.unitId}, got ${mapping?.disposition}:${mapping?.unit_id}`);
        }
      }
      const stemNorm = normText(q.question_text);
      const stemTokens = tokenSet(q.question_text);
      for (const prior of outside) {
        if (!prior?.question_text) continue;
        if (normText(prior.question_text) === stemNorm) {
          errors.push(`${id}: exact stem duplicate of ${prior.key ?? "existing row"}`);
          break;
        }
        if (isNearDuplicateTokens(stemTokens, tokenSet(prior.question_text))) {
          errors.push(`${id}: near-duplicate stem (Jaccard >= 0.80 or >= 90% containment) of ${prior.key ?? "existing row"}`);
          break;
        }
      }
    }
    const counts = Object.values(keyDist);
    if (Math.max(...counts) - Math.min(...counts) > 1) {
      errors.push(`${slice.keyPrefix}: unbalanced answer keys ${JSON.stringify(keyDist)} (max-min must be <= 1)`);
    }
    sliceSummaries.push({
      keyPrefix: slice.keyPrefix,
      unitId: slice.unitId ?? null,
      ...(slice.chapterId ? { chapterId: slice.chapterId, numsAreaId: slice.numsAreaId } : {}),
      ...(slice.section ? { section: slice.section } : {}),
      count: sliceRows.length,
      keyDistribution: keyDist,
      difficulties: sliceRows.reduce((m, q) => ((m[q.difficulty ?? "unset"] = (m[q.difficulty ?? "unset"] ?? 0) + 1), m), {}),
    });
  }

  return { errors, count: batchRows.length, slices: sliceSummaries };
}

/** Pure flashcard-deck + provenance gate (exported for negative-path unit tests). */
export function auditFlashcardDeck(task, decks, provenance, bankByKey, validUnitIds, notesSectionCount, verificationAudit = null) {
  const errors = [];
  const deck = decks.find((d) => d.id === task.deckId);
  if (!deck) return { errors: [`Deck ${task.deckId} not found in FLASHCARD_DECKS`] };
  if (task.subject && deck.subject !== task.subject) {
    errors.push(`${deck.id}: subject ${deck.subject} != declared ${task.subject}`);
  }
  const declaredUnits = task.unitIds == null ? null : new Set(task.unitIds);
  if (declaredUnits) {
    for (const unitId of declaredUnits) {
      if (!validUnitIds.has(unitId)) errors.push(`${deck.id}: task declares unknown PMDC unit ${unitId}`);
    }
  }
  const allowedNotes = task.allowedNotesSections ? new Set(task.allowedNotesSections) : null;
  const allowedPrefixes = task.allowedQuestionKeyPrefixes ?? null;
  const allowedKeys = task.allowedQuestionKeys ? new Set(task.allowedQuestionKeys) : null;
  const hasKeyAllowlist = Array.isArray(allowedPrefixes) || allowedKeys !== null;
  const rejectedAnchors = {
    ...(provenance?.rejectedAnchors ?? {}),
    ...(verificationAudit?.rejectedAnchors ?? {}),
  };
  if (task.verificationFile) {
    if (!verificationAudit) errors.push(`${deck.id}: missing verified-recall audit ${task.verificationFile}`);
    if (verificationAudit && verificationAudit.sourceBank !== "lib/nums-2025-paper.ts") {
      errors.push(`${deck.id}: verified-recall audit must bind to lib/nums-2025-paper.ts`);
    }
    const family = verificationAudit?.excludedOverlapFamily;
    const actualOverlap = [...bankByKey.keys()].filter((key) => key.startsWith("nums2025-keypdf-"));
    if (
      family?.prefix !== "nums2025-keypdf-" ||
      family.count !== actualOverlap.length ||
      !Array.isArray(family.keys) ||
      new Set(family.keys).size !== actualOverlap.length ||
      actualOverlap.some((key) => !family.keys.includes(key))
    ) {
      errors.push(`${deck.id}: NUMS audit must conservatively exclude the complete current keypdf overlap family`);
    }
    if (Object.keys(verificationAudit?.anchors ?? {}).some((key) => !key.startsWith("nums2025-solved-"))) {
      errors.push(`${deck.id}: verified NUMS allowlist may contain only non-overlapping solved anchors`);
    }
    if (!/shared fsc/i.test(`${deck.title} ${deck.description}`) || !/not an official NUMS paper or key/i.test(deck.description)) {
      errors.push(`${deck.id}: NUMS-informed deck must label itself shared FSc recall, never an official paper/key`);
    }
  }
  const expectedTests = task.expectedTests ?? null;
  const actualTests = deck.tests ? [...deck.tests] : null;
  if (JSON.stringify(actualTests) !== JSON.stringify(expectedTests)) {
    errors.push(`${deck.id}: tests ${JSON.stringify(actualTests)} != expected ${JSON.stringify(expectedTests)}`);
  }
  if (deck.cards.length !== task.targetCount) {
    errors.push(`${deck.id}: expected ${task.targetCount} cards, found ${deck.cards.length}`);
  }

  const allIds = decks.flatMap((d) => d.cards.map((c) => c.id));
  if (new Set(allIds).size !== allIds.length) errors.push("Duplicate card id across FLASHCARD_DECKS");
  const exactFronts = new Map();
  for (const d of decks) {
    for (const c of d.cards) {
      const nf = normText(c.front);
      if (exactFronts.has(nf)) errors.push(`${c.id}: exact duplicate front with ${exactFronts.get(nf)}`);
      else exactFronts.set(nf, c.id);
    }
  }

  const otherAudienceCards = decks
    .filter((d) => sameAudience(d, deck))
    .flatMap((d) => d.cards.map((c) => ({ id: c.id, tokens: tokenSet(c.front) })));
  const deckProvEntry = provenance?.decks?.[deck.id] ?? null;
  const deckProv = deckProvEntry?.cards ?? null;
  if (!deckProv) errors.push(`${deck.id}: missing provenance entry in ${task.provenanceFile}`);
  if (task.batchId && deckProvEntry && deckProvEntry.batchId !== task.batchId) {
    errors.push(`${deck.id}: provenance batchId ${deckProvEntry.batchId} != task batchId ${task.batchId}`);
  }
  if (task.requireAcademicReview && (typeof deckProvEntry?.academicReview !== "string" || deckProvEntry.academicReview.trim().length < 60)) {
    errors.push(`${deck.id}: missing substantive independent academicReview record`);
  }
  const provIds = new Set(Object.keys(deckProv ?? {}));
  const coveredUnits = new Set();
  let keyedDerived = 0;
  let conceptOnly = 0;

  for (const card of deck.cards) {
    if (!card.id.startsWith(task.idPrefix) || !/^[a-z0-9-]+$/.test(card.id)) {
      errors.push(`${card.id}: must match stable lowercase prefix ${task.idPrefix}`);
    }
    if (typeof card.front !== "string" || card.front.trim().length < 12) errors.push(`${card.id}: prompt too short`);
    if (typeof card.back !== "string" || card.back.trim().length < 15) errors.push(`${card.id}: answer too short`);
    const ft = tokenSet(card.front);
    for (const other of otherAudienceCards) {
      if (other.id === card.id) continue;
      if (jaccard(ft, other.tokens) >= 0.78) {
        errors.push(`${card.id}: same-audience near-duplicate prompt (Jaccard >= 0.78) with ${other.id}`);
        break;
      }
    }

    const p = deckProv?.[card.id];
    if (!p) {
      errors.push(`${card.id}: no provenance record`);
      continue;
    }
    provIds.delete(card.id);
    const provUnits = p.unitIds ?? [];
    const provNotes = p.notesSections ?? [];
    if (!Array.isArray(provUnits)) errors.push(`${card.id}: unitIds must be an array`);
    if (!Array.isArray(provNotes)) errors.push(`${card.id}: notesSections must be an array`);
    for (const unitId of Array.isArray(provUnits) ? provUnits : []) {
      if (!validUnitIds.has(unitId)) errors.push(`${card.id}: unknown PMDC unit ${unitId}`);
      if (declaredUnits && !declaredUnits.has(unitId)) errors.push(`${card.id}: unit ${unitId} is outside the task's declared units`);
      coveredUnits.add(unitId);
    }
    for (const sec of Array.isArray(provNotes) ? provNotes : []) {
      if (!Number.isInteger(sec) || sec < 1 || sec > notesSectionCount) {
        errors.push(`${card.id}: notes section ${sec} outside 1..${notesSectionCount}`);
      }
      if (allowedNotes && !allowedNotes.has(sec)) {
        errors.push(`${card.id}: notes section ${sec} is outside allowed clean sections ${[...allowedNotes].join(", ")}`);
      }
    }
    const provenanceText = JSON.stringify(p);
    if (/mcat-(biology|chemistry|physics)-notes/i.test(provenanceText)) {
      errors.push(`${card.id}: deep auto-converted mcat-*-notes source is forbidden`);
    }
    if (p.kind === "keyed_bank_item") {
      if (!Array.isArray(p.questionKeys) || p.questionKeys.length === 0) {
        errors.push(`${card.id}: keyed_bank_item needs questionKeys`);
        continue;
      }
      if (task.verificationFile && p.questionKeys.length !== 1) {
        errors.push(`${card.id}: verified-recall provenance must name exactly one memory-based anchor`);
      }
      keyedDerived++;
      for (const qk of p.questionKeys) {
        if (verificationAudit?.excludedOverlapFamily?.prefix && qk.startsWith(verificationAudit.excludedOverlapFamily.prefix)) {
          errors.push(`${card.id}: ${qk} belongs to the conservatively banned cross-source overlap/disagreement family`);
          continue;
        }
        if (UNKEYED_SCAN_PREFIX.test(qk)) {
          errors.push(`${card.id}: unkeyed scan transcription ${qk} can never back a card`);
          continue;
        }
        if (rejectedAnchors[qk]) {
          errors.push(`${card.id}: academically rejected anchor ${qk}: ${rejectedAnchors[qk]}`);
        }
        if (/^nums2025-/.test(qk) && !task.verificationFile) {
          errors.push(`${card.id}: NUMS memory-based anchor ${qk} requires a verified-recall audit`);
        }
        if (
          hasKeyAllowlist &&
          !(allowedPrefixes?.some((prefix) => qk.startsWith(prefix)) || allowedKeys?.has(qk))
        ) {
          errors.push(`${card.id}: question key ${qk} is outside the task's corroborated source allowlist`);
        }
        const row = bankByKey.get(qk);
        if (!row) {
          errors.push(`${card.id}: question key ${qk} not found in bundled banks`);
          continue;
        }
        if (!isCompleteKeyedRow(row)) {
          errors.push(`${card.id}: question ${qk} is unkeyed or incomplete — never derive recall cards from it`);
          continue;
        }
        if (row.subject && row.subject !== deck.subject) {
          errors.push(`${card.id}: anchor ${qk} subject ${row.subject} != deck subject ${deck.subject}`);
        }
        if (!task.verificationFile) continue;
        const check = verificationAudit?.anchors?.[qk];
        if (!check) {
          errors.push(`${card.id}: ${qk} is not in the independently verified NUMS anchor allowlist`);
          continue;
        }
        if (check.sourceLetter !== row.correct_answer) {
          errors.push(`${card.id}: ${qk} source letter drifted (${row.correct_answer} != audited ${check.sourceLetter})`);
        }
        if (normText(check.verifiedOption) !== normText(optionLetter(row, row.correct_answer))) {
          errors.push(`${card.id}: ${qk} printed correct option differs from the independently checked option`);
        }
        if (check.questionTextSha256 !== sha256(normText(row.question_text))) {
          errors.push(`${card.id}: ${qk} recall stem hash differs from the reviewed anchor`);
        }
        if (check.subject !== deck.subject) errors.push(`${card.id}: ${qk} audit subject ${check.subject} != ${deck.subject}`);
        const expectedUnits = [...(check.unitIds ?? [])].sort();
        const actualUnits = [...(Array.isArray(provUnits) ? provUnits : [])].sort();
        if (JSON.stringify(actualUnits) !== JSON.stringify(expectedUnits)) {
          errors.push(`${card.id}: ${qk} unitIds ${JSON.stringify(actualUnits)} != verified ${JSON.stringify(expectedUnits)}`);
        }
        if (typeof check.derivation !== "string" || check.derivation.trim().length < 60) {
          errors.push(`${card.id}: ${qk} needs a substantive independent academic derivation`);
        }
        if (normText(card.front) === normText(row.question_text) || isRecallStemReuse(card.front, row.question_text)) {
          errors.push(`${card.id}: prompt must rewrite the standard concept, not reproduce recall anchor ${qk}`);
        }
        if (!Array.isArray(check.corroboratingQuestionKeys)) {
          errors.push(`${card.id}: ${qk} audit needs an explicit corroboratingQuestionKeys array`);
          continue;
        }
        for (const ck of check.corroboratingQuestionKeys) {
          const corroborator = bankByKey.get(ck);
          if (ck === qk || /^nums2025-/.test(ck) || rejectedAnchors[ck]) {
            errors.push(`${card.id}: ${ck} is circular or rejected corroboration for ${qk}`);
          } else if (!corroborator || !isCompleteKeyedRow(corroborator)) {
            errors.push(`${card.id}: corroborating key ${ck} is missing, incomplete or unkeyed`);
          }
        }
      }
    } else if (p.kind === "concept") {
      conceptOnly++;
      if (task.verificationFile) errors.push(`${card.id}: verified-recall task requires one keyed memory-based anchor per card`);
      if (provUnits.length === 0 && provNotes.length === 0) {
        errors.push(`${card.id}: concept provenance needs unitIds or notesSections`);
      }
    } else {
      errors.push(`${card.id}: unknown provenance kind ${p.kind}`);
    }
  }
  for (const orphan of provIds) errors.push(`${deck.id}: provenance entry ${orphan} has no card`);
  if (declaredUnits) {
    for (const unitId of declaredUnits) {
      if (!coveredUnits.has(unitId)) errors.push(`${deck.id}: declared unit ${unitId} has no card-level provenance`);
    }
  }

  return {
    errors,
    deckId: deck.id,
    subject: deck.subject,
    count: deck.cards.length,
    tests: actualTests ?? "PMDC-family (MDCAT, NUMS & aligned boards)",
    keyedBankDerivedCards: keyedDerived,
    conceptCards: conceptOnly,
    verifiedRecallCards: task.verificationFile ? deck.cards.length : 0,
  };
}

export async function runContentQueueAudit({ root = ROOT } = {}) {
  const queueRaw = readFileSync(path.join(root, QUEUE_PATH), "utf8");
  const queue = JSON.parse(queueRaw);
  const errors = [];
  const validUnitIds = loadUnitIds();
  const allBundled = [...MDCAT_QUESTIONS, ...USAT_ELITE_BANK, ...NUMS_2025_PAPERS];
  const bankByKey = new Map();
  for (const row of allBundled) {
    const k = row.key ?? row.id;
    if (k) bankByKey.set(k, row);
  }

  const taskIds = new Set();
  for (const t of queue.tasks) {
    if (taskIds.has(t.id)) errors.push(`Duplicate queue task id ${t.id}`);
    taskIds.add(t.id);
    if (!queue.tracks[t.track]) errors.push(`${t.id}: unknown track ${t.track}`);
    if (!VALID_STATUSES.has(t.status)) errors.push(`${t.id}: invalid status ${t.status}`);
    if (t.status === "shipped" && !t.batchId) errors.push(`${t.id}: shipped task requires batchId`);
    if (t.status === "blocked_external" && !t.blocker) errors.push(`${t.id}: blocked task requires blocker`);
  }

  const inputHashes = {};
  const hashFile = (rel) => {
    const abs = path.join(root, rel);
    if (!existsSync(abs)) {
      errors.push(`Missing declared file ${rel}`);
      return;
    }
    inputHashes[rel] = sha256(readFileSync(abs));
  };
  hashFile(QUEUE_PATH);

  const shippedBatches = [];
  const provCache = new Map();
  const verificationCache = new Map();
  for (const task of queue.tasks.filter((t) => t.status === "shipped")) {
    if (task.kind === "mcq_batch") {
      hashFile(task.file);
      const mod = await import(pathToFileURL(path.join(root, task.file)).href);
      const res = auditMcqBatch(task, mod[task.exportName], allBundled);
      errors.push(...res.errors.map((e) => `${task.id}: ${e}`));
      shippedBatches.push({ taskId: task.id, batchId: task.batchId, kind: task.kind, count: res.count, slices: res.slices });
    } else if (task.kind === "flashcard_deck") {
      for (const rel of [
        "lib/flashcards/flashcards-gap-decks.ts",
        "lib/flashcards/flashcards-recall-decks.ts",
        "lib/flashcards/flashcards-data.ts",
        "lib/flashcards/deck-chapters.ts",
        "lib/mdcat.ts",
        "lib/usat-comprehensive-bank.ts",
        "lib/nums-2025-paper.ts",
        "lib/usat-notes.ts",
        task.provenanceFile,
      ]) hashFile(rel);
      if (!provCache.has(task.provenanceFile)) {
        provCache.set(task.provenanceFile, JSON.parse(readFileSync(path.join(root, task.provenanceFile), "utf8")));
      }
      if (task.verificationFile) {
        hashFile(task.verificationFile);
        if (!verificationCache.has(task.verificationFile)) {
          verificationCache.set(task.verificationFile, JSON.parse(readFileSync(path.join(root, task.verificationFile), "utf8")));
        }
      }
      const provenance = provCache.get(task.provenanceFile);
      const verificationAudit = task.verificationFile ? verificationCache.get(task.verificationFile) : null;
      const { errors: specErrors, specs } = flashcardDeckSpecs(task);
      errors.push(...specErrors.map((e) => `${task.id}: ${e}`));
      const usedVerifiedAnchors = [];
      for (const spec of specs) {
        const res = auditFlashcardDeck(
          spec,
          FLASHCARD_DECKS,
          provenance,
          bankByKey,
          validUnitIds,
          USAT_M_NOTES_SECTIONS.length,
          verificationAudit,
        );
        errors.push(...res.errors.map((e) => `${task.id}: ${e}`));
        if (task.verificationFile) {
          const deck = FLASHCARD_DECKS.find((d) => d.id === spec.deckId);
          for (const card of deck?.cards ?? []) {
            const keys = provenance?.decks?.[spec.deckId]?.cards?.[card.id]?.questionKeys;
            if (Array.isArray(keys) && keys.length === 1) usedVerifiedAnchors.push(keys[0]);
          }
        }
        if (res.deckId) {
          shippedBatches.push({
            taskId: task.id,
            batchId: task.batchId,
            kind: task.kind,
            deckId: res.deckId,
            ...(spec.multiDeck ? { taskTargetCount: spec.taskTargetCount } : {}),
            subject: res.subject,
            tests: res.tests,
            count: res.count,
            keyedBankDerivedCards: res.keyedBankDerivedCards,
            conceptCards: res.conceptCards,
            verifiedRecallCards: res.verifiedRecallCards,
          });
        }
      }
      if (task.verificationFile) {
        const allowed = new Set(Object.keys(verificationAudit?.anchors ?? {}));
        const used = new Set(usedVerifiedAnchors);
        if (used.size !== usedVerifiedAnchors.length) errors.push(`${task.id}: a verified NUMS anchor is reused across cards`);
        if (allowed.size !== task.targetCount || used.size !== task.targetCount || [...allowed].some((key) => !used.has(key))) {
          errors.push(`${task.id}: verified NUMS anchors and shipped cards must be an exact one-to-one ${task.targetCount}-card set`);
        }
      }
    } else {
      errors.push(`${task.id}: shipped kind ${task.kind} has no automated verifier`);
    }
  }

  const trackRank = (t) => queue.tracks[t.track]?.rank ?? 99;
  const nextActions = queue.tasks
    .map((t, idx) => ({ t, idx }))
    .filter(({ t }) => t.status === "ready_to_author")
    .sort((a, b) => trackRank(a.t) - trackRank(b.t) || a.idx - b.idx)
    .map(({ t }) => ({
      id: t.id,
      track: t.track,
      kind: t.kind,
      title: t.title,
      target: t.plannedDeckId ?? t.plannedFile ?? null,
      crosswalkPreview: (t.slices ?? []).map((s) => {
        if (s.placement === "bfap_fsc_extra") {
          return `${s.subject}/${(s.topics ?? []).length} fine topics -> ${s.chapterId} + NUMS ${s.numsAreaId}`;
        }
        if (s.placement === "bfap_aptitude") {
          return `${s.subject}/${(s.topics ?? []).length} fine topics -> BFAP ${s.section}`;
        }
        const m = lookupPmdcLabel(s.subject, s.topic);
        return `${s.subject}/${s.topic} -> ${m?.disposition}:${m?.unit_id} (${m?.confidence})`;
      }),
      prerequisite: t.prerequisite ?? null,
    }));

  const blocked = queue.tasks
    .filter((t) => t.status === "blocked_external")
    .sort((a, b) => trackRank(a) - trackRank(b))
    .map((t) => ({ id: t.id, track: t.track, title: t.title, blocker: t.blocker }));

  const byStatus = { shipped: 0, ready_to_author: 0, blocked_external: 0 };
  for (const t of queue.tasks) byStatus[t.status] = (byStatus[t.status] ?? 0) + 1;

  const report = {
    schema_version: 1,
    queueVersion: queue.queueVersion,
    queueSha256: sha256(queueRaw),
    totals: {
      tasks: queue.tasks.length,
      ...byStatus,
      shippedMcqs: shippedBatches.filter((b) => b.kind === "mcq_batch").reduce((n, b) => n + b.count, 0),
      shippedFlashcards: shippedBatches.filter((b) => b.kind === "flashcard_deck").reduce((n, b) => n + b.count, 0),
      verifiedRecallCards: shippedBatches.reduce((n, b) => n + (b.verifiedRecallCards ?? 0), 0),
      flashcardDecksTotal: FLASHCARD_DECKS.length,
      flashcardCardsTotal: FLASHCARD_DECKS.reduce((n, d) => n + d.cards.length, 0),
    },
    shippedBatches,
    nextActions,
    blocked,
    inputHashes: Object.fromEntries(Object.entries(inputHashes).sort(([a], [b]) => a.localeCompare(b))),
  };

  return { report, errors, queue };
}

async function main() {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const nextOnly = args.includes("--next");
  const outIdx = args.indexOf("--out-dir");
  const outPath = outIdx >= 0 ? path.join(args[outIdx + 1], REPORT_NAME) : path.join(ROOT, DEFAULT_REPORT);

  const { report, errors } = await runContentQueueAudit();
  if (errors.length > 0) {
    console.error(`CONTENT_QUEUE_FAIL (${errors.length} error${errors.length === 1 ? "" : "s"})`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exitCode = 1;
    return;
  }

  if (nextOnly) {
    console.log(`Content queue ${report.queueVersion}: ${report.totals.shipped} shipped · ${report.totals.ready_to_author} ready · ${report.totals.blocked_external} blocked`);
    console.log(`Shipped & verified: ${report.totals.shippedMcqs} new MCQs · ${report.totals.shippedFlashcards} new flashcards (site total ${report.totals.flashcardCardsTotal} cards / ${report.totals.flashcardDecksTotal} decks)`);
    console.log("\nNext actionable batches (MDCAT -> NUMS -> HEC):");
    report.nextActions.forEach((a, i) => {
      console.log(`  ${i + 1}. [${a.track.toUpperCase()}] ${a.id} — ${a.title}`);
      if (a.target) console.log(`     target: ${a.target}`);
      for (const line of a.crosswalkPreview) console.log(`     crosswalk: ${line}`);
      if (a.prerequisite) console.log(`     note: ${a.prerequisite}`);
    });
    console.log("\nBlocked on external input (kept explicit, never fabricated):");
    for (const b of report.blocked) console.log(`  - [${b.track.toUpperCase()}] ${b.id}: ${b.blocker}`);
    return;
  }

  const serialized = `${JSON.stringify(report, null, 2)}\n`;
  if (check) {
    if (!existsSync(outPath) || readFileSync(outPath, "utf8") !== serialized) {
      console.error(`CONTENT_REPORT_STALE: run node scripts/content-batch-runner.mjs to refresh ${path.relative(ROOT, outPath)}`);
      process.exitCode = 1;
      return;
    }
  } else {
    mkdirSync(path.dirname(outPath), { recursive: true });
    writeFileSync(outPath, serialized, "utf8");
  }
  console.log(`CONTENT_QUEUE_OK tasks=${report.totals.tasks} shipped=${report.totals.shipped} mcqs=+${report.totals.shippedMcqs} cards=+${report.totals.shippedFlashcards} ready=${report.totals.ready_to_author} blocked=${report.totals.blocked_external}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
