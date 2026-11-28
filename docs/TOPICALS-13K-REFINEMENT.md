# 13K+ MDCAT Topicals Refinement — Execution Specification

**Status:** BLOCKED on source-corpus availability; preservation-first implementation required  
**Date:** 2026-11-28  
**Scope:** The full question corpus referred to by the founder (approximately 13,000+ records), including existing topical, chapter-wise, paper/OCR, extracted and private/local sources.

## Non-negotiable rules
- Preserve every original source file unchanged and create stable source IDs for every occurrence.
- Do not generate replacement questions, paraphrase stems, rewrite options, infer answers, or silently repair formatting.
- Assign each record to subject → canonical PM&DC chapter → topic only when evidence supports the mapping. Otherwise use HOLD_FOR_CLASSIFICATION.
- Exact duplicate means normalized stem + complete option set (order-insensitive) + correct-answer option text/key agreement. Preserve all source occurrences and provenance; propose one canonical delivery record only after review.
- Near-duplicates, same-stem/different-options, answer conflicts, diagram-dependent questions and ambiguous OCR remain separate and are flagged for human review.
- Preserve paper occurrences and official-paper metadata separately from topical practice classification.
- Every record receives a rights/visibility disposition before delivery: APPROVED_PUBLIC, PRIVATE_OWNER_ONLY, HOLD_FOR_RIGHTS, HOLD_FOR_QUALITY, or REJECTED_DUPLICATE (original retained).
- Commercial academy/textbook compilations must not be republished without documented permission. Official-paper origin does not itself establish republication rights.
- No bulk ingestion, public count claims, Supabase seeding, or production-bank edits until the manifest is reviewed and approved.

## Required pipeline
1. Freeze exact corpus snapshot; record source path, byte size, SHA-256, origin/provider, and retrieval date.
2. Parse all supported formats read-only (JSON/CSV/Markdown/TXT/PDF/OCR as available); retain raw text and original question boundaries.
3. Create one occurrence record per source question, with immutable source_id, source path, page/file question number, source chapter, raw stem/options/key/explanation/figure references.
4. Run structural checks: missing/extra options, malformed labels, missing stem, answer not matching options, missing explanation, broken figure reference, encoding/formatting anomalies.
5. Map subject/chapter/topic against the approved PM&DC syllabus taxonomy; retain original chapter label and mapping confidence/evidence.
6. Run conservative exact-duplicate clustering across the entire corpus; keep near-duplicate and conflicting-key clusters for manual review.
7. Run source-rights and public/private classification independently of academic classification.
8. Produce a reviewed topical release manifest; only APPROVED_PUBLIC rows enter public topical pages. Private owner-only records stay server-side and out of public bundles.
9. Generate counts from the final manifest and reconcile source occurrences → classified → exact duplicate groups → held/review → public/private release totals.
10. Add regression tests proving no source occurrence is lost and no private/held item reaches public routes or static bundles.

## Required deliverables
- source-inventory.csv: one row per source file with size, hash, record count and provenance.
- question-occurrences.jsonl: lossless parsed occurrences with stable source IDs and original fields.
- classification-review.csv: subject/chapter/topic, confidence, mapping evidence and review status.
- exact-duplicate-clusters.csv: full signatures, all source IDs and proposed canonical record; no automatic source deletion.
- near-duplicate-review.csv: candidate clusters retained separately.
- quality-flags.csv: malformed options, answer conflicts, missing explanations/figures and OCR uncertainty.
- rights-visibility-manifest.csv: source/item rights evidence and disposition.
- topicals-release-manifest.json: only reviewed, rights-cleared public rows and their source provenance.
- Before/after reconciliation report and tests.

## Verified repository evidence (2026-11-28)
- knowledge-base/questions/MDCAT_Practice_Questions.md declares 3,594 records (Biology 1,439; Chemistry 939; Physics 1,216); an earlier read-only parse found 2,021 entries without four labelled options. These are flags, not deletions.
- knowledge-base/questions/Biology/biology_mcquniverse.md (1,383) plus biology_mcquniverse_acellular_life_58.md (58) contain 1,441 structurally complete Biology records in the previous pilot; cross-source reconciliation and rights review remain outstanding.
- Existing scripts/ingest-topicals.mjs and scripts/ingest-topicals-v2.mjs are unsafe for this task: they deduplicate by normalized stem and skip incomplete/keyless records; v2 writes directly to lib/topicals-bank.ts. Do not run them as the refinement pipeline.
- The tracked TODO.md records conflicting 2026-11-23 corpus snapshots: 16,272 total (2,393 candidate public; 13,879 private; 3,398 import-ready; 1,981 official-paper answers; 12,417 unresolved) versus other historical snapshots. These numbers are unverified until reconciled against the actual corpus and manifest.
- The private/local data/MCQS_FINAL/ corpus and its README/manifest were not present on tracked main when checked. The connected GitHub fetch cannot inspect that corpus yet. The exact 13K+ source set must be made available before its records can be classified and placed.

## Stop conditions
If the exact source corpus, source provenance, or rights basis is unavailable, do not invent classifications, claim completion, or publish those records. Continue only with accessible, rights-cleared repository sources and report their scope separately.


## Additional progress — source chapter crosswalk pilot (2026-11-28)

Created [MDCAT-CHAPTER-CROSSWALK-PILOT.md](MDCAT-CHAPTER-CROSSWALK-PILOT.md), covering all 50 source chapter headings (17 Biology, 20 Chemistry, 13 Physics). It distinguishes safe deterministic aliases from question-level REVIEW and HOLD buckets. Clear examples include Cell Structure and Function → Cell Biology, Inheritance → Genetics, Gases/Liquids/Solids → Basic Concepts → States of Matter, and Waves → Oscillations and Waves. Broad buckets such as Plants, Force and Motion, and Rotational and Circular Motion are not force-mapped wholesale.

This is a taxonomy crosswalk only; it does not yet assign every source question to a topic, validate answer correctness, or grant republication rights. The current product taxonomy is explicitly approximate, so MAP entries still require syllabus validation before runtime import. The 13K+ private/local corpus remains unavailable on tracked main.


## Additional progress — PM&DC taxonomy gap closure (2026-11-28)

Inspected the existing repository syllabus reference `knowledge-base/notes/PMDC_2025_Syllabus_Map.md` and found the runtime taxonomy omitted several official syllabus chapters or grouped them too broadly. Extended `lib/mdcat-topics.ts` additively with the missing Biology, Chemistry and Physics destinations, preserving all existing chapter/topic strings for compatibility. Updated `data/question-bank/mdcat-chapter-crosswalk.json` for all 50 source chapter headings. A machine check confirms every non-empty crosswalk destination exists in the runtime taxonomy (zero missing destinations).

This is taxonomy infrastructure, not proof that individual questions have been classified. Source headings that mix concepts, and PMDC units grouped together in the current runtime taxonomy, remain REVIEW/HOLD. No question content was edited or imported.


## Tracked source inventory — 2026-11-28

A read-only parser and metadata-only occurrence inventory were added for `knowledge-base/questions/MDCAT_Practice_Questions.md`.

- 3,594 question occurrences found: Biology 1,439; Chemistry 939; Physics 1,216.
- All 50 source chapter declarations reconcile exactly with the parsed occurrence counts.
- Structural status: 1,566 four-option records with exactly one marked option; 7 four-option records without a marked option; 1,980 answer-only records; 41 records with only 1–3 options.
- Every record has an Answer line, but an answer line is not proof of a correct or even directly matchable key. No academic answer verification has been performed.
- Stable source occurrence references use the original source path and line number. The inventory stores metadata only; original stems, options, answers and explanations remain untouched in the source file.

Run `node scripts/audit-mdcat-practice-bank.mjs` to regenerate `data/question-bank/audits/mdcat-practice-bank-inventory.json`.

## MDCAT 2027 syllabus versioning rule

PMDC 2025 remains a provisional working reference only. The repository now records PMDC 2027 as `awaiting_official_publication` in `data/question-bank/syllabus-versions.json`. Do not claim the 2025 syllabus is final for the 2027 exam. When the official 2027 syllabus is published, create a separately versioned crosswalk, compare additions/removals/renames, and re-evaluate question-level classifications without overwriting the 2025 mapping or original source labels.

This audit is a structural inventory, not topic classification, answer verification, rights clearance, or import approval. The wider 13K+ local/private corpus remains unavailable through tracked main and must be audited separately when supplied.


## Chapter-level occurrence mapping — 2026-11-28

Applied the machine-readable crosswalk to each of the 3,594 source occurrences using subject + normalized source chapter. The resulting inventory records:

- **2,564 MAP** occurrences with a deterministic destination chapter.
- **949 REVIEW** occurrences with candidate destinations and rationale retained, but no final mapped chapter assigned.
- **81 HOLD** occurrences with no forced destination.
- **0 topic-level classifications**; this is a chapter-level pass only.

The inventory remains metadata-only and retains source line IDs, source chapter labels, structural flags and syllabus version. Regenerate it with `node scripts/audit-mdcat-practice-bank.mjs`. The 2025 mapping remains provisional pending the official PMDC 2027 syllabus; do not treat these chapter destinations as final for 2027.


## Topic assignment and runtime-bank reconciliation — 2026-11-28

The 50-row chapter crosswalk was applied to the tracked 3,594 source occurrences. **2,564** deterministic chapter mappings each resolve to a chapter with exactly one canonical leaf topic in `lib/mdcat-topics.ts`; these records now carry that topic label in the audit inventory. **949** remain REVIEW and **81** HOLD. This is a conservative chapter-derived assignment; it does not claim semantic subtopic classification from question wording.

The source was compared with **3,721** existing `lib/topicals-bank.ts` rows:

- **1,549** normalized question-stem overlaps.
- **1,485** exact full-record matches using normalized stem + ordered A–D option text + marked correct-option letter.
- **58** same-stem/different-record candidates that need human comparison; do not auto-merge or overwrite.
- **19** structurally complete four-option/one-mark candidates without an exact stem match in the existing runtime bank.
- **17** promotional/navigation strings were detected where question stems should be.
- **9** duplicate-stem groups (18 occurrences) remain after excluding those promotional strings.

Occurrence IDs and comparison methodology are in `data/question-bank/audits/mdcat-existing-bank-reconciliation.json`. Exact record matches are duplicate candidates only; they are not deletion instructions. The 19 unique candidates still require rights clearance and content QA before any public import.

**Runtime integration constraint:** `TopicalsQuestion` in `lib/topicals-bank.ts` stores `chapter` but no `topic` property; `lib/topicals.ts` groups and serves public pages by chapter. Therefore this audit's topic labels are metadata only and do not yet create topic-level website pages. Do not modify the live bank or public navigation until the data-quality and rights gates are satisfied.

The inventory script now emits both the metadata inventory and the separate existing-bank reconciliation report. Run `node scripts/audit-mdcat-practice-bank.mjs` to regenerate both outputs from current source, crosswalk, taxonomy and runtime-bank files.
