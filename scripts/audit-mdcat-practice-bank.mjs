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

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = path.join(root, "knowledge-base/questions/MDCAT_Practice_Questions.md");
const outputPath = path.join(root, "data/question-bank/audits/mdcat-practice-bank-inventory.json");
const crosswalkPath = path.join(root, "data/question-bank/mdcat-chapter-crosswalk.json");
const crosswalk = JSON.parse(readFileSync(crosswalkPath, "utf8"));
const normalize = value => String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const crosswalkRows = new Map();
for (const [crosswalkSubject, entries] of Object.entries(crosswalk.subjects)) {
  for (const [sourceChapter, candidateChapter, status, note] of entries) {
    crosswalkRows.set(`${crosswalkSubject}|${normalize(sourceChapter)}`, { candidateChapter, status, note });
  }
}

const taxonomyPath = path.join(root, "lib/mdcat-topics.ts");
const taxonomyRaw = readFileSync(taxonomyPath, "utf8");
const taxonomyRows = new Map();
const chapterBlock = /\{\s*name:\s*'([^']+)',\s*topics:\s*\[/g;
let chapterMatch;
while ((chapterMatch = chapterBlock.exec(taxonomyRaw))) {
  const chapterName = chapterMatch[1];
  const blockStart = chapterBlock.lastIndex;
  let depth = 1;
  let quoted = false;
  let escaped = false;
  for (let index = blockStart; index < taxonomyRaw.length; index++) {
    const character = taxonomyRaw[index];
    if (quoted) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === "'") quoted = false;
      continue;
    }
    if (character === "'") { quoted = true; continue; }
    if (character === "[") depth++;
    if (character === "]") {
      depth--;
      if (depth === 0) {
        const topics = [...taxonomyRaw.slice(blockStart, index).matchAll(/name:\s*'([^']+)'/g)].map(match => match[1]);
        taxonomyRows.set(chapterName, topics);
        chapterBlock.lastIndex = index + 1;
        break;
      }
    }
  }
}

const raw = readFileSync(sourcePath, "utf8");
const lines = raw.split(/\r?\n/);
let subject = null;
let chapter = null;
const records = [];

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
  const chapterMapping = crosswalkRows.get(`${subject}|${normalize(chapter)}`);
  const chapterMappingStatus = chapterMapping?.status ?? "missing_crosswalk";
  const canonicalTopics = chapterMappingStatus === "map" ? (taxonomyRows.get(chapterMapping.candidateChapter) ?? []) : [];
  const options = block.map(line => line.match(/^\s*\*\*([A-D])\.\*\*\s*(.*)$/)).filter(Boolean);
  const marked = block.map(line => line.match(/^\s*\*\*([A-D])\.\*\*.*✓/)).filter(Boolean).map(match => match[1]);
  const answerPresent = block.some(line => /^\s*\*\*Answer:\*\*/i.test(line));
  let structuralStatus = "incomplete_option_set";
  if (options.length === 4 && marked.length === 1) structuralStatus = "four_option_marked_candidate";
  else if (options.length === 4) structuralStatus = "four_options_marking_missing_or_ambiguous";
  else if (options.length === 0) structuralStatus = "answer_only_no_options";

  records.push({
    source_occurrence_id: \`MDCAT_Practice_Questions.md:L\${i + 1}\`,
    source_line: i + 1,
    subject,
    source_chapter: chapter,
    source_question_number: Number(questionMatch[1]),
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
    mapped_topic: canonicalTopics.length === 1 ? canonicalTopics[0] : null,
    topic_classification_status: canonicalTopics.length === 1 ? "mapped_single_topic_chapter" : canonicalTopics.length > 1 ? "review_multiple_topics" : "not_classified"
  });
  i = end - 1;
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
    by_source_chapter: countBy(record => \`\${record.subject} :: \${record.source_chapter}\`),
    by_structural_status: countBy(record => record.structural_status),
    option_count_distribution: countBy(record => String(record.option_count)),
    records_with_answer_text: records.filter(record => record.answer_text_present).length,
    by_chapter_mapping_status: countBy(record => record.chapter_mapping_status),
    mapped_to_chapter: records.filter(record => record.mapped_chapter).length,
    topic_classification_status: countBy(record => record.topic_classification_status),
    topic_classified: records.filter(record => record.mapped_topic).length,
    topic_classification_method: "single_leaf_topic_from_deterministic_chapter_mapping"
  },
  records
};

mkdirSync(path.dirname(outputPath), { recursive: true });
writeFileSync(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify(report.totals, null, 2));
