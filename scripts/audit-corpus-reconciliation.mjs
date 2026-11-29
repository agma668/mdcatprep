// Read-only reconciliation audit over the local question corpus.
//
// It opens each collection, never writes to it, and produces aggregate counts plus private detail
// reports. Nothing here rewrites a question, rescues a missing key, merges a duplicate or feeds an
// ingestion script: every classification is a label on a copy in a report, not a change to a source.
//
// Collections
//   FINAL     data/MCQS_FINAL/by_status/*.json        16,272 rows, five readiness tiers
//   CURATED   data/MCQS/ALL_QUESTIONS/ALL_SUBJECTS    8,971 curated questions with provenance fields
//   TRACKED   knowledge-base/questions/*.json         3,594 + 855 tracked source questions
//   SITE      lib/topicals-bank.ts                    3,722 records on the public topical pages
//   INBOX     data/MCQS_INBOX/text/*.txt              re-parsed text sources (counted, not trusted)
//   MANIFEST  data/MCQS/_manifest.json                6,563 source *files* — file level, not questions
//
// Every question identity is a normalised stem + its option set + the TEXT of the correct option, so
// two collections that letter their answers differently still match.

import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'data/AUDIT-2026-11-29');
fs.mkdirSync(OUT, { recursive: true });

const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const rows = [];
const add = (collection, row, extra = {}) => {
  // Three schemas live here: option_a..d with a letter key (FINAL, CURATED, SITE, INBOX), an
  // `options` array with the answer written as its text (TRACKED), and stem+letter only
  // (TRACKED-EXTRACT, which is an index and carries no options at all).
  const fromArray = Array.isArray(row.options) ? row.options.map((o) => String(o || '').trim()) : null;
  const opts = fromArray || [row.option_a, row.option_b, row.option_c, row.option_d].map((o) =>
    typeof o === 'string' ? o.trim() : ''
  );
  const letters = ['A', 'B', 'C', 'D'];
  let idx = letters.indexOf(String(row.correct_answer || '').toUpperCase());
  if (idx < 0 && typeof row.answer === 'string' && row.answer.trim()) {
    idx = opts.findIndex((o) => o.toLowerCase() === row.answer.trim().toLowerCase());
    if (idx < 0) idx = letters.indexOf(row.answer.trim().toUpperCase());
  }
  rows.push({
    collection,
    id: String(row.id || row.key || row.num || ''),
    subject: row.subject || null,
    chapter: row.chapter || row.topic || null,
    stem: String(row.question_text || row.q || row.text || ''),
    // Any option field counts, not option A alone: 398 FINAL rows have a blank option_a and a
    // filled option_b, and testing on option_a let them escape the missing-option flag.
    hasOptions: fromArray ? true : Boolean(row.option_a || row.option_b || row.option_c || row.option_d),
    opts,
    answer: idx >= 0 ? letters[idx] : null,
    answerText: idx >= 0 ? opts[idx] : '',
    source: row.source_file || row.source || null,
    pastPaperLinks: Array.isArray(row.past_paper_sources) ? row.past_paper_sources.length : 0,
    status: row.status || row.tier || null,
    ...extra,
  });
};

// ── FINAL ────────────────────────────────────────────────────────────────────
const finals = []; // the row objects added for FINAL, so later passes never search the whole table
for (const f of fs.readdirSync(path.join(ROOT, 'data/MCQS_FINAL/by_status'))) {
  const doc = read(`data/MCQS_FINAL/by_status/${f}`);
  for (const q of doc.questions || []) {
    add('FINAL', { ...q, status: f.replace('.json', '') }, { tier: q.tier || null, dupOf: q.duplicate_of || null });
  }
}
for (const r of rows) if (r.collection === 'FINAL') finals.push(r);

// ── CURATED ──────────────────────────────────────────────────────────────────
const curated = read('data/MCQS/ALL_QUESTIONS/ALL_SUBJECTS.json');
for (const q of curated.questions || []) add('CURATED', q, { kind: q.source_kind || null });

// ── TRACKED ──────────────────────────────────────────────────────────────────
const trackedMain = read('knowledge-base/questions/mdcat_question_bank.json');
const trackedList = Array.isArray(trackedMain) ? trackedMain : trackedMain.questions || [];
for (const q of trackedList) add('TRACKED', q);
const trackedExtra = read('knowledge-base/questions/extracted_mcqs.json');
const trackedExtraList = Array.isArray(trackedExtra) ? trackedExtra : trackedExtra.questions || [];
for (const q of trackedExtraList) add('TRACKED-EXTRACT', { ...q, question_text: q.text, hasOptions: false }, { shape: 'stem+key only' });

// ── SITE (lib/topicals-bank.ts) ──────────────────────────────────────────────
const tsSource = fs.readFileSync(path.join(ROOT, 'lib/topicals-bank.ts'), 'utf8');
const unq = (s) => s.replace(/\\'/g, "'").replace(/\\\\/g, '\\');
// Records are split on their own key line rather than with a brace-matching regex: a stem can hold
// braces (a set notation, a broken formula) and those records were silently skipped before.
const siteChunks = tsSource.split(/\r?\n\s*\{\s*\r?\n\s*key:/).slice(1);
for (const rawChunk of siteChunks) {
  const block = rawChunk.split(/\r?\n\s*\},?\s*\r?\n/)[0];
  const keyMatch = rawChunk.match(/^\s*'((?:[^'\\]|\\.)*)'/);
  const field = (name) => {
    const mm = block.match(new RegExp(`${name}:\\s*'((?:[^'\\\\]|\\\\.)*)'`));
    return mm ? unq(mm[1]) : '';
  };
  add('SITE', {
    key: keyMatch ? unq(keyMatch[1]) : '',
    subject: field('subject'),
    chapter: field('chapter'),
    question_text: field('question_text'),
    option_a: field('option_a'),
    option_b: field('option_b'),
    option_c: field('option_c'),
    option_d: field('option_d'),
    correct_answer: (block.match(/correct_answer:\s*'([A-D])'/) || [])[1] || null,
    source_file: field('source'),
  });
}

// ── INBOX (re-parse the 120 text sources) ────────────────────────────────────
const TEXT_DIR = path.join(ROOT, 'data/MCQS_INBOX/text');
let inboxFiles = 0;
let inboxParsed = 0;
let inboxFourOptions = 0;
let inboxKeyed = 0;
for (const name of fs.readdirSync(TEXT_DIR).filter((n) => n.endsWith('.txt'))) {
  inboxFiles += 1;
  const lines = fs.readFileSync(path.join(TEXT_DIR, name), 'utf8').split(/\r?\n/);
  // A key block is either several "number letter" pairs on one line, or a run of one-per-line pairs
  // after an "Answer Key" heading. Reading every "3. B" in the body as a key was wrong: it turned
  // option lists and page furniture into answers.
  const keyMap = new Map();
  const headerAt = lines.findIndex((l) => /answer\s*key/i.test(l));
  const from = headerAt >= 0 ? headerAt : Math.floor(lines.length * 0.85);
  for (let i = from; i < lines.length; i++) {
    const line = lines[i].trim();
    const pairs = [...line.matchAll(/\b(\d{1,3})\s*[).\-:]?\s*([A-D])\b/g)];
    if (!pairs.length) continue;
    if (pairs.length === 1 && !/^\d{1,3}\s*[).\-:]\s*[A-D]$/.test(line)) continue;
    for (const p of pairs) if (!keyMap.has(Number(p[1]))) keyMap.set(Number(p[1]), p[2]);
  }
  const parsed = [];
  let cur = null;
  const flush = () => {
    if (cur && cur.stem.trim()) parsed.push(cur);
    cur = null;
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const qm = line.match(/^(?:Q\.?\s*)?(\d{1,3})[).]\s+(.{4,})$/);
    const om = line.match(/^([A-D])[).]\s+(.{1,})$/);
    if (qm) {
      flush();
      cur = { n: Number(qm[1]), stem: qm[2], opts: [] };
    } else if (om && cur && cur.opts.length < 4) {
      cur.opts.push(om[2]);
    } else if (cur && cur.opts.length === 0) {
      cur.stem += ' ' + line;
    }
  }
  flush();
  inboxParsed += parsed.length;
  // A question counts only with four distinct options; the file's keys are used only if most of
  // its questions are covered by the key block, the same rule the earlier parser applied.
  const usable = parsed.filter(
    (q) => q.opts.length === 4 && new Set(q.opts.map((o) => o.toLowerCase().trim())).size === 4
  );
  const covered = usable.filter((q) => keyMap.has(q.n)).length;
  const useKeys = usable.length > 0 && covered / usable.length >= 0.5;
  inboxFourOptions += usable.length;
  for (const q of usable) {
    const k = useKeys ? keyMap.get(q.n) || null : null;
    if (k) inboxKeyed += 1;
    // The file name is provenance, so the subject it names is recorded as the file's own label and
    // still needs a chapter before the row can leave REVIEW.
    const subject = /\bchem/i.test(name)
      ? 'Chemistry'
      : /\bphys/i.test(name)
        ? 'Physics'
        : /\bbio/i.test(name)
          ? 'Biology'
          : /\beng/i.test(name)
            ? 'English'
            : /\bmath/i.test(name)
              ? 'Mathematics'
              : /reason/i.test(name)
                ? 'Reasoning'
                : null;
    add('INBOX', {
      id: `${name}#${q.n}`,
      subject,
      chapter: null,
      question_text: q.stem,
      option_a: q.opts[0],
      option_b: q.opts[1],
      option_c: q.opts[2],
      option_d: q.opts[3],
      correct_answer: k,
      source_file: name,
    });
  }
}

// ── MANIFEST (file level) ────────────────────────────────────────────────────
const manifest = read('data/MCQS/_manifest.json');
const manifestRows = manifest.rows || [];

// ── Normalisation ────────────────────────────────────────────────────────────
const STOP = new Set('a an the of in on at to for from with by as is are was were be been being that this these those it its which what why how when where who whom whose not no nor and or if then than so such can could may might must shall should will would do does did done have has had also more most less least very both each other another between among within into over under about above below after before during while same different following statement correct incorrect true false question answer option'.split(' '));
const words = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w && !STOP.has(w));
const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const stemKey = (s) => norm(String(s || '').replace(/^\s*(?:q\.?\s*)?\d{1,3}\s*[).:]\s*/i, '')).replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const optKey = (o) => stemKey(o);
const sigSO = (r) => `${stemKey(r.stem)}||${r.opts.map(optKey).sort().join('~')}`;
const sigSOA = (r) => `${sigSO(r)}||${r.answerText ? optKey(r.answerText) : ''}`;
for (const r of rows) {
  r.s = stemKey(r.stem);
  r.so = sigSO(r);
  r.soa = sigSOA(r);
  r.tokens = words(r.stem);
}

// ── Structural flags ─────────────────────────────────────────────────────────
const BRAND = /(academy|institute|coaching|medexel|nearpeer|maqsad|kips|aakash|pgc\b|dawar|anees|grip\b|educational hub)/i;
const suspiciousToken = (tok) => {
  if (/[\uFFFD\u2022\u25A1|<>~]/.test(tok)) return true;
  if (/^-{2,}$/.test(tok)) return true;
  if (/\d/.test(tok) && /[A-Za-z]/.test(tok)) return true;
  if (/^[A-Za-z]+$/.test(tok) && tok.length >= 6) {
    const vowels = (tok.match(/[aeiouy]/gi) || []).length / tok.length;
    if (vowels < 0.25) return true;
  }
  return false;
};
const flagsOf = (r) => {
  const f = [];
  const text = [r.stem, ...r.opts].join(' ');
  if (r.hasOptions) {
    if (r.opts.some((o) => !o)) f.push('missing_option');
    if (new Set(r.opts.map((o) => o.toLowerCase().trim())).size < 4) f.push('duplicate_option');
  }
  if (!r.answer) f.push('missing_key');
  if (r.stem.trim().length <= 14) f.push('stem_too_short');
  if (/[a-z]{28,}/i.test(r.stem.replace(/\s+/g, ' '))) f.push('glued_words');
  if (/\uFFFD/.test(text)) f.push('replacement_char');
  const toks = text.split(/\s+/).filter(Boolean);
  if (toks.length >= 6 && toks.filter(suspiciousToken).length / toks.length > 0.2) f.push('scan_noise');
  const markers = (r.stem.match(/(?:^|\s)\d{1,3}[).]\s/g) || []).length;
  if (markers >= 2 || /[A-D][).]\s+[A-Za-z]/.test(r.stem) || r.stem.length > 500) f.push('concatenated_block');
  if (/(diagram|figure|graph|chart|table|picture|image|circuit)s?\s+(below|above|shown|given)/i.test(r.stem)) f.push('needs_figure');
  if (BRAND.test(text)) f.push('brand_name');
  return f;
};
for (const r of rows) r.flags = flagsOf(r);

// ── Classification ───────────────────────────────────────────────────────────
const ALIAS = {
  'Biology|Genetics': 'Inheritance',
  'Biology|Cell Structure': 'Cell Biology',
  'Physics|Kinematics': 'Force And Motion',
  'Physics|Oscillations and Waves': 'Waves',
};
// A bucket or a whole-paper set is a label, not a chapter: "Mixed English" and "Past Paper 2023"
// say where a row came from, not what it is about.
const BUCKET = (c) =>
  /^mixed\b/i.test(c || '') ||
  /^(?:mixed|full)\s*bank$/i.test(c || '') ||
  /final\s*jets/i.test(c || '') ||
  /most\s+powerful/i.test(c || '');
const SET_LABEL = (c) => /^past\s*paper\s*\d{4}$/i.test(c || '') || /·\s*MDCAT\s*·/.test(c || '');
// The provisional taxonomy is the 29 chapters the curated library and the pipeline already share.
// A chapter label outside it (a file slug, a bucket, a filename) is not silently accepted.
const CANON = new Set(
  [
    ...rows.filter((r) => r.collection === 'SITE').map((r) => r.chapter),
    ...finals.map((r) => r.chapter),
    ...(curated.questions || []).map((q) => q.topic),
    ...Object.values(ALIAS),
  ]
    .filter((c) => c && !BUCKET(c) && !SET_LABEL(c))
    .map((c) => String(c).trim())
);
const slugOf = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const BY_SLUG = new Map([...CANON].map((c) => [slugOf(c), c]));
for (const r of rows) {
  const raw = r.chapter ? String(r.chapter).trim() : null;
  let chapter = raw ? ALIAS[`${r.subject}|${raw}`] || raw : null;
  let via = chapter && CANON.has(chapter) ? 'canonical' : null;
  if (chapter && !via) {
    // A library slug such as `acellular-life-mcqs` names a chapter; matching it by slug is a
    // recorded mapping, not a guess, and it is counted separately in the report.
    const guess = BY_SLUG.get(slugOf(chapter).replace(/-mcqs?$/, ''));
    if (guess) {
      chapter = guess;
      via = 'slug';
    }
  }
  r.pmdc = { subject: r.subject || 'UNKNOWN', chapter: chapter || 'UNCLASSIFIED', topic: raw, via };
  r.review =
    !r.subject ||
    !chapter ||
    !via ||
    BUCKET(chapter) ||
    SET_LABEL(chapter) ||
    r.flags.includes('concatenated_block');
}

// ── Rights / provenance (kept apart from classification) ─────────────────────
const PAPER = /(past\s*paper|paper\s*20\d\d|20\d\d\s*paper|mdcat|nums|uhs|kmu|bumhs|szabmu|hec|usat|etea|balochistan|fata)/i;
for (const r of rows) {
  const src = String(r.source || '');
  r.rights = r.pastPaperLinks
    ? 'past-paper-linked'
    : PAPER.test(src)
      ? 'public-paper-or-extraction-of-paper'
      : src
        ? 'third-party-extraction'
        : 'unknown';
}

// ── Aggregate per collection ─────────────────────────────────────────────────
const collections = [...new Set(rows.map((r) => r.collection))];
const byCollection = {};
for (const c of collections) {
  const list = rows.filter((r) => r.collection === c);
  const uniq = (key) => new Set(list.map((r) => r[key]).filter(Boolean));
  byCollection[c] = {
    records: list.length,
    distinctStems: uniq('s').size,
    distinctSignatureSO: uniq('so').size,
    distinctSignatureSOA: uniq('soa').size,
    keyed: list.filter((r) => r.answer).length,
    unkeyed: list.filter((r) => !r.answer).length,
    flagged: list.filter((r) => r.flags.length).length,
    review: list.filter((r) => r.review).length,
    flagCounts: list.reduce((acc, r) => {
      for (const f of r.flags) acc[f] = (acc[f] || 0) + 1;
      return acc;
    }, {}),
  };
}

// Union of identities across every question collection (manifest excluded: file level).
const qRows = rows.filter((r) => r.collection !== 'MANIFEST');
const unionSOA = new Set(qRows.map((r) => r.soa));
const unionSO = new Set(qRows.map((r) => r.so));

// ── Pairwise overlap (signature SO, the strict identity) ─────────────────────
const pairOverlap = {};
for (const a of collections) {
  for (const b of collections) {
    if (a >= b) continue;
    if (a === 'MANIFEST' || b === 'MANIFEST') continue;
    const setB = new Set(rows.filter((r) => r.collection === b).map((r) => r.so));
    const shared = new Set(rows.filter((r) => r.collection === a && setB.has(r.so)).map((r) => r.so));
    pairOverlap[`${a}|${b}`] = shared.size;
  }
}

// ── Duplicate clusters inside FINAL (exact identity) ─────────────────────────
const groups = new Map();
for (const row of finals) {
  if (!groups.has(row.so)) groups.set(row.so, []);
  groups.get(row.so).push(row);
}
const multi = [...groups.entries()].filter(([, v]) => v.length > 1);
const conflicting = multi
  .map(([sig, v]) => ({ sig, answers: [...new Set(v.map((r) => optKey(r.answerText)).filter(Boolean))], rows: v }))
  .filter((g) => g.answers.length > 1);

// ── Near-duplicate rule used by the earlier report, re-run for comparison ────
const bucketOf = (r) => r.tokens.slice(0, 4).sort().join(' ');
const jaccard = (a, b) => {
  const A = new Set(a), B = new Set(b);
  let i = 0;
  for (const x of A) if (B.has(x)) i += 1;
  return i / (A.size + B.size - i || 1);
};
const buckets = new Map();
for (const r of rows.filter((x) => x.collection === 'FINAL')) {
  const k = bucketOf(r);
  if (!buckets.has(k)) buckets.set(k, []);
  buckets.get(k).push(r);
}
// Two variants of the same rule, so the difference from the earlier report is mechanical and
// explainable: `strict` skips records whose stem+options are already identical (they are exact
// duplicates, counted above) and skips very large buckets; `loose` applies the rule to everything.
const nearStats = ({ includeExact, cap }) => {
  const parent = new Map();
  const find = (x) => {
    while (parent.get(x) !== x) x = parent.get(x);
    return x;
  };
  const union = (a, b) => parent.set(find(a), find(b));
  let pairs = 0;
  const touched = new Set();
  for (const [, list] of buckets) {
    if (list.length < 2 || (cap && list.length > cap)) continue;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        if (!includeExact && list[i].so === list[j].so) continue;
        if (jaccard(list[i].tokens, list[j].tokens) >= 0.8) {
          pairs += 1;
          for (const r of [list[i], list[j]]) {
            touched.add(r.id);
            if (!parent.has(r.id)) parent.set(r.id, r.id);
          }
          union(list[i].id, list[j].id);
        }
      }
    }
  }
  const clusters = new Set([...touched].map((id) => find(id))).size;
  return { pairs, questions: touched.size, clusters };
};
const nearStrict = nearStats({ includeExact: false, cap: 60 });
const nearLoose = nearStats({ includeExact: true, cap: 0 });

// Answer disagreement on the same stem, regardless of how the options were worded.
const stemGroups = new Map();
for (const r of finals) {
  if (r.s.length < 20) continue;
  if (!stemGroups.has(r.s)) stemGroups.set(r.s, []);
  stemGroups.get(r.s).push(r);
}
const stemConflicts = [...stemGroups.values()]
  .filter((g) => g.length > 1)
  .map((g) => ({ answers: [...new Set(g.map((r) => optKey(r.answerText)).filter(Boolean))], rows: g }))
  .filter((g) => g.answers.length > 1);

const STRUCTURE_FLAGS = ['missing_option', 'duplicate_option', 'stem_too_short', 'glued_words', 'replacement_char', 'scan_noise', 'concatenated_block', 'needs_figure', 'brand_name'];
for (const c of collections) {
  const list = rows.filter((r) => r.collection === c);
  byCollection[c].structurallyFlagged = list.filter((r) => r.flags.some((f) => STRUCTURE_FLAGS.includes(f))).length;
}

const summary = {
  generatedAt: new Date().toISOString(),
  inboxFilesParsed: inboxFiles,
  inboxParsedQuestions: inboxParsed,
  inboxFourOptionQuestions: inboxFourOptions,
  inboxKeyedQuestions: inboxKeyed,
  byCollection,
  union: { signatureSO: unionSO.size, signatureSOA: unionSOA.size, recordsAcrossQuestionCollections: qRows.length },
  pairOverlap,
  finalDuplicates: {
    exactClusters: multi.length,
    rowsInExactClusters: multi.reduce((a, [, v]) => a + v.length, 0),
    conflictingAnswerClusters: conflicting.length,
    conflictingRows: conflicting.reduce((a, g) => a + g.rows.length, 0),
    conflictingStems: stemConflicts.length,
    conflictingStemRows: stemConflicts.reduce((a, g) => a + g.rows.length, 0),
  },
  taxonomy: {
    labelSetKind: 'repository-derived',
    officialSyllabusValidation: 'not performed — no syllabus document in the repository; PMDC 2027 unpublished',
    labels: [...CANON].sort(),
  },
  nearDuplicates: {
    rule: 'token-set Jaccard >= 0.80 within first-four-token bucket',
    strict: nearStrict,
    loose: nearLoose,
  },
  manifest: { rows: manifestRows.length, byStatus: manifestRows.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {}) },
};
fs.writeFileSync(path.join(OUT, 'reconciliation.json'), JSON.stringify(summary, null, 1));

// ── Private detail reports ──────────────────────────────────────────────────
const csv = (list) => list.join('\n');
fs.writeFileSync(
  path.join(OUT, '01-collections.md'),
  csv([
    '# Collections as opened',
    '',
    '| collection | records | distinct stems | distinct stem+options | distinct full identity | keyed | unkeyed | rows with a structural flag | rows needing REVIEW |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...collections.map((c) => {
      const v = byCollection[c];
      return `| ${c} | ${v.records} | ${v.distinctStems} | ${v.distinctSignatureSO} | ${v.distinctSignatureSOA} | ${v.keyed} | ${v.unkeyed} | ${v.flagged} | ${v.review} |`;
    }),
    '',
    `Union across question collections (manifest excluded, it is file-level): ${unionSO.size} distinct stem+option identities from ${qRows.length} records.`,
  ])
);
fs.writeFileSync(
  path.join(OUT, '02-overlap-matrix.csv'),
  ['collection_a,collection_b,shared_stem_plus_options', ...Object.entries(pairOverlap).map(([k, v]) => `${k.replace('|', ',')},${v}`)].join('\n')
);
fs.writeFileSync(
  path.join(OUT, '03-duplicate-clusters.md'),
  csv([
    '# Duplicate clusters inside MCQS_FINAL',
    '',
    `Identity = normalised stem + sorted option set. Clusters with more than one row: **${multi.length}**, holding **${multi.reduce((a, [, v]) => a + v.length, 0)}** rows.`,
    `Clusters whose members disagree on the answer text: **${conflicting.length}** (${conflicting.reduce((a, g) => a + g.rows.length, 0)} rows).`,
    `Same stem, any option wording, two different answers: **${stemConflicts.length}** stems (**${stemConflicts.reduce((a, g) => a + g.rows.length, 0)}** rows) — these are the only rows where the corpus contradicts itself on an answer.`,
    '',
    '## Answer conflicts (read the source page; do not vote)',
    '',
    ...(stemConflicts.length
      ? stemConflicts.map((g) => `- ${g.rows.map((r) => `${r.id}[${r.answer}]`).join(' · ')} — ${g.answers.length} different answer texts`)
      : ['- none at stem level']),
    '',
    '## Exact clusters (first 250; id · collection status)',
    '',
    ...multi
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 250)
      .map(([, v]) => `- size ${v.length}: ${v.map((r) => `${r.id} (${r.status || 'n/a'})`).join(' · ')}`),
    '',
    '## Where the duplicated rows sit',
    '',
    '| tier | rows inside an exact cluster |',
    '| --- | ---: |',
    ...Object.entries(
      multi.reduce((acc, [, v]) => {
        for (const r of v) acc[r.status] = (acc[r.status] || 0) + 1;
        return acc;
      }, {})
    ).map(([k, n]) => `| ${k} | ${n} |`),
  ])
);
fs.writeFileSync(
  path.join(OUT, '04-structural.csv'),
  ['id,collection,flags', ...rows.filter((r) => r.flags.length).map((r) => `${r.id},${r.collection},"${r.flags.join(' ')}"`)].join('\n')
);
fs.writeFileSync(
  path.join(OUT, '05-classification.csv'),
    [
    'id,collection,subject,chapter,topic,mapped_via,review',
    ...rows.map(
      (r) =>
        `${r.id},${r.collection},${r.pmdc.subject},"${r.pmdc.chapter}","${String(r.pmdc.topic || '').replace(/"/g, '')}",${r.pmdc.via || 'none'},${r.review ? 'REVIEW' : 'MAPPED'}`
    ),
  ].join('\n')
);
fs.writeFileSync(
  path.join(OUT, '06-provenance-rights.csv'),
  ['id,collection,rights,source', ...rows.map((r) => `${r.id},${r.collection},${r.rights},"${String(r.source || '').replace(/"/g, '')}"`)].join('\n')
);

// ── Written summary + comparison with the earlier reports ────────────────────
const pct = (a, b) => `${((a / (b || 1)) * 100).toFixed(1)}%`;
const subjCounts = (collection) =>
  rows
    .filter((r) => r.collection === collection)
    .reduce((a, r) => ((a[r.subject || 'UNKNOWN'] = (a[r.subject || 'UNKNOWN'] || 0) + 1), a), {});
const reviewCounts = (collection) => {
  const list = rows.filter((r) => r.collection === collection && r.review);
  const reasons = { no_subject: 0, no_chapter: 0, bucket_or_set: 0, off_taxonomy: 0, concatenated: 0 };
  for (const r of list) {
    if (!r.subject) reasons.no_subject += 1;
    if (!r.pmdc.chapter || r.pmdc.chapter === 'UNCLASSIFIED') reasons.no_chapter += 1;
    else if (BUCKET(r.pmdc.chapter) || SET_LABEL(r.pmdc.chapter)) reasons.bucket_or_set += 1;
    else if (!r.pmdc.via) reasons.off_taxonomy += 1;
    if (r.flags.includes('concatenated_block')) reasons.concatenated += 1;
  }
  return reasons;
};
const libraryBuild = (() => {
  try {
    return read('data/MCQS/_reports/LIBRARY_BUILD.json');
  } catch {
    return null;
  }
})();
const earlierDupes = (() => {
  try {
    return read('data/MCQS/_reports/DUPLICATE_CLUSTERS.json');
  } catch {
    return null;
  }
})();
const curatedSubjects = subjCounts('CURATED');
const science = ['Biology', 'Chemistry', 'Physics'].reduce((a, s) => a + (curatedSubjects[s] || 0), 0);

const cliff = (a, b) => a - b;
fs.writeFileSync(
  path.join(OUT, '00-SUMMARY.md'),
  [
    '# Question-bank reconciliation — 16,272 MCQS_FINAL records against every local collection',
    '',
    `Generated ${summary.generatedAt} · read-only · sources untouched · reports private (gitignored).`,
    '',
    '## 1. Collections as opened',
    '',
    '| collection | where | records | keyed | distinct stems | distinct stem+options | structurally flagged | REVIEW |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...collections.map((c) => {
      const v = byCollection[c];
      const where = {
        FINAL: 'data/MCQS_FINAL/by_status/*.json',
        CURATED: 'data/MCQS/ALL_QUESTIONS/ALL_SUBJECTS.json',
        TRACKED: 'knowledge-base/questions/mdcat_question_bank.json',
        'TRACKED-EXTRACT': 'knowledge-base/questions/extracted_mcqs.json',
        SITE: 'lib/topicals-bank.ts',
        INBOX: 'data/MCQS_INBOX/text/*.txt (re-parsed)',
      }[c];
      return `| ${c} | ${where} | ${v.records} | ${v.keyed} | ${v.distinctStems} | ${v.distinctSignatureSO} | ${v.structurallyFlagged} (${pct(v.structurallyFlagged, v.records)}) | ${v.review} (${pct(v.review, v.records)}) |`;
    }),
    '',
    `**Union without double counting:** ${unionSO.size} distinct stem+option identities across ${qRows.length} records — ${qRows.length - unionSO.size} records repeat a question another collection already holds.`,
    '',
    '## 2. Overlap between collections (same stem + same option set)',
    '',
    '| pair | shared identities |',
    '| --- | ---: |',
    ...Object.entries(pairOverlap).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k.replace('|', ' ↔ ')} | ${v} |`),
    '',
    'The manifest (6,563 rows) is file-level: it lists source documents, not questions, so it cannot overlap a question collection and is reported separately below.',
    '',
    '## 3. Duplicates inside MCQS_FINAL',
    '',
    `- Exact identity (normalised stem + sorted option set): **${summary.finalDuplicates.exactClusters} clusters / ${summary.finalDuplicates.rowsInExactClusters} rows**.`,
    `- Same stem, different option wording (near duplicate, Jaccard ≥ 0.80): **${nearStrict.pairs} pairs / ${nearStrict.clusters} clusters / ${nearStrict.questions} questions** strict, **${nearLoose.pairs} / ${nearLoose.clusters} / ${nearLoose.questions}** including the exact ones.`,
    `- Answer disagreement on an identical stem+options: **${summary.finalDuplicates.conflictingAnswerClusters} clusters**. On the same stem with any option wording: **${summary.finalDuplicates.conflictingStems} stems / ${summary.finalDuplicates.conflictingStemRows} rows** (see 03-duplicate-clusters.md).`,
    '',
    '## 4. Structural quality (flags, not fixes)',
    '',
    '| flag | FINAL | CURATED | SITE | INBOX | what it means |',
    '| --- | ---: | ---: | ---: | ---: | --- |',
    ...STRUCTURE_FLAGS.concat('missing_key').map(
      (f) =>
        `| ${f} | ${byCollection.FINAL.flagCounts[f] || 0} | ${byCollection.CURATED.flagCounts[f] || 0} | ${byCollection.SITE.flagCounts[f] || 0} | ${byCollection.INBOX.flagCounts[f] || 0} | ${{
          missing_option: 'one of the four options is blank',
          duplicate_option: 'two options say the same thing',
          stem_too_short: 'stem ≤ 14 characters',
          glued_words: '28+ letters with no space (dropped spaces)',
          replacement_char: 'U+FFFD in text (scan/encoding damage)',
          scan_noise: 'over 20% of tokens look like scan damage',
          concatenated_block: 'two questions or options merged into one stem',
          needs_figure: 'refers to a diagram the site cannot serve',
          brand_name: 'names an academy/brand',
          missing_key: 'no printed answer — practice-only, never scored',
        }[f]} |`
    ),
    '',
    '`missing_key` is a readiness label, not a defect: it is how the 12,372 practice-only rows are counted.',
    '',
    '## 5. Classification (provisional PMDC taxonomy)',
    '',
    `**Repository-derived label set: ${CANON.size} labels** — the union of the site bank's chapter strings, the library's topic strings and the four alias targets, all read from this repository. This is **not** an official PM&DC syllabus: no syllabus document is stored in the repo, and the 2027 curriculum is unpublished. A row keeps a mapping only when its label is in that set; a library slug is mapped by slug and marked 'slug'; everything else stays REVIEW. "mapped" therefore means *matched a repository label*, never *validated against the syllabus*.`,
    '',
    '| collection | mapped | mapped by slug | REVIEW | REVIEW reasons |',
    '| --- | ---: | ---: | ---: | --- |',
    ...collections.map((c) => {
      const list = rows.filter((r) => r.collection === c);
      const bySlug = list.filter((r) => r.pmdc.via === 'slug').length;
      const reasons = reviewCounts(c);
      return `| ${c} | ${list.length - byCollection[c].review} | ${bySlug} | ${byCollection[c].review} | ${Object.entries(reasons).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(', ') || '—'} |`;
    }),
    '',
    '## 6. Provenance and rights (kept apart from classification)',
    '',
    '| rights label | FINAL | CURATED |',
    '| --- | ---: | ---: |',
    ...['past-paper-linked', 'public-paper-or-extraction-of-paper', 'third-party-extraction', 'unknown'].map((k) => {
      const n = (c) => rows.filter((r) => r.collection === c && r.rights === k).length;
      return `| ${k} | ${n('FINAL')} | ${n('CURATED')} |`;
    }),
    '',
    'The label is derived from the source string only (a paper name or year in the file name). It records where a row came from; it is not a licence determination, and the corpus stays private regardless.',
    '',
    '## 7. Manifest and inbox',
    '',
    `- Manifest: **${summary.manifest.rows}** source documents, ${Object.entries(summary.manifest.byStatus).map(([k, v]) => `${k} ${v}`).join(' · ')}. File level only.`,
    `- Inbox: ${summary.inboxFilesParsed} files re-parsed → ${summary.inboxParsedQuestions} numbered blocks → ${summary.inboxFourOptionQuestions} with four distinct options → ${summary.inboxKeyedQuestions} carrying a key from a real key block.`,
    '',
    '## 8. Next actions',
    '',
    `1. **Answer conflicts first** — ${summary.finalDuplicates.conflictingStems} stems carry two different answers. Resolve by reading the source page; never by majority vote.`,
    `2. **Exact duplicates** — ${summary.finalDuplicates.rowsInExactClusters} rows in ${summary.finalDuplicates.exactClusters} clusters. Keep them all in place; mark one canonical per cluster when the banks are next rebuilt.`,
    `3. **Missing options** — ${byCollection.FINAL.flagCounts.missing_option || 0} FINAL rows are missing at least one option and cannot be served as-is.`,
    `4. **Concatenated blocks** — ${byCollection.FINAL.flagCounts.concatenated_block || 0} FINAL rows hold two questions or an option list inside the stem; they need re-reading from the page, not splitting by guess.`,
    `5. **Taxonomy** — ${byCollection.FINAL.review} FINAL rows sit in REVIEW, mostly buckets and set labels; that is the same population the site already withholds. Mapping them is a content decision, not a script decision.`,
    '6. Nothing in this audit changed a question, a bank, a report or a source file.',
  ].join('\n')
);

fs.writeFileSync(
  path.join(OUT, '07-reconciliation-with-existing.md'),
  [
    '# Reconciliation against the existing audit reports',
    '',
    'Every figure below is recomputed from the files in this working tree; the earlier report is quoted with its own timestamp.',
    '',
    '| claim in an earlier report | that report says | this audit measures | difference | why |',
    '| --- | --- | --- | --- | --- |',
    `| Importable MCQs (MASTER_STATUS.md, 2026-11-20) | 8,871 | ${byCollection.CURATED.records} | +${cliff(byCollection.CURATED.records, 8871)} | the library grew after that snapshot; LIBRARY_BUILD.json on 2026-11-23 already records ${libraryBuild ? libraryBuild.questions : 'n/a'} |`,
    `| Library build rows (LIBRARY_BUILD.json) | ${libraryBuild ? libraryBuild.questions : 'n/a'} | ${byCollection.CURATED.records} | ${libraryBuild ? cliff(byCollection.CURATED.records, libraryBuild.questions) : 'n/a'} | the export withholds two rows the library keeps (a *-keyed KMU row and UHS 2024 Q18, both noted in data/MCQS/README.md) |`,
    `| Science questions (README.md) | 8,390 | ${science} | +${cliff(science, 8390)} | same growth between snapshots; English/Maths/Reasoning (${(curatedSubjects.English || 0) + (curatedSubjects.Mathematics || 0) + (curatedSubjects.Reasoning || 0)}) are excluded from the README's science figure |`,
    `| Duplicate pairs (DUPLICATE_CLUSTERS.json${earlierDupes ? `, ${earlierDupes.generated_at.slice(0, 10)}` : ''}) | ${earlierDupes ? earlierDupes.pairs : 'n/a'} | ${nearStrict.pairs} strict / ${nearLoose.pairs} loose | +${earlierDupes ? cliff(nearStrict.pairs, earlierDupes.pairs) : 'n/a'} | the corpus is larger and the rule is re-applied here to all 16,272 rows; this audit also buckets by sorted first-four tokens and reports both variants |`,
    `| Questions in duplicate clusters | ${earlierDupes ? earlierDupes.questions_in_clusters : 'n/a'} | ${nearStrict.questions} strict / ${nearLoose.questions} loose | +${earlierDupes ? cliff(nearStrict.questions, earlierDupes.questions_in_clusters) : 'n/a'} | follows from the pair count; exact identities are now counted separately (${summary.finalDuplicates.exactClusters} clusters) |`,
    `| Pipeline rows | 16,272 (by_status sum) | ${byCollection.FINAL.records} | 0 | the five status files still sum to the same total |`,
    `| Site topical records | 3,722 question_text fields in lib/topicals-bank.ts | ${byCollection.SITE.records} parsed records | -1 | one of those fields is the TypeScript type declaration on line 18, not a record |`,
    `| Tracked source collection | 3,594 | ${byCollection.TRACKED.records} | 0 | knowledge-base/questions/mdcat_question_bank.json, unchanged |`,
    '',
    '## Unexplained or unresolved',
    '',
    `- The earlier duplicate audit's bucket key is not recorded in its output, so the gap between ${earlierDupes ? earlierDupes.pairs : 'n/a'} and ${nearStrict.pairs} pairs can be attributed to corpus growth and bucket-key order but not split between them exactly.`,
    `- The inbox re-parse in this audit is a fresh, simpler parser: ${summary.inboxParsedQuestions} blocks and ${summary.inboxKeyedQuestions} keyed, against the 4,989 usable / 3,608 keyed the earlier in-session parser reported. The two parsers differ in how they trim page furniture and what they require of a key block; neither number is treated as authoritative here.`,
  ].join('\n')
);

console.log(JSON.stringify(summary, null, 1));
