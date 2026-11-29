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
- **0 answer conflicts** survive validation (a first pass reported 6; every one was a stem
  collision, see the validation section below).
- **3,788** pipeline rows have at least one blank option, **2,416** repeat an option, **978** hold a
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

## Validation pass (same day)

Every headline above was re-tested against the source texts, and four things changed:

| Tested | Result |
| --- | --- |
| 6 answer conflicts | **0 real** — 5 are the same letter with different option wording, 1 is two unrelated questions sharing a generic stem; each pair traces to one source question with one printed key |
| 13 published–published duplicate pairs | confirmed; 12 are ties on every delivery criterion, 1 is settled by key and readiness |
| 978 concatenated blocks | confirmed — 945 are an option list printed inside the stem; a re-extraction job, not a splitting job |
| 3,390 blank-option rows | **3,788** — the flag skipped 398 rows whose first option was the blank one |
| 24 figure rows | confirmed; **0** resolvable from the 268 stored page scans or any `source_image` — 12 are one page fetch away, 12 have no identified source paper |
| "47 canonical chapters" | **not a syllabus** — a repository string count (52 raw labels minus 5 set labels, incl. 2 case variants and 4 aliases). The 2025 PM&DC curriculum PDF is held in the corpus but has not been extracted; PMDC 2027 is unpublished |

Sampling 400 blank-option rows puts roughly **824** of the 3,788 within reach of text the corpus
already holds; the rest need a page image. No option, key or question was filled in, merged or
voted on at any point.

## Provenance dry run (prototype, same day)

Before adding pointers to the pipeline, the mapping was prototyped end to end without writing
anything into a bank. Every one of the 16,272 rows was offered a document + page from four sources,
strongest first: the curated export twin, the row's own past-paper link, a page-marked text
extraction, and finally the page-scan folders.

| Outcome | Rows | Share |
| --- | ---: | ---: |
| document + page assigned | 15,495 | 95.2% |
| …verified (the row's own options sit next to the matched stem) | 13,292 | 81.7% |
| …unverified (stem matched, options not confirmed) | 2,203 | 13.5% |
| …page scan actually on disk | 308 | 1.9% |
| document only, no page | 715 | 4.4% |
| nothing found | 62 | 0.4% |

Curation does most of the work: the curated export carries a page for all 8,971 of its rows, 8,956
pipeline ids match it one-for-one and all of those verify. Text search adds 7,252 more, of which
4,336 verify against the row's own options; the other 2,201 matched a stem but not its options and
are flagged, not counted as covered. Two independent pointers exist for 2,391 rows — a curated page
and a past-paper link — and where they name the same document they agree on the page in **1,068 of
1,068** cases, which is the strongest accuracy evidence in the run.

The remaining gap is honest: 252 distinct source documents, 62 rows with no traceable document, and
page scans for only five papers (BUMHS 2023, BUMHS 400, KMU 2024, UHS 2024 and the key crops), which
is why just 308 rows can carry an image path.

## Syllabus diff against the 2025 PM&DC curriculum

The curriculum PDF held in the corpus has now been read (text layer, 25 pages) and compared with the
47 repository labels — the first time the two have been set against each other.

| Subject | Syllabus units | Have a repository label | Missing from the banks |
| --- | ---: | ---: | ---: |
| Biology | 16 | 15 | 1 — Immunity |
| Chemistry | 20 | 14 | 6 — Gases, Solids, Reaction Kinetics, Transition Elements, Macromolecules, Industrial Chemistry |
| Physics | 16 | 10 | 6 — Vectors & Equilibrium, Electrostatics, Alternating Current, Electronics, Atomic Spectra, Nuclear Physics |
| English | 3 | 0 | 3 |
| Logical Reasoning | 6 | 0 | 6 |
| **Total** | **61** | **39 (64%)** | **22** |

Nine bank labels map to no syllabus unit: Acids/Bases and Salts, Dynamics, Ecology, Kinematics, Light
and Optics, Measurements, plus three that are really second names (Genetics, Oscillations and Waves,
Work And Energy). In other words the gap runs both ways — 22 syllabus units have no chapter, and
chapters exist for topics the 2025 curriculum does not list.

Two caveats are part of the result: one syllabus unit (Chemistry 4) has no name in the PDF text layer
and is listed from its learning outcomes, and four matches are readings rather than exact names. This
is the **2025** curriculum; PMDC 2027 is unpublished, so no claim here extends to it.

## Next actions

1. Give the pipeline per-row provenance — `source_page` / `source_image` — the one blocker behind
   blank options, figure rows, concatenated blocks and duplicate arbitration. No row carries it today.
2. Mark one canonical row per exact-duplicate cluster when the banks are next rebuilt; 12 published–
   published pairs are ties and need a delivery rule, not a content decision.
3. Re-read the 978 concatenated blocks from their pages; do not split them by guess.
4. Treat the 3,788 blank-option rows as unservable until the pages are re-read.
5. Keep the 7,782 unplaced rows unplaced until a human maps them, and describe them as matched to a
   repository label — never as syllabus-validated.
6. Fetch the PM&DC curriculum document before any copy claims syllabus alignment.

The reproducible audit script is `scripts/audit-corpus-reconciliation.mjs`; it writes its full
reports into a gitignored folder beside the corpus and is safe to re-run at any time.
