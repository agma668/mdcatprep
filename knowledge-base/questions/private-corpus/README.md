# Private question corpus (not published)

This folder is the access-controlled holding place for the **original MDCAT question collection**
that the site's banks were built from. It is **deliberately not in git**: `agma668/mdcatprep` is a
public repository, and this material is third-party (MCQ Universe, outreach academy papers, past
papers) — publishing it would be a copyright problem and would defeat the de-branding the public
pages already do. Everything here is a byte-for-byte copy of originals that still live under `data/`
in this working tree; nothing was edited, renamed, merged or deduplicated.

## What is here

| Source (original location) | What it is | Files | Size |
| --- | --- | --- | --- |
| `data/MCQS/` | the MCQ Library: 28 chapter JSONs + generated DOCX, `_sources/` text, `_review/`, `ALL_QUESTIONS/` | 1,770 | 178 MB |
| `data/MCQS_FINAL/` | the reconciliation pipeline output: 16,272 rows across five status files, plus its reports | 14 | 15 MB |
| `data/MCQS_INBOX/` | the 120 inbox source texts plus the raw PDFs they were read from | 172 | 331 MB |
| `question-keys/` | keys transcribed for papers whose key was printed separately | 7 | 48 KB |

**Counts, measured (see `manifest.json`, generated with this copy):** 1,963 files · 524 MB ·
JSON 373 · TXT 1,446 · PDF 64 · MD 40 · DOCX 28 · CSV 5 · TSV 7.

**Question counts, read from the data, not typed in:**

- `data/MCQS_FINAL` — **16,272** rows: 3,398 `ready`, 12,372 `needs_key`, 312 `needs_option`,
  67 `figure`, 123 `duplicate`. This is the collection the site's topical pages and `_unfiled`
  buckets are reconciled against.
- `data/MCQS/ALL_QUESTIONS/ALL_SUBJECTS.json` — **8,971** curated, importable questions
  (Biology 4,179 · Chemistry 2,772 · Physics 1,537 · English 324 · Mathematics 112 · Reasoning 47).

The two numbers are different by design: the 8,971 set is the curated library export with a key
where the source printed one; the 16,272 is the wider extraction, most of which has no printed key
and is served practice-only.

## What is deliberately not copied

- `data/papers/` — the whole-paper PDFs feeding the past-paper sets (a separate corpus, and where
  the licence question is sharpest).
- Page images (994 PNG, ~456 MB) and the bundled pdf.js viewer in `_pipeline/pdfjs/` — tooling and
  scan pictures, not question text.
- Anything outside this repository. No personal documents, certificates, CVs or account material
  were copied in; a credential/ID pattern sweep over the copied files returned nothing.

## Access rule

Do not `git add` this folder, do not `git add -f` it, and do not paste its contents into an issue,
PR or commit message. If the corpus needs to be shared, it goes to a **private** repository (or
another access-controlled bucket) with Git LFS for the files above ~50 MB — the largest single file
here is a 96 MB PDF, over GitHub's 100 MB hard limit for a normal push.

`manifest.json` (path, byte size and SHA-256 for every copied file) lives beside this README and is
the record that the copy is intact. It is also gitignored: it lists third-party file names.
