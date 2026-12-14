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

function sameAudience(deckA, deckB) {
  const a = deckA.tests ?? ["__PMDC_FAMILY__"];
  const b = deckB.tests ?? ["__PMDC_FAMILY__"];
  return a.some((t) => b.includes(t));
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
export function auditFlashcardDeck(task, decks, provenance, bankByKey, validUnitIds, notesSectionCount) {
  const errors = [];
  const deck = decks.find((d) => d.id === task.deckId);
  if (!deck) return { errors: [`Deck ${task.deckId} not found in FLASHCARD_DECKS`] };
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
    .filter((d) => d.id !== deck.id && sameAudience(d, deck))
    .flatMap((d) => d.cards.map((c) => ({ id: c.id, tokens: tokenSet(c.front) })));
  const deckProv = provenance?.decks?.[deck.id]?.cards ?? null;
  if (!deckProv) errors.push(`${deck.id}: missing provenance entry in ${task.provenanceFile}`);
  const provIds = new Set(Object.keys(deckProv ?? {}));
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
    for (const unitId of p.unitIds ?? []) {
      if (!validUnitIds.has(unitId)) errors.push(`${card.id}: unknown PMDC unit ${unitId}`);
    }
    for (const sec of p.notesSections ?? []) {
      if (!Number.isInteger(sec) || sec < 1 || sec > notesSectionCount) {
        errors.push(`${card.id}: notes section ${sec} outside 1..${notesSectionCount}`);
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
      keyedDerived++;
      for (const qk of p.questionKeys) {
        if (UNKEYED_SCAN_PREFIX.test(qk)) {
          errors.push(`${card.id}: unkeyed scan transcription ${qk} can never back a card`);
          continue;
        }
        const row = bankByKey.get(qk);
        if (!row) {
          errors.push(`${card.id}: question key ${qk} not found in bundled banks`);
        } else if (!isCompleteKeyedRow(row)) {
          errors.push(`${card.id}: question ${qk} is unkeyed or incomplete — never derive recall cards from it`);
        }
      }
    } else if (p.kind === "concept") {
      conceptOnly++;
      if ((!p.unitIds || p.unitIds.length === 0) && (!p.notesSections || p.notesSections.length === 0)) {
        errors.push(`${card.id}: concept provenance needs unitIds or notesSections`);
      }
    } else {
      errors.push(`${card.id}: unknown provenance kind ${p.kind}`);
    }
  }
  for (const orphan of provIds) errors.push(`${deck.id}: provenance entry ${orphan} has no card`);

  return {
    errors,
    deckId: deck.id,
    count: deck.cards.length,
    tests: actualTests ?? "PMDC-family (MDCAT, NUMS & aligned boards)",
    keyedBankDerivedCards: keyedDerived,
    conceptCards: conceptOnly,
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
  for (const task of queue.tasks.filter((t) => t.status === "shipped")) {
    if (task.kind === "mcq_batch") {
      hashFile(task.file);
      const mod = await import(pathToFileURL(path.join(root, task.file)).href);
      const res = auditMcqBatch(task, mod[task.exportName], allBundled);
      errors.push(...res.errors.map((e) => `${task.id}: ${e}`));
      shippedBatches.push({ taskId: task.id, batchId: task.batchId, kind: task.kind, count: res.count, slices: res.slices });
    } else if (task.kind === "flashcard_deck") {
      hashFile("lib/flashcards/flashcards-gap-decks.ts");
      hashFile("lib/flashcards/flashcards-data.ts");
      hashFile(task.provenanceFile);
      if (!provCache.has(task.provenanceFile)) {
        provCache.set(task.provenanceFile, JSON.parse(readFileSync(path.join(root, task.provenanceFile), "utf8")));
      }
      const res = auditFlashcardDeck(
        task,
        FLASHCARD_DECKS,
        provCache.get(task.provenanceFile),
        bankByKey,
        validUnitIds,
        USAT_M_NOTES_SECTIONS.length,
      );
      errors.push(...res.errors.map((e) => `${task.id}: ${e}`));
      if (res.deckId) {
        shippedBatches.push({
          taskId: task.id,
          batchId: task.batchId,
          kind: task.kind,
          deckId: res.deckId,
          tests: res.tests,
          count: res.count,
          keyedBankDerivedCards: res.keyedBankDerivedCards,
          conceptCards: res.conceptCards,
        });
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
