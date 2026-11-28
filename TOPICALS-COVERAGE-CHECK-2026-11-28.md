# Topicals Coverage Check — 2026-11-28

## Scope
Read-only inspection of the current `main` tree for `agma668/mdcatprep`. This is a repository-file audit, not a live Supabase row audit. No question records were edited, deleted, moved, or rewritten.

## Question records found in the three Topicals source banks
Counts are based on parsed TypeScript question-object `key` fields.

| Source | Records | Notes |
|---|---:|---|
| `lib/topicals-bank.ts` | 3,721 | 3,721 unique keys within this file |
| `lib/pipeline-bank.ts` | 10,985 | 10,985 unique keys within this file |
| `lib/founder-bank.ts` | 1,941 | 1,941 unique keys within this file |
| **Total source-bank rows** | **16,647** | Cross-bank duplicate-content audit not yet run |

## What Topicals currently exposes
`lib/topicals.ts` combines those three banks, then excludes unclassified buckets from the public pages.

Identified excluded rows:
- Pipeline bank `Mixed Bank`: 5,320
- Founder bank `Mixed Bank`: 823
- Topicals bank `Mixed Bank`: 426
- Founder bank `500 MOST POWERFUL MCQS…` filename bucket: 188
- Pipeline `FINAL JETS MDCAT MOCK`: 78

**Total excluded by the current unclassified-bucket rule: 6,835 rows.**
**Rows remaining in the Topicals public bank after that rule: 9,812.**

The remaining rows include paper sets as well as syllabus chapters; paper sets are not chapters.

## Source inventory also shows a large unfiled backlog
The source chapter JSONs under `content/mdcat/mcqs` contain these explicit unfiled buckets:
- Biology: 4,006
- Chemistry: 1,135
- Physics: 1,195
- **Total: 6,336 unfiled source rows**

These rows are deliberately excluded from public topical chapter pages today. They must be reconciled and mapped rather than guessed into chapters.

## Conclusion
**No: the full question collection is not currently all placed into public Topicals chapters.** The repository contains substantially more source material than the current public topical chapter bank, with 6,336 explicitly unfiled source rows and 6,835 rows excluded from the combined public Topicals bank under the current bucket rule.

The next phase should be a non-destructive source-to-topical reconciliation: preserve every source row and provenance, identify exact duplicates by full question/options/answer (not stem alone), flag near-duplicates, then approve chapter/topic assignments. Do not bulk-delete or silently publish private/rights-unclear records.

## Limitations
- These are committed-file counts, not live database counts.
- The 16,647 bank rows are summed across source files; cross-bank semantic/exact duplicate analysis has not been run.
- The 6,336 unfiled counts are explicit source JSON counts; they should be checked against bank keys during reconciliation to avoid double-counting overlapping exports.
