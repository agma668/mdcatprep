# PMDC-2025 Item-Level Topical Sorting & 61-Unit Supply/Gap Report

**As of:** 2026-12-11 · **Curriculum:** PMDC-2025 · **Mode:** read-only metadata proposals (no source, bank, content or DB writes)

## What this pass does — and does not do

- Sorts **24,135** structured/stem-bearing items: 16,647 bundled runtime rows (public chapters, paper sets and withheld buckets), 3,594 KB JSON records, 2,698 structured Markdown records, and 1,196 first-party hand-written items.
- Leaves **10,032** additional reconciler proposals (page dumps, Haziq, ARK, CSV/TSV) in their existing parse/rights queues in `tracked-source-accounting.json`; none are promoted here.
- Reports carry IDs, content hashes, scores and matched vocabulary terms only — never copied question or option text.
- Placement is orthogonal to publishability: rights (`HOLD_FOR_RIGHTS` / `OWNER_COMPILATION_VERIFY_ITEMS`), key status (unkeyed, all-D scrape artefact, key conflict) and structural completeness remain separate gates. Optionless short-answer stems are never converted into four-option MCQs.

## Evidence tiers across all sorted items

| Tier | Meaning | Items |
| --- | --- | ---: |
| `chapter_label` | Explicit source chapter heading with deterministic `map` disposition | 13,192 |
| `abstain_low_signal` | Below calibrated score/margin threshold or unseen vocabulary — not force-placed | 4,641 |
| `text_tfidf_proposal` | Calibrated TF-IDF unit-centroid proposal (review only; candidate-scoped when heading supplies candidates) | 4,007 |
| `leaf_label` | First-party hand-written leaf with deterministic `map` disposition | 736 |
| `scope_pending_pdf` | English / Logical Reasoning — verbatim PDF unit headings not yet transcribed | 720 |
| `abstain_unreliable_unit` | Top unit failed its own holdout reliability gate (>=3 predictions, <60% precision) — suppressed | 507 |
| `legacy_out_of_scope` | Pre-2025 FSc heading with no PMDC-2025 unit and no candidate units (e.g. Ecology, elasticity) | 283 |
| `excluded_non_question` | Site/promo boilerplate detected by guard — never used as donor or training stem | 47 |
| `cross_source_option_verified` | Unanimous single-unit donors + conservative unordered option-set match | 1 |
| `cross_source_stem_unanimous` | Unanimous single-unit donors, >=4 content unigrams, no conflicting complete option set | 1 |

### Runtime bucket × tier (no public route or bank label changed)

| Runtime bucket | Rows | `abstain_low_signal` | `abstain_unreliable_unit` | `chapter_label` | `cross_source_option_verified` | `cross_source_stem_unanimous` | `excluded_non_question` | `leaf_label` | `legacy_out_of_scope` | `scope_pending_pdf` | `text_tfidf_proposal` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| public_exact_chapter | 7,613 | 0 | 0 | 7,613 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| public_review | 1,280 | 386 | 33 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 861 |
| public_set | 2,663 | 1,221 | 193 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 1,248 |
| withheld | 4,448 | 2,305 | 239 | 0 | 0 | 1 | 30 | 0 | 0 | 499 | 1,374 |
| public_legacy | 643 | 361 | 12 | 0 | 0 | 0 | 0 | 0 | 242 | 0 | 28 |
| non_runtime | 6,292 | 282 | 21 | 5,579 | 0 | 0 | 17 | 0 | 0 | 0 | 393 |
| first_party | 1,196 | 86 | 9 | 0 | 0 | 0 | 0 | 736 | 41 | 221 | 103 |

## Leakage-guarded holdout calibration (Tier 3)

Gold training uses one representative stem per unique `subject|stemKey` from unanimous `map` donors (ingest text-placed rows, promo text, external-conflict stems and runtime-vs-external disagreements excluded). Where a unit has zero `map` donors but a narrow (≤2-candidate) `review` primary heading exists (B-13 Respiration, P-02 Force and Motion), clean unique stems from that heading form an auxiliary train-only reference profile — never gold holdout, and any proposal into such a unit is capped at low confidence. Train/holdout splits are stratified per unit over connected components of same-stem ∪ canonical ≥0.85 near-duplicates ∪ cross-bucket ≥0.90 near-duplicates. At each grid point, predicted units with ≥3 holdout predictions and <60% precision are suppressed per-unit; kept units with <5 predictions or <75% precision are capped at low confidence. Holdout measures chapter-labelled science stems; withheld mixed buckets and OCR-damaged sets can be noisier, so damaged/incomplete rows are also capped at low confidence and every Tier-3 row stays review-only.

| Subject | Gold train / holdout | Aux train-only | Components (train / holdout) | Units w/o profile | Chosen (score, margin) | Kept cov. | Kept acc. | Suppressed (unreliable) | Target met |
| --- | ---: | ---: | ---: | --- | --- | ---: | ---: | --- | --- |
| Biology | 3218 / 793 | 121 (B-13) | 3168 / 784 | — | (0.05, 0.03) | 51.2% | 87.2% | 82 (B-16 4/13, B-11 10/17, B-14 6/13, B-06 12/25, B-07 7/14) | yes |
| Chemistry | 2101 / 519 | — | 2081 / 514 | — | (0.05, 0.05) | 51.1% | 85.3% | 46 (C-04 4/12, C-07 12/23, C-12 6/11) | yes |
| Physics | 1508 / 372 | 346 (P-02) | 1505 / 370 | — | (0.05, 0.03) | 57.8% | 85.1% | 30 (P-01 0/3, P-11 8/16, P-04 5/11) | yes |

- **Biology top holdout confusions at chosen threshold:** B-03 → B-04 (8); B-03 → B-01 (4); B-03 → B-02 (3); B-04 → B-01 (3); B-04 → B-02 (3); B-08 → B-04 (3).
- **Chemistry top holdout confusions at chosen threshold:** C-01 → C-06 (2); C-01 → C-10 (2); C-02 → C-11 (2); C-06 → C-08 (2); C-10 → C-08 (2); C-10 → C-11 (2).
- **Physics top holdout confusions at chosen threshold:** P-11 → P-10 (6); P-03 → P-07 (2); P-03 → P-15 (2); P-07 → P-03 (2); P-08 → P-07 (2); P-11 → P-12 (2).

## Tier-1 cross-source audit & label disagreements

Of 13,928 Tier-1 science rows, 7,660 have an external (KB / structured / first-party) chapter-labelled stem and 5,369 have a cross-source-group donor: **2,982** agree with an independent conservative option-set match and 2,381 agree on stem across groups. **6** Tier-1 rows point to a different unanimous external unit, **16** sit on stems whose external donors conflict across units, **49** share an option set but disagree on key text across groups, and **63** otherwise-uncorroborated Tier-1 rows carry a diagnostic-only strong text-profile anomaly (`text_profile_disagrees_with_chapter`, never an auto-move).

| Item ID | Bucket | Current label → unit | Unanimous donor unit | Option-set match | Text-placed | Donors |
| --- | --- | --- | --- | --- | --- | --- |
| `pipe-331408d5` | public_exact_chapter | Biological Molecules → B-03 | B-10 | no | no | `de80840e-464f-5952-9076-902e1bba1506` |
| `acad-afe5eb0d` | public_exact_chapter | Work and Energy → P-03 | P-07 | no | no | `kb:3253`, `knowledge-base/questions/Physics/physics_mcquniverse.md#Q299` |
| `acadprac-f9434e2a` | public_exact_chapter | Chemical Bonding → C-10 | C-05 | no | no | `kb:3140` |
| `acadprac-430c0db2` | public_exact_chapter | s and p Block Elements → C-11 | C-01 | no | no | `knowledge-base/questions/Chemistry/chemistry_mcquniverse.md#Q43` |
| `acadprac-ded0b887` | public_exact_chapter | s and p Block Elements → C-11 | C-01 | no | no | `knowledge-base/questions/Chemistry/chemistry_mcquniverse.md#Q49` |
| `acadprac-8ea9ba48` | public_exact_chapter | Work and Energy → P-03 | P-08 | no | no | `kb:1732`, `knowledge-base/questions/Physics/physics_mcquniverse.md#Q417` |

Multi-unit donor stems (abstained for transfer and excluded from training):
- Physics · stem hash `1b2d4bb068a4527e` → P-10 / P-11 · donors `kb:1434`(P-11), `kb:1550`(P-10), `knowledge-base/questions/Physics/physics_mcquniverse.md#Q598`(P-10)
- Physics · stem hash `f8e89be6668ad949` → P-03 / P-04 · donors `kb:2977`(P-04), `kb:3581`(P-03), `knowledge-base/questions/Physics/physics_mcquniverse.md#Q178`(P-03)
- Physics · stem hash `6225e92ab73347ae` → P-03 / P-04 · donors `kb:2979`(P-04), `kb:3551`(P-03), `knowledge-base/questions/Physics/physics_mcquniverse.md#Q148`(P-03)
- Physics · stem hash `ed8af664f5f50321` → P-03 / P-04 · donors `kb:2973`(P-04), `kb:3556`(P-03), `knowledge-base/questions/Physics/physics_mcquniverse.md#Q153`(P-03)

## Units without a dedicated public exact-unit drill

- `rights_held_option_supply`: **25**
- `exact_public_drill`: **3**
- `first_party_signed_in_only`: **21**
- `optionless_stems_only`: **1**
- `broad_grouping_plus_rights_held_unit_supply`: **2**
- `scope_only_pending_pdf`: **9**

Columns: **Public exact** = manifest-cleared rows served on a dedicated PMDC unit chapter (keyed; default-deny `public-topicals-manifest.json`); **Held exact** = same-label imported runtime rows quarantined for unverified republication rights (never served); **Broad** = manifest-cleared rows in a `review` chapter whose primary unit is this one; **Broad/Leg → unit** = review-only Tier-2/3 proposals inside broad/legacy public chapters; **Set / Withheld prop.** = review-only Tier-3 proposals in paper sets or withheld buckets (not public unit supply); **4-opt held** = complete structured/KB candidates absent from runtime + KB short answers losslessly completed by structured (rights/key held; D-suspect subset in parentheses); **Optionless only** = KB stem+answer rows still lacking any four-option set; **1st-party** = hand-written `map` leaf items (signed-in).

| Unit | Official unit title | Public exact (keyed) | Held exact | Broad | Broad/Leg → unit | Set / Withheld prop. | 4-opt held | Optionless only | 1st-party | Gap class |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| B-01 | Acellular Life | — | 50 | — | — | 0 / 0 | 51 (3 D*) | 3 | — | `rights_held_option_supply` |
| B-02 | Bioenergetics | 1 (1) | 323 | — | — | 0 / 0 | 160 (80 D*) | 1 | 19 | `exact_public_drill` |
| B-03 | Biological Molecules | — | 1042 | — | — | 0 / 0 | 186 (93 D*) | 1 | 18 | `rights_held_option_supply` |
| B-04 | Cell Structure and Function | — | 825 | — | — | 0 / 0 | 197 (99 D*) | 1 | 18 | `rights_held_option_supply` |
| B-05 | Coordination and Control | — | 591 | — | — | 0 / 0 | 284 (142 D*) | 1 | 19 | `rights_held_option_supply` |
| B-06 | Enzymes | — | 70 | — | — | 0 / 0 | 3 (2 D*) | 1 | — | `rights_held_option_supply` |
| B-07 | Evolution | — | 54 | — | — | 0 / 0 | 6 (4 D*) | 1 | 12 | `rights_held_option_supply` |
| B-08 | Reproduction | — | 240 | — | — | 0 / 0 | 0 | 1 | 29 | `first_party_signed_in_only` |
| B-09 | Support and Movement | — | 256 | — | — | 0 / 0 | 194 (97 D*) | 1 | 16 | `rights_held_option_supply` |
| B-10 | Inheritance | — | 793 | — | — | 0 / 0 | 22 (16 D*) | 1 | 20 | `rights_held_option_supply` |
| B-11 | Circulation | — | 80 | — | — | 0 / 0 | 134 (70 D*) | 2 | — | `rights_held_option_supply` |
| B-12 | Immunity | — | — | — | — | 0 / 0 | 198 (99 D*) | 1 | 12 | `rights_held_option_supply` |
| B-13 | Respiration | — | — | — | — | 0 / 0 | 12 (6 D*) | 1 | — | `rights_held_option_supply` |
| B-14 | Digestion | — | 86 | — | — | 0 / 0 | 12 (6 D*) | 1 | 12 | `rights_held_option_supply` |
| B-15 | Homeostasis | — | 294 | — | — | 0 / 0 | 0 | — | 17 | `first_party_signed_in_only` |
| B-16 | Biotechnology | — | 59 | — | — | 0 / 0 | 4 (3 D*) | 1 | 12 | `rights_held_option_supply` |
| C-01 | Fundamental Concepts of Chemistry | — | 292 | — | — | 0 / 0 | 84 (78 D*) | 2 | — | `rights_held_option_supply` |
| C-02 | Atomic Structure | — | 308 | — | — | 0 / 0 | 26 (19 D*) | — | 27 | `rights_held_option_supply` |
| C-03 | Gases | — | — | — | — | 0 / 0 | 0 | 2 | 12 | `first_party_signed_in_only` |
| C-04 | Liquids | — | 33 | — | — | 0 / 0 | 0 | 4 | 12 | `first_party_signed_in_only` |
| C-05 | Solids | — | — | — | — | 0 / 0 | 0 | 5 | 12 | `first_party_signed_in_only` |
| C-06 | Chemical Equilibrium | — | 141 | — | — | 0 / 0 | 0 | 22 | 15 | `first_party_signed_in_only` |
| C-07 | Reaction Kinetics | — | — | — | — | 0 / 0 | 61 (57 D*) | 3 | 12 | `rights_held_option_supply` |
| C-08 | Thermochemistry | — | 102 | — | — | 0 / 0 | 65 (59 D*) | — | 16 | `rights_held_option_supply` |
| C-09 | Electrochemistry | — | 103 | — | — | 0 / 0 | 106 (60 D*) | — | 17 | `rights_held_option_supply` |
| C-10 | Chemical Bonding | 2 (2) | 315 | — | — | 0 / 0 | 106 (74 D*) | 1 | 28 | `exact_public_drill` |
| C-11 | s- and p-Block Elements | — | 265 | — | — | 0 / 0 | 0 | 72 | 21 | `first_party_signed_in_only` |
| C-12 | Transition Elements | — | — | — | — | 0 / 0 | 0 | 64 | 12 | `first_party_signed_in_only` |
| C-13 | Fundamental Principles of Organic Chemistry | — | — | — | — | 0 / 0 | 0 | 74 | 12 | `first_party_signed_in_only` |
| C-14 | Chemistry of Hydrocarbons | — | 61 | — | — | 0 / 0 | 17 (12 D*) | — | 14 | `rights_held_option_supply` |
| C-15 | Alkyl Halides | — | 60 | — | — | 0 / 0 | 0 | — | 12 | `first_party_signed_in_only` |
| C-16 | Alcohols and Phenols | — | 74 | — | — | 0 / 0 | 0 | 2 | 12 | `first_party_signed_in_only` |
| C-17 | Aldehydes and Ketones | — | 66 | — | — | 0 / 0 | 0 | 4 | 12 | `first_party_signed_in_only` |
| C-18 | Carboxylic Acids | — | — | — | — | 0 / 0 | 0 | 75 | — | `optionless_stems_only` |
| C-19 | Macromolecules | — | — | — | — | 0 / 0 | 0 | 71 | 12 | `first_party_signed_in_only` |
| C-20 | Industrial Chemistry | — | — | — | — | 0 / 0 | 0 | 75 | 12 | `first_party_signed_in_only` |
| P-01 | Vectors and Equilibrium | — | — | — | — | 0 / 0 | 0 | — | 20 | `first_party_signed_in_only` |
| P-02 | Force and Motion | — | — | 1 | 1 | 0 / 0 | 12 (9 D*) | — | — | `broad_grouping_plus_rights_held_unit_supply` |
| P-03 | Work and Energy | — | 241 | — | — | 0 / 0 | 24 (14 D*) | — | 26 | `rights_held_option_supply` |
| P-04 | Rotational and Circular Motion | — | 93 | — | — | 0 / 0 | 1 (0 D*) | 5 | 12 | `rights_held_option_supply` |
| P-05 | Fluid Dynamics | — | 85 | — | — | 0 / 0 | 0 | — | 26 | `first_party_signed_in_only` |
| P-06 | Waves | — | 249 | — | — | 0 / 0 | 11 (10 D*) | — | 48 | `rights_held_option_supply` |
| P-07 | Thermodynamics | 1 (1) | 155 | — | — | 0 / 0 | 204 (102 D*) | — | 16 | `exact_public_drill` |
| P-08 | Electrostatics | — | — | — | — | 0 / 0 | 208 (105 D*) | — | 16 | `rights_held_option_supply` |
| P-09 | Current Electricity | — | 88 | — | — | 0 / 0 | 16 (9 D*) | — | — | `rights_held_option_supply` |
| P-10 | Electromagnetism | — | — | 1 | — | 0 / 0 | 213 (108 D*) | — | 22 | `broad_grouping_plus_rights_held_unit_supply` |
| P-11 | Electromagnetic Induction | — | 115 | — | — | 0 / 0 | 0 | — | 12 | `first_party_signed_in_only` |
| P-12 | Alternating Current | — | — | — | — | 0 / 0 | 0 | — | 20 | `first_party_signed_in_only` |
| P-13 | Electronics | — | — | — | — | 0 / 0 | 0 | 59 | 20 | `first_party_signed_in_only` |
| P-14 | Dawn of Modern Physics | — | — | — | — | 0 / 0 | 0 | 107 | 12 | `first_party_signed_in_only` |
| P-15 | Atomic Spectra | — | — | — | — | 0 / 0 | 0 | 59 | 12 | `first_party_signed_in_only` |
| P-16 | Nuclear Physics | — | — | — | — | 0 / 0 | 225 (116 D*) | — | — | `rights_held_option_supply` |
| E-01 | Reading skills | — | — | — | — | 0 / 0 | 0 | — | — | `scope_only_pending_pdf` |
| E-02 | Grammar and lexis | — | — | — | — | 0 / 0 | 0 | — | — | `scope_only_pending_pdf` |
| E-03 | Writing skills | — | — | — | — | 0 / 0 | 0 | — | — | `scope_only_pending_pdf` |
| LR-01 | Logical Reasoning theme 5.1 | — | — | — | — | 0 / 0 | 0 | — | — | `scope_only_pending_pdf` |
| LR-02 | Logical Reasoning theme 5.2 | — | — | — | — | 0 / 0 | 0 | — | — | `scope_only_pending_pdf` |
| LR-03 | Logical Reasoning theme 5.3 | — | — | — | — | 0 / 0 | 0 | — | — | `scope_only_pending_pdf` |
| LR-04 | Logical Reasoning theme 5.4 | — | — | — | — | 0 / 0 | 0 | — | — | `scope_only_pending_pdf` |
| LR-05 | Logical Reasoning theme 5.5 | — | — | — | — | 0 / 0 | 0 | — | — | `scope_only_pending_pdf` |
| LR-06 | Logical Reasoning theme 5.6 | — | — | — | — | 0 / 0 | 0 | — | — | `scope_only_pending_pdf` |

### Next action per unit without an exact public drill

- **B-01 Acellular Life** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **B-03 Biological Molecules** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **B-04 Cell Structure and Function** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **B-05 Coordination and Control** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **B-06 Enzymes** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **B-07 Evolution** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **B-08 Reproduction** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **B-09 Support and Movement** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **B-10 Inheritance** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **B-11 Circulation** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **B-12 Immunity** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **B-13 Respiration** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **B-14 Digestion** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **B-15 Homeostasis** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **B-16 Biotechnology** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **C-01 Fundamental Concepts of Chemistry** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **C-02 Atomic Structure** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **C-03 Gases** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **C-04 Liquids** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **C-05 Solids** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **C-06 Chemical Equilibrium** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **C-07 Reaction Kinetics** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **C-08 Thermochemistry** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **C-09 Electrochemistry** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **C-11 s- and p-Block Elements** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **C-12 Transition Elements** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **C-13 Fundamental Principles of Organic Chemistry** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **C-14 Chemistry of Hydrocarbons** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **C-15 Alkyl Halides** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **C-16 Alcohols and Phenols** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **C-17 Aldehydes and Ketones** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **C-18 Carboxylic Acids** (`optionless_stems_only`): Only stem + answer-text rows exist locally (no four-option set). Needs a rights-clear option source or separate editorial approval; never AI-pad options.
- **C-19 Macromolecules** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **C-20 Industrial Chemistry** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **P-01 Vectors and Equilibrium** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **P-02 Force and Motion** (`broad_grouping_plus_rights_held_unit_supply`): Item-level split of broad public chapter can be reviewed now; dedicated unit-labelled candidates outside runtime also exist but stay held for rights + key review.
- **P-03 Work and Energy** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **P-04 Rotational and Circular Motion** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **P-05 Fluid Dynamics** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **P-06 Waves** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **P-08 Electrostatics** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **P-09 Current Electricity** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **P-10 Electromagnetism** (`broad_grouping_plus_rights_held_unit_supply`): Item-level split of broad public chapter can be reviewed now; dedicated unit-labelled candidates outside runtime also exist but stay held for rights + key review.
- **P-11 Electromagnetic Induction** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **P-12 Alternating Current** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **P-13 Electronics** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **P-14 Dawn of Modern Physics** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **P-15 Atomic Spectra** (`first_party_signed_in_only`): First-party signed-in items carry this unit; public topicals has no rights-cleared chapter extraction.
- **P-16 Nuclear Physics** (`rights_held_option_supply`): Complete four-option candidates exist outside public topicals; clear third-party rights and resolve all-D scrape / key conflicts before any addition.
- **E-01 Reading skills** (`scope_only_pending_pdf`): Transcribe verbatim PMDC-2025 English / Logical Reasoning unit headings from the official PDF before asserting unit-level placement.
- **E-02 Grammar and lexis** (`scope_only_pending_pdf`): Transcribe verbatim PMDC-2025 English / Logical Reasoning unit headings from the official PDF before asserting unit-level placement.
- **E-03 Writing skills** (`scope_only_pending_pdf`): Transcribe verbatim PMDC-2025 English / Logical Reasoning unit headings from the official PDF before asserting unit-level placement.
- **LR-01 Logical Reasoning theme 5.1** (`scope_only_pending_pdf`): Transcribe verbatim PMDC-2025 English / Logical Reasoning unit headings from the official PDF before asserting unit-level placement.
- **LR-02 Logical Reasoning theme 5.2** (`scope_only_pending_pdf`): Transcribe verbatim PMDC-2025 English / Logical Reasoning unit headings from the official PDF before asserting unit-level placement.
- **LR-03 Logical Reasoning theme 5.3** (`scope_only_pending_pdf`): Transcribe verbatim PMDC-2025 English / Logical Reasoning unit headings from the official PDF before asserting unit-level placement.
- **LR-04 Logical Reasoning theme 5.4** (`scope_only_pending_pdf`): Transcribe verbatim PMDC-2025 English / Logical Reasoning unit headings from the official PDF before asserting unit-level placement.
- **LR-05 Logical Reasoning theme 5.5** (`scope_only_pending_pdf`): Transcribe verbatim PMDC-2025 English / Logical Reasoning unit headings from the official PDF before asserting unit-level placement.
- **LR-06 Logical Reasoning theme 5.6** (`scope_only_pending_pdf`): Transcribe verbatim PMDC-2025 English / Logical Reasoning unit headings from the official PDF before asserting unit-level placement.
