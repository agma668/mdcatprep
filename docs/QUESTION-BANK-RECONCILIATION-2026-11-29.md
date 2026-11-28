# Question-bank reconciliation — 29 November 2026

A read-only audit of the whole local question corpus, run against the five collections the project
actually holds. Nothing was rewritten, merged, deduplicated or re-ingested: every number below is a
measurement, and every label is a label on a copy in a private report. No question text, source file
name or third-party document is published here — the detailed reports live beside the corpus,
outside git.

## What was audited

| Collection | Role | Records |
| --- | --- | --- |
| Reconciliation pipeline (`MCQS_FINAL`, five readiness tiers) | what the site banks are built from | **16,272** |
| Curated library export (`ALL_QUESTIONS`) | the library's own importable set | **8,971** |
| Tracked source collection (`knowledge-base/questions`) | the public repo's tracked question file | **3,594** |
| Tracked index (`extracted_mcqs.json`) | stem + key index, no options | **855** |
| Public topical bank (`lib/topicals-bank.ts`) | what /topicals serves | **3,721** |
| Inbox text sources (120 files, re-parsed) | raw third-party text | **6,445** with four distinct options |
| Source manifest | source *documents*, not questions | **6,563** files |

## Headline reconciliation

- **24,556 distinct questions** (normalised stem + option set) exist across 39,858 records — so
  roughly three records in five repeat a question another collection already holds.
- The curated export and the pipeline agree on **8,725** questions; the pipeline adds the rest.
- **122 exact-duplicate pairs / 244 rows** inside the pipeline. 109 of them pair a `duplicate`-tier
  row with a published one; **13 pair two rows that are both in a published tier**, which is the one
  duplicate class the banks cannot see. **707 near-duplicate pairs** at Jaccard ≥ 0.80 (584
  clusters, 1,241 questions) form the larger, fuzzier layer.
- **6 answer conflicts**, all of them the *same* question filed under two subjects with different
  keys — a duplicate decision, not a disputed fact.
- **3,390** pipeline rows have at least one blank option, **2,216** repeat an option, **978** hold a
  concatenated block, **620** carry scan noise, **24** point at a figure the site cannot serve.
- **7,782** pipeline rows have no chapter at all and **7,970** sit in REVIEW; that is the same
  population the public pages already withhold.
- Provenance: **2,393** pipeline rows are linked to a named past paper, the remaining **13,879** are
  third-party extraction with no paper attribution.

## Discrepancies against the earlier reports, explained

| Earlier claim | That report said | This audit measured | Why the difference |
| --- | ---: | ---: | --- |
| Importable MCQs (status report, 20 Nov) | 8,871 | 8,971 | the library grew after that snapshot |
| Library build (23 Nov) | 8,973 | 8,971 | two rows are deliberately withheld from the export |
| Duplicate pairs (20 Nov) | 453 | 707 | larger corpus, plus a different bucket key |
| Site topical records | 3,722 | 3,721 | one of those fields is the type declaration, not a record |
| Pipeline rows | 16,272 | 16,272 | unchanged |

## Next actions

1. Resolve the 6 answer conflicts by reading the source page — never by voting.
2. Mark one canonical row per exact-duplicate cluster when the banks are next rebuilt.
3. Re-read the 978 concatenated blocks from their pages; do not split them by guess.
4. Treat the 3,390 blank-option rows as unservable until the pages are re-read.
5. Keep the 7,782 unplaced rows unplaced until a human maps them; the classifier already handles
   the ones its evidence supports.

The reproducible audit script is `scripts/audit-corpus-reconciliation.mjs`; it writes its full
reports into a gitignored folder beside the corpus and is safe to re-run at any time.
