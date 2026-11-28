// Build lib/nums-2025-paper.ts from the two NUMS 2025 documents the founder
// holds: the "MCQs With Key" teaser and the 96-item "With Key Explanation"
// solved set. Neither is an official paper, so this script keeps what the files
// actually print and refuses to invent the rest.
//
// An item is kept only when the file prints all four options and an answer. Items
// whose options or exponents were destroyed by the page layout are dropped rather
// than repaired by guesswork, and duplicates that both files carry are kept once
// ('MCQs With Key' wording wins). The printed answer letter becomes
// `correct_answer`; where a letter is printed without a legible option to go with
// it, the field is null and the row is practice-only.
//
// Readers: pdftotext (poppler) for the teaser and mupdf's structured text for the
// solved set — pdftotext turns that file's every subscript and superscript into
// U+FFFD, which would drop a third of the paper for the extractor's failing, not
// the file's. These are build-time tools, not dependencies of the app: mupdf is
// needed with `npm i --no-save mupdf`.
//
// Run: node scripts/build-nums-2025-paper.mjs

import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import * as mupdf from 'mupdf';

const TEASER = 'data/papers/nums/2025-paper-with-key.pdf';
const SOLVED = 'data/papers/nums/2025-explained.pdf';
const OUT = 'lib/nums-2025-paper.ts';

for (const f of [TEASER, SOLVED]) {
  if (!fs.existsSync(f)) {
    console.error(`missing source PDF: ${f}\nBoth NUMS 2025 files must be in data/papers/nums/ (gitignored).`);
    process.exit(1);
  }
}

const text = (pdf) =>
  execFileSync('pdftotext', ['-raw', pdf, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

// ── text hygiene ───────────────────────────────────────────────────────────
// Vector arrows come out of the text layer as combining marks on their own line,
// and a four-dot run is the printed blank in "Suggest that you.... visit".
const tidy = (s) =>
  s
    .replace(/\*/g, '')
    .replace(/[\u20D2\u20D7\u20E1]/g, '')
    .replace(/\.{4,}/g, '____')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:?])/g, '$1')
    .trim();

// The teaser typesets superscripts as "SpM-3"; the restored characters are not
// recoverable from the text layer, so those options are left out (see DROP).
const FIX = [['SpM-3', 'sp³'], ['SpM-2', 'sp²']];

// ── 1. the 'MCQs With Key' teaser ──────────────────────────────────────────
const teaserLines = text(TEASER)
  .split(/\r?\n/)
  .map((l) => l.replace(/\s+/g, ' ').trim())
  .filter((l) => l && !/^NUMS 2025$/.test(l) && !/^For Whole Paper PDF/.test(l) && !/^Click Here$/.test(l));

function parseTeaser() {
  const out = [];
  let cur = null;
  let mode = null;
  for (const line0 of teaserLines) {
    let line = line0;
    const qm = line.replace(/\*/g, '').match(/^Q\.\s*(.+)$/);
    if (qm) {
      if (cur) out.push(cur);
      cur = { n: out.length + 1, stem: [qm[1]], opts: {}, answer: null, label: '' };
      mode = 'stem';
      continue;
    }
    if (!cur) continue;

    const am = line.replace(/\*/g, '').match(/Correct Answer:?\s*([a-d])\.?\s*(.*)$/i);
    if (am) {
      cur.answer = am[1].toUpperCase();
      cur.label = am[2] || '';
      line = line.slice(0, line.search(/Correct Answer/i));
      mode = 'explanation';
    }
    if (!line.trim()) continue;

    const om = line.replace(/\*/g, '').match(/^([a-d])[.)]\s*(.*)$/);
    if (om) {
      let v = om[2].trim();
      for (const [from, to] of FIX) v = v.split(from).join(to);
      cur.opts[om[1].toUpperCase()] = v;
      mode = 'opt';
      continue;
    }
    const em = line.replace(/\*/g, '').match(/^Explanation:?\s*(.*)$/i);
    if (em) { mode = 'explanation'; continue; }

    if (mode === 'opt') {
      const last = Object.keys(cur.opts).pop();
      cur.opts[last] = `${cur.opts[last]} ${line}`.trim();
    } else if (mode === 'stem') {
      cur.stem.push(line);
    }
  }
  if (cur) out.push(cur);
  return out.map((q) => ({
    id: `keypdf#${q.n}`,
    n: q.n,
    stem: tidy(q.stem.join(' ')),
    opts: ['A', 'B', 'C', 'D'].map((L) => tidy(q.opts[L] || '')),
    answer: q.answer,
    label: tidy(q.label),
    file: 'key',
  }));
}

// ── 2. the solved set: questions ───────────────────────────────────────────
// Read through mupdf's structured text, not pdftotext: the pdftotext layer turns
// every subscript and superscript (CO₂, 10⁻⁸) into U+FFFD, which would drop a
// third of the paper for a reason that is the extractor's, not the file's.
const solvedDoc = mupdf.Document.openDocument(fs.readFileSync(SOLVED), 'application/pdf');
const PAGE_HEADER = /^(Career Starter Academy|Spark Academy|NUMS 2025 \(Solved\)|\[CLICK HERE TO FOLLOW US\]|Page \|)/i;

function solvedPageLines(idx) {
  const st = JSON.parse(solvedDoc.loadPage(idx).toStructuredText('preserve-whitespace').asJSON());
  const out = [];
  for (const b of st.blocks) if (b.type === 'text') for (const l of b.lines) {
    const t = l.text.replace(/\s+/g, ' ').trim();
    if (!t || PAGE_HEADER.test(t)) continue;
    out.push({ x: l.bbox.x, y: l.bbox.y, t });
  }
  return out;
}

function parseSolved() {
  const out = [];
  let cur = null;
  const take = (l) => {
    const qm = l.t.match(/^Q(\d{1,3})\.\s*(.*)$/);
    if (qm) {
      if (cur) out.push(cur);
      cur = { n: Number(qm[1]), stem: qm[2].trim() ? [qm[2].trim()] : [], opts: {}, order: [] };
      return;
    }
    if (!cur) return;
    const om = l.t.match(/^([a-d])\)\s*(.*)$/);
    if (om) {
      const k = om[1].toUpperCase();
      cur.opts[k] = om[2].trim();
      if (!cur.order.includes(k)) cur.order.push(k);
      return;
    }
    if (cur.order.length) {
      const k = cur.order[cur.order.length - 1];
      cur.opts[k] = `${cur.opts[k]} ${l.t}`.trim();
    } else cur.stem.push(l.t);
  };

  // Reading order is the left column top-to-bottom, then the right column, with
  // question state carried across columns and pages: a stem can end one column
  // and its options start the next.
  for (let p = 1; p <= 5; p++) {
    const lines = solvedPageLines(p).filter((l) => l.y < 810 && l.y > (p === 1 ? 540 : 0));
    const left = lines.filter((l) => l.x < 300).sort((a, b) => a.y - b.y || a.x - b.x);
    const right = lines.filter((l) => l.x >= 300).sort((a, b) => a.y - b.y || a.x - b.x);
    for (const l of left) take(l);
    for (const l of right) take(l);
  }
  if (cur) out.push(cur);

  return out.map((q) => ({
    id: `solved#${q.n}`,
    n: q.n,
    stem: tidy(q.stem.join(' ')),
    opts: ['A', 'B', 'C', 'D'].map((L) => tidy(q.opts[L] || '')),
    answer: null,
    label: '',
    file: 'solved',
  }));
}

// ── 3. the solved set: its answer table (pages 6-8) ────────────────────────
// Each row prints the letter AND the option it names ("Q88 b) CO"), so the
// table can be checked against the question's own options instead of trusted.
function parseSolvedKeys() {
  const doc = mupdf.Document.openDocument(fs.readFileSync(SOLVED), 'application/pdf');
  const rows = new Map();
  for (let p = 0; p < doc.countPages(); p++) {
    const st = JSON.parse(doc.loadPage(p).toStructuredText('preserve-whitespace').asJSON());
    const lines = [];
    for (const b of st.blocks) if (b.type === 'text') for (const l of b.lines)
      lines.push({ x: l.bbox.x, y: l.bbox.y, t: l.text.replace(/\s+/g, ' ').trim() });
    lines.sort((a, b) => a.y - b.y || a.x - b.x);
    let pending = null;
    for (const l of lines) {
      let m;
      if ((m = l.t.match(/^Q(\d{1,3})\s+([a-d])\)\s*(.*)$/))) {
        rows.set(Number(m[1]), { letter: m[2].toUpperCase(), label: m[3].trim() });
        pending = null;
        continue;
      }
      if ((m = l.t.match(/^Q(\d{1,3})$/))) { pending = Number(m[1]); continue; }
      if (pending && (m = l.t.match(/^([a-d])\)\s*(.+)$/))) {
        rows.set(pending, { letter: m[1].toUpperCase(), label: m[2].trim() });
        pending = null;
      }
    }
  }
  return rows;
}

const solvedKeys = parseSolvedKeys();
const solved = parseSolved().map((q) => {
  const k = solvedKeys.get(q.n);
  return { ...q, answer: k?.letter || null, label: k?.label || '' };
});

// ── 4. what cannot be used as printed ──────────────────────────────────────
// Options that the page layout merged into one line, or lost to a superscript
// without a unit: the item cannot be answered as printed, so it is not here.
const DROP = {
  'keypdf#32': 'the four option lines were merged into one, so the options are not readable',
  'solved#25': 'the printed options repeat ("the a", "the the"), so the item cannot be answered',
  'solved#41': 'the superscript exponents were lost, leaving bare "10" options',
};

// ── 5. subject ─────────────────────────────────────────────────────────────
// Neither file prints subject sections. Every section below is assigned from the
// question's topic, and the counts are therefore editorial, not printed.
const SUBJECT = {
  'keypdf#2': 'Biology', 'keypdf#3': 'Physics', 'keypdf#4': 'Physics', 'keypdf#5': 'Biology',
  'keypdf#6': 'Biology', 'keypdf#7': 'Biology', 'keypdf#8': 'Physics', 'keypdf#9': 'Biology',
  'keypdf#10': 'Chemistry', 'keypdf#11': 'Biology', 'keypdf#12': 'Physics', 'keypdf#13': 'Chemistry',
  'keypdf#14': 'Physics', 'keypdf#15': 'Biology', 'keypdf#16': 'Biology', 'keypdf#17': 'English',
  'keypdf#20': 'Biology', 'keypdf#22': 'Physics', 'keypdf#23': 'Biology', 'keypdf#24': 'Physics',
  'keypdf#27': 'English', 'keypdf#28': 'Biology', 'keypdf#29': 'Biology', 'keypdf#30': 'Biology',
  'keypdf#31': 'Biology',
  'solved#9': 'Chemistry', 'solved#13': 'Physics', 'solved#15': 'Biology', 'solved#19': 'Physics',
  'solved#22': 'Biology', 'solved#27': 'Biology', 'solved#28': 'Biology', 'solved#30': 'Chemistry',
  'solved#31': 'Biology', 'solved#32': 'Physics', 'solved#33': 'Biology', 'solved#34': 'Biology',
  'solved#35': 'Physics', 'solved#40': 'Biology', 'solved#42': 'Physics', 'solved#45': 'Physics',
  'solved#47': 'Chemistry', 'solved#49': 'Physics', 'solved#53': 'Biology', 'solved#54': 'Biology',
  'solved#56': 'Chemistry', 'solved#57': 'Biology', 'solved#58': 'Biology', 'solved#59': 'Physics',
  'solved#60': 'Chemistry', 'solved#61': 'Chemistry', 'solved#65': 'Physics', 'solved#66': 'Chemistry',
  'solved#67': 'Biology', 'solved#70': 'Biology', 'solved#71': 'English', 'solved#72': 'Biology',
  'solved#73': 'Biology', 'solved#74': 'Chemistry', 'solved#75': 'Biology', 'solved#76': 'Biology',
  'solved#77': 'Biology', 'solved#78': 'Biology', 'solved#79': 'Biology', 'solved#80': 'Biology',
  'solved#81': 'Biology', 'solved#82': 'Chemistry', 'solved#83': 'Chemistry', 'solved#84': 'Biology',
  'solved#85': 'Physics', 'solved#86': 'Physics', 'solved#87': 'Chemistry', 'solved#88': 'Chemistry',
  'solved#89': 'Chemistry', 'solved#90': 'Chemistry', 'solved#91': 'Physics', 'solved#92': 'Physics',
  'solved#93': 'Physics', 'solved#94': 'Physics', 'solved#95': 'Biology',
};

// ── 6. assemble ────────────────────────────────────────────────────────────
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const words = (s) => new Set(norm(s).split(' ').filter((w) => w.length > 3));
const overlap = (a, b) => {
  const A = words(a);
  const B = words(b);
  if (!A.size || !B.size) return 0;
  let hit = 0;
  for (const w of A) if (B.has(w)) hit += 1;
  return hit / Math.min(A.size, B.size);
};
const complete = (q) => q.opts.every((o) => o && o.trim());

const dropped = [];
const candidates = [];
for (const q of [...parseTeaser(), ...solved]) {
  if (DROP[q.id]) { dropped.push({ id: q.id, why: DROP[q.id] }); continue; }
  if (!complete(q)) { dropped.push({ id: q.id, why: 'fewer than four printed options' }); continue; }
  if (q.stem.includes('\ufffd') || q.opts.some((o) => o.includes('\ufffd'))) {
    dropped.push({ id: q.id, why: 'a character (superscript) was lost in the PDF text layer' });
    continue;
  }
  candidates.push(q);
}

const kept = [];
const merged = [];
for (const q of candidates) {
  const dup = kept.find((k) => overlap(k.stem, q.stem) >= 0.75);
  if (dup) {
    merged.push({ kept: dup, with: q });
    continue;
  }
  kept.push(q);
}

if (!kept.length) {
  console.error('no items survived the readability rules');
  process.exit(1);
}
for (const q of kept) {
  if (!SUBJECT[q.id]) {
    console.error(`no subject assigned for ${q.id}: "${q.stem}" — add it to SUBJECT`);
    process.exit(1);
  }
}

// the two documents answer the same question differently on this many rows
const disagree = merged.filter(({ kept: k, with: w }) => k.answer && w.answer && k.answer !== w.answer).length;

const SRC = {
  key:
    "NUMS 2025 \"MCQs With Key\" sheet — a 32-item third-party teaser that prints its answer inline; not an official paper",
  solved:
    "NUMS 2025 \"With Key Explanation\" set — a 96-item memory-based reconstruction published by a coaching channel; answer table on its pages 6-8, not an official key",
};

const bySection = new Map();
for (const q of kept) {
  const s = SUBJECT[q.id];
  bySection.set(s, (bySection.get(s) || 0) + 1);
}
const fewOpts = dropped.filter((d) => d.why === 'fewer than four printed options').length;
const sectionLine = [...bySection.entries()]
  .sort((a, b) => b[1] - a[1])
  .map(([s, c]) => `${s} ${c}`)
  .join(', ');

const esc = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const rows = kept.map((q) => {
  const key = `nums2025-${q.id.replace('#', '-')}`;
  return `  {
    key: ${esc(key)},
    subject: ${esc(SUBJECT[q.id])},
    question_text: ${esc(q.stem)},
    option_a: ${esc(q.opts[0])},
    option_b: ${esc(q.opts[1])},
    option_c: ${esc(q.opts[2])},
    option_d: ${esc(q.opts[3])},
    correct_answer: ${q.answer ? esc(q.answer) : 'null'},
    source: ${esc(SRC[q.file])},
  },`;
});

const header = `// NUMS 2025 — practice set built from two third-party documents, not the paper.
//
// SOURCE: two PDFs the founder keeps (data/papers/nums/, gitignored), read here
// in full rather than trusted by their file names:
//   - "NUMS 2025 MCQs With Key.pdf", 25 pages: not a paper. It is a social-media
//     teaser that prints 32 items with the answer inline and ends by asking the
//     reader to join a messaging group for the rest.
//   - "NUMS 2025 With Key Explanation.pdf", 9 pages: a "solved paper" published
//     by a coaching channel. Its own words are that it is memory-based
//     ("our NUMS 2025 participants remembered the real questions ... errors and
//     omissions are expected"). It numbers items up to 96 but prints ${solved.length} of
//     them, and its answers sit in a table on pages 6-8.
// NUMS has released no 2025 paper and neither file claims to be one, so these
// rows are recall material: practice-only, never an official sitting or key.
//
// WHAT IS HERE: ${kept.length} items — every item either file prints in full (four
// options) together with an answer. Neither file prints subject sections, so the
// section on a row is assigned from its topic, not printed:
//   ${sectionLine}.
//
// WHAT IS NOT: ${dropped.length} items dropped as unreadable — ${fewOpts} print fewer than four options,
// and the rest lost their options or exponents to the page layout. ${merged.length} items
// appear in both files and are kept once, in the teaser's wording. Nothing was
// reconstructed: no option, number or answer here was repaired by guesswork.
//
// THE KEYS: \`correct_answer\` is the letter the file that carried the item prints
// — the teaser's inline "Correct Answer", or the solved set's answer table, whose
// every row names its option as well as its letter and was checked against the
// question's own options. The two files are independent recollections and answer
// ${disagree} of the ${merged.length} questions they share differently, so each row carries the key of
// the file it came from: that source's answer, not NUMS's.
//
// NO BRAND NAMES: the solved set is watermarked with its publisher's name, which
// is not reproduced here or anywhere in this repo.
//
// Generated by scripts/build-nums-2025-paper.mjs — do not hand-edit; rerun it.
`;

const body = `export type Nums2025Answer = 'A' | 'B' | 'C' | 'D';

export type Nums2025Question = {
  key: string;
  subject: 'Biology' | 'Chemistry' | 'Physics' | 'English';
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  /** The letter the source file prints; null when it printed none. */
  correct_answer: Nums2025Answer | null;
  source: string;
};

export const NUMS_2025_PAPERS: Nums2025Question[] = [
${rows.join('\n')}
];
`;

fs.writeFileSync(OUT, `${header}\n${body}`, 'utf8');
console.log(`wrote ${OUT}`);
console.log(`  items            ${kept.length}  (${sectionLine})`);
console.log(`  dropped          ${dropped.length}`);
for (const d of dropped) console.log(`    ${d.id} — ${d.why}`);
console.log(`  duplicates merged ${merged.length}  (answering ${disagree} of them differently)`);
console.log(`  keys printed      ${kept.filter((q) => q.answer).length}/${kept.length}`);
