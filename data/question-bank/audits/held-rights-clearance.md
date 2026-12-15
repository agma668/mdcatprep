# Held-bank rights & quality clearance audit (read-only)

Reviewed: **2026-12-11** · held imported rows: **12,191** · near-duplicate threshold: **0.8**

> This audit changes **no** visibility, rights or Supabase state. It identifies which held rows could
> legitimately move through `public-topicals-manifest.json` once provenance is documented and keys/units
> are signed off — and which rows can never be cleared by editing values or wording.

## Rules
- Eligible candidates are NOT auto-published: each source label still needs a signed founder authorship attestation (correcting any wrong source tag) plus human key & exact-unit sign-off before adding approvedIds/approvedSourceLabels to the manifest.
- Rows matching third-party-tagged text (exact stem/option-set, number-neutral stem equality, or Jaccard >= 0.80) stay held; editing values, numbers or wording is derivative copying and never clears them.
- Third-party-tagged buckets require a documented publisher licence or evidence-backed correction of a mis-applied source label; unkeyed/OCR/unmapped rows also require content repair.

## Per-origin clearance position

| Origin | Rows | Keyed | Structurally eligible (4 opts + key + clean + exact unit) | Clearance position |
| --- | ---: | ---: | ---: | --- |
| `practice-unkeyed` | 5997 | 0 | 0 | `third_party_tagged_requires_licence_or_tag_correction` |
| `pyq-extraction` | 1733 | 1733 | 0 | `third_party_tagged_requires_licence_or_tag_correction` |
| `mcq-universe` | 1562 | 1562 | 1360 | `third_party_tagged_requires_licence_or_tag_correction` |
| `founder` | 1090 | 827 | 0 | eligible **0** · needs label corroboration **112** · third-party text match **93** · quality/key/mapping blocked **885** |
| `keyed-collection` | 1067 | 1067 | 607 | `third_party_tagged_requires_licence_or_tag_correction` |
| `question-bank-keyed` | 742 | 742 | 619 | `third_party_tagged_requires_licence_or_tag_correction` |

## Founder-labelled blockers (non-matching rows)

- `paper_set_provenance_not_unit_chapter`: **854**
- `missing_or_invalid_answer_key`: **258**
- `incomplete_four_options`: **80**
- `text_placed_label_needs_corroboration`: **31**
- `mapping_legacy_not_exact_unit`: **3**
- `ocr_encoding_damage`: **1**

## Next actions to grow the public bank legitimately

1. Review the **0** `eligible_founder_original_candidate` IDs and **112** `candidate_needs_chapter_label_corroboration` IDs in `held-rights-clearance.json` (stems/options stay in the source bank, never in this report). Corroborate each text-placed chapter against its stem, then for each source label the founder actually wrote record an authorship attestation in `public-topicals-manifest.json`, verify keys + exact PMDC unit, add per-option autopsies, and clear via `approvedIds` / `approvedSourceLabels`.
2. **93** founder-labelled rows textually match third-party-tagged buckets: correct the source label if it was mis-tagged with documentary evidence, otherwise leave them held. Do **not** edit values to disguise them.
3. Repair or exclude the **885** founder-labelled rows blocked for missing keys, OCR damage, set/review labels or text-placed chapters.
4. Continue authoring new original MCQs (Batch 1 / Batch 2 pattern) — zero rights risk and the fastest clean supply growth.
