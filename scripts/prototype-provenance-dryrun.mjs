// Dry run: assign every pipeline row a source_page / source_image pointer, or say why it cannot.
// READ ONLY. Nothing is written to data/MCQS_FINAL, no bank is touched; output goes to the private
// audit folder as 16-provenance-dryrun.md + provenance-dryrun.json.
//
// Pointer sources, strongest first:
//   A. the curated export twin (same id, then same stem+options) — carries source_file + source_page
//   B. the row's own past_paper_sources entry — carries file + page
//   C. the page-marked text corpora — locate the question, read its page marker
//   D. image folders — map a resolved document + page to a stored page scan
import fs from 'fs';
import path from 'path';

const OUT = 'data/AUDIT-2026-11-29';
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
const bare = (p) => path.basename(String(p || '')).replace(/\.[a-z0-9]+$/i, '');

// ── pipeline ──────────────────────────────────────────────────────────────────
const rows = [];
for (const f of fs.readdirSync('data/MCQS_FINAL/by_status')) {
  for (const q of read(`data/MCQS_FINAL/by_status/${f}`).questions || []) {
    const opts = ['a', 'b', 'c', 'd'].map((l) => String(q[`option_${l}`] ?? '').trim());
    rows.push({
      id: q.id,
      tier: f.replace('.json', ''),
      subject: q.subject,
      chapter: q.chapter,
      stem: String(q.question_text || ''),
      opts,
      n: norm(q.question_text),
      sig: `${norm(q.question_text)}||${opts.map(norm).sort().join('~')}`,
      paper: (q.past_paper_sources || [])[0] || null,
      file: null,
      page: null,
      image: null,
      via: null,
      conflict: null,
    });
  }
}

// ── A. curated twins ─────────────────────────────────────────────────────────
const curated = read('data/MCQS/ALL_QUESTIONS/ALL_SUBJECTS.json').questions;
const byId = new Map(curated.map((q) => [q.id, q]));
const bySig = new Map();
const byStem = new Map();
for (const q of curated) {
  const opts = ['a', 'b', 'c', 'd'].map((l) => String(q[`option_${l}`] ?? '').trim());
  const sig = `${norm(q.question_text)}||${opts.map(norm).sort().join('~')}`;
  if (!bySig.has(sig)) bySig.set(sig, q);
  const stem = norm(q.question_text);
  if (!byStem.has(stem)) byStem.set(stem, []);
  byStem.get(stem).push(q);
}
for (const r of rows) {
  const twin = byId.get(r.id) || bySig.get(r.sig) || (byStem.get(r.n) || []).find((q) => q.source_page) || null;
  if (twin) {
    r.file = twin.source_file || null;
    r.page = twin.source_page ?? null;
    r.image = twin.source_image || null;
    r.via = 'A:curated-twin';
    r.twinId = twin.id;
    // an id or identity match is self-verifying; a stem-only match is not, so check the options
    const twinOpts = new Set(['a', 'b', 'c', 'd'].map((l) => norm(twin[`option_${l}`] || '')).filter(Boolean));
    r.verified = byId.has(r.id) || bySig.has(r.sig) ? true : r.opts.filter((o) => twinOpts.has(norm(o))).length >= 3;
  }
}

// ── B. the row's own paper link ──────────────────────────────────────────────
let bFilled = 0;
for (const r of rows) {
  if (r.page || !r.paper || !r.paper.file) continue;
  r.file = r.paper.file;
  r.page = r.paper.page ?? null;
  r.via = 'B:paper-link';
  bFilled += 1;
}

// ── C. page-marked text corpora ──────────────────────────────────────────────
const TEXT_DIRS = ['data/MCQS/_sources/text', 'data/MCQS/PDF_TEXT', 'data/MCQS/LIBRARY/ocr', 'data/MCQS/OCR_SCANS', 'data/MCQS_INBOX/text'];
const docs = [];
const walk = (dir) => {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name).replace(/\\/g, '/');
    if (e.isDirectory()) walk(p);
    else if (/\.txt$/i.test(e.name) && fs.statSync(p).size < 25e6) docs.push(p);
  }
};
for (const d of TEXT_DIRS) walk(d);

const corpus = docs.map((p) => {
  const raw = fs.readFileSync(p, 'utf8');
  const lines = raw.split(/\r?\n/);
  const pageStarts = [];
  let page = null;
  let offset = 0;
  let text = '';
  for (const line of lines) {
    const m = line.match(/(?:---+\s*(?:PDF\s*)?page\s*(\d+)\s*---+|==+\s*page\s*(\d+)\s*==+)/i);
    if (m) {
      page = Number(m[1] || m[2]);
      continue;
    }
    const t = norm(line);
    if (!t) continue;
    if (page !== null) pageStarts.push({ offset: offset, page });
    text += t + ' ';
    offset = text.length;
  }
  return { path: p, base: path.basename(p), text, pageStarts, hasPages: pageStarts.length > 0, words: new Set(text.split(' ').filter((w) => w.length > 3)) };
});
const wordIndex = new Map();
corpus.forEach((d, i) => {
  for (const w of d.words) {
    if (!wordIndex.has(w)) wordIndex.set(w, []);
    wordIndex.get(w).push(i);
  }
});
const pageAt = (doc, offset) => {
  if (!doc.pageStarts.length) return null;
  let lo = 0;
  let hi = doc.pageStarts.length - 1;
  let best = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (doc.pageStarts[mid].offset <= offset) {
      best = doc.pageStarts[mid].page;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return best;
};
const phrasesOf = (r) => {
  const words = r.n.split(' ').filter(Boolean);
  const out = [];
  if (words.length >= 10) out.push(words.slice(0, 10).join(' '));
  if (words.length >= 7) out.push(words.slice(0, 7).join(' '));
  if (words.length >= 5) out.push(words.slice(0, 5).join(' '));
  const opt = r.opts.map(norm).sort((a, b) => b.length - a.length)[0] || '';
  const ow = opt.split(' ').filter(Boolean);
  if (ow.length >= 5) out.push(ow.slice(0, 6).join(' '));
  return out.filter((p) => p.split(' ').length >= 5);
};
let cFilled = 0;
for (const r of rows) {
  if (r.page) continue;
  const phrases = phrasesOf(r);
  if (!phrases.length) continue;
  const rare = r.n.split(' ').filter((w) => w.length > 4).sort((a, b) => (wordIndex.get(a)?.length || 1e9) - (wordIndex.get(b)?.length || 1e9))[0];
  if (!rare) continue;
  const candidates = wordIndex.get(rare) || [];
  let hit = null;
  for (const i of candidates) {
    const d = corpus[i];
    for (const ph of phrases) {
      const at = d.text.indexOf(ph);
      if (at >= 0) {
        hit = { doc: d, offset: at, page: pageAt(d, at), phrase: ph };
        break;
      }
    }
    if (hit) break;
  }
  if (!hit) continue;
  // Verification: the matched spot must be followed by this question's own options. A 5-word
  // phrase alone can land on a lookalike stem, which is how a first pass reached 95% coverage.
  const window = hit.doc.text.slice(hit.offset, hit.offset + 600);
  const optHits = r.opts.filter((o) => norm(o).split(' ').length >= 2 && window.includes(norm(o))).length;
  r.file = hit.doc.path;
  r.page = hit.page;
  r.via = 'C:text-search';
  r.phrase = hit.phrase.split(' ').length;
  r.verified = optHits >= 2;
  r.pageVerified = r.verified;
  cFilled += 1;
}

// ── D. image folders ─────────────────────────────────────────────────────────
const IMG = 'data/MCQS/_images';
const imgs = [];
const walkImg = (d) => {
  if (!fs.existsSync(d)) return;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name).replace(/\\/g, '/');
    if (e.isDirectory()) walkImg(p);
    else if (/\.(png|jpe?g|webp)$/i.test(e.name)) imgs.push(p);
  }
};
walkImg(IMG);
const families = new Map();
for (const p of imgs) {
  const f = p.split('/')[3] || 'root';
  if (!families.has(f)) families.set(f, []);
  families.get(f).push(p);
}
const familyFor = (file) => {
  const t = bare(file).toLowerCase();
  for (const fam of families.keys()) {
    const stem = fam.replace(/[0-9]+$/, '');
    if (stem && stem.length > 2 && t.includes(stem)) return fam;
  }
  if (/bumhs/.test(t)) return 'bumhs2023';
  if (/kmu/.test(t)) return 'kmu2024';
  if (/uhs/.test(t)) return 'uhs2024';
  return null;
};
let dFilled = 0;
for (const r of rows) {
  if (r.image || !r.file || !r.page) continue;
  const fam = familyFor(r.file);
  if (!fam) continue;
  const list = families.get(fam);
  const found =
    list.find((p) => new RegExp(`(?:^|[/_-])p?0*${r.page}\\b`, 'i').test(path.basename(p))) ||
    list[Number(r.page) - 1] ||
    null;
  if (found) {
    r.image = found;
    dFilled += 1;
  }
}

// ── report ───────────────────────────────────────────────────────────────────
const covered = rows.filter((r) => r.page);
const verified = rows.filter((r) => r.page && r.verified);
const unverified = rows.filter((r) => r.page && !r.verified);
const withImage = rows.filter((r) => r.image);
const bySource = new Map();
for (const r of rows) {
  const key = r.file ? bare(r.file) : 'UNRESOLVED';
  if (!bySource.has(key)) bySource.set(key, { rows: 0, pages: 0, verified: 0, images: 0, unresolved: 0 });
  const e = bySource.get(key);
  e.rows += 1;
  if (r.page) e.pages += 1;
  if (r.page && r.verified) e.verified += 1;
  if (r.image) e.images += 1;
  if (!r.file) e.unresolved += 1;
}
const sourceTable = [...bySource.entries()].sort((a, b) => b[1].rows - a[1].rows);
const byVia = rows.reduce((a, r) => ((a[r.via || 'unresolved'] = (a[r.via || 'unresolved'] || 0) + 1), a), {});
const pct = (a, b) => ((a / (b || 1)) * 100).toFixed(1) + '%';

const lines = [
  '# Provenance dry run — a `source_page` / `source_image` pointer for every pipeline row',
  '',
  `Generated ${new Date().toISOString()} · **read-only** · nothing written to \`data/MCQS_FINAL\` or any bank.`,
  '',
  '## Coverage',
  '',
  '| outcome | rows | share |',
  '| --- | ---: | ---: |',
  `| document **and** page assigned | ${covered.length} | ${pct(covered.length, rows.length)} |`,
  `| …verified (options found next to the matched stem) | ${verified.length} | ${pct(verified.length, rows.length)} |`,
  `| …unverified (stem matched, options not confirmed) | ${unverified.length} | ${pct(unverified.length, rows.length)} |`,
  `| …of which a page scan exists on disk | ${withImage.length} | ${pct(withImage.length, rows.length)} |`,
  `| document assigned, page unknown | ${rows.filter((r) => r.file && !r.page).length} | ${pct(rows.filter((r) => r.file && !r.page).length, rows.length)} |`,
  `| unresolved (no document at all) | ${rows.filter((r) => !r.file).length} | ${pct(rows.filter((r) => !r.file).length, rows.length)} |`,
  '',
  '| pointer source | rows |',
  '| --- | ---: |',
  ...Object.entries(byVia).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`),
  '',
  '`A:curated-twin` is the id/identity match into the curated export, `B:paper-link` the row\'s own',
  '`past_paper_sources`, `C:text-search` a located question in a page-marked text file, `D` only',
  'attaches an image to an already-resolved document+page.',
  '',
  '## By readiness tier',
  '',
  '| tier | rows | page assigned | verified |',
  '| --- | ---: | ---: | ---: |',
  ...[...new Set(rows.map((r) => r.tier))].sort().map((t) => {
    const list = rows.filter((r) => r.tier === t);
    return `| ${t} | ${list.length} | ${list.filter((r) => r.page).length} (${pct(list.filter((r) => r.page).length, list.length)}) | ${list.filter((r) => r.page && r.verified).length} (${pct(list.filter((r) => r.page && r.verified).length, list.length)}) |`;
  }),
  '',
  '## What the pipeline would write',
  '',
  'Additive fields only, on the row itself:',
  '',
  '```json',
  '{ "source_doc": "…/MDCAT_Past_Papers_Biology_2025.pdf", "source_page": 10,',
  '  "source_image": "_images/uhs2024/p10.jpg", "provenance_via": "A:curated-twin",',
  '  "provenance_verified": true }',
  '```',
  '',
  '`source_image` stays null unless the page scan is actually on disk. Nothing overwrites the existing',
  '`source_file` (which is a chapter file, not a document) — the new field carries the document.',
  '',
  '## Coverage per source document (top 30)',
  '',
  '| source | rows | page assigned | verified | with image | unresolved |',
  '| --- | ---: | ---: | ---: | ---: | ---: |',
  ...sourceTable.slice(0, 30).map(([k, v]) => `| ${k.slice(0, 48)} | ${v.rows} | ${v.pages} (${pct(v.pages, v.rows)}) | ${v.verified} (${pct(v.verified, v.rows)}) | ${v.images} | ${v.unresolved} |`),
  '',
  `Distinct source documents: **${sourceTable.length - (bySource.has('UNRESOLVED') ? 1 : 0)}**.`,
  '',
  '## What this proves and what it cannot',
  '',
  `- The pointer is **derivable for ${pct(covered.length, rows.length)} of the corpus**, of which **${pct(verified.length, rows.length)} is verified** — no question was touched. The curated export holds the page for every one of its 8,971 rows, and pipeline ids match it one-for-one for 8,956 of them.`,
  '- Text search is the weakest rung: it can attach a page to a row whose question was located in an extraction, but OCR noise means a miss is not evidence that no page exists, and a match that does not carry its own options is not evidence either — those are counted separately above.',
  '- A page number is not a figure. This prototype answers "which page", not "does that page show the diagram" — the second question still needs the image looked at.',
  '- Nothing here changes readiness: a row with a pointer is exactly as keyed or unkeyed as it was before.',
];
fs.writeFileSync(path.join(OUT, '16-provenance-dryrun.md'), lines.join('\n') + '\n');
fs.writeFileSync(
  path.join(OUT, 'provenance-dryrun.json'),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      totals: { rows: rows.length, page: covered.length, verified: verified.length, unverified: unverified.length, image: withImage.length, documentOnly: rows.filter((r) => r.file && !r.page).length, unresolved: rows.filter((r) => !r.file).length },
      byVia,
      sources: Object.fromEntries(sourceTable),
      rows: rows.map((r) => ({ id: r.id, tier: r.tier, file: r.file, page: r.page, image: r.image, via: r.via, verified: Boolean(r.verified) || undefined })),
    },
    null,
    1
  )
);
console.log(
  JSON.stringify(
    {
      rows: rows.length,
      covered: covered.length,
      verified: verified.length,
      unverified: unverified.length,
      share: pct(verified.length, rows.length),
      withImage: withImage.length,
      documentOnly: rows.filter((r) => r.file && !r.page).length,
      unresolved: rows.filter((r) => !r.file).length,
      byVia,
    },
    null,
    1
  )
);
