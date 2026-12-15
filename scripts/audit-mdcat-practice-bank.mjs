#!/usr/bin/env node
/**
 * Read-only structural inventory for the tracked MDCAT practice bank.
 * Run: node scripts/audit-mdcat-practice-bank.mjs
 * Writes metadata only; it never edits source questions or runtime topicals.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { taxonomyLeavesForUnit } from "../lib/mdcat-topics.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = path.join(root, "knowledge-base/questions/MDCAT_Practice_Questions.md");
const outputPath = path.join(root, "data/question-bank/audits/mdcat-practice-bank-inventory.json");
const reconciliationOutputPath = path.join(root, "data/question-bank/audits/mdcat-existing-bank-reconciliation.json");
const crosswalkPath = path.join(root, "data/question-bank/mdcat-chapter-crosswalk.json");
const crosswalk = JSON.parse(readFileSync(crosswalkPath, "utf8"));
const pmdcRegistryPath = path.join(root, "data/question-bank/pmdc-2025-units.json");
const pmdcRegistryRaw = readFileSync(pmdcRegistryPath, "utf8");
const pmdcRegistry = JSON.parse(pmdcRegistryRaw);
const normalizeLabel = value => String(value ?? "")
  .trim()
  .replace(/-mcqs$/i, "")
  .replace(/&/g, " and ")
  .toLowerCase()
  .replace(/^s\s+and\s+p\s+block\b/, "s and p block")
  .replace(/[^a-z0-9]+/g, " ")
  .trim();
const pmdcLabelRows = new Map();
for (const entry of pmdcRegistry.labels) {
  const key = `${entry.subject}|${normalizeLabel(entry.label)}`;
  if (!pmdcLabelRows.has(key)) pmdcLabelRows.set(key, entry);
}
const normalize = value => String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const crosswalkRows = new Map();
for (const [crosswalkSubject, entries] of Object.entries(crosswalk.subjects)) {
  for (const [sourceChapter, candidateChapter, status, note, unitId] of entries) {
    crosswalkRows.set(`${crosswalkSubject}|${normalize(sourceChapter)}`, { candidateChapter, status, note, unitId: unitId ?? null });
  }
}

const taxonomyPath = path.join(root, "lib/mdcat-topics.ts");
const taxonomyRaw = readFileSync(taxonomyPath, "utf8");
// Leaf resolution uses the typed taxonomy seam (subject-scoped, unit-verified), never regex scraping.

const runtimeBankPath = path.join(root, "lib/topicals-bank.ts");
const runtimeBankRaw = readFileSync(runtimeBankPath, "utf8");
const normalizeStem = value => String(value ?? "").toLowerCase().normalize("NFKC").replace(/[^a-z0-9]+/g, " ").trim();
const fingerprintStem = value => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
};
function readSingleQuoted(source, start) {
  let value = "";
  let escaped = false;
  for (let index = start; index < source.length; index++) {
    const character = source[index];
    if (escaped) {
      value += character === "n" ? "\n" : character === "r" ? "\r" : character === "t" ? "\t" : character;
      escaped = false;
      continue;
    }
    if (character === "\\") { escaped = true; continue; }
    if (character === "'") return { value, end: index + 1 };
    value += character;
  }
  return null;
}
const runtimeStemSet = new Set();
const runtimeFullRecordSet = new Set();
let runtimeBankRows = 0;
let runtimeCursor = 0;
while ((runtimeCursor = runtimeBankRaw.indexOf("question_text: '", runtimeCursor)) >= 0) {
  const parsed = readSingleQuoted(runtimeBankRaw, runtimeCursor + "question_text: '".length);
  if (!parsed) break;
  const stem = normalizeStem(parsed.value);
  runtimeStemSet.add(stem);
  const tail = runtimeBankRaw.slice(parsed.end, parsed.end + 2500);
  const fieldValue = field => {
    const fieldIndex = tail.indexOf(`${field}: '`);
    if (fieldIndex < 0) return "";
    return normalizeStem(readSingleQuoted(tail, fieldIndex + field.length + 3)?.value ?? "");
  };
  const answer = tail.match(/correct_answer:\s*'([ABCD])'/)?.[1] ?? "";
  const options = ["option_a", "option_b", "option_c", "option_d"].map(fieldValue);
  if (answer && options.every(Boolean)) runtimeFullRecordSet.add(JSON.stringify([stem, ...options, answer]));
  runtimeBankRows++;
  runtimeCursor = parsed.end;
}

const raw = readFileSync(sourcePath, "utf8");
const lines = raw.split(/\r?\n/);
let subject = null;
let chapter = null;
const records = [];
const stemOccurrenceLines = new Map();
const stemByOccurrence = new Map();

for (let i = 0; i < lines.length; i++) {
  const subjectMatch = lines[i].match(/^##\s+(Biology|Chemistry|Physics)\b/);
  if (subjectMatch) { subject = subjectMatch[1]; chapter = null; continue; }
  const chapterMatch = lines[i].match(/^###\s+(.+?)\s+\((\d+)\s+Questions?\)/);
  if (chapterMatch) { chapter = chapterMatch[1]; continue; }
  const questionMatch = lines[i].match(/^\s*\*\*Q(\d+)\.\*\*\s*(.*)$/);
  if (!questionMatch) continue;

  let end = i + 1;
  while (end < lines.length &&
    !/^\s*\*\*Q\d+\.\*\*/.test(lines[end]) &&
    !/^##\s+(Biology|Chemistry|Physics)\b/.test(lines[end]) &&
    !/^###\s+/.test(lines[end])) end++;

  const block = lines.slice(i, end);
  const normalizedStem = normalizeStem(questionMatch[2]);
  const stemLines = stemOccurrenceLines.get(normalizedStem) ?? [];
  stemLines.push(i + 1);
  stemOccurrenceLines.set(normalizedStem, stemLines);
  const chapterMapping = crosswalkRows.get(`${subject}|${normalize(chapter)}`);
  const chapterMappingStatus = chapterMapping?.status ?? "missing_crosswalk";
  const canonicalTopics = chapterMappingStatus === "map"
    ? taxonomyLeavesForUnit(subject, chapterMapping?.unitId, chapterMapping?.candidateChapter, chapter)
    : [];
  const pmdcMapping = pmdcLabelRows.get(`${subject}|${normalizeLabel(chapter)}`) ?? null;
  const options = block.map(line => line.match(/^\s*\*\*([A-D])\.\*\*\s*(.*)$/)).filter(Boolean);
  const marked = block.map(line => line.match(/^\s*\*\*([A-D])\.\*\*.*✓/)).filter(Boolean).map(match => match[1]);
  const answerPresent = block.some(line => /^\s*\*\*Answer:\*\*/i.test(line));
  let structuralStatus = "incomplete_option_set";
  if (options.length === 4 && marked.length === 1) structuralStatus = "four_option_marked_candidate";
  else if (options.length === 4) structuralStatus = "four_options_marking_missing_or_ambiguous";
  else if (options.length === 0) structuralStatus = "answer_only_no_options";

  const normalizedOptions = ["A", "B", "C", "D"].map(letter => {
    const option = options.find(row => row[1] === letter);
    return option ? normalizeStem(option[2].replace(/\s*✓\s*$/, "")) : "";
  });
  const comparableFullRecord = options.length === 4 && marked.length === 1 &&
    new Set(options.map(option => option[1])).size === 4 && normalizedOptions.every(Boolean);
  const sourceFullRecordKey = comparableFullRecord
    ? JSON.stringify([normalizedStem, ...normalizedOptions, marked[0]])
    : null;
  const exactRecordMatch = sourceFullRecordKey !== null && runtimeFullRecordSet.has(sourceFullRecordKey);
  const sameStemDifferentRecord = comparableFullRecord && runtimeStemSet.has(normalizedStem) && !exactRecordMatch;

  records.push({
    source_occurrence_id: `MDCAT_Practice_Questions.md:L${i + 1}`,
    source_line: i + 1,
    subject,
    source_chapter: chapter,
    source_question_number: Number(questionMatch[1]),
    stem_fingerprint_fnv1a32: fingerprintStem(normalizedStem),
    existing_topicals_exact_stem_match: runtimeStemSet.has(normalizedStem),
    comparable_full_record: comparableFullRecord,
    existing_topicals_exact_record_match: exactRecordMatch,
    existing_topicals_same_stem_different_record: sameStemDifferentRecord,
    content_integrity_flags: [
      ...( /want to look through some mcqs|upcoming tests|grammar tests|sign up|login|subscribe|visit our/i.test(questionMatch[2]) ? ["navigation_or_promotion_text"] : [] ),
      ...( runtimeStemSet.has(normalizedStem) ? ["exact_stem_already_in_runtime_topicals"] : [] ),
      ...( exactRecordMatch ? ["exact_record_already_in_runtime_topicals"] : [] ),
      ...( sameStemDifferentRecord ? ["same_stem_different_record_review"] : [] ),
    ],
    option_count: options.length,
    option_letters: options.map(option => option[1]),
    marked_correct_option_letters: marked,
    answer_text_present: answerPresent,
    structural_status: structuralStatus,
    syllabus_version: "PMDC-2025-provisional",
    chapter_mapping_status: chapterMappingStatus,
    candidate_chapter: chapterMapping?.candidateChapter ?? null,
    mapped_chapter: chapterMappingStatus === "map" ? chapterMapping.candidateChapter : null,
    mapping_note: chapterMapping?.note ?? "No matching source chapter row in crosswalk.",
    pmdc_unit_id: chapterMapping?.unitId ?? pmdcMapping?.unit_id ?? null,
    pmdc_candidate_unit_ids: pmdcMapping?.candidate_unit_ids ?? (chapterMapping?.unitId ? [chapterMapping.unitId] : []),
    pmdc_registry_disposition: pmdcMapping?.disposition ?? null,
    pmdc_confidence: chapterMappingStatus === "map" && chapterMapping?.unitId ? "high" : (pmdcMapping?.confidence ?? null),
    mapped_topic: canonicalTopics.length === 1 ? canonicalTopics[0] : null,
    topic_classification_status: canonicalTopics.length === 1 ? "mapped_single_topic_chapter" : canonicalTopics.length > 1 ? "review_multiple_topics" : "not_classified"
  });
  stemByOccurrence.set(`MDCAT_Practice_Questions.md:L${i + 1}`, normalizedStem);
  i = end - 1;
}
for (const record of records) {
  if ((stemOccurrenceLines.get(stemByOccurrence.get(record.source_occurrence_id)) ?? []).length > 1 && !record.content_integrity_flags.includes("navigation_or_promotion_text")) {
    record.content_integrity_flags.push("duplicate_stem_occurrence");
  }
}

const countBy = selector => records.reduce((counts, record) => {
  const key = selector(record);
  counts[key] = (counts[key] ?? 0) + 1;
  return counts;
}, {});
const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  source_path: "knowledge-base/questions/MDCAT_Practice_Questions.md",
  crosswalk_path: "data/question-bank/mdcat-chapter-crosswalk.json",
  crosswalk_git_blob_sha: createHash("sha1").update(`blob ${Buffer.byteLength(readFileSync(crosswalkPath, "utf8"))}\0`).update(readFileSync(crosswalkPath, "utf8")).digest("hex"),
  pmdc_registry_path: "data/question-bank/pmdc-2025-units.json",
  pmdc_registry_git_blob_sha: createHash("sha1").update(`blob ${Buffer.byteLength(pmdcRegistryRaw)}\0`).update(pmdcRegistryRaw).digest("hex"),
  runtime_topicals_path: "lib/topicals-bank.ts",
  runtime_topicals_git_blob_sha: createHash("sha1").update(`blob ${Buffer.byteLength(runtimeBankRaw)}\0`).update(runtimeBankRaw).digest("hex"),
  taxonomy_path: "lib/mdcat-topics.ts",
  taxonomy_git_blob_sha: createHash("sha1").update(`blob ${Buffer.byteLength(taxonomyRaw)}\0`).update(taxonomyRaw).digest("hex"),
  crosswalk_status: crosswalk.status,
  source_git_blob_sha: createHash("sha1").update(`blob ${Buffer.byteLength(raw)}\0`).update(raw).digest("hex"),
  syllabus_context: {
    active_reference: "PMDC-2025",
    status: "provisional_until_official_2027_syllabus_is_published",
    note: "Source chapter labels are preserved. This inventory does not claim question-level mapping to PMDC 2025 or a future 2027 syllabus. Reconcile mappings after official PMDC 2027 publication."
  },
  totals: {
    question_occurrences: records.length,
    by_subject: countBy(record => record.subject),
    by_source_chapter: countBy(record => `${record.subject} :: ${record.source_chapter}`),
    by_structural_status: countBy(record => record.structural_status),
    option_count_distribution: countBy(record => String(record.option_count)),
    records_with_answer_text: records.filter(record => record.answer_text_present).length,
    by_chapter_mapping_status: countBy(record => record.chapter_mapping_status),
    mapped_to_chapter: records.filter(record => record.mapped_chapter).length,
    by_pmdc_registry_disposition: countBy(record => record.pmdc_registry_disposition ?? "unmapped"),
    by_pmdc_unit_id: countBy(record => record.pmdc_unit_id ?? (record.pmdc_registry_disposition === "hold" ? "HOLD" : "REVIEW_OR_UNMAPPED")),
    missing_crosswalk_occurrence_ids: records.filter(record => record.chapter_mapping_status === "missing_crosswalk").map(record => record.source_occurrence_id),
    topic_classification_status: countBy(record => record.topic_classification_status),
    topic_classified: records.filter(record => record.mapped_topic).length,
    topic_classification_method: "single_leaf_topic_from_deterministic_chapter_mapping",
    existing_topicals_rows_scanned: runtimeBankRows,
    exact_stem_overlap_with_existing_topicals: records.filter(record => record.existing_topicals_exact_stem_match).length,
    exact_full_record_matches_with_existing_topicals: records.filter(record => record.existing_topicals_exact_record_match).length,
    same_stem_different_record_candidates: records.filter(record => record.existing_topicals_same_stem_different_record || record.content_integrity_flags.includes("same_stem_different_record_review")).length,
    unique_four_option_marked_candidates_not_in_existing_topicals: records.filter(record => record.comparable_full_record && !record.existing_topicals_exact_stem_match).length,
    navigation_or_promotion_records: records.filter(record => record.content_integrity_flags.includes("navigation_or_promotion_text")).length,
    records_with_duplicate_stem_flag: records.filter(record => record.content_integrity_flags.includes("duplicate_stem_occurrence")).length
  },
  records
};

mkdirSync(path.dirname(outputPath), { recursive: true });
writeFileSync(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
const reconciliation = {
  generated_at: report.generated_at,
  source_path: report.source_path,
  runtime_topicals_path: "lib/topicals-bank.ts",
  runtime_topicals_git_blob_sha: report.runtime_topicals_git_blob_sha,
  totals: {
    source_occurrences: records.length,
    runtime_topicals_rows_scanned: runtimeBankRows,
    exact_stem_overlap: records.filter(record => record.existing_topicals_exact_stem_match).length,
    exact_full_record_matches: records.filter(record => record.existing_topicals_exact_record_match).length,
    same_stem_different_record_review: records.filter(record => record.existing_topicals_same_stem_different_record).length,
    four_option_marked_candidates_not_in_runtime_bank: records.filter(record => record.option_count === 4 && record.marked_correct_option_letters.length === 1 && !record.existing_topicals_exact_stem_match).length,
    navigation_or_promotion_records: records.filter(record => record.content_integrity_flags.includes("navigation_or_promotion_text")).length,
    duplicate_stem_occurrences: records.filter(record => record.content_integrity_flags.includes("duplicate_stem_occurrence")).length
  },
  occurrence_ids: {
    exact_full_record_matches: records.filter(record => record.existing_topicals_exact_record_match).map(record => record.source_occurrence_id),
    same_stem_different_record_review: records.filter(record => record.existing_topicals_same_stem_different_record).map(record => record.source_occurrence_id),
    four_option_marked_candidates_not_in_runtime_bank: records.filter(record => record.comparable_full_record && !record.existing_topicals_exact_stem_match).map(record => record.source_occurrence_id),
    navigation_or_promotion_records: records.filter(record => record.content_integrity_flags.includes("navigation_or_promotion_text")).map(record => record.source_occurrence_id),
    duplicate_stem_occurrences: records.filter(record => record.content_integrity_flags.includes("duplicate_stem_occurrence")).map(record => record.source_occurrence_id)
  },
  policy: "Exact record matches are duplicate candidates, not deletion instructions. Same-stem/different-record rows require human comparison. No source record is removed or imported."
};
writeFileSync(reconciliationOutputPath, JSON.stringify(reconciliation, null, 2) + "\n", "utf8");
console.log(JSON.stringify({ ...report.totals, reconciliation: reconciliation.totals }, null, 2));
