// BUILD THE CONTENT LIBRARY — writes `content/` from the banks the site actually
// serves: test → kind (mcqs / flashcards / notes / past-papers) → subject →
// chapter → the content itself.
//
// OWNERSHIP: this script owns every file under content/. Re-run it instead of
// hand-editing; hand edits are overwritten.
//
// HONESTY: nothing is invented and nothing is silently dropped. Every field
// written here comes from a bank, note section or deck in this repo, and the
// script reads its own output back and fails the run if the record count does
// not match the source banks. A row whose chapter is an extraction bucket rather
// than a syllabus chapter is filed under `_unfiled` with its original bucket
// label kept. Placement happens earlier, in the bank generators: a mixed row
// whose own wording supports one chapter past a measured floor is already
// chaptered by the time it reaches here (scripts/lib/chapter-placer.mjs).
//
// Usage: node --experimental-strip-types scripts/build-content-library.mjs

import { mkdir, rm, writeFile, readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'content');

const { TOPICALS_BANK } = await import('../lib/topicals-bank.ts');
const { FOUNDER_BANK } = await import('../lib/founder-bank.ts');
const { PIPELINE_BANK } = await import('../lib/pipeline-bank.ts');
const { USAT_ELITE_BANK } = await import('../lib/usat-comprehensive-bank.ts');
const { HEC_SCHOLARSHIP_PAPERS } = await import('../lib/hec-scholarship-papers.ts');
const { NUST_NET_BANK } = await import('../lib/nust-questions.ts');
const { PMA_QUESTIONS } = await import('../lib/pma-questions.ts');
const { NUMS_PSYCH_BANK } = await import('../lib/nums-psych-bank.ts');
const { NUMS_2025_PAPERS } = await import('../lib/nums-2025-paper.ts');
const { MCAT_BIOLOGY_NOTES_SECTIONS } = await import('../lib/mcat-biology-notes.ts');
const { MCAT_CHEMISTRY_NOTES_SECTIONS } = await import('../lib/mcat-chemistry-notes.ts');
const { MCAT_PHYSICS_NOTES_SECTIONS } = await import('../lib/mcat-physics-notes.ts');
const { FLASHCARD_DECKS } = await import('../lib/flashcards/flashcards-data.ts');

// ── The tests, exactly as lib/prep-tests.ts defines them ────────────────────
// `bank` names where a test's content lives: a test sharing a bank points at the
// owning folder instead of storing a second copy.
const TESTS = [
  {
    slug: 'mdcat',
    id: 'MDCAT',
    label: 'MDCAT',
    note: 'PMDC syllabus — all Pakistan',
    bank: 'medical',
  },
  {
    slug: 'nums',
    id: 'NUMS',
    label: 'NUMS',
    note: 'National University of Medical Sciences — shares the FSc medical core here; dedicated current NUMS syllabus & Paper-II specification not yet reconciled',
    bank: 'medical',
    own: [
      'Psychological scenarios (lib/nums-psych-bank.ts) — bundled experimental items, not advertised as verified Paper-II until an official spec is reconciled',
      'NUMS 2025 memory-based recall set (lib/nums-2025-paper.ts) — `past-papers/2025/`, not an official released paper',
    ],
  },
  {
    slug: 'uhs',
    id: 'UHS',
    label: 'UHS',
    note: 'University of Health Sciences, Lahore',
    bank: 'medical',
  },
  {
    slug: 'szabmu',
    id: 'SZABMU',
    label: 'SZABMU',
    note: 'Shaheed Zulfiqar Ali Bhutto Medical University',
    bank: 'medical',
  },
  {
    slug: 'etea',
    id: 'ETEA',
    label: 'KMU ETEA',
    note: 'Khyber Pakhtunkhwa entry test',
    bank: 'medical',
  },
  {
    slug: 'shifa',
    id: 'Shifa',
    label: 'Shifa (STMU)',
    note: 'Shifa Tameer-e-Millat — PMDC-aligned paper',
    bank: 'medical',
  },
  {
    slug: 'hec-usat-m',
    id: 'HEC USAT-M',
    label: 'HEC Balochistan & Ex-FATA Scholarship (Pre-Medical)',
    note: '100-MCQ / 100-min Pre-Medical scholarship bank (canonical id `HEC USAT-M` kept for compatibility); distinct from mainstream six-stream USAT-M (75 MCQs + 2 essays)',
    bank: 'usat',
  },
  {
    slug: 'nust-net',
    id: 'NUST NET',
    label: 'NUST NET',
    note: 'NET Engineering & CS — maths, physics, English',
    bank: 'nust',
  },
  {
    slug: 'giki',
    id: 'GIKI',
    label: 'GIKI',
    note: 'Own test — physics, maths, English (shared NET bank)',
    bank: 'nust',
  },
  {
    slug: 'lums',
    id: 'LUMS',
    label: 'LUMS SBASSE',
    note: 'No LUMS paper — SAT, ACT or LCAT',
    bank: null,
  },
  {
    slug: 'pma',
    id: 'PMA',
    label: 'PMA Long Course',
    note: 'Verbal + Non-Verbal + Academic initials test',
    bank: 'pma',
  },
  {
    slug: 'issb',
    id: 'ISSB',
    label: 'ISSB',
    note: 'Focused Verbal & Non-Verbal reasoning practice; not the full ISSB selection process',
    bank: 'pma',
  },
];

const MEDICAL_TESTS = TESTS.filter((t) => t.bank === 'medical').map((t) => t.id);
const BANK_OWNER = { medical: 'mdcat', usat: 'hec-usat-m', nust: 'nust-net', pma: 'pma' };
const BANK_SOURCE = {
  medical: 'lib/topicals-bank.ts + lib/founder-bank.ts + lib/pipeline-bank.ts',
  usat: 'lib/usat-comprehensive-bank.ts + lib/hec-scholarship-papers.ts (2022 & 2023 unkeyed scan transcriptions)',
  nust: 'lib/nust-questions.ts',
  pma: 'lib/pma-questions.ts',
};

// ── Chapter rules, mirrored from lib/topicals.ts ────────────────────────────
// Kept in step with the site on purpose: a chapter folder must match the
// /topicals page a student can actually open. Change these when lib/topicals.ts
// changes its aliases, or the library and the public site disagree.
const CHAPTER_ALIAS = {
  'Biology|Genetics': 'Inheritance',
  'Biology|Cell Structure': 'Cell Biology',
  'Physics|Kinematics': 'Force And Motion',
  'Physics|Oscillations and Waves': 'Waves',
};

function resolveChapter(subject, chapter) {
  const alias = CHAPTER_ALIAS[`${subject}|${chapter}`];
  if (alias) return alias;
  const paperLabel = (chapter || '').match(/^Balochistan · MDCAT · (\d{4})$/);
  if (paperLabel) return `Past Paper ${paperLabel[1]}`;
  return chapter;
}

function isSetChapter(title) {
  return (
    /^past\s*paper\b/i.test(title || '') ||
    /^(?:mixed|full)\s*bank$/i.test(title || '') ||
    /^mock\b/i.test(title || '') ||
    /^worksheet\b/i.test(title || '')
  );
}

function isUnclassifiedBucket(title) {
  return (
    /^(?:mixed|full)\s*bank$/i.test(title || '') ||
    /final\s*jets/i.test(title || '') ||
    /most\s+powerful/i.test(title || '')
  );
}

// A bucket label can be a source file's own name. Where that name carries a
// coaching brand, the row keeps its place but the label is replaced with a
// neutral description, and the file says so — the same rule the banks use for
// brand names, applied to labels instead of question text.
const NEUTRAL_LABEL = /jets/i;
const neutralLabel = (label) => (NEUTRAL_LABEL.test(label) ? 'unlabelled mock set (source label withheld: coaching brand)' : label);

const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const SUBJECT_SLUG = {
  Biology: 'biology',
  Chemistry: 'chemistry',
  Physics: 'physics',
  English: 'english',
  Mathematics: 'mathematics',
  Reasoning: 'reasoning',
  Quantitative: 'quantitative',
  Verbal: 'verbal',
  'Non-Verbal': 'non-verbal',
  Academic: 'academic',
  Psychology: 'psychology',
};
const subjectSlug = (s) => SUBJECT_SLUG[s] || slug(s);

// ── Files are built in memory first, so a failure writes nothing ────────────
const out = [];
let cardsWritten = 0;
let notesWritten = 0;

function put(relPath, value) {
  const body = typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`;
  out.push({ path: relPath, body });
}

function chapterRecord(q) {
  const record = {
    key: q.key,
    subject: q.subject,
    chapter: q.chapter,
    question_text: q.question_text,
    option_a: q.option_a,
    option_b: q.option_b,
    option_c: q.option_c,
    option_d: q.option_d,
    correct_answer: q.correct_answer ?? null,
    source: q.source,
  };
  if (q.explanation) record.explanation = q.explanation;
  if (q.difficulty) record.difficulty = q.difficulty;
  if (q.topic) record.topic = q.topic;
  return record;
}

/** One questions.json per chapter. Field names match lib/topicals-bank.ts. */
function writeQuestions(dir, meta, rows) {
  const questions = rows.map(chapterRecord).sort((a, b) => String(a.key).localeCompare(String(b.key)));
  put(`${dir}/questions.json`, { ...meta, count: questions.length, questions });
  return questions.length;
}

function writeCards(test, deck) {
  put(`${test}/flashcards/${subjectSlug(deck.subject)}/${slug(deck.id)}/cards.json`, {
    test,
    kind: 'flashcards',
    deck: deck.id,
    title: deck.title,
    subject: deck.subject,
    description: deck.description,
    count: deck.cards.length,
    cards: deck.cards,
  });
  cardsWritten += deck.cards.length;
}

function writeNotesUnit(test, subject, section) {
  const stem = String(section.title).replace(/^u\d+\s*[—-]\s*/, '');
  const short = stem.split(/\s+\(/)[0].trim();
  const lines = [
    '---',
    `test: ${test}`,
    `subject: ${JSON.stringify(subject)}`,
    `unit: ${JSON.stringify(section.title)}`,
    `title: ${JSON.stringify(short)}`,
    'source: MDCAT Master Notes (lib/mcat-*-notes.ts)',
    '---',
    '',
    `# ${short}`,
    '',
  ];
  for (const topic of section.topics) {
    lines.push(`## ${topic.title}`, '');
    for (const block of topic.blocks) {
      lines.push(block.type === 'bullet' ? `- ${block.text}` : block.text);
      if (block.type !== 'bullet') lines.push('');
    }
    lines.push('');
  }
  put(`${test}/notes/${subjectSlug(subject)}/${slug(short)}/notes.md`, `${lines.join('\n').trimEnd()}\n`);
  notesWritten += 1;
}

// ── Medical bank: chaptered MCQs, past-paper sets, unfiled buckets ──────────
const MEDICAL_BANKS = [
  { key: 'lib/topicals-bank.ts', rows: TOPICALS_BANK },
  { key: 'lib/founder-bank.ts', rows: FOUNDER_BANK },
  { key: 'lib/pipeline-bank.ts', rows: PIPELINE_BANK },
];

const chapters = new Map(); // `${subjectSlug}|${chapterSlug}` → { subject, chapter, rows }
const papers = new Map(); // `${year}|${subjectSlug}` → { year, subject, rows }
const unfiled = new Map(); // subject → { rows, buckets: Map }
const paperSets = new Map(); // source chapter label → count

for (const bank of MEDICAL_BANKS) {
  for (const q of bank.rows) {
    const chapter = resolveChapter(q.subject, q.chapter) || '_unfiled';
    if (isUnclassifiedBucket(chapter)) {
      if (!unfiled.has(q.subject)) unfiled.set(q.subject, { rows: [], buckets: new Map() });
      const bucket = unfiled.get(q.subject);
      bucket.rows.push(q);
      const label = neutralLabel(q.chapter);
      bucket.buckets.set(label, (bucket.buckets.get(label) || 0) + 1);
      continue;
    }
    if (isSetChapter(chapter)) {
      const yearMatch = chapter.match(/^past\s*paper\s*(\d{4})/i);
      const year = yearMatch ? yearMatch[1] : 'worksheet';
      const pkey = `${year}|${subjectSlug(q.subject)}`;
      if (!papers.has(pkey)) papers.set(pkey, { year, subject: q.subject, rows: [] });
      papers.get(pkey).rows.push(q);
      paperSets.set(chapter, (paperSets.get(chapter) || 0) + 1);
      continue;
    }
    const ckey = `${subjectSlug(q.subject)}|${slug(chapter)}`;
    if (!chapters.has(ckey)) chapters.set(ckey, { subject: q.subject, chapter, rows: [] });
    chapters.get(ckey).rows.push(q);
  }
}

for (const { subject, chapter, rows } of chapters.values()) {
  writeQuestions(`mdcat/mcqs/${subjectSlug(subject)}/${slug(chapter)}`, {
    test: 'mdcat',
    kind: 'mcqs',
    subject,
    chapter,
    tests: MEDICAL_TESTS,
  }, rows);
}
for (const [subject, bucket] of unfiled) {
  writeQuestions(`mdcat/mcqs/${subjectSlug(subject)}/_unfiled`, {
    test: 'mdcat',
    kind: 'mcqs',
    subject,
    chapter: '_unfiled',
    tests: MEDICAL_TESTS,
    unfiled: true,
    buckets: Object.fromEntries([...bucket.buckets.entries()].sort()),
    note: "These rows carry an extraction bucket instead of a syllabus chapter: the source printed none, and the question's own wording did not support one clearly enough to place it. They are filed here rather than guessed into one; lib/topicals.ts excludes the same rows from the public pages.",
  }, bucket.rows.map((q) => ({ ...q, chapter: neutralLabel(q.chapter) })));
}
for (const { year, subject, rows } of papers.values()) {
  writeQuestions(`mdcat/past-papers/${year}/${subjectSlug(subject)}`, {
    test: 'mdcat',
    kind: 'past-papers',
    subject,
    chapter: year === 'worksheet' ? 'Worksheet' : `Past Paper ${year}`,
    year,
    tests: MEDICAL_TESTS,
    provenance:
      "The year is the source set's file label, not a verified official sitting (see lib/founder-bank.ts and lib/topicals.ts).",
  }, rows);
}

// ── Other tests ────────────────────────────────────────────────────────────
// These banks carry a per-question `topic` but no chapter taxonomy, so the
// folder level is their real section and the topic stays on every record. No
// chapter is invented to fill a folder.
function fileBySection(test, bankKey, rows, sectionField) {
  const groups = new Map();
  for (const q of rows) {
    const section = q[sectionField] || 'General';
    if (!groups.has(section)) groups.set(section, []);
    groups.get(section).push(q);
  }
  for (const [section, group] of groups) {
    writeQuestions(`${test}/mcqs/${subjectSlug(section)}`, {
      test,
      kind: 'mcqs',
      subject: section,
      chapter: section,
      tests: [TESTS.find((t) => t.slug === test).id],
    }, group);
  }
  return rows.length;
}

fileBySection('hec-usat-m', 'lib/usat-comprehensive-bank.ts', USAT_ELITE_BANK, 'subject');
fileBySection('nust-net', 'lib/nust-questions.ts', NUST_NET_BANK, 'subject');
fileBySection('pma', 'lib/pma-questions.ts', PMA_QUESTIONS, 'category');

// HEC scholarship past papers (2022, 2023) live under the test that sits them.
// They come from one photo scan of the two printed papers; only items legible in
// that scan are in the bank (see lib/hec-scholarship-papers.ts for what was left
// out and why). The year is the paper code printed in the page footers, and
// neither paper prints a key, so every row is practice-only.
{
  const scholarshipPapers = new Map(); // `${year}|${subjectSlug}`
  for (const q of HEC_SCHOLARSHIP_PAPERS) {
    const pkey = `${q.year}|${subjectSlug(q.subject)}`;
    if (!scholarshipPapers.has(pkey)) {
      scholarshipPapers.set(pkey, { year: q.year, subject: q.subject, rows: [] });
    }
    scholarshipPapers.get(pkey).rows.push(q);
  }
  for (const { year, subject, rows } of scholarshipPapers.values()) {
    writeQuestions(`hec-usat-m/past-papers/${year}/${subjectSlug(subject)}`, {
      test: 'hec-usat-m',
      kind: 'past-papers',
      subject,
      chapter: `Past Paper ${year}`,
      year,
      tests: ['HEC USAT-M'],
      provenance:
        "The year is the paper code printed in that page's footer (031223 = 2023, 020323 = 2022), not an independently verified official sitting.",
      note: 'Transcribed by hand from a photo scan of the printed paper. Only items readable in the scan are here — the rest were dropped rather than guessed at — and neither paper prints an answer key, so every row is practice-only.',
    }, rows);
  }
}

// NUMS 2025 — practice set assembled from two third-party documents (a 32-item
// teaser and a 93-item memory-based reconstruction). Neither is an official
// paper, so the provenance says so on every folder and the keys stay inside each
// row's own `source`. See lib/nums-2025-paper.ts for what was dropped and why.
{
  const nums2025 = new Map(); // subjectSlug
  for (const q of NUMS_2025_PAPERS) {
    const s = subjectSlug(q.subject);
    if (!nums2025.has(s)) nums2025.set(s, { subject: q.subject, rows: [] });
    nums2025.get(s).rows.push({ ...q, chapter: 'Past Paper 2025' });
  }
  for (const { subject, rows } of nums2025.values()) {
    writeQuestions(`nums/past-papers/2025/${subjectSlug(subject)}`, {
      test: 'nums',
      kind: 'past-papers',
      subject,
      chapter: 'Past Paper 2025',
      year: '2025',
      tests: ['NUMS'],
      provenance:
        'Assembled from two third-party NUMS 2025 documents — a 32-item social-media teaser and a 93-item memory-based reconstruction published by a coaching channel — not from an official paper: NUMS has released no 2025 paper, and each row carries the answer the file it came from prints.',
      note: 'Only items printed in full (four options and an answer) are here; items lost to the page layout and duplicates the two files share were dropped. Neither file prints subject sections, so each row is assigned to one from its topic.',
    }, rows);
  }
}

// NUMS psychological scenarios score each option instead of printing a key, so
// they keep their own shape: no invented letter, the best option is the highest
// score and the rationale is the bank's own.
{
  const scenarios = NUMS_PSYCH_BANK.map((q) => {
    const best = [...q.options].sort((a, b) => b.score - a.score)[0];
    return {
      key: q.id,
      question_text: q.scenario,
      scoring: 'each option carries a score; the highest score is the best response',
      best_option: best.id,
      options: q.options.map((o) => ({ id: o.id, text: o.text, score: o.score, rationale: o.rationale })),
      source: 'NUMS psychological-test scenario practice (lib/nums-psych-bank.ts)',
    };
  });
  put('nums/mcqs/psychology/psychological-scenarios/scenarios.json', {
    test: 'nums',
    kind: 'mcqs',
    subject: 'Psychology',
    chapter: 'Psychological scenarios',
    count: scenarios.length,
    scenarios,
  });
}

// ── Notes and flashcards ───────────────────────────────────────────────────
for (const section of MCAT_BIOLOGY_NOTES_SECTIONS) writeNotesUnit('mdcat', 'Biology', section);
for (const section of MCAT_CHEMISTRY_NOTES_SECTIONS) writeNotesUnit('mdcat', 'Chemistry', section);
for (const section of MCAT_PHYSICS_NOTES_SECTIONS) writeNotesUnit('mdcat', 'Physics', section);

for (const deck of FLASHCARD_DECKS) {
  writeCards(deck.tests?.includes('HEC USAT-M') ? 'hec-usat-m' : 'mdcat', deck);
}

// ── Folder READMEs, written from the real counts ───────────────────────────
const medicalChaptered = [...chapters.values()].reduce((n, c) => n + c.rows.length, 0);
const medicalUnfiled = [...unfiled.values()].reduce((n, c) => n + c.rows.length, 0);
const medicalPapers = [...papers.values()].reduce((n, p) => n + p.rows.length, 0);
const medicalTotal = medicalChaptered + medicalUnfiled + medicalPapers;
const otherTotal =
  USAT_ELITE_BANK.length +
  HEC_SCHOLARSHIP_PAPERS.length +
  NUST_NET_BANK.length +
  PMA_QUESTIONS.length +
  NUMS_PSYCH_BANK.length +
  NUMS_2025_PAPERS.length;
const n = (v) => v.toLocaleString('en-US');

put(
  'README.md',
  `# Content library

Every question, flashcard and note this platform serves, filed by **test → kind →
subject → chapter**. The four kinds are \`mcqs/\`, \`flashcards/\`, \`notes/\` and
\`past-papers/\`, and the folder names are the slugs the site uses, so a file here
maps to a page a student can open.

This tree is **generated**. \`node --experimental-strip-types scripts/build-content-library.mjs\`
writes it from the banks in \`lib/\`, reads its own output back and prints the
totals; hand edits are overwritten on the next run. Add or fix content in the
bank, then rebuild.

## What is here

| Kind | What a file holds |
| --- | --- |
| \`mcqs/<subject>/<chapter>/questions.json\` | One chapter's MCQs, with the key when the source printed one |
| \`flashcards/<subject>/<deck>/cards.json\` | One flashcard deck (front / back / hint) |
| \`notes/<subject>/<unit>/notes.md\` | One notes unit, as Markdown |
| \`past-papers/<year>/<subject>/questions.json\` | A whole-paper set, labelled with the year **its source used** |

## Counts (this build)

- **${n(medicalTotal)}** medical questions: ${n(medicalChaptered)} chaptered, ${n(medicalUnfiled)} unfiled, ${n(medicalPapers)} in past-paper sets
- **${otherTotal}** questions in the other test banks (BFAP Pre-Medical ${USAT_ELITE_BANK.length}, unkeyed HEC scholarship scan transcriptions ${HEC_SCHOLARSHIP_PAPERS.length}, NUST NET ${NUST_NET_BANK.length}, PMA ${PMA_QUESTIONS.length}, NUMS psych scenarios ${NUMS_PSYCH_BANK.length}, NUMS 2025 memory-based set ${NUMS_2025_PAPERS.length})
- **${cardsWritten}** flashcards in ${FLASHCARD_DECKS.length} decks
- **${notesWritten}** notes units

\`_index.json\` carries the same numbers per test and per chapter, plus the
reconciliation: records in the source banks versus records written here.

## The tests

| Folder | Test | Content |
| --- | --- | --- |
${TESTS.map((t) => {
  const owner = t.bank ? BANK_OWNER[t.bank] : null;
  const where = !owner ? 'No question bank — SAT, ACT or LCAT guidance only' : owner === t.slug ? `Owns \`${BANK_SOURCE[t.bank]}\`` : `Shares \`content/${owner}/\``;
  return `| \`${t.slug}/\` | ${t.label} | ${where} |`;
}).join('\n')}

## Rules this tree keeps

1. **A question is filed once.** Six medical tests share one paper's content; the
   records live under \`mdcat/\` and each one lists the tests it serves. Copies in
   six folders would drift apart.
2. **An unplaced question is not guessed.** Rows that carry an extraction bucket
   instead of a chapter sit in \`_unfiled/\` with the bucket name kept.
3. **A past paper is only called official when it is.** The year in a past-paper
   folder is the label its source set used. \`lib/founder-bank.ts\` and
   \`lib/topicals.ts\` say the same, and every past-paper file repeats it.
4. **No answer is invented.** \`correct_answer: null\` means the source printed no
   key; those rows are practice-only and must never be scored.
5. **No brand names.** Commercial compilations are absent from the banks, so they
   are absent here.
`
);

for (const t of TESTS) {
  if (!t.bank) {
    put(
      `${t.slug}/README.md`,
      `# ${t.label}

*${t.note}.*

This test has no question bank in the platform, and this folder does not pretend
otherwise. ${t.label} applicants sit the SAT, ACT or LCAT, so preparation here is
guidance rather than a ${t.label} question set.

If ${t.label} content is ever written it lands here as
\`mcqs/<subject>/<chapter>/questions.json\`, \`flashcards/\`, \`notes/\` and
\`past-papers/\`, exactly like \`content/mdcat/\`.
`
    );
  } else if (BANK_OWNER[t.bank] !== t.slug) {
    const owner = TESTS.find((x) => x.slug === BANK_OWNER[t.bank]);
    put(
      `${t.slug}/README.md`,
      `# ${t.label} — ${t.note}

${t.label} preparation in this platform draws on the shared FSc medical-core
content owned by [\`content/${owner.slug}/\`](../${owner.slug}/) (the exams are not
claimed to be identical papers; NUMS publishes its own syllabus). Records are
filed once, and every shared record there names \`${t.id}\` in its \`tests\` list —
this folder holds no second copy, so the two cannot drift apart.

- Questions: [\`content/${owner.slug}/mcqs/\`](../${owner.slug}/mcqs/)
- Past papers: [\`content/${owner.slug}/past-papers/\`](../${owner.slug}/past-papers/)
- Notes: [\`content/${owner.slug}/notes/\`](../${owner.slug}/notes/)
- Flashcards: [\`content/${owner.slug}/flashcards/\`](../${owner.slug}/flashcards/)
${
  t.own?.length
    ? `\n${t.label}'s own content lives in this folder — it is not a copy of anything in
\`content/${owner.slug}/\`, and nothing is duplicated between the two:\n${t.own.map((o) => `- ${o}`).join('\n')}\n`
    : ''
}`
    );
  } else {
    const kindFiles = (kind) =>
      out.filter(
        (f) =>
          f.path.startsWith(`${t.slug}/${kind}/`) &&
          (f.path.endsWith('.json') || f.path.endsWith('.md'))
      ).length;
    const sumJsonCount = (kind, filename) =>
      out
        .filter((f) => f.path.startsWith(`${t.slug}/${kind}/`) && f.path.endsWith(filename))
        .reduce((sum, f) => sum + (JSON.parse(f.body).count ?? 0), 0);
    const rowsIn = (kind) => sumJsonCount(kind, 'questions.json');
    const cardsInFolder = sumJsonCount('flashcards', 'cards.json');
    put(
      `${t.slug}/README.md`,
      `# ${t.label} — ${t.note}

This folder owns the ${t.bank === 'medical' ? 'medical (PMDC-syllabus)' : t.label} content:
\`${BANK_SOURCE[t.bank]}\`.

| Kind | Files | Content |
| --- | --- | --- |
| \`mcqs/\` | ${kindFiles('mcqs')} | ${t.bank === 'medical' ? n(medicalChaptered) : n(rowsIn('mcqs'))} questions, one chapter per folder |
| \`past-papers/\` | ${kindFiles('past-papers')} | ${t.bank === 'medical' ? n(medicalPapers) : n(rowsIn('past-papers'))} questions in whole-paper sets |
| \`notes/\` | ${kindFiles('notes')} | ${kindFiles('notes')} notes units |
| \`flashcards/\` | ${kindFiles('flashcards')} | ${n(cardsInFolder)} cards |

${
  t.bank === 'medical'
    ? `The PMDC-family tests (${TESTS.filter((x) => x.bank === 'medical' && x.slug !== t.slug)
        .map((x) => x.label)
        .join(', ')}) read these same files; each record's \`tests\` list names them.`
    : `Generated from \`${BANK_SOURCE[t.bank]}\`.`
}
`
    );
  }
}

// ── Write everything ───────────────────────────────────────────────────────
await rm(CONTENT, { recursive: true, force: true });
for (const file of out) {
  const full = path.join(CONTENT, file.path);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, file.body, 'utf8');
}

// ── Reconcile: read the written tree back and prove nothing was lost ───────
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

const written = await walk(CONTENT);
const records = [];
const problems = [];

for (const file of written.filter((f) => f.endsWith('questions.json'))) {
  const parsed = JSON.parse(await readFile(file, 'utf8'));
  if (parsed.questions.length !== parsed.count) {
    problems.push(`${path.relative(CONTENT, file)}: count says ${parsed.count}, has ${parsed.questions.length}`);
  }
  records.push(...parsed.questions);
}
// NUMS psychological scenarios keep their own schema (see above), so they are
// counted here rather than through questions.json.
let scenarioRecords = 0;
for (const file of written.filter((f) => f.endsWith('scenarios.json'))) {
  const parsed = JSON.parse(await readFile(file, 'utf8'));
  if (parsed.scenarios.length !== parsed.count) {
    problems.push(`${path.relative(CONTENT, file)}: count says ${parsed.count}, has ${parsed.scenarios.length}`);
  }
  scenarioRecords += parsed.scenarios.length;
}
for (const file of written.filter((f) => f.endsWith('cards.json'))) {
  const parsed = JSON.parse(await readFile(file, 'utf8'));
  if (parsed.cards.length !== parsed.count) {
    problems.push(`${path.relative(CONTENT, file)}: count says ${parsed.count}, has ${parsed.cards.length}`);
  }
}

const expectedQuestions =
  TOPICALS_BANK.length +
  FOUNDER_BANK.length +
  PIPELINE_BANK.length +
  USAT_ELITE_BANK.length +
  NUST_NET_BANK.length +
  PMA_QUESTIONS.length +
  NUMS_PSYCH_BANK.length +
  HEC_SCHOLARSHIP_PAPERS.length +
  NUMS_2025_PAPERS.length;
if (records.length + scenarioRecords !== expectedQuestions) {
  problems.push(
    `wrote ${records.length} MCQ records + ${scenarioRecords} scenarios, expected ${expectedQuestions}`
  );
}
const allKeys = [...records.map((r) => r.key)];
for (const file of written.filter((f) => f.endsWith('scenarios.json'))) {
  allKeys.push(...JSON.parse(await readFile(file, 'utf8')).scenarios.map((s) => s.key));
}
const keys = new Set(allKeys);
if (keys.size !== allKeys.length) {
  problems.push(`${allKeys.length - keys.size} duplicate question key(s) in the library`);
}
for (const t of TESTS) {
  if (!written.some((f) => path.relative(CONTENT, f).replace(/\\/g, '/') === `${t.slug}/README.md`)) {
    problems.push(`${t.slug}/README.md missing`);
  }
}
if (problems.length) {
  console.error(`\nRECONCILIATION FAILED (${problems.length}):\n${problems.map((p) => ` - ${p}`).join('\n')}`);
  process.exit(1);
}

const index = {
  generated_at: new Date().toISOString(),
  generator: 'node --experimental-strip-types scripts/build-content-library.mjs',
  schema: {
    question: {
      key: 'stable bank id',
      subject: 'string',
      chapter: 'string',
      question_text: 'string',
      option_a: 'string',
      option_b: 'string',
      option_c: 'string',
      option_d: 'string',
      correct_answer: "'A' | 'B' | 'C' | 'D' | null — null means the source printed no key",
      source: 'string',
      explanation: 'optional string',
      difficulty: 'optional string',
      topic: 'optional string (banks without a chapter taxonomy)',
    },
    chapter_file: 'test, kind, subject, chapter, count, questions[]',
  },
  totals: {
    questions: records.length + scenarioRecords,
    medical_questions: medicalTotal,
    medical_chaptered: medicalChaptered,
    medical_unfiled: medicalUnfiled,
    medical_past_paper_sets: medicalPapers,
    other_bank_questions: otherTotal,
    flashcards: cardsWritten,
    flashcard_decks: FLASHCARD_DECKS.length,
    notes_units: notesWritten,
    files: written.length + 1,
    bytes: (await Promise.all(written.map(async (f) => (await stat(f)).size))).reduce((a, b) => a + b, 0),
  },
  banks: [
    { source: 'lib/topicals-bank.ts', rows: TOPICALS_BANK.length, owner: 'content/mdcat/mcqs' },
    { source: 'lib/founder-bank.ts', rows: FOUNDER_BANK.length, owner: 'content/mdcat' },
    { source: 'lib/pipeline-bank.ts', rows: PIPELINE_BANK.length, owner: 'content/mdcat/mcqs' },
    { source: 'lib/usat-comprehensive-bank.ts', rows: USAT_ELITE_BANK.length, owner: 'content/hec-usat-m/mcqs' },
    {
      source: 'lib/hec-scholarship-papers.ts',
      rows: HEC_SCHOLARSHIP_PAPERS.length,
      owner: 'content/hec-usat-m/past-papers',
    },
    { source: 'lib/nust-questions.ts', rows: NUST_NET_BANK.length, owner: 'content/nust-net/mcqs' },
    { source: 'lib/pma-questions.ts', rows: PMA_QUESTIONS.length, owner: 'content/pma/mcqs' },
    { source: 'lib/nums-psych-bank.ts', rows: NUMS_PSYCH_BANK.length, owner: 'content/nums/mcqs' },
    {
      source: 'lib/nums-2025-paper.ts',
      rows: NUMS_2025_PAPERS.length,
      owner: 'content/nums/past-papers/2025',
    },
  ],
  reconciliation: {
    expected_question_records: expectedQuestions,
    written_question_records: records.length + scenarioRecords,
    unique_keys: keys.size,
    ok: true,
  },
  tests: Object.fromEntries(
    TESTS.map((t) => [
      t.slug,
      { label: t.label, note: t.note, bank: t.bank, owner: t.bank ? BANK_OWNER[t.bank] : null },
    ])
  ),
  medical_chapters: Object.fromEntries(
    [...chapters.values()]
      .reduce((acc, c) => {
        const s = subjectSlug(c.subject);
        if (!acc.has(s)) acc.set(s, { subject: c.subject, chapters: [] });
        acc.get(s).chapters.push({ chapter: c.chapter, slug: slug(c.chapter), questions: c.rows.length });
        return acc;
      }, new Map())
      .entries()
  ),
  unfiled: Object.fromEntries(
    [...unfiled.entries()].map(([subject, b]) => [
      subject,
      { questions: b.rows.length, buckets: Object.fromEntries([...b.buckets.entries()].sort()) },
    ])
  ),
  past_paper_sets: Object.fromEntries([...paperSets.entries()].sort()),
  files: [...written.map((f) => path.relative(CONTENT, f).replace(/\\/g, '/')), '_index.json'].sort(),
};

await writeFile(path.join(CONTENT, '_index.json'), `${JSON.stringify(index, null, 2)}\n`, 'utf8');

const mb = (index.totals.bytes / 1024 / 1024).toFixed(1);
console.log('content/ written and reconciled');
console.log(`  files                ${index.totals.files}  (including _index.json)`);
console.log(`  medical questions    ${n(medicalTotal)}  (chaptered ${n(medicalChaptered)}, unfiled ${n(medicalUnfiled)}, past-paper sets ${n(medicalPapers)})`);
  console.log(
    `  other-bank questions ${otherTotal}  (BFAP Pre-Medical ${USAT_ELITE_BANK.length}, unkeyed HEC scan transcriptions ${HEC_SCHOLARSHIP_PAPERS.length}, NUST NET ${NUST_NET_BANK.length}, PMA ${PMA_QUESTIONS.length}, NUMS psych scenarios ${NUMS_PSYCH_BANK.length}, NUMS 2025 memory-based set ${NUMS_2025_PAPERS.length})`
  );
console.log(`  question records     ${records.length + scenarioRecords}  unique keys ${keys.size}`);
console.log(`  flashcards           ${cardsWritten} in ${FLASHCARD_DECKS.length} decks`);
console.log(`  notes units          ${notesWritten}`);
console.log(`  size                 ${mb} MB`);
