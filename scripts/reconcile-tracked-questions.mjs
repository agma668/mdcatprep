#!/usr/bin/env node
/**
 * READ-ONLY TRACKED-CORPUS RECONCILIATION & DRY-RUN PLACEMENT (Phase 0/1/2 proposal pass).
 *
 * Run:    node scripts/reconcile-tracked-questions.mjs            # writes metadata-only audit outputs
 * Check:  node scripts/reconcile-tracked-questions.mjs --check    # same analysis + invariants, writes nothing
 * Test:   node --test scripts/reconcile-tracked-questions.test.mjs
 *
 * What it does:
 *  - Accounts for EVERY tracked file under knowledge-base/questions/**, the three merged runtime
 *    banks (Topicals / Founder / Pipeline), the hand-written MDCAT bank, content/mdcat/mcqs,
 *    content/mdcat/past-papers, and content/_index.json.
 *  - Proposes subject -> PMDC-2025 primary unit -> primary topic (via the single canonical registry
 *    data/question-bank/pmdc-2025-units.json) with disposition, confidence, evidence, key status,
 *    structural flags, rights gate and visibility gate for each parsed occurrence.
 *  - Reconciles mdcat_question_bank.json / CSV / MDCAT_Practice_Questions.md against the four
 *    structured *_mcquniverse*.md files and against all three runtime banks.
 *  - Finds exact content duplicates (NFKC stem + unordered sign-safe options + correct option TEXT),
 *    trailing-page-number duplicate candidates, same-stem/different-option groups, near-duplicates
 *    (token Jaccard >= 0.85 within subject+unit, rare-token blocked), and option-set key conflicts
 *    (separating option-reshuffle letter changes from real answer-text disagreements).
 *
 * What it NEVER does:
 *  - Never edits, paraphrases, re-keys, reshuffles, deletes or regenerates any question or bank.
 *  - Never writes to lib/, content/, knowledge-base/, or Supabase. Outputs go only to --out-dir
 *    (default data/question-bank/audits) and contain IDs, line locators, counts and SHA-256
 *    fingerprints — not rewritten question payloads.
 *  - Verifies every input file's SHA-256 before and after the run so a read-only violation fails.
 */

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TOPICALS_BANK } from "../lib/topicals-bank.ts";
import { FOUNDER_BANK } from "../lib/founder-bank.ts";
import { PIPELINE_BANK } from "../lib/pipeline-bank.ts";
import { MDCAT_QUESTIONS } from "../lib/mdcat.ts";
import {
  singleLeafTopicForMapping,
  taxonomyChapterForTopic,
} from "../lib/mdcat-topics.ts";
import {
  PMDC_UNITS,
  lookupPmdcLabel,
  normalizeChapterLabel,
} from "../lib/pmdc-curriculum.ts";
import {
  PUBLIC_TOPICALS_MANIFEST,
  classifyTopicalRowForPublic,
  hasEncodingDamage,
  hasIncompleteOptions,
  isSetChapter,
  isTextPlaced,
  isUnclassifiedBucket,
  resolveChapter,
  topicalOrigin,
} from "../lib/topicals.ts";
import {
  auditQuestionBank,
  normalizeOptionText,
} from "../lib/question-bank-audit.ts";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KB_DIR = path.join(ROOT, "knowledge-base/questions");
const DEFAULT_OUT_DIR = path.join(ROOT, "data/question-bank/audits");

const SUBSCRIPT = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9" };
const LETTERS = ["A", "B", "C", "D", "E"];

export function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}
export function sha16(value) {
  return sha256(value).slice(0, 16);
}

/** Unicode stem key for cross-format scrape matching (NFKC + subscripts + letters/digits). */
export function stemKey(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .replace(/[₀-₉]/g, (c) => SUBSCRIPT[c] ?? c)
    .replace(/\\\(([A-Za-z0-9])\)/g, "$1")
    .replace(/\\([_*#])/g, "$1")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Conservative option key: signs (+/-), inequalities, radicals and punctuation preserved. */
export function optionKey(value) {
  return normalizeOptionText(value);
}

export function answerIndex(letter) {
  return typeof letter === "string" ? "ABCD".indexOf(letter.trim().toUpperCase()) : -1;
}

export function correctOptionOf(options, letter) {
  const idx = answerIndex(letter);
  return idx >= 0 && idx < options.length ? (options[idx] ?? "") : "";
}

export function exactContentKey({ subject, stem, options, correctText }) {
  const opts = options.map(optionKey);
  if (!stemKey(stem) || !opts.every(Boolean)) return null;
  return JSON.stringify([
    subject,
    stemKey(stem),
    opts.slice().sort(),
    correctText ? optionKey(correctText) : null,
  ]);
}

export function optionSetKey({ subject, stem, options }) {
  const opts = options.map(optionKey);
  if (!stemKey(stem) || !opts.every(Boolean)) return null;
  return JSON.stringify([subject, stemKey(stem), opts.slice().sort()]);
}

/**
 * Detects a trailing PDF page number glued onto one option (e.g. "…electrons 37" vs "…electrons").
 * Requires an alphabetic base so a numeric answer like "37" never becomes "" or "3".
 */
export function trailingPageNumberMatch(rawOptionsA, rawOptionsB) {
  const diffs = [];
  for (let i = 0; i < 4; i++) {
    const a = String(rawOptionsA[i] ?? "").normalize("NFKC").trim();
    const b = String(rawOptionsB[i] ?? "").normalize("NFKC").trim();
    if (optionKey(a) === optionKey(b)) continue;
    const strip = (s) => s.replace(/\s+(\d{1,3})\s*$/, "");
    const aBase = strip(a);
    const bBase = strip(b);
    const paired =
      (a !== aBase && /[\p{L}]/u.test(aBase) && optionKey(aBase) === optionKey(b)) ||
      (b !== bBase && /[\p{L}]/u.test(bBase) && optionKey(bBase) === optionKey(a));
    if (!paired) return null;
    diffs.push({ slot: LETTERS[i], with_suffix: a !== aBase ? a : b, clean: a !== aBase ? b : a });
  }
  return diffs.length > 0 ? diffs : null;
}

function listFilesRecursive(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFilesRecursive(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function rel(file) {
  return path.relative(ROOT, file).split(path.sep).join("/");
}

// ── Parsers (pure, exported for unit tests) ──────────────────────────────────

export function parseStructuredMcqUniverse(text, subject, file = "fixture.md") {
  const lines = text.split(/\r?\n/);
  let chapter = null;
  const records = [];
  let cur = null;
  const push = () => {
    if (!cur) return;
    cur.complete = cur.options.length === 4 && cur.options.every((o) => optionKey(o)) && !!cur.answer;
    cur.marked_vs_answer_mismatch = !!(cur.marked && cur.answer && cur.marked !== cur.answer);
    records.push(cur);
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      push();
      cur = null;
      chapter = h2[1].trim();
      continue;
    }
    const qm = line.match(/^###\s+Q(\d+)[.:]?\s*(.*)$/);
    if (qm) {
      push();
      cur = {
        id: `${file}#Q${qm[1]}`,
        file,
        line: i + 1,
        subject,
        chapter,
        num: Number(qm[1]),
        stem: qm[2].trim(),
        options: [],
        answer: null,
        marked: null,
        explanation: "",
      };
      continue;
    }
    if (!cur) continue;
    // Accepts both "A. text" and "A.) text" (the earlier scraper missed "A.)" rows).
    const om = line.match(/^([A-D])[.)]+\s*(.*)$/);
    if (om && cur.options.length < 4) {
      if (/\*\*\(answer\)\*\*/i.test(om[2])) cur.marked = LETTERS[cur.options.length];
      cur.options.push(om[2].replace(/\s*\*\*\(answer\)\*\*\s*/i, "").trim());
      continue;
    }
    const am = line.match(/^\*\*Answer:\s*([A-D])\*\*(?:\s*[—–-]\s*(.*))?$/i);
    if (am) {
      cur.answer = am[1].toUpperCase();
      cur.explanation = (am[2] || "").trim();
      continue;
    }
    if (cur.options.length === 0 && !cur.answer && line) cur.stem += ` ${line}`;
    else if (cur.answer && line) cur.explanation += `${cur.explanation ? " " : ""}${line}`;
  }
  push();
  return records;
}

export function parseRfc4180Csv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += ch;
      continue;
    }
    if (ch === '"') inQuotes = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== "" || row.length) {
    row.push(field);
    if (row.some((c) => c !== "")) rows.push(row);
  }
  return rows;
}

/** Quote-aware parser for new_mcqs_for_sheet.tsv (mixed tabs/spaces between quoted A–E fields). */
export function parseQuotedSheetRows(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const parseLine = (line) =>
    [...line.matchAll(/"((?:[^"]|"")*)"/g)].map((m) => m[1].replace(/""/g, '"'));
  const header = lines.length ? lines[0].split("\t").map((h) => h.trim()) : [];
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const fields = parseLine(lines[i]);
    if (fields.length < 8) {
      rows.push({ line: i + 1, malformed: true, fieldCount: fields.length });
      continue;
    }
    const options = fields.slice(0, 5);
    const rest = fields.slice(5);
    const ansIdx = rest.findIndex((f, idx) => idx >= 1 && /^[A-E]$/.test(f.trim()));
    if (ansIdx < 1 || ansIdx + 1 >= rest.length) {
      rows.push({ line: i + 1, malformed: true, fieldCount: fields.length });
      continue;
    }
    rows.push({
      line: i + 1,
      malformed: false,
      questionNumber: ansIdx === 2 ? rest[0] : null,
      options,
      stem: rest[ansIdx - 1],
      answer: rest[ansIdx].trim(),
      explanation: rest.slice(ansIdx + 1).join(" ").trim(),
    });
  }
  return { header, rows };
}

/** Numbered A–D(/E) page dumps: DONE_*_PYQs / Dawar / ARK UHS unit-wise text. */
export function parseNumberedPageDump(text, { subject = null, year = null, file = "" } = {}) {
  const lines = text.split(/\r?\n/);
  const records = [];
  let page = null;
  let cur = null;
  let sectionSubject = subject;
  const push = () => {
    if (!cur) return;
    cur.stem = cur.stemParts.join(" ").replace(/\s+/g, " ").trim();
    delete cur.stemParts;
    cur.optionCount = cur.options.filter((o) => optionKey(o)).length;
    records.push(cur);
  };
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    const pm = line.match(/^===\s*PAGE\s+(\d+)\s*===/i);
    if (pm) {
      page = Number(pm[1]);
      continue;
    }
    if (!sectionSubject) {
      const sm = line.match(/^(BIOLOGY|CHEMISTRY|PHYSICS|ENGLISH)\b/i);
      if (sm) sectionSubject = sm[1][0] + sm[1].slice(1).toLowerCase();
    }
    const qm = line.match(/^(\d{1,3})[.)]\s+(.+)$/);
    const om = line.match(/^([A-E])[.)]\s+(.+)$/);
    const km = line.match(/^(?:Ans(?:wer)?|Key|Correct\s*Answer)\s*[:.-]\s*([A-E])\b/i);
    if (qm && (!om || Number(qm[1]) > 5) && (!cur || cur.options.filter(Boolean).length >= 2 || qm[1] === "1")) {
      // Multi-line stems can start with a year/number; only treat as a new item when plausible.
      if (cur && cur.options.filter(Boolean).length === 0 && cur.stemParts.length > 0 && Number(qm[1]) !== cur.num + 1 && qm[1] !== "1") {
        cur.stemParts.push(line);
        continue;
      }
      push();
      cur = {
        id: `${file}#L${i + 1}`,
        file,
        line: i + 1,
        page,
        subject: sectionSubject,
        year,
        num: Number(qm[1]),
        stemParts: [qm[2]],
        options: [],
        answer: null,
        inlineOptions: /\b[A-D][.)]\s+\S/.test(qm[2]),
      };
      continue;
    }
    if (!cur) continue;
    if (om && cur.options.length < 5) {
      cur.options.push(om[2].replace(/\s+/g, " ").trim());
      if (/✓|\*/.test(raw) && !cur.answer) cur.answer = LETTERS[cur.options.length - 1];
      continue;
    }
    if (km) {
      cur.answer = km[1].toUpperCase();
      continue;
    }
    if (cur.options.length > 0 && cur.options.length < 5 && line && !/^page\s+\d+/i.test(line)) {
      cur.options[cur.options.length - 1] += ` ${line}`;
    } else if (cur.options.length === 0 && line) {
      cur.stemParts.push(line);
    }
  }
  push();
  return records;
}

/** Haziq / Antigravity Markdown compilations (**Qn.** with "- A." options or table options). */
export function parseHaziqMarkdown(text, file = "fixture.md") {
  const lines = text.split(/\r?\n/);
  const records = [];
  let subject = null;
  let section = null;
  let sectionFormat = "mcq";
  let cur = null;
  let qMarkerCount = 0;
  let uncategorized = false;
  let inNonQuestionMatter = false;
  let skippedNonQuestionMarkers = 0;
  let paperMarker = null;
  const DIVIDER_SUBJECTS = new Map([
    ["BIOLOGY", "Biology"],
    ["CHEMISTRY", "Chemistry"],
    ["PHYSICS", "Physics"],
    ["ENGLISH", "English"],
    ["LOGICAL REASONING", "Logical Reasoning"],
    ["MATHS REASONING", "Mathematics"],
    ["MATH REASONING", "Mathematics"],
    ["MATHEMATICS REASONING", "Mathematics"],
    ["MATHEMATICAL REASONING", "Mathematics"],
  ]);
  const PAPER_MARKERS = /^(?:TEST SERIES|PLEASE TURN OVER THE PAGE|END OF PAPER)$/i;
  const bannerSubject = (level, h) => {
    if (/Top Repeated|TABLE OF CONTENTS|\|/.test(h)) return null;
    // Word boundaries matter: "Biochemistry" must NOT match Chemistry; H3 subheadings never reset subject/section.
    if (level > 2 && !/━/.test(h)) return null;
    if (/\b(?:EXTRA\s+)?BIOLOGY\b/i.test(h) && !/\bCHEMISTRY\b|\bPHYSICS\b/i.test(h)) return "Biology";
    if (/\b(?:EXTRA\s+)?CHEMISTRY\b/i.test(h) && !/\bBIOLOGY\b|\bPHYSICS\b/i.test(h)) return "Chemistry";
    if (/\b(?:EXTRA\s+)?PHYSICS\b/i.test(h) && !/\bBIOLOGY\b|\bCHEMISTRY\b/i.test(h)) return "Physics";
    if (/\b(?:MATHEMATICS REASONING|MATH REASONING)\b/i.test(h)) return "Mathematics";
    if (/\bSCIENCE REASONING\b/i.test(h)) return "Logical Reasoning";
    if (/\bLOGICAL REASONING\b/i.test(h)) return "Logical Reasoning";
    return null;
  };
  const push = () => {
    if (!cur) return;
    cur.stem = cur.stem.replace(/\s+/g, " ").trim();
    cur.complete = !cur.recallNote && cur.options.length === 4 && cur.options.every((o) => optionKey(o));
    if (cur.options.length === 0 && !cur.tableOptions && cur.answer) {
      // Optionless short-answer blocks ("**Answer: O**" = blood group O, not an option letter).
      cur.freeTextAnswer = [cur.answer, cur.freeTextAnswer].filter(Boolean).join(" ").trim() || cur.answerNote;
      cur.answer = null;
    }
    records.push(cur);
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const hm = line.match(/^(#{1,4})\s+(.+)$/);
    if (hm) {
      const level = hm[1].length;
      const heading = hm[2].replace(/\s*\{#[^}]+\}\s*$/, "").trim();
      if (/FINAL STATISTICS|PATTERN ANALYSIS|KEY TAKEAWAY|^LEGEND\b|TABLE OF CONTENTS/i.test(heading)) {
        push();
        cur = null;
        inNonQuestionMatter = true;
        continue;
      }
      if (/UNCATEGORIZED/i.test(heading)) {
        // Never let uncategorized mixed blocks inherit the previous section's subject (e.g. Physics).
        push();
        cur = null;
        inNonQuestionMatter = false;
        uncategorized = true;
        subject = null;
        section = heading;
        sectionFormat = "mcq";
        continue;
      }
      inNonQuestionMatter = false;
      // 1) Explicit section codes take precedence over free-text words in the title.
      const code = heading.match(/^(BIO|CHEM|CHE|PHY|MATH|SCI)-(\d+)\s*[—–-]\s*(.+)$/i);
      if (code) {
        push();
        cur = null;
        const p = code[1].toUpperCase();
        const title = code[3].trim();
        sectionFormat = "mcq";
        uncategorized = false;
        if (p === "SCI") {
          const passage = title.match(/\b(Biology|Chemistry|Physics)\b.*\bPassages?\b/i);
          subject = passage ? passage[1][0].toUpperCase() + passage[1].slice(1).toLowerCase() : "Logical Reasoning";
          sectionFormat = passage ? "science_reasoning_passage" : "logical_reasoning";
        } else {
          subject = p === "BIO" ? "Biology" : p === "PHY" ? "Physics" : p.startsWith("CH") ? "Chemistry" : "Mathematics";
        }
        section = `${p}-${code[2]} ${title}`;
        continue;
      }
      // 2) Major subject banners set subject and clear the prior code (EXTRA blocks keep provenance note).
      const detected = bannerSubject(level, heading);
      if (detected && (detected !== subject || level === 1 || /━/.test(heading) || /^EXTRA\b/i.test(heading))) {
        push();
        cur = null;
        subject = detected;
        section = /^EXTRA\b/i.test(heading) ? heading : null;
        uncategorized = /^EXTRA\b/i.test(heading);
        sectionFormat = detected === "Logical Reasoning" ? "logical_reasoning" : "mcq";
        continue;
      }
      continue;
    }
    // Standalone all-caps subject dividers in Part 2 / embedded papers (allowlist avoids genotypes like IAIB).
    const plainCaps = line.replace(/^\*\*|\*\*$/g, "").trim();
    const dividerSubject = DIVIDER_SUBJECTS.get(plainCaps.toUpperCase());
    if (dividerSubject) {
      push();
      cur = null;
      inNonQuestionMatter = false;
      subject = dividerSubject;
      section = null;
      sectionFormat = dividerSubject === "Logical Reasoning" ? "logical_reasoning" : "mcq";
      uncategorized = true;
      continue;
    }
    if (PAPER_MARKERS.test(plainCaps)) {
      push();
      cur = null;
      paperMarker = plainCaps;
      if (!/^END OF PAPER$/i.test(plainCaps)) {
        // New embedded paper: never carry a prior paper's subject divider across the boundary.
        subject = null;
        section = null;
        uncategorized = true;
      }
      continue;
    }
    if (/^>\s*\*{0,2}NOTE:/i.test(line)) continue;
    if (inNonQuestionMatter) {
      if (/^(?:[🔥⭐]\s*)*\*\*Q\d+|^Q\d+[.)]/.test(line)) skippedNonQuestionMarkers += 1;
      continue;
    }
    const boldQ = line.match(/^((?:[🔥⭐]\s*)*)\*\*Q(\d+)[.:]*\*\*\s*(.*)$/);
    const bareQ = boldQ ? null : line.match(/^Q(\d+)[.)]\s*(.*)$/);
    if (boldQ || bareQ) {
      qMarkerCount += 1;
      push();
      const num = boldQ ? boldQ[2] : bareQ[1];
      const rawRest = boldQ ? boldQ[3] : bareQ[2];
      const inlineAns =
        rawRest.match(/^(.*?)\s*\*\*Answer:\*\*\s*(.+?)\s*\*\*(.*)$/i) ||
        rawRest.match(/^(.*?)\s*\*\*Answer:\s*([^*]+?)\*\*(.*)$/i) ||
        rawRest.match(/^(.*?)\s*\*\*Answer:\*\*\s*(.+?)\s*$/i);
      const rest = inlineAns ? inlineAns[1] : rawRest;
      const star = boldQ ? boldQ[1].includes("⭐") || rawRest.includes("⭐") : false;
      const years = [...rawRest.matchAll(/\[\s*((?:19|20)\d{2})\s*\]/g)].map((m) => m[1]);
      const stem = rest
        .replace(/[⭐🔥]/g, "")
        .replace(/\[\s*(?:19|20)\d{2}\s*\]/g, "")
        .replace(/\[\s*REPEATED[^\]]*\]/gi, "")
        .replace(/\[\s*(?:Official Sample|Past Paper)\s*\]/gi, "")
        .trim();
      cur = {
        id: `${file}#Q${num}@L${i + 1}`,
        file,
        line: i + 1,
        subject,
        section,
        format: sectionFormat,
        uncategorized,
        paperMarker,
        num: Number(num),
        stem,
        options: [],
        answer: null,
        freeTextAnswer: inlineAns ? `${inlineAns[2].trim()}${inlineAns[3]?.trim() ? ` ${inlineAns[3].trim()}` : ""}`.trim() : "",
        officialSample: star || /\[\s*Official Sample\s*\]/i.test(rawRest),
        years,
        diagram: /\[DIAGRAM\]|DIAGRAM-BASED|in the figure|in the diagram/i.test(rawRest),
        recallNote: Boolean(bareQ),
        tableOptions: false,
        answerNote: inlineAns ? (inlineAns[3] ?? "").trim() : "",
      };
      continue;
    }
    if (!cur) continue;
    const om = line.match(/^[-*]\s*\(?([A-E])[.)]\s*(.*)$/i);
    if (om && cur.options.length < 5) {
      cur.options.push(om[2].trim());
      continue;
    }
    const am = line.match(/^\*\*Answer:\s*([A-E])\*\*(.*)$/i) || line.match(/^Answer:\s*([A-E])\b(.*)$/i);
    if (am) {
      cur.answer = am[1].toUpperCase();
      cur.answerNote = am[2].trim();
      if (/\[DIAGRAM\]/i.test(am[2])) cur.diagram = true;
      if (/Official Sample/i.test(am[2])) cur.officialSample = true;
      continue;
    }
    const fm = line.match(/^\*\*Answer:\*\*\s*(.+)$/i) || line.match(/^\*\*Answer:\s*([^*]+)\*\*(.*)$/i) || line.match(/^Answer:\s*(\S.*)$/i);
    if (fm) {
      cur.freeTextAnswer = fm[1].replace(/\*\*/g, "").trim();
      cur.answerNote = (fm[2] ?? "").trim();
      if (/\[DIAGRAM|DIAGRAM-BASED/i.test(fm[1])) cur.diagram = true;
      if (/Official Sample/i.test(`${fm[1]} ${fm[2] ?? ""}`)) cur.officialSample = true;
      continue;
    }
    if (/^\|/.test(line)) {
      cur.tableOptions = true;
    } else if (cur.options.length === 0 && !cur.answer && line && line !== "---") {
      if (/\[DIAGRAM\]|DIAGRAM-BASED|in the figure|in the diagram/i.test(line)) cur.diagram = true;
      cur.stem += ` ${line}`;
    }
  }
  push();
  Object.defineProperty(records, "qMarkerCount", { value: qMarkerCount, enumerable: false });
  Object.defineProperty(records, "skippedNonQuestionMarkers", { value: skippedNonQuestionMarkers, enumerable: false });
  return records;
}

/**
 * ARK / Ali Raza UHS 2008–2016 unit-wise dump: `TEST - <SUBJECT>` banners, `Q.n` markers,
 * standalone year lines, two-column PDF options (A), C), B), D)), and per-unit `ANSWERS` tables
 * (`Q.1 / B / Q.7 / A ...`, with `X` for cancelled items). Answer-table rows are parsed separately
 * and joined back onto unambiguous (subject, unit, Q.n) questions; they are never counted as MCQs.
 */
export function parseArkUnitwiseDump(text, file = "ark.txt") {
  const lines = text.replace(/\u00AD/g, "").split(/\r?\n/);
  const records = [];
  const keyTables = new Map();
  let page = null;
  let subject = null;
  let unit = null;
  let year = null;
  let cur = null;
  let activeSlot = null;
  let questionMarkerCount = 0;
  let answerTableCount = 0;
  let answerKeyEntries = 0;
  let cancelledKeyEntries = 0;
  let inAnswers = false;
  let answersTableKey = null;
  let pendingKeyNum = null;
  let nonBlankSinceBoundary = 0;
  const boilerplate = /^(?:UHS,?\s*LAHORE|PAST PAPERS UNIT WISE MCQS|Ali Raza|ARK|MEDICAL COLLEGE APTITUDE|Page \d+ of \d+|20\d{2}-20\d{2}|Copyrights Protected.*)$/i;
  const push = () => {
    if (!cur) return;
    const opts = ["A", "B", "C", "D"].map((l) => (cur.slots[l] ?? []).join(" ").replace(/\s+/g, " ").trim());
    const joined = `${cur.stemParts.join(" ")} ${opts.join(" ")}`;
    records.push({
      id: `${file}#Q${cur.num}@L${cur.line}`,
      file,
      line: cur.line,
      page: cur.page,
      subject: cur.subject,
      unitHeading: cur.unit,
      year: cur.year,
      num: cur.num,
      stem: cur.stemParts.join(" ").replace(/\s+/g, " ").trim(),
      options: opts,
      answer: null,
      keySource: null,
      optionCount: opts.filter((o) => optionKey(o)).length,
      inlineOptions: false,
      flattenedNotationRisk: /\b10[+\-]?\d+\b|[a-z]\d[a-z0-9]*[+\-]\d|\bcm\d|\bm\d\b/i.test(joined),
    });
    cur = null;
    activeSlot = null;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const pm = line.match(/^===\s*PAGE\s+(\d+)\s*===/i);
    if (pm) {
      page = Number(pm[1]);
      nonBlankSinceBoundary = 0;
      continue;
    }
    if (!line || boilerplate.test(line)) continue;
    const tm = line.match(/^(?:MEDICAL COLLEGE APTITUDE\s*)?TEST\s*-\s*(PHYSICS|CHEMISTRY|BIOLOGY|ENGLISH)\b/i);
    if (tm) {
      push();
      nonBlankSinceBoundary = 0;
      inAnswers = false;
      pendingKeyNum = null;
      subject = tm[1][0].toUpperCase() + tm[1].slice(1).toLowerCase();
      unit = null;
      year = null;
      continue;
    }
    if (/^ANSWERS?(?:\s+KEY)?$/i.test(line)) {
      push();
      inAnswers = true;
      answerTableCount += 1;
      answersTableKey = `${subject}|${unit ?? ""}`;
      if (!keyTables.has(answersTableKey)) keyTables.set(answersTableKey, new Map());
      pendingKeyNum = null;
      continue;
    }
    if (inAnswers) {
      const kq = line.match(/^Q\.(\d+)$/);
      if (kq) {
        pendingKeyNum = Number(kq[1]);
        continue;
      }
      const ka = line.match(/^([A-DX])$/i);
      if (ka && pendingKeyNum !== null) {
        const table = keyTables.get(answersTableKey);
        const letter = ka[1].toUpperCase();
        const value = letter === "X" ? null : letter;
        if (table.has(pendingKeyNum) && table.get(pendingKeyNum) !== value) table.set(pendingKeyNum, "AMBIGUOUS");
        else table.set(pendingKeyNum, value);
        answerKeyEntries += 1;
        if (letter === "X") cancelledKeyEntries += 1;
        pendingKeyNum = null;
        continue;
      }
    }
    const ym = line.match(/^(20(?:0[89]|1[0-6]))$/);
    if (ym) {
      year = ym[1];
      continue;
    }
    // Unit titles contain letters/spacing only (optional "7A." prefix) and appear at unit boundaries,
    // never mid-question: excludes option fragments like "D) G0", "B) 1/2", "D) -3", "C6H5", "D) O".
    const um = line.match(/^((?:\d+[A-C]?\.\s+)?[A-Z][A-Z &',\-]{2,})$/);
    if (
      um &&
      (inAnswers || nonBlankSinceBoundary <= 3) &&
      !/^(?:UNIVERSITY OF|UNIT WISE PAST PAPERS|NO\.|UNIT NAME|MCQS?|ANSWERS?)$/.test(line)
    ) {
      push();
      inAnswers = false;
      pendingKeyNum = null;
      unit = line.replace(/\s+/g, " ").trim();
      nonBlankSinceBoundary = 0;
      continue;
    }
    if (inAnswers) {
      nonBlankSinceBoundary += 1;
      continue;
    }
    nonBlankSinceBoundary += 1;
    const qm = line.match(/^Q\.(\d+)\s*(.*)$/);
    if (qm) {
      questionMarkerCount += 1;
      push();
      cur = {
        num: Number(qm[1]),
        line: i + 1,
        page,
        subject,
        unit,
        year,
        stemParts: qm[2] ? [qm[2]] : [],
        slots: {},
      };
      activeSlot = null;
      continue;
    }
    if (!cur) continue;
    const om = line.match(/^([A-D])\)\s*(.*)$/);
    if (om && !cur.slots[om[1]]) {
      activeSlot = om[1];
      cur.slots[activeSlot] = om[2] ? [om[2]] : [];
      continue;
    }
    if (activeSlot) cur.slots[activeSlot].push(line);
    else cur.stemParts.push(line);
  }
  push();

  // Join printed unit answer tables only where Q.n is unambiguous within (subject, unit).
  const qNumCounts = new Map();
  for (const r of records) {
    const k = `${r.subject}|${r.unitHeading ?? ""}|${r.num}`;
    qNumCounts.set(k, (qNumCounts.get(k) ?? 0) + 1);
  }
  let joinedKeys = 0;
  let joinedCancelled = 0;
  let ambiguousJoinSkipped = 0;
  for (const r of records) {
    const tableKey = `${r.subject}|${r.unitHeading ?? ""}`;
    const table = keyTables.get(tableKey);
    if (!table || !table.has(r.num)) continue;
    const val = table.get(r.num);
    if (val === "AMBIGUOUS" || qNumCounts.get(`${tableKey}|${r.num}`) !== 1) {
      ambiguousJoinSkipped += 1;
      continue;
    }
    if (val === null) {
      joinedCancelled += 1;
      r.keySource = "ark_unit_answer_table_cancelled_X";
    } else {
      r.answer = val;
      r.keySource = "ark_unit_answer_table";
      joinedKeys += 1;
    }
  }
  Object.defineProperties(records, {
    qMarkerCount: { value: questionMarkerCount, enumerable: false },
    answerTableStats: {
      value: { answerTableCount, answerKeyEntries, cancelledKeyEntries, joinedKeys, joinedCancelled, ambiguousJoinSkipped },
      enumerable: false,
    },
  });
  return records;
}

/** Raw MCQUniverse page dumps (*_mcqs.txt): subject from H1, chapter from H2, stem candidates. */
export function parseMcqUniversePageDump(text, file = "fixture.txt") {
  const lines = text.split(/\r?\n/);
  const h1 = lines.map((l) => l.match(/^#\s+(.+)$/)?.[1]).find(Boolean) ?? "";
  const h2 = lines.map((l) => l.match(/^##\s+(.+)$/)?.[1]).find(Boolean) ?? "";
  const subjectMatch = h1.match(/\|\s*(Biology|Chemistry|Physics)(?:\s+MCQs)?\s*$/i);
  const subject = subjectMatch ? subjectMatch[1][0].toUpperCase() + subjectMatch[1].slice(1).toLowerCase() : null;
  const chapter = (h2 || h1)
    .replace(/^Most Important\s+/i, "")
    .replace(/^Over\s+\d+\s+/i, "")
    .replace(/\s+MCQs.*$/i, "")
    .trim();
  const startIdx = lines.findIndex((l) => /^##\s+/.test(l));
  const body = lines.slice(startIdx >= 0 ? startIdx + 1 : 0);
  const paragraphs = [];
  let buf = [];
  for (const line of body) {
    const t = line.trim();
    if (!t || /^---+$/.test(t)) {
      if (buf.length) paragraphs.push(buf.join(" "));
      buf = [];
      continue;
    }
    if (/^\[|^#|\[IMAGE:|Get all MCQs & Detailed Explanations|mcquniverse\.pk|^\*\*\[|^\*\*Share/i.test(t)) continue;
    buf.push(t);
  }
  if (buf.length) paragraphs.push(buf.join(" "));
  const nav = /want to look through some mcqs|upcoming tests|grammar tests|sign up|log\s*in|subscribe|visit our|leave a reply|related posts|post navigation|search for:|recent posts|categories|contact us|privacy policy|terms and condition|share this|whatsapp|facebook|twitter|telegram/i;
  const stems = [];
  let boldedAnswers = 0;
  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    if (nav.test(p) || p.length < 12) continue;
    const boldOnly = /^\*\*[^*]+\*\*$/.test(p);
    if (boldOnly) boldedAnswers++;
    if (/[?:]$/.test(p.replace(/\*\*/g, "").trim()) && !boldOnly) {
      stems.push({ lineHint: i + 1, stem: p.replace(/\*\*/g, "").trim(), hasBoldedOptionsNearby: boldOnly });
    }
  }
  return { file, h1, h2, subject, chapter, stemCandidates: stems, boldedAnswerLines: boldedAnswers };
}

// ── Taxonomy helpers (shared unit-verified seam in lib/mdcat-topics.ts) ──────

const singleLeafTopic = singleLeafTopicForMapping;
const topicToChapter = taxonomyChapterForTopic;

// ── Near-duplicate blocking (rare-token inverted index within subject+unit) ───

const STOPWORDS = new Set([
  "the", "and", "for", "are", "was", "were", "with", "from", "that", "this", "which", "following",
  "which", "what", "when", "where", "into", "have", "has", "had", "not", "correct", "incorrect",
  "true", "false", "statement", "statements", "about", "between", "most", "called", "known", "mcq",
  "select", "choose", "one", "two", "these", "those", "their", "there", "then", "than", "each",
]);

export function contentTokens(stem) {
  const toks = stemKey(stem).split(" ").filter((t) => t.length >= 3 && !STOPWORDS.has(t) && !/^\d+$/.test(t));
  return [...new Set(toks)];
}

export function jaccard(aSet, bSet) {
  const a = new Set(aSet);
  const b = new Set(bSet);
  if (!a.size && !b.size) return 1;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let inter = 0;
  for (const t of small) if (large.has(t)) inter += 1;
  const union = a.size + b.size - inter;
  return union > 0 ? inter / union : 0;
}

export function findNearDuplicatePairs(items, { threshold = 0.85, maxPairs = 5000 } = {}) {
  // items: [{ id, subject, bucket, stem, exactId }] — exactId collapses known exact/same-stem groups.
  const byGroup = new Map();
  for (const item of items) {
    const tokens = contentTokens(item.stem);
    if (tokens.length < 6) continue;
    const key = `${item.subject}|${item.bucket}`;
    if (!byGroup.has(key)) byGroup.set(key, []);
    byGroup.get(key).push({ ...item, tokens });
  }
  const pairs = [];
  let truncated = false;
  const seen = new Set();
  for (const group of byGroup.values()) {
    const df = new Map();
    for (const it of group) for (const t of it.tokens) df.set(t, (df.get(t) ?? 0) + 1);
    const postings = new Map();
    group.forEach((it, idx) => {
      const rare = it.tokens.slice().sort((a, b) => df.get(a) - df.get(b) || a.localeCompare(b)).slice(0, 3);
      for (const t of rare) {
        if (!postings.has(t)) postings.set(t, []);
        postings.get(t).push(idx);
      }
    });
    const candidates = new Set();
    group.forEach((it, i) => {
      const rare = it.tokens.slice().sort((a, b) => df.get(a) - df.get(b) || a.localeCompare(b)).slice(0, 3);
      for (const t of rare) {
        const list = postings.get(t) ?? [];
        if (list.length > 400) continue; // high-frequency domain word: skip to bound quadratic blowup
        for (const j of list) {
          if (j <= i) continue;
          candidates.add(i * (group.length + 1) + j);
        }
      }
    });
    for (const code of candidates) {
      const i = Math.floor(code / (group.length + 1));
      const j = code % (group.length + 1);
      const a = group[i];
      const b = group[j];
      if (a.exactId && a.exactId === b.exactId) continue;
      const minLen = Math.min(a.tokens.length, b.tokens.length);
      const maxLen = Math.max(a.tokens.length, b.tokens.length);
      if (minLen / maxLen < threshold) continue;
      const score = jaccard(a.tokens, b.tokens);
      if (!Number.isFinite(score) || score < threshold) continue;
      const pairKey = [a.id, b.id].sort().join("||");
      if (seen.has(pairKey)) continue;
      seen.add(pairKey);
      if (pairs.length >= maxPairs) {
        truncated = true;
        continue;
      }
      pairs.push({ a: a.id, b: b.id, subject: a.subject, bucket: a.bucket, jaccard: Number(score.toFixed(3)) });
    }
  }
  pairs.sort((x, y) => y.jaccard - x.jaccard || x.a.localeCompare(y.a));
  return { pairs, truncated, candidateGroups: byGroup.size };
}

// ── Source classification & rights policy ────────────────────────────────────

function kbFilePolicy(relPath, text) {
  const name = path.basename(relPath);
  if (name === "README.md" || name === "Past_Papers_Framework.md" || name === "Repeated_Questions_Report.md") {
    return { kind: "documentation_or_report", parser: "document", rights: "NOT_A_QUESTION_SOURCE", visibility: "REFERENCE_ONLY" };
  }
  if (/^MDCAT_UnitWise_PastPapers_2011_2016_ARK\.txt$/.test(name) || /Copyrights Protected.*ARK/i.test(text.slice(0, 60000))) {
    return {
      kind: "third_party_unitwise_compilation",
      parser: "ark_unitwise_dump",
      rights: "HOLD_FOR_RIGHTS",
      visibility: "HOLD_FOR_REVIEW",
      note: "UHS 2008–2016 unit-wise compilation catalogued by Ali Raza / ARK with 'Copyrights Protected MCAT Preparations 2017 – ARK'. Year/board are provenance, not chapters.",
    };
  }
  if (/^(Master_MCQ_Bank|Past_Papers_COMPLETE_Chapterwise|Additional_Past_Papers|Out_Of_PTB_Syllabus_MCQs)/.test(name)) {
    return {
      kind: "mixed_compilation_markdown",
      parser: "haziq_markdown",
      rights: "HOLD_FOR_RIGHTS",
      visibility: "HOLD_FOR_REVIEW",
      note: "Apr-2026 Haziq/Antigravity compilation mixing official samples, recreated 2012–2024 papers and 'Academy resources'; requires item-level provenance & rights check (academy brands are off-limits).",
    };
  }
  if (name === "new_mcqs_for_sheet.tsv") {
    return {
      kind: "five_option_sheet",
      parser: "quoted_sheet",
      rights: "HOLD_FOR_RIGHTS",
      visibility: "HOLD_FOR_QUALITY",
      note: "Five-option A–E LaTeX rows with explanations (includes mathematics); no subject/chapter/provenance column. Never drop option E or force into 4-option MDCAT schema.",
    };
  }
  if (name === "mdcat_question_bank_raw.json") {
    return {
      kind: "intermediate_scrape_json",
      parser: "raw_scrape_json",
      rights: "HOLD_FOR_RIGHTS",
      visibility: "HOLD_FOR_QUALITY",
      note: "Intermediate MCQUniverse scrape with subject:'?' and partial (often 2-option) lists; superseded where completed by mdcat_question_bank.json / structured MD.",
    };
  }
  if (name === "extracted_mcqs.json") {
    return {
      kind: "intermediate_index_json",
      parser: "extracted_index_json",
      rights: "HOLD_FOR_RIGHTS",
      visibility: "HOLD_FOR_QUALITY",
      note: "Optionless numbered index rows (num/text/answer/subject) with truncated stems; not ingest-ready.",
    };
  }
  if (/_mcquniverse.*\.md$/.test(name)) {
    return {
      kind: "structured_mcquniverse_markdown",
      parser: "structured_mcquniverse",
      rights: "HOLD_FOR_RIGHTS",
      visibility: "HOLD_FOR_REVIEW",
      note: "Structured MCQUniverse extraction; carries an all-D answer-slot artefact (do not ingest unshuffled) and unverified republication permission.",
    };
  }
  if (name === "mdcat_question_bank.json") {
    return { kind: "knowledge_base_json", parser: "kb_json", rights: "HOLD_FOR_RIGHTS", visibility: "HOLD_FOR_REVIEW", note: "3,594-row KB combining complete MCQs and optionless short_answer rows." };
  }
  if (name === "MDCAT_Practice_Questions.csv" || name === "MDCAT_Practice_Questions.md") {
    return { kind: "knowledge_base_export", parser: name.endsWith(".csv") ? "kb_csv" : "kb_markdown", rights: "HOLD_FOR_RIGHTS", visibility: "HOLD_FOR_REVIEW", note: "Export of the 3,594-row MCQUniverse KB; checked for parity against mdcat_question_bank.json." };
  }
  if (/^(?:DONE_.*|Chemistry_2023_PYQs)\.txt$/.test(name)) {
    return {
      kind: "numbered_pyq_page_dump",
      parser: "numbered_page_dump",
      rights: "HOLD_FOR_REVIEW",
      visibility: "HOLD_FOR_REVIEW",
      note: "Ingest input of scripts/ingest-topicals-v2.mjs; year labels follow filenames, yearless Dawar rows landed in Mixed Bank.",
    };
  }
  if (/_mcqs\.txt$/.test(name)) {
    return {
      kind: "mcquniverse_page_dump",
      parser: "mcquniverse_page_dump",
      rights: "HOLD_FOR_RIGHTS",
      visibility: "HOLD_FOR_QUALITY",
      note: "Raw MCQUniverse webpage export (stem/explanation pairs; some bolded answers, no A–D slots). Subject read from H1, not folder name.",
    };
  }
  return { kind: "unclassified", parser: "none", rights: "HOLD_FOR_REVIEW", visibility: "HOLD_FOR_REVIEW", note: "Needs manual classification." };
}

/** Folds superscript/genotype spacing ("I A I A or I A i." vs "IAIA or IAi") for conflict triage ONLY. */
export function compactNotation(value) {
  return stemKey(String(value ?? "").replace(/\^(\{[^}]*\}|\S)/g, "$1"))
    .replace(/\./g, "")
    .replace(/\s+/g, "");
}

// ── Main reconciliation ──────────────────────────────────────────────────────

export function runReconciliation({ write = true, outDir = DEFAULT_OUT_DIR } = {}) {
  const started = Date.now();
  const kbFiles = listFilesRecursive(KB_DIR);
  const mcqContentFiles = listFilesRecursive(path.join(ROOT, "content/mdcat/mcqs")).filter((f) => f.endsWith(".json"));
  const pastPaperContentFiles = listFilesRecursive(path.join(ROOT, "content/mdcat/past-papers")).filter((f) => f.endsWith(".json"));
  const watchedInputs = [
    ...kbFiles,
    ...mcqContentFiles,
    ...pastPaperContentFiles,
    path.join(ROOT, "content/_index.json"),
    path.join(ROOT, "lib/topicals-bank.ts"),
    path.join(ROOT, "lib/founder-bank.ts"),
    path.join(ROOT, "lib/pipeline-bank.ts"),
    path.join(ROOT, "data/question-bank/pmdc-2025-units.json"),
    path.join(ROOT, "lib/mdcat.ts"),
    path.join(ROOT, "lib/past-paper-bank.ts"),
    path.join(ROOT, "lib/chemistry-questions.ts"),
    path.join(ROOT, "lib/chemistry-gap-questions.ts"),
    path.join(ROOT, "lib/physics-questions.ts"),
    path.join(ROOT, "lib/physics-gap-questions.ts"),
    path.join(ROOT, "lib/lr-gap-questions.ts"),
    path.join(ROOT, "lib/mdcat-own-depth-questions.ts"),
    path.join(ROOT, "lib/mdcat-own-depth-b3-questions.ts"),
    path.join(ROOT, "lib/mdcat-own-depth-b4-questions.ts"),
    path.join(ROOT, "lib/mdcat-own-depth-b5-questions.ts"),
    path.join(ROOT, "lib/mdcat-own-depth-b6-questions.ts"),
    path.join(ROOT, "lib/mdcat-topics.ts"),
    path.join(ROOT, "lib/public-topicals-core.ts"),
    path.join(ROOT, "data/question-bank/public-topicals-manifest.json"),
  ];
  const beforeHashes = new Map(watchedInputs.map((f) => [f, sha256(readFileSync(f))]));

  const proposals = [];
  const addProposal = (p) => proposals.push(p);

  // 1. Runtime banks (16,647) + public/excluded seam accounting.
  const allRuntime = [
    ...TOPICALS_BANK.map((q) => ({ bank: "TOPICALS_BANK", q })),
    ...FOUNDER_BANK.map((q) => ({ bank: "FOUNDER_BANK", q })),
    ...PIPELINE_BANK.map((q) => ({ bank: "PIPELINE_BANK", q })),
  ];
  const runtimeByExact = new Map();
  const runtimeByStem = new Map();
  const runtimeByOptionSet = new Map();
  const runtimeStats = {
    total: allRuntime.length,
    byBank: { TOPICALS_BANK: TOPICALS_BANK.length, FOUNDER_BANK: FOUNDER_BANK.length, PIPELINE_BANK: PIPELINE_BANK.length },
    publicChapter: 0,
    publicSet: 0,
    excluded: 0,
    keyed: 0,
    unkeyed: 0,
    textPlaced: 0,
    explanations: 0,
    incompleteOptions: 0,
    encodingDamage: 0,
    inlineOptionStems: 0,
    replacementCharPublicChapters: 0,
    replacementCharPublicSets: 0,
    replacementCharExcluded: 0,
    byDisposition: {},
    byVisibility: {},
    byPublicGate: {},
    unmappedNonSetLabels: [],
    unknownProvenance: [],
  };

  for (const { bank, q } of allRuntime) {
    const options = [q.option_a, q.option_b, q.option_c, q.option_d];
    const correctText = q.correct_answer ? correctOptionOf(options, q.correct_answer) : "";
    const sKey = `${q.subject}|${stemKey(q.question_text)}`;
    const eKey = exactContentKey({ subject: q.subject, stem: q.question_text, options, correctText });
    const oKey = optionSetKey({ subject: q.subject, stem: q.question_text, options });
    if (eKey) {
      if (!runtimeByExact.has(eKey)) runtimeByExact.set(eKey, []);
      runtimeByExact.get(eKey).push(q.key);
    }
    if (!runtimeByStem.has(sKey)) runtimeByStem.set(sKey, []);
    runtimeByStem.get(sKey).push(q);
    if (oKey) {
      if (!runtimeByOptionSet.has(oKey)) runtimeByOptionSet.set(oKey, []);
      runtimeByOptionSet.get(oKey).push({ key: q.key, answer: q.correct_answer, correctText: optionKey(correctText) });
    }

    const excluded = isUnclassifiedBucket(q.chapter);
    const resolved = resolveChapter(q.subject, q.chapter);
    const isSet = !excluded && isSetChapter(resolved);
    const mapping = !excluded && !isSet ? (lookupPmdcLabel(q.subject, resolved) ?? lookupPmdcLabel(q.subject, q.chapter)) : null;
    const flags = [];
    const incomplete = hasIncompleteOptions(q);
    const encoding = hasEncodingDamage(q);
    const inline = !excluded && /\b[A-D][.)]\s+\S+.*\b[B-D][.)]\s+/.test(q.question_text) && options.some((o) => !optionKey(o));
    const placed = isTextPlaced(q);
    const origin = topicalOrigin(q.source);
    const publicGate = classifyTopicalRowForPublic({ ...q, id: q.key }, PUBLIC_TOPICALS_MANIFEST).decision;
    if (origin === "other") runtimeStats.unknownProvenance.push(q.key);
    if (incomplete) flags.push("incomplete_options");
    if (encoding) flags.push("encoding_damage");
    if (inline) flags.push("inline_options_in_stem");
    if (placed) flags.push("chapter_placed_from_text");
    if (/\b[A-E]\.\s*$/.test(q.option_d ?? "") && !q.correct_answer) flags.push("fifth_option_glued_into_d");
    if (/^\s*A[.)]\s+/.test(q.question_text) && !q.correct_answer) flags.push("option_a_left_in_stem");

    if (q.correct_answer) runtimeStats.keyed++;
    else runtimeStats.unkeyed++;
    if (placed) runtimeStats.textPlaced++;
    if (q.explanation?.trim()) runtimeStats.explanations++;
    if (incomplete) runtimeStats.incompleteOptions++;
    if (encoding) runtimeStats.encodingDamage++;
    if (inline) runtimeStats.inlineOptionStems++;
    if (q.question_text.includes("\uFFFD") || options.some((o) => o.includes("\uFFFD"))) {
      if (excluded) runtimeStats.replacementCharExcluded++;
      else if (isSet) runtimeStats.replacementCharPublicSets++;
      else runtimeStats.replacementCharPublicChapters++;
    }

    let disposition = "unplaced";
    let unitId = null;
    let candidates = [];
    let confidence = null;
    let visibility = "HOLD_FOR_REVIEW";
    let evidence = "";
    if (excluded) {
      runtimeStats.excluded++;
      disposition = /final\s*jets|most\s+powerful/i.test(q.chapter) ? "withheld_file_bucket" : "unplaced_bucket";
      visibility = "EXCLUDED_UNPLACED";
      evidence = `Withheld source bucket "${q.chapter}" (not a PMDC chapter or verified sitting).`;
    } else if (isSet) {
      runtimeStats.publicSet++;
      disposition = "paper_set_provenance";
      visibility = q.correct_answer ? "PUBLIC_SET_KEYED" : "PUBLIC_SET_UNSCORED";
      if (incomplete) flags.push("set_truncation_or_missing_options");
      evidence = `Paper/worksheet label "${resolved}" kept as provenance (source-file year, not a chapter).`;
    } else if (!mapping) {
      runtimeStats.publicChapter++;
      runtimeStats.unmappedNonSetLabels.push(`${q.subject}|${resolved}`);
      evidence = "No canonical PMDC-2025 label mapping.";
    } else {
      runtimeStats.publicChapter++;
      disposition = mapping.disposition;
      unitId = mapping.disposition === "legacy" || mapping.disposition === "hold" ? null : mapping.unit_id;
      candidates = mapping.candidate_unit_ids;
      confidence = placed && mapping.confidence === "high" ? "medium" : mapping.confidence;
      visibility =
        mapping.disposition === "legacy"
          ? "PUBLIC_LEGACY_GROUPING"
          : mapping.disposition === "review"
            ? "PUBLIC_REVIEW_GROUPING"
            : "PUBLIC_PMDC_UNIT";
      if (incomplete || (encoding && q.correct_answer)) flags.push("quality_review_recommended");
      evidence = `${mapping.evidence}${placed ? " Row's chapter was placed from question wording by its ingest." : ""}`;
    }
    runtimeStats.byDisposition[disposition] = (runtimeStats.byDisposition[disposition] ?? 0) + 1;
    runtimeStats.byVisibility[visibility] = (runtimeStats.byVisibility[visibility] ?? 0) + 1;
    runtimeStats.byPublicGate[publicGate] = (runtimeStats.byPublicGate[publicGate] ?? 0) + 1;

    addProposal({
      id: q.key,
      src: `lib/${bank === "TOPICALS_BANK" ? "topicals-bank" : bank === "FOUNDER_BANK" ? "founder-bank" : "pipeline-bank"}.ts`,
      provenance: { origin, bank, evidence },
      subj: q.subject,
      label: q.chapter,
      resolved: excluded ? null : resolved,
      disp: disposition,
      unit: unitId,
      cands: candidates,
      topic: singleLeafTopic(q.subject, mapping),
      conf: confidence,
      key: q.correct_answer ?? null,
      origin,
      rights: origin === "founder" ? "OWNER_COMPILATION_VERIFY_ITEMS" : origin === "hec-usat" ? "OFFICIAL_SAMPLE_HEC" : "HOLD_FOR_RIGHTS",
      vis: visibility,
      publicGate,
      flags,
      sha: sha16(JSON.stringify([q.question_text, options, q.correct_answer, q.source])),
    });
  }

  // Runtime exact duplicates, page-number suffix duplicates and option-set key conflicts.
  const exactClusters = [...runtimeByExact.values()].filter((keys) => keys.length > 1);
  const byKey = new Map(allRuntime.map(({ q }) => [q.key, q]));
  const optionSetConflicts = [];
  for (const group of runtimeByOptionSet.values()) {
    const keyed = group.filter((g) => g.answer && g.correctText);
    const distinct = [...new Set(keyed.map((g) => g.correctText))];
    if (distinct.length > 1) optionSetConflicts.push(group);
  }
  const pageSuffixPairs = [];
  for (const group of runtimeByStem.values()) {
    if (group.length < 2) continue;
    const exactSet = new Set(group.map((q) => exactContentKey({
      subject: q.subject,
      stem: q.question_text,
      options: [q.option_a, q.option_b, q.option_c, q.option_d],
      correctText: q.correct_answer ? correctOptionOf([q.option_a, q.option_b, q.option_c, q.option_d], q.correct_answer) : "",
    })));
    if (exactSet.size === 1) continue;
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const a = group[i];
        const b = group[j];
        const optsA = [a.option_a, a.option_b, a.option_c, a.option_d];
        const optsB = [b.option_a, b.option_b, b.option_c, b.option_d];
        const diffs = trailingPageNumberMatch(optsA, optsB);
        if (!diffs) continue;
        const ansA = a.correct_answer ? optionKey(correctOptionOf(optsA, a.correct_answer)) : null;
        const ansB = b.correct_answer ? optionKey(correctOptionOf(optsB, b.correct_answer)) : null;
        const cleanAns = a.correct_answer
          ? optionKey(correctOptionOf(optsA.map((o) => o.replace(/\s+\d{1,3}\s*$/, "")), a.correct_answer))
          : optionKey(correctOptionOf(optsB.map((o) => o.replace(/\s+\d{1,3}\s*$/, "")), b.correct_answer));
        if ((!ansA && !ansB) || ansA === cleanAns || ansB === cleanAns) {
          pageSuffixPairs.push({ keys: [a.key, b.key], subject: a.subject, diffs, answers: [a.correct_answer, b.correct_answer] });
        }
      }
    }
  }

  // Structural auditor over all 16,647 rows (unkeyed practice + no-explanation allowed).
  const runtimeAudit = auditQuestionBank(
    allRuntime.map(({ q }) => q),
    { allowUnkeyed: true, requireExplanation: false }
  );
  const runtimeAuditByCode = {};
  for (const issue of runtimeAudit) {
    runtimeAuditByCode[issue.code] = (runtimeAuditByCode[issue.code] ?? 0) + 1;
  }

  // Answer-letter distribution per bank (diagnostic only; never reshuffled here).
  const answerDistribution = {};
  for (const [name, rows] of [["TOPICALS_BANK", TOPICALS_BANK], ["FOUNDER_BANK", FOUNDER_BANK], ["PIPELINE_BANK", PIPELINE_BANK], ["MDCAT_QUESTIONS", MDCAT_QUESTIONS]]) {
    const dist = { A: 0, B: 0, C: 0, D: 0, unkeyed: 0 };
    for (const q of rows) {
      if (q.correct_answer && dist[q.correct_answer] !== undefined) dist[q.correct_answer]++;
      else dist.unkeyed++;
    }
    answerDistribution[name] = dist;
  }

  // 2. Hand-written original MDCAT bank (live total always comes from MDCAT_QUESTIONS).
  const handwrittenStats = { total: MDCAT_QUESTIONS.length, byDisposition: {}, missingTaxonomy: 0 };
  for (const q of MDCAT_QUESTIONS) {
    const mapping = lookupPmdcLabel(q.subject, q.topic);
    const chapterName = topicToChapter(q.subject, q.topic);
    if (!chapterName) handwrittenStats.missingTaxonomy++;
    const disp = mapping?.disposition ?? "unmapped";
    handwrittenStats.byDisposition[disp] = (handwrittenStats.byDisposition[disp] ?? 0) + 1;
    addProposal({
      id: q.key,
      src: "lib/mdcat.ts (hand-written banks)",
      subj: q.subject,
      label: q.topic,
      resolved: chapterName,
      disp: disp,
      unit: disp === "legacy" ? null : (mapping?.unit_id ?? null),
      cands: mapping?.candidate_unit_ids ?? [],
      topic: q.topic,
      conf: mapping?.confidence ?? null,
      key: q.correct_answer,
      origin: "first_party_original",
      rights: "FIRST_PARTY_ORIGINAL",
      vis: "SIGNED_IN_PRACTICE",
      flags: disp === "review" ? ["exact_pmdc_subtheme_pending_for_english_lr"] : [],
      sha: sha16(JSON.stringify([q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_answer])),
    });
  }

  // 3. content/mdcat/mcqs + content/_index.json parity with runtime banks.
  let contentMcqTreeRows = 0;
  let contentSetTreeRows = 0;
  let contentOtherRows = 0;
  const contentMedicalKeys = new Set();
  for (const [tree, files] of [["mcqs", mcqContentFiles], ["past-papers", pastPaperContentFiles]]) {
    for (const file of files) {
      const doc = JSON.parse(readFileSync(file, "utf8"));
      const rows = Array.isArray(doc.questions) ? doc.questions : [];
      if (doc.test === "mdcat") {
        if (tree === "mcqs") contentMcqTreeRows += rows.length;
        else contentSetTreeRows += rows.length;
        for (const q of rows) contentMedicalKeys.add(q.key);
      } else contentOtherRows += rows.length;
    }
  }
  const contentMedicalRows = contentMcqTreeRows + contentSetTreeRows;
  const runtimeKeySet = new Set(allRuntime.map(({ q }) => q.key));
  const contentParity = {
    mcqTreeFiles: mcqContentFiles.length,
    mcqTreeChapterAndUnfiledRows: contentMcqTreeRows,
    pastPaperTreeFiles: pastPaperContentFiles.length,
    pastPaperTreeSetRows: contentSetTreeRows,
    medicalRows: contentMedicalRows,
    otherTestRows: contentOtherRows,
    runtimeRows: allRuntime.length,
    missingInContent: [...runtimeKeySet].filter((k) => !contentMedicalKeys.has(k)).length,
    extraInContent: [...contentMedicalKeys].filter((k) => !runtimeKeySet.has(k)).length,
  };
  const indexDoc = existsSync(path.join(ROOT, "content/_index.json"))
    ? JSON.parse(readFileSync(path.join(ROOT, "content/_index.json"), "utf8"))
    : null;

  // 4. Knowledge-base JSON + structured MCQUniverse Markdown + CSV + Practice MD.
  const kbJson = JSON.parse(readFileSync(path.join(KB_DIR, "mdcat_question_bank.json"), "utf8"));
  const kbSlugSubjects = new Map();
  for (const row of kbJson) {
    const slug = normalizeChapterLabel(row.chapter).replace(/-mcqs$/, "");
    if (!kbSlugSubjects.has(slug)) kbSlugSubjects.set(slug, new Set());
    kbSlugSubjects.get(slug).add(row.subject);
  }
  const structuredSources = [
    ["Biology/biology_mcquniverse.md", "Biology"],
    ["Biology/biology_mcquniverse_acellular_life_58.md", "Biology"],
    ["Chemistry/chemistry_mcquniverse.md", "Chemistry"],
    ["Physics/physics_mcquniverse.md", "Physics"],
  ];
  const structured = structuredSources.flatMap(([f, subject]) =>
    parseStructuredMcqUniverse(readFileSync(path.join(KB_DIR, f), "utf8"), subject, `knowledge-base/questions/${f}`)
  );
  const structuredByStem = new Map();
  for (const r of structured) {
    const k = `${r.subject}|${stemKey(r.stem)}`;
    if (!structuredByStem.has(k)) structuredByStem.set(k, []);
    structuredByStem.get(k).push(r);
  }
  const kbStemSet = new Set(kbJson.map((r) => `${r.subject}|${stemKey(r.q)}`));

  const kbReconciliation = {
    kbTotal: kbJson.length,
    byFormat: { mcq: 0, short_answer: 0, other: 0 },
    incompleteByFormat: { mcq: 0, short_answer: 0, other: 0 },
    completedShortAnswerFromStructured: 0,
    mcqAgreeConservative: 0,
    mcqAgreeAlnumOnlySignOrPunctDiff: 0,
    mcqDiffWithStructured: 0,
    mcqDiffSameAnswerMinorDistractor: 0,
    mcqDiffNotationSpacingOnly: 0,
    mcqDiffTrueAnswerOrSetConflict: 0,
    kbWithoutStructuredTwin: 0,
    kbStillIncompleteAfterStructured: 0,
    incompleteWithStructuredTwin: 0,
    multiStructuredHits: 0,
    structuredTotal: structured.length,
    structuredComplete: structured.filter((r) => r.complete).length,
    structuredMarkedVsAnswerMismatch: structured.filter((r) => r.marked_vs_answer_mismatch).length,
    structuredAnswerSlots: { A: 0, B: 0, C: 0, D: 0, null: 0 },
    structuredNotInKb: 0,
    structuredNotInKbByChapter: {},
    completedBySubject: { Biology: 0, Chemistry: 0, Physics: 0 },
    stillIncompleteByChapter: {},
    diffRecords: [],
  };

  for (const r of structured) {
    const slot = r.answer ?? "null";
    kbReconciliation.structuredAnswerSlots[slot] = (kbReconciliation.structuredAnswerSlots[slot] ?? 0) + 1;
  }

  const matchRuntime = (subject, stem, options, answerLetterOrText) => {
    const stemHits = runtimeByStem.get(`${subject}|${stemKey(stem)}`) ?? [];
    if (!stemHits.length) return { status: "absent_from_runtime", keys: [] };
    let correctText = answerLetterOrText;
    if (/^[A-D]$/.test(answerLetterOrText ?? "") && options.length >= 4) {
      correctText = correctOptionOf(options, answerLetterOrText);
    }
    for (const q of stemHits) {
      const qOpts = [q.option_a, q.option_b, q.option_c, q.option_d];
      const sameSet = optionKeySetEquals(options, qOpts);
      if (!sameSet) continue;
      if (!q.correct_answer) return { status: "same_stem_options_runtime_unkeyed", keys: [q.key] };
      const qCorrect = correctOptionOf(qOpts, q.correct_answer);
      if (correctText && optionKey(qCorrect) === optionKey(correctText)) {
        const exactOrder = options.every((o, i) => optionKey(o) === optionKey(qOpts[i])) && answerLetterOrText === q.correct_answer;
        return { status: exactOrder ? "exact_in_runtime" : "same_content_option_reshuffled", keys: [q.key] };
      }
      return {
        status: "key_conflict_with_runtime",
        keys: [q.key],
        detail: { runtimeKey: q.key, runtimeCorrectText: qCorrect, candidateCorrectText: correctText },
      };
    }
    return { status: "same_stem_different_options", keys: stemHits.map((q) => q.key) };
  };

  kbJson.forEach((r, idx) => {
    const fmt = r.format === "mcq" ? "mcq" : r.format === "short_answer" ? "short_answer" : "other";
    kbReconciliation.byFormat[fmt]++;
    const mapping = lookupPmdcLabel(r.subject, r.chapter);
    const hits = structuredByStem.get(`${r.subject}|${stemKey(r.q)}`) ?? [];
    if (hits.length > 1) kbReconciliation.multiStructuredHits++;
    const h = hits[0];
    const options = Array.isArray(r.options) ? r.options : [];
    const completeKb = fmt === "mcq" && options.length === 4 && options.every((o) => optionKey(o));
    if (!completeKb) kbReconciliation.incompleteByFormat[fmt]++;
    const flags = [];
    let relation = "no_structured_twin";
    let runtimeMatch = completeKb ? matchRuntime(r.subject, r.q, options, r.answer) : matchRuntime(r.subject, r.q, [], null);
    const chKey = `${r.subject}|${r.chapter.replace(/-mcqs$/, "")}`;

    if (!h) {
      kbReconciliation.kbWithoutStructuredTwin++;
      if (!completeKb) {
        kbReconciliation.kbStillIncompleteAfterStructured++;
        kbReconciliation.stillIncompleteByChapter[chKey] = (kbReconciliation.stillIncompleteByChapter[chKey] ?? 0) + 1;
        flags.push("optionless_or_incomplete_no_structured_twin");
      }
    } else {
      const hAnsText = correctOptionOf(h.options, h.answer || h.marked);
      if (completeKb) {
        const sameAlnumSet = JSON.stringify(options.map(stemKey).sort()) === JSON.stringify(h.options.map(stemKey).sort());
        const sameConservativeSet = optionKeySetEquals(options, h.options);
        if (sameConservativeSet && optionKey(r.answer) === optionKey(hAnsText)) {
          relation = "mcq_agrees_with_structured";
          kbReconciliation.mcqAgreeConservative++;
        } else if (sameAlnumSet && stemKey(r.answer) === stemKey(hAnsText)) {
          relation = "mcq_agrees_alnum_but_sign_or_punct_differs";
          kbReconciliation.mcqAgreeAlnumOnlySignOrPunctDiff++;
          flags.push("sign_or_punctuation_normalization_diff");
        } else {
          kbReconciliation.mcqDiffWithStructured++;
          if (optionKey(r.answer) === optionKey(hAnsText) || stemKey(r.answer) === stemKey(hAnsText)) {
            relation = "same_answer_minor_distractor_edit";
            kbReconciliation.mcqDiffSameAnswerMinorDistractor++;
          } else if (compactNotation(r.answer) === compactNotation(hAnsText)) {
            relation = "notation_spacing_or_trailing_period_diff";
            kbReconciliation.mcqDiffNotationSpacingOnly++;
            flags.push("notation_spacing_review");
          } else {
            relation = "kb_structured_key_or_option_conflict";
            kbReconciliation.mcqDiffTrueAnswerOrSetConflict++;
            flags.push("kb_structured_conflict_review");
          }
          if (kbReconciliation.diffRecords.length < 100) {
            kbReconciliation.diffRecords.push({
              kbIndex: idx,
              structuredId: h.id,
              chapter: chKey,
              relation,
              sameConservativeSet,
              kbAnswer: r.answer,
              structuredAnswer: hAnsText,
            });
          }
        }
      } else if (h.complete && hAnsText) {
        relation = "short_answer_losslessly_completed_by_structured";
        kbReconciliation.completedShortAnswerFromStructured++;
        kbReconciliation.completedBySubject[r.subject] = (kbReconciliation.completedBySubject[r.subject] ?? 0) + 1;
        flags.push("completion_candidate_requires_rights_and_key_review");
        runtimeMatch = matchRuntime(r.subject, r.q, h.options, h.answer);
      } else {
        kbReconciliation.kbStillIncompleteAfterStructured++;
        kbReconciliation.incompleteWithStructuredTwin++;
        flags.push("still_incomplete");
      }
    }
    if (fmt === "short_answer") flags.push("kb_answer_column_holds_text_not_letter");
    addProposal({
      id: `kb:${idx}`,
      src: "knowledge-base/questions/mdcat_question_bank.json",
      subj: r.subject,
      label: r.chapter,
      disp: mapping?.disposition ?? "unmapped",
      unit: mapping && mapping.disposition !== "hold" && mapping.disposition !== "legacy" ? mapping.unit_id : null,
      cands: mapping?.candidate_unit_ids ?? [],
      topic: singleLeafTopic(r.subject, mapping),
      conf: mapping?.confidence ?? null,
      key: completeKb ? "answer_text_in_kb" : null,
      struct: completeKb ? "four_option_mcq" : fmt === "short_answer" ? "optionless_short_answer" : "incomplete",
      rel: relation,
      runtime: runtimeMatch.status,
      runtimeKeys: runtimeMatch.keys.slice(0, 4),
      conflict: runtimeMatch.detail ?? null,
      rights: "HOLD_FOR_RIGHTS",
      vis: completeKb ? "HOLD_FOR_REVIEW" : relation.startsWith("short_answer_losslessly") ? "CANDIDATE_COMPLETION_HELD" : "HOLD_FOR_QUALITY",
      flags,
      sha: sha16(JSON.stringify([r.q, options, r.answer])),
    });
  });

  for (const r of structured) {
    const inKb = kbStemSet.has(`${r.subject}|${stemKey(r.stem)}`);
    if (!inKb) {
      kbReconciliation.structuredNotInKb++;
      const k = `${r.subject}|${r.chapter}`;
      kbReconciliation.structuredNotInKbByChapter[k] = (kbReconciliation.structuredNotInKbByChapter[k] ?? 0) + 1;
    }
    const mapping = lookupPmdcLabel(r.subject, r.chapter);
    const runtimeMatch = r.complete
      ? matchRuntime(r.subject, r.stem, r.options, r.answer)
      : matchRuntime(r.subject, r.stem, [], null);
    const flags = [];
    if (r.answer === "D") flags.push("scrape_d_slot_artefact");
    if (!r.complete) flags.push("incomplete_structured_row");
    if (!inKb) flags.push("structured_only_not_in_kb");
    if (runtimeMatch.status === "key_conflict_with_runtime") flags.push("runtime_key_conflict_review");
    addProposal({
      id: r.id,
      src: r.file,
      loc: `L${r.line}`,
      subj: r.subject,
      label: r.chapter,
      disp: mapping?.disposition ?? "unmapped",
      unit: mapping && mapping.disposition !== "hold" && mapping.disposition !== "legacy" ? mapping.unit_id : null,
      cands: mapping?.candidate_unit_ids ?? [],
      topic: singleLeafTopic(r.subject, mapping),
      conf: mapping?.confidence ?? null,
      key: r.answer,
      struct: r.complete ? "four_option_keyed_with_explanation" : "incomplete",
      rel: inKb ? "stem_in_kb" : "structured_only",
      runtime: runtimeMatch.status,
      runtimeKeys: runtimeMatch.keys.slice(0, 4),
      conflict: runtimeMatch.detail ?? null,
      rights: "HOLD_FOR_RIGHTS",
      vis: !r.complete ? "HOLD_FOR_QUALITY" : runtimeMatch.status === "absent_from_runtime" ? "CANDIDATE_ADDITION_HELD" : runtimeMatch.status === "key_conflict_with_runtime" ? "HOLD_KEY_CONFLICT" : "HOLD_FOR_REVIEW",
      flags,
      sha: sha16(JSON.stringify([r.stem, r.options, r.answer])),
    });
  }

  // Cross-source key conflict detail: structured vs runtime & KB-complete vs runtime.
  const conflictMap = new Map();
  for (const p of proposals) {
    if (p.runtime !== "key_conflict_with_runtime" || !p.runtimeKeys?.length || !p.conflict) continue;
    const q = byKey.get(p.runtimeKeys[0]);
    if (!q) continue;
    let stem = "";
    if (p.src.includes("_mcquniverse")) stem = structured.find((r) => r.id === p.id)?.stem ?? "";
    else if (p.id.startsWith("kb:")) stem = kbJson[Number(p.id.slice(3))]?.q ?? "";
    const pair = `${p.subj}|${stemKey(stem)}|${q.key}`;
    const kind = p.src.includes("_mcquniverse")
      ? "structured"
      : p.rel === "short_answer_losslessly_completed_by_structured"
        ? "kb_completed_by_structured"
        : "kb_complete_mcq";
    const existing = conflictMap.get(pair);
    if (existing) {
      if (!existing.candidateIds.includes(p.id)) existing.candidateIds.push(p.id);
      if (!existing.candidateViews.includes(kind)) existing.candidateViews.push(kind);
      existing.dSlotArtefact = existing.dSlotArtefact || (p.flags?.includes("scrape_d_slot_artefact") ?? false);
      continue;
    }
    const runtimeText = p.conflict.runtimeCorrectText ?? "";
    const candidateText = p.conflict.candidateCorrectText ?? "";
    const triage = optionKey(runtimeText) === optionKey(candidateText)
      ? "same_conservative_text_letter_only"
      : stemKey(runtimeText) === stemKey(candidateText)
        ? "same_alnum_text_formatting_diff"
        : compactNotation(runtimeText) === compactNotation(candidateText)
          ? "notation_spacing_diff"
          : "true_answer_text_disagreement";
    conflictMap.set(pair, {
      candidateIds: [p.id],
      candidateViews: [kind],
      candidateUnit: p.unit,
      candidateLabel: p.label,
      runtimeKey: q.key,
      runtimeChapter: `${q.subject}/${resolveChapter(q.subject, q.chapter)}`,
      runtimeAnswer: q.correct_answer,
      runtimeCorrectText: runtimeText,
      candidateCorrectText: candidateText,
      triage,
      dSlotArtefact: p.flags?.includes("scrape_d_slot_artefact") ?? false,
      stemFingerprint: sha16(stemKey(stem)),
    });
  }
  const crossSourceKeyConflicts = [...conflictMap.values()];
  const conflictByChapter = {};
  const conflictByTriage = {};
  for (const c of crossSourceKeyConflicts) {
    conflictByChapter[c.runtimeChapter] = (conflictByChapter[c.runtimeChapter] ?? 0) + 1;
    conflictByTriage[c.triage] = (conflictByTriage[c.triage] ?? 0) + 1;
  }

  // 5. Every tracked KB file: parse, count, match stems, emit proposals + per-file accounting.
  const sourceAccounting = [];
  let practiceMdStems = null;
  let csvParity = null;

  for (const file of kbFiles) {
    const relPath = rel(file);
    const buf = readFileSync(file);
    const text = buf.toString("utf8");
    const policy = kbFilePolicy(relPath, text);
    const entry = {
      path: relPath,
      bytes: buf.length,
      sha256: sha256(buf),
      kind: policy.kind,
      parser: policy.parser,
      rights: policy.rights,
      visibility: policy.visibility,
      note: policy.note ?? "",
      occurrences: 0,
      subjects: {},
      stemOverlapRuntime: 0,
      stemOverlapKbOrStructured: 0,
      unrepresentedStemCandidates: 0,
      flags: [],
    };
    const bumpSubject = (s) => {
      const k = s ?? "Unknown";
      entry.subjects[k] = (entry.subjects[k] ?? 0) + 1;
    };
    const matchStemOnly = (subject, stem) => {
      const s = stemKey(stem);
      if (!s) return { runtime: false, kbOrStruct: false, effSubject: subject ?? null, corroboratedSubjects: [] };
      const subjects = ["Biology", "Chemistry", "Physics"];
      const found = subjects.filter((sub) => runtimeByStem.has(`${sub}|${s}`) || kbStemSet.has(`${sub}|${s}`) || structuredByStem.has(`${sub}|${s}`));
      const runtime = subject ? found.includes(subject) || found.length > 0 : found.some((sub) => runtimeByStem.has(`${sub}|${s}`));
      const kbOrStruct = subject
        ? kbStemSet.has(`${subject}|${s}`) || structuredByStem.has(`${subject}|${s}`) || found.some((sub) => kbStemSet.has(`${sub}|${s}`) || structuredByStem.has(`${sub}|${s}`))
        : found.some((sub) => kbStemSet.has(`${sub}|${s}`) || structuredByStem.has(`${sub}|${s}`));
      const effSubject = subject ?? (found.length === 1 ? found[0] : null);
      return { runtime, kbOrStruct, effSubject, corroboratedSubjects: found };
    };

    if (policy.parser === "kb_json") {
      entry.occurrences = kbJson.length;
      for (const r of kbJson) {
        bumpSubject(r.subject);
        if ((runtimeByStem.get(`${r.subject}|${stemKey(r.q)}`) ?? []).length) entry.stemOverlapRuntime++;
      }
      entry.flags.push("reconciled_above_against_structured_and_runtime");
    } else if (policy.parser === "structured_mcquniverse") {
      const recs = structured.filter((r) => r.file === relPath);
      entry.occurrences = recs.length;
      for (const r of recs) {
        bumpSubject(r.subject);
        if ((runtimeByStem.get(`${r.subject}|${stemKey(r.stem)}`) ?? []).length) entry.stemOverlapRuntime++;
        if (kbStemSet.has(`${r.subject}|${stemKey(r.stem)}`)) entry.stemOverlapKbOrStructured++;
      }
    } else if (policy.parser === "kb_csv") {
      const rows = parseRfc4180Csv(text);
      const header = rows[0] ?? [];
      const data = rows.slice(1);
      entry.occurrences = data.length;
      const qIdx = header.findIndex((h) => /^(q|question|stem)$/i.test(h.trim()));
      const sIdx = header.findIndex((h) => /^subject$/i.test(h.trim()));
      let sameStemAtIndex = 0;
      data.forEach((row, i) => {
        const subj = sIdx >= 0 ? row[sIdx] : kbJson[i]?.subject;
        bumpSubject(subj);
        if (qIdx >= 0 && kbJson[i] && stemKey(row[qIdx]) === stemKey(kbJson[i].q)) sameStemAtIndex++;
        if (qIdx >= 0 && matchStemOnly(subj, row[qIdx]).runtime) entry.stemOverlapRuntime++;
      });
      csvParity = { rows: data.length, kbRows: kbJson.length, header, sameStemAtIndex };
    } else if (policy.parser === "kb_markdown") {
      const inventoryPath = path.join(DEFAULT_OUT_DIR, "mdcat-practice-bank-inventory.json");
      const inv = existsSync(inventoryPath) ? JSON.parse(readFileSync(inventoryPath, "utf8")) : null;
      // Parse stems directly so parity does not depend on running the other script first.
      const lines = text.split(/\r?\n/);
      let subj = null;
      let ch = null;
      const stems = [];
      let mdCur = null;
      const flushMd = () => {
        if (!mdCur) return;
        mdCur.format = mdCur.hasOptions ? "mcq" : "short_answer";
        delete mdCur.hasOptions;
        stems.push(mdCur);
        mdCur = null;
      };
      for (let i = 0; i < lines.length; i++) {
        const sm = lines[i].match(/^##\s+(Biology|Chemistry|Physics)\b/);
        if (sm) { flushMd(); subj = sm[1]; continue; }
        const cm = lines[i].match(/^###\s+(.+?)\s+\(\d+\s+Questions?\)/);
        if (cm) { flushMd(); ch = cm[1]; continue; }
        const qm = lines[i].match(/^\s*\*\*Q(\d+)\.\*\*\s*(.*)$/);
        if (qm && subj) {
          flushMd();
          mdCur = { subject: subj, chapter: ch, stem: qm[2], line: i + 1, hasOptions: false };
          continue;
        }
        if (mdCur && /^\s*\*{0,2}[A-F]\.\*{0,2}\s+\S/.test(lines[i])) mdCur.hasOptions = true;
      }
      flushMd();
      practiceMdStems = stems;
      entry.occurrences = stems.length;
      let sameStemAtIndex = 0;
      stems.forEach((r, i) => {
        bumpSubject(r.subject);
        if (kbJson[i] && stemKey(r.stem) === stemKey(kbJson[i].q) && r.subject === kbJson[i].subject) sameStemAtIndex++;
        if ((runtimeByStem.get(`${r.subject}|${stemKey(r.stem)}`) ?? []).length) entry.stemOverlapRuntime++;
        const m = lookupPmdcLabel(r.subject, r.chapter);
        addProposal({
          id: `MDCAT_Practice_Questions.md:L${r.line}`,
          src: relPath,
          loc: `L${r.line}`,
          subj: r.subject,
          label: r.chapter,
          disp: m?.disposition ?? "unmapped",
          unit: m && m.disposition !== "hold" ? m.unit_id : null,
          cands: m?.candidate_unit_ids ?? [],
          conf: m?.confidence ?? null,
          key: null,
          struct: "see_mdcat-practice-bank-inventory",
          rights: "HOLD_FOR_RIGHTS",
          vis: "HOLD_FOR_REVIEW",
          flags: [i < kbJson.length && stemKey(r.stem) === stemKey(kbJson[i].q) ? "matches_kb_row_at_index" : "differs_from_kb_row_at_index"],
          sha: sha16(r.stem),
        });
      });
      entry.kbSameStemAtIndex = sameStemAtIndex;
      entry.practiceInventoryAvailable = !!inv;
      entry.practiceInventoryTotals = inv ? { map: inv.totals.by_chapter_mapping_status, topicClassified: inv.totals.topic_classified } : null;
    } else if (policy.parser === "raw_scrape_json") {
      const rows = JSON.parse(text);
      entry.occurrences = rows.length;
      rows.forEach((r, i) => {
        const m = lookupPmdcLabel("Biology", r.chapter) ?? lookupPmdcLabel("Chemistry", r.chapter) ?? lookupPmdcLabel("Physics", r.chapter);
        const subj = m?.subject ?? null;
        bumpSubject(subj ?? r.subject ?? "?");
        const mt = matchStemOnly(subj, r.q);
        if (mt.runtime) entry.stemOverlapRuntime++;
        if (mt.kbOrStruct) entry.stemOverlapKbOrStructured++;
        else entry.unrepresentedStemCandidates++;
        addProposal({
          id: `raw-json:${i}`,
          src: relPath,
          subj: subj ?? r.subject ?? "?",
          label: r.chapter,
          disp: m?.disposition ?? "hold",
          unit: m && m.disposition !== "hold" ? m.unit_id : null,
          cands: m?.candidate_unit_ids ?? [],
          conf: subj ? "medium" : "low",
          key: null,
          struct: `${(r.options ?? []).length}_options_raw_scrape`,
          rights: policy.rights,
          vis: "HOLD_FOR_QUALITY",
          flags: ["subject_unknown_in_raw", "partial_options"],
          sha: sha16(JSON.stringify([r.q, r.options, r.answer])),
        });
      });
    } else if (policy.parser === "extracted_index_json") {
      const rows = JSON.parse(text);
      entry.occurrences = rows.length;
      rows.forEach((r, i) => {
        bumpSubject(r.subject);
        const s = stemKey(r.text);
        // Truncated index stems: count prefix matches against KB & runtime (diagnostic only).
        const prefixHit = s.length >= 18 && kbJson.some((k) => k.subject === r.subject && stemKey(k.q).startsWith(s));
        if (prefixHit) entry.stemOverlapKbOrStructured++;
        addProposal({
          id: `extracted-index:${i}`,
          src: relPath,
          subj: r.subject ?? "Unknown",
          label: null,
          disp: "hold",
          unit: null,
          cands: [],
          conf: "low",
          key: r.answer ?? null,
          struct: "optionless_truncated_index",
          rights: policy.rights,
          vis: "HOLD_FOR_QUALITY",
          flags: ["no_options", "no_chapter", prefixHit ? "kb_stem_prefix_match" : "no_exact_index_match"],
          sha: sha16(String(r.text ?? "")),
        });
      });
    } else if (policy.parser === "quoted_sheet") {
      const { rows } = parseQuotedSheetRows(text);
      entry.occurrences = rows.length;
      rows.forEach((r) => {
        if (r.malformed) {
          entry.flags.push(`malformed_line_${r.line}`);
          return;
        }
        const mt = matchStemOnly(null, r.stem);
        const subj = mt.effSubject ?? (/triangle|class, 75%|notes/i.test(r.stem) ? "Mathematics" : "Unknown");
        bumpSubject(subj);
        if (mt.runtime) entry.stemOverlapRuntime++;
        if (mt.kbOrStruct) entry.stemOverlapKbOrStructured++;
        else entry.unrepresentedStemCandidates++;
        addProposal({
          id: `sheet:L${r.line}`,
          src: relPath,
          loc: `L${r.line}`,
          subj,
          label: null,
          disp: "hold",
          unit: null,
          cands: [],
          conf: "low",
          key: r.answer,
          struct: "five_option_A_to_E",
          rights: policy.rights,
          vis: "HOLD_FOR_QUALITY",
          flags: ["five_options_preserve_E", subj === "Mathematics" ? "non_mdcat_math_item" : "needs_subject_and_chapter", mt.kbOrStruct ? "stem_in_kb_or_structured" : "not_matched_exact"],
          sha: sha16(JSON.stringify([r.stem, r.options, r.answer])),
        });
      });
    } else if (policy.parser === "mcquniverse_page_dump") {
      const parsed = parseMcqUniversePageDump(text, relPath);
      const folderSubject = relPath.includes("/Biology/") ? "Biology" : relPath.includes("/Chemistry/") ? "Chemistry" : relPath.includes("/Physics/") ? "Physics" : null;
      let subj = parsed.subject ?? folderSubject;
      if (!subj) {
        const slug = normalizeChapterLabel(parsed.chapter).replace(/-mcqs$/, "");
        const corroborating = kbSlugSubjects.get(slug);
        if (corroborating?.size === 1) {
          subj = [...corroborating][0];
          entry.flags.push(`subject_corroborated_from_unique_kb_chapter:${slug}`);
        } else if (corroborating && corroborating.size > 1) {
          entry.flags.push(`ambiguous_chapter_across_subjects:${[...corroborating].join("|")}`);
        }
      }
      if (folderSubject && parsed.subject && folderSubject !== parsed.subject) {
        entry.flags.push(`folder_subject_${folderSubject}_but_h1_subject_${parsed.subject}`);
      }
      const mapping = subj ? lookupPmdcLabel(subj, parsed.chapter) : null;
      entry.h1 = parsed.h1;
      entry.detectedSubject = subj;
      entry.detectedChapter = parsed.chapter;
      entry.boldedAnswerLines = parsed.boldedAnswerLines;
      entry.occurrences = parsed.stemCandidates.length;
      for (const s of parsed.stemCandidates) {
        bumpSubject(subj);
        const mt = matchStemOnly(subj, s.stem);
        if (mt.runtime) entry.stemOverlapRuntime++;
        if (mt.kbOrStruct) entry.stemOverlapKbOrStructured++;
        else entry.unrepresentedStemCandidates++;
      }
      if (!mapping) entry.flags.push(`chapter_heading_needs_review:${parsed.chapter}`);
    } else if (policy.parser === "numbered_page_dump" || policy.parser === "ark_unitwise_dump") {
      const isArk = policy.parser === "ark_unitwise_dump";
      const folderSubject = relPath.includes("/Biology/") ? "Biology" : relPath.includes("/Chemistry/") ? "Chemistry" : relPath.includes("/Physics/") ? "Physics" : null;
      const yr = relPath.match(/(20\d{2})/)?.[1] ?? null;
      const recs = isArk
        ? parseArkUnitwiseDump(text, relPath)
        : parseNumberedPageDump(text, { subject: folderSubject, year: yr, file: relPath });
      entry.occurrences = recs.length;
      if (recs.qMarkerCount !== undefined) {
        entry.qMarkerCount = recs.qMarkerCount;
        if (recs.qMarkerCount !== recs.length) entry.flags.push(`q_markers_${recs.qMarkerCount}_vs_parsed_${recs.length}`);
      }
      if (recs.answerTableStats) entry.answerTableStats = recs.answerTableStats;
      const optionHistogram = {};
      let flattenedNotation = 0;
      let complete = 0;
      let keyed = 0;
      for (const r of recs) {
        optionHistogram[r.optionCount] = (optionHistogram[r.optionCount] ?? 0) + 1;
        if (r.flattenedNotationRisk) flattenedNotation++;
        bumpSubject(r.subject);
        if (r.optionCount >= 4) complete++;
        if (r.answer) keyed++;
        const mt = matchStemOnly(r.subject, r.stem);
        if (mt.runtime) entry.stemOverlapRuntime++;
        if (mt.kbOrStruct) entry.stemOverlapKbOrStructured++;
        if (!mt.runtime && r.optionCount >= 4) entry.unrepresentedStemCandidates++;
        addProposal({
          id: r.id,
          src: relPath,
          loc: `L${r.line}${r.page ? `/P${r.page}` : ""}`,
          subj: r.subject ?? "Unknown",
          label: r.unitHeading ?? null,
          disp: isArk ? "hold" : r.subject ? "review" : "hold",
          unit: null,
          cands: [],
          conf: "low",
          key: r.answer,
          struct: `${r.optionCount}_options`,
          provenance: {
            page: r.page,
            ...(r.year ? { yearLabel: r.year, provenanceOnly: true } : {}),
            ...(isArk ? { compiler: "Ali Raza / ARK UHS 2008-2016", copyrightHold2017: true } : {}),
          },
          rights: policy.rights,
          vis: r.optionCount < 4 ? "HOLD_FOR_QUALITY" : mt.runtime ? "REPRESENTED_IN_RUNTIME_VERIFY_KEY" : "HOLD_FOR_REVIEW",
          flags: [
            ...(r.optionCount < 4 ? ["incomplete_option_parse"] : []),
            ...(r.inlineOptions ? ["inline_options"] : []),
            ...(isArk ? ["copyright_hold_ark_2017", "two_column_letter_slot_parse"] : []),
            ...(r.keySource === "ark_unit_answer_table" ? ["key_joined_from_ark_unit_answer_table"] : []),
            ...(r.keySource === "ark_unit_answer_table_cancelled_X" ? ["ark_answer_table_marked_X_cancelled"] : []),
            ...(r.flattenedNotationRisk ? ["pdf_flattened_superscripts_do_not_auto_ingest"] : []),
            ...(!r.answer ? ["no_key_in_dump_block"] : []),
            ...(!r.year ? ["no_year_label_keep_provenance_only"] : []),
          ],
          sha: sha16(JSON.stringify([r.stem, r.options, r.answer])),
        });
      }
      entry.completeFourOptionBlocks = complete;
      entry.keyedBlocks = keyed;
      entry.optionCountHistogram = optionHistogram;
      if (isArk) entry.flattenedNotationRiskBlocks = flattenedNotation;
    } else if (policy.parser === "haziq_markdown") {
      const recs = parseHaziqMarkdown(text, relPath);
      entry.occurrences = recs.length;
      entry.qMarkerCount = recs.qMarkerCount;
      if (recs.qMarkerCount !== recs.length) entry.flags.push(`q_markers_${recs.qMarkerCount}_vs_parsed_${recs.length}`);
      let completeKeyed = 0;
      let recallNotes = 0;
      let uncategorizedCount = 0;
      let corroboratedSubjectCount = 0;
      let freeTextAnswerCount = 0;
      const optionHistogram = {};
      const declaredSubjects = {};
      let dividerDisagreements = 0;
      for (const r of recs) {
        if (r.recallNote) recallNotes++;
        if (r.uncategorized) uncategorizedCount++;
        if (r.freeTextAnswer) freeTextAnswerCount++;
        optionHistogram[r.options.length] = (optionHistogram[r.options.length] ?? 0) + 1;
        // In uncategorized runs, printed dividers are low-trust context: corroborate independently where unique.
        const anyMt = r.uncategorized ? matchStemOnly(null, r.stem) : null;
        const mt = r.subject ? matchStemOnly(r.subject, r.stem) : anyMt;
        const corroborated = anyMt?.effSubject ?? null;
        const dividerConflict = Boolean(r.uncategorized && r.subject && corroborated && corroborated !== r.subject);
        if (dividerConflict) dividerDisagreements++;
        if (corroborated && (!r.subject || dividerConflict)) corroboratedSubjectCount++;
        const effSubj = dividerConflict ? corroborated : (r.subject ?? corroborated);
        const dKey = r.subject ?? "none";
        declaredSubjects[dKey] = (declaredSubjects[dKey] ?? 0) + 1;
        bumpSubject(effSubj);
        if (r.complete && r.answer) completeKeyed++;
        if (mt.runtime) entry.stemOverlapRuntime++;
        if (mt.kbOrStruct) entry.stemOverlapKbOrStructured++;
        if (!mt.runtime && !mt.kbOrStruct && r.complete) entry.unrepresentedStemCandidates++;
        // Haziq BIO/CHEM/PHY codes are legacy FSc subdivisions, not PMDC-2025 unit IDs: hold chapter proposal.
        addProposal({
          id: r.id,
          src: relPath,
          loc: `L${r.line}`,
          subj: effSubj ?? "Unknown",
          label: r.section,
          disp: "hold",
          unit: null,
          cands: [],
          conf: "low",
          key: r.answer,
          struct: r.complete ? "four_options" : r.tableOptions ? "table_or_partial_options" : `${r.options.length}_options`,
          provenance: {
            years: r.years,
            officialSample: r.officialSample,
            declaredSubject: r.subject,
            corroboratedSubject: corroborated,
            subjectBasis: dividerConflict ? "exact_stem_corroboration_overrides_unreliable_divider" : r.subject ? (r.uncategorized ? "printed_divider_uncategorized_unverified" : "coded_or_banner_heading") : corroborated ? "unique_exact_stem_corroboration" : "unresolved",
            ...(r.paperMarker ? { embeddedPaperMarker: r.paperMarker } : {}),
            ...(r.freeTextAnswer ? { freeTextAnswer: r.freeTextAnswer } : {}),
          },
          rights: policy.rights,
          vis: r.diagram ? "HOLD_DIAGRAM" : r.recallNote ? "HOLD_FOR_QUALITY" : !r.complete ? "HOLD_FOR_QUALITY" : !r.answer ? "HOLD_UNKEYED" : "HOLD_FOR_RIGHTS_AND_PLACEMENT",
          flags: [
            ...(r.officialSample ? ["marked_official_sample_by_compiler"] : []),
            ...(r.years.length ? [`compiler_year_tag_${r.years.join("_")}`] : []),
            ...(r.diagram ? ["diagram_based"] : []),
            ...(r.tableOptions ? ["table_options"] : []),
            ...(r.recallNote ? ["compiler_recall_note_not_clean_mcq"] : []),
            ...(r.uncategorized ? ["uncategorized_compilation_block"] : []),
            ...(r.format === "science_reasoning_passage" ? ["non_mdcat_science_reasoning_passage"] : []),
            ...(corroborated && (!r.subject || dividerConflict) ? [`subject_corroborated_by_exact_stem:${corroborated}`] : []),
            ...(dividerConflict ? [`printed_divider_${r.subject}_contradicted_by_exact_${corroborated}`] : []),
            ...(r.uncategorized && r.subject && !dividerConflict ? ["uncategorized_under_printed_divider_unverified"] : []),
            ...(!r.subject && !corroborated && mt.corroboratedSubjects?.length > 1 ? [`ambiguous_stem_across_subjects:${mt.corroboratedSubjects.join("|")}`] : []),
            ...(!r.subject && !corroborated && !(mt.corroboratedSubjects?.length > 1) ? ["no_subject_banner_or_exact_corroboration"] : []),
            ...(r.freeTextAnswer ? ["free_text_answer_not_letter_key"] : []),
            ...(!r.answer && !r.freeTextAnswer ? ["unkeyed_in_compilation"] : []),
            ...(!r.complete && r.options.length === 3 ? ["three_option_incomplete"] : []),
          ],
          sha: sha16(JSON.stringify([r.stem, r.options, r.answer ?? r.freeTextAnswer])),
        });
      }
      entry.completeKeyedBlocks = completeKeyed;
      entry.recallNoteBlocks = recallNotes;
      entry.uncategorizedBlocks = uncategorizedCount;
      entry.corroboratedSubjectBlocks = corroboratedSubjectCount;
      entry.freeTextAnswerBlocks = freeTextAnswerCount;
      entry.optionCountHistogram = optionHistogram;
      entry.declaredSubjectCounts = declaredSubjects;
      entry.dividerDisagreementBlocks = dividerDisagreements;
      if (recs.skippedNonQuestionMarkers) entry.skippedNonQuestionMarkers = recs.skippedNonQuestionMarkers;
    } else {
      entry.occurrences = 0;
    }
    sourceAccounting.push(entry);
  }

  // Parity among KB JSON, CSV and Practice Markdown (both index-aligned and order-independent multiset).
  const multisetDelta = (aItems, bItems) => {
    const counts = new Map();
    for (const k of aItems) counts.set(k, (counts.get(k) ?? 0) + 1);
    for (const k of bItems) counts.set(k, (counts.get(k) ?? 0) - 1);
    let missing = 0;
    let extra = 0;
    for (const v of counts.values()) {
      if (v > 0) missing += v;
      if (v < 0) extra -= v;
    }
    return { missingFromMd: missing, extraInMd: extra, identicalMultiset: missing === 0 && extra === 0 };
  };
  const formatHistogram = (items) => {
    const h = {};
    for (const f of items) h[f ?? "unmarked"] = (h[f ?? "unmarked"] ?? 0) + 1;
    return h;
  };
  const kbPracticeParity = practiceMdStems
    ? {
        practiceRows: practiceMdStems.length,
        kbRows: kbJson.length,
        sameSubjectAndStemAtIndex: practiceMdStems.filter(
          (r, i) => kbJson[i] && r.subject === kbJson[i].subject && stemKey(r.stem) === stemKey(kbJson[i].q)
        ).length,
        ...multisetDelta(
          kbJson.map((r) => `${r.subject}|${stemKey(r.q)}|${r.format ?? "unmarked"}`),
          practiceMdStems.map((r) => `${r.subject}|${stemKey(r.stem)}|${r.format}`)
        ),
        kbFormats: formatHistogram(kbJson.map((r) => r.format)),
        mdFormats: formatHistogram(practiceMdStems.map((r) => r.format)),
      }
    : null;

  // 5b. Truncated-stem prefix + trailing-page-suffix repair candidates within runtime (review only).
  const runtimeComplete = allRuntime.map(({ q }) => q).filter((q) => q.correct_answer && !hasIncompleteOptions(q));
  const stemPrefixIndex = new Map();
  for (const q of runtimeComplete) {
    const sk = stemKey(q.question_text);
    if (sk.length < 30) continue;
    const bucket = `${q.subject}|${sk.slice(0, 30)}`;
    if (!stemPrefixIndex.has(bucket)) stemPrefixIndex.set(bucket, []);
    stemPrefixIndex.get(bucket).push(q);
  }
  const truncationPageCandidates = [];
  for (const group of stemPrefixIndex.values()) {
    if (group.length < 2) continue;
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const a = group[i];
        const b = group[j];
        const sa = stemKey(a.question_text);
        const sb = stemKey(b.question_text);
        if (sa === sb || (!sa.startsWith(sb) && !sb.startsWith(sa))) continue;
        const optsA = [a.option_a, a.option_b, a.option_c, a.option_d];
        const optsB = [b.option_a, b.option_b, b.option_c, b.option_d];
        const stripList = (list) => list.map((o) => {
          const base = o.replace(/\s+\d{1,3}\s*$/, "");
          return /[\p{L}]/u.test(base) ? base : o;
        });
        const cleanA = stripList(optsA);
        const cleanB = stripList(optsB);
        if (!optionKeySetEquals(cleanA, cleanB)) continue;
        const ansA = optionKey(correctOptionOf(cleanA, a.correct_answer));
        const ansB = optionKey(correctOptionOf(cleanB, b.correct_answer));
        if (ansA !== ansB) continue;
        truncationPageCandidates.push({
          shorterKey: sa.length < sb.length ? a.key : b.key,
          fullerKey: sa.length < sb.length ? b.key : a.key,
          subject: a.subject,
          correctOptionText: correctOptionOf(cleanA, a.correct_answer),
          rawOptionsDifferOnlyByTrailingNumber: JSON.stringify(optsA.map(optionKey).sort()) !== JSON.stringify(optsB.map(optionKey).sort()),
        });
      }
    }
  }

  // 6. Near-duplicate candidates across runtime + complete structured + complete KB (review only).
  const nearInput = [];
  const seenNear = new Set();
  for (const p of proposals) {
    if (nearInput.length > 30000) break;
    const isRuntime = p.src.startsWith("lib/") && p.struct === undefined;
    const isCompleteCandidate = p.struct === "four_option_keyed_with_explanation" || p.struct === "four_option_mcq";
    if (!isRuntime && !isCompleteCandidate) continue;
    let stem = null;
    let subject = p.subj;
    if (isRuntime) {
      const q = byKey.get(p.id);
      if (!q || hasIncompleteOptions(q)) continue;
      stem = q.question_text;
    } else if (p.src.includes("_mcquniverse")) {
      const rec = structured.find((r) => r.id === p.id);
      if (!rec) continue;
      stem = rec.stem;
    } else if (p.id.startsWith("kb:")) {
      const rec = kbJson[Number(p.id.slice(3))];
      if (!rec) continue;
      stem = rec.q;
    }
    if (!stem) continue;
    const dedupKey = `${subject}|${stemKey(stem)}`;
    if (seenNear.has(dedupKey)) continue;
    seenNear.add(dedupKey);
    const bucket = p.unit ?? (p.disp === "legacy" ? `LEGACY:${normalizeChapterLabel(p.resolved ?? p.label ?? "")}` : p.disp === "paper_set_provenance" ? `SET:${subject}` : p.disp === "unplaced_bucket" || p.disp === "withheld_file_bucket" ? "UNFILED" : `REVIEW:${normalizeChapterLabel(p.resolved ?? p.label ?? "")}`);
    nearInput.push({ id: p.id, subject, bucket, stem, exactId: dedupKey });
  }
  const nearDuplicates = findNearDuplicatePairs(nearInput, { threshold: 0.85, maxPairs: 5000 });

  // 7. Canonical 61-unit coverage matrix (science units carry KB/structured/notes detail).
  const unitMatrix = PMDC_UNITS.map((u) => {
    const unitProposals = proposals.filter((p) => p.unit === u.id);
    const isRuntimeRow = (p) => p.src.startsWith("lib/") && p.struct === undefined;
    return {
      unitId: u.id,
      subject: u.subject,
      unit: u.unit,
      title: u.title,
      titleStatus: u.title_status,
      // Manifest-cleared public rows (public-topicals-core gate) vs pre-hold label rows.
      runtimeExactChapterRows: unitProposals.filter((p) => isRuntimeRow(p) && p.vis === "PUBLIC_PMDC_UNIT" && p.publicGate === "approved_public").length,
      runtimeReviewPrimaryRows: unitProposals.filter((p) => isRuntimeRow(p) && p.vis === "PUBLIC_REVIEW_GROUPING" && p.publicGate === "approved_public").length,
      runtimeLabelledExactChapterRows: unitProposals.filter((p) => isRuntimeRow(p) && p.vis === "PUBLIC_PMDC_UNIT").length,
      runtimeLabelledReviewPrimaryRows: unitProposals.filter((p) => isRuntimeRow(p) && p.vis === "PUBLIC_REVIEW_GROUPING").length,
      runtimeRightsHeldExactChapterRows: unitProposals.filter((p) => isRuntimeRow(p) && p.vis === "PUBLIC_PMDC_UNIT" && p.publicGate === "held_unclear_rights").length,
      runtimeRightsHeldReviewPrimaryRows: unitProposals.filter((p) => isRuntimeRow(p) && p.vis === "PUBLIC_REVIEW_GROUPING" && p.publicGate === "held_unclear_rights").length,
      runtimeKeyedRows: unitProposals.filter((p) => isRuntimeRow(p) && p.key).length,
      runtimePublicKeyedRows: unitProposals.filter((p) => isRuntimeRow(p) && p.key && p.publicGate === "approved_public").length,
      kbCompleteMcq: unitProposals.filter((p) => p.src.endsWith("mdcat_question_bank.json") && p.struct === "four_option_mcq").length,
      kbOptionlessShortAnswer: unitProposals.filter((p) => p.src.endsWith("mdcat_question_bank.json") && p.struct !== "four_option_mcq").length,
      kbCompletedByStructured: unitProposals.filter((p) => p.rel === "short_answer_losslessly_completed_by_structured").length,
      structuredTotal: unitProposals.filter((p) => p.src.includes("_mcquniverse")).length,
      structuredOnlyNotInKb: unitProposals.filter((p) => p.rel === "structured_only").length,
      handWrittenRows: unitProposals.filter((p) => p.origin === "first_party_original").length,
    };
  });

  // Verify read-only: every watched input still hashes identically.
  const mutatedInputs = watchedInputs.filter((f) => sha256(readFileSync(f)) !== beforeHashes.get(f));
  assert.deepEqual(mutatedInputs, [], `Read-only reconciler must not mutate inputs: ${mutatedInputs.join(", ")}`);

  // Conservation invariants.
  assert.equal(runtimeStats.publicChapter + runtimeStats.publicSet + runtimeStats.excluded, allRuntime.length);
  assert.equal(runtimeStats.keyed + runtimeStats.unkeyed, allRuntime.length);
  assert.equal(Object.values(runtimeStats.byPublicGate).reduce((n, v) => n + v, 0), allRuntime.length);
  assert.deepEqual(runtimeStats.unmappedNonSetLabels, []);
  assert.deepEqual(runtimeStats.unknownProvenance, []);
  assert.equal(contentParity.missingInContent, 0);
  assert.equal(contentParity.extraInContent, 0);
  assert.equal(contentParity.medicalRows, allRuntime.length);
  assert.equal(handwrittenStats.missingTaxonomy, 0);
  assert.ok(!sourceAccounting.some((s) => s.parser === "none" && s.kind === "unclassified"), "Every KB file needs a parser/policy");
  assert.equal(
    kbReconciliation.completedShortAnswerFromStructured +
      kbReconciliation.mcqAgreeConservative +
      kbReconciliation.mcqAgreeAlnumOnlySignOrPunctDiff +
      kbReconciliation.mcqDiffSameAnswerMinorDistractor +
      kbReconciliation.mcqDiffNotationSpacingOnly +
      kbReconciliation.mcqDiffTrueAnswerOrSetConflict +
      kbReconciliation.incompleteWithStructuredTwin +
      kbReconciliation.kbWithoutStructuredTwin,
    kbJson.length
  );

  const unclassifiedParsers = sourceAccounting.filter((s) => s.kind === "unclassified").map((s) => s.path);
  const summary = {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    duration_ms: Date.now() - started,
    mode: "read_only_dry_run_no_bank_or_db_writes",
    curriculumVersion: "PMDC-2025",
    canonicalRegistry: "data/question-bank/pmdc-2025-units.json",
    scopeBoundary: {
      trackedSandboxInputsOnly: true,
      absentLocalCorporaKeptOutOfScope: [
        "data/MCQS_FINAL/",
        "data/MCQS/",
        "data/MCQS_INBOX/",
        "data/AUDIT-2026-11-29/",
        "question-keys/resolved.json",
        "private-corpus/ payload",
        "data/papers/pmdc/2025-2026-curriculum.pdf (referenced by app/syllabus/mdcat; English/LR exact headings not re-extracted)",
      ],
      liveSupabaseEdwebQuestions: 0,
      googleDriveNote: "Document from Haziq.pdf (17bJ1yDuzbkJ-oG6afpjVFHS5ZkTbqs9g) is image-only (needs OCR); coaching/KIPS/STEPS/Mentr folders remain rights-restricted; no MCQS_FINAL export or PMDC curriculum PDF found in Drive search.",
    },
    inputsVerifiedUnchanged: watchedInputs.length,
    runtime: runtimeStats,
    runtimeAuditByCode,
    answerDistribution,
    contentParity,
    contentIndexPresent: !!indexDoc,
    handwritten: handwrittenStats,
    kbReconciliation: { ...kbReconciliation, diffRecords: kbReconciliation.diffRecords.slice(0, 40) },
    kbPracticeParity,
    csvParity,
    duplicates: {
      runtimeExactContentClusters: exactClusters.length,
      runtimeExactExtraRows: exactClusters.reduce((n, g) => n + g.length - 1, 0),
      runtimeExactClusters: exactClusters.map((keys) => ({
        keys,
        where: keys.map((k) => {
          const q = byKey.get(k);
          return `${q.subject}/${resolveChapter(q.subject, q.chapter)}`;
        }),
      })),
      runtimeTrailingPageNumberPairs: pageSuffixPairs.length,
      pageSuffixPairs,
      runtimeCompleteOptionSetKeyConflicts: optionSetConflicts.length,
      truncationAndPageSuffixCandidates: truncationPageCandidates.length,
      truncationAndPageSuffixWithTrailingNumber: truncationPageCandidates.filter((p) => p.rawOptionsDifferOnlyByTrailingNumber).length,
      truncationPageCandidates,
      nearDuplicateBands: {
        "0.95_to_1.00": nearDuplicates.pairs.filter((p) => p.jaccard >= 0.95).length,
        "0.90_to_0.94": nearDuplicates.pairs.filter((p) => p.jaccard >= 0.9 && p.jaccard < 0.95).length,
        "0.85_to_0.89": nearDuplicates.pairs.filter((p) => p.jaccard >= 0.85 && p.jaccard < 0.9).length,
      },
      nearDuplicateThreshold: 0.85,
      nearDuplicateUniqueStemsScanned: nearInput.length,
      nearDuplicatePairsEmitted: nearDuplicates.pairs.length,
      nearDuplicateTruncated: nearDuplicates.truncated,
      nearDuplicatePairs: nearDuplicates.pairs,
    },
    keyConflicts: {
      uniqueStemRuntimePairs: crossSourceKeyConflicts.length,
      byTriage: conflictByTriage,
      byRuntimeChapter: conflictByChapter,
      records: crossSourceKeyConflicts,
      policy: "Candidate-vs-runtime conflicts are review items, not proof that the runtime key is wrong: structured MCQUniverse files carry an all-D slot artefact and KB rows store answer text. Compare option text, option order and independent official keys before any change; never auto-merge or reshuffle.",
    },
    proposals: {
      total: proposals.length,
      byDisposition: proposals.reduce((m, p) => ((m[p.disp] = (m[p.disp] ?? 0) + 1), m), {}),
      byVisibility: proposals.reduce((m, p) => ((m[p.vis] = (m[p.vis] ?? 0) + 1), m), {}),
      bySourcePrefix: proposals.reduce((m, p) => {
        const prefix = p.src.startsWith("lib/") ? "runtime_banks" : p.src.includes("_mcquniverse") ? "structured_mcquniverse_md" : p.src;
        m[prefix] = (m[prefix] ?? 0) + 1;
        return m;
      }, {}),
      jsonlFields: ["id", "src", "loc", "subj", "label", "resolved", "disp", "unit", "cands", "topic", "conf", "key", "struct", "origin", "rel", "runtime", "runtimeKeys", "conflict", "rights", "vis", "flags", "provenance", "sha"],
    },
    unitMatrix,
    sourceAccounting,
    unclassifiedParsers,
  };

  if (write) {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(path.join(outDir, "tracked-corpus-reconciliation.json"), JSON.stringify(summary, null, 2) + "\n", "utf8");
    writeFileSync(
      path.join(outDir, "tracked-placement-proposals.jsonl"),
      proposals.map((p) => JSON.stringify(p)).join("\n") + "\n",
      "utf8"
    );
    writeFileSync(path.join(outDir, "tracked-source-accounting.json"), JSON.stringify({
      generated_at: summary.generated_at,
      policy: "Metadata-only file accounting. No source file or runtime bank is modified.",
      files: sourceAccounting,
    }, null, 2) + "\n", "utf8");
  }

  return { summary, proposals, sourceAccounting };
}

function optionKeySetEquals(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  const sa = a.map(optionKey).sort();
  const sb = b.map(optionKey).sort();
  return sa.every((v, i) => v === sb[i]) && sa.every(Boolean);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const checkOnly = process.argv.includes("--check");
  const outIdx = process.argv.indexOf("--out-dir");
  const outDir = outIdx > 0 && process.argv[outIdx + 1] ? path.resolve(process.argv[outIdx + 1]) : DEFAULT_OUT_DIR;
  const { summary } = runReconciliation({ write: !checkOnly, outDir });
  console.log(JSON.stringify({
    mode: checkOnly ? "check_no_writes" : "wrote_metadata_audits",
    outDir: checkOnly ? null : rel(outDir),
    durationMs: summary.duration_ms,
    runtime: {
      total: summary.runtime.total,
      publicChapter: summary.runtime.publicChapter,
      publicSet: summary.runtime.publicSet,
      excluded: summary.runtime.excluded,
      keyed: summary.runtime.keyed,
      unkeyed: summary.runtime.unkeyed,
      auditByCode: summary.runtimeAuditByCode,
    },
    kb: {
      total: summary.kbReconciliation.kbTotal,
      completedShortAnswer: summary.kbReconciliation.completedShortAnswerFromStructured,
      mcqAgreeConservative: summary.kbReconciliation.mcqAgreeConservative,
      mcqAgreeAlnumOnly: summary.kbReconciliation.mcqAgreeAlnumOnlySignOrPunctDiff,
      sameAnswerMinorEdit: summary.kbReconciliation.mcqDiffSameAnswerMinorDistractor,
      notationSpacingOnly: summary.kbReconciliation.mcqDiffNotationSpacingOnly,
      trueAnswerOrSetConflict: summary.kbReconciliation.mcqDiffTrueAnswerOrSetConflict,
      structuredTotal: summary.kbReconciliation.structuredTotal,
      structuredNotInKb: summary.kbReconciliation.structuredNotInKb,
    },
    duplicates: {
      exactClusters: summary.duplicates.runtimeExactContentClusters,
      pageSuffixPairs: summary.duplicates.runtimeTrailingPageNumberPairs,
      nearPairs: summary.duplicates.nearDuplicatePairsEmitted,
      nearTruncated: summary.duplicates.nearDuplicateTruncated,
    },
    crossSourceKeyConflicts: { uniquePairs: summary.keyConflicts.uniqueStemRuntimePairs, byTriage: summary.keyConflicts.byTriage },
    kbFilesAccounted: summary.sourceAccounting.length,
    unclassifiedParsers: summary.unclassifiedParsers,
    proposals: summary.proposals.total,
    inputsVerifiedUnchanged: summary.inputsVerifiedUnchanged,
  }, null, 2));
}
