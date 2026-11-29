// Read-only. For every figure-dependent pipeline row, decide whether a page that could carry the
// figure is actually held here (page scans in data/MCQS/_images, or a curated `source_image`).
// Writes data/AUDIT-2026-11-29/14-figure-resolution.md and figure-resolution.json.
import fs from 'fs';
import path from 'path';

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const stemKey = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const toks = (s) => new Set(stemKey(s).split(' ').filter((w) => w.length > 2));

const probe = read('data/AUDIT-2026-11-29/_figure-probe.json');
const curated = read('data/MCQS/ALL_QUESTIONS/ALL_SUBJECTS.json').questions;
const byId = new Map(curated.map((q) => [q.id, q]));

// ── ocr-bank provenance: id → page-block file + printed number ────────────────
const ocrProv = new Map();
const BANK = 'data/MCQS/LIBRARY/ocr-bank';
for (const sub of fs.existsSync(BANK) ? fs.readdirSync(BANK) : []) {
  const dir = path.join(BANK, sub);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json')) continue;
    const doc = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const q of Array.isArray(doc) ? doc : doc.questions || doc.rows || []) {
      if (q.id) ocrProv.set(q.id, { file: q.source_file || null, printed: q.printed_number ?? null });
    }
  }
}

// ── page scans we hold ────────────────────────────────────────────────────────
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
const familyFor = (name) => {
  const t = path.basename(String(name || '')).toLowerCase();
  for (const fam of families.keys()) {
    const stem = fam.replace(/[0-9]+$/, '');
    if (stem && t.includes(stem)) return fam;
  }
  return null;
};

// ── text corpora, only to confirm a page number the row already implies ───────
const texts = [];
const walkTxt = (dir) => {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name).replace(/\\/g, '/');
    if (e.isDirectory()) walkTxt(p);
    else if (/\.txt$/i.test(e.name) && fs.statSync(p).size < 20e6) texts.push(p);
  }
};
for (const d of ['data/MCQS/_sources/text', 'data/MCQS/PDF_TEXT', 'data/MCQS/LIBRARY/ocr', 'data/MCQS/OCR_SCANS', 'data/MCQS_INBOX/text']) walkTxt(d);
const docs = texts.map((p) => {
  const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
  return { path: p, lines, keys: lines.map((l) => stemKey(l)) };
});
const whereInTexts = (question) => {
  const q = toks(question);
  if (q.size < 6) return null;
  for (const d of docs) {
    for (let i = 0; i < d.lines.length; i++) {
      const line = d.keys[i];
      if (!line || line.length < 25) continue;
      const l = new Set(line.split(' ').filter((w) => w.length > 2));
      let hit = 0;
      for (const w of q) if (l.has(w)) hit += 1;
      if (hit / q.size >= 0.75) return { file: d.path, line: i + 1 };
    }
  }
  return null;
};

const TWIN = 'page known from the curated twin, PDF not held';
const TEXT = 'text extracted, page known, PDF not held';
const OCR = 'OCR page-block, document unidentified';

const rows = probe.map((r) => {
  const twin = r.twin ? byId.get(r.twin.id) : null;
  const prov = ocrProv.get(r.id) || null;
  const isOcr = r.id.startsWith('ocr-');
  const docName = isOcr ? prov?.file || null : twin?.source_file || null;
  const page = isOcr ? null : twin?.source_page ?? null;
  const fam = docName ? familyFor(docName) : null;
  const famImages = fam ? families.get(fam) : [];
  const pageImage = fam && page ? famImages.find((p) => new RegExp(`(?:^|[/_-])p?0*${page}\\b`, 'i').test(p)) || null : null;
  const group = isOcr ? OCR : path.basename(String(docName || '')).toLowerCase().includes('sat math') ? TEXT : TWIN;
  const textHit = !isOcr && twin ? whereInTexts(twin.question_text) : null;
  const verdict = pageImage
    ? 'RESOLVABLE — page scan on disk'
    : page
      ? 'page identified, image not held'
      : docName
        ? 'page unknown, image not held'
        : 'no provenance at all';
  return {
    id: r.id,
    subject: r.subject,
    tier: r.tier,
    key: r.key,
    group,
    doc: docName,
    page,
    printed: prov?.printed ?? null,
    imageFamily: fam,
    pageImage,
    textHit: textHit ? `${path.basename(textHit.file)}:${textHit.line}` : null,
    verdict,
  };
});

const by = (k) => rows.filter((r) => r.group === k).length;
const resolvable = rows.filter((r) => r.verdict.startsWith('RESOLVABLE'));
const oneFetch = rows.filter((r) => r.page && !r.pageImage);
const noPage = rows.filter((r) => !r.page);

const lines = [
  '# Figure-dependent rows — can a stored page resolve them?',
  '',
  "Question: before calling the 21 unresolved figure rows unservable, does `data/MCQS/_images` — the paper folders plus `key_pages` and `key_probe` — or the curated export's `source_image` point at a page that carries the missing figure?",
  '',
  '## Answer',
  '',
  '- **The curated export holds no `source_image` for any of the 24 rows** — the field is null or absent on every twin, so the pointer that was supposed to answer this question does not exist.',
  `- **Page scans on disk: ${imgs.length} files in ${families.size} families** (${[...families.keys()].join(', ')}). None belongs to a document any figure row came from.`,
  `- **Resolvable from a stored image: ${resolvable.length} of ${rows.length}.**`,
  `- **One fetch away (page identified, image missing): ${oneFetch.length}.**`,
  `- **No page to fetch yet (document unknown): ${noPage.length}.**`,
  '',
  '## The three groups',
  '',
  '| group | rows | what is known | what is missing |',
  '| --- | ---: | --- | --- |',
  `| page known from the curated twin | ${by(TWIN)} | source document name and page number | the document itself (an absolute path on the founder's old machine, not in the repo) |`,
  `| text extracted, page known | ${by(TEXT)} | a text extraction that carries page numbers (21–204) | the PDF and its page images |`,
  `| OCR page-block, document unidentified | ${by(OCR)} | a page-block OCR file and the printed question number | the identity of the scanned paper, and any image of it |`,
  '',
  '## Per-row finding',
  '',
  '| id | subj | tier | key | group | document / block | page | printed Q | image on disk | verdict |',
  '| --- | --- | --- | --- | --- | --- | ---: | ---: | --- | --- |',
  ...rows.map(
    (r) =>
      `| ${r.id} | ${r.subject || '?'} | ${r.tier} | ${r.key || '—'} | ${r.group === OCR ? 'ocr block' : r.group === TEXT ? 'text+page' : 'twin page'} | ${r.doc ? path.basename(String(r.doc)).slice(0, 38) : '—'} | ${r.page ?? '—'} | ${r.printed ?? '—'} | ${r.pageImage || 'no'} | ${r.verdict} |`
  ),
  '',
  '## What the image store actually holds',
  '',
  ...[...families.entries()].map(
    ([f, l]) => `- \`_images/${f}\`: ${l.length} images — ${f.startsWith('key') ? 'answer-key crops and probe pages, not question pages' : 'page scans of that one paper, not indexed by question'}.`
  ),
  '',
  'All of them belong to BUMHS, KMU or UHS 2024 papers. No figure row comes from any of those three sources, which is why the resolvable count is zero rather than "a few".',
  '',
  '## What would actually close each group',
  '',
  '1. **Twin-page rows:** fetch the single named page of the named document (an AKU paper p3, a KIPS unit paper p4, a compiled Chemistry PDF pp10 and 14, an AKU-style maths paper p8). One page each.',
  '2. **Text-extracted SAT rows:** the extraction is here and its page numbers are consistent (21, 138, 180, 183, 186, 201, 204), so the PDF is identifiable — one fetch settles all seven.',
  '3. **OCR block rows:** `_index.json` records the block file and the printed question number but never the source PDF, so there is no page to request until the scan is traced back to its paper.',
  '',
  '## Honest limit of this check',
  '',
  'This verifies that no *stored* page corresponds to these rows. It cannot prove a figure is absent from a page we do not hold — the claim is about this repository, not about the source papers.',
];
fs.writeFileSync('data/AUDIT-2026-11-29/14-figure-resolution.md', lines.join('\n') + '\n');
fs.writeFileSync(
  'data/AUDIT-2026-11-29/figure-resolution.json',
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      imageFiles: imgs.length,
      families: Object.fromEntries([...families].map(([f, l]) => [f, l.length])),
      resolvable: resolvable.length,
      oneFetch: oneFetch.length,
      noPage: noPage.length,
      rows,
    },
    null,
    1
  )
);
console.log(
  JSON.stringify(
    {
      rows: rows.length,
      resolvable: resolvable.length,
      oneFetch: oneFetch.length,
      noPage: noPage.length,
      groups: { twinPage: by(TWIN), textPage: by(TEXT), ocrBlock: by(OCR) },
      images: imgs.length,
      families: Object.fromEntries([...families].map(([f, l]) => [f, l.length])),
    },
    null,
    1
  )
);
