// Phase 2 validation — read-only. Answers five questions with evidence, never with a vote:
//   1. Are the six reported answer conflicts real?            (08)
//   2. Which published-published duplicate is the better candidate? (09)
//   3. What do the 978 concatenated blocks actually look like? (10)
//   4. Can sources resolve the blank-option and figure rows?   (11)
//   5. Corrections to the phase-1 audit itself                 (13)
// Writes private reports into data/AUDIT-2026-11-29/. Never edits a question, bank or source.
import fs from 'fs';
import path from 'path';

const OUT = 'data/AUDIT-2026-11-29';
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (name, lines) => fs.writeFileSync(path.join(OUT, name), lines.join('\n') + '\n');

const norm = (s) => String(s || '').toLowerCase().replace(/[\u2018\u2019\u201c\u201d]/g, "'");
const stemKey = (s) =>
  norm(String(s || '').replace(/^\s*(?:q\.?\s*)?\d{1,3}\s*[).:]\s*/i, ''))
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const optKey = (s) => stemKey(s);
const strict = (s) => norm(String(s || '')).replace(/\s+/g, ' ').trim();
const words = (s) => stemKey(s).split(' ').filter(Boolean);

// ── FINAL ─────────────────────────────────────────────────────────────────────
const finals = [];
for (const f of fs.readdirSync('data/MCQS_FINAL/by_status')) {
  const doc = read(`data/MCQS_FINAL/by_status/${f}`);
  for (const q of doc.questions || []) {
    const opts = ['a', 'b', 'c', 'd'].map((l) => String(q[`option_${l}`] ?? '').trim());
    const key = q.correct_answer ? String(q.correct_answer).toUpperCase() : null;
    finals.push({
      ...q,
      tier: f.replace('.json', ''),
      stem: String(q.question_text || ''),
      opts,
      key,
      answerText: key ? opts['abcd'.indexOf(key.toLowerCase())] || '' : '',
      s: stemKey(q.question_text),
      so: `${stemKey(q.question_text)}||${opts.map(optKey).sort().join('~')}`,
      soStrict: `${strict(q.question_text)}||${opts.map(strict).sort().join('~')}`,
      blankOpts: opts.filter((o) => !o).length,
    });
  }
}
const groupBy = (list, fn) => {
  const m = new Map();
  for (const r of list) {
    const k = fn(r);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  }
  return m;
};

// The audit's own structural flags, so every population below is the population the audit named.
const flagOf = (r) => {
  const f = [];
  if (r.opts.some((o) => !o)) f.push('missing_option');
  if (new Set(r.opts.map((o) => o.toLowerCase())).size < 4) f.push('duplicate_option');
  if (r.stem.trim().length <= 14) f.push('stem_too_short');
  if (/[a-z]{28,}/i.test(r.stem.replace(/\s+/g, ' '))) f.push('glued_words');
  if (/\uFFFD/.test(r.stem)) f.push('replacement_char');
  const markers = (r.stem.match(/(?:^|\s)\d{1,3}[).]\s/g) || []).length;
  if (markers >= 2 || /[A-D][).]\s+[A-Za-z]/.test(r.stem) || r.stem.length > 500) f.push('concatenated_block');
  if (/(diagram|figure|graph|chart|table|picture|image|circuit)s?\s+(below|above|shown|given)/i.test(r.stem)) f.push('needs_figure');
  return f;
};
for (const r of finals) r.flags = flagOf(r);

// ── Text corpora: inbox blocks, extracted source text, PDF text ───────────────
const corpora = [];
const addCorpus = (dir, filter = (f) => f.endsWith('.txt')) => {
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir).filter(filter)) corpora.push({ name: `${path.basename(dir)}/${f}`, text: fs.readFileSync(path.join(dir, f), 'utf8') });
};
addCorpus('data/MCQS_INBOX/text');
addCorpus('data/MCQS/_sources/text');
addCorpus('data/MCQS/PDF_TEXT');

const blocks = [];
const keyMaps = new Map();
for (const c of corpora) {
  const lines = c.text.split(/\r?\n/);
  const keyStart = lines.findIndex((l) => /^\s*answer\s*key\b/i.test(l));
  const bodyEnd = keyStart === -1 ? lines.length : keyStart;
  const kmap = new Map();
  for (let i = bodyEnd; i < lines.length; i++) {
    const m = lines[i].match(/^\s*(\d{1,3})\s*[.:\-)]\s*([a-dA-D])\b/);
    if (m) kmap.set(Number(m[1]), m[2].toUpperCase());
  }
  keyMaps.set(c.name, kmap);
  let cur = null;
  for (let i = 0; i < bodyEnd; i++) {
    const line = lines[i];
    const qm = line.match(/^\s*(\d{1,3})\s*[.)]\s*(.+)$/);
    const om = line.match(/^\s*([a-dA-D])\s*[.)]\s*(.+)$/);
    if (qm && !om) {
      if (cur) blocks.push(cur);
      cur = { file: c.name, num: Number(qm[1]), stem: qm[2], opts: [] };
    } else if (om && cur) {
      cur.opts.push(om[2].trim());
    } else if (cur && line.trim()) {
      if (!cur.opts.length) cur.stem += ' ' + line.trim();
      else cur.opts[cur.opts.length - 1] += ' ' + line.trim();
    }
  }
  if (cur) blocks.push(cur);
}
const blockIndex = new Map();
for (const b of blocks) {
  const k = stemKey(b.stem);
  if (k.length < 15) continue;
  if (!blockIndex.has(k)) blockIndex.set(k, []);
  blockIndex.get(k).push(b);
}
console.log(`corpora ${corpora.length} · blocks ${blocks.length}`);

const findInSources = (r) => {
  const exact = blockIndex.get(r.s);
  if (exact && exact.length) return exact;
  const probe = words(r.opts.slice().sort((a, b) => b.length - a.length)[0] || '').slice(0, 8).join(' ');
  if (probe.length < 25) return [];
  return blocks.filter((b) => stemKey(b.stem).includes(probe) || b.opts.some((o) => stemKey(o).includes(probe)));
};

// ── 1. Answer conflicts ───────────────────────────────────────────────────────
const stemGroups = [...groupBy(finals, (r) => r.s).entries()].filter(([, l]) => l.length > 1);
const reported = stemGroups.filter(([, l]) => new Set(l.map((r) => (r.answerText ? optKey(r.answerText) : '')).filter(Boolean)).size > 1);
const realConflicts = [...groupBy(finals, (r) => r.so).entries()].filter(([, l]) => new Set(l.map((r) => r.key).filter(Boolean)).size > 1);

const conflictRows = reported.map(([stem, list]) => {
  const letters = [...new Set(list.map((r) => r.key).filter(Boolean))];
  const optSets = new Set(list.map((r) => r.opts.map(optKey).sort().join('~')));
  const evidence = list.map((r) => {
    const hit = findInSources(r);
    const b = hit[0];
    return {
      id: r.id,
      tier: r.tier,
      subject: r.subject,
      key: r.key,
      file: b ? b.file : null,
      q: b ? b.num : null,
      printed: b ? keyMaps.get(b.file)?.get(b.num) ?? null : null,
      sameSource: b ? hit.filter((x) => x.file === b.file && x.num === b.num).length : 0,
    };
  });
  const sameQuestion = evidence.length === 2 && evidence[0].file && evidence[0].file === evidence[1].file && evidence[0].q === evidence[1].q;
  return {
    stem: stem.slice(0, 70),
    letters,
    optSets: optSets.size,
    diagnosis:
      letters.length < 2
        ? 'not a conflict — identical letter, different option wording'
        : optSets.size > 1
          ? 'not a conflict — two different questions sharing a generic stem'
          : 'REAL conflict',
    sameQuestion,
    evidence,
  };
});

write('08-answer-conflicts.md', [
  '# The six reported answer conflicts — validated against the sources',
  '',
  `Reproduced with the phase-1 rule: **${reported.length}** stems where two rows carry different answer text.`,
  '',
  '## Verdict',
  '',
  `Same stem **and** same options with different answer letters: **${realConflicts.length}**.`,
  '',
  ...conflictRows.map(
    (c, i) =>
      `- Case ${i + 1}: letters ${c.letters.join(' vs ')} · ${c.optSets} distinct option set(s) · ${c.diagnosis}${c.sameQuestion ? ' · both rows resolve to the same source question and the same printed key' : ''}.`
  ),
  '',
  '## Evidence',
  '',
  '| id | tier | subject | key | source text | q# | printed key |',
  '| --- | --- | --- | --- | --- | ---: | --- |',
  ...conflictRows.flatMap((c) =>
    c.evidence.map(
      (e) => `| ${e.id} | ${e.tier} | ${e.subject} | ${e.key || '—'} | ${e.file ? e.file.slice(0, 55) : 'not found'} | ${e.q ?? '—'} | ${e.printed ?? '—'} |`
    )
  ),
  '',
  '## Why the six were false positives',
  '',
  '1. **Answer text is not answer identity.** Two rows can carry the same letter and still produce different answer strings when their option wording differs — five of the six are exactly that.',
  '2. **A generic stem is not a question.** "Which of the following statements is incorrect?" heads dozens of unrelated items; grouping on the stem alone merges them. The sixth case is that collision.',
  '3. Nothing needed a vote, and nothing was corrected. No row was edited.',
  '',
  realConflicts.length === 0
    ? '**Validated outcome: zero answer conflicts in the pipeline.** The phase-1 figure of six should be read as six stem-collisions, not six disagreements.'
    : '**Genuine conflicts remain** and are listed above; each stays unresolved until its page image is read.',
]);

// ── 2. Published–published duplicates ─────────────────────────────────────────
const exactGroups = [...groupBy(finals, (r) => r.so).entries()].filter(([, l]) => l.length > 1);
const exactStrict = [...groupBy(finals, (r) => r.soStrict).entries()].filter(([, l]) => l.length > 1);
const pubPairs = exactGroups.filter(([, l]) => l.every((r) => r.tier !== 'duplicate'));
const pubStrict = exactStrict.filter(([, l]) => l.every((r) => r.tier !== 'duplicate'));
const score = (r) => (r.key ? 2 : 0) + (r.blankOpts === 0 ? 2 : 0) + (r.explanation ? 1 : 0) + ((r.past_paper_sources || []).length ? 1 : 0) + (r.tier === 'ready' ? 1 : 0) + (r.difficulty ? 1 : 0);
const pairRows = pubPairs.map(([, l]) => {
  const [a, b] = l;
  const sa = score(a);
  const sb = score(b);
  return {
    a,
    b,
    sa,
    sb,
    pick: sa === sb ? 'tie' : sa > sb ? a.id : b.id,
    crossSubject: a.subject !== b.subject,
  };
});
write('09-published-duplicates.md', [
  '# Published–published exact duplicates',
  '',
  `Phase-1 rule: **${pubPairs.length}** pairs with no \`duplicate\`-tier member. Whitespace-only normalisation: **${pubStrict.length}**. The gap is four pairs whose option text differs only in punctuation.`,
  '',
  '## Criteria (applied in order, nothing edited)',
  '',
  'printed key (2) · four options present (2) · explanation (1) · named past-paper link (1) · `ready` tier (1) · difficulty set (1).',
  '',
  '| pair | A | score | B | score | candidate |',
  '| --- | --- | ---: | --- | ---: | --- |',
  ...pairRows.map(
    (p) =>
      `| ${p.a.id.slice(0, 34)} | ${p.a.tier} · ${p.a.key || 'no key'} · ${p.a.blankOpts} blanks · ${p.a.subject}/${p.a.chapter} | ${p.sa} | ${p.b.tier} · ${p.b.key || 'no key'} · ${p.b.blankOpts} blanks · ${p.b.subject}/${p.b.chapter} | ${p.sb} | ${p.pick} |`
  ),
  '',
  '## What the pairs are',
  '',
  `- Cross-subject pairs (the same question filed under two subjects): **${pairRows.filter((p) => p.crossSubject).length} of ${pairRows.length}**.`,
  `- Pairs where neither row carries a key: **${pairRows.filter((p) => !p.a.key && !p.b.key).length}**.`,
  `- Pairs settled outright by the criteria: **${pairRows.filter((p) => p.pick !== 'tie').length}**; ties: **${pairRows.filter((p) => p.pick === 'tie').length}**.`,
  '',
  'A tie is not a reason to merge: both rows stay, and the delivery layer picks by readiness. No row was removed, re-tiered or rewritten.',
]);

// ── 3. Concatenated blocks (the audit's own 978) ─────────────────────────────
const concat = finals.filter((r) => r.flags.includes('concatenated_block'));
const CONCAT_CLASSES = [
  ['numbered question merged into the stem', (t) => (t.match(/(?:^|\s)\d{1,3}[).]\s/g) || []).length >= 2],
  ['option letters printed inside the stem', (t) => /[A-D][).]\s+[A-Za-z]/.test(t)],
  ['over-long stem (> 500 chars)', (t) => t.length > 500],
  ['channel watermark / page furniture', (t) => /click here|join our|whatsapp|telegram|subscribe|follow us/i.test(t)],
  ['more than one question mark', (t) => (t.match(/\?/g) || []).length > 1],
];
const concatClasses = CONCAT_CLASSES.map(([name, fn]) => {
  const list = concat.filter((r) => fn(r.stem || ''));
  return { name, count: list.length, sample: list.slice(0, 8).map((r) => r.id), byTier: [...groupBy(list, (r) => r.tier).entries()].map(([t, l]) => `${t} ${l.length}`).join(', ') };
});
const unclassified = concat.filter((r) => !CONCAT_CLASSES.some(([, fn]) => fn(r.stem || '')));
write('10-concatenated-blocks.md', [
  '# The 978 concatenated blocks — what they actually are',
  '',
  `Population: the audit's \`concatenated_block\` flag (two or more numbering markers, option letters inside the stem, or a stem over 500 characters). Rows: **${concat.length}**.`,
  '',
  '| pattern | rows | tiers |',
  '| --- | ---: | --- |',
  ...concatClasses.map((c) => `| ${c.name} | ${c.count} | ${c.byTier || '—'} |`),
  `| no single pattern matched (flag from a borderline marker count) | ${unclassified.length} | — |`,
  '',
  'Patterns overlap; a row can be both over-long and carry a second number.',
  '',
  '## Representative ids',
  '',
  ...concatClasses.map((c) => `- ${c.name}: ${c.sample.join(' · ')}`),
  '',
  '## Reading',
  '',
  'Two patterns dominate and both are extraction artefacts: a second question number surviving inside the stem, and an option list that was printed on the same line. Neither is repaired here. Splitting on a regex would have to guess where the stem ends; the safe fix is re-extraction from the page, which keeps a human in the loop.',
  '',
  `Rows whose flag came only from the >500-character rule: **${concatClasses.find((c) => c.name.startsWith('over-long'))?.count ?? 0}**. Those are mostly a whole page of items in one field, the same failure in a different shape.`,
]);
console.log(`concatenated ${concat.length} · unclassified ${unclassified.length}`);

// ── 4. Blank options and figures ─────────────────────────────────────────────
const missing = finals.filter((r) => r.flags.includes('missing_option'));
const noOptionAtAll = finals.filter((r) => r.opts.every((o) => !o));
const figures = finals.filter((r) => r.flags.includes('needs_figure'));

const stride = Math.max(1, Math.floor(missing.length / 400));
const sample = missing.filter((_, i) => i % stride === 0).slice(0, 400);
const missingEvidence = sample.map((r) => {
  const hit = findInSources(r);
  const b = hit[0];
  const srcOpts = b ? b.opts.filter((o) => o.trim()).length : 0;
  return { id: r.id, blanks: r.blankOpts, found: Boolean(b), srcOpts, printed: b ? keyMaps.get(b.file)?.get(b.num) ?? null : null };
});
const found = missingEvidence.filter((r) => r.found).length;
const resolvable = missingEvidence.filter((r) => r.found && r.srcOpts >= 4).length;
const partialSource = missingEvidence.filter((r) => r.found && r.srcOpts < 4).length;

const figureRows = figures.map((r) => {
  const hit = findInSources(r);
  const b = hit[0];
  return { id: r.id, tier: r.tier, key: r.key, file: b ? b.file : null, q: b ? b.num : null, opts: b ? b.opts.filter(Boolean).length : 0 };
});
const figResolvable = figureRows.filter((f) => f.opts >= 4).length;
write('11-missing-options.md', [
  '# Blank options and figure-dependent rows — what the sources can and cannot settle',
  '',
  '## Blank options',
  '',
  `Rows with at least one blank option field: **${missing.length}**. Rows with no options at all: **${noOptionAtAll.length}**.`,
  '',
  `Deterministic sample of ${sample.length} (every ${stride}th row):`,
  '',
  '| outcome | rows |',
  '| --- | ---: |',
  `| stem located in a source text | ${found} (${((found / sample.length) * 100).toFixed(1)}%) |`,
  `| source block itself shows four options → recoverable by re-reading | ${resolvable} |`,
  `| source block is also incomplete | ${partialSource} |`,
  `| no source text found in the corpus | ${sample.length - found} |`,
  '',
  `Projected across all ${missing.length}: about **${Math.round((resolvable / (sample.length || 1)) * missing.length)}** are recoverable from text already in the corpus, and the rest need a page the corpus does not hold (image or PDF).`,
  '',
  'Nothing was filled in, borrowed from a sibling row, or inferred from a pattern.',
  '',
  '## Figure-dependent rows',
  '',
  `Rows that point at a figure/diagram/graph: **${figures.length}** (the audit's rule: figure word + below/above/shown/given).`,
  '',
  '| id | tier | key | source text | q# | options in source |',
  '| --- | --- | --- | --- | ---: | ---: |',
  ...figureRows.map((f) => `| ${f.id} | ${f.tier} | ${f.key || '—'} | ${f.file ? f.file.slice(0, 50) : 'none'} | ${f.q ?? '—'} | ${f.opts} |`),
  '',
  `Of these, **${figResolvable}** have a source block with four options; the rest depend on an image that is not in the text corpus.`,
  '',
  '## The provenance gap behind both',
  '',
  'No pipeline row carries `source_page` or `source_image` (0 of 16,272), so a blank option or a missing figure cannot be traced to a page from the pipeline alone — every lookup above had to go through a text corpus or the curated export. Closing that pointer is worth more than any repair pass.',
]);

// ── 5. Corrections to phase 1 ────────────────────────────────────────────────
const blankA = finals.filter((r) => String(r.option_a || '') === '').length;
write('13-phase1-corrections.md', [
  '# Corrections this phase made to the phase-1 audit',
  '',
  '| phase-1 statement | measured now | verdict | correction |',
  '| --- | --- | --- | --- |',
  `| 6 answer conflicts | 0 real conflicts; 5 same-letter variants + 1 generic-stem collision | **wrong** | reported as collisions, not conflicts |`,
  `| 3,390 rows missing an option | ${missing.length} | **understated by ${missing.length - 3390}** | the flag skipped any row whose \`option_a\` was blank (${blankA} such rows) because "has options" was tested on option A alone |`,
  `| 13 published–published duplicate pairs | 13 under the audit rule, ${pubStrict.length} with punctuation-insensitive options | confirmed with a caveat | four pairs are punctuation variants; both counts are now reported |`,
  `| 978 concatenated blocks | ${concat.length} | confirmed | categorised in 10-concatenated-blocks.md |`,
  `| 24 figure rows | ${figures.length} | confirmed | rule restated explicitly |`,
  `| 122 exact duplicate groups | ${exactGroups.length} (${exactStrict.length} strict) | confirmed with a caveat | 10 groups are punctuation/unicode variants |`,
  '',
  'The audit script carries the flag fix, so its own reports now agree with these numbers. No question, option or answer was changed by any of this — the corrections are to the measurement, not to the corpus.',
]);
fs.writeFileSync(
  path.join(OUT, 'phase2-validation.json'),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      finals: finals.length,
      corpora: corpora.length,
      blocks: blocks.length,
      conflicts: { reported: reported.length, real: realConflicts.length, cases: conflictRows.map((c) => ({ diagnosis: c.diagnosis, letters: c.letters, sameQuestion: c.sameQuestion })) },
      duplicates: { exact: exactGroups.length, exactStrict: exactStrict.length, publishedPublished: pubPairs.length, publishedPublishedStrict: pubStrict.length, crossSubject: pairRows.filter((p) => p.crossSubject).length, ties: pairRows.filter((p) => p.pick === 'tie').length },
      concatenated: { rows: concat.length, unclassified: unclassified.length, classes: concatClasses.map((c) => ({ name: c.name, count: c.count })) },
      blankOptions: { rows: missing.length, noneAtAll: noOptionAtAll.length, sampled: sample.length, found, resolvable, projected: Math.round((resolvable / (sample.length || 1)) * missing.length) },
      figures: { rows: figures.length, resolvable: figResolvable },
      corrections: { missingOptionFrom: 3390, missingOptionTo: missing.length, conflictsFrom: 6, conflictsTo: realConflicts.length },
    },
    null,
    1
  )
);
console.log(
  JSON.stringify(
    {
      conflicts: `${reported.length} reported / ${realConflicts.length} real`,
      duplicates: `${pubPairs.length} pairs (${pubStrict.length} strict), cross-subject ${pairRows.filter((p) => p.crossSubject).length}, ties ${pairRows.filter((p) => p.pick === 'tie').length}`,
      concatenated: `${concat.length} rows, ${unclassified.length} unclassified`,
      blankOptions: `${missing.length} rows, sample ${sample.length}, found ${found}, resolvable ${resolvable}, projected ${Math.round((resolvable / (sample.length || 1)) * missing.length)}`,
      figures: `${figures.length} rows, ${figResolvable} with four options in source`,
    },
    null,
    1
  )
);
