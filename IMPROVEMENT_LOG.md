# Improvement Log — Apex Pakistan / MED Prep

## 2026-12-10 (turn 12 checkpoint) — MDCAT Practice exposes all five subjects and all 61 official syllabus rows

**1. Unmistakable subject → official chapter flow.** Rebuilt the shared `ExamChapterBrowser` subject step as five explicit cards in official paper-weight order: **Biology (81 MCQs / 45% / 16 units), Chemistry (45 / 25% / 20), Physics (36 / 20% / 16), English (9 / 5% / 3 skill areas), Logical Reasoning (9 / 5% / 6 themes)**. Selecting a card clears stale chapter filters, updates a shareable `?exam=mdcat&subject=…#chapters` URL, moves focus to the revealed heading and scrolls below fixed navigation. Extracted `ChapterList` + `chapter-browser-utils` so public and signed-in navigators retain identical Start, 10-question quick-drill, on-device Resume, notes, public-drill and overlap actions.

**2. Official spine separated from extra practice.** Added `partitionTrackChapters`: National MDCAT defaults to exactly **61 PMDC-2025 rows** in registry order (`B-01…16`, `C-01…20`, `P-01…16`, `E-01…03`, `LR-01…06`), never mixing in the **18** FSc-extra/broader/pre-2025 rows. Supplemental drills (Biology 4, Chemistry 5, Physics 9) have their own labelled disclosure and appear automatically for matching searches/filters. Accounting is explicit: **1,279 official-row Qs (313/376/357/180/53) + 294 supplemental Qs = 1,573 playable**, with **1374 own + 199 shared** unchanged. NUMS keeps its four-subject TOS taxonomy and BFAP keeps its own sections/shared-core disclosure. Nine English/LR scope rows retain pending-verbatim-PMDC-heading badges/notes rather than invented official titles.

**3. Verified edition, legacy dead end and related copy.** PM&amp;DC's official syllabus listing still publishes the **Uniform Curriculum MDCAT-2025**, officially used for **MDCAT 2026**; neither PM&amp;DC nor NUMS had published a 2027 date, fee or syllabus when checked **2026-12-10**. Practice and `/syllabus/mdcat` say so plainly instead of relabelling an older document “2027”, and `mdcat-2027-unannounced` now cites the checked official listing. All legacy `/dashboard/practice/<PMDC subject>` URLs (including lowercase/slug aliases) redirect to the bundled catalog, so canonical `public.questions = 0` can no longer produce “No questions published yet” for MDCAT. Mid-run **Exit** now returns to the originating subject list just like completion. Corrected stale signed-in mock copy and linked directly to the live `pmdc-180` / `nums-150` official-blueprint setups; NUMS Paper-II remains explicitly unsimulated.

**4. Gates and boundaries.** Added registry/order/session-resolution regressions for all 61 official rows, all 18 separate extras and canonical subject-URL lookup. Final gates: **245/245 tests**, TypeScript clean, full ESLint **0 errors / 50 pre-existing warnings**, offline production webpack build **81/81**, queue/readiness/freshness/reconciler/sorter/diff checks clean. Production Chromium at 1440/390 passed **`SMOKE_PRACTICE_SYLLABUS_OK checks=171 browserErrors=0`**, **`SMOKE_B6_OK checks=211 sitemapUrls=53 browserErrors=0`** (public regression), and **`SMOKE_PRACTICE_SIGNED_IN_OK checks=115 browserErrors=0`** through a disposable loopback-only auth/profile stub (real login/cookie/proxy flow, all legacy redirects, chapter launch and Resume Q2; stub stopped afterwards). Only the sorter's watched `pmdc-curriculum.ts` SHA changed; no question/classification rows moved. Rights remain **8 public / 12,191 held / 4,448 excluded**, canonical `public.questions = 0`, **374** recovered revision rows remain separate, and there were **0 external DB/Drive writes, migrations, grants, pushes or deploys**.

## 2026-12-10 (turn 11 checkpoint) — All three ready recall tasks shipped with multi-deck provenance gates

**1. Batch `t7-recall-decks` — 54 original cards / 6 subject-clean decks.** Mounted `lib/flashcards/flashcards-recall-decks.ts` in MDCAT → NUMS → BFAP queue order: `physics-atomic-nuclear` (**20**, `phy-atn-`, P-14/P-15/P-16); `nums-shared-fsc-bio` (**6**), `nums-shared-fsc-chem` (**5**) and `nums-shared-fsc-physics` (**5**); and BFAP-own `hec-pre-med-bio` (**12**) + `hec-pre-med-phys` (**6**, both `tests: ['HEC USAT-M']`). Atomic/nuclear prompts strictly deepen existing short facts (stopping potential/work function, Compton momentum transfer, background-corrected half-life, Bohr/spectral calculations, dose and imaging); the stale queue reference to nonexistent `chem-atom-20` is replaced by the real `chem-atom-11` deepen/omit rule. Site totals rise **16 decks / 409 cards → 22 / 463**; queue-gated cards rise **66 → 120**.

**2. Exact provenance and conservative NUMS key audit.** Added `data/flashcards/recall-deck-provenance.json` (**54/54** card records) and `data/flashcards/nums-recall-key-audit.json` (**16** one-to-one `nums2025-solved-*` anchors with printed-letter/option checks, stem SHA-256, PMDC units and independent derivations/corroboration). All **25 `nums2025-keypdf-*` overlap rows** are excluded as a family, strictly covering the six generator-recorded disagreements whose individual IDs are not persisted. Defective/ambiguous anchors (including `solved-32/40/42/54/60/85/91` and convention-dependent `solved-61`) are explicitly rejected, never silently re-keyed. Every NUMS-informed prompt is a standard-FSc rewrite labelled **not an official NUMS paper or key**. BFAP PSII uses the Mn₄Ca oxygen-evolving complex/P680⁺ mechanism rather than wavelength-only reasoning; SI cards distinguish base quantities from units and reject the defective length-as-unit rows.

**3. Multi-deck verifier and one audience/placement seam.** `auditFlashcardDeck` now supports both legacy single-deck and subject-clean `decks[]` tasks, enforcing count conservation, stable prefixes, subjects, declared/card-level units, notes/source allowlists, academic-review records, batch IDs, anchor uniqueness, complete corroborators, printed-option/key/hash drift and exact/near-verbatim recall-stem reuse (including short-stem character-level reuse). Audience dedupe uses actual UI track eligibility, so a `tests: ['HEC USAT-M']` label cannot hide a collision from shared NUMS/BFAP learners. BFAP Biology/Physics remain BFAP-own, appear to NUMS with explicit **Partial NUMS fit** embryology/measurement notes, and are held back from MDCAT as whole-deck mismatches. `exam-chapters-core` now consumes the same `eligibleTracks`, eliminating a **20-vs-18** MDCAT catalog/UI count drift. Live eligible totals: **MDCAT 18 decks / 373 cards · NUMS 19 / 367 (7 partial) · BFAP 22 / 463**. Public FAQ JSON-LD derives **17 shared + 5 HEC-own** deck counts from the registry. Readiness now distinguishes **120 manifest-backed cards** from **343 older base cards** with deck-level mapping instead of claiming 463/463 per-card manifests.

**4. Queue, library and rights boundary.** Queue `2026-12-10.t7-recall-decks` is **21 tasks = 19 shipped (+535 MCQs, +120 cards) / 0 ready / 2 blocked**; `content:next` honestly reports no ready authoring task and retains the next-cycle NUMS/Paper-II and standard-USAT blockers. Canonical **library → reconciler → sorter → queue → readiness → freshness** completed: **174 files / 17,377 unique question keys / 463 cards / 22 decks / 52 notes**, reconciler **34,347 / 158 SHAs**, sorter **24,315 / 30 SHAs**. Original MCQ/autopsy supply is unchanged (**1,841/1,841** complete MDCAT+BFAP rows; **1,953** unique explained first-party; playable **1,573 / 1,230 / 1,603**; **538** autopsies). Rights remain **8 public / 12,191 held / 4,448 excluded**, **0** visibility grants, and the **374** recovered revision rows remain separately held for item-level academic/rights review.

**5. Gates and browser/visual evidence.** TypeScript clean; full ESLint **0 errors / 51 pre-existing warnings**; `npm test` **243/243**; offline production webpack build **81/81**. Chromium **`SMOKE_B7_OK checks=243 decksStudied=12 viewports=2 browserErrors=0`** covers every new deck at 1440/390, guest flip + FSRS persistence/reload, visible-on-open cards, scroll restoration, track/subject counts, partial-fit notes, section grouping, JSON-LD/readiness claims, overflow and auth gating. Full regression **`SMOKE_B6_OK checks=7716 runs=13 questionsVisited=460 autopsiesExercised=362 sitemapUrls=53 browserErrors=0`** also passes. Visual inspection caught and fixed a real mobile bug where opening a deck far down the grid preserved a footer-level scroll offset; sessions now scroll below the fixed navbar and restore the deck position on exit. Zero Supabase/Drive writes, migrations, visibility grants, pushes or deploys; canonical staging/RLS/founder-go and launch gates are unchanged.

**Next.** Add a fresh, reviewed original-MCQ queue tranche for thin NUMS areas (`NC-05/NP-12`, `NB-08/NC-13…16/NP-11`) and BFAP FSc inorganic/mixed-Physics/solutions rather than manufacturing `ready` work under blocked IDs. Recovered-source item screening and canonical DB ingestion remain separate review/founder-go workflows.

## 2026-12-10 (turn 10 checkpoint) — Batch 6 deepens shared science, LR, NUMS-FSc and BFAP thin decks; founder-source recovery reconciled

**1. Batch `t6-batch6-thin-decks` — 120 original MCQs + 120 autopsies / 360 distractor traps.** Mounted `lib/mdcat-own-depth-b6-questions.ts` (**72**: 12 each across `C-07,C-17,C-19,P-04,P-11`, 6 each across `LR-05,LR-06`), `lib/bfap-own-expansion-b6-questions.ts` (**48**: 12 Monera + 12 Animal Diversity + 8 Geometry + 4 Work/Pipes + 6 Parts of Speech + 6 Comprehension/Idioms), and `lib/batch6-own-expansion-autopsies.ts`. Every 12-item slice is **3A/3B/3C/3D**; smaller slices stay within max–min ≤1. Verified destinations: the five shared science decks **12→24** each in MDCAT/NUMS/BFAP; `LR-05` **2→8**, `LR-06` **3→9**; NUMS `NB-10` **3→15**, `NB-06` **7→19**; BFAP Geometry **9→21**, Work/Pipes **10→14**, Parts of Speech **5→13**, Comprehension/Idioms **5→11**.

**2. Routing, registry and queue gates.** Replaced the ineffective duplicate `Cause and Effect` registry row with one canonical `review:LR-06 / medium` entry grounded in NUMS-2026 TOS §6 theme 5.6 (PMDC PDF heading transcription remains pending). Extended `content-batch-runner.mjs` to validate National-LR, BFAP-FSc/NUMS-area and BFAP-drill placements with explicit fine-topic lists and negative-path tests. Added word boundaries to `ratio(s)` / `age(s)` drill rules and an explicit POS-before-Grammar guard: legacy Mensuration rows no longer match `ratio` inside “mensuration”/“collaboration”, wage rows no longer match `age`, and two legacy POS rows return to Parts of Speech. Replaced a cross-bank-colliding generic POS stem and named the algebraic rectangle item `Mensuration — Rectangle Perimeter`. Canonical queue gate: **21 tasks / 16 shipped / +535 MCQs / +66 cards / 3 ready / 2 blocked**, zero errors.

**3. Founder-source recovery is reconciled, not silently imported.** Added metadata-only `data/question-bank/audits/founder-source-recovery-2026-12-10.json` with source IDs, byte/MD5/SHA-256 fingerprints, structural counts, known defects and holds. Read-only `agma668/med-bank-data` contains **14,428** BANK rows → **4,422** scalar-keyed, **4,146** exact mounted matches, **1,218** raw complete/keyed/unmatched/non-source-duplicate upper bound, and **14** exact-match key conflicts; website copies/crossrefs and overlapping digital PYQs are excluded from remounting. Drive Chemistry (**205**) and Physics (**169**) revision PDFs parse completely after line-wrap key repair, but remain unmounted pending item-level academic and rights clearance (minimum holds include C75/C80/P7 and Nearpeer/uncertain provenance). All **45** promotional LR compilation items remain held: beyond Q4/Q29/Q30/Q38, context-free Q1/Q12/Q13/Q45 and malformed visual Q34 are not defensible official-key evidence. The 20-page Haziq scan is a mixed school assessment, not an MDCAT/BFAP paper; only validated Mathematics concept patterns informed independent BFAP originals. **Zero third-party payloads were committed or mounted.**

**4. Live supply and public honesty.** `MDCAT_QUESTIONS` **1,304→1,376**; BFAP **417→465**; complete MDCAT+BFAP original-bank rows **1,841/1,841**; unique complete/keyed/explained first-party originals **1,833→1,953** (1,963 inputs, 10 incomplete/unkeyed, 0 collapsed); autopsies **418→538**. Deduped playable unions are **MDCAT 1,573 (1,374 own + 199 shared; the shared delta includes 24 BFAP FSc science supplements, not PMDC-unit-owned items) · NUMS 1,230 shared · BFAP 1,603 (462 own + 1,141 shared)**. Registry **61 units / 111 labels**; reconciler **34,347 proposals / 158 SHAs**; sorter **24,315 items / 30 input SHAs**; content library **17,377 unique keys**, **409 cards / 16 decks**, **52 notes**. The BFAP readiness panel now derives its **201 science / 141 Quantitative / 123 Verbal / 465 total / 29 overrides** prose from live data instead of hard-coded Batch-5 counts. Rights remain **8 public / 12,191 held / 4,448 excluded**, with 0 visibility grants.

**5. Gates and browser evidence.** Canonical **library → reconciler → sorter → queue → readiness → freshness** checks pass; TypeScript clean; full ESLint **0 errors / 51 pre-existing warnings**; `npm test` **238/238**; offline production webpack build **81/81** using local font mocks and `.invalid` Supabase placeholders (no DB). Chromium **`SMOKE_B6_OK checks=7716 runs=13 questionsVisited=460 batch6Questions=240 autopsiesExercised=362 sitemapUrls=53 browserErrors=0`** at 1440/390, plus **`SMOKE_TOOLS_MATRIX_OK checks=388 viewports=8`**. Five representative Chemistry/Physics/NUMS/BFAP desktop and mobile captures were visually inspected with legible equations/rationales and no occlusion or overflow. Item-level clearance of recovered revision-bank rows remains separate and unfinished. Zero Supabase/Drive writes, migrations, visibility grants, pushes or deploys.

**Next.** Execute the three ready provenance-gated recall decks, then deepen thin NUMS areas (`NC-05/NP-12`, `NB-08/NC-13…16/NP-11`) and BFAP FSc inorganic/mixed-Physics/solutions with original items. Canonical ingestion remains **dry-run → isolated staging + RLS/cross-exam negative tests → explicit founder go** before any production write.

## 2026-12-11 (turn 9 checkpoint) — Batch 5 completes 61/61 MDCAT-own units; practice tools no longer occlude questions

**1. Batch `t5-batch5-depth` — 48 original MCQs + 48 per-option autopsies.** Mounted `lib/mdcat-own-depth-b5-questions.ts` and `lib/batch5-own-depth-autopsies.ts` across **B-13 Human Respiratory System**, **P-02 Force, Momentum and Collisions**, **P-09 Current Electricity** and **P-16 Nuclear Physics** (12 per unit; **3A/3B/3C/3D**, **2 easy / 8 medium / 2 hard**). Every target run is now 12 own plus shared items (`B-13` 14; each Physics run 16). Canonical and stricter within-batch duplicate checks returned **0 errors / 0 review pairs**. **All 61/61 PMDC units and all 52/52 science units now have MDCAT-own originals**, without promoting broad legacy `Respiration`, `Force and Motion`, `Dynamics`, `Electricity and Magnetism` or `Modern Physics` buckets.

**2. Live supply and canonical artifacts.** `MDCAT_QUESTIONS` **1,304**; complete keyed MDCAT+BFAP originals **1,721/1,721**; unique explained first-party originals **1,833** (1,843 input rows, 10 incomplete/unkeyed, 0 collapsed); playable **MDCAT 1,477 (1,302 own + 175 shared) · NUMS 1,146 shared · HEC Pre-Medical 1,495**; autopsies **418**. Registry **61 units / 111 labels**; reconciler **34,275 proposals / 157 SHAs**; sorter **24,243 items / 29 SHAs**; queue `2026-12-11.t5-batch5` **18 tasks = 13 shipped (+415 MCQs,+66 cards) / 3 ready / 2 blocked**; library **17,329 unique keys**, **409 cards / 16 decks**, **52 notes units**. Corrected the generated PMDC MDCAT-2026 registry metadata from 180 to **210 minutes** and pinned it in `pmdc-curriculum.test.ts`; the separate UHS-2025 180-minute sitting is unchanged. Rights boundary remains **8 public / 12,191 held / 4,448 excluded**, with **0 visibility grants**.

**3. Practice UX — responsive tools, keyboard ownership and narrow-screen readability.** Visual QA proved the old bottom-fixed Study Tools dock covered scrolled options/explanations at 390 px and its `sm` rail could collide with the card at intermediate widths. `StudyTools` now uses labelled, in-flow **Focus / Calc / Cards** controls below `xl` (opening a panel expands layout and scrolls it into view), and a fixed right rail only at `xl+` where it clears the centered `max-w-2xl` card. On wide screens an open panel replaces the redundant rail so the full calculator and exam-ban/unconfirmed-rule note fit even at **1280×650**. BFAP/PMA tools moved inside `<main>` in the same readable question-width wrapper; obsolete bottom dock padding was removed. The calculator now supports physical keyboard input with focus placement/restoration. Shared `hasVisibleKeyboardTrap()` prevents **1–4/Enter/Escape/F/R** from answering, exiting, saving or opening Report behind an open tool/modal; Escape closes only the top panel. Report popovers anchor toward the nearest card edge and stay inside narrow viewports. Feedback is hidden below `lg` on active public practice routes, phone session/card headers no longer reshuffle when the score appears, and BFAP/PMA metadata plus `TestPrepChooser` no longer overflow at 320 px.

**4. Visual-evidence boundary.** Brown/green ghost rectangles in some P-16/B-13 screenshots were isolated to Sparticuz/SwiftShader compositing, not DOM layers: fixed-element enumeration and `elementsFromPoint` found ordinary card content, and `sparticuz.graphicsMode=false` + `--disable-gpu` produced clean captures. Card CSS was not changed to chase those artifacts; final visual evidence uses disabled-GPU captures.

**5. Gates.** TypeScript and touched-file ESLint clean; full ESLint **0 errors / 51 pre-existing warnings**; `npm test` **235/235** (including keyboard-trap coverage); offline production webpack build **81/81 pages**; Chromium **`SMOKE_B45_OK checks=4687 batch45Questions=218 autopsiesExercised=218 sitemapUrls=53 browserErrors=0`** across 18 chapter runs at 1440/390 plus public routes; disabled-GPU **`SMOKE_TOOLS_MATRIX_OK checks=388 viewports=8`** at **320×700, 390×844, 640×900, 700×900, 768×900, 1024×768, 1280×650 and 1440×900**, covering MDCAT/BFAP/PMA open/closed panels, scrolling/scroll-up fixed layers, revealed rationales and Trap Reasons, Report bounds, focus restoration, physical calculation, short-laptop `=` visibility and zero horizontal overflow. Canonical pipeline/readiness/freshness checks pass. Zero Supabase/Drive writes, migrations, visibility grants, pushes or deploys.

**Next.** Ship the three ready, provenance-gated recall decks (`physics-atomic-nuclear`, `nums-shared-fsc-recall`, `hec-pre-med-bio`/Physics), then deepen thin NUMS/BFAP playable MCQ supply with original, exam-scoped items and continue high-impact practice UX. Canonical ingestion remains **dry-run → isolated staging + RLS/cross-exam negative tests → explicit founder go** before any production write.


## 2026-12-11 (turn 8 checkpoint) — Batch 4 adds 60 originals + 60 autopsies; exact first-party mapping opens the final four MDCAT-own units

**1. Batch `t5-batch4-depth` — 60 original MCQs + 60 per-option autopsies.** Mounted additively across **B-01 Acellular Life, B-06 Enzymes, B-11 Circulation, C-01 Fundamental Concepts of Chemistry and C-18 Carboxylic Acids** (12 per unit; **3A/3B/3C/3D** and **2 easy / 8 medium / 2 hard** each). All 60 keys/stems received a manual read-through; canonical `auditMcqBatch` against MDCAT + BFAP + NUMS-2025 returned **0 errors**, and a stricter within-batch near-duplicate screen returned **0 review pairs**. `MDCAT_QUESTIONS` is now **1,256**; complete MDCAT+BFAP originals **1,673/1,673**; unique explained first-party **1,785**; playable **MDCAT 1,429 (1,254 own + 175 shared) · NUMS 1,098 · HEC Pre-Medical 1,447**. MDCAT-own unit coverage rises **52 → 57/61**, with only `B-13,P-02,P-09,P-16` shared-only.

**2. Nomenclature adjudication without source mutation.** Shared `usat-hec3-543` remains byte-immutable; an additive autopsy clarifies that venous valves have semilunar/pocket-shaped cusps, **not** the aortic/pulmonary semilunar valves at ventricular outlets. Autopsies are **370** total. This resolves the terminology risk without silently re-keying or rewriting an existing row.

**3. Honest B-13/P-02 mapping + queued Batch 5.** The canonical registry now has **111 labels**. New first-party-only exact labels **`Human Respiratory System` → B-13** and **`Force, Momentum and Collisions` → P-02** each own a clean single-leaf taxonomy chapter. Broad **`Respiration` (`review:[B-13,B-02]`)** and **`Force and Motion` (`review:[P-02,P-01]`)** remain unchanged, as do legacy `Dynamics`/`Kinematics`; no old row was promoted to inflate coverage. Queue `2026-12-11.t5-batch4` has **18 tasks = 12 shipped (+367 MCQs,+66 cards), 4 ready, 2 blocked**, including `q-mcat-batch5-own-unit-depth-mcq` for the final **48 originals + 48 autopsies** (`B-13,P-02,P-09,P-16`).

**4. Canonical artifacts and gates.** Reconciler **34,227 proposals / 156 SHAs**; sorter **24,195 items / 28 SHAs**; readiness **1,673/1,673**, **61/61** units with ≥1 original, **8/8** keyed public topicals, **12,191** rights-held unchanged. Registry, reconciler, sorter, queue, readiness and freshness checks pass; `tsc --noEmit` and touched-file ESLint are clean; `npm test` **233/233**. Timestamp-only `content/_index.json` churn was reverted. Combined Batch-4/5 production build + browser smoke remains queued after Batch 5. Zero visibility grants, Supabase/Drive writes, migrations, pushes or deploys.

## 2026-12-11 (turn 7) — Batch 3 adds 60 original MCQs & 60 autopsies; all 112 held clearance candidates receive SHA-pinned academic review

**Why.** Continue growing defensible playable supply without treating a `founder` source label as republication clearance. Batch 3 deepens five more exact-`map/high` units with original writing, while a second read-only stage manually reviews every otherwise-clean held candidate for actual chapter fit, stem/option condition and key defensibility.

**1. Batch `t5-batch3-depth` — 60 original MCQs + 60 per-option autopsies.**
- Mounted `lib/mdcat-own-depth-b3-questions.ts` (`MDCAT_OWN_DEPTH_B3_QUESTIONS`) and `lib/batch3-own-depth-autopsies.ts` (`BATCH3_OWN_DEPTH_AUTOPSIES`) additively into the MDCAT bank and `DISTRACTOR_AUTOPSIES`: **B-14 Digestion**, **C-12 Transition Elements**, **C-13 Fundamental Principles of Organic Chemistry**, **C-15 Alkyl Halides** and **C-16 Alcohols and Phenols**, 12 each. Every unit was previously shared-only with 2 BFAP items and is now **12 own + 2 shared = 14 playable**.
- All items are no-calculator, scenario/mechanism-focused originals with worked explanations, **3A/3B/3C/3D per unit** (15 per key overall) and difficulty mix **13 easy / 32 medium / 15 hard**. `auditMcqBatch` against the live MDCAT + BFAP + NUMS-2025 recall corpus reports **0 errors**; chapter accounting reports **0 collapsed twins touching Batch 3**.
- Added a dedicated `C-13` taxonomy chapter in `lib/mdcat-topics.ts` (separate from broad `Organic Chemistry`) after live chapter accounting exposed the missing exact-unit owner. Batch-3 queue, readiness, reconciler/sorter watchlists and permanent tests are wired; `C-12/C-13/C-15/C-16` now sort as `first_party_signed_in_only`, while `B-14` correctly retains the higher-precedence `rights_held_option_supply` class alongside its 12 own originals.

**2. Live first-party supply and canonical read-only artifacts.**
- `MDCAT_QUESTIONS` **1,136 → 1,196**; complete keyed MDCAT + BFAP originals **1,553 → 1,613/1,613**; unique explained first-party originals **1,665 → 1,725** (1,735 input rows including 10 incomplete/unkeyed non-supply rows). Deduped playable unions: **MDCAT 1,369** (1,194 own + 175 shared), **NUMS Paper-I 1,038** shared, **HEC Pre-Medical 1,387** (414 own + 973 shared). Autopsies **249 → 309**.
- PMDC-2025 coverage remains **61/61** units with ≥1 playable original; **MDCAT-own coverage 47 → 52/61** and shared-only science units **14 → 9**: `B-01,B-06,B-11,B-13,C-01,C-18,P-02,P-09,P-16`. NUMS TOS stays **48/48** non-empty.
- Reconciler **34,167** proposals / **155** watched input SHAs unchanged; sorter **24,135** items / **27** watched input SHAs unchanged (Commit E's canonical sorter was 26 SHAs; the earlier “29” note was a documentation miscount). Queue **17 tasks = 11 shipped (+307 MCQs, +66 cards), 4 ready, 2 blocked**. Batch 4 is planned for `B-01,B-06,B-11,C-01,C-18`, then `P-09/P-16` and mapping decisions for `B-13/P-02`. Static `mdcat-chapter-crosswalk.json` and `nums-2026-content-areas.json` need no bank-count regeneration; the 61-unit/109-label registry `--check` and freshness crosswalk validation pass.

**3. Durable academic review of all 112 founder-labelled text-placed candidates.**
- `data/question-bank/held-founder-candidate-review.json` pins every candidate by ID + live SHA-16 and records chapter verdict, content verdict, issue flags and academic note. `scripts/review-held-clearance-candidates.mjs` (+3 tests in `npm test`) deterministically generates metadata-only `audits/held-founder-candidate-corroboration.{json,md}`; `--check` verifies conservation, current held-only status, live fingerprints, valid placements and byte freshness. Unknown/grant-like fields, policy tampering and any source-text/key edit fail closed and require re-review.
- **Chapter fit:** **72 corroborated / 34 mismatch / 6 ambiguous**. **Content condition:** **29 key/options reviewed / 48 repair required / 26 key adjudication required / 9 malformed reject-or-rewrite**. Only **18** are ready to enter the *founder-attestation gate* in their current unit; **11** more have sound stem/key/options but need a clean remap; **83** need repair, explicit key adjudication or reconstruction/discard. Current-unit ready counts are `B-02` 1/11, `B-03` 8/34, `B-04` 1/20, `B-05` 2/12, `B-09` 3/8, `B-10` 3/22, `B-15` 0/5; **0/112** currently has a ≥40-character worked explanation.
- Automated structural/OCR/text-independence candidacy was not treated as editorial fitness: the review caught wrong-unit placements, glued/fused extractions, non-universal statements and wrong/ambiguous keys. Conflicted rows have **no suggested replacement key** and are never silently re-keyed.
- **Visibility granted: 0.** The source label itself says “mixed past-paper compilation,” so even the 18 + 11 clean rows still require written per-source authorship attestation (or evidence-backed tag correction), worked explanations, per-option autopsies and explicit `public-topicals-manifest.json` approval. Third-party textual matches and outside-labelled rows still require a publisher licence or evidence-backed source-tag correction; editing values/wording never clears copied text.

**Gates (turn 7):** `tsc --noEmit` 0 · full `npm run lint` **0 errors** (51 pre-existing warnings) · `npm test` **232/232** · PMDC registry, reconciler, sorter, `content:verify`, `readiness:check`, `freshness:check`, `CLEARANCE_CHECK_OK` and `CORROBORATION_CHECK_OK` all pass · offline production `next build --webpack` **81/81** (both host-config-absent and non-routable smoke-config builds) · Chromium **`SMOKE_B3_OK checks=1256 batch3Questions=60 autopsiesExercised=60`** at 1440/390, including every question in all five 14-item chapter runs, wrong-pick reveals, all three wrong-option rationales + rule for all 60 Batch-3 items, honest 0/14 results, live counts, held slug 404/sitemap exclusion and 0 overflow/non-env browser errors. Interactive smoke used only a non-routable `.invalid` Supabase placeholder to satisfy the intentional build-time config guard; no real project or database write was used. Zero visibility grants, Supabase writes/migrations, pushes or deploys.

## 2026-12-11 (turn 6 / Commit E) — Held-bank clearance audit + Batch 2 adds 60 original MCQs & 60 autopsies to the thinnest chapters

**Why.** The founder asked to grow the public bank and asserted ownership over held material. Rather than bulk-flipping 12,191 held rows public (6,260 unkeyed; third-party-tagged buckets; 10k+ unverified unit proposals) or value-editing copied stems (derivative copying, barred by the 2026-11-28 rights policy), two concrete, auditable growth tracks shipped together: (1) a read-only clearance audit that tells the founder exactly which held rows can legitimately be released under per-source attestation, and (2) **Batch 2** — 60 brand-new original MCQs + 60 per-option autopsies into the five thinnest `map/high` units.

**1. Read-only clearance audit (`scripts/audit-held-rights-clearance.mjs`, `--check`, 3/3 tests wired into `npm test`).**
- Evaluates all **12,191** held imported rows with `structuralReview` (4 complete options, valid A–D key pointing at a non-empty option, OCR/control-character cleanliness, no glued fifth option/inline fragment, exact `map` PMDC unit, paper-set vs unit chapter, ingest text-placement flag) and cross-origin textual-independence checks against every third-party-tagged bucket (`mcq-universe`, `pyq-extraction`, `question-bank-keyed`, `keyed-collection`, `practice-unkeyed`, etc.).
- Copy-evasion hardened after a synthetic fixture exposed that changing two number-words dropped token Jaccard to ~0.71: detection now combines exact `stemKey`, exact/shuffled `optionSetKey`/`exactContentKey`, **number-neutral stem equality** (`numericNeutralStemKey`: digits + English number/quantity words → `#`, requiring ≥6 substantive content tokens) and rare-token-blocked Jaccard ≥ **0.80** (aligned with `auditMcqBatch`). A value-tweaked copy fixture MUST classify `matches_third_party_text` (`matchKind: "value_tweaked_stem"`), never a clearance candidate.
- **Real findings** (`data/question-bank/audits/held-rights-clearance.{json,md}`, IDs/SHA-16/scores only — zero stems/options, zero `PUBLIC_*` grants, 8 input SHAs verified unchanged): of **1,090** `founder`-labelled rows: **0** flag-free eligible, **112** `candidate_needs_chapter_label_corroboration` (otherwise complete + keyed + clean + exact-unit + textually independent; sole flag is ingest `chapter placed from the question text`), **93** `matches_third_party_text` (83 → 93 after number-neutral matching caught 10 value-edited twins), and **885** hard-blocked (854 paper-set provenance, 258 missing/invalid key, 80 incomplete options, 3 legacy, 1 OCR; flags overlap). Third-party-tagged buckets remain `third_party_tagged_requires_licence_or_tag_correction` regardless of structural cleanliness (e.g. `mcq-universe` 1,360 structurally clean but rights-held).

**2. Batch `t5-batch2-depth` — 60 original MCQs (`lib/mdcat-own-depth-questions.ts`, mounted additively into `MDCAT_QUESTIONS`) + 60 autopsies (`lib/batch2-own-depth-autopsies.ts`).**
- Five thinnest exact-`map/high` units × 12 items, each **3A/3B/3C/3D**: **B-12 Immunity** (was 1 shared), **P-15 Atomic Spectra** (1), **B-07 Evolution** (2), **P-14 Dawn of Modern Physics** (2), **B-16 Biotechnology** (2). Scenario/mechanism/quantitative items verified against deep notes with OCR-trap corrections (skipped u15's wrong "Fe³⁺ = 5 electrons removed" bullet; avoided existing Lamarck ×2, Lyman-series, plasma-cell, pSC101/pBR322 and basic-photoelectric twins).
- Two authoring errors caught by gates before commit and fixed: `bio-b12-01` key A→B caught by the per-unit key-balance assertion; `phy-p14-12` correct pair-production statement sat in option D while keyed A → swapped A↔D and fixed autopsy letters, then all **60 keyed option texts** were printed and human-reviewed line by line. `auditMcqBatch` over all 60 vs full corpus → **0 errors**; `getExamChapterData()` collapsed pairs touching Batch 2 → **0**.
- **Autopsies 189 → 249** (`distractor-autopsies.test.ts` validates all 60 new entries: exact 3 non-key letters, distinct `why` ≥25, `counter` ≥20, `rule` ≥20).

**3. Live supply & audits after Batch 2.**
- `MDCAT_QUESTIONS` **1,076 → 1,136**; complete keyed MDCAT+BFAP originals **1,553/1,553**; unique explained first-party originals **1,605 → 1,665** (1,675 input rows incl. 10 incomplete/unkeyed). Deduped playable unions: **MDCAT 1,249 → 1,309** (1,134 own + 175 shared), **NUMS Paper-I 930 → 978** shared, **HEC Pre-Medical 1,267 → 1,327** (414 own + 913 shared).
- PMDC-2025 coverage: **61/61** units ≥1 playable original (0 zero-original), **MDCAT-own units 42 → 47/61**, shared-only science units **19 → 14**. NUMS TOS stays **48/48** non-empty.
- Reconciler **34,107** proposals / **154** watched SHAs unchanged; sorter **24,075** items / **26** watched SHAs unchanged; queue `2026-12-11.t5-batch2`: **16 tasks = 10 shipped (+247 queue MCQs = 40 T3 + 147 B1 + 60 B2; +66 cards), 4 `ready_to_author` (incl. new `q-mcat-batch3-own-unit-depth-mcq`), 2 `blocked_external`**. Readiness/freshness/content/clearance `--check` all pass.
- Environment note: sandbox snapshots drop `node_modules` and `/tmp` between turns — restored via `npm ci`, recreated `/tmp/font-mock/responses.cjs` (URL-agnostic Proxy CSS mock; `fetchFontFile` returns `Buffer.from(url)` offline) and `/tmp/browser-check` + `/tmp/al2023/lib/lib` from `@sparticuz/chromium`'s bundled `al2023.tar.br`.

**Repository continuity note (2026-12-11):** between turns the Arena sandbox re-cloned `agma668/mdcatprep` from origin (`HEAD` reset to base `5d6f0e7`; `node_modules` and `/tmp` were also recreated). Because Turns 1–5 commits (`5bd87e8`, `ce3856c`, `3a0d4e7`, `45a51a1`, `4a7f431`) had never been pushed under the push hold, their Git objects were not in the fresh clone — but every file change survived in the restored worktree. The entire cumulative Turns 1–6 tree (188 paths) was re-verified (`npm test` 228/228, all audits, 81/81 build, 58-check smoke) and committed as ONE consolidated commit on `arena/30f5b4fe-mdcatprep`; the hashes above are retained as session history references only.

**Gates (E):** `tsc --noEmit` 0 · touched `eslint` 0 errors · `npm test` **228/228** · `content:verify` + reconciler/sorter `--check` + `readiness:check` (`originals=1553/1553 mdcatUnits=61/61 numsShared=978 autopsies=249`) + `freshness:check` + `CLEARANCE_CHECK_OK` all pass · offline `next build --webpack` **81/81** exit 0 · Chromium **`SMOKE_T5_E_OK checks=58`** (1440 & 390; live counts 1,665 / 1,309 / 978 / 1,327; readiness 47 own & 249 autopsies; held slug 404 & out of sitemap; 0 overflow; 0 non-env console errors). Zero Supabase writes, migrations, pushes or deploys.

## 2026-12-11 (turn 5) — Founder-decision hardening (A–C) + Batch 1 closes every zero-original PMDC unit & NUMS TOS row (D)

**Commits on `arena/30f5b4fe-mdcatprep`:** A `ce3856c` (question API auth/role gate, verified-admin keys, fail-closed offline pack ≤200 explained `mdcat:` originals, removal of 900-floor / 2,000-corpus / non-profit claims) → B `3a0d4e7` (official-blueprint original mocks: `pmdc-180` 180Q / 210m 81·45·36·9·9, `nums-150` Paper-I 150Q / 165m 55·40·40·15, public `/practice/sample` 10Q / 12m 4·2·2·1·1, custom `full` / `bio-heavy` / `quick`; key + `twinSignature` dedup; no negative marking) → C `45a51a1` (default-deny `public-topicals-manifest.json` gate: **8 public + 12,191 rights-held (5,931 keyed) + 0 quality-held + 4,448 excluded = 16,647**; honest first-party counts; readiness public-vs-held breakdown; 2026 PMDC 210-min & NUMS 165+15m copy; rebuilt `/syllabus`; held topical slugs hard-404 with `dynamicParams = false`; `/api/questions` auth-lookup 503 fail-closed, offline-sync guards, Nav/Footer/CTA cleanup & light `/syllabus` heading contrast fix) → D (Batch 1 + audit public-gate alignment).

**Stage D1 — curriculum & National-MDCAT LR placement seam.**
- `scripts/build-pmdc-2025-units.mjs` → `pmdc-2025-units.json` (**61 units / 109 labels**, `--check` byte-equal): `Chemistry / Liquids → C-04` is now `map/high` (`title_status` stays `inferred_from_outcomes`; `topicalChapterForUnit("chemistry","C-04")` stays `null`, so no public drill link is invented); `Critical Thinking → LR-01` and `Course of Action → LR-05` are `review/set/medium` while generic LR labels remain unmapped/`low`.
- `lib/lr-themes.ts` centralises `LR_TOPIC_TO_THEME`, `LR_KEY_THEME_OVERRIDES` and `NUMS_TOS_LR_THEME_TITLE_TO_UNIT` (read via `readFileSync` from `nums-2026-content-areas.json`) so `lib/exam-chapters.ts`, `lib/mdcat-topics.ts` (`Critical Thinking` & `Course of Action` leaves) and `scripts/content-batch-runner.mjs` share one placement rule. LR is **National-MDCAT-only** (excluded from NUMS Paper-I TOS); the queue gate requires `placement: "national_mdcat_lr_theme"` + verbatim NUMS-2026 TOS §6 theme title + `lrThemeUnitFor` agreement + PMDC `review:<unitId>`, with negative tests for wrong theme title, wrong unit and missing placement. LR items are never described as verbatim PMDC sub-headings (all 9 Eng/LR titles stay `scope_only_pending_pdf_transcription`).

**Stage D2 — 147 new original MCQs + 147 per-option distractor autopsies (0 existing question edits).**
- **Chemistry (+84)** in `lib/chemistry-gap-questions.ts` spread at the end of `lib/chemistry-questions.ts`: `C-03` Gases, `C-04` Liquids, `C-05` Solids, `C-07` Reaction Kinetics, `C-17` Aldehydes & Ketones, `C-19` Macromolecules, `C-20` Industrial Chemistry — 12 each, **3A/3B/3C/3D** per unit. Checked against deep notes with OCR-trap corrections (e.g. u17's reversed methanol/formaldehyde reduction note was not copied; `chem-c17-02` rewritten as `CCl₃CHO` vs propanone hydration after near-dupe gate flagged generic reactivity-order phrasing against `nums2025-solved-74`).
- **Physics (+60)** appended to `lib/physics-gap-questions.ts` (now **100** rows): `P-04` Rotational & Circular Motion ×12 (3 each), `P-08` Electrostatics & Capacitance ×16 (4 each), `P-11` Electromagnetic Induction ×12 (3 each), `P-13` Electronics ×20 (5 each; PN/diodes, half- & full-wave rectification, smoothing, Zener, LED/photodiode, doping, BJT, op-amp, logic/De Morgan — bled X-ray/optics/Torricelli note text excluded). `phy-p08-09` rewritten as a concrete 12 V battery-held 1→2 mm gap scenario (E and U both halve) after near-dupe gate flagged generic ½QV phrasing against `f3e4d5c6-…`.
- **Logical Reasoning (+3)** in `lib/lr-gap-questions.ts` spread into `lib/mdcat.ts`: `LR-01` Critical Thinking +2 (`lr-b1-t01-01` SMS clinic referral assumption [A], `lr-b1-t01-02` shortlist ⇒ document-check contrapositive [C]) → LR-01 own 4 (1 per key); `LR-05` Course of Action +1 (`lr-b1-t05-01` split report pickup from paid registration [C]) → LR-05 own 2.
- **Autopsies 42 → 189:** `lib/batch1-gap-autopsies.ts` (`BATCH1_GAP_AUTOPSIES`, 147 entries) spread into `DISTRACTOR_AUTOPSIES`. Every entry autopsies exactly the 3 non-key letters with distinct `why` (≥25 chars), decisive `counter` (≥20) and `rule` (≥20); `distractor-autopsies.test.ts` verifies all 100 Physics-gap + 84 Chemistry-gap + 3 LR rows.
- **Live supply after Batch 1:** `MDCAT_QUESTIONS` **929 → 1,076**; original bank pairs **1,493/1,493 complete & keyed**; unique explained first-party originals across all banks **1,458 → 1,605** (1,615 input rows incl. 10 incomplete/unkeyed). Playable deduped unions: **MDCAT 1,102 → 1,249** (1,074 own + 175 shared; 2 re-lettered own pairs collapsed in-run), **NUMS Paper-I 798 → 930** shared, **HEC Pre-Med 1,123 → 1,267** (414 own + 853 shared). **All 61/61 PMDC-2025 units now have ≥1 playable original (0 zero-original units; 42 MDCAT-own)** and **all 48/48 NUMS TOS rows are non-empty**. Remaining thin slice: 19 science units carried only by 1–4 shared BFAP twins (`B-12` & `P-15` at 1 each) queued as `q-mcat-batch2-own-unit-depth-mcq`.

**Stage D3 — reconciler ↔ sorter public-gate alignment & transitive input hashing.**
- Fixed a latent Commit-C drift caught when re-running the sorter: `reconcile-tracked-questions.mjs` kept pre-hold `vis`/`rights` fields (readiness prints raw `PUBLIC_SET_KEYED` occurrences) and now also records canonical `publicGate` via `classifyTopicalRowForPublic` (`runtime.byPublicGate`: 8 `approved_public` / 12,191 `held_unclear_rights` / 4,448 `excluded_unclassified`). Per-unit matrix separates manifest-cleared `runtimeExactChapterRows` / `runtimeReviewPrimaryRows` from pre-hold `runtimeLabelled*` and `runtimeRightsHeld*` counts.
- `propose-pmdc-item-units.mjs` gates `m.public.*` counters to `publicGate === "approved_public"`, adds `m.held.*` (`labelled*`, `rightsHeld*`), cross-checks BOTH public-to-public and pre-hold label conservation (**4 public exact + 7,609 rights-held exact = 7,613 labelled exact = `bucketByTier.public_exact_chapter.chapter_label`**), and adds a **Held exact** column to `data/question-bank/audits/pmdc-unit-coverage-gaps.md` with explicit default-deny column definitions. Gap classes now honestly show `exact_public_drill: 3`, `first_party_signed_in_only: 15`, `rights_held_option_supply: 25`, `optionless_stems_only: 6`, `broad_grouping_plus_rights_held_unit_supply: 2`, `supply_already_in_other_buckets_or_conflict: 1`, `scope_only_pending_pdf: 9`.
- Transitive first-party inputs (`past-paper-bank.ts`, `chemistry-questions.ts`, `chemistry-gap-questions.ts`, `physics-questions.ts`, `lr-gap-questions.ts`, `pmdc-curriculum.ts`, `public-topicals-core.ts`, `public-topicals-manifest.json`, etc.) added to read-only SHA watchlists: reconciler **34,047 proposals / 153 SHAs unchanged**; sorter **24,015 items / 28 SHAs unchanged** (held-out `targetMet: true` in all sciences: Bio 52.11% cov / 87.25% acc, Chem 53.63% / 85.35%, Phys 37.60% / 88.41%).
- `content-queue.json` → `2026-12-11.t5-batch1`: **15 tasks = 9 shipped (+187 queue MCQs = 40 T3 + 147 Batch-1; +66 cards), 4 `ready_to_author`, 2 `blocked_external`**. `exam-readiness.ts` & `app/syllabus/readiness/page.tsx` now show live PMDC/NUMS mocks, dynamic bank totals (`1,076 + 417`), 189 autopsies and accurate blockers; `/api/questions` without Supabase env fails closed 503 `no-store` with zero `question_text` leakage; out-of-season `SummerCampNotification` modal is default-off (`NEXT_PUBLIC_SUMMER_CAMP_ACTIVE === "true"`), with readable text tokens + Escape dismissal if ever enabled.

**Gates (D):** `tsc --noEmit` 0 · `eslint` 0 errors on all touched files · `npm test` **224/224** · `content:verify` / reconciler `--check` / sorter `--check` / `readiness:write` + `readiness:check` (`originals=1493/1493 mdcatUnits=61/61 numsShared=930 public=8/8 rightsHeld=12191 autopsies=189`) / `freshness:check` all pass · offline `next build --webpack` exit 0 · live Chromium **`SMOKE_T5_D_OK checks=68`** at 1440 & 390 (counts 1,605 / 1,249 / 930 / 1,267; readiness 61/61 & 189; `/topicals/chemistry/liquids` 404 & absent from sitemap; `/notes/chemistry` 0 dead topical links & all emitted topical links 200; 0 overflow; 0 non-env console errors). Notes ↔ topical link audit: 5 unit drill links (`B-02`, `C-10`, `P-02`, `P-07`, `P-10`), all inside the 8 cleared rows.

**Boundaries preserved:** zero Supabase writes, migrations, seed runs, pushes or deploys; `public.questions` untouched; UHS-2025 official 180-item sitting and historical PMDC map kept separate; all third-party/founder-compilation rows stay quarantined. Next: first-party-only ingestion dry-run → isolated staging proof + RLS & cross-exam negative tests → **pause for explicit founder go before any production write**; 10/10 release gate + founder approval before domain/Vercel promotion.

## 2026-12-10 (turn 4) — Cross-exam Test → Subject → Chapter practice, durable Start/Resume, flashcard track grouping, public `/syllabus/readiness` + CI freshness gate, and 40 new per-option autopsies

**Why one pass.** MDCAT, NUMS-2026 Paper-I and HEC's BFAP Pre-Medical paper share much of FSc Biology/Chemistry/Physics, but they are not the same syllabus or paper. Previously each surface filtered decks and questions by loose test tags, closing a tab lost a chapter run (`sessionStorage` only), and no single page separated complete-and-keyed items from exact-unit-sorted, broader-sorted, unkeyed, withheld and rights-held supply. This turn builds one cross-exam chapter engine, one durable on-device resume store, one readiness builder feeding both the public page and a CI-checked snapshot, and per-option distractor autopsies for all 40 turn-3 P-01/P-12 originals — while keeping domain purchase/cut-over gated behind MDCAT-first completion, the 10/10 release gate and explicit founder approval.

**1. Official-scope cross-exam engine (`lib/exam-overlap.ts`, `lib/exam-chapters-core.ts`, `lib/exam-chapters.ts`, `data/question-bank/nums-2026-content-areas.json`).**
- Extracted NUMS's official MDCAT-2026 TOS PDF (read-only `pypdf` under `/tmp`; SHA-256 pinned in `NUMS_TOS_SOURCE`; optional on-disk PDF hash check in CI when the founder-held file is present) into **51 listed content areas** (13 Bio / 19 Chem / 13 Phys / 6 Eng) → **48 chapter rows** (NE-03–05 taught under NE-02), with explicit exclusions of PMDC-only material (`B-16`, `C-20`, `P-05`, `P-12`, `E-03`, prerequisite `P-01`, and National-MDCAT-only `LR-01..06`). Paper-I truth: 150 MCQs (55/40/40/15) in 165 min, no negative marking, 55% MBBS / 50% BDS pass; Paper-II is 50 MCQs / 15 min with an officially blank content page (3 orientation items bundled, never sold as a 50-item simulator).
- Track ids are `mdcat | nums | bfap` (display **HEC Pre-Medical**; stored choice `'HEC USAT-M'` preserved; standard USAT-M stays `coming_soon`). `resolveTrackChoice` accepts `mdcat`, board aliases (UHS/SZABMU/ETEA/BUMHS/Shifa), `nums`, `bfap`, `usat`, `hec-pre-med`. BFAP science maps via topic rules + **26 stem-verified key overrides**; Quant (129) & Verbal (111) live in named `bfap-group:` sections (`shared_fsc_core`, never standard USAT-M).
- Twin dedup collapses only true re-lettered/re-keyed twins (short or option-carried stems also require identical sorted option signatures; explicit numbers never collapse); reworded same-stem variants stay and are reported separately. All 1,346 originals (929 MDCAT + 417 BFAP) are complete & keyed; 60 HEC scan transcriptions and NUMS-2025 recall (80 items, 6 source key disagreements) stay in separate labelled sets.
- Live deduped playable unions: **MDCAT 1,102** (927 own + 175 shared across 71/79 rows; 53/61 official PMDC units have originals), **NUMS 798 shared** across 42/48 rows (6 empty: `NC-07`, `NC-17`, `NC-19`, `NP-03`, `NP-06`, `NP-09`), **HEC Pre-Med 1,123** (414 own + 709 shared across 75/83 rows). Overlapping buckets are never summed as unique questions.

**2. Durable Start / Resume (`lib/chapter-resume-core.ts`, `lib/chapter-resume.ts`, `lib/quiz-session.ts`, `components/practice/PracticeSession.tsx`, `app/practice/session/page.tsx`).**
- v1 `localStorage` records (`med-prep:chapter-run:v1:<encodeURIComponent(runId)>` + MRU-60 index) validate exact `runId`, ordered-key fingerprint (`v1-<fnv1a36>-<total>`), `total`, in-range index, A–D answers and relative `/` hrefs; cross-tab sync via `storage` + custom event, consumed with `useSyncExternalStore` cached snapshots (no hydration mismatch, no `set-state-in-effect`).
- Browser smoke caught **two real gate bugs** before commit: (a) `showGate` originally excluded `run.startFresh`, so `?start=1` with saved progress silently mounted Q1 and would overwrite saved answers on the next pick; (b) removing that guard alone let a brand-new run's **own first save** flip `hasProgress` and bounce the active player into its own gate. Fixed via pure `shouldShowResumeGate` (`activeSession` latch set on this mount's first change/restart): plain reload & `?start=1` with saved answers both gate non-destructively (record verified byte-identical after leaving `?start=1` untouched), `?start=1` shows an explicit amber confirmation with primary **Start from beginning**, `?resume=1` resumes directly across tab close/reopen, and explicit reset clears answers with a notice. Full chapter runs show a next-playable-chapter CTA; unknown `chapter`/`group`/`set` and 0-item NUMS rows stop honestly.
- Screenshot review caught a **light-mode contrast bug**: `/practice/session` used `glass-tile-glow` + `text-white` outside `.dark-surface`, rendering white-on-ivory under `[data-mode="light"]`. Scoped both `<main>`s, loading, gate, and `PracticeSessionBody` (also covering `OfflinePractice`) to `dark-surface`; smoke now asserts gate title contrast **≥ 7:1**. `FeedbackWidgetMount` hides the FAB below `md` on `/practice/session` so it cannot collide with the bottom-centre `StudyTools` dock or Next/Finish; `lib/exam-tools.ts` labels the `usat` toolkit **HEC Pre-Medical**.

**3. Shared Test → Subject → Chapter browser & flashcards.**
- `components/practice/ExamChapterBrowser.tsx` powers new public **`/practice`** (`?exam` / `?college` / `?subject`, MDCAT board chips, Continue-where-you-left-off strip, filters incl. `In progress`, own/shared counts, twin notes, separate `Public drill: N Qs (K keyed · exact unit | broader chapter)` links deduped by href, notes & deck links, NUMS 51→48 explainer + recall set + 7 exclusions) and rewritten **`/dashboard/practice`** (`PracticeClient.tsx` + `UsatPaperPanel.tsx`). Legacy `[subject]/`, `blueprint/`, `passage/`, `quiz/` remain untouched and working.
- `lib/flashcards/deck-chapters.ts` groups all 16 decks / 409 provenance-tagged cards by Test → Subject → Chapter: MDCAT 14 decks / 337 cards; NUMS 13 / 313 (5 shared decks badged `Partial NUMS fit`, `physics-vectors-ac` held back with reason); HEC Pre-Med 16 / 409 (`hec-pre-med-chem` MDCAT-eligible). Public & dashboard Flashcards pages now resolve `?exam=usat` / `?exam=hec-pre-med` aliases through `resolveTrackChoice` (previously only exact `?exam=bfap` or `?college=` worked).

**4. Public `/syllabus/readiness` + automated freshness & CI gates.**
- `lib/exam-readiness.ts` (`server-only`) is the single builder behind **`/syllabus/readiness`** (Metadata/OG/Twitter/canonical, `Dataset` JSON-LD, 6 KPI cards, 9-row `readiness-row-*` table, per-track subject table, all-61 PMDC unit gap table with `Start →`, NUMS 6 empty rows / Paper-II note / 7 exclusions, BFAP boundaries card, `#mdcat` / `#nums` / `#hec-pre-med` / `#bfap` anchors, and the 5-step MDCAT-first → 10/10 gate → domain → launch sequence) and `scripts/build-readiness-report.mjs` → `data/question-bank/readiness-report.json` (`npm run readiness:check` fails on drift; snapshot parity also tested).
- Key audited figures: public topicals **5,939 keyed / 6,260 unkeyed** of 12,199 public rows (+4,448 withheld; 46 explained; 35 true same-set key conflicts; MCQUniverse & Haziq/ARK rights unresolved); sorter **13,666 deterministic** / **10,202** TF-IDF-or-abstained of **23,868** items (143 source SHAs & 18 sorter inputs unchanged; 20,931 rights-hold not promoted); past papers **25 sittings** (24 official, 1 memory-based; 12 with circulating key) with only **UHS-2025 Code D (180)** interactive as a full sitting; **42 autopsies**; `public.questions` still **0** published rows.
- `scripts/content-freshness-check.mjs` (`npm run freshness:check`, `--today YYYY-MM-DD`) hard-fails due `staleClaims` (verified failing on `--today 2027-04-15` for `mdcat-2027-unannounced`), warns on claims due ≤30d or `CONTENT_REVIEWED_ON` >45d, checks optional NUMS PDF SHA + `NUMS_CONTENT_AREAS.length===51` + readiness snapshot byte-equality. `lib/dated-claims.ts` marks `nums-2026-held` verified `2026-12-10` with the official TOS source. `.github/workflows/quality.yml` now runs `freshness:check`, `content:verify`, reconciler `--check` and sorter `--check` after `tsc`; new `.github/workflows/content-freshness.yml` runs read-only weekly (`17 6 * * 1`, Node 24, pinned actions, `contents: read`).
- `/syllabus/nums` (`CHECKED_ON="2026-12-10"`, 51→48 rule, NUMS browser + readiness cards, honest 3-item Paper-II copy) and `/syllabus/mdcat` cross-link the new surfaces; `EXAM-READINESS-MATRIX.md` NUMS row + 2026-12-10 addendum replace the stale "TOS PDF could not be fetched" note. Navbar `Practice` → `/practice`; `lib/seo-pages.ts` adds `/practice` (0.9) & `/syllabus/readiness` (0.7); `app/robots.ts` disallows `/practice/session`.

**5. Step G — 40 item-specific distractor autopsies (`lib/physics-gap-autopsies.ts`, merged in `lib/distractor-autopsies.ts`).**
- Every `phy-p01-01..20` and `phy-p12-01..20` wrong option now carries its own trap diagnosis + one-line counter + exam rule (no question row, key or option order changed). `lib/distractor-autopsies.test.ts` enforces real bundled keys, exact 3-wrong-letter coverage (never autopsying the keyed option), non-duplicated `why`/`counter`/`rule` minimums across all **42** autopsies; Chromium verified live `Trap Reasons` reveal on `phy-p01-01` (picked B) and `phy-p12-01` (picked C).

**Verification (all local, offline prod build, zero DB writes / migrations / deploys).**
- `./node_modules/.bin/tsc --noEmit` **0 errors** · `npm run lint` **0 errors** (57 pre-existing script warnings; touched files 0/0) · `npm test` **202/202 PASS** (added `exam-chapters` 12, `chapter-resume` 7, `exam-readiness` 2, `distractor-autopsies` 2 + deck-fit test).
- `content:verify`, `freshness:check`, `readiness:check`, `reconcile-tracked-questions.mjs --check` (33,900 / 143 SHAs), `propose-pmdc-item-units.mjs --check` (23,868 / 18 inputs), `content-batch-runner.mjs --check` all **exit 0**; `content/_index.json` timestamp-only churn reverted (no `content/` diff).
- `next build --webpack` (mocked Google Fonts + placeholder Supabase env) **exit 0, 130/130 static pages**; sitemap **101** unique URLs including `/practice` & `/syllabus/readiness`, excluding `/practice/session`.
- Production `next start` on `:3100` under headless Chromium (`/tmp/browser-check/smoke-t4.mjs`, isolated profile, screenshots `/tmp/smoke-shots/t4/`): **`SMOKE_T4_ALL_OK checks=131`**, 0 non-env page/console errors, 0 horizontal overflow (≤2px) at 1440 / 390 / 360 across `/practice`, `/syllabus/readiness`, `/syllabus/nums`, `/syllabus/mdcat`, `/flashcards?exam=nums` and `P-01` session; reload gate, non-destructive `?start=1`, cross-tab close/reopen `?resume=1` with Q1 answer locked, explicit reset, full `P-02` → `P-03` CTA, `LR-06` completion, invalid chapter/group & empty NUMS stops, BFAP Verbal colon-id run, flashcard track switches & NUMS hold-backs, mobile FAB hidden on session, StudyTools dock clear of Next, calculator `6×8=48` with exam-ban note, `robots.txt` & 101-URL sitemap all verified. Server stopped after smoke.
- **Still gated before public launch:** signed-in `/dashboard/practice` & `/dashboard/flashcards` visual pass with an approved account; MDCAT-first original gap authoring (8 zero-original PMDC units) + human TF-IDF/key-conflict sign-off; public topicals rights; verbatim PMDC PDF transcription for 9 Eng/LR headings + P-01/P-12 public supply; official 180-MCQ PMDC mock + reviewed `public.questions` ingestion; authenticated cross-device sync; 10/10 release gate + explicit founder approval before domain purchase/attach or Vercel cut-over (`edweb-nine.vercel.app` unchanged, pre-branch).

## 2026-12-10 (turn 3) — BFAP Pre-Medical moved under Medical without conflating USAT-M, working bundled quiz fallback, and a gated MDCAT → NUMS → HEC content queue with its first shipped batches

**Why these belong in one pass.** The founder asked two connected things: (1) send HEC's Balochistan & ex-FATA Pre-Medical scholarship test to the **Medical** section, and are the two HEC cards the same test written twice? (2) set up an automated workflow to write questions, sort them, and build flashcards from concepts and the question bank, focusing on MDCAT and NUMS plus HEC where possible. Inspection showed both halves of the HEC confusion were real at once: **officially they are two different HEC papers** — mainstream **USAT-M** runs **75 MCQs / 100 min** (Verbal 20 · Quant 25 · Phys 8 · Chem 8 · Bio 14) plus **two essays / 40 min** across six streams, whereas **BFAP Pre-Medical (Batch-IV)** runs **100 MCQs / 100 min** (Verbal 26 · Quant 32 · Phys 11 · Chem 11 · Bio 20), **50% pass, no essays** — but **our catalogue pointed both cards at the same 417-item `/usat/practice` BFAP bank** and put that 417 count on `hec-usat`. Meanwhile `TopicDrill` counted hand-written rows while `/dashboard/practice/quiz` read only `public.questions` (0 rows in `edweb`), landing every topic click on "No questions match your filters". And turn 2's gap audit proved **P-01 & P-12 had zero labelled supply anywhere**, so new original items had to enter without rewriting any existing row or pretending to be public topical chapters.

**1. HEC catalogue & surface coherence (stable IDs preserved).**
- `lib/prep-space-registry.ts`: `hec-bfap-scholarship-pre-medical` (slug `hec-bfap-scholarship`) moves to `category: "medical"` (`beta`; `mcq_practice`, `scaled_timed_mock`, `flashcards`, `concept_notes`; `/usat/practice`) and states the Batch-IV split + "not standard HEC USAT-M". Standard `hec-usat` (`coming_soon`, `capabilities: []`) now routes to `/notes/usat-m` as an honest structure guide instead of opening the BFAP drill. `app/exams/page.tsx` moves `PORTAL_BANK_COUNTS.usat` (**417**) onto BFAP; `ExamHubSelector` / `app/admin/prep-spaces/page.tsx` update group copy, guard empty groups, and drop two stale "Apex" strings to `MED Prep`. Applied SQL seed `supabase/migrations/20261113000000_prep_space_catalogue_seed.sql` and production DB were **not** touched (requires separate approval).
- `lib/exams-config.ts` + `app/portal/[exam]/page.tsx`: `/portal/usat` no longer calls itself "General, Arts & Commerce" with fabricated Arts/Commerce subtests; it lists BFAP Pre-Medical (live) + mainstream USAT structure guide (`Read the guide →` on guide subtests) and points its notes link to `/notes/usat-m`. NUST NET-Engineering's bogus `Chemistry / Computer Science` + `English & Intelligence` subjects were corrected to Math 50% / Physics 30% / English 20% (no Chemistry section).
- `app/usat/practice/page.tsx`: header/H1/footer name **HEC Balochistan & Ex-FATA Scholarship — Pre-Medical** and contrast it with mainstream USAT-M. Previous/Next were gated on `!examStarted`, trapping untimed visitors on Q1; navigation now always works untimed, with an explicit `Untimed / 60s · exam pace / 20s · speed sprint` selector (60s matches 100 min / 100 MCQs; 20s is labelled an optional faster drill). Verdict text uses `emerald-700`/`rose-700` in light mode with `dark:` variants; controls meet `min-h-11`.
- `lib/test-start.ts` (`/start/usat` BFAP copy + comparison CTA; `/start/nums` names NUMS's own annual syllabus, shared FSc core, 2024 official scan + labelled 2025 memory-based recall set — dropping "work the released papers"), `lib/usat-notes.ts` + `app/notes/usat-m/page.tsx` (both papers named in preamble, all five section headings and drill CTA), and `/flashcards` (`PublicFlashcardsClient`, `page.tsx` metadata, `json-ld.ts` FAQ) now distinguish shared PMDC-family decks from HEC Pre-Medical decks. HEC deck IDs/card IDs and `tests: ['HEC USAT-M']` stay unchanged for FSRS-history compatibility; `usat-m-27` replaces a prescriptive section-order claim with the verified Batch-IV blueprint fact.

**2. Signed-in `/dashboard/practice/quiz` bundled fallback (canonical DB still wins).** `lib/bundled-practice-core.ts` (pure FNV-1a seeded filter/rotate, limit clamp 1..50, deduped stable keys) + `lib/bundled-practice.ts` (`server-only` loader over `MDCAT_QUESTIONS` / `USAT_ELITE_BANK`): `quiz/page.tsx` tries `fetchAdaptiveQuestions` first and only when 0 canonical rows match serves complete, keyed bundled rows with `id: undefined` + stable `key`. `McqPlayer` accepts `poolKind: 'canonical' | 'bundled'` and routes bundled answers through `recordBundledAnswer(key, question_text, …)` → `recordAttemptByQuestionKey` (the same seam `PracticeSession` uses), queuing on-device until canonical rows exist while an honest banner says analytics sync is pending — never calling `recordAnswer` with a non-UUID key or fabricating DB ids. Unused `Link` import removed. `lib/bundled-practice.test.ts` (4 tests) covers filtering, determinism/day rotation, pool conservation, unkeyed/incomplete exclusion, every non-empty `MDCAT_TAXONOMY` leaf, and USAT separation.

**3. Repeatable in-repo content queue & gated batch runner (not a claimed daemon).** `data/question-bank/content-queue.json` + `scripts/content-batch-runner.mjs` + `data/question-bank/audits/content-batch-report.json` (deterministic, timestamp-free, SHA-pinned) with `npm run content:next` (read-only next work + crosswalk preview + explicit blockers) and `npm run content:verify` (`--check` byte freshness). Current queue: **11 tasks = 4 shipped · 5 ready_to_author · 2 blocked_external**, ordered MDCAT → NUMS → HEC. Gates enforced in code: unique non-colliding keys; 4 distinct non-empty options; A–D key; ≥40-char worked rationale (caught and fixed a 37-char rationale on `phy-p12-03`); per-slice key balance max−min ≤ 1; exact high-confidence PMDC crosswalk leaf; no `pastPaper` tag on originals; no banned third-party source marker; no exact or near-duplicate stem (Jaccard ≥ 0.80 or ≥ 90% containment on ≥3-token stems); stable prefixed card IDs; exact global front uniqueness + same-audience near-duplicate guard (Jaccard ≥ 0.78); complete card-level provenance in `data/flashcards/deck-provenance.json`; every `keyed_bank_item` citation must resolve to a complete A–D-keyed bundled row (`hecsch-*` scans and unkeyed rows hard-fail); `lib/mcat-*-notes.ts` deep auto-bullets are forbidden. `scripts/content-batch-runner.test.mjs` (5 tests) verifies real freshness + non-mutation, track ordering, positive balance/crosswalk, all negative paths, and HEC-vs-PMDC audience scoping.

**4. First shipped batches (+40 original MCQs, +66 flashcards).**
- **`t3-phys-p01-p12` (`lib/physics-gap-questions.ts`, mounted via spread in `lib/physics-questions.ts`):** 20 `phy-p01-*` (components, dot/cross products, i×j/j×i, resultants & triangle inequality, equilibrant, unit vector, displacement, torque/moment arm, both equilibrium conditions, couple, seesaw balance) + 20 `phy-p12-*` (RMS/peak, 50 Hz period, R/L/C phase, X_L & X_C formulas & scaling, RLC impedance & net phase, series resonance & f₀ scaling, power factor & choke-coil rationale). Every calculation verified no-calculator; **5 A / 5 B / 5 C / 5 D per unit**; 0 existing rows/keys/options touched; 0 stem collisions with the prior bank. `MDCAT_QUESTIONS` **889 → 929** (Physics 306 → 346); `/exams` PMDC MDCAT count updates automatically from the live seam.
- **Reconciler & sorter refresh:** `tracked-*` now **33,900** proposals (`handwritten.total` 929, `map` 472; **143** watched input SHAs unchanged; runtime 16,647 untouched; `content/_index.json` SHA re-verified). Sorter now covers **23,868** items (`first_party` 929; `leaf_label` 472) with `lib/physics-questions.ts` + `lib/physics-gap-questions.ts` added to its SHA guard (**18** watched inputs, `preservation.inputsVerifiedUnchanged: 18`, 0 mutations / 0 `PUBLIC_*` grants). 61-unit gap classes: **33** exact public drills, **4** rights-held, **3** broad+rights, **8** optionless-stems-only, **2** broad-only, **2 `first_party_signed_in_only` (P-01 & P-12 — `zero_labelled_supply` eliminated; public topicals count still 0)**, **9** Eng/LR scope-pending. Training on the new donors moves `abstain_unreliable_unit` **601 → 459**, `abstain_low_signal` 4,656 → **4,804**, `text_tfidf_proposal` 3,898 → **3,892** (all review-only). Held-out gates still `targetMet: true`: Bio `(0.05,0.03)` 52.11% / 87.25%; Chem `(0.05,0.05)` 53.35% / 85.55%; **Phys `(0.05,0.05)` 49.30% / 85.14%** (min kept P 0.60; P-11 & P-04 suppressed; P-14 now provisional 5/8 = 62.5%). **Honest donor-limit note:** P-12 holdout is provisional 3/4 (75% P & R); **P-01 holdout is provisional with 0/4 recall** (1 wrong prediction) — 20 items seed real unit supply and a trainable centroid, but P-01 needs broader donor phrasing before its text profile should be trusted for proposals.
- **`t3-flashcards-core` (`lib/flashcards/flashcards-gap-decks.ts`):** `physics-vectors-ac` (24: 22 keyed-batch-derived + 2 concept), `bio-bioenergetics-immunity` (24: 9 keyed + 15 concept across B-01/B-02/B-12/B-15/B-16 — shared with NUMS), and `hec-pre-med-chem` (18: 18 keyed + clean `usat-notes` §4, `tests: ['HEC USAT-M']`). Site total **343 → 409 cards across 13 → 16 decks** (319 PMDC-family + 90 HEC Pre-Medical); 0 same-audience prompt collisions.
- **`scripts/build-content-library.mjs` regenerated `content/`:** fixed two real generator bugs — per-test README flashcard counts used global `cardsWritten` (so `mdcat` claimed all 343 and `hec-usat-m` claimed `0 cards`; now computed per folder: **319** vs **90**), and shared-bank READMEs said NUMS "sits the same paper as MDCAT" (now states shared FSc medical core, distinct exam/own syllabus, unreconciled current NUMS & Paper-II spec, memory-based 2025 set, unkeyed HEC scan transcriptions).
- **Visual-review fix on `/flashcards`:** JSX joined `{totalCards} cards` into visible `409cards` — fixed with `{' '}` and now smoke-tested via rendered `innerText`. `FlashcardsClient.tsx` neutral `text-white` / `bg-white/[0.06]` / `border-white/10` / `ring-white/10` utilities were switched to `--color-text-primary` / `--srf-2` / `--srf-3` / `--line-2` so study cards also stay legible outside the public `.dark-surface` island.

**Checked.** `tsc --noEmit` clean; touched-file eslint **0 errors / 0 warnings** across all 33 touched source/script files; `npm test` **179/179 pass** (+4 bundled-practice, +5 content-batch-runner; registry 6/6, sorter 1/1 + 4/4, reconciler 13/13); `npm run content:verify`, `reconcile-tracked-questions.mjs --check` (33,900 / 143 SHAs) and `propose-pmdc-item-units.mjs --check` (23,868 / 18 SHAs) all pass. Offline-placeholder `NEXT_FONT_GOOGLE_MOCKED_RESPONSES=/tmp/font-mock/responses.cjs next build --webpack` → **128/128** static pages. Headless Chromium against `next start` → **`SMOKE_T3_ALL_OK checks=136`**: 10 routes × 4 viewports (1440/768/390/360) = **40 pairs / 80 grid checks, 0 horizontal overflow, 0 non-env console/page errors**; `/exams` section-scoped BFAP-under-Medical (417, practice link) vs standard USAT guide (no 417, `/notes/usat-m`); `/portal/usat`, `/start/usat`, `/start/nums`, `/portal/nust` copy; `/usat/practice` untimed Q1→Q2→Q1 + 60s & 20s clocks + Quantitative 129-item filter at **both 1440 & 390**; `/flashcards` 16 decks / 409 rendered spacing + guest study & flip of `phy-vac-01`; light-mode screenshots on `/exams`, `/usat/practice` (390) and `/flashcards`; `/dashboard/practice/quiz` auth gate intact (`→ /login`); **99/99 sitemap URLs 200**. All smoke servers stopped.

**Still open / honest limits.** Signed-in quiz UI behind approval-gated auth was verified by unit tests, build, `tsc` and auth-gate smoke rather than an authenticated browser session; canonical `public.questions` ingestion still awaits rights/conflict gates and approval. Next queued batches: P-13 Electronics MCQs, P-14..16 atomic/nuclear deck, C-03/C-05 MCQs (MDCAT/shared) → verified-key NUMS 2025 recall deck (NUMS official syllabus & Paper-II spec blocked externally) → BFAP Pre-Medical Bio/Phys decks (mainstream 75-MCQ + essay USAT workflow blocked until built separately). At 390px the global Feedback FAB and floating utility dock still overlap lower drill chrome, and the floating utility dock offers a calculator aid on no-calculator exam routes — tracked on the Design board. MDCAT remains **Beta — limited practice**; NUMS **Content in progress**; BFAP Pre-Medical **Beta**; standard HEC USAT **Coming soon (guide only)**.

## 2026-12-10 (turn 2) — Explainable item-level PMDC-2025 sorting proposals, 61-unit coverage truth, and honest topical drill runs

**Why sort at item level without moving anything.** Chapter labels leave 1,923 public `review`/`legacy` rows, 2,663 source-file paper/mixed-set rows and 4,448 withheld rows outside dedicated PMDC-2025 unit drills, and several units looked "covered" only because a broader multi-unit chapter named them as primary. Moving rows on uncalibrated text similarity would silently turn broad buckets into false unit drills; keeping them unexamined leaves founders blind to which units lack supply versus lack review. This pass adds a deterministic, read-only item sorter with held-out precision floors, publishes 61-unit coverage/gap truth, and makes topical browsing and guest runs state what each page and run actually contains. **0 rows were moved, rewritten, deleted, re-keyed or published; 0 DB writes; no `PUBLIC_*` grants; no optionless rows padded.**

**Taxonomy seam fixed once and reused.** `lib/mdcat-topics.ts` now gives C-01 (`Basic Concepts`) its single official leaf `Fundamental Concepts of Chemistry` instead of also owning `States of Matter`; the 17 hand-written gas/phase stems keep a pre-2025 `States of Matter` legacy chapter rather than inflating C-01, and English `Vocabulary` (with `Spelling`) resolves to E-02 `Grammar and lexis` as `combined` because E-01/E-02/E-03 remain `scope_only_pending_pdf_transcription`. `taxonomyChapterPlacement` / `resolveTaxonomyChapter` / `singleLeafTopicForMapping` / `taxonomyLeavesForUnit` / `taxonomyChapterForTopic` are now the shared seam for `TopicDrill.tsx`, `build-pmdc-2025-units.mjs`, `audit-mdcat-practice-bank.mjs` and `reconcile-tracked-questions.mjs`. Registry `--check` stays byte-identical (61 units / 107 labels); crosswalk stays 3,087 map / 426 review / 81 hold (inventory 3,087 / 507); canonical `tracked-*` was refreshed (**1,834** placement-proposal deltas: B-10 → Genetics 982, B-11 → Circulation 257, C-14 → Chemistry of Hydrocarbons 200, C-01 States of Matter → Fundamental Concepts 378, +17 hand-written → legacy States of Matter), still 33,860 proposals with 143 input SHAs unchanged.

**Calibrated, anti-leakage item sorter (`lib/pmdc-item-sort.ts` + `scripts/propose-pmdc-item-units.mjs`).** Across **23,828** science/Eng/LR/Math items (16,647 runtime + 3,594 KB + 2,698 structured + 889 hand-written; the other 10,032 reconciler rows stay in parse/rights queues), every item gets an ID/hash-only proposal in `data/question-bank/audits/pmdc-item-sort-proposals.jsonl`, summarised in `pmdc-item-sort-summary.json` and `pmdc-unit-coverage-gaps.md`. Labels stay first (`chapter_label` 13,192; hand-written `leaf_label` 432; `legacy_out_of_scope` 283; `scope_pending_pdf` 717; `excluded_non_question` 47). Text TF-IDF unit centroids are trained only on unanimous donor stems (external `kb`/`structured`/`first_party` donors kept separate from `runtimeMap` so runtime never verifies itself; multi-unit and runtime-vs-external conflict stems excluded), split by connected components (same-stem ∪ canonical near ≥0.85 ∪ cross-bucket near ≥0.90) into per-unit stratified 1-in-5 holdouts so near-duplicates never straddle train and test.
- **Calibration:** per-grid-point per-unit gates drop unreliable units (`n ≥ 3` and precision `< 0.60`), cap small/uncertain units (`n < 5` or precision `< 0.75`) at `low` confidence, and enforce an explicit `minScoreFloor: 0.05` so tiny threshold/margin points cannot win on precision by keeping almost nothing. All three sciences meet the 0.85 accuracy target on held-out data: **Biology** `(th 0.05, margin 0.03)` → **52.11% kept coverage / 87.25% kept accuracy** (min unit P 0.6818; 5 broad units suppressed: B-16, B-06, B-11, B-14, B-07); **Chemistry** `(0.05, 0.05)` → **53.35% / 85.55%** (min P 0.6667; C-07 10/21 and C-04 0/8 suppressed); **Physics** `(0.06, 0.03)` → **51.87% / 85.00%** (min P 0.6154; P-09, P-11, P-14, P-04 suppressed; P-01 & P-12 have no training profile).
- **Auxiliary-only profiles handled explicitly:** B-13 (Bioenergetics/respiration broad split) and P-02 (Force & Motion broad split) have 0 exact `map` donors, so their broad primary chapters supply train-only auxiliary profiles (121 and 346 docs) with `precision: null` instead of fake `0/N` holdout failures. Candidate-scoped broad chapters use normal `th` capped at `low`; subject-wide fallback requires `score ≥ 0.18` and `margin ≥ 0.12` (`auxiliaryAttraction: {}` in every final grid). Result: **112/115** Respiration rows and **302/365** Force & Motion rows receive proposals instead of being wrongly auto-suppressed everywhere.
- **Tiers & corroboration:** `text_tfidf_proposal` **3,898** (public `review` 829, public sets 1,244, withheld 1,326, public legacy 28, non-runtime 400, hand-written 71), `abstain_low_signal` **4,656**, `abstain_unreliable_unit` **601**, plus just **1** option-verified and **1** stem-unanimous Tier-2 transfer outside Tier 1 (confirming exact-stem transfer alone cannot sort the unlabelled tail). Across 7,356 Tier-1 rows with external donors: 2,982 option-verified agreements, 2,381 stem agreements, 49 same-set key mismatches, **6 runtime-vs-external unit disagreements** (`pipe-331408d5` B-03→B-10 central dogma, `acad-afe5eb0d` P-03→P-07 Carnot, `acadprac-f9434e2a` C-10→C-05, `acadprac-430c0db2` & `-ded0b887` C-11→C-01, `acadprac-8ea9ba48` P-03→P-08 — all kept at their stored unit at `low` confidence for human review), 16 donor-conflict rows (Lenz P-10/P-11; inertia P-03/P-04), and 75 diagnostic text-profile anomalies (short misfiles such as `"Crossing over is:"` in B-04 are explicitly not over-claimed by text checks).
- **Determinism & freshness:** repeated runs are byte-identical (no wall-clock fields), and `scripts/propose-pmdc-item-units.test.mjs` (wired into `npm test`) runs the sorter into a temp directory, byte-compares all three canonical artifacts, verifies the audit directory's before/after SHA snapshot, enforces metadata-only keys / zero `PUBLIC_*` upgrades, and checks the C-01 fix, 6 disagreements, donor conflicts, calibration identities and 61-unit/P-01/P-12/C-12 gap truth.

**61-unit coverage truth.** Of 52 science units: **33** have an exact public unit drill; **4** have rights-held option supply (B-12, C-07, P-08, P-16); **3** combine a broad primary chapter with rights-held unit supply (B-13, P-02, P-10); **8** have optionless short-answer stems only (C-03, C-05, C-12, C-18, C-19, C-20, P-13, P-15); **2** have broad groupings only (C-13 57/448 proposed; P-14 0/82 suppressed); **2** — **P-01 Vectors and Equilibrium** and **P-12 Alternating Current** — have **zero labelled supply anywhere** in tracked sources; and **9** English/LR units await verbatim PDF transcription.

**Public topical organization & drill UX.** `lib/topicals.ts` now derives `unitCoverage` (every official unit in official order: `exact` / `broad` / `notes_only` / `scope_only`) and `broadOnlyUnits`, narrowing `notesOnlyUnits` to units with neither an exact drill nor a broad primary chapter. `/topicals` renders a complete 16 / 20 / 16 unit checklist per science — **Bio** 14 exact + 1 broad (B-13 in Respiration) + 1 notes-only (B-12); **Chem** 12 exact + 1 broad (C-13) + 7 notes-only; **Physics** 7 exact + 3 broad (P-02, P-10, P-14) + 6 notes-only — never crediting a broad chapter's full count to one unit, and using theme-adaptive `--brass` / `--signal-300` / `--tint-brass` tokens so badges stay AA-legible in both midnight and daylight. `[chapter]/page.tsx` distinguishes `review` pages in `<title>`/meta (`Broader Chapter Grouping`, primary unit spans boundaries), links back to the full official unit map, and splits lateral navigation into dedicated PMDC units vs broader/pre-2025 groupings vs source-file sets.
- `TopicalDrill.tsx`: unkeyed picks are highlighted neutrally — never a red `XCircle`, never a green reveal, never counted in `answered` — with explicit unscored-practice copy. Mixed chapters add `All N / Keyed K` and runs over >10 items add `10 / 25 / All` segmented controls (44px targets, bank order preserved, switching resets the run cleanly). Completion distinguishes `Practice run complete` (`10 of 324 questions`, scored denominator = keyed items only, unscored count stated) from `Chapter complete`, with a `Full chapter (N)` return action.
- Dashboard `TopicDrill.tsx` subject tiles now count distinct official PMDC units separately from broader/FSc groupings (English/LR note pending PDF headings), and chapter rows show the official PMDC unit title when it differs from the bank name (e.g. `Basic Concepts · PMDC C-01: Fundamental Concepts of Chemistry`, `Chemical Energetics · PMDC C-08: Thermochemistry`). Guest `/practice/session?bank=usat` fallback chip now reads `HEC USAT-M · BFAP Pre-Medical`, matching the dashboard's scholarship-bank framing.

**Checked.** `set -o pipefail; npm test` → **170/170 pass** (`pmdc-curriculum` 7/7, `pmdc-item-sort` 4/4, `propose-pmdc-item-units` 1/1 incl. canonical byte-equality, `question-bank-audit` 10/10, reconciler 13/13); `tsc --noEmit` clean; touched-file eslint **0 errors / 0 warnings** (rest-destructure discards resolved); `build-pmdc-2025-units.mjs --check` and `reconcile-tracked-questions.mjs --check` pass with 0 writes. Production `NEXT_FONT_GOOGLE_MOCKED_RESPONSES=/tmp/font-mock/responses.cjs next build --webpack` (rebuilt out-of-repo from `@fontsource` packs after sandbox `/tmp` reset) passed **128/128** static pages with clearly-invalid placeholder `offline-smoke-invalid.supabase.co` publishable config so guest auth paths render for real. Headless Chromium (`@sparticuz/chromium` + `/tmp/al2023/lib`) against `next start` passed **172 assertions**: 12 routes × 4 viewports (1440/768/390/360) = **48 pairs, 0 horizontal overflow, 0 non-env page/console errors**; all 52 science unit cards, broad vs notes-only labels and notes links; broad-vs-exact page titles; unkeyed Q1 (no red X / no green reveal / not scored) → keyed Q2 wrong-pick reveal (`0/1 correct`) → `Keyed 65` → `10`/`25` runs → full 10-item run (`7` keyed scored, `3` unkeyed reported) → `Full chapter (324)` restore at both 1440 and 390; guest USAT-M & MDCAT sessions rendered without error digests; `/dashboard/practice` → `/login`; and **99/99 sitemap URLs** return 200. Visual review confirmed light- and dark-mode unit-map contrast at 1440 & 390.

**Still gated.** Every `text_tfidf_proposal`, all 6 cross-source unit disagreements, donor conflicts, text anomalies and `abstain_*` rows remain proposals for human review — nothing was promoted into public unit pages. P-01 & P-12 need genuine new/approved question supply (not relabelling); optionless KB stems need verified options/keys or stay reference-only; MCQUniverse rights, slot-D scrape keys, Eng/LR PDF transcription, canonical `public.questions` rows and the official 180-MCQ timed profile remain open founder gates. MDCAT stays **Beta — limited practice**.

## 2026-12-10 — One PMDC-2025 unit seam, deep notes that actually render, and a read-only reconciler over every tracked question source

**Why preservation came first.** The banks disagreed with the syllabus in three different places: public notes filtered deep sections by subject name even though their titles start `u1 — …` (so all 52 science deep units silently rendered as zero); 107 hand-written `MDCAT_QUESTIONS` topics had no PMDC-2025 destination; and source labels mixed PMDC units, FSc subdivisions, paper years and extraction buckets. Rewriting banks or re-keying answers before measuring those seams would destroy provenance. Nothing in this pass rewrote, paraphrased, reshuffled, re-keyed or deleted a bank row, and nothing wrote to Supabase; the single question-text edit is hand-written English option D `'Occurence'` → `'Ocurrence'`.

**One curriculum registry, consumed everywhere.** `data/question-bank/pmdc-2025-units.json` (built and drift-checked by `scripts/build-pmdc-2025-units.mjs --check`) holds **61 units** — Biology 16, Chemistry 20, Physics 16, English 3, Logical Reasoning 6 — and **107 label dispositions**. Science titles follow `PMDC_2025_Syllabus_Map.md` (C-04's title is marked `inferred_from_outcomes` because the PDF's Unit column skips 4); English/LR counts come from the 2026-11-29 PDF diff while their verbatim headings stay `scope_only_pending_pdf_transcription` rather than guessed. No per-unit weightage is asserted because PM&DC publishes subject counts (180 MCQs: 81 / 45 / 36 / 9 / 9), not unit weights; MDCAT-2026 retains the 2025 curriculum and 2027 stays unpublished. `lib/pmdc-curriculum.ts` validates the enum at runtime, `lib/mdcat-topics.ts` carries additive unit metadata (orphan hand-written leaves **107 → 0**, with single-leaf P-08..P-11 chapters and honest `combined`/`review`/`legacy` dispositions), and `app/dashboard/practice/TopicDrill.tsx` resolves PMDC → combined → legacy.

**Notes and public topicals now say what they actually hold.** `lib/public-notes.ts` wires the per-subject deep arrays (**16 / 20 / 16** units) and 180-MCQ weights (**81 / 45 / 36 / 9 MCQs**); all **52** science unit badges link to real `/notes/{subject}#uN-…` anchors. Across the **16,647** bundled medical rows: **12,199** are public (**43** chapter pages = 9,536; **13** paper/mixed sets = 2,663; **56** URLs, slugs and 3 redirects preserved) and **4,448** stay withheld in unclassified buckets. Public rows are **5,939 keyed / 6,260 unkeyed** with **46 explanations**; `TopicalDrill` renders blank-option placeholders and review flags instead of broken choices, and `topicalOrigin` now classifies every row (**0 `other` origins** across all 16,647).

**Sign-safe QA instead of lossy normalisation.** `lib/question-bank-audit.ts` normalises with NFKC + whitespace + case only — never stripping `+ - < > =`, `√` or non-ASCII — and compares unordered option sets plus correct option *text*, separating option reshuffles from real key disagreements. Hand-written MDCAT (889), USAT scholarship (417), NUST (81) and PMA (41) have **0 issues**; all 16,647 bundled rows have **371 report-only issues** (14 `duplicate_option`, 4 `duplicate_question_text`, 353 `missing_option`) and **0 `answer_key_conflict`** across 16,397 complete option-set clusters. In the 3,594-row practice bank, six `review` → `map` crosswalk upgrades backed by the registry move it from 2,564 / 949 / 81 to **3,087 MAP / 426 REVIEW / 81 HOLD** (`HOLD` = Plants 81), **0 missing**, with `topicals-bank.ts` and KB JSON source SHAs unchanged.

**Every tracked source accounted, read-only.** `scripts/reconcile-tracked-questions.mjs` (`--check` writes nothing; default emits metadata-only `tracked-corpus-reconciliation.json`, `tracked-placement-proposals.jsonl`, `tracked-source-accounting.json`) verifies **143** watched input SHA-256 hashes before and after each run: **76** KB files, all 16,647 runtime rows, 889 hand-written MDCAT rows, and `content/mdcat/mcqs` (49 files / 13,984 rows) ∪ `content/mdcat/past-papers` (13 files / 2,663 rows) = **16,647** (**0 missing / 0 extra**). It emits **33,860** gated placement proposals; no non-runtime candidate can receive `PUBLIC_*` visibility.
- KB JSON / CSV / Practice MD are the same **3,594** rows (MD reorders chapters; multiset parity including 1,614 `mcq` / 1,980 `short_answer` is exact). Against the 4 structured `*_mcquniverse*.md` files (2,698 rows): **1,323** lossless short-answer completions, **1,016** conservative agreements, **9** alnum-only sign/punctuation diffs, **5** same-answer minor distractor edits, **2** genotype-spacing diffs (`IAIA` vs `I A I A`), **2** true KB/structured answer conflicts, **1,237** without a structured twin, **0** incomplete-with-twin, and **345** structured-only rows (whose scraped keys sit almost entirely in slot D — held for review).
- Duplicates & conflicts: **5** exact content clusters (including ligature-only `top-2073` ⇔ `pipe-974cbbf1`), **342** finite near-duplicate pairs at Jaccard ≥ 0.85 (fixing an Array/Set `.size` bug that had produced `NaN`/`null` scores), **282** truncated-stem prefix pairs (**34** also carry a trailing page number on an alphabetic option, e.g. `pipe-c092b544` ⇔ `top-3073`; numeric-only answers are never stripped), and **56** unique candidate-vs-runtime conflict pairs compared by correct option text (**35** true answer-text disagreements, **18** alnum formatting diffs, **3** notation-spacing diffs).
- Source traps caught by per-file accounting: `Chemistry/atomic_spectra_mcqs.txt` is Physics by H1; six root `*_mcqs.txt` dumps omit `| Subject` and are corroborated only by unique KB chapter slug; `new_mcqs_for_sheet.tsv` mixes tabs/spaces and keeps **five options A–E**; Haziq/Antigravity Part 2 (`Past_Papers_COMPLETE_Chapterwise.md`) is explicitly uncategorized mixed papers, so uncoded runs never inherit a stale `Physics`/`MATHS REASONING` divider (**54** exact-stem divider contradictions flagged; bare `Qn.` recall notes, diagrams, science-reasoning passages and free-text answers flagged separately); ARK UHS 2008–2016 is parsed by printed option slot (two-column `A)/C)/B)/D)`) with its **56 `ANSWERS` tables** parsed separately instead of counted as phantom questions (**1,319** keys + **5** `X` cancellations joined unambiguously, **0** ambiguous joins), still held under its 2017 copyright notice and flattened-superscript risk.

**Claims aligned with readiness.** `/dashboard/practice` no longer promises "Every answer is recorded to your analytics" while `public.questions` in `edweb` has **0 rows** (verified read-only via connector; bundled-key attempts cannot resolve canonical rows yet). The 417-question bank is labelled **HEC Balochistan & ex-FATA Scholarship — Pre-Medical** (Batch-IV published weightages; legacy `bank=usat` route/chooser keys kept) rather than standard HEC USAT-M, and the linear MDCAT run no longer calls itself "closest to the real paper".

**Checked.** `npx tsc --noEmit` clean; `npm test` **163/163 pass** (including 5 `pmdc-curriculum`, 10 `question-bank-audit`, and 13 reconciler tests with a subprocess `--check` no-write proof); eslint **0 errors / 0 warnings** on all touched files; `node scripts/build-pmdc-2025-units.mjs --check` byte-identical. Sandbox outbound rules block `fonts.googleapis.com`, so Turbopack `next build` cannot fetch Google Fonts; production `next build --webpack` passed (**128/128** static pages, 0 warnings) using real `@fontsource` Inter/Sora/Amiri woff2 files via `NEXT_FONT_GOOGLE_MOCKED_RESPONSES` without touching `app/layout.tsx`. Headless Chromium (`@sparticuz/chromium` + its bundled `al2023` libs, out-of-repo in `/tmp`) against `next start` verified **99/99 sitemap URLs** (43 static + 56 topical) return **200 indexable** with no duplicates or bare `/topicals/<subject>` URLs, **44 route × viewport pairs** at 1440 / 768 / 390 / 360 with **0 horizontal overflow** and **0 non-environment page errors** (env-less local build logs only the expected missing `NEXT_PUBLIC_SUPABASE_*` config error), plus drill answering, drill → notes `#uN` anchors, 16/20/16 deep-unit anchors, guest `/practice/session`, and `/dashboard/practice` → `/login` gating.

**Still gated by founder / evidence.** MCQUniverse public republication rights remain open; banned/restricted academy sources remain off-limits; `data/MCQS_FINAL` and the Nov-29 local manifest are absent from this checkout, so old corpus totals (16,272 / 13,879 / etc.) remain unverified; Drive's `Document from Haziq.pdf` is image-only (needs OCR) and no PMDC curriculum PDF was found in Drive; public English/LR question pools are 0 and verbatim Eng/LR syllabus headings await PDF transcription; the official 180-MCQ (81/45/36/9/9) timed profile and canonical exam/variant-mapped `public.questions` ingestion remain prerequisites before durable analytics or moving PMDC MDCAT out of **Beta — limited practice**. Any bank rewrite, deletion, re-key, import or DB write requires explicit founder approval of a reviewed manifest.

## 2026-11-28 — 2,387 questions that were hidden in a bucket now sit in their chapters, and each says it was placed from its wording

**The inbox was already ingested; the gap was elsewhere.** Every one of the 120 text files in
`data/MCQS_INBOX/text/` was parsed again to check: 4,989 questions carry a stem, four distinct
options and a printed key, and 4,748 of them are already the same question text as rows on the
site. What the site did not show was 6,835 rows sitting in extraction buckets — `Mixed Bank` for a
compilation whose file named no topic, `FINAL JETS MDCAT MOCK` for a keyless mock, and one file
name that became a chapter called `500 MOST POWERFUL MCQS…`. `lib/topicals.ts` hides those from
every page, correctly: a bucket is not a chapter. So no new question could be added by importing
the inbox again; the rows had to be shown where they belong.

**A bucket row still carries one piece of evidence: its own wording.** The chapter it was never
given can sometimes be read from the question itself, measured against the rows whose chapter the
source file did print (`data/MCQS_FINAL`, 8,143 rows across 28 chapter files). `scripts/lib/chapter-placer.mjs`
is that measurement: TF-IDF over stem and options, nearest neighbours taken only from the same
subject, K=25, and a chapter written only when the neighbours agree past half the vote. It is a
placement, not a guess recovered from a filename, and the code refuses to place when the text is
not readable as text — a scanned page that came through as `Gol9, CDmplex The ----- model` scores
low on shared vocabulary and stays in its bucket, because a chapter page can show a question but
cannot show a mangled one honestly. Rows that would land on a public page also clear the same
`reject()` gate a private row clears.

**The accuracy is measured, not asserted.** A fifth of the labelled rows is held out, the model is
rebuilt without it, and the placed rows are compared with the chapter their file printed: **91.0%
agreement on 71% of 1,400 held-out rows** at the 0.5 floor. Both generators print that line on
every regeneration, so the number cannot drift away from the code that claims it.

**What moved.** 2,387 rows gained a chapter — Biology 1,669, Chemistry 457, Physics 261 — out of
6,835 withheld rows. Chaptered content rose from 7,149 to 9,536 questions and the withheld count
fell from 6,835 to 4,448. What is still withheld is disclosed rather than quietly dropped: 2,259
Biology, 678 Chemistry and 746 Physics mixed rows whose wording did not clear the bar, the 188
questions whose PDF lost every space, the 78-item keyless mock, and the 499 English, Mathematics
and Reasoning rows (294/142/63) that have no labelled chapter to learn from at all — those subjects
have no chapter files in the training set, so nothing was placed in them.

**The placement travels with the row.** Every placed row's `source` ends "chapter placed from the
question text", the chapter page adds "N of them came from a mixed compilation that printed no
chapter, so their chapter was placed from the question's own wording", and the hub's "not shown"
note now says why a row is still withheld. Nothing presents a placement as the paper's own label.

**Checked.** Both generators reproduce the committed banks (only the date line differs), then
`scripts/build-content-library.mjs` reconciled 17,329 records, 17,329 unique keys, 165 files, 8.8 MB.
`tsc` clean, eslint clean on the placer, both generators, the builder and the two topical pages,
`next build` green (56 chapter paths prerendered). Smoke on a local dev server: `/topicals` and
`/topicals/biology/inheritance` both return 200 and render the new placement sentence and the new
withheld count. The pages were not re-inspected at 360/390/768 — the change is one sentence in an
existing paragraph, and no layout rule was touched.

## 2026-11-28 — The only NUMS 2025 material in hand is a teaser and a recall set, so 80 questions are filed as neither

**The two files the founder pulled from Drive are not the paper.** `NUMS 2025 MCQs With Key.pdf`
turned out to be a 25-page social-media teaser: 32 items with the answer printed inline, ending in
"join our group for the whole paper". `NUMS 2025 With Key Explanation.pdf` is a coaching channel's
"NUMS 2025 Solved Paper", which says of itself that its participants remembered the questions and
that "errors and omissions are expected", with the answers in a table on pages 6-8. NUMS has
released no 2025 paper, so `lib/past-papers.ts` no longer calls `nums-2025` official — it is
`memory-based`, which is exactly what a recall set is.

**What can be read is filed; what cannot was dropped.** An item earns a row only when the file
prints all four options and an answer for it. That leaves 80 of the 125 items the two documents
print: 14 print fewer than four options, and 6 more are unusable as printed — superscripts lost in
the text layer (`SpM-3` for sp³), four option lines merged into one, a stem whose options repeat,
and bare `10` where the exponents should be. 25 items appear in both files and are kept once, in
the teaser's wording. Nothing was repaired by guesswork: a mangled option is dropped, never
reconstructed.

**The printed key is kept as printed, and never as NUMS's.** Each row's `correct_answer` is the
letter the file that carried it prints. The solved set's table names its option as well as its
letter, so every row was checked against the question's own options before being trusted. The two
files are independent recollections and answer 6 of the 25 questions they share differently; the
row keeps the key of the file it came from, and `lib/nums-2025-paper.ts` says so. Neither file
prints subject sections, so each row's section is assigned from its topic — a judgement recorded
in the bank's header, not a printed fact.

**The caveat travels with the files.** `content/nums/past-papers/2025/{biology,chemistry,physics,english}/`
each state that the set is assembled from a teaser and a memory-based reconstruction, that NUMS has
released no paper, and that each answer is the source's. `scripts/build-nums-2025-paper.mjs`
regenerates the bank from the two PDFs and prints every drop with its reason.

**Checked.** The builder re-ran and reconciled by itself: 17,329 records, 17,329 unique keys, 165
files, 8.7 MB, with the NUMS 2025 set counted as 80 of the 682 non-medical questions (Biology 39,
Physics 22, Chemistry 16, English 3). `tsc` clean, eslint clean on the new bank, the generator and
the builder, `next build` green. No route or component changed, so there is no live smoke for this
commit.

## 2026-11-28 — The HEC scholarship past papers are a blurred photo scan, so 60 questions are transcribed, not OCR'd

**The 2022 and 2023 HEC FATA/Balochistan papers existed only as one shared CamScanner PDF.** No
past-paper file for this test was in the repo, and the sitting is the one thing a scholarship
candidate cannot practise elsewhere: `content/hec-usat-m/` held 417 written questions and no past
paper. The PDF was pulled from Drive into `data/papers/hec-scholarship/`.

**The obvious route failed honestly.** Every page of that PDF is an image — pdftotext returns
"CamScanner" and nothing else — so the pages were extracted, upscaled and run through OCR. Tesseract read the
large print and mangled the small: "The total surface area of a topless box" came back as "The total
surface ares of A tupless bers", option lists merged into stems, and the maths questions lost digits.
That is output which looks like content and teaches the wrong answer. Two papers also sit in one
scan (blue booklet `031223` = 2023, white booklet `020323` = 2022) with pages out of order, so a page
number alone cannot say which paper a question belongs to.

**So each page was read by eye, and only readable items were kept.** 13 of the 34 pages are legible
at this resolution; they yield 60 questions across Physics, Chemistry, Biology, English and
Quantitative Reasoning, filed as `content/hec-usat-m/past-papers/{2022,2023}/<subject>/`. The other
21 pages are too blurred and produced nothing; the 7 reading-comprehension items need their shared
passage and the record shape has no field for one. Items whose numbers or options were ambiguous
were dropped rather than reconstructed — a guessed question is worse than a missing one.

**The caveats travel with the files.** Each set states that its year is the paper code printed in
the page footer, not a verified official sitting — the caveat the medical past-paper sets already
carry — and that neither paper prints a key, so all 60 rows keep `correct_answer: null` and must
never be scored. `lib/hec-scholarship-papers.ts` records what was left out and why; a fuller scan of
the same two papers would let the remaining 21 pages be added later.

**Checked.** The builder re-ran and reconciled by itself: 17,249 records, 17,249 unique keys, 161
files, 8.6 MB, with the HEC papers counted as 60 of the 602 non-medical questions. `tsc` clean,
eslint clean on the new bank and the builder, `next build` green. No route or component changed, so
there is no live smoke for this commit.

## 2026-11-28 — Every question has a home in the repo, filed by test and chapter

**Content existed only inside compiled banks.** 16,647 medical questions, 542 questions for the
other tests, 343 flashcards and 52 notes units were reachable only by reading 130k-line generated
TS files, so nobody could see what the platform actually holds, or where a new question belongs.
The founder asked for a browsable library: test → flashcards / past papers / notes / MCQs → subject
→ chapter.

**`content/` is generated, not hand-written.** `scripts/build-content-library.mjs` files every row
of every bank into `content/<test>/<kind>/<subject>/<chapter>/`, plus `_index.json` with the counts
per chapter and the reconciliation. Re-running it rewrites the tree; adding content means adding to
the bank and rebuilding, so the library can never drift from what the app serves.

**Three rules had to survive the filing.** Six medical tests share one paper, so their questions
live once under `mdcat/` and each record lists the tests it serves rather than being copied six
times. 6,835 rows carry an extraction bucket instead of a chapter (Mixed Bank, an unlabelled mock
set, a PDF filename) — they sit in `_unfiled/` with the bucket kept, never guessed into a chapter.
The 2,663 rows in "Past Paper <year>" sets keep their source label and every file says the year is
the source set's name, not a verified official sitting — the same caveat lib/topicals.ts already
carries. A bucket label that named a coaching brand was neutralised, matching the banks' rule for
question text.

**Checked.** The builder reads its own output back and fails unless records equal bank rows and
every key is unique: 17,189 records, 17,189 unique keys, 154 files, 8.6 MB. `tsc` clean, eslint
clean on the new script, `next build` green. No route, query or component changed, so there is no
live smoke to run for this commit.

## 2026-11-27 — The catalogue stops offering a LUMS prep space that does not exist

**The LUMS card contradicted itself.** `/exams` rendered "Beta access", "No learning tools are
open yet." and a primary "Open Prep Space" button on the same card. The button was not broken — it
went to the LUMS guide — but it promised a prep space while the card's own capability list said
there were none, which is precisely the dead "start practice" reading the page must never give.

**The rule now lives in the registry, not in the card.** `prepSpaceEntry()` in
`lib/prep-space-registry.ts` returns practice only for a beta space with at least one released
capability; a space with none gets a guide entry instead. LUMS is now `content_in_progress` (its
own summary already said there is guidance rather than a drill) and its CTA is a secondary
"Read the test guide" → `/lums/practice` with an aria-label naming the guide. Every other space
keeps its "Open Prep Space" button because every other space really has tools.

**Two more lines stopped implying a LUMS drill.** The catalogue header said each space shows "the
question count", which cannot be true where no bank exists — it now says "how many questions it
holds". The engineering portal tagline bundled "admissions practice for NUST NET, GIKI, LUMS
SBASSE and HEC USAT-E"; it now separates the three practice surfaces from "the LUMS SBASSE test
guide". The /exams metadata no longer tells visitors to "start practising instantly" for a list
that includes LUMS.

**Checked.** New regression test asserts no zero-capability space ever returns a practice entry,
and pins LUMS to `content_in_progress` + guide while NUST stays practice (6/6 registry tests
pass). `tsc` clean, eslint clean, `next build` green, and a live render at 390px and 768px: nine
cards, LUMS shows "In development" with the guide link, eight "Open Prep Space" buttons remain,
no horizontal overflow, and the guide link navigates to `/lums/practice`.

## 2026-11-27 — Stop inventing an LCAT section map LUMS never published

**The page had a mapping the source does not.** `/lums/practice` labelled "Verbal 1" as craft &
structure + information & ideas and "Verbal 2" as standard English conventions + expression of
ideas, with the same split imposed on the two maths sections. LUMS's own LCAT guidelines
(`lums.edu.pk/node/649`) say only that there are four sections — two verbal, two math, 40 minutes
each — and then list all four verbal domains for "the Verbal Sections" as a group and all four
maths domains for "the Math Sections" as a group. The 2025 sample paper does exactly the same. No
document states which domain sits in section 1 versus section 2.

**So the block now mirrors the source.** Two cards — "Verbal sections (two of the four)" and "Math
sections (two of the four)" — list the four domains each, with the definitions LUMS gives, plus one
line saying LUMS does not publish a section-by-section mapping and this page does not claim one.
The four-section, 40-minute, paper-based, no-calculator facts are unchanged because those are
published.

**Checked at the gate ladder.** `tsc` clean, eslint clean, `next build` green (route prerendered as
before), and a live render at 390px and 768px: two cards stack on mobile, sit side by side at 768,
no horizontal overflow, no trace of the old "Verbal 1/2" labels in the HTML.

## 2026-11-27 — The UHS 2025 paper is now a sitting, not a line in a catalogue

**180 questions, 180 minutes, official key.** `scripts/build-uhs-2025-paper.mjs` extracts Paper
ID-D from `data/papers/uhs/2025-paper.pdf` in printed order — Biology 81, Chemistry 45, Physics 36,
English 9, Logical Reasoning 9 — and refuses to emit anything unless all 180 questions carry four
options and a row in the official key dated 26-10-2025 printed in the same file. The paper is at
`/past-papers/uhs-2025`: no sign-in, no download, a start gate (the 180-minute clock does not run
while someone reads the instructions), then the real countdown and the paper's own order.

**Marking was tested, not assumed.** I sat the paper with one answer and submitted: the result was
1 of 180, Q1 marked correct against key C, and the review showed the official letter for every
skipped item (Q2 D, Q3 D). Anonymous sittings deliberately do not attempt to record attempts —
there is no account to record against — and the page says so instead of implying saved progress.

**What the page refuses to fake.** This paper ships without explanations, so none are attached and
the page says that plainly; the sitting is not labelled a mock test, and the result screen now
carries the paper's name instead of "Mock test complete". No negative marking is applied, and the
copy states that the score counts key matches rather than claiming an official marking scheme we
do not hold.

**Verified at the gate ladder.** `tsc` clean, eslint clean on every touched file, `next build`
green, and a live run at 390px and 768px: start gate, question 1, the 3-hour clock, submit, 1/180,
and the key review. The existing dashboard mock tests keep their behaviour (player `title`
defaults to "Mock Test", attempts still record).

## 2026-11-27 — Measure the answer keys before claiming every answer is explained

**The bank's answers match the official keys where we can prove it.** UHS MDCAT 2025 (official
key dated 26-10-2025) and KMU MDCAT 2024 Code A now have a reconciliation harness:
`node scripts/reconcile-answer-keys.mjs` parses the keys, matches stems to the corpus, and
compares the option text an answer points to rather than the letter. 77 UHS answers that came
from third-party compilations — a different document from the key — agree 77/77, and 8 KMU
questions seen in other sources agree 8/8. That is 85 independent comparisons, 0.5% of the
17,942-question corpus, and it is reported as that, not as bank accuracy.

**The promise is the part that does not hold.** Of 16,647 extraction-bank rows, 46 carry an
explanation (Topicals 0 of 3,721; founder bank 0 of 1,941; practice bank 46 of 10,985), and
only 40.3% of the corpus has an answer letter at all. The hand-written banks (1,319 questions)
have explanations on every row, so the promise stays true there and is not repeated for the
extraction banks until they can back it.

**A letter-only audit would have missed this.** Comparing text found 11 of 91 matched UHS rows
with damaged options — an empty cell, the next option merged in (`…chromatids C.`), a lost
decimal (`8.314` stored as `314`) — and 16 stems that carry different answers in different
rows. A correct key letter over corrupted option text still shows a student the wrong choice.

**Not checkable yet, and said plainly.** UHS 2024's official keys are scanned images and this
machine has no OCR, so they cannot be reconciled; KMU 2026 has a text key but no paper in the
archive; SZABMU 2026 has paper and key but zero bank rows citing it. Nothing was published on
the strength of these numbers.

## 2026-11-28 — Take the junk out of Topicals, and stop selling one sitting five times

**"Mixed Bank" was never a topic.** The public chapter list carried four things that were not
chapters: 5,320 import rows whose chapter never got mapped, 426 extraction rows with the same
problem, a "FINAL JETS MDCAT MOCK" file of 78 keyless questions, and a compiled-PDF filename
("500 MOST POWERFUL MCQS…", 188 physics questions) sitting where a unit name belongs. All four were
rendered as "whole-paper sets" beside Respiration and Waves, which told a student they were syllabus
material. They are now withheld from every public page and count — 6,835 questions — and the hub says
so, including why chapter depth is uneven: we do not pad a thin chapter with unclassified items.

**Duplicate spellings made real chapters look thin.** The same unit had arrived under two names, so
each looked half-empty. Cell Structure now folds into Cell Biology (507 questions), Kinematics into
Force And Motion (313), and Oscillations and Waves into Waves (219); the three retired URLs carry
308 redirects rather than 404s. Public topicals are 9,812 questions across 43 chapters — Biology
4,578, Chemistry 3,448, Physics 1,786 — and no page claims more than the bank holds.

**Past papers are now year → province → sitting.** Each year is sub-grouped by Punjab, Sindh,
Khyber Pakhtunkhwa, Balochistan, Islamabad and National (NUMS), so provincial MDCAT papers and NUMS
no longer share a list. SZABMU 2024's five colour codes are one card with five code chips instead of
five "papers"; board pages group the same way, and the NUMS board states plainly that its papers are
NUMS sittings, not provincial MDCAT.

**What is still true and not being faked.** Chemistry and Physics are thinner than Biology because
that is what the extraction holds; sorting cannot create questions, and inventing them is not an
option. A single merged paper built from every code of a sitting needs the file for each code, and we
hold one code for most sittings — so the catalogue groups the codes and does not pretend a merged
200-item paper exists.

**Gates:** tsc --noEmit clean · eslint clean · npm test 140/140 · next build clean · live smoke:
three 308 redirects, no junk titles on /topicals, 9,812 questions / 43 chapters, no horizontal
overflow at 390 and 768 (1280 checked in the same pass).

## 2026-11-28 — NUMS's syllabus, with the gaps stated instead of filled

**NUMS needed its own page because it is not the national MDCAT.** The site's medical portal already
described NUMS as a "separate syllabus", but had no page transcribing it — so a student either read
the PM&DC split (81/45/36/9/9) or a coaching site's version of NUMS's numbers. Both are wrong for this
paper. `/syllabus/nums` now carries NUMS's own 2026 Table of Specifications.

**What NUMS publishes, and what the page says.** Paper-I is 150 MCQs in 2h45 with Biology 37% (55),
Chemistry 26.5% (40), Physics 26.5% (40) and English 10% (15); Paper-II is a 50-question
psychological test in 15 minutes; difficulty is 20/60/20, and inside Biology, Chemistry and Physics
70% recall / 30% application. No negative marking, and 55% to pass for MBBS with 50% for BDS. The
sitting was held on 13 September 2026 after NUMS postponed it from 23 August.

**Three places where the document is silent or inconsistent, and the page says so.** There is no
topic-level weightage — NUMS lists content areas and learning objectives only. Section 5 of the TOS is
a blank page reference, so the psychological test has no published blueprint. And the weightage table
labels a 50-question paper as 5% while counting those 50 inside a 200-question total and printing
"Total 100 200" — the page prints the 5% as NUMS prints it and states that the arithmetic is
unexplained, rather than inventing a formula.

**The 2025 trap is called out.** Last year's TOS gave Biology 65, Physics 30 and a 15/70/15 split, so
pages still quoting 65 Biology MCQs are describing the previous paper. Both editions are held locally
so the difference is checkable, not asserted.

**Evidence.** `data/papers/nums/` now holds the 2025 TOS, the 2026 TOS, the 2026 advertisement and the
2026 centralised-admission notice, each with its size, page count and SHA-256 recorded in the tracked
`data/papers/manifest.json` (the PDFs themselves stay git-ignored, as the rest of the archive does).
The page is in the sitemap and cross-linked both ways with `/syllabus/mdcat`.

**Gates:** `tsc --noEmit` clean · `eslint` clean · `npm test` 140/140 · `next build` clean ·
live smoke 200 with the right title, sitemap entry present, no horizontal overflow at 390, 768 and 1280.
The only console error in the smoke was `/api/telemetry` returning 503 locally, which happens on every
page without Supabase env vars and is unrelated to this route.

## 2026-11-28 — One page, three tests: the split, and the two claims that were false

**`/nust/practice` was selling three tests with one paper.** Its title, H1 and metadata said
"NUST NET / GIKI / LUMS", and the drill offered maths, physics, chemistry and English to all
three. Two of those claims failed against the institutions' own pages. NUST publishes
NET-Engineering as Mathematics 50% / Physics 30% / English 20%, with chemistry sitting in the
pre-medical NET-Applied Sciences paper (Biology 50% / Chemistry 30% / English 20%). LUMS sets no
subject paper at all: an SBASSE applicant submits SAT, ACT or LCAT.

**Three pages, each carrying only its own sourced pattern.**

- `/nust/practice` — 200 MCQs, 200 marks, 180 minutes, no negative marking; merit NET 75% /
  HSSC 15% / SSC 10%; computer-based at Islamabad and Quetta, paper-based at Karachi and Gilgit;
  best of four series. The drill is maths, physics and English, and the chemistry tab is gone.
- `/giki/practice` — GIKI's own test on intermediate physics, maths and English, worth 85% of
  merit, sat on a computer. GIKI publishes a syllabus PDF and a sample paper but no MCQ count,
  duration, per-subject split or negative-marking rule that we could verify, so the page says
  exactly that instead of borrowing a coaching site's numbers.
- `/lums/practice` — there is no LUMS science paper; applicants submit SAT, ACT or LCAT. The page
  gives the published LCAT structure (four sections, two verbal and two maths, about 40 minutes
  each, roughly three hours, paper-based, no calculators) and the Fall 2027 dates. It carries no
  drill, because we hold no LCAT-format bank and will not relabel NET items as LCAT ones.

**One drill component, not three copies.** `components/practice/EngineeringDrill.tsx` takes the
bank, the exact subjects the paper contains, and the page framing; the old page's 200 lines are
its body. `exams-config` subtests now carry an optional `href`, so `/portal/nust` sends each
variation to its own page instead of `?subtest=` on the NET page, and the chooser, prep-space
catalogue, landing links and `llms.txt` no longer advertise chemistry for NET or a LUMS paper.

**Gates:** `tsc --noEmit` clean · `eslint` clean on every touched file · `next build` clean ·
live smoke on `next start`: all three pages 200 with their own titles, no `Chemistry` tab in the
NET drill, both new paths in the sitemap, `/portal/nust` 200.

## 2026-11-28 — The weekly shortlist, and the soft-404 the review miscounted

**Four of the five P1 items are shipped. The fifth is a founder decision.** The
review's shortlist was right about the shape of the problem and wrong about one
of its facts, and the wrong fact turned out to be the bigger bug.

**Every unknown `/portal/` slug was a 200 page claiming to be the homepage.**
The review counted nine indexable portal pages. Only four are real —
`EXAMS_CONFIG` holds `mdcat`, `nust`, `pma`, `usat`. The other five answered
**200** with the root layout's metadata: homepage title, homepage canonical,
`index, follow`, no `<h1>`. `/portal/zzz` did the same, while
`/definitely-not-a-page` correctly returned 404 — so `notFound()` inside the
statically generated segment was answering 200 at the edge, and the site had an
unbounded set of URLs telling Google they were the homepage. `dynamicParams =
false` now refuses unknown params; `/portal/zzz` and `/portal/nums` are 404s.

**The four real portals finally have metadata.** They exported none, so all four
inherited the homepage title and canonical. Each now emits its own sub-60
character title, its own description and a self-canonical, and all four are in
the sitemap. Sitemap: 96 → 106 URLs, which also picks up `/nust/practice`,
`/pma/practice`, `/usat/practice` and `/notes/usat-m` — live, unique,
self-canonical pages that had never been submitted.

**The merit calculator is public, and it cites the regulation.** It lived only at
`/dashboard/merit-estimator`, behind sign-in and inside a robots-disallowed path.
`/merit-calculator` replicates the arithmetic from `lib/merit.ts` with the
weightage traced to PM&DC's Admissions, Curriculum and Conduct Policy and
Regulations 2026 (notified 12 October 2026): 50% test, 40% HSSC, 10% SSC. It adds
a reverse mode — the MDCAT score a target aggregate needs, including a refusal
when the target is arithmetically unreachable — and the 60% HSSC, 55% MBBS and
50% BDS eligibility gates. It publishes **no** college closing merit: those
figures in the dashboard are community-tracked, and a cutoff printed as fact is
exactly the kind of number this product refuses. The dashboard's hardcoded
"90%+ for King Edward / AKU" benchmark was removed for the same reason.

**The MDCAT syllabus page exists, from the official document.** 180 MCQs in 180
minutes, 81/45/36/9/9, 15/70/15 difficulty, 55%/50% pass marks, no negative
marking — transcribed from the PM&DC curriculum the repo now holds at
`data/papers/pmdc/2025-2026-curriculum.pdf`. It also says what it cannot claim:
there is no topic-level weightage in the official syllabus, so any site quoting
"5 MCQs from this chapter" is quoting its own guess. The unit-by-unit tree is
left for a hand-checked transcription rather than parsed from a two-column PDF.

**Verified:** `tsc` 0 · `eslint` 0 errors on every touched file · `next build` 0
with `/syllabus/mdcat` static and `/merit-calculator` routed · local prod server:
`/merit-calculator` 200 ("MDCAT Aggregate Calculator — PMDC 10 / 40 / 50
Formula", self-canonical), `/syllabus/mdcat` 200, four portals 200 with unique
titles, `/portal/zzz` and `/portal/nums` **404**, `/nust/practice`,
`/pma/practice`, `/usat/practice`, `/notes/usat-m` 200, sitemap 106 URLs with
all of them present.

**Not verified:** the new pages were never looked at in a browser — the layout,
the calculator's live interaction and the 360/390/768 widths were type-checked
and smoke-tested by status and metadata only. Brand alignment (APX-SEO-05) is
still blocked on the founder's name decision.

## 2026-11-27 — A paper archive that can be trusted, because every file is checked

**The site's question bank is original writing, and nothing on disk said which
real papers actually exist.** The help text could describe the MDCAT pattern,
but there was no inventory of sittings, no answer keys to check a transcription
against, and no way to tell a genuine 2024 paper from a page that had been
relabelled. Adding questions from memory is exactly how a site ends up claiming
a year it never saw.

**`scripts/fetch-papers.mjs` now downloads and verifies the archive.** It holds
the source list in code — the tracked record of where every file came from — and
writes the bytes to `data/papers/`, which is ignored by git. Nothing is
re-hosted: the repo keeps the URLs, not the papers. Each download must start
with `%PDF-` and must open in `pdftotext`; the manifest records the byte size,
SHA-256, the page count the PDF declares, and the first 220 characters of the
first page. That last field is the honesty check — a file labelled "2024 key"
whose first page says 2023 is visible as a mislabel instead of being trusted.

**35 files, 149 MB.** Official keys for UHS 2024 (both the original and the
revised file), UHS 2025, KMU 2024 and KMU 2026, and SZABMU 2026; the PMDC
2025/2026 curriculum, the 2023 curriculum and the 2026 pattern notice; the UHS
2024 and 2025 information guides. Full papers for UHS 2008-2019, 2023, 2024 and
2025, NUMS 2024, the national 2020 paper and both SZABMU 2024-2026 booklets —
all scans or reconstructions, none an official release, because PMDC has never
published a question paper.

**Three things the run surfaced, all written into the generated inventory.**
UHS's 2023 key page still links `mcat/paperid{a,b,c,d}.pdf` and all four now
return the site's HTML shell — the files were deleted in the site rebuild, so
the 2023 paper here has no verifiable key and is marked as such. The "2025 UHS
paper" file is 80 KB of transcription, not a scan, so it is labelled
third-party and its answers are unverified. And academy full-length papers
(KIPS, STEP, Sindh Academy Umerkot, Medico Engineer FLPs) are deliberately *not*
downloaded: `lib/past-papers.ts` says a paid bank may only tell us which papers
exist, never supply question text.

**Verified:** 35/35 files have a `%PDF` header and open in `pdftotext`; no two
files share a SHA-256; `data/papers/` is ignored (checked with `git status`);
`eslint` clean on the script; the inventory regenerates from the files. No app
code changed, so no build was needed.

**Not verified:** whether any downloaded key matches a paper question-for-
question. These are source documents for transcription, and the first page of a
scan says nothing about page 30 — that check happens when questions are
extracted, one paper at a time.

## 2026-11-27 — A plan made of work that is actually due, and weak areas ranked by evidence

**The dashboard's "Study Plan" was three generic sentences.** It said "focus on
<subject>", "start a streak" and "try a 15-minute timer". None of it read the
mistake notebook's 1/3/7-day ladder or the FSRS due dates, so a student with
forty reviews due today was still told to keep a streak. Meanwhile the
analytics panel capped each bucket at five topics and sorted them by attempt
volume, which meant the topic with the worst accuracy could be the one missing.

**A plan is now composed from real state only.** `lib/plan/daily-plan.ts`
turns four facts into an ordered list: mistakes the notebook can serve right
now, cards FSRS says are due, the two weakest areas, and — only inside the
final fortnight before a saved goal date — one timed mock. Order is deliberate:
work that decays if skipped comes before work that can wait. Minutes are rough
working estimates, the total is the sum of the tasks rather than a separate
number, and the page says plainly that they are not a score prediction.

**Weak areas are ranked by evidence, not by volume.** `lib/plan/weak-areas.ts`
groups attempts by subject and by subject·topic, and only ranks a group with at
least 6 attempts (topic) or 10 (subject) that sits below an 80% target. The
score is gap × confidence × freshness — how far below target, how much evidence,
and how stale — with freshness halving every 30 days, so a 40% topic last
touched in August does not outrank a 55% one from this week. No exam weighting
is applied, because the app has no verified per-topic weighting for these
exams; a guessed weight would make the order look more authoritative than it
is. Attempts with no subject are counted and reported, never bucketed into a
fake "Uncategorised" subject.

**New page: `/dashboard/plan`.** The plan list, the goal countdown from
`student_goals.target_date`, and both ranked lists, each row linking straight
to the existing topic drill (`/dashboard/practice/quiz?subject=…&topic=…`).
Empty states are explicit: no attempts yet, nothing below target with enough
evidence, how many topics are still too small to judge. The dashboard gets a
slim "Today's plan" link with no number on it, so that link cannot disagree
with the page; the analytics topic panel links to the full ranked list.

**Verified:** `tsc` 0 · `eslint` 0 on every touched file · `next build` 0 with
`ƒ /dashboard/plan` in the route manifest · 23 new unit tests (140 total, all passing) for
the ranking, thresholds, freshness ordering, drill URLs, plan order, caps and
the subject/topic de-duplication · fresh prod server on `:3245`: `/` 200,
`/dashboard/plan` and `/dashboard` 307 → `/login`.

**Not verified:** the signed-in page itself — there is no Supabase session on
this machine, so the list, the goal strip and the layout were type-checked and
unit-tested but never rendered or clicked by eye.

## 2026-11-27 — One flashcard engine, and the buttons finally say what they do

Four things stood between the flashcards and AnkiDroid, and the first was the
worst: **there were two schedulers**. The dashboard graded on real FSRS; the
public `/flashcards` page — the one a visitor meets without an account — still
ran the old SM-2-lite `lib/flashcards/srs.ts`. "Again" meant 10 minutes on one
page and a relearning step on the other, and a guest who signed up had a history
the account could not continue. Both paths now go through `lib/flashcards/state.ts`
for the row→card mapping and `scheduleFsrs` for the schedule; `srs.ts` and its
test are deleted, so there is exactly one place where a review is scheduled.

**The rating buttons show the interval they will apply.** `previewFlashcardIntervals`
already existed and nothing called it, so the four buttons only carried prose
("Right, with effort"). Each card is now previewed once, when it is flipped, and
the buttons read `Again 2m · Hard 1d · Good 3d · Easy 6d` — the affordance that
makes Anki's ratings a decision instead of a guess. Guests compute the same
preview locally from the same FSRS engine, so the labels cannot promise an
interval the grade would not keep.

**The new-card limit now limits something.** The setting was stored, summarised
into "N cards ready today", and then ignored: the session queued the entire deck
including cards that were not due. A session now serves every due review (never
capped — forgetting is not the student's fault) plus up to the limit of unseen
cards, cards that are not due stay out unless asked, and the deck cards say
"6 due" and "12 new" separately instead of lumping new cards into "due". The
control is labelled "New cards per session", which is what it actually does —
there is no per-day counter to back a daily claim.

**Smaller Anki habits:** Space/Enter flips then grades Good, 1–4 rate, Esc ends
the session; a deck with nothing due says so and offers "study all N cards
anyway" instead of dropping straight to "Session complete".

**A latent crash fixed on the way.** `stateFromRow` seeded difficulty from the
legacy ease even for a card with no reviews, and ts-fsrs rejects that memory
state ("Invalid memory state { difficulty: 3.684, stability: 0 }") — so grading
a row that existed but had never been reviewed could fail outright. A new card
now keeps difficulty 0, which the round-trip test pins.

**Verified:** `tsc` 0 · `eslint` 0 on every touched file · `next build` 0 ·
`node --test` 27/27 across `fsrs`, `state`, `guest-progress` and `dashboard` ·
prod server on `:3245`: `/` 200, `/flashcards` 200, `/dashboard/flashcards` 307
→ `/login`.

**Not verified:** the signed-in dashboard session (no Supabase session here) and
the guest page by eye — the preview panel rendered its own shell instead of the
page, so the guest flow was verified through the real module against a
localStorage stub rather than by clicking. The preview labels, the queue split
and the keyboard map are type-checked and unit-tested, not looked at.

## 2026-11-27 — The 1/3/7-day ladder is now a week the student can see

The ladder was only ever visible one card at a time. "Due in 3 days" on six
separate cards is trivia; nobody can plan a study week from it, and a student
with nothing due today had no way to see that tomorrow is heavy. The notebook
now opens with a seven-day strip: one cell per day, today first, with the number
of reviews the ladder puts on each and a small bar for the shape of the week.

**No new storage, by construction.** `forecastWeek()` in
`lib/mistakes/schedule.ts` takes the `daysUntil` values the cards already
compute from `retryState()` and counts them per day, so the strip cannot show a
schedule the cards would not keep — it is the same arithmetic, grouped. Overdue
reviews land on the first cell, because an overdue review is work for today, not
for the past; anything past day seven is simply outside the strip rather than
silently dropped into day seven.

**Rows the run cannot serve are excluded**, for the same reason the Start review
count excludes them: a review whose question body is gone cannot be put in front
of the student, so counting it would promise a card that never appears. That also
made the "Due today" stat card honest — it counted those rows while the button
did not, the exact contradiction fixed yesterday — so both now read the same
number, and the button's 200-row cap no longer leaks into what the stat displays.

**Verified:** `tsc` 0 · `eslint` 0 on both files · `next build` 0 · prod server on
`:3245`: `/` 200, `/notes/biology` 200, `/practice/session` 200, `/start/mdcat`
200, `/dashboard/mistake-notebook` 307 → `/login`.

**Not verified:** the strip itself was not seen rendered — the notebook is
behind auth and there is no Supabase session here. The layout is a seven-column
grid with 10px labels and fixed-height bars, built for a 360px phone, but it has
not been eyeballed. First signed-in check: the counts on the strip should equal
the "Due today" stat on the first cell and the Start review count.

## 2026-11-27 — A wrong answer now ends somewhere the gap can be closed

The players told a student *that* they were wrong and *why*, and then stopped.
The only route back to the underlying topic was to remember it and go hunting in
the notes, which nobody does at 11pm after a 40-question run. Every wrong verdict
now links to the notes page for that question's subject.

**The link is subject-level, deliberately.** The question corpus carries topics
(`Acids & Bases`), the public notes are organised by PMDC unit, and the two do
not share keys — so a topic-level link would either need the whole notes corpus
in the client bundle to match on or would guess. It links
`/notes/<subject>#concepts`, the section that actually exists on that page, and
`lib/notes-link.ts` returns `null` for subjects with no notes page (USAT and
other banks), so a wrong answer never produces a dead link. `NoteLink` renders
nothing in that case.

**Three surfaces, one component.** The guest drill (`PracticeSession`), the
dashboard player's live verdict and its end-of-run mistake review (`McqPlayer`),
and today's review run (`MistakesDrill`) all use
`components/practice/NoteLink.tsx`. The review run is the one that matters most:
it is the surface built entirely out of things the student got wrong.

**Verified:** `tsc` 0 · `eslint` 0 on the five touched files · `next build` 0.

**Not verified:** no signed-in session here, so the links were not clicked in a
live run; the routes they point at (`/notes/biology`, `#concepts`) are the ones
that page renders, and the link is type-checked and statically rendered.

## 2026-11-26 — Two ways the review run could contradict itself

Both reported against the run that shipped an hour earlier, and both were real.

**The card could hold a streak it had just lost.** The drill derived the count as
`banked + (this pick is right ? 1 : 0)` and never subtracted a miss, so after a
wrong pick a card seeded at 2/2 still read 2/2 — and a wrong-then-right pair went
2/2 again on a streak that was only 1. The server counts the *trailing* streak,
so "Confirm mastery" appeared and was then refused. The card now owns the number:
correct adds one (capped at two), **wrong sets it to zero**, and the confirm
button only exists when the last answer was right and the count is 2/2. The
badge at the top reads the same state, so the card can no longer display a total
that contradicts the gate.

**The button could promise more than the run delivers.** The due count came from
`reviews` — every row whose ladder said due — while `getDueMistakes` also drops
rows whose question body no longer resolves. A review pointing at a deleted
question therefore counted toward "5 due" and then rendered nothing. The count
now excludes rows with no question text (the exact condition the run skips on)
and is capped at the run's own 200-row limit, so the number on the button and the
number of cards are the same set.

**Verified:** `tsc` 0 · `eslint` 0 on both files · `next build` 0 · prod server on
`:3245`: `/` and `/start/mdcat` 200, `/dashboard/mistake-notebook` 307 → `/login`.

**Not verified:** the interaction itself — no Supabase session here, so the
wrong-pick reset and the count/card agreement are reasoned from the state machine
and type-checked, not clicked. The two cases to try on the first signed-in run:
answer one wrong in a card seeded at 1/2 and confirm the badge drops to zero, and
check a notebook whose due count matches the cards served.

## 2026-11-26 — Today's review: the ladder now has a run behind it

The notebook could say *which* mistakes were due and could not put one of them
in front of the student. "Retry similar" opened a generic drill, and the mastery
gate counted correct re-attempts that nothing was producing — so the two best
ideas in the notebook were labels. Both are now wired to the same run.

**`getDueMistakes()`** (`app/actions/mistakes.ts`) returns the unmastered rows
whose ladder says due now, **with full question bodies** — the notebook's own read
only carries the stem, and a run has to be answerable. Each item carries its
`reviewId`, the correct streak already banked, and the ladder label, so the drill
knows what the answer should progress before it renders.

**`MistakesDrill` records attempts.** This is also a bug fix: its header claimed
"the server already recorded the attempt through the normal practice path" and
nothing did — it was a local flip with a verdict. Every pick now goes through
`recordAnswer`, the shared seam the drills and the daily quiz already use, which
means:

- a correct answer lands in `question_attempts`, which is the **only** evidence
  the mastery gate accepts, so `Mastery 1/2 → 2/2` is earned rather than claimed;
- a wrong re-answer reaches `captureWrongAnswer`, so the notebook's own writer
  re-dates the mistake, resets its streak and puts it back on tomorrow's list —
  the notebook now feeds itself;
- "Confirm mastery" only appears at two in a row, and the server re-counts the
  attempts before accepting it, so the button cannot outrun the evidence.

**The run is reachable.** A "Today's review" panel sits above the list with the
due count, the next re-check when nothing is due, and a **Start review (n)**
button; the page switches to the drill and back. `masteryStreaks()` was extracted
so the notebook and the run compute the same streak from one query rather than
two copies of the rule. The unreachable `MistakeNotebookClient` is deleted — it
was the only other caller and nothing rendered it.

**Verified:** `tsc` 0 · `eslint` 0 on all three touched files · `next build` 0 ·
prod server on `:3245`: `/` and `/start/mdcat` 200, `/dashboard/mistake-notebook`
307 → `/login` for a guest.

**Not verified:** the run itself. No Supabase session here and no demo password
in the repo, so the due fetch, the attempt writes, the mastery confirm and the
re-dating on a wrong answer are type-checked and built but not exercised against
`edweb`. This is the one loop worth watching on the first signed-in test.

## 2026-11-26 — Mistake Notebook v2: grouped by how you missed it

v1 had the parts and no view. The notebook now answers the question a student
actually has — *what kind of mistake is costing me marks?* — instead of showing
one chronological list of forty cards.

**Grouped by error type.** `ERROR_BUCKETS` / `bucketFor` in
`lib/mistakes/classification.ts` map every classification into exactly one of
four groups, so no mistake is counted twice: **Wrong answer** (includes
`repeatedly_missed`, which keeps its own badge on the card), **Guessed**
(`guessed_correct` + `guessed_incorrect`), **Too slow**, and **Flagged, still
wrong**. Groups render as sticky-headed sections with a count each, and cards
inside a group are due-first. The old "by classification" footer is gone — the
sections are the same information, in the place you can act on it.

**The signals are real, not decorative.** A bucket that is always empty is worse
than no bucket, so three of the four are derived from data the app already
writes (`lib/mistakes/capture.ts`, run after the response):

- *flagged* — the question is in `question_bookmarks`, which is literally "flag
  for review";
- *too slow* — the answer took 90 s or more;
- *wrong* — everything else, with `priorWrongCount` counted from
  `question_attempts` so a third miss on the same question is labelled
  `repeatedly_missed`.

*Guessed* is the one thing no table can see — a guessed-but-right answer and a
known-but-right answer are identical rows — so it is a one-tap attestation in
the notebook (`markMistakeGuessed`), which moves only the classification and
never touches `updated_at`, because that timestamp anchors the ladder and
re-labelling a mistake must not restart its clock.

**Already in place and unchanged:** the 1/3/7-day ladder
(`lib/mistakes/schedule.ts`) with "Due today / Overdue by 2 days" on every card,
the mastery gate (two consecutive correct re-answers, enforced in the action as
well as the button), and the single-press "make cards from all new mistakes".
The stats strip now shows **Due today** instead of a category count, because one
is a to-do and the other was trivia.

**Verified:** `tsc` 0 · `eslint` 0 on all four touched files ·
`lib/mistakes/classification.test.ts` 9/9 · `next build` 0 · prod server on
`:3245` serving `/` and `/start/mdcat` 200 and redirecting
`/dashboard/mistake-notebook` 307 to `/login` for a guest, which is the correct
boundary.

**Not verified:** the grouped screen itself, and every signed-in write behind it
(capture with the new signal queries, the guessed attestation, the mastery gate,
bulk cards). This checkout has no Supabase session and I will not write to the
production `edweb` tables without approval, so those paths are type-checked,
unit-tested where they are pure, and built — not exercised against the database.

## 2026-11-26 — The account card moved above the demo on a phone, and the notebook finally has a writer

Two things, both from the review.

**The signup page on mobile.** `/start/<test>` was one grid in DOM order `heading →
demo → account`, so on a 379px screen a visitor read a five-question drill and
only then reached the form — the page said "practise first, sign up if you like"
with its layout, whatever the copy said. The grid is now three items: the
heading block (`lg:col-start-1 lg:row-start-1`), the account card
(`lg:col-start-2 lg:row-span-2`), and the demo (`lg:col-start-1 lg:row-start-2`).
On a phone that is heading → account → demo; on `lg` it is the same two-column
split as before, with the card still sticky. The "Also open" link moved up into
the heading block, where it belongs now that the demo is last.

**The mistake notebook had no writer.** The recovery page had classification,
miss reasons, mastery state and flashcard conversion, and nothing anywhere in
the app inserted into `mistake_reviews` — so a student who missed twenty
questions opened an empty notebook, forever. `lib/mistakes/capture.ts` is the
writer, called from `insertAttempt` (the one path every surface records through)
with Next's `after()`, so a bookkeeping row never delays the answer on screen.
Rules it keeps: one row per student+question with no attempt attached (re-missing
refreshes it instead of duplicating), a fresh miss clears mastery because the
question is by definition not mastered, and every failure is swallowed — the
notebook is a layer on top of practice and practice must never fail because that
table is missing.

On top of the writer, the three things the review asked for:

- **The 1/3/7-day retry rhythm** (`lib/mistakes/schedule.ts`, pure functions).
  A mistake comes back 1 day after the miss, then 3, then 7, keyed on correct
  re-answers since that miss. No scheduler, no new column: the date is computed
  from the row's own timestamp. Cards now carry "Due today" / "Overdue by 2
  days" / "Due in 5 days" and the list sorts due-first, so three things worth
  doing today are not buried under forty that are not due until next week.
- **The mastery gate.** "Mark mastered" used to be one tap that meant nothing.
  Mastery now requires two consecutive correct re-answers on that question
  after the miss, counted from the student's own `question_attempts`, and the
  gate is enforced in `updateMistakeReview` as well as in the button — a client
  calling the action directly gets the same refusal. The card shows
  `Mastery 1/2` and how many more it needs. `bulkMarkMastered` (an ungated
  bypass, unused anywhere) is gone.
- **Cards from all new mistakes.** `mistakesToFlashcards([])` turns every
  unmastered mistake without a card into one, in a single insert, deduped on
  `source_mistake_id` so a second press reports "already there" instead of
  doubling the deck. One button, because making a student press it forty times
  is how a review surface stops being used.

**Also in this pass:** a "What we do not claim" section on the landing page
(no guaranteed score/seat/rank, no invented papers, no calculator where the
centre bans one, no "proven" schedule, no padded numbers) placed immediately
before the FAQ; one new FAQ answering "Do you promise a score or a rank?"; and
the diagnostic's result screen now opens a drill already filtered to the
weakest subject (`/practice/session?subject=…&count=10`) instead of ending at
advice.

**Verified:** `tsc` 0 · `eslint` 0 on all nine touched files · `next build` 0 ·
prod server on `:3245` serving `/start/mdcat` and `/start/pma` 200 with the
account card at byte 10,138 / 9,661 and the demo at 18,535 / 18,055 — i.e. after
it, which is the fix; `/` 200 with the limits section in the HTML;
`/diagnostic` 200.

**Not verified:** the signed-in writes. This checkout has no Supabase session,
so the notebook's insert, the mastery gate and the bulk card action are
type-checked and built but not exercised against the database. The insert
shapes are copied from `mistakeToFlashcard`, the already-shipping path into
`review_flashcards`, and from the `mistake_reviews` columns in
`supabase/migrations/20261110000000_mistake_recovery_mastery.sql`. The mobile
order was confirmed from the served DOM, not from a photograph of a phone.

**Still open from the review:** the cross-mock trend line (the autopsy itself
landed in the next entry), sub-60-second onboarding with Google (the button is
built on Supabase OAuth; the provider still has to be enabled in the project),
and the page-weight pass (`/` is still ~255 KB of HTML).

## 2026-11-26 — A mock result now says where the marks went

The mock result screen showed a ring, an accuracy, and a subject grid. "70%"
cannot tell a student whether that was thirty wrong answers, thirty blanks, or a
paper rushed through in half the clock — three different problems with three
different fixes. `MockTestPlayer`'s finished branch now computes an autopsy
before the subject grid: **Correct · Wrong · Left blank · Time used**, then one
line naming the biggest loss, the pace in seconds per answered question, and
what share of the clock the paper took. All of it is derived from the answers
the student just gave and the timer they just watched, so nothing is guessed and
no new storage is involved.

A cross-mock trend line is still open: it needs a stored per-mock result (today
the attempts land individually in `question_attempts`, with no mock id tying
them together), so drawing a line now would mean either a new table or a lie
about which points belong to the same paper. Left as the next piece.

**Verified:** `tsc` 0 · `eslint` 0 errors on the file (one pre-existing
unused-import warning) · `next build` 0.

**Not verified:** the rendered screen. The mock player only exists behind the
dashboard's sign-in, and this checkout has no Supabase session, so the autopsy
block is type-checked and built but has not been seen filled in.

## 2026-11-26 — The player can keep a question now (P0 from the review)

The review's P0 was one sentence: a wrong answer should become a flashcard in one
tap, inside the player, and the player should offer bookmark and report. Bookmark
already existed; the other two did not. `components/practice/QuestionActions.tsx`
now sits beside every question in both players — the signed-out drill at
`/practice/session` and the dashboard quiz player — with **Save to card** and
**Report**, and no answering required first: a guessed-but-correct answer is the
mistake a right answer hides, and a broken stem should be reportable before you
try to answer it.

**Save to card** takes the stem as the front, and the keyed option plus the
written rationale as the back (`app/actions/practice-cards.ts`). It writes into
the same `review_flashcards` table the mistake notebook already writes to, so a
card made mid-drill is scheduled by the FSRS scheduler that is already in the
repo — it does not land in a second, unscheduled list. It is idempotent: a
question already turned into a card reports "Already in cards" instead of making
a duplicate, keyed on `source_question_id` for bank questions and on the stem for
bundled ones. Guests are told the truth — the button becomes "Sign in to keep
this card" and links to signup, matching the rule that nothing is written for a
guest anywhere in this app.

**Report** asks for a reason from a fixed list (keyed answer wrong / wording or
typo / missing figure / duplicate / other), takes an optional note, and writes a
structured line into the existing `feedback` table with the question id, subject
and page — so it arrives in the admin triage screen that already exists rather
than in a new one. It returns a receipt ("Received — a human will check it
against the source"), and it works signed out, anonymously, because a student
who spots a wrong key should not need an account to say so.

**Keys:** `F` saves a card, `R` opens the report, `Esc` closes it, and all three
ignore keystrokes while a field has focus.

**Verified:** `tsc` 0 · `eslint` 0 on all five touched files · clean
`next build` 0 · the served HTML for `/practice/session?subject=Biology&count=10`
carries both controls · in a live guest tab: "Save to card" becomes "Sign in to
keep this card" rather than silently doing nothing, and the report panel opens
with all five reasons and "Send report".

**Not verified:** the signed-in write itself. This checkout has no Supabase
session, and the report action inserts into the production `feedback` table, so
neither was exercised against the database — both are type-checked, built and
UI-verified only. The insert shape is copied from `mistakeToFlashcard`, which is
the already-shipping path into the same table.

## 2026-11-26 — Every test tile now lands on that test's own front door

The homepage picker was handing every student straight into a drill. For
somebody who had not decided yet that is the wrong first screen: eight tiles,
eight bare question lists, and the account — the thing the whole product runs
on — was reachable only from a nav link. This adds the missing step: a start page
per test, with the demo, the cards and the clock on the left and the signup form
already set to that exam on the right.

**`/start/<test>`** — `mdcat`, `nums`, `nust`, `giki`, `lums`, `usat`, `pma`,
`issb`; all eight tiles on `app/page.tsx` now point here. `lib/test-start.ts`
holds one row per test: headline, honest blurb, which bundled bank the demo draws
from, which subject decks apply, and the exact value the signup form's exam field
should arrive pre-selected with.

**The left side is a real demo, not a mock-up.** Three tabs, all of them the
product's actual parts:

- **Demo questions (5)** — five real questions from that test's own bank, picked
  one per subject in bank order, so the same URL shows everyone the same demo and
  a screenshot means something. Tap an option or press 1–4; the answer is graded
  and the written rationale appears. PMA's SVG figure questions are filtered out
  because the demo is text — a figure question with empty options would be a
  broken card, not a preview.
- **Flashcards** — the decks whose subjects that paper actually examines, two
  decks of six cards, flip on click or Space. MDCAT gets 12 cards; PMA and ISSB
  get an explicit "no deck written yet" panel with the reason, because inventing
  a defence deck to fill the tab is the exact thing this product does not do.
- **Focus block** — the same pomodoro as the drill, now genuinely the same code:
  the timer moved out of `StudyTools` into `lib/use-focus-timer.ts` and both
  surfaces run it, so a block started on the start page is the block the drill
  shows. One implementation, one deadline in `localStorage`.

**Per-test copy is per-test and checkable.** ISSB keeps to verbal and non-verbal
reasoning because that is what ISSB screens; USAT says out loud that no
calculator is permitted at USAT centres; GIKI and LUMS say they draw from the
shared engineering bank and that one account covers all of it; NUST's decks are
labelled "subject decks, not NET-specific" rather than dressed up as NET decks.

**Two routing defects found while checking, both fixed.** `/start/nope` answered
**200** with the 404 body: awaiting `searchParams` opted the route out of
prerendering, the response began streaming before the page could decide the slug
did not exist, so the status line was already sent. The page no longer reads the
query string, the eight slugs prerender (`● /start/[test]`), and `dynamicParams =
false` makes the router itself refuse anything else — `/start/nope` and
`/start/issb-e` now both answer 404, verified with curl.

**A third defect, found only in the browser:** the deck tab filtered by subject
alone, so the MDCAT page opened with "USAT-M Verbal: High-Yield Vocabulary" as its
first deck — a USAT deck on a medical front door. Decks carry an optional `tests`
list; that list now decides where a deck may appear, and a deck without one (the
PMDC-family subject decks) still travels. MDCAT now shows The Cell & Organelles
and Biological Molecules.

**Verified:** `tsc` 0 · `eslint` 0 on all six touched files · clean
`next build` 0 with `/start/[test]` prerendered · 200 on all eight start pages
and `/` · 404 on two invented slugs · served HTML for `/start/mdcat` carries
"Demo questions (5)", "Flashcards (12)" and `value="MDCAT"` · `/start/pma`
carries "Flashcards (0)" with `value="PMA Long Course"` · `/start/issb` carries
the reasoning bank and `value="ISSB Intelligence"` · the homepage emits exactly
eight `/start/*` hrefs, one per tile.

**Verified in a live tab, 1280 and 379 CSS px:** the demo card sits 56→800 and the
signup column 840→1224 on one row with a 40px gap and 0 horizontal overflow;
answering option A grades green with the rationale ("Mitochondria are called the
powerhouse…"), Next moves to question 2 and the reveal resets; the card flips
from "Smallest structural and functional unit of life?" to "The cell." and Next
resets it to the question face; the focus block runs 25:00 → 24:58 with the
button on Pause; the form's exam field reads `MDCAT` on the MDCAT page and
`PMA Long Course` on the PMA page; PMA's deck tab says "No deck written yet / No
defence deck is written yet" instead of showing an empty viewer; at 379 the tabs
wrap to two rows, the form sits below the demo, and overflow is 0.

**Not verified:** actually submitting the form from a start page. The exam field
arrives pre-set, but the signup round-trip needs a live Supabase session this
checkout does not have, so the submit path is the one already shipping on
`/signup` and nothing here was proved against the database.

## 2026-11-26 — Practice tools on every drill, and the tokens those pages were never using

Two things landed together, because the second was found while testing the first.

**Study tools beside every question.** `components/practice/StudyTools.tsx` +
`lib/exam-tools.ts`, wired into `/nust/practice`, `/usat/practice`,
`/pma/practice` and the full-focus player at `/practice/session` (so MDCAT
topicals and past-paper runs get them too):

- **Focus block** — pomodoro at 25/5, 15/3 or 50/10, with start/pause/reset. The
  deadline is stored, not a counter: reload mid-block and it resumes at the real
  remaining time instead of restarting at 25:00, and a block that already
  expired is not silently restarted. State is initialised from a resolved
  snapshot read outside render rather than restored in an effect, so no cascade
  render and no `Date.now()` during render.
- **Calculator** — a real one: recursive-descent parser over the displayed
  string, `12+7×3 = 33`, `250×15% = 37.5`, brackets, an `Error` state on
  anything it cannot read. No `eval`.
- **Decks** — a link to the flashcard decks where they exist (MDCAT, NUMS,
  USAT-M), and a disabled control with an honest reason where they do not
  (NUST, PMA): "Engineering decks are not written yet", not a dead link.

**The calculator is not presented as an exam allowance, because it is not one.**
Checked against what the boards publish: UHS's MDCAT advertisement lists
calculators among the strictly prohibited items, PMDC's rules say the same, and
HEC's candidate instructions forbid calculators at USAT centres. NUST and
PMA/ISSB publish no rule — which is not permission. So `lib/exam-tools.ts` has
two states and no "allowed" state at all, the panel is labelled "Arithmetic
aid", and the note under it is per-exam and blunt.

**The drill pages were built on tokens this codebase does not define.**
`bg-card`, `border-border`, `text-foreground`, `bg-secondary` appear throughout
those three pages; measured in the browser, `bg-card` resolved to
`rgba(0, 0, 0, 0)` and `--card` to an empty string — every "card" on those pages
was transparent and every border was falling back to `currentColor`. Mapped to
the design system that exists (`--srf-1/2/3`, `--line-1/2`, `--line-signal`,
`--tint-signal`, `--signal-*`, `--steel-*`, `--field-1`). While there, USAT's
purple and PMA's amber — two more palettes nothing else on the site uses — became
the one primary the rest of the product already runs.

**Defects found and fixed while testing:**

- USAT's `nextQuestion`/`prevQuestion` called `setSelectedAnswers({})`, so
  walking back through a timed run silently erased every answer recorded so far.
  Navigation no longer touches the answer map.
- The tools dock started bottom-left and covered the answer options at 1280px.
  It is now a vertical rail on the right from `sm` up (clears the question card
  by 141px at 1269 CSS) and a centred horizontal dock on phones, with `pb-28` on
  the drill mains so the end of the content scrolls clear of it.
- The first panel was translucent over `backdrop-blur`, which smeared the card
  behind it into the display. Both tones are opaque now.

**Verified:** `tsc` 0 · `eslint` 0 on all seven touched files · clean
`next build` 0 · 200 on `/`, `/topicals`, `/past-papers`, `/flashcards`,
`/nust/practice`, `/usat/practice`, `/pma/practice`,
`/practice/session?bank=usat`, `/practice/session?subject=Biology&count=10` ·
timer measured 25:00 → 24:51 with the button flipping to Pause and the deadline
persisted · calculator measured `12+7×3 = 33`, `250×15% = 37.5`, `12+×3 = Error`
in rose · deck link `href="/flashcards"` on USAT, disabled generic on NUST ·
desktop (1269) and phone (379) both 0 horizontal overflow, card background now
opaque `rgb(17, 25, 23)`.

**Not verified:** the flashcards page's own deck filtering beyond the link
target, and the drill pages' behaviour signed-in against Supabase — this checkout
has no working local auth session, so those paths are typecheck/build only.

## 2026-11-26 — Hero, second pass: four elements on each side

Reading the previous commit with fresh eyes, the hero still repeated itself. Cut:

- **"no fees, no card"** from the status line. The picker paragraph 150px below
  says "All eight, one account, free during beta", and the card said "no
  account" again — three statements of one fact inside one screen.
- **The fine-print paragraph and its rule.** Its content is the picker
  paragraph's second sentence, almost word for word, a scroll-inch away. The
  hero now ends on the buttons.
- **The card's "2 min" pill.** The primary button says "2-minute" already.
- **The card's four-row spec table.** "Questions 10" restated the ten ticks
  above it; "Subjects 4" and "Account: not needed" restated the sentence
  directly above it. Only "Result by subject" carried information the card did
  not already give, so it moved into that sentence.
- **The card's "Start the diagnostic" link.** A third route to `/diagnostic` on
  the same screen as the primary button 300px to its left. The card is a
  preview of what that button opens, not a second door.
- **The card's status dot.** Two identical 6px dots in one viewport is a tic,
  not a signal.

What is left is four elements per column: status line · headline · paragraph ·
two buttons, and label · title · sentence · ten-question strip.

**Layout defects this pass found by measuring, not guessing:**

- The column rule had only the card's height, so it began at y=210 and ended at
  y=500 while the copy ran 144 → 566: a bracket floating in the middle of
  nothing. `lg:self-stretch` on the aside plus flex centring makes the rule
  span the row exactly — at 1299px CSS it is now 144 → 566.2, the copy's own
  top and bottom. Measured: gutters 97.5 / 97.6px, boundary at x=677, text
  clearing the rule by 56px, card starting 56px after it, card centred in the
  column to 0.0px, zero horizontal overflow.
- The card title's hard `<br />` produced a widow below 640px ("An honest
  starting / point."). The break is now `hidden sm:block`, so the two sentences
  run as one flowing line under `sm` and still break deliberately above it.
- The card is capped at `30rem` below `lg` so a stacked card does not stretch
  into a banner, with `lg:max-w-none` so the desktop card edge still lands on
  the container's right gutter.

Gates: `tsc` 0 · `eslint` 0 · clean `next build` 0 · browser at 1299, 1026 and
345 CSS px with zero horizontal overflow · contrast measured 7.23 / 13.19:1 for
the status line, 8.19 / 9.39 body, 5.65 card label, 8.62 card copy (light /
dark).

**Tooling note:** `next build` served stale HTML twice even after `rm -rf .next`,
so a browser read is not evidence on its own — grep `.next/server/app/index.html`
for the string that changed before trusting one.

## 2026-11-26 — Hero reworked: no gradient phrase, no glow

The pass before this one gave the hero a radial key light and a jade gradient on
the last clause of the headline. Both are the house style of generated landing
pages — a soft halo behind the type, and a two-colour gradient across one
phrase — and the founder called it. It reads as decoration applied to a page,
which is the opposite of what an entry-test product should signal.

The hero is flat now, and structure does the work instead:

- **One ink.** The headline is `--steel-100` on the field, one weight, 3.35rem
  at desktop, three lines. No background-clip, no transparent fill, no second
  colour.
- **A hairline, not a halo.** The two columns are separated by a 1px
  `--line-2` rule on the card column (`lg:border-l`), the same machined-seam
  language the rest of the site already speaks. It costs nothing to paint and
  survives both themes.
- **Status line, not capsule.** "Free during beta" lost its brass pill. It is
  now a 6px dot, the phrase in champagne caps, and "no fees, no card" in
  steel-400 next to it. A caps label plus a plain sentence is how a spec sheet
  reads; a bordered pill holding two facts is how a template reads.
- **Footnote under a rule.** The "questions are written by us" line sits below
  a hairline now, so it belongs to the claim above it instead of floating as
  loose grey text.
- **The card is a panel.** `card-sheen` (a light sweep on hover) is gone, the
  radius dropped to `--r-4` and the shadow to `--shadow-md`. Its content is
  untouched — still the real ten-question draw: ten ticks, four subjects, no
  account, result by subject.
- **Scale.** The headline came down from 3.95rem to 3.35rem: at the old size it
  ran four lines and pushed the primary CTA to the fold on a 900px-tall screen.

Kept: the `.hero-intro` stagger (subtle, reduced-motion safe) and the arrow that
moves on the CTA. The picker's eight tiles are unchanged.

**Measured:** `tsc` 0 · `eslint` 0 · clean `next build` 0, with `hero-aura` and
`hero-accent` absent from the built HTML. Browser at 1440 and 390 in both
themes: no horizontal overflow, the hairline renders only at `lg`, the headline
is three lines at desktop and four at phone width, and the light theme measures
16.5:1 for the headline on paper.

**Note for whoever reads the entry below this one:** it describes the glow and
the gradient. That is the history of that pass, not the current page. This entry
supersedes it.

## 2026-11-26 — The hero stops repeating itself, and gains a light

The hero's right-hand plate said three things at once: "Covered on Apex",
"Eight papers", "1 account". None of them is a fact a student came for, and the
eight names under them were the same eight names the picker lists one screen
below — coverage stated twice, in a label that read like an invented statistic,
next to a claim ("1 account") that is a feature of signing up, not of the
product. The founder's words for it were shorter.

It is now the product's own opening move, drawn: the ten-question diagnostic,
with its real shape on the card — ten ticks, four subjects, no account, a
subject-by-subject result at the end. Every one of those is what `/diagnostic`
actually does (`TARGET_SUBJECTS` in the route, the subject breakdown in
`DiagnosticPlayer`), so the card is a preview, not a poster. The picker below
keeps the eight tests and now carries their glyphs, which is where the plate's
icons belonged all along.

The first screen also had no light in it. The landing canvas had been left with
no decorative layer at all — a flat near-black rectangle behind three lines of
type — so this adds one static `hero-aura`: two radial washes, jade from the
left and a trace of brass from the right, masked out before the picker. No
filter, no animation, no frame budget, and it does not touch the per-frame
property writers in ScrollEffects.

Type and motion, in the vocabulary the page already owns: the headline runs a
touch larger with tighter tracking and one gradient phrase
(steel-100 → signal-200 → signal-300; measured 16.4 / 12.5 / 9.8:1 on the dark
field and 16.5 / 7.8 / 6.2:1 on paper, so the phrase never dips below AA in
either theme). The copy column rides the existing `.hero-intro` stagger, which
had been written and never used, and the CTAs gained an arrow that moves on
hover. The section now carries `aria-label="Hero"`, which is what ScrollEffects
queries for the exit drift and the blob parallax — those two behaviours were
dead code on this page before.

Deliberately not done: no framer-motion in the hero. The library is already a
dependency, but pulling it into the homepage bundle for one magnetic hover is
the "vibe coded" trade — a bundle cost for a decoration — when the page already
has a CSS reveal vocabulary. If it goes in later it should be for a component
that needs springs, not a button.

One fix riding along: the step copy promised the diagnostic runs "across five
subjects". It draws four (Biology, Chemistry, Physics, English).

**Gates:** `tsc` 0 · `eslint` 0 on `app/page.tsx` · `next build` 0.
**Gotcha for the next agent:** the first `next build` after the rewrite still
served the old homepage — `.next` had to be deleted before the build picked the
change up (Turbopack's persistent cache kept the previous prerender). Always
grep `.next/server/app/index.html` for the new string, not just the source.
Live smoke on the clean build (`:3232`): home 200 with "Free diagnostic" and no
"Covered on Apex"; `/diagnostic` and `/topicals` 200. Browser run at 1440, 768
and 390: no horizontal overflow, card 489 px wide inside the grid, ten ticks
rendered, gradient and aura both applied in DOM, light theme measured above.
Only console error is the pre-existing `POST /api/telemetry` 503, which this
change does not touch. **Not pushed** — deployment budget, per instruction.

## 2026-11-26 — The only live guide was still talking about a sitting that already happened

`/blog/mdcat-guide` is the one published guide on the site and the page a
student arriving from a search for "MDCAT" is most likely to read. It was
written on 10 September 2026, for an exam still eleven days away, and nothing
since had told it otherwise: "The MDCAT 2026 exam is scheduled for Sunday,
September 20, 2026", "Final week (that's now)", "if you planned around August,
recalibrate now". On 26 November that is a page confidently describing the past
in the future tense — the same failure `/faq` had, in the place where it costs
most.

The guide now opens with the cycle's status before any advice: the 2026 MDCAT
and NUMS sittings were held on 20 and 13 September 2026, neither body had
published a 2027 date, fee or syllabus when the page was last checked
(`formatReviewedOn(CONTENT_REVIEWED_ON)`), and the pattern and study plan below
still hold while the dates do not. The date section is past tense with its
source, the plan's "final week (that's now)" is just "final week", and the
syllabus advice points at "the year you are sitting" rather than "the current
year". The check date comes from `lib/dated-claims.ts`, not from a second copy
of the fact. Its lone "← Back to Blog" link became the same breadcrumb trail —
visible plus BreadcrumbList — the other deep pages carry, and `dateModified`
reads the register instead of a date the page had outgrown.

`/blog`'s card for the guide also carried an exact marks split — "Biology 81,
Chemistry 45, Physics 36, English 9, Logical Reasoning 9" — that no page we own
sources, while the guide itself tells the reader to check the official split on
pmdc.pk. The card now claims only the 180 MCQs and the three hours, which the
guide and the FAQ both stand behind.

**Also measured, not inferred:** the light-theme contrast of the pinned
`.dark-surface` pages. Every text/surface pair used on those pages now has a
number (worst 5.12:1 in light, 5.49:1 in dark), and a real browser run of
`/blog/mdcat-guide` at 360 and 390 px with `data-mode="light"` confirms the
surface stays #0A0F0D, links resolve to #AFE9D4 at 14.19:1, muted text at
6.15:1, and nothing overflows horizontally.

**Gates:** `tsc` 0 · `eslint` 0 on both touched files · `next build` 0. Live
smoke on the production build (`:3231`): the guide 200, carries the cycle note,
the past-tense date heading and the BreadcrumbList, and contains none of "is
scheduled for", "Back to Blog", "recalibrate now" or "current year"; `/blog` no
longer prints the split. **Not pushed** — deployment budget, per instruction.

## 2026-11-26 — The prep map's missing half: lateral links, and a FAQ that was dating a past exam

The map put every test, subject and paper year one click from the homepage, and
then stopped. Below it, the 47 chapter-drill pages — the deepest content on the
site — carried two outbound links each: their hub and the footer. The notes
pages carried none to the drills. The eleven board pages carried one, back to
the hub. A crawler could reach all of it and then had nowhere to go.

Drill pages now end with the rest of their subject: every sibling chapter with
its question count, the whole-paper sets, the subject's hub anchor, and the
matching notes page. Notes pages gained the chapters they actually cover, read
from the same registry the drill route resolves, plus links to the other
subjects. Board pages list the other ten boards and point at the syllabus they
test. `/topicals` groups gained `id="<subject>"` so "all chapters" lands on the
subject rather than the top of the page. Deep pages replace their single "←
back" link with a real breadcrumb trail, and the BreadcrumbList ships with it —
structured data only where the trail is visible.

The map's heading overclaimed. It read "Every page, one click from here" and
listed 25 of the site's ~77 indexable URLs; it now says what it is — every test,
subject and paper year.

**The FAQ was dating an exam that had already happened.** It is 26 November
2026 and `/faq` still said the 2026 MDCAT "will be held on" 20 September 2026.
`lib/dated-claims.ts` now holds every time-sensitive sentence with the day it
was checked, the day it must be checked again and its official source. The FAQ
reads its check date from there, says the 2026 cycle is over, and says plainly
that neither PMDC nor NUMS had published a 2027 date, fee or syllabus when
checked. The same register feeds the sitemap: `lastModified` was `new Date()` on
every URL at every build, which is how a crawler learns to ignore the signal.

Four public pages were still hard-coded dark without declaring `.dark-surface` —
`/past-papers`, `/faq`, `/resources` and the published guide. In light mode they
inherited the light navbar and ivory footer around a black canvas, and
`--color-accent-light` resolved to the light-theme jade on black for every
heading: the same defect `/blog` needed 23 → 0 runs to clear.

`/blog` also advertised "MDCAT and NUMS guides are published" when only the
MDCAT guide exists, and rendered five "Not published yet" tiles above it. One
guide is now what the page says, and unpublished cards no longer render.

**Gates:** `tsc` 0 · `eslint` 0 on all twelve touched files · `npm test`
115/115 · `next build` 0. Live smoke on the production build (`:3230`): all nine
touched routes 200; `/faq` 0 "will be held on"; `/notes/biology` 36 drill links;
a drill page 52 sibling links and one breadcrumb; `/past-papers/uhs-mdcat` the
board list; `/blog` 0 unpublished tiles; `sitemap.xml` carries 2026-11-26.
**Not done, deliberately:** the custom domain, Search Console and analytics need
the founder's accounts (the site still canonicalises to
`edweb-nine.vercel.app`); new guides need sourced research; per-page OG cards
and a mobile performance pass need a design and a measurement first.
**Not pushed** — deployment budget, per instruction.

## 2026-11-26 — A prep map on the homepage (not pushed)

The site publishes fourteen public pages that matter to a student and the
footer linked five of them. The notes library was reachable only by knowing it
existed; a chapter's questions needed a guessed URL; the paper boards were two
hops away through a hub with no per-year anchors. That is the difference
between a site a crawler can map and one it samples.

The new section sits between the method and the FAQ and lists every test, all
four notes subjects plus USAT-M, and every paper year with the examining bodies
that sat it — 39 links, 25 distinct destinations. Every entry is derived from
the registry that owns it: `PUBLIC_NOTES_SUBJECTS` for notes, `papersByYear()`
for years and boards. The board slug rule moved into `lib/past-papers.ts` so
the map and `/past-papers/[board]` cannot disagree about an address, and the
hub's year groups gained `id="papers-YYYY"` anchors so a year link lands on the
year it names instead of the top of a long page.

Honesty: no year is listed that we hold no paper for, no board is listed that
has no page, and the column's footnote says the years are sittings we hold
rather than sittings we have every paper from.

**Gates:** `tsc` 0 · `eslint` 0 · `next build` 0 · `npm test` 115/115. Live
smoke on the production build: all 25 map destinations return 200 and every
anchor id exists in the target HTML; no horizontal overflow at a 360px
viewport (scrollWidth 327). Section heights read 0 in the preview panel (its
known zero-rect bug), so the 360/390/768 stacking was checked by class
inspection, not by measured layout. **Not pushed** — deployment budget.

## 2026-11-26 — Second pass over the light-mode batch (not pushed)

Read the previous commits as a stranger would. Two things were overbuilt: the
switcher wrote the mode into state, then into the document, and the provider
broadcast it again — one path now sets it and everything else listens. Three
rules were dead: a duplicate `html, body` pair and the whole `.omr-field` block
that outlived the painted OMR canvas.

The real bug was unseen because every page had been checked in dark. In light
mode a page that paints its own black canvas still inherited the light navbar,
so the wordmark sat at 1.1:1 and "All Tests" at 2.3:1 over the blog. Pages now
declare `.dark-surface`; inside it the argument tokens, the nav material and
the compatibility aliases are pinned to the dark set. The aliases mattered
because `--color-accent-light` resolves where it is declared (`:root`), not
where it is used, so pinning `--signal-*` alone left it handing the page the
light-theme jade. Failing text runs on `/blog` went 23 → 3 → 0.

The portal is a deliberate dark island in both themes, and admin, daily quiz
and account-deleted stay hard-coded dark for the same reason: they mix white
text with token surfaces, and flipping them needs a component-by-component
pass that is not worth doing before launch.

**Gates:** `tsc` 0 · `eslint` 0 · `next build` 0 · `npm test` 115/115.
**Not pushed** — Vercel deployment budget, per instruction.

## 2026-11-25 — Studied `elite-cadet-prep`; three craft fixes applied (not pushed)

Compared the cadet site's design guide and token sheet against ours. It is
stronger in four places: a documented curation rule for effects (one WebGL
engine, motion only where it means something), optical type rules, native
control theming, and section-level seams that make a long landing read as one
machined object. Three of those are portable without importing its gold-on-
black identity.

`color-scheme` now follows the mode. Without it, Windows Chrome paints
`<option>` popups, date pickers and autofill white while the text stays light —
the cadet guide documents exactly this bug. `::selection` was still hard-coded
to the retired blue at line 355; it now uses `--rgb-signal`. A`.section-seam`
utility adds the hairline that brightens toward the centre, used above the
landing stat band, and film grain drops to 2.2% in light mode where 4.5% noise
over ivory reads as a dirty screen.

Their trust strip, founder voice, recently-updated strip and link-dense prep
map are worth building next, but they need real content (verified dates, a
first-person bio) rather than placeholders, so they are not in this commit.

**Gates:** `tsc` 0 · `next build` 0 · `npm test` 115/115. **Not pushed** — Vercel
deployment budget, per instruction.

## 2026-11-25 — Landing rebuild: new palette, real light mode, coverage plate

The landing page looked like a template because it was one: navy field, blue
signal, gold halo, and a painted radial-gradient backdrop with an OMR-dot
pattern behind the hero. Four things changed.

**Palette.** A new token layer at the end of `globals.css` replaces cold
navy/blue/gold with green-black paper, a jade action colour and oxidised brass
insignia. It is an override block on purpose — every existing component already
reads the same tokens, so nothing else needed rewriting. Measured on the
rendered page in light mode: ink 16.5:1, secondary 8.2:1, and the CTA gradient
starts at 6.4:1 for white.

**Light mode.** The four dark theme variants were removed (four shades of the
same palette is a preference menu, not a feature) and replaced with a real
light mode: ivory paper, ink type, deep-jade links, its own shadows and
hairlines. `data-mode="light"` swaps tokens; nothing is filtered or inverted.
The choice follows `prefers-color-scheme` on a first visit, is stored in
`med-prep-mode`, and is written before paint by the inline script in
`layout.tsx`, so there is no flash.

**The toggle** is a sun and a moon in the same 20px box: the outgoing icon
rotates 90° and shrinks while the incoming one settles. 520ms, one ease, and a
crossfade only under `prefers-reduced-motion`. It replaced the colour-dot
popover; `ThemeWheel` and the unused `landing/Hero` were deleted with it.

**Hero.** The Biology sample question is gone — it told seven of the eight
audiences the product was not theirs. In its place is a coverage plate: all
eight papers, each with its own glyph (stethoscope, calculator, chip, cap,
shield, brain), a "1 account" mark, and one honest line about which papers are
board-released. The OMR canvas was deleted, not just hidden. The beta pill now
stays on one line on a phone, and the floating feedback button is desktop-only
on `/` because it landed on the secondary CTA at 390px.

**Gates:** `tsc` 0 · ESLint 0 on every touched file · `npm test` 115/115 ·
`next build` 0. Rendered and checked at 390px in both modes: no horizontal
overflow, pill on one line, FAB off the CTA, light-mode contrast as measured
above. **Not verified:** desktop composition — the preview surface captures a
narrow crop of the panel, so any claim about the 1280px layout would be
invented.

## 2026-11-25 — Approval gate paused behind a switch; WhatsApp group removed

The review-by-hand queue was blocking every new account during a free outreach period, which loses signups for no revenue. The gate is **paused, not deleted**: `approveStudent` / `rejectStudent`, `/pending`, `/rejected`, `/suspended`, the profile `status` column and the middleware gate all remain. A new `lib/signup-approval.ts` reads `SIGNUP_APPROVAL` and defaults to `auto`; setting `SIGNUP_APPROVAL=manual` in the host restores the queue with no code change. Signup writes `status: 'approved'` together with phone/exam target (service client), first login promotes an existing **pending** account, and the Google OAuth callback does the same before routing. Only `pending` is ever promoted — a rejected or suspended account keeps its admin decision. Copy followed the switch: `/signup` shows "Accounts are active immediately during the free beta" instead of the three review steps, the success state links to sign-in rather than `/pending`, the login page hides its "check your application status" link, and the FAQ answer no longer says an admin approves accounts.

The WhatsApp **group** invite (`chat.whatsapp.com/…`) is removed from the landing page and the dashboard onboarding step, and the FAQ no longer advertises a group. The one-to-one contact link (`wa.me/<number>`) is untouched — it is the support channel — but the number in `lib/site.ts` is still a personal line and remains the only identity trail; swapping it for an email or a business number is a one-line env change (`NEXT_PUBLIC_WHATSAPP_NUMBER`).

**Domain shortlist, checked live against Verisign RDAP (404 = unregistered, 2026-11-25):** available — `apexentrytest.com`, `entrytestacademy.com`, `entrytestpro.com`, `pakentrytest.com`, `pakentryprep.com`, `apexpakistanprep.com`, `entrypointprep.com`. Registered — `apexprep.com`, `apexentry.com`, `apexacademy.com`, `apexpakistan.com`, `entrytestprep.com`, `entrytesthub.com`, `prepapex.com`, `meritprep.com`, `testgrid.com`. Recommendation: `apexentrytest.com` (keeps the working Apex name, describes the category, `.com` free); fallback `entrytestacademy.com`. Availability is not a trademark clearance.

**Gates:** `tsc` 0 · ESLint on ten touched files 0 errors (two pre-existing unused-import warnings in `app/dashboard/page.tsx`) · `npm test` 115/115 · `npm run build` 0. Production build on `:3214`: `/signup` shows the instant-activation copy, `/login` contains 0 "Check your application status", `/` contains 0 `chat.whatsapp`, `/faq` contains 0 "WhatsApp group". **Not verified live:** an actual signup creating an approved account — that would write a real row to the production database, so it needs the founder's own test address.

## 2026-11-25 — Wave 2: the study library stops calling itself a medical site

`/notes`, `/flashcards` and `/blog` led with MDCAT in the H1 and in the title tag, so a NUST or PMA aspirant who followed a link to study material was told the library was not for them even though the platform already serves those tests. The headlines are now the category — *Free Entry-Test Notes*, *Free Entry-Test Flashcards*, *Entry-Test Guides* — and each page states its real coverage in one line: medical-science notes and decks for MDCAT, NUMS and USAT-M, with an explicit "engineering and defence notes are not written yet". The claim is broader, the scope sentence keeps it true. Metadata, Open Graph and Twitter copy follow the same rule, and the keywords add the entry-test framing rather than dropping the MDCAT terms the pages actually rank for.

`/blog` also carried invented facts: five unpublished cards printed "September 2026" and a read time nobody measured, directly above a label saying the post was in progress. Those fields are deleted from the data (not just hidden) and the card footer now carries one honest status — *Not published yet* — while the live guide says *Written by us*.

`/exams` lost its leftover copy. The footer claimed "Original PMDC, HEC, and military-syllabus prep material", which asserts authorship of material the site does not own; it now says questions are written from each test's published syllabus, released papers are the boards' own, and the site is not affiliated with PMDC, NUMS, NUST, HEC or ISSB. The footer also links Notes, Flashcards, Past papers, Blog and Pricing, and the header exposes Notes and Flashcards from `sm` upwards, so the page is no longer a cul-de-sac.

**`/pending` was deliberately not changed.** Its "No email is sent" line is true in production: `approveStudent()` calls `sendStudentStatusEmail()`, which needs `EMAILJS_TEMPLATE_ID_APPROVAL` and the three EmailJS credentials, and those are absent in Vercel, so the function logs `template not configured` and returns. Deleting the sentence would hide a missing configuration and leave students waiting for mail that never arrives. The fix is to configure EmailJS and then change the sentence, not to remove it.

**Gates on this head:** `npx tsc --noEmit` 0 · ESLint on the five touched files 0 · `npm test` 115/115 · `npm run build` 0. Rendered checks on a production build (`:3213`): blog shows 5 × "Not published yet" and no invented dates, notes and flashcards show the new H1s, `/exams` shows the affiliation disclaimer. **Not verified:** the 360/390/768 visual sweep — the preview tab reported `visibilityState: "hidden"` and returned zero-size rects, so no honest phone-size claim can be made from it; `/notes` did report `scrollWidth == clientWidth` (no horizontal overflow) before the tab went hidden.

## 2026-11-25 — Wave 1 of the launch review: stop the site contradicting itself

The review's first finding was that `/exams` was calling working surfaces "Coming soon" and "In development". `lib/prep-space-registry.ts` now matches what a visitor can actually do: HEC USAT is beta because `/usat/practice` serves its bank, GIKI and LUMS are beta on the shared engineering bank, NUMS is beta with its released papers, and ISSB is beta as reasoning drills. Every summary says plainly what is shared or not simulated, so the page keeps its honesty without advertising a product that does not exist. The two registry tests that asserted the old "nothing available" state were rewritten to assert the new contract rather than relaxed.

The page now shows real bank sizes: `/exams` is a server component that passes `PORTAL_BANK_COUNTS` into `ExamHubSelector`, and 8 cards print `N questions in this bank` from the same numbers the practice pages use, so a card cannot outlive its bank. The admin readiness counters stopped assuming the union was wider than it is (all-beta narrowed the literal type and broke `tsc`).

Three defects from the review are fixed. `.nav-safe` declared `padding-left/right: env(safe-area-inset-*)`, which is zero on desktop Chrome; because it came after `.container-page` it cancelled that container's padding and put the logo at x=0 on a 390px phone — the inset is now added to the container padding at each breakpoint. PMA practice printed the literal string `Next Question &rarr;`; it is a real arrow now. The hero pill forced "no fees, no card, nothing to unlock yet" onto one line beside the badge; it wraps as its own line on phones and the copy is shorter.

`/nust/practice`, `/pma/practice` and `/usat/practice` are client components, so they could not export metadata and were serving the generic site title. Each got a route `layout.tsx` with its own title, description and canonical. The landing page's "6 Subjects" stat became `8 Test tracks` (from `TESTS.length`), each exam tile prints its real bank size or "reasoning drills", and a chip strip of all eight tests now appears above the fold on phones, where neither the sample card nor the grid is visible.

The anti-copy script ran on every route: text could not be selected anywhere, Ctrl+C was swallowed outside form fields, and every image was `pointer-events: none`. A reader could not quote a blog paragraph, and browser translation/reading aids broke. It now mounts only on `/practice`, `/dashboard`, `/mock`, `/topicals` and `/past-papers`, where the question content is, and images stay clickable. Verified in the browser: `getComputedStyle(document.body).userSelect` is `auto` on `/` and `none` on `/practice/session`. `/pricing` also stopped calling itself APEX PAKISTAN while every other header said MED Prep — it uses the site wordmark until the founder picks a name.

**Gates on this head:** `npx tsc --noEmit` 0 · ESLint on touched files 0 · `npm test` 115/115 · `npm run build` 0. **Live (prod build on :3210):** `/exams` renders 0 "Coming soon"/"In development" and 4 real counts; the three drill titles are route-specific; `/pma/practice` contains 0 `&rarr;`. Not verified: the visual result on a real phone, and the authenticated pages (approval still needs an approved test account).

## 2026-11-12 — Student goal ownership and stale-primary corrections (A1)

Closed the two approved A1 database/security defects without touching the rest of the Prep Space foundation. SEC-1: `mistake_reviews`, `review_flashcards` and `flashcard_decks` now use composite `(exam_goal_id, student_id)` foreign keys against `student_goals (id, student_id)`, with a preflight abort if cross-student references already exist and indexes for the new parent lookups. DB-2: `set_primary_goal()` can still demote a stale primary after its exam variant is retired, but only through its narrowed `SECURITY DEFINER` path; both updates remain scoped to `auth.uid()` and the target must be active on an active exam and variant. Direct student updates keep the existing RLS policy and still cannot reactivate a retired goal.

Regression coverage now exercises multiple goals, primary switching, pause/resume/archive, stale-primary switching, retired-variant reactivation denial, cross-student goal references, delete detachment and invalid exam/variant references. Gates on this head: `npm test` 94/94 · `npx tsc --noEmit` 0 · ESLint on the touched test 0 · `npm run build` 0. The migration was only applied inside the local PGlite test harness; it was not applied to hosted Supabase and nothing was deployed.

## 2026-11-09 — Zero-cost and reliability audit on `apex/confirm-edweb-boundary`

Verified the branch's four zero-spend changes instead of trusting the commits, fixed what was actually wrong, and left the database untouched.

**Verified working as claimed.** (1) `lib/jev.ts` is now a local no-op seam: `triageFeedback()` returns `null` and the file imports only `server-only` — no TypeSafe client, no network call, and the module never reads `TYPESAFE_API_KEY`, so a legacy key left in a host environment cannot create a charge (asserted by unit test). (2) Feedback submission is intact: `submitFeedback` still validates 3–2000 chars, resolves the student from the session (never the form), inserts into `public.feedback`, and returns the same error strings. (3) The two manual TypeSafe probe scripts are deleted on this branch. (4) WhatsApp outbound is disabled at both entry points — `/api/whatsapp/daily-quiz` returns 410 before touching the subscriber table, and the webhook's `start/join/subscribe` branch returns `disabled` — while STOP/unsubscribe is preserved and writes `is_active = false`. (5) The webhook POST requires a valid Meta HMAC over the exact raw body and returns 503 when `WHATSAPP_APP_SECRET` is absent — covered by three tests. (6) The maintenance cron no longer monitors TypeSafe or WhatsApp credentials; `vercel.json` is down to two crons, the Hobby-plan limit.

**Gates (run on this branch, this session):** `npm ci` from the lockfile OK · `npm test` 12/12 · `npx tsc --noEmit` exit 0 · `npm run lint` exit 0 · `npm run build` exit 0.

**Fixed in this pass.** `components/landing/Testimonials.tsx` still said "Cadet College Prep is new and growing" under a "MED Prep" heading — the last stale brand string on a public landing section. `lib/jev.test.ts` regained the `formatTriagePrefix` contract test the branch dropped, so the helper restored for the earlier Vercel build error is covered rather than merely present. `@typesafe-ai/sdk` and `resend` were removed from `package.json` + lockfile (6 packages): neither is imported anywhere — `lib/email.ts` posts to the EmailJS REST API directly — so the metered-provider SDK no longer sits in the tree waiting to be reconnected.

**Prepared, not applied:** `supabase/migrations/20261109000001_pin_function_search_path.sql` pins `search_path` on the three functions the advisor flagged and the checked-in SQL confirms are mutable (`public.duels_guard_update`, `public.races_guard_insert`, `public.leaderboard(integer)`). It rewrites no bodies and ships a read-only query for the six unindexed foreign keys plus a test plan. No schema, RLS, data or auth setting was changed.

**Still open (documented, not fixed):** the live `public.questions` table is empty, so bundled-bank attempts still cannot persist — `recordAttemptByQuestionKey` returns "Question not found" and the `.catch(() => {})` call sites hide it, so a practice run shows a verdict but writes no `question_attempts` row. `public.questions` SELECT is scoped to `status = 'published'` only, with no exam predicate. The live question banks ship inside client components on `/usat/practice`, `/nust/practice` and `/pma/practice`. Leaked-password protection remains disabled in Supabase Auth. `app/pricing/page.tsx` still shows five Rs. 0 plans whose "checkout" only sets client state — not an entitlement system and must not be presented as one.

## 2026-11-09 — Pricing honesty and read-only bank quality gate (feature branch)

On `apex/free-beta-truth-and-content-readiness`, replaced the fake pricing-page enrollment modal that collected a student's name/phone and then claimed a pass was activated without writing an entitlement. The page now explains the free-beta account-creation offer, links to signup and exam discovery, and explicitly states that it does not activate passes or grant entitlements. The isolated pricing-only preview for commit `7a3e4f4` reached Vercel `READY`; this is not a production deployment and the preview remains subject to preview access protection.

Added `lib/question-bank-audit.ts` and `lib/question-bank-audit.test.ts`, included in `npm test`. The auditor checks stable keys, duplicate keys/prompts, answer labels, subject/category presence, text options (while allowing figure-based PMA questions), and explanations. It is intentionally structural only: it cannot verify academic correctness, official exam alignment, provenance or exam ownership. No bank import, Supabase query/write, schema change, or production data change was made. Vercel's build for commit `4be6280` compiled successfully and completed TypeScript checking; the final deployment and the `npm test`/lint gates are still pending. The pricing-only commit `7a3e4f4` reached Vercel READY.

A fresh official-source review also led to truthful labels in the PMA/ISSB and mock-test surfaces: the 100-question MDCAT sample is now explicitly marked as scaled practice, the HEC pattern is labelled as the last located Balochistan/Ex-FATA Batch-IV scholarship pattern rather than standard USAT-M, and the ISSB option is described as a limited Verbal/Non-Verbal reasoning drill rather than a full ISSB simulation. The PMA practice page now changes its heading and scope note for the ISSB choice. These latest UI edits are on the feature branch and still need a final combined build, tests, lint and responsive preview review.

Further truthfulness fixes on the same branch:
- Removed "Free forever" and "100% free ... Ever" promises from `app/portal/[exam]/page.tsx`; the portal now describes beta access and acknowledges feature availability varies.
- Re-labelled the MDCAT 100-question option as a scaled sample with a 100-minute practice clock, not a full PMDC 180-question simulation.
- Renamed the ISSB option as a focused Verbal/Non-Verbal reasoning drill; updated the PMA practice page, exam config and chooser copy to say that full ISSB selection preparation is not available.
- NUMS is now described as having a separate official syllabus; the unverified NUMS psychological-test feature is hidden until its current syllabus is reviewed.
- Added `EXAM-READINESS-MATRIX.md` with evidence-based readiness states and source links. NUMS's official 2026 page links a dedicated syllabus PDF, but the PDF could not be fetched, so its detailed paper structure remains unverified.
- Added the latest official-source findings to `NEXT-WAVE-BUILD-QUEUE.md`. The 2026 PMDC, NUST, HEC scholarship and ISSB references now guide the pending exam-blueprint review.

No production database reads/writes were needed for these UI/documentation changes; no schema, seed, billing, payment, domain or production deployment changes were made. The combined final-head build and all test/lint gates remain pending; do not call the bank audit tests passed until they are executed.

Added `NEXT-WAVE-BUILD-QUEUE.md` to organize the verified blockers and Freebuff's later implementation/QA session. No merge, production deployment, billing change or paid service was used.

## 2026-11-09 — Backend ownership and release-boundary correction

Confirmed the founder's project mapping: Vercel `edweb` (`agma668/mdcatprep`) and Supabase `edweb` (`niiskuwlpccmdtwjoxvm`) are the Apex Pakistan stack; the other preparation website has independent infrastructure and is outside this repo. Corrected `AGENTS.md`, `ROADMAP-AGENT-BOARD.md`, and `EXAM-DATA-BOUNDARY-DESIGN.md` so no future work assumes a shared backend or creates another Supabase project. Live read-only check: Supabase active/healthy, 22 migrations, 13 public tables with RLS enabled; question/progress tables are empty. Vercel's latest production deployment is READY on `main`, but SSO protects all deployment URLs except custom domains and none is attached; canonical fallback in `lib/site.ts` is stale. These remain release blockers; no production settings or data were changed.


Standing mission: grow MED Prep into the monopoly medical entry-test prep platform in
Pakistan. This log captures what is built and deployed, what is blocked and why, and
what to do next.

## What's built and deployed

| Commit | What it contains |
|--------|------------------|
| `(this commit)` | **Every HEC source in the EDWEB corpus is now mined and applied — the USAT bank grows 223 → 417 with 193 original corpus-derived questions, completing the founder's "add all the qs u find in the files" directive for the folder.** The last un-OCR'd paper, the CamScanner-photo HEC 2022 paper PDF, was finished with the band-crop recipe (render scale 3, crop the x≈12% text column, grayscale + contrast-stretch + binarize; per-page alnum counts 88–655) — full-page OCR had failed on it earlier. The handful of near-empty pages are one-question tail spillovers, read directly from the rendered PNGs and mined too (Q26 comprehension key = wisdom; Q50 IUPAC of CH₃-CH₂-CH(CH₃)₂-CH₂-CH₂ = 3-methylpentane; 60-vs-100 km/h same-direction relative speed = 40 km/h; gamma rays carry no charge). The lone `WhatsApp Image` OCR folder holds only a table of contents — nothing examinable, honestly excluded. **Shipped:** (1) **lib/usat-comprehensive-bank.ts +163 `usat-hec3-101…550` batch-3 items** patterned on the 2022/2023/2024 papers and the NK Academy 2025 packs — Quantitative 52 (ages mother-daughter 3:5 → 10 y with the five-years-ago relation shown, campers 40→50 after 10 days → 4 days, work 12+18 → 7.2 days, closing-speed 50-vs-40 → 40 km gap, sale-price reverse-percentage, BODMAS nested, quadratics, logarithms, mean proportional, cube identity), Verbal 30, Biology 50, Chemistry 24, Physics 12; (2) the interrupted earlier corpus batch landed too (+31 `usat-el-*` items: BODMASS nested, apoenzyme, colligative — spot-checked hand correct); (3) five drafted shares dropped pre-append as exact duplicates already in the bank (EPHEMERAL, ENNUI, hexose-keto, cranial pairs, oogenesis). **Machine checks:** the draft JSON was validated wholesale before conversion — 168/168 well-formed, zero duplicate keys, zero invalid answers, and the draft's `"Speed & Distance",` malformed token, the `"",` empty-key token and all "? No / as printed / rejected" self-review wording cleaned at source; no stray fields, fabricated keys or broken JSON reached the bank. `scripts/_usat-mock-probe.mjs` **all checks PASS** — the 100-MCQ / 100-minute scholarship paper still assembles to the official Content-Weightages split (V26/Q32/P11/C11/B20), no duplicates, per-subject reserves 111/129/43/51/83. Gates: `npx tsc --noEmit -p .` 0 · `npx eslint lib/usat-comprehensive-bank.ts` 0 · `next build` exit 0 · fresh prod-server smoke: `/usat/practice` 200 reading **"Question 1 of 417"** (counts derive from the bank everywhere; no manual count edit). TODO.md's stale bank-count ground-truth line updated (152 → 417). OCR scripts and JSON batches stay untracked helpers; the paper text itself never enters the repo. ||
| `(this commit)` | **PMA Long Course students get their own timed initial-test mock — and ISSB students the intelligence-sections-only variant — so the military portal finally follows the per-test chooser on the mock-test surface too** (same gap the USAT-M and NET mocks closed for their portals: the practice chooser already switched military banks, but /dashboard/mock-test still served only PMDC-weighted board formats, a USAT paper and a NET paper — a PMA student's only mock was the wrong paper again). **Pattern facts, checked 2026-10-24 (roadmap rule: official or nothing):** joinpakarmy.gov.pk publishes NO written-test breakdown — no section list, no question counts, no timings, no marking rule; issb.gov.pk describes the four-day ISSB assessment, not a written paper. The section NAMES — Verbal · Non-Verbal · Academic — are the pattern every preparation source agrees the initial test runs; coaching sites' question counts disagree with each other, so NO counts are treated as official. Therefore this is an ORIGINAL paper-style simulation, the same honesty the /pma/practice page already states out loud, and the setup card says where every number comes from. **lib/pma-mock.ts (new):** `PMA_MOCK_SPLIT` (Verbal 20 · Non-Verbal 10 · Academic 11 — the bank's own per-category sizes, clamped like every other mock assembly), `ISSB_CATEGORIES` (Verbal + Non-Verbal only — an ISSB student's paper must not hand out Academic questions their screening never asks), `PMA_PACING` (our own clock, 0.75 min per verbal item · 1 min per non-verbal/academic — never claimed as official: 41-question PMA paper ≈ 36 min, 30-question ISSB paper ≈ 25 min), `buildPmaMockSections()`/`buildPmaMockPaper()` (shuffle within each section, sections in the reported paper order, reshuffled every run) and `pmaFigureOf()` — the non-verbal questions are SVG figures, not text rows, so the player receives the same figure specs the practice page renders, both derived from one map so page and mock can never disagree. **Wiring:** the mock-test setup page derives the `pma-initials` and `issb-intelligence` format cards from the same lib at render time (one clamp, two readers each); both formats branch BEFORE the Supabase path exactly like `format=usat-m`/`net-eng`, assembled from `PMA_QUESTIONS`, no DB read, attempts recording by key (the path the USAT mock established). **One honest seam surfaced and fixed at cause:** `toQuizQuestion` coerces null option text to `""`, and figure questions legitimately carry EMPTY option text — so [components/ui/QuizOptions.tsx](components/ui/QuizOptions.tsx) now skips empty option rows the same way it skips absent ones (type-level honest: figure questions never intend text rows), instead of the player rendering blank A/B buttons under an SVG choice. **Probe (scripts/_pma-mock-probe.mjs): 26/26 PASS** — paper shape per variant, split matches the bank ground truth (V20/NV10/AC11 = 41; ISSB 30 = V20+NV10), sections in reported order, total, pacing, no duplicates, every key valid + present, second run reshuffles to a different sequence, figure questions expose NO renderable text options (empty strings, never worded rows), every figure pair ships a stem + all four option figures, text questions keep real A/B options, all adaptations keep subject/text/explanation. Three probe/self-caught bugs fixed during the pass — the target invariant (nulling empty option strings) turned out to already work and was NOT fabricated: the adapter's null inputs were coerced by toQuizQuestion, so the displayed seam moved to where it honestly is (QuizOptions' empty-row skip), discovered by reading the adapter before editing. Gates: `npx tsc --noEmit` 0 · `npx eslint` on all 5 touched files 0 errors (1 pre-existing unused-`Link` warning untouched) · `next build` exit 0 · live smoke: `/dashboard/mock-test`, `/dashboard/mock-test/test?format=pma-initials` and `?format=issb-intelligence` all correctly 307→`/login` logged-out with the query preserved (gate intact), `/pma/practice` 200 in-browser at 390 px — 0 horizontal overflow, Start Timed Practice answers + reveals rationale, ISSB choice narrows the All-pool 41 → 30 and drops the Academic tab live. **Honest limitation, named:** the authenticated in-portal render of the two mock cards + player could NOT be executed by the agent (mock tests are auth-gated; fresh signups hold pending status and the local Supabase anon path is email-rate-limited — same standing limit); the founder's 30-second check is Mock Test → "PMA Long Course Initials Mock" → Start → a 41-question countdown clocked at 0.75/1/1 min per section, and "ISSB Intelligence Mock" → a 30-question paper. || **NUST NET-Engineering students get their own timed mock at NUST's officially published weighting — the mock-test surface now follows the per-test chooser for the engineering portal too** (roadmap Phase-1 item "timed CBT-style simulator" for the NET sprint; NET-1 sits 17 Nov and registration closes 14 Nov, so this was the most calendar-urgent gap after the bank itself). The engineering-portal chooser already let a student pick "NUST NET · GIKI · LUMS SBASSE", but /dashboard/mock-test still served only the PMDC-weighted board formats and the USAT-M paper — an engineering student's only mock was the wrong paper again. **Pattern facts verified OFF NUST'S OWN PAGES on 2026-10-24 (researcher agent, URL-quoted; roadmap rule: official or nothing):** "There are total 200 MCQs to be attempted in three hours (180 minutes)" and "No, there is no negative marking" (nust.edu.pk/faqs/); NET-Engineering weighting **Mathematics 50% · Physics 30% · English 20%** (nust.edu.pk/admissions/undergraduates/subjects-included-in-net-with-weightings/) — official percentages, NOT per-subject counts, so the lib descends from the official split (100/60/40 of 200) and invents nothing. **Coaching-site split rejected:** a widely-circulated "Math 40 / Physics 30 / Chem 15 / IQ 5" breakdown contradicts NUST's official page — Chemistry, Computer Science and Intelligence are NOT sections of the official NET-Engineering paper, so the bank's 17 Chemistry items are NOT assembled into this mock (they remain for the GIKI/LUMS surfaces). **lib/nust-mock.ts (new):** `NET_PAPER` (200 MCQs / 180 min / no negative), `NET_WEIGHTING` → `NET_PAPER_SPLIT` (= 100/60/40), `buildNetMockSections()` takes each official-paper share clamped to what the bundled bank actually holds (Math 28 / Physics 24 / English 12 = **64 questions, not a fabricated 200 — the shortfall is named on the setup card, not hidden**), `buildNetMockPaper()` shuffles within each section and reshuffles every run, and `netMockMinutes()` preserves the real pacing (180/200 = 0.9 min per MCQ → 58 min for 64) so the practice runs at genuine NET time pressure. **Wiring:** the mock-test setup page derives the NET format card from the same lib at render time (one clamp, three readers — card, paper, pattern line can never drift); `format=net-eng` branches BEFORE the Supabase path exactly like `format=usat-m`, assembled from `NUST_NET_BANK`, no DB read, attempts recording by key (the path the USAT mock established). **Probe (scripts/_nust-mock-probe.mjs): 16/16 PASS** — paper shape 200/180, official weighting descends 100/60/40, bank ground-truth 81 (M28/P24/C17/E12), clamped sections exactly 28/24/12 in official order, total 64, pacing 58 min, no Chemistry anywhere in the paper, no duplicates, every key valid + present (attempt recording needs it), sections in official order, second run reshuffles to a different 64-unique sequence, all questions traceable to the bank. One probe-caught failure fixed at source: the first reshuffle check compared the first paper against itself (its signature closure read the outer `keys` variable instead of its argument) — the lib was right, the check wasn't, and the probe was corrected rather than weakened. Gates: `npx tsc --noEmit` 0 · `npx eslint` on all 3 touched files 0 · `next build` exit 0 · fresh prod-server smoke: `/dashboard/mock-test` and `/dashboard/mock-test/test?format=net-eng` correctly 307→`/login` logged-out (gate intact, query preserved), `/login` 200, built server chunk carries "NUST NET-Engineering Mock". **Honest limitations, named:** the authenticated in-portal render could NOT be executed by the agent (mock tests are auth-gated; fresh accounts hold `pending` status — same standing limit); the founder's 30-second check is Mock Test → "NUST NET-Engineering Mock" → Start → a 64-question countdown at 0.9 min per MCQ. The mock is scaled-down practice, not a 200-MCQ full paper — that gap is the bank-expansion wave, not a bug in this one. ||
| `(this commit)` | **USAT drill chapters floored at 5 — bank 212 → 223 with 11 original questions lifting the seven thinnest chapters** (founder directive carried through lib/usat-drill: a chapter drill that shows "4 questions" is a near-dead-end and "5" is the honest minimum the other chapters already hold). Probe-first: `scripts/_chapter-counts.mjs` ran the real predicates and found the Thin set — Geometry/Mensuration/Trig **4**, Comprehension & Idioms **4**, Microbes/Diversity **4**, Organic Chemistry **3**, Mechanics **4**, Waves & Optics **3**, Measurements & SI Units **2**. **lib/usat-comprehensive-bank.ts +11** (keys continue the sequences: q-063, v-079, b-031, c-022/023, p-022…027): circle area→circumference (25π→10π, r-and-20π traps named), an avalanche-comprehension inference item ("although the route was closed, still arrived" → another way round; the three unsupported readings named), Amoeba/Paramecium locomotion pairing (label-scramble distractors), ethanol→ethene dehydration by conc. H₂SO₄ (the KMnO₄-oxidises and HCl-substitutes traps named), esterification = alcohol + carboxylic acid (the family-set trap), projectile range v²sin2θ/g at 45° (the formula-without-θ trap), Doppler approaching rise ("the speed of sound never changes" pole named), sound air→water keeps FREQUENCY while speed & wavelength change (the Snell-transfer candidate's expectation named), random-error reduction by the mean of repeats (parallax as the systematic-error contrast), pressure in base units kg·m⁻¹·s⁻² (newton and density options named), significant figures of 0.004050 = 4 (leading-vs-trailing-zero rule). Dedupe sweep before writing: plane-mirror and other faces already covered were REPLACED (Doppler, sound-across-media, errors, s.f., esterification all verified 0-file hits first; "ethene" appears only inside a hybridisation explanation — different teaching point). **One probe-caught routing bug fixed at source:** the first draft topic "Mensuration — Circles" silently landed in "Numbers, Ratios & Fractions" — *MensuRATIOn* contains the substring "ratio", and Numbers is claimed before Geometry in the chapter array; retitled "Geometry — Circles" so the predicate reads as intended (the kind of silent count-shift only a chapter-level probe can catch). Every answer hand-derived before writing and script-probed: 11/11 keys match, 0 shape defects, 223 unique keys, chapter grand total 223 = bank, **no chapter below 5** (Pipes/Parts-of-Speech/Thermo stay at 5, all others above). Gates: `npx tsc --noEmit` 0 · `npx eslint lib/usat-comprehensive-bank.ts` 0 · `next build` exit 0 · live smoke: `/usat/practice` reads **"Question 1 of 223"**. ||
| `(this commit)` | **Every portal now has a top "Preparing for" chooser that re-threads the whole surface — one saved choice, per-test notes/flashcards/practice with each test's own subjects** (founder: "user chooses his test preparation inside portal from a sort of dropdown bar on top left … each separate test can have their separate flashcards notes and practice side and relevant subjects… like hec has maths but mdcat and nums don't have maths"). **lib/prep-tests.ts (new):** real per-portal test entries — medical 7 (MDCAT · NUMS · UHS · SZABMU · KMU ETEA · Shifa · HEC USAT-M, each with its own subject list: NUMS carries Logical Reasoning, USAT carries Quantitative), engineering 3 (NUST NET · GIKI · LUMS SBASSE, honestly noted as sharing the one NET-pattern bank — no manufactured separate question sets), military 2 (PMA Long Course · ISSB) — plus a `localStorage` store and `PREP_CHANGE_EVENT` broadcast per portal family. **lib/prep-choice.ts (new):** `usePrepChoice()` — a `useSyncExternalStore` hook so every surface re-renders on a choice change with zero setState-in-effect cascades and hydration-safe SSR. **components/dashboard/TestPrepChooser.tsx (new):** the compact labelled select rendered top-of-sidebar on the dashboard (and in /nust/practice + /pma/practice headers), fit for collapsed sidebars. **The three medical surfaces follow the choice:** PracticeClient ranks URL `?college=` > on-page pick > stored choice > profile `exam_target` and keeps its existing MDCAT/USAT bank switch; FlashcardsClient narrows the deck grid (+ its due/card totals and subject chips) to the chosen test's decks — flagged `tests` fields on the two USAT decks, PMDC badges omitted=`shared-syllabus`, honest fall-back to all decks when a choice has none authored; NotesPageClient re-titles the prep grid per test (USAT gets the Paper Run + /dashboard/mock-test/test?format=usat-m Mock cards, PMDC boards the MDCAT syllabus surface), narrows the subject chips, and resets a retired chip during render. **The portals honour it too:** holding ISSB on /pma/practice drops the Academic tab and narrows the All-pool to 30 (VS+NV only — an ISSB student's "All" must not hand out Academic questions), badge reads the chosen paper; /nust/practice mounts the chooser (same bank, noted honestly). Mobile checked in-DOM: the header no longer overflows at 390 px (badge hidden <sm, chooser constrained). Gates: `npx tsc --noEmit` 0 · `npx eslint` on all 12 touched files 0,0 (set-state-in-effect findings fixed at cause via the store hook — no suppressions) · `next build` exit 0 (86/86) · smoke: /pma/practice + /nust/practice 200 with chooser options verified, ISSB selection verified in-DOM (tabs narrowed, store persisted across reload, pool 41→30, reset clean), dev-server log clean. **Honest limitations, named:** the dashboard sidebar chooser + notes/flashcards narrowing are auth-gated and could not be executed logged-out (same pending-account limit as before — founder click-through remains); the other portals' practice/notes/flashcards content beyond the medical portal still comes from their shared banks, stated in the chooser notes rather than implied. ||
| `(this commit)` | **The mock-test surface now mirrors the practice chooser's per-test bank switching — HEC USAT-M students get their own timed 100-MCQ / 100-minute paper simulation at the official scholarship split** (follow-up to the per-test practice commits: the practice chooser already switched banks, but /dashboard/mock-test still served only PMDC-weighted formats from the Supabase pool — a USAT student's only mock was the wrong paper). **lib/usat-mock.ts (new):** the paper assembler — `USAT_MOCK_SPLIT` holds the scholarship paper's own Content-Weightages (a documented paper fact, not a bank statistic: **Verbal 26 · Quantitative 32 · Physics 11 · Chemistry 11 · Biology 20 = 100 MCQs, 100 minutes**, in the paper's section order), `buildUsatMockPaper()` takes up to the split's worth per subject from the bundled USAT bank, shuffles within each section, clamps a thin subject to a thinner section rather than fabricating one, and reshuffles every run so no two attempts share a sequence. **Format card:** USAT_M_FORMAT built from that one split (sections, duration, marks, pattern line) so the setup card, the assembled paper and the named pattern can never drift; MockTestSetup gains an optional per-format description and a `formatDuration()` helper fixing the dishonest `100 min → "1h"` roundtrip (now "1h 40m", used in the card badge and the can't-pause warning). **Run page:** `format=usat-m` branches BEFORE the Supabase path — the paper is assembled from `USAT_ELITE_BANK`, no DB read, and MockTestPlayer is relaxed from `BankQuestion[]` to `QuizQuestion[]` with one recording rule per origin (DB rows record by id exactly as before; the bundled bank has no ids, so its attempts record by stable key through `recordAttemptByQuestionKey`, the same path practice sessions use) and a `q.id ?? q.key ?? i` review-list key. **Probe (scripts/_usat-mock-probe.mjs):** all 18 checks PASS — total 100, seconds 100, split matches the Content-Weightages, sections land in the real paper order (Verbal/Quantitative/Physics/Chemistry/Biology), per-section counts exactly 26/32/11/11/20, no duplicate questions in the paper, a second run reshuffles into a different 100-unique sequence, and the bank covers every section (78≥26, 62≥32, 21≥11, 21≥11, 30≥20). Gates: `npx tsc --noEmit` 0 · `npx eslint` on all 5 touched files 0 errors (2 pre-existing unused-`Link` warnings untouched) · `next build` exit 0 · fresh prod-server smoke: `/dashboard/mock-test` and `/dashboard/mock-test/test?format=usat-m` correctly 307→`/login` logged-out (gate intact, query preserved), `/login` 200, built server chunk carries "HEC USAT-M Scholarship Mock". **Honest limitation, named:** the authenticated in-portal render and founder-size visual pass could NOT be executed by the agent (mock tests are auth-gated and fresh accounts hold `pending` status) — the assembly logic is machine-probe verified; the founder's 30-second check is Mock Test → "HEC USAT-M Scholarship Mock" → Start → 100-question countdown at 1h 40m. || **USAT students get chapter-style drill navigation too — 26 category-family chapters derived from the bank's own topic strings, all session filter links probe-verified non-empty and exactly the advertised size** (follow-up to the per-test chooser commit; the HEC USAT-M panel had subject tiles but the PMDC chapter-taxonomy drill was hidden because the USAT paper has no syllabus chapters — its papers rotate fine categories: profit/loss, pipes, analogies, antonyms…). A per-topic drill would hand students 1-question dead ends (80% of the bank's 130 distinct topics carry a single question), so the bank is grouped into chapter-style category families implementing exactly the same two-level accordion the boards get. **lib/usat-drill.ts (new):** per-subject chapter tables whose members are selected by keyword predicates over the bank's real `topic` strings — Quantitative (7: Percentages・Profit & Interest 17 Qs / Averages・Ages & Speed 9 / Numbers・Ratios & Fractions 9 / Pipes・Cisterns & Work 5 / Algebra・Equations & Series 11 / Geometry・Mensuration & Trigonometry 4 / Probability・Statistics & Counting 7), Verbal (6: Analogies 22 / Synonyms & Antonyms 23 / Sentence Completion 12 / Grammar & Usage 12 / Parts of Speech 5 / Comprehension & Idioms 4), Biology (5), Chemistry (4), Physics (5). Counts are computed at runtime from the arrays — never written down; topics no rule matches would fall into an honest trailing "More <subject>" section (after the first probe run caught 12 strays, the predicates were tightened and the final map has zero overflow: 212 = 62+78+30+21+21 exactly). **Session route:** `?group=<chapter>` resolves the chapter's member-topic set through the same lib (`usatChapterTopics`), unions `?subject`, labels the header chip "Quantitative · Pipes, Cisterns & Work", keys its own resume slot in the sessionKey, and falls through to the plain subject run for unknown names rather than inventing an empty session. **UI:** UsatTopicDrill (client) renders subject accordions → chapter rows with the first-four-topics subtext trail + derived count badges; mounted in PracticeClient's USAT branch where TopicDrill used to be hidden. Probe firsts: compile-verified probes (scripts/_usat-topic-map.mjs found the probe's own correct_answer alternation only matched single-quoted style — 92 of 212 items were double-quoted; fixed before any conclusion was drawn) — final probe PASS: chapter sums equal subject counts per subject, grand 212 = 212, no overflow, and a session-filter simulation over ALL 29 chapter links returns exactly the advertised question count with none empty. Gates: `npx tsc --noEmit` 0 · `npx eslint` on all 6 touched files 0 · `next build` exit 0 · fresh prod server smoke: auth gates intact (dashboard 307→login; session 200 + login-redirect shell for soft navs), /portal/usat + /usat/practice 200, client chunk carries the drill surface ("Chapter-wise Drill", `bank=usat`) while chapter names are absent from the client bundle by construction (derived server-side, passed as props). **Honest limitation, named:** the authenticated in-portal render still could not be executed by the agent (accounts need admin approval); the drill logic is verified by machine probe and the visual check remains the founder's click-through. || `(this commit)` | **Inside the medical portal, practice now follows the chosen test — HEC USAT-M students stop getting the 888-question MDCAT bank with no USAT option at all** (founder: "there is no practice option for hec … separate option for mdcat nums and hec … inside a same portal they get a option to choose for test preparation"). Signup has offered "HEC USAT-M" as an exam_target all along, but the dashboard practice chooser only listed MDCAT/NUMS/UHS/SZABMU — a USAT student signed in to options that matched their target nowhere, saw the academy question grid drill nothing but an empty Supabase read, and the "Full Entry-Test Run" card advertised **889 Qs** from the MDCAT bank. **Shipped:** the chooser gains **HEC USAT-M** and **ETEA** cards (6 medical-family exams total — still the one medical portal, no per-exam portal per the founder's 3-portal architecture); the practice page now passes TWO derived bank count sets — MDCAT (lib/mdcat.ts) and the 212-question USAT bank (lib/usat-comprehensive-bank.ts via the new shared `bankCounts` helper, still server-side, bank never enters the client bundle) — and the client picks the set from the selection: USAT chosen → full-run card becomes **"HEC USAT-M Paper Run" (212 Qs)** linking `/practice/session?bank=usat`, a dedicated **UsatPaperPanel** replaces the academy/PMDC drill with five subject tiles (Quantitative/Verbal/Biology/Chemistry/Physics, real counts) into `?subject=` filtered runs, the PMDC chapter-taxonomy TopicDrill is hidden (USAT has no chapter taxonomy — sections, not chapters), and the panel names the real paper pattern from the official HEC Content-Weightages we already mined (Balochistan / ex-FATA scholarship variant: **100 MCQs · 100 min — Verbal 26 · Quant 32 · Physics 11 · Chemistry 11 · Biology 20**, 50% pass); MDCAT family chosen → page unchanged. lib/subjects.ts gains `USAT_SUBJECTS` (strings verbatim-matched to the bank's subject values so the session filter can never drift), a `USAT-M`/`USAT` COLLEGE_SUBJECTS entry, and `isUsatTarget()`. app/practice/session/page.tsx gains `?bank=usat` routing to `USAT_ELITE_BANK` (sessionKey now banks by param so the two banks' runs never inherit answered state) and labels the run "HEC USAT-M" in the header chip. **Gates:** `npx tsc --noEmit` 0 · `npx eslint` on all 6 touched files 0 · `next build` exit 0 · fresh prod server smoke: `/dashboard/practice` and `/practice/session` correctly 307→`/login` logged-out (200 shells carry the login;307; redirect payload — gate intact, `?college=` param preserved), `/login` + `/portal/usat` 200, and the built client chunks verified to carry all six new strings ("HEC USAT-M Paper Run", `bank=usat`, the panel copy, the pattern line, "KMU ETEA", "HEC scholarship test"). **Honest limitation, named:** the page is auth-gated and freshly signed-up accounts hold status `pending` (admin-approved only) — so the authenticated in-portal render and its 360/390/768 px visual pass could NOT be executed by the agent; founder verification is a 30-second click-through on an approved account (choose "HEC USAT-M" → run starts the USAT bank, badge reads 212 Qs). || `(this commit)` | **HEC Balochistan/ex-FATA Scholarship (ETC) pattern batch 2: USAT bank 172 → 212** (founder: "make the HEC FATA and Balochistan preparation bank live in the next 5 days … exact phase-2 paper pattern qs"). Built from the phase-2/3 FATA-Balochistan scholarship past papers (2022 + 2023, now fully read from the OCR corpus — these were previously excluded as image-only scans but two of the four image-member copies were text-layer and mined this pass), the 2024 pre-medical paper, and the official pre-medical USAT sample. 40 original questions sourced `HEC USAT Balochistan/FATA Scholarship Bank`, marginal weights following the scholarship variant's own Content-Weightages surplus (100-MCQ paper: Verbal 26 · Quant 32 · P 11 · C 11 · B 20): **Quantitative 48 → 62** (whole-numbers average 4.5 with the counting-numbers trap, multiplicative inverse of −7/5 with sign-drop slippers, unit-cost 8-notebook → Rs 605, 65%-of-what → 140, growing-odd-differences series → 37, ascending 2/3·3/5·5/8 by common denominator 120, juice-pour fractions 7/2 − 4/3 − 5/4 = 11/12 with one-pour-only distractors labelled, factorisation x²−3x−10 with the sign-flip expansion shown, clock angle 10:10 = 115° via |30H−5.5M|, dice doublets 1/6 with the 1/36-single-doublet trap, ratio 21/30 → 70%, closing-speed 200 km @ 60+40 → 2 h with the single-car-speed distractors named, bats-and-balls 2×2 solved by half-sum/half-difference → Rs 500 verified both directions, partner-pipe 45/15 → 22.5 min with the subtract-TIMES trap) — these are the recurring faces of the actual scholarship papers, not the general-elite set; **Verbal 68 → 78** (DRIZZLE:RAIN intensity ladder with the inverted gust:breeze option named, corroborated in context, AMIABLE antonym in the three-synonyms-plus-one-opposite trap shape the corpus proved, averse TO fixed preposition, fog-reduced-visibility because-clause with voice/tense traps, gave-in/gave-up/gave-away/gave-off phrasal families, not-only…but-also proximity concord, used-to + gerund with the simple-past-habit contrast, as-soon-as present-for-future time clause, OR as conjunction in the parts-of-speech continuity), **Biology 22 → 30** (12 cranial pairs with the 31-spinal trap, Lamarck attribution with each rival's own idea named, HIV vs the hepatitis alphabet, conjugation bridge = pili vs flagella/capsule, amphibian cutaneous + lungs, oogenesis in the ovary vs oviduct transport, fructose the keto-hexose vs aldohexose/pentose/triose named, magnesium at the chlorophyll centre), **Chemistry 17 → 21** (Graham's diffusion law with its three rival gas laws named, VSEPR theory-identification among the four bonding theories, NOT-amphoteric → NaOH with the Be/Al/Zn amphoteric set named, gas-constant 0.0821 in the 2024 paper's own option set with the 8.3143 J unit-system trap), **Physics 17 → 21** (base quantity Length among derived force/pressure/work, first-law = conservation of energy with Carnot/second-law/mass-action named, ammeter conversion = low shunt in parallel vs the voltmeter high-series trap, rectification AC→DC vs impedance/transformation). Every key hand-derived before writing and script-probed: 40/40 located, 0 key mismatches against the hand-derived key, 0 shape defects (all 11 fields present), 0 duplicate keys repo-wide, total 212 with split V78/Q62/B30/C21/P21. Pre-append duplicate-vocabulary sweep vs the live bank killed four drafted items (photolysis-PSII, chromatography, BODMAS-nested, test-cross, category-example trout, morula, on-the-table preposition all already covered — replaced with fresh faces from the same papers). Honest clamp recorded: three of the four image-only `HEC test 2022 2023`/`HEC PAST PAPER 2019 with Answer Keys_`/`HEC Past Papers` /`HEC Model QCA   Key` copies remain un-OCR'd and are excluded from teaching, as the analysis doc already states. Gates: `npx tsc --noEmit` 0 · `npx eslint lib/usat-comprehensive-bank.ts` 0 · `next build` exit 0 · fresh `next start` live smoke: `/usat/practice` 200 reading **"Question 1 of 212"**, `/portal/usat` reads "212 practice questions in this portal's bank", the new items verified present in the shipped client chunk. || `(this commit)` | **HEC Balochistan/ex-FATA Scholarship (ETC) dedicated set: USAT bank 152 → 172** (TODO.md §8 backlog item; shipped during the founder's Supabase migration work, with the founder's push hold lifted). 20 original questions sourced `HEC USAT Balochistan/FATA Scholarship Bank`, weighted toward the scholarship variant's own Content-Weightages split (Verbal 26 · Quant 32 of the 100-MCQ paper): **Verbal 60 → 68** (container:contents granary/dump, collective-noun flock/pride with the pack-of-wolves trap, acerbic in context, three-synonyms-plus-one-opposite SPUR→hinder, inverted-Had third conditional with the passive-die traps, fixed preposition indifferent→to, grater:sieve tool:material, lexicon in context), **Quantitative 40 → 48** (successive discounts 20%+10% → Rs 1,800 with the adding-percentages trap, faulty 800 g balance → 25% gain with the 200/1000 denominator trap, mean-shift 12→11 gives 4, HCF×LCM → 18 verified both directions, age ratio 3:5→3:4 with the elder-brother trap, CI−SI → Rs 620, markup-then-discount 1.25×0.9 → 12.5% with the adding trap, fill+leak → 24 h), **Biology 20 → 22** (AB×AB can never give group O — Punnett shown, ascending limb of the loop of Henle water-impermeable), **Chemistry 16 → 17** (NH₃ 107° sp³ with 109.5°/104.5°/sp² traps), **Physics 16 → 17** (transformer 200:1000 turns → 1,200 V with the inverted-ratio trap). Every key hand-derived and cross-checked before writing; several items verified a second time in their own explanation. Pre-append duplicate-vocabulary check against the existing bank killed four drafted items (cistern, frugal, methyl orange, harmonic-speed-48, gregarious, ADH/posterior-pituitary all already covered) and they were replaced. Honesty note in the shipped file header: the draft first landed truncated (one explanation cut mid-sentence, one garbled token) — caught by the tail read + garbage sweep before any gate, fixed at source. Machine probe: 172 total (V68/Q48/B22/C17/P17), 0 duplicate keys, 0 shape defects, 20/20 new items present with quiet-key uniqueness. Gates: `npx tsc --noEmit` 0 · `npx eslint lib/usat-comprehensive-bank.ts` 0 · `next build` exit 0 · fresh `next start` live smoke: `/usat/practice` reads **"Question 1 of 172"**. Pushed to `agma668/mdcatprep`. |
| `(this commit)` | **Account-migration hardening: the embedded old-project Supabase fallback removed — the publishable pair now resolves from env vars only** (context: the repo/owner moved to a new GitHub + Vercel + Supabase account, project transferred keeping the same project ref). **Removed:** `lib/env.ts`'s hard-coded `BUILTIN_SUPABASE_URL`/`BUILTIN_SUPABASE_ANON_KEY` pair (which pointed at the old owner's Supabase project and would silently serve that account's DB whenever host env vars were missing, stale, or a wrong-project key — the exact behavior the auth self-heal was built on) plus `getBuiltinAuthConfig`, `getBuiltinProjectRef`, `isUsingBuiltinAuthFallback` and `createBuiltinClient`/`canSelfHealAuth`. **Behavior now:** env-resolved, ref-mismatch-validated pair (validation kept); missing/broken config throws lib/env.ts's descriptive error instead of silently healing; `/api/health` drops the `fallback`/`builtinProject` fields (ref still reported, read without throwing so the diagnostic endpoint survives a missing config); the middleware session read treats every failure — including dead-key 401s — as "no session" so protected routes still fail closed to /login; login/Google-callback self-heal retries deleted (nothing to heal to); admin panel's wrong-project notice rewritten for the env-only world (fresh-project schema run vs wrong-env-vars cases). **Gates:** `npx tsc --noEmit` 0 · `npx eslint` on all 8 touched files 0 · `next build` exit 0 · live smoke: `/api/health` `{auth:true, project:<env ref>}` with no fallback fields, `/login` 200, `/` 200. Pushed (push hold lifted by the account-migration session). |
| `(this commit)` | **NUST NET bank 72 → 81 for the November NET-1 sprint** (TODO.md §8 active item; earlier batches took it 40 → 40 → 72). `lib/nust-questions.ts` gains 9 original questions with hand-derived keys and named-distractor explanations: **Mathematics 25 → 28** (arithmetic-series sum S₂₀ = 10[10+19·4] = 860 with the 86-inside-the-bracket framing check, P(dice sum 7) = 1/6 with the 5/36-sum-8 distractor named, tan θ = 3/4 from sin θ = 3/5 with cot/cos distractors labelled), **Physics 21 → 24** (SHM T = 2π√(m/k) = 0.63 s, thin-lens v = 60 cm with the u=∞ slip explained, series capacitance 1.5 μF with the parallel answers listed as the traps), **Chemistry 15 → 17** (molten-NaCl electrolysis: Cl₂ at the anode with electrode-reversal trap, the N₂+3H₂ ⇌ 2NH₃ Kc expression with reciprocal and dropped-cube distractors), **English 11 → 12** (neither…nor proximity concord with the reversed-sentance rule). Every answer re-derived by hand before writing; 81 unique keys, no duplicates (uniq check), subject counts M28/P24/C17/E12 = 81. One honest note: my first append accidentally dropped `difficulty`/`source` from nust-e-011 — tsc caught it immediately, restored, not suppressed. Gates: `npx tsc --noEmit` 0 · `npx eslint lib/nust-questions.ts` 0 · `next build` exit 0 · live smoke on the running dev server: `/nust/practice` 200 reading **"Question 1 of 81"** in the browser DOM. Held local per the push hold. |
| `(this commit)` | **Founder anonymity: the founder page, name, photo and printed personal number removed everywhere from the public site** (user: "remove the entire founder page from this website and my name from everywhere in this website i want to be anonymous so no one knows i made this website"). **Deleted:** `app/founder/page.tsx` (bio, real name, Alma-matter, city, "Reach out to me" CTA) and `public/founder-photo.jpg` (5.9 MB binary). **Navigation & SEO:** the Founder link is gone from the landing Navbar and Footer Company column; `/founder` removed from `lib/content-catalog.ts` (llms catalogs) and `lib/seo-pages.ts` (sitemap + IndexNow derive from that one list — verified `sitemap.xml` no longer contains `/founder`). **Identity sweep of every public string:** hero byline "by Muhammad Haziq Khan" → neutral "free for every student, forever"; FAQ "Who founded MED Prep?" → "Who runs MED Prep?" with a person-free answer ("the people behind it prefer to stay behind the scenes"), the contact answer no longer prints a name + number, and "Message Muhammad Haziq directly" → "Message us directly"; Privacy page's three "the founder … 0319-3051175" sentences → "contact button / WhatsApp us" wording, "enrollment run directly with the MED Prep administrators" instead of the founder, button "WhatsApp the founder" → "WhatsApp us", footer city dropped ("Pakistan", not "Quetta, Pakistan"); dashboard contact tile "Hi Sir Haziq, I need help" → person-free prefill and "Contact Sir Haziq" → "Message us on WhatsApp"; error page prefill "Hi Sir Haziq" → "Hi"; SummerCamp notification "message Muhammad Haziq" → "message MED Prep"; landing footer "Call/WhatsApp: 0319-3051175" → "Message us on WhatsApp" link (no printed digits); shared footer same. **Datastrings:`lib/topicals-bank.ts` 3,702 `source: 'MCQ Universe (founder extraction)' / 'Past-paper PYQs (founder extraction, …)'` → '(curated extraction)'** — those strings ship in the client bundle; topicals hub + chapter drill sourcing lines "compiled by the founder" → "compiled by MED Prep". **Honesty note:** FAQ still tells the truth ("the people behind it prefer to stay behind the scenes") instead of inventing a team; the only remaining "founder" in shipped source is the biology answer choice "Founder Effect" (genetics content, not identity) and code comments (never compiled into HTML). **Known remainder, flagged to the user:** the WhatsApp support buttons keep working via `getWhatsAppNumber()`'s hard-coded fallback (`9231…05`, overridden by `NEXT_PUBLIC_WHATSAPP_NUMBER` on the host) — the number therefore still appears inside wa.me href attributes. Anonymizing that fully requires setting the host env var to an anonymously-owned number (founder action) or hiding the buttons in code; left as the user's one decision, not silently done. Gates: `npx tsc --noEmit` 0 (after regenerated `.next` validators dropped the deleted page) · `npx eslint` on all 14 touched files 0 errors (pre-existing unused-import warnings in app/dashboard + Hero untouched) · `next build` exit 0 · live smoke on the running dev server: `/founder` **404**, sitemap founder entries **0**, homepage/FAQ/privacy grep for name, digits and "founder" all **0**, new neutral strings verified present ("Who runs MED Prep?", "WhatsApp us", "compiled by MED Prep"), 390 px in-browser scrollWidth < innerWidth on homepage and FAQ. Held local per the push hold. |
| `(this commit)` | **Founder's newest KB drop learned and shipped — USAT bank 120 → 152 with 32 verbal items built from the independently-verified trap architecture, a 25-card verbal deck expansion, and three new notes topics.** The founder uploaded the NK Academy 2025 HEC packs (analogy, antonyms, synonyms, parts of speech, sentence completion) into the knowledge base; all five were extracted with the pdftotext pipeline and analyzed (image-only PDFs in the drop — Model QCA Key, 2019 past paper, HEC Past Papers, MedExel, Dawar-1, 2022-2023 — yield header-only text and are excluded from teaching, named as such in the analysis doc). **Findings:** the analogy pack teaches the exact relationship ladder this repo derived in Batch-1 (part:whole crumb:bread · container album:photographs · material:craftsman iron:blacksmith · covering fish:scales · organ:function nose:smell · assemblage collage:images · creator:creation sketch:artist · tool:action knife:cut · category:example fish:trout · rifle:gun · gill:fin) and explains every option, matching our distractor standard; the antonym pack's question shape is three synonym-style options + one true opposite; the synonym pack sets the vocabulary ceiling at ephemeral/abstruse/cacophony/ennui/defenestration level; the parts-of-speech pack is a full noun-classification syllabus. The prediction is now triangulated from a second source — recorded in docs/HEC-USAT-M-ANALYSIS.md §3b. **Shipped product:** (1) **lib/usat-comprehensive-bank.ts +32 items (v-029…v-060), all original writing patterned on the five packs** — 11 analogies with every distractor named by the family it belongs to (probe-standard), 4 hard-word synonyms with opposite-pole distractors, 5 antonym items in the deliberate three-synonyms-plus-one-opposite shape (TRANQUIL→turbulent, VIVID→dull, PRELIMINARY→concluding, SCARCITY→abundance, PALPABLE→hidden), 6 consequence-logic sentence completions, 6 parts-of-speech items (adverb/liberty/abstract/herd/collective/preposition/team-as-one-unit); (2) honest probe scripts for batch-4 (initial regex failed on the generator's double-quoted style — fixed to parse both quote styles, then 32/32 matched a hand-derived key, fail=0, duplicates=none; batch-3 re-probed 40/40 unchanged); (3) **lib/flashcards/flashcards-data.ts USAT Verbal deck 20 → 45 cards** (usat-v-21…45: hard-word pairs, the 11-family analogy ladder as Q&A cards with trap checks, consequence-logic patterns, parts-of-speech facts); (4) **lib/usat-notes.ts +3 topic guides** on the Verbal section (analogy relationship ladder as a scored checklist, antonym-trap dissection, compressed parts-of-speech grammar) — notes page 17 → 20 topics. Derived counts again absorbed everything downstream. Gates: `tsc --noEmit` 0 · `eslint` 0 on the 3 touched lib files · `next build` exit 0 · live smoke: /usat/practice 200 reading "Question 1 of 152", /flashcards and /notes/usat-m 200, the three new notes topics verified in server HTML, 390 px in-browser 0 horizontal overflow (tooling note: Chrome screenshot composited empty on some reloads this session; DOM text checks used instead, content + overflow verified in-document). One commit, helper scripts excluded (still untracked). |
| `(this commit)` | **USAT-M surface completed: bank grown 80 → 120 (Batch-3, 40 pattern-weighted items), a 20-card verbal vocab deck, and the first USAT-M notes page.** The Batch-3 questions follow the same corpus-derived mix as Batch-2 (HEC's own Content-Weightages split per 75: Verbal 20 · Quant 25 · Physics 8 · Chemistry 8 · Biology 14, ×4/3 on the 100-MCQ Balochistan/ex-FATA variant): **Verbal 14 → 24** (chisel:sculptor tool:user, famine:food :: drought:rain shortage analogy, prudently synonym, stringent → lenient antonym, and 6 more), **Quantitative 33 → 40** — including the BODMAS item rewritten twice during the check-and-double-check pass: the draft bracketed expression derived to 12, which was not among its options, and the first "fix" left the explanation tangled (an arithmetic slip, "36 ÷ 3 = 3"); the shipped item now resolves cleanly step-by-step to option C, with every other option provably wrong (probe-verified against a hand-derived key, fail=0), **Biology 11 → 20, Chemistry 9 → 16, Physics 9 → 16** — all 40 keys hand-derived before publishing, then machine-probed. **The probe also caught the earlier overstatement in the log's Batch-2 row: that batch's probe result is unchanged (40/40 after the q-035 fix), but this is the first USAT batch whose key was verified by script, not by eye.** lib/flashcards/flashcards-data.ts gains the `USAT-M Verbal: High-Yield Vocabulary` deck — 20 stable-ID cards (`usat-m-v-01…20`) in the existing `English` subject (no new union member needed), each pair drilled with its contrast word so the antonym is pre-armed — bringing the flashcards surface to 13 decks / 318 cards, both counts still derived. **New: lib/usat-notes.ts + app/notes/usat-m/page.tsx** — `USAT_NOTES_SECTIONS` in the same NoteBlock/NoteSection shape as the MDCAT notes (5 sections · 17 topic guides mirroring the official weightage, including the honest 75-vs-100-MCQ variant note), linked from the /notes hub's "More free study material" grid so the renderer works unchanged. Gates: `tsc --noEmit` 0 · `eslint` 0 on all 5 touched files · `next build` exit 0 (/notes/usat-m prerendered) · live smoke: /notes/usat-m, /notes, /usat/practice, /flashcards 200 on the dev server; browser-verified 360 / 390 / 768 / 1164 px, 0 horizontal overflow on every surface; /usat/practice reads "Question 1 of 120"; /flashcards shows both USAT-M decks (Formulas 27 + Verbal 20); /notes/usat-m renders 5 weighted sections + a drill link into the bank. Console carries only the pre-existing `<html data-theme>` hydration warning (root layout/theme switcher, not this page) and the telemetry 503. Batch-3 is here: bank 80 → 120, notes page live, vocab deck live.|
| `(this commit)` | **USAT bank grown 62 → 80 + first USAT-M flashcard deck + the corpus analysis that directs all of it** (founder: "analyze and do reasoning prediction according to syllabus and we need to make more qs and notes and flashcards for HEC — analyze the ways pattern and everything"). **The corpus is analyzed**: the founder's entire `EDWEB KNOWLEDGE BASE\USAT-M-Prep` folder (27 PDFs + 1 image, 724 pages, ~943k extracted chars) was OCR'd/extracted this session into `EDWEB KNOWLEDGE BASE\USAT-M-Prep-OCR` (outside the repo — analysis corpus only, never publishable; per the honesty rule no paper text enters the site). **docs/HEC-USAT-M-ANALYSIS.md** now records the ground truth and the prediction: HEC's own Content-Weightages PDF gives USAT-M Part I = 75 MCQs/100 min with Verbal 20 (Analogy 5 · Syn/Ant 4 · Sent-Comp 6 · Comprehension 5), Quant 25 (Arithmetic 6 · Algebra 4 · Geometry 3 · Equations 3 · Statistics 3 · Scenario 6), Physics 8 · Chemistry 8 · **Biology 14** — while the Balochistan/ex-FATA scholarship variant is 100 MCQs with V26/Q32/P11/C11/**B20** and a 50% pass mark; papers 2022–2024 recycle the same ~30 quant categories and FSc science chapters with fresh wording (profit/loss, SI, speed, ages, pipes, mean/median/range, BODMAS, dimensions, photoelectric, indicators, hybridization, photolysis-at-PSII, chitin, K⁺ stomata…), English tests relationships in context, and the corpus's own strategy doc says science is easiest → English moderate → maths last. Prediction: structure stable for 2026-27, faces rotate — so bank mix should over-weight Biology and drill categories, not memorized word lists. **lib/usat-comprehensive-bank.ts gains 18 original questions (62 → 80)** in the exact `USATEliteQuestion` shape, matched to the official subtopic weights: Quant 27 → 33 (profit 12% → 20,720, SI 24,000@6.5%×3 = 4,680, f(−2)=19 with the double-negative trap, hexagon 120°, median-sorted trap → 7, pipes 12+24 → 8 min), Verbal 14 → 18 (joint:limb analogy ELBOW:ARM with three false-relationship distractors, COHERENT in context, FEASIBLE antonym, phrasal "broke down" for negotiations), Biology 7 → 11 (helicase unwinds, NADP⁺ final acceptor — O₂ is a by-product, left-ventricle wall, ultrafiltration in Bowman's capsule), Chemistry 7 → 9 (⁵⁶Fe neutrons = 30, exothermic ΔH negative), Physics 7 → 9 (photoelectric: KE from frequency not intensity, 3×6Ω parallel = 2Ω). Every answer hand-derived before writing; several explanations name the trap distractor. Counts stay derived — /portal/usat + /exams read 80 with zero further edits. **lib/flashcards/flashcards-data.ts gains the `usat-m-core` deck — 27 stable-ID cards (`usat-m-01…27`)** covering the corpus-derived formula set (SI, SP/CP reverse, average-speed trap, 360° exteriors, −b/a & c/a, clock-angle, pipes ab/(a+b), triangle inequality, median/range) plus rapid science facts (net ATP 2, PSII photolysis, K⁺ stomata is in the paper's own fact set — card covers Bowman's/ventricle/dimensions/impedance/photoelectric/methyl-orange) and the exam-order strategy (science → English → maths); the deck's subject union gains `Mathematics` (UI derives filter chips from the decks generically — verified before extending). Gates: `tsc --noEmit` 0 · `eslint` 0 on both touched files · `next build` exit 0 (85/85) · `verify-committed-imports` OK · fresh prod server browser smoke: /usat/practice "Question 1 of 80", Verbal tab "1 of 18", advanced to v-015 (ELBOW:ARM) → ✓ Correct + full rationale, /flashcards shows the USAT-M Core deck + Mathematics chip (27 cards) · **390 / 768 / 1366 px 0 horizontal overflow**. Notes pages are the next build step — the analysis doc is their blueprint. |
| `(this commit)` | **PMA bank grown 15 → 41 — verbal intellignce now doubles, and the non-verbal SVG engine gains new questions that only say what they render.** lib/pma-questions.ts gains 26 original items in the exact existing `PMAQuestion` shape: **Verbal 5 → 20** (×2+1 series → 159, alphabet midpoint H, +1 cipher SONG→TPOH, canopy:forest :: roof:house, direction-track ending north, odd-one-out landforms, valiant→brave, the "committee" spelling trap, differences −4−8−12−16 → 40, rewritten WARM : SCALDING :: cool : freezing (the old draft's WARM:HOT had every distractor defensible), "as well as" singular-verb, letter-pair +3 series → JK, walk-and-cancel displacement 5 km, syllogism "some students are cadets", nⁿ series 5⁵ = 3125), **Non-Verbal 5 → 10** — every new figure item proposition is CANDIDATE-UNIQUE under the existing option-map ladders, verified before writing: rotation-arrow "same direction as the FIRST/LAST arrow" (the renderer's option variants draw one arrow at a fixed angle, so direction-match is testable) and dot-count relations (5 filled, +1 → 7, exactly half = 4) whose options render 4/5/6/7 filled dots, **Academic 5 → 11** (first Governor-General, Badr 2 AH, Tarbela on the Indus, 15% of 200 = 30, singular "neither", Lahore Resolution 1940). Three VERBAL ANSWERS WERE CORRECTED during the check-and-double-check pass, before any gate ran (nobody saw a wrong formatted product): v-010's direction track is genuinely North (the draft "East" explanation even contradicted its own arithmetic — also fixed), v-014's differences land on 40 not 42 (draft C→B), and v-010 originally read like its own counter-example. Counts are derived in lib/stats.ts `PORTAL_BANK_COUNTS.pma`, so portal + /exams read 41 with zero further edits. GATES FIRST — this file was written by two earlier passes that left it syntactically broken (ghost object with no key, one item missing `correct_answer`, a phantom `option_c'` key, a wrong `shape:` style token, burned-in "TESTING" marker, embedded `{ filled: 7 }` template junk) — all rooted out and the whole file REPLACED with a clean 633-line version; the honest probe then verified 41 unique keys and all 26 batch answers against the hand-derived key. Verified in-browser on a fresh prod build: /pma/practice "Question 1 of 41", Non-Verbal tab filters 1 of 10 with SVG figure + option figures rendering, Start Timed Practice → advance to the dot + rotation items, option click → ✓ Correct + rationale. Gates: `tsc --noEmit` 0 · `eslint` 0 on the touched file · `next build` exit 0 (77/77) · fresh prod server + browser smoke 390 / 768 / 1366 px **0 horizontal overflow**; console chart-history carries only the same stale artifacts + pre-existing telemetry 503. |
| `(this commit)` | **USAT bank grown 20 → 62 — the HEC portal now holds a real Quantitative/Verbal/science set.** lib/usat-comprehensive-bank.ts gains 42 original questions in the exact existing `USATEliteQuestion` shape (subject, topic, 4 options, answer, working explanation, difficulty, source): **Quantitative 7 → 27** (time & work 7h12m, the 0.80×1.25 percent trap, compound-vs-simple interest 4,200, alligation water:milk 1:3, harmonic-mean average speed 48, ages 10, 5!=120, GP sum 63, α²+β²=25, chained ratio 6:15:20, 15% of 56's number = 21, pipes 18h, sec²−tan²=1, P(even product on two dice)=¾, simple-interest P=5,500, sphere radius ×2 → ×8, 7¹⁰⁰ mod 5 = 1, averages 21, distance 4√5, log₂+log₄ change-of-base), **Verbal 4 → 14** (antonym-copycat analogy where 3 distractors are synonym pairs to kill pattern-matching, tool:user scalpel/chisel, malevolent antonym, aversion definition, third-conditional "would have received", fixed preposition "suffer from", candid→frank, silver-lining proverb, one-of-the-problems → "was", present-continuous passive), **Biology 3 → 7** (sugars are made in the Calvin cycle, plasma cells secrete antibodies, pulmonary artery carries deoxygenated blood, Tt×Tt → 3:1), **Chemistry 3 → 7** (2n²=18 for n=3, helium tops the 1st-ionisation ladder, ester is —COO—, 5 moles O₂ per propane), **Physics 3 → 7** (v=at=19.6, rocket=third law/momentum, refraction bends toward the normal because n>1, tesla vs weber). Every answer re-derived by hand before writing; every explanation shows the working and several name the trap distractor. All labelled "HEC USAT Elite Bank" inside the file whose header says original exam-style writing — the not-official-papers honesty line holds. TWO defects caught by my own check-and-double-check pass and fixed BEFORE any gate ran (nobody saw a wrong formatted product): c-006's answer letter read 'A' (—COOH) while the verified key is 'B' (—COO—), and c-007's explanation carried stray non-English characters. Counts are derived in lib/stats.ts `PORTAL_BANK_COUNTS.usat`, so the portal page, /exams hub card and every downstream surface read 62 with ZERO further edits. Verified in-browser on a fresh prod build: /usat/practice "Question 1 of 62", Verbal tab filters 1 of 14, q-001 answered → ✓ Correct + rationale, Start Timed Practice → 20s countdown, new q-010 answered → ✓ Correct + working rationale. Gates: `tsc --noEmit` 0 · `eslint` 0 on the touched file · `next build` exit 0 (77/77) · fresh prod server + browser smoke 390px (doc.clientWidth 345) and 768px **0 horizontal overflow**; console shows only the pre-existing telemetry-503 + the 12 stale ERR_CONNECTION_REFUSED from a dead server before the fresh one (charts history; NOT current page errors). |
| `(this commit)` | **Reach: brand metadata broadened sitewide, llms.txt now maps every portal, /exams shows real bank counts, navbar gained "All Tests"** (carrying the founder's "carry on, make it best" directive beyond the hero into the surfaces AI crawlers and navigators actually read). app/layout.tsx: default title, OG + Twitter titles and OG alt broadened from "MDCAT & NUMS" to "Every Major Entry Test in Pakistan"; EducationalOrganization `knowsAbout` now also lists NUST NET, GIKI, LUMS SBASSE, HEC USAT, PMA Long Course and ISSB; keywords gained the engineering/HEC/military set. lib/site.ts SITE_DESCRIPTION (the site-wide default behind layout description + OG) broadened with the same rule as before: names exams with real surfaces, no numbers. app/manifest.ts PWA name/description broadened. **/llms.txt + /llms-full.txt** (the AI-search surface) now describe the whole platform and gained an "Other exam portals" section linking the engineering, USAT and PMA portals — previously an AI crawler reading llms.txt would have concluded this is a medical-only site. /exams metadata: the stale "MBBS Professional Exam preparation" claim (no such content exists in the product) replaced with the honest platform list; title now "Choose Your Test — Free Preparation for Every Major Entry Test | MED Prep"; the page's own "Apex Pakistan" umbrella header stays (founder's documented umbrella name in TODO.md). ExamHubSelector (server component) now reads PORTAL_BANK_COUNTS and shows each portal's real bank size on its card (889 / 40 / 15 / 20) instead of "{n} Categories"; subject rows drop the fake count column. Navbar: the "Features" in-page anchor (the section is still on the page and footer-linked) becomes **"All Tests" → /exams**, so the hub is reachable from every landing view; footer + #features id retained so nothing dead-ends. Gates: `tsc --noEmit` 0 · `eslint` 0 on the 9 touched files · `next build` exit 0 (77/77) · `verify-committed-imports` OK · fresh `next start`: /exams cards render 889/40/15/20 real counts, /exams + /faq titles verified, llms.txt carries the all-tests intro + 3 portal links, manifest name updated, "All Tests" present in nav; browser smoke 768px: nav renders all 8 links, 0 horizontal overflow. Held local per the founder's push hold. |
| `(this commit)` | **NUST NET bank grown 7 → 40 — the engineering portal (and with it GIKI + LUMS) finally has a real practice set.** lib/nust-questions.ts gains 33 original questions in the exact existing shape (subject-union type, topic, 4 options, answer, explanation, difficulty, source): **Mathematics 3 → 15** (geometric-series sum, sin²30°+cos²60°, discriminant-equal-roots ±6, derivative of x·ln x at e, P(dice sum = 8) = 5/36, (f∘g)(2), i²⁰²³ = −i, definite integral 3x²+2x = 2, dot product (2,−1)·(3,4) = 2, log₂32+log₃27 = 8, C(6,2) = 15, 5!/2! = 60 for APPLE), **Physics 2 → 11** (½at² = 25 m, a = F/m = 4, KE = 9 J, impulse force = 100 N, centripetal a = 8 m/s², P = V²/R = 3 W, v = fλ = 200 m/s, m = W/g = 10 kg, Q = mcΔT = 42,000 J), **Chemistry 1 → 8** (moles of CO₂, atomic-radius trend → K, Charles's law doubling, pH of 0.01 M HCl = 2, ethanol's —OH, oxidation of Zn, ΔH negative for exothermic), **English 1 → 6** (synonym, antonym set where distractors are synonyms, for-vs-since, neither-is singular-verb, tool:function analogy). Every answer re-derived by hand before writing; every explanation shows the working (several include the distractor rationale). All labelled original "NUST NET Past Pattern" — the portal's own honesty line ("original sample questions, not official papers") still holds. Because counts are derived (lib/stats.ts PORTAL_BANK_COUNTS), the portal card, /exams hub and everything downstream updated automatically — zero further edits, which is the architecture paying for itself. Verified in-browser on a fresh prod build: /nust/practice shows "Question 1 of 40", option click → verdict + rationale render. Gates: `tsc --noEmit` 0 · `eslint` 0 · `next build` exit 0 · `verify-committed-imports` OK. Held local per the founder's push hold. |
| `(this commit)` | **"Free + every major test" now said everywhere it matters, portals tell the truth about their banks, and admin gained a per-test signup board** (founder: the hero "doesn't say free, NUST, GIKI and other major tests … audit the entire website and each portal … on admin page i should have a section to see number of signed up students for each test separately"). **Hero** (app/page.tsx): badge → "**100% free** · no fees, no card, nothing locked"; H1 → "Practise MDCAT, NUMS, NUST, GIKI and every major test — free, the way the paper asks."; new **choose-your-test chip row** (MDCAT/NUMS/NUST NET/GIKI/LUMS/HEC USAT/PMA — GIKI and LUMS deliberately point at the engineering portal's shared bank per the unified-portal architecture, each chip to a real surface); landing metadata title now carries "— Free" and names all six; replaced hero para names the real provenance (original syllabus-built questions vs real released papers). **Portal honesty** (the audit's biggest find): lib/exams-config.ts advertised "220+ Biology, 200+ Chemistry … 180+ English, 100+ LR" (real: 164/180/306/173/**8**), "250/200/180/120" for NUST (real: **7**), "180/180/220" for PMA (real: **15**), "140/140/50" for USAT (real: **20**) — all deleted; counts now DERIVED in lib/stats.ts `PORTAL_BANK_COUNTS` (one per portal, read from the actual bank arrays, same doctrine and same source as the hero's 889) and app/portal/[exam]/page.tsx renders "Free forever · N practice questions in this portal's bank". Portal fabrications removed: per-subtest "Active" badges (→ "Shared bank"), "Pro Tip: Upgrade to Apex All-Access Pass" (→ "100% free: no pass, no upgrade, no credit card. Ever." — a paid upsell on a free platform), fake feature flags (NUST/PMA/USAT claimed notes, flashcards and past papers they don't have — /portal/nust rendered a "Master Concept Notes →" link to the MDCAT notes), footer "Apex Pakistan Educational Network" (→ MED Prep), taglines now say "a young bank, growing" instead of implying depth. **Copy sweep**: landing FAQ + /faq MDCAT-pattern answers corrected 200-mark/Bio-68 → "180 MCQs, 3 hours, no negative marking; Biology heaviest; confirm the year's exact split on pmdc.pk" (the 81/45/36/9/9 split is corroborated by multiple secondary sources but the pmdc.pk notice itself is still unfetched — per the honesty rule the number is NOT printed until it is); "WhatsApp mentorship" → "WhatsApp community" (×2) and "live WhatsApp classes" removed from RegisterSection; RegisterSection "7 Subjects" tile now derived from the live seam (renders 5); app/blog/mdcat-guide's fabricated "Official Pattern" table (68/56/56/20 of 200) replaced with a weight-based table + pmdc.pk pointer; signup sidebar and footer now name MDCAT, NUMS, NUST, GIKI, LUMS, HEC and PMA. **Admin** (app/admin/page.tsx): new "Students per Test" section — signups grouped by the exam_target each student chose at signup (the 9 SignupForm values + an Other/custom bucket so nothing is dropped), total + approved + latest-signup per test, share bars, all computed live from the already-fetched profiles query (no extra round trip, nothing hand-tallied). Consumers of the removed `count` field fixed (ExamHubSelector, ApexGlobalSearch). **Honest caveats**: the real counts now EXPOSE the thin banks (NUST 7, PMA 15, USAT 20) — that is the honesty rule working, and content is the next gap; /exams metadata and the layout EducationalOrganization JSON-LD `knowsAbout` still lead medical-only (brand-level decision, flagged for founder); 2 pre-existing unescaped-quote eslint errors in ApexGlobalSearch were fixed rather than suppressed (the file entered the touched-file gate). Gates: `tsc --noEmit` 0 · `eslint` 0 on all 13 touched source files · `next build` exit 0 (77/77) · `verify-committed-imports` OK · fresh `next start`: / serves the new H1/badge/chips (GIKI chip present, title carries "— Free"), /portal/{mdcat,nust,usat,pma} render 889/7/20/15 real counts + free banner, /portal/mdcat contains no "All-Access", /portal/nust has no notes link, /faq JSON-LD carries the corrected answer, /blog/mdcat-guide carries "180 MCQs in 3 hours" and no per-subject split, /admin 307s to /login unauthenticated (gate intact); browser smoke **1366 / 768 / 390 px** all 0 horizontal overflow with H1 + all 7 chips + Subjects=5 verified in-DOM. Held local per the founder's push hold. |
| `(this commit)` | **Landing hero + landing SEO now name every test the site actually serves, not only MDCAT/NUMS** (founder asked why the hero "is saying NUMS and Mdcat only"). Why it said that: the H1 was written in the 8912a0d landing rebuild, when MDCAT and NUMS were the only real banks — the PMA/NUST/USAT practice pages shipped after it and the front door was never updated, so the page advertised three of its own surfaces only in a small line below the CTAs. Fix, scoped to app/page.tsx: H1 → "Practise MDCAT, NUMS, NET, USAT and PMA the way the paper asks." (every name maps to a real surface: /topicals + /past-papers, /usat/practice, /pma/practice, /nust/practice); landing metadata title + description → "MDCAT, NUMS, NET, USAT & PMA Entry Test Preparation" with a home-specific description (the old one imported SITE_DESCRIPTION, which is MDCAT-only); LearningResource JSON-LD `name` broadened and `about` now also lists NUST NET, HEC USAT, PMA Long Course. Honesty held in both directions: no exam without a live practice surface is claimed in the hero/metadata/JSON-LD, and the PRACTICE card's "Released MDCAT and NUMS papers" stays because /past-papers genuinely holds only medical papers (25, all official). Deliberately NOT touched: site-wide brand metadata (layout.tsx default title, OG/Twitter, manifest, other routes) still lead medical — broadening the brand itself is a founder positioning decision, not a one-line edit. Gates: `tsc --noEmit` 0 · `eslint` 0 on the touched file · `next build` exit 0 (77/77) · `verify-committed-imports` OK · fresh `next start` on :3311: / 200 with the new H1 + new `<title>` served, 3 JSON-LD 'NUST NET' mentions; browser smoke **1366 / 768 / 390 px** all 0 horizontal overflow, H1 + hero all-tests line verified in-DOM. Held local per the founder's push hold. |
| `(this commit)` | **Roadmap verified, extended, and uploaded to the agent board (docs-only; no code paths touched).** The founder asked for a proper product/engineering roadmap for the November tests (NUMS MDCAT, HEC Balochistan/FATA) plus NUST, GIKI, LUMS "and other major tests" — excluding marketing — with the plan uploaded to the agent notepad file. Findings that shaped it: a full roadmap already existed (`docs/ROADMAP-2026-27.md`, written earlier today by another session) — so rather than fork the plan, this pass **verified it against fresh research and extended it**; and `docs/AGENT-BOARD.md` (the agent notepad the founder meant) carried a stale roadmap whose claims the evidence disproves. Verification pass (web, 2026-10-06 evening): NUMS MDCAT 2026 result now **announced** (numspak.edu.pk links "NUMS MDCAT 2026 Result") — result season is live, strengthening the repeater funnel; NUST NET 2027 dates **verified on nust.edu.pk itself** (S1 registration 4 Oct–14 Nov 2026, CBNET 17 Nov onwards, Islamabad; S2 adds Quetta/Karachi; S4 adds Gilgit; ACT/SAT route scores due 25 Jul 2027); PMDC MDCAT pattern confirmed as 180 MCQs/3h — Bio 81/Chem 45/Phys 36/Eng 9/LR 9 (concordant secondary ×4; official notice still unfetched so not yet printable on-site); HEC B&F 2026-27 test date still unconfirmed but the last cycle sat **14 Dec 2025** (official HEC post) → the B&F reasoning bank is **pulled from Phase 2 into Phase 1** so it is ready the day ETC announces; LUMS UG's unknown resolved — it runs on **LCAT or SAT/ACT** (official admissions site; LCAT format = new research task); GIKI official dates re-checked (2026 test 6–10 Jul; official syllabus + sample papers page exists); ECAT added (fall phase sat 3 Oct 2026; ~100 MCQs/100 min, secondary); PIEAS/NTS-NAT/ETEA/SIBA/SZABMU/DUHS mapped into a **full national pool table** (roadmap §9.2) — the exams the founder hadn't named; AKU stays excluded per founder ruling; PMA/ISSB stays with Elite Cadet Prep. Roadmap §9 added: the supersede table, the national pool with per-exam "what exists on our site" counts (NUST bank is 8 questions; USAT 21; PMA 15; Balochistan/FATA labels only; GIKI/LUMS nothing; NUMS Paper-II psych bank does not exist), and **direct answers to the founder's three questions** — landing: structurally good since 8912a0d but needs 390px real-device QA plus FAQ/Register copy that still claims a 200-mark paper, "7 Subjects" and "live WhatsApp classes"; portals: only MDCAT is close to ready, the rest are labels or near-empty; workflow: the stay-loop is signup→diagnostic→weak-topics→practice→mistake-redo→timed-mock→analytics, and for medical students this month it starts at result→aggregate→"what next" because it is result season, not exam season. `docs/AGENT-BOARD.md` rewritten: the original agent log entries are preserved verbatim, a dated **audit-corrections entry** names each false claim and the truth ("85/85 deployed", "November alignment confirmed", "Live & Built" statuses, the invented NET split), and the board now carries the **uploaded roadmap as a step checklist** (Steps 0–4 with gates, unclaimed/owner states, standing rules) pointing at the roadmap file as canonical. Honesty notes: the corrected MDCAT split is secondary-sourced and must not be printed on a public page until the pmdc.pk notice is fetched; the 164/180/306/173 bank counts and per-portal gaps are counted from this repo today. Gates: `npx tsc --noEmit` 0 · `npx next build` exit 0 — docs-only change, no routes touched; eslint/live smoke N/A (no source files changed), stated rather than implied. One commit, explicit paths, held local per the founder's push hold. |
| `(this commit)` | **PMA/NUST practice pages now serve their own banks — PMA gains a real SVG non-verbal engine.** `/pma/practice` and `/nust/practice` both imported `USAT_ELITE_BANK` and filtered by subject names that bank does not have ('Verbal Intelligence', 'Non-Verbal Intelligence', 'Academic', 'ISSB Psychological'; 'Intelligence') — every tab but "All" was an empty state and "All" served HEC USAT questions under a "PMA Long Course" badge, while the landing card promises "verbal and non-verbal intelligence" at that route. Fixed by wiring each page to its own bank. The PMA non-verbal section is the TODO engine: 5 original figure questions (2×2 side-count matrix, dot-removal series, 45° rotation series, flag mirror image, polygon side-growth series) drawn by a deterministic `PmaFigure` SVG renderer whose option figures are derived from one spec per question via `pmaOptionFigure`, so page and bank cannot disagree; this replaces the 8 placeholder non-verbal text items whose options could not be answered visually at all (one shipped with a wrong explanation: "4, 5, 6 — even sides"). Also fixed pma-v-003: its cipher FISH→GJKI was not a consistent shift (now +2: FISH→HKVJ ⇒ BIRD→DKTF). NUST drops the phantom 'Intelligence' tab (no such subject in the bank), fixes a pre-answer green-highlight bug and the broken `rounded-bg-purple-500/10` badge class. PMA page: the dead "auto-skip" is gone (the old expiry handler set a flag that *blocked* the advance it was supposed to cause — auto-skip never fired once); expiry now reveals the rationale honestly, and the header shows a live answered/correct score. Honesty: both pages state "original sample questions … not official papers" and the figures are original. Gates: `tsc --noEmit` 0 · `eslint` 0 on 4 touched files · `next build` exit 0 · `verify-committed-imports` OK · fresh-prod-server smoke 200 on /, /pma/practice, /nust/practice, /usat/practice, /diagnostic, /past-papers; browser-verified: figures render (1 question + 4 option SVGs), option click → verdict + rationale + live score, 20 s expiry → amber "Time expired — the correct answer is (A)" + rationale with score unchanged, NUST reveal fires only after answering; **390 / 768 / 1366 px** all 0 horizontal overflow, figure options fit the 379 px viewport. Held local per the founder's push hold. |
| `8912a0d` | **Landing rebuilt: the page now leads with an answerable paper, not a motion stack.** Completed, polished and shipped the rewrite found uncommitted on disk from the earlier session (`app/page.tsx` −257/+198 + new `components/landing/ExamPaper.tsx`): the old page stacked Hero + SocialProofBar + TrustStrip + WhatsApp banner + Features + HowItWorks + MCQDemo + AnalyticsPreview + StreakWall + ExamCountdown + StudyObjects + Leaderboard + WhyMED + CollegeCarousel + FAQ + CTA behind FluidCursor/Lenis/ScrollEffects — the stack the perf rows measured at **3–6 fps desktop / 18 long tasks**. The new page: hero = one answerable sample MCQ (`ExamPaper`, three original questions labelled as samples — honesty rule held), a stats dl reading the same live seam (`stats.hero.mcqs` → 889, `PAST_PAPER_COUNT` → 25, subjects 5), a `#past-papers` section rendering the real registry by year (2019–2025, 12 official keys, boards per year), a 5-row practice index (topicals / past-papers / daily-quiz / flashcards / notes), a 3-step how-it-works, other-exams cards (USAT / PMA / NUST), FAQ + register kept, JSON-LD (FAQ + LearningResource) kept. Navbar "Universities → #cadet-colleges" — dead the moment the rewrite dropped that section — became "Past Papers → #past-papers", the footer's same dead anchor followed it, and two unused `next/link` imports were removed so the touched-file lint gate passes honestly. `lib/mbbs-questions.ts` deletion rides in this commit: 0 importers in the tree and MBBS is excluded from this release (071300b / 16efc39). Retired landing components stay on disk unused (not bundled). Gates: `tsc --noEmit` 0 · `eslint` 0 on all 5 touched files · `next build` exit 0 · `verify-committed-imports` OK · live smoke on a rebuilt prod server: 200 on /, /diagnostic, /past-papers; **1366 / 390 / 768 px** all with 0 horizontal overflow, mobile nav toggle present, exam card fits the 379 px viewport, and clicking an option renders verdict + rationale (verified in-browser); console shows only the pre-existing `/api/telemetry` 503 ("Storage unavailable" — this shell lacks its store; named, not fixed here). Held local per the founder's push hold. |
| `(uncommitted, local)` | **Jev feedback triage — rebuilt in this checkout (the parallel thread's copy never reached these files; verified: no lib/jev.ts, no @typesafe-ai/sdk, no TYPESAFE_API_KEY, no code).** `lib/jev.ts`: server-only wrapper (`server-only` import → client-bundle import is a build error), lazy `TypeSafeClient` (constructor throws on missing key — created on first use, guarded), per-call timeout 5s with `maxRetries: 0` so the deadline is real, one batched `systemOne` call per message (category choice over content_bug/wrong_answer/feature_request/praise/other + 0–2 blocked-severity score + about-specific-question choice), **fail-open contract**: any error → warn + null, never throws into submit. `app/actions/feedback.ts`: prefix `[jev m=… sev=… q=… c=…]` appended to the stored message ONLY on a genuine triage result — deliberate divergence from the other thread's "append verdict regardless" plan: a fabricated label on a failed call is exactly what the honesty rule forbids. `lib/jev.test.ts` (missing-key → null; prefix format) via a test-only `server-only` stub hook (`scripts/_jev-serveronly-*.mjs`, gitignored as scripts/_*); `npm test` now runs jev + flashcards suites, 9/9. **Key provided by the founder in-chat, stored byte-perfect (36 chars, no CR, hash-verified) — and STILL rejected 401 server-side**: live probes through the real wrapper AND a raw SDK-bypassing fetch both got `authentication_error` on `POST /v1/systemone` AND on a plain authenticated `GET /v1/models` (scratch probes `scripts/_jev-live-probe.mts`, `scripts/_jev-raw-auth-probe.mjs` — never printed the key). The credential is format-valid but dead account-side: regenerate in the TypeSafe console (or raise support with those endpoints/statuses) and triage turns itself on with zero code change — the fail-open path serves until then, proven by unit test and by the live 401 runs. Corroboration: the other thread's transcript shows its stored key ended `…mIKO9` — the SAME key was pasted to both threads, so two byte-perfect workspaces have now demonstrated the same server-side rejection. Also in this row: the maintenance cron's env-presence check now lists `TYPESAFE_API_KEY`, and `scripts.test` was fixed (an earlier `npm pkg set` had landed the test script at package top level, so `npm test` silently kept running the old suite alone). Deps: `@typesafe-ai/sdk` 0.6.0 + `server-only`. Gates: tsc 0 · eslint 0 · next build 77/77 · `npm test` 9/9. Held local per the founder's push hold. |
| `(uncommitted, local)` | **SEO/AEO stack landed — Step 5 of the cadet-sister handoff (`MED-WEBSITE-HANDOFF/`, steps 1–4 were already on disk).** `lib/seo-pages.ts` is now THE one list of public pages (home, practice surfaces incl. topicals + flashcards + diagnostic, notes hub + 4 subjects, past papers + all 10 real board slugs (the build's SSG list caught two beyond the 8-guess: sindh-mdcat, szabmu-mdcat-reconducted), blog + guide, legal — plus the 28 `/topicals/[subject]/[chapter]` drills derived from `TOPICALS_SUBJECTS`, the same seam the drill route prerenders from, so list and pages cannot drift); `app/sitemap.ts` and the new IndexNow pinger both derive from it, so a new page is sitemapped AND pinged with no second place to forget. New: `lib/content-catalog.ts` (editorial catalog), `/llms.txt` + `/llms-full.txt` routes rendered from it (the AI-search surface — no competitor in this niche ships one), `app/api/seo/indexnow/route.ts` (spec-default key at `public/<KEY>.txt`, deterministic fallback `sha256("indexnow:"+siteUrl)`, fail-soft, Bearer CRON_SECRET), the key file, and `vercel.json` — which **never existed in the repo** even though both cron routes document their schedules as living there, so this also arms the previously-dead maintenance + demo-activity crons. `robots.ts` disallow list completed to the playbook (api, forgot/reset-password, account-deleted added). Landing metadata + JSON-LD (EducationalOrganization + WebSite) were already in place from an earlier pass. Smoke on a rebuilt prod server (CRON_SECRET set to a throwaway so the smoke could not fire a real ping): robots full AI-crawler layer; sitemap 59 `<loc>` (31 list + 28 drills) with all 10 board slugs; both llms routes render; indexnow 403 unauthed / 401 wrong bearer / key-echo on `?key=` / static key file byte-identical. Two fixes riding in this row: `scripts/verify-committed-imports.mjs`'s export matcher missed grouped `export type { A, B }` forms and false-flagged public-notes.ts (now handles them — the gate passes honestly, not by being skipped), and tsconfig excludes `MED-WEBSITE-HANDOFF/` (reference code typechecks against cadet-side lib expectations — fine as reference, but it polluted the clean-tsc gate with 4 errors). Gates: `tsc --noEmit` 0, `eslint` 0 on touched files, `next build` exit 0 (77/77 pages), `verify-committed-imports` OK. Held local per the founder's push hold. |
| `(uncommitted, local)` | **Landing motion: one owner for "things appear", and the whole page is on it** (local only, per "no push until manual command"; filed late — the edits sat on disk for a session before this row was written). Three appearance systems had grown up side by side: JS `Reveal`/`Stagger` in `components/ui/Motion.tsx`, a CSS `[data-scroll-reveal]` + `ScrollReveal` IntersectionObserver pair, and the `.hero-intro` keyframes — so "what appears, when, and how" had no single owner and the hero was choreographed while the eight sections below it used the older mechanism. Now **one vocabulary**: the observer pair is **gone from the source** (0 hits repo-wide) and `components/ui/Motion.tsx` is the owner, with 8 landing components (`Hero`, `Features`, `HowItWorks`, `WhyMED`, `FAQ`, `CTA`, `InteractiveParticles`, `HeroParticleField`) importing the same primitives — and `Motion.tsx` lost ~250 lines of duplicated machinery doing it. `.hero-intro` survives deliberately as the **no-JS / reduced-motion floor**, sharing one set of `--reveal-delay` tokens so nothing depends on two systems agreeing, and an animation that never runs still leaves content visible. `Hero.tsx` additionally stopped formatting its own stat numbers and now reads `lib/stats.ts` through `formatStat` (see the STATS row). Gates: `tsc --noEmit` 0, `eslint` 0, `next build` exit 0. |
| `(uncommitted, local)` | **Perf #4 — the harness was manufacturing the loudest numbers; corrected attribution, and the hero particle loop now halts** (local only, per "no push until manual command"). Three passes had chased "7.3 fps, 94 long tasks". This one found that the frame harness dispatched an `Input.dispatchMouseEvent` `mouseMoved` on **every iteration regardless of input mode**, so every "scroll-only" run was scroll **plus a synthetic pointer storm at ~60 Hz** — spotlight, spark canvas, FluidCursor and all 14 InteractiveTiles live in every measurement, despite the harness's own header claiming `:scroll` isolated scroll work. Same server, same window, both warm: polluted **7.1–7.4 fps / p50 117–133 ms / 10 long tasks (555 ms) / 2,652–2,705 ms task time** vs true scroll-only **17.3–17.4 fps / p50 33 ms / 0 long tasks / 1,561–1,562 ms**. Two more method errors were corrected in the same pass: the **first landing run in a fresh browser** reads 3.5–7.4 fps where later identical runs read 11.5–17.4 (controls `blank`/`login` are flat at 30.0/30.1 wherever they sit), so single runs and cross-position comparisons were never measurements — the method is now a discarded warm-up plus interleaved matched configs compared on `taskMs`/`ScriptDuration` (±5%) rather than fps (2× swing); and **`nocanvas` proves nothing about a canvas's cost** (2,665 vs 2,670 ms — a `display:none` canvas still services every draw call), so only refusing the 2d context attributes it. **Corrected attribution** per 8 s of true scrolling: baseline 1,561 ms · canvas loops **1,165 ms (−25%)** · Lenis **1,147 ms (−26%)** · everything off 405 ms — so canvas render loops are the largest single layer and Lenis the second, while the reveal entrances and the parallax/spotlight paint are each inside the noise. Rig floor is **30 fps** this pass (pass 1 recorded 39.9), and headless is software-rasterised, so nothing here is a claim about a real GPU. **Fix landed:** `components/landing/HeroParticleField.tsx` re-armed `requestAnimationFrame` *before* its visibility check and returned early, booking a frame 60×/s for the entire session — including every second below the hero, which is most of a study session. It now **halts** (`raf = 0`, no re-arm) and restarts via the IntersectionObserver and `visibilitychange`, with a zero-size guard so a collapsed canvas does not run the per-particle pass to draw nothing. Verified through the real surface by a new `scripts/_probe-hero-canvas.mjs` that measures CDP's own `ScriptDuration` — chosen because the exact risk this change introduces is a restart path that never fires and leaves the sphere permanently blank: **hero visible 194 ms of script per 2.5 s → hero scrolled off 7 ms → scrolled back 199 ms**, sphere still painted (4,468 non-transparent pixels across six bands), 0 page errors. Gates: `tsc --noEmit` 0, `eslint` 0, `next build` exit 0. |
| `(uncommitted, local)` | **Perf #3 — the phone measured for the first time, and pass 1's number retracted** (local only, per "no push until manual command"). The site's students scroll this on a phone and **no phone measurement had ever been taken** — every lag conclusion so far was desktop-only. Re-derived the harness from `docs/PERF-MEASUREMENT.md`'s stated conditions (emulated **fine pointer** so Lenis is genuinely active, desktop viewport, trusted CDP input, blank-page and light-route controls, and per-run trust checks that **self-reject** a run whose page never hydrated rather than reporting it). **Desktop re-take withdrew pass 1's "33.3–34.4 fps"**: the same page now measures **3.0–6.1 fps**, and the harness floor itself fell 39.9 → 30.1, so the rig explains ~25% of a 5× gap, not all of it — either a landing-tree regression landed after that pass or the two harnesses differ on input cost; **not reconciled, so the figure is withdrawn** while pass 1's *mechanism* (root custom-property writes every scroll frame) is confirmed gone from the source. Attribution, each with a control: `noeffects` 5.6 → 5.8 fps (the CSS effect layer is not the desktop cost), hover off 3.3 → 5.6 (doubles it), **the whole motion stack off 3.0 → 11.5 fps with long tasks 18 → 0**, half the viewport area 6.0 → 11.6 with `noeffects` changing nothing (so the residual is **area-proportional CPU rasterisation — a rig artifact**, headless being software-composited). **Lenis exonerated** (6.1 → 5.9 at fixed area). **Phone** (390×844, DPR 3, real touch drags, Lenis gated off by design): **17.8 fps, p50 50 ms, 0 long tasks**, recalc and script ~12% each — the motion stack costs it *nothing* (17.8 vs 17.6 reduced-motion), and neutralising the CSS effect layer is worth exactly one frame (p50 50 → 33 ms). One fix landed: `components/landing/InteractiveTile.tsx` called `getBoundingClientRect()` inside every `pointermove` — a forced synchronous style+layout flush per event across 14 tiles, the same defect class this repo already fixed once; the rect is now measured on `pointerenter` and re-measured only when the page could have moved (passive scroll/resize invalidation flag). **Reported honestly: it moved no aggregate number** (tiles read `0/14 visible` during every scroll run, so the change was never exercised by these measurements) and is justified by the proven defect class, not a measured delta. Correctness proven by `scripts/_probe-tile-tilt.mjs` driving real pointer input and asserting 9 properties (tilt responds; top/left produce the signs the component's own contract requires; glow tracks both axes; **still tracks after scrolling** — the staleness risk this change introduced; decays on leave; a tile whose JS never ran is still visible): all 9 pass. Gates: `tsc --noEmit` 0, `eslint` 0, `next build` exit 0. |
| `(uncommitted, local)` | **Past papers: NUMS registered, `kind` required, and the excluded university purged from the product** (founder-directed twice: *"register the real NUMS papers"* then *"nothing related to that uni, not a single thing"*). `lib/past-papers.ts` went **20 → 25 papers, every one an `official` sitting**: the 20 MDCAT 2022–2025, plus **MDCAT 2019** (UHS / Sindh / ETEA — the oldest sittings we hold, mis-filed on disk under a NUMS folder but recorded as what they are) and **NUMS 2024 + NUMS 2025**. The site is branded *MDCAT & NUMS Prep* and previously registered not one NUMS paper; that gap is closed. **`kind` is now a REQUIRED field** (`official \| recreated \| memory-based \| campus-test \| mock`) rendered on every card, and **`year` is nullable** so an undated paper groups as "Undated" instead of being filed under a guessed year — the same anti-fabrication rule that keeps the year badge hidden, applied to papers instead of questions. `isOfficialKey()`/`keyLabel()` ensure a key shipping with a non-official item reads "Answer key", never "Official key". Honesty held in the other direction too: the multi-year community compilations behind the *"eight NUMS papers"* impression are **deliberately not registered** — they are not single sittings and no kind describes one, so recording them would have meant inventing a year or overclaiming a kind; **the real count is two NUMS sittings.** Exclusion purge, **verified by search, not by reading the diff**: 18 paper records deleted; 6 mentions stripped from `/past-papers` (metadata, keywords, OG + Twitter cards, hero copy, legend); the exam entry replaced in `COLLEGE_SUBJECTS`; the signup + profile exam-target placeholders rewritten; and the shipped binaries checked rather than assumed — `public/notes/Biology_Master_Notes.pdf` and `Chemistry_Master_Notes.pdf` decoded (58 and 50 Flate streams, 0 text hits) and `public/founder-photo.jpg`'s 3 byte hits shown to sit deep inside compressed image data, i.e. coincidence, not text. The excluded name now appears in exactly ONE place in the repo: the standing founder ruling on the board, which must name what it excludes to be enforceable. Gates: `tsc --noEmit` 0, `eslint` 0, `next build` exit 0, `/past-papers` rendered from a **rebuilt production server** (restarted after the build — a stale `next start` serves new HTML against old chunk hashes and hides exactly this kind of change). Held local per the founder's push hold. |
| `(uncommitted, local)` | **Handoff to Hermes/stalin: `docs/HANDOFF-content-sourcing.md`** (founder-directed "inform Hermes"). Consolidates the BANK + PAST PAPERS work into one operational document so stalin's question work continues from evidence: the registry covered MDCAT 2022–2025 only and had **zero NUMS** papers; provenance is honest by construction (**0 of 660 bank questions can claim a year** — all 590 `lib/*-questions.ts` entries are `source: 'PMDC MDCAT Exam Style'`); **Logical Reasoning is the thinnest section at 8** against 157–170 elsewhere; the `C:\Users\admin\Studies` tree (615 files, `_MOVE-MANIFEST.csv` undo record, 69 OneDrive-blocked leftovers) is documented with exact paths; the copyright no-ingest list is restated; and **three filing defects I introduced are named rather than buried** (the real NUMS papers filed as notes, an empty `00-Syllabus/`, the excluded university's papers filed as notes). Re-measured via `lib/stats.ts`: BANK_TOTAL **660**, bio 157 / chem 159 / phys 170 / eng 166 / LR 8. |
| `(uncommitted, local)` | **Bank grown 590 → 602 main MCQs** (local only, per "no push until manual command"): English Spelling +6 (occasion, accommodation, embarrassment, necessary, maintenance, receive — the thinnest topic at only 6 Qs) and Comprehension +6 (ibex agility, dehydration/concentration, ferry passage, horse adaptation, short-nap research, library atmosphere) — the two weakest English areas on the board's BANK dispatch. All original PMDC-syllabus writing (no third-party/copyright material), fresh uuid5 keys verified globally unique across all four subject files (602/602), real MDCAT-style distractors (mis-spelt variants / plausible-but-wrong readings). `npx tsc --noEmit` clean. New running total: **602** in lib/*-questions.ts (bio 137 / chem 145 / phys 162 / eng 158) + 40 in past-paper-bank.ts. |
| `(uncommitted, local)` | **Bank grown 573 → 590 main MCQs** (local only, per "no push until manual command"): Biology Reproduction +7 (spermatogenesis, oogenesis, fertilisation, budding, hormonal control, vegetative propagation) and Chemistry s & p Block Elements +10 (alkali/alkaline-earth trends, electronegativity, noble gases, metalloids, oxidation states, flame tests, hydride chemistry) — the two thinnest topics on the board's BANK dispatch. All original PMDC-syllabus writing (no third-party/copyright material), fresh uuid5 keys verified globally unique, real UTF-8 glyphs (H₂S, NH₃) not escaped. `npx tsc --noEmit` clean. New running total: **590** in lib/*-questions.ts (bio 137 / chem 145 / phys 162 / eng 146) + 40 in past-paper-bank.ts. |
| `(uncommitted, local)` | **Past-paper provenance model + bank 573 → 613 MCQs** (local only, per "no push until manual command"): the bank's first way to say where a question came from, built honestly. Every one of the 573 existing questions is original exam-style writing, so none could claim a year — rather than invent years to satisfy the request, this ships the mechanism and states the limit on the page itself. New: `lib/past-papers.ts` (registry of the 20 real papers we hold — UHS 2022–2025, BUMHS/Bolan 2022–2025, KMU Code A/B/D, SZABMU 5 colour codes + reconduct, DUHS, SIBA, ETEA; no question text), `ResourceQuestion.pastPaper`, `QuizQuestion.past_paper_{exam,year,section}`, `pastPaperTag()`, migration `20260912000000_question_provenance.sql`, a year badge in the practice reveal that renders ONLY for genuinely sourced questions, and `app/past-papers` (static) browsing papers by year with codes/keys plus topical coverage. Content: 40 new original MCQs across five sections including **Logical Reasoning** (NUMS Paper-I) — zero coverage before this — with a new taxonomy branch and a new `MDCAT_SUBJECTS` entry. `lib/questions-repo.ts` tries the provenance columns and falls back to the base list when Postgres reports them unknown, so practice keeps working until the migration is pasted. `tsc --noEmit` clean, `eslint` clean on all eight touched files, `next build` exit 0 (static routes 19 → 20); `/past-papers` serves 200 with real counts (Bio 138 / Chem 143 / Phys 170 / Eng 154 / LR 8). No commercial compilation was re-hosted. |
| `(this commit)` | **Physics bank grown 132 → 162 MCQs** (local only, per "no push until manual command"): 30 new PMDC MDCAT exam-style physics questions across the thinnest topics — Electromagnetic Waves (+6), Simple Harmonic Motion (+6), Solid State (+6), Light and Optics (+6), Measurement (+6). All original content written from the PMDC syllabus (no third-party/copyright material), each with a unique uuid5 key verified to be globally unique across all four bank files (573 total). `npx tsc --noEmit` clean, `next build` exit 0, no duplicate question text. /practice/session serves it. |
| `(uncommitted)` | **English bank grown 80 → 92 MCQs** (local only, per "no push until manual command"): 12 new PMDC MDCAT exam-style English questions — Vocabulary (melancholy, ubiquitous, transient, amicable), Grammar (neither/one-of agreement, collective nouns, past perfect), Spelling, Sentence Completion, Comprehension. All original content, each with a unique uuid5 key, single-quoted to match file style. `npx tsc --noEmit` clean, `next build` exit 0. |
| `(this commit)` | **Agent board + operating manual** — created `docs/AGENT-BOARD.md` (port of the elite-cadet-prep UC board, tuned for MED): DISPATCH table, gate ladder, roster (stalin/OpenCode/ruflo/freebuff), [FOUNDER] queue, GOTCHAS incl. the verified OpenCode free-model invocation. Foundation for coordinated multi-agent work on this repo. |
| `(uncommitted)` | **Chemistry bank grown 81 → 105 MCQs** (local only, per founder's "no push until manual command"): 24 new PMDC MDCAT exam-style chemistry questions added to `lib/chemistry-questions.ts`, targeting the thinnest topics — States of Matter (+6), Hydrocarbons & Fuels (+6), Electrochemistry (+6), plus Chemical Bonding/Energetics/Equilibrium/Atomic Structure. All original content written from the PMDC syllabus (no third-party/copyright material), each with a unique uuid5 key. `npx tsc --noEmit` clean, `next build` exit 0. /practice/session serves it via `MDCAT_QUESTIONS`. |

Deployed on `origin/master` (github.com/miankhail/mdcatprep). `npm run build` passes clean.

---

## 2026-09-10 — Chapter-wise drill UI (OpenCode CLI, free model)

**What:** Built `lib/mdcat-topics.ts` (full PMDC MDCAT topic taxonomy, 4 subjects × chapters × subtopics mapped to the real `topic` values in the bank files), modified `app/dashboard/practice/page.tsx` (server-side topic grouping, passes `bankTopicsBySubject` + `bankCountsBySubject` to PracticeClient), created `app/dashboard/practice/TopicDrill.tsx` (accordion drill-down: Subject → Chapter → Topic with honest question counts, links to `/dashboard/practice/quiz?subject=X&topic=Y`).

**Gate results:**
- `npx tsc --noEmit` → exit 0
- `npx next build` → exit 0, all routes intact

**Commit:** `f3e61cc` (feat: chapter-wise topic drill navigator)

**Status:** DONE, pushed.

---

## 2026-09-11 — Question bank growth (parallel: subagent + OpenCode CLI)

**What:** Grew the bundled MDCAT question bank from 175 → 271 questions in one parallel sweep.
- **Biology** 50 → 100 (`lib/biology-questions.ts`) — subagent (my own leaf), +50 Qs across Cell Structure, Biological Molecules, Bioenergetics, Coordination & Control, Homeostasis, Genetics, Reproduction, Ecology.
- **Chemistry** 34 → 80 (`lib/chemistry-questions.ts`) — OpenCode CLI free model, +46 Qs across Atomic Structure, Chemical Bonding, Chemical Energetics, Chemical Equilibrium, Acids/Bases/Salts, s & p block, Organic Chem, Electrochemistry.

Both used the exact `ResourceQuestion` schema (`key`/`question_text`/`option_a..d`/`correct_answer`/`difficulty` lowercase/`source`). No existing questions modified.

**Gate results:** `npx tsc --noEmit` → exit 0 (clean).

**Commit:** `d90e8b6` (feat: grow bank to 360 — physics 100, english 80, chem key-fix)

Same log entry doubles as the *physics + english* bank growth (this sweep did all four subjects: bio+chem in the earlier push, physics+english now). **Status:** DONE, pushed.
---

## 2026-09-21 — TODO-folder ingest: topicals bank, board-wise past papers, protected Master Notes reader (Freebuff/Codebuff thread)

**Founder ask:** "add all the notes, qs and past papers — sections for each board (BUMHS, KMU, UHS…), each year under them; sort every question into topicals; add notes sections; and make sure no one can steal the notes by downloading or screenshotting."

**What shipped:**
1. **Topicals (public, SEO).** `scripts/ingest-topicals.mjs` ingests the founder's own extracted bank (`Downloads/TODO/mdcat-extracted-qs/mdcat_question_bank.json`, 3,594 rows) into `lib/topicals-bank.ts`: **1,542 clean 4-option MCQs** (Bio 641 / Chem 357 / Phys 544 across 22 chapters); 1,980 short-answer rows, 68 malformed-option rows and 4 duplicates skipped with printed counts. `lib/topicals.ts` is the seam; `/topicals` hub + `/topicals/[subject]/[chapter]` (SSG) render a guest drill (`components/practice/TopicalDrill.tsx`) — instant verdicts, device-local progress, no auth recording. Every page states the honest source (MCQ Universe extraction) and that nothing claims a past-paper year.
2. **Past papers by board.** `/past-papers/[board]` (SSG, from `papersByExam()`): one page per examining body — UHS, BUMHS, KMU, SZABMU, DUHS, ETEA, SIBA, NUMS — papers grouped by year (undated last), kind/key labels carried over from the registry.
3. **Protected Master Notes reader.** `/dashboard/notes/master-reader` (auth-gated, 307 → /login verified logged-out): the full concept + exam-depth corpus rendered as a white "paper" sheet (print-grade serif typography, honest owner line). `components/dashboard/NotesPaperShield.tsx` adds a repeating **per-user watermark** (email/id — any leak is traceable), blur on window blur/visibility change, PrintScreen clipboard-replacement, and `globals.css` blocks selection inside `.notes-paper` and turns print dialogs into a refusal notice. **Stated honestly on the page and here: client-side deterrence is friction, not prevention — a camera defeats everything. The real control is that the notes no longer exist as a file.**
4. **The actual download hole closed:** `public/notes/Biology_Master_Notes.pdf` and `public/notes/Chemistry_Master_Notes.pdf` — previously downloadable by anyone, no login — are DELETED; `/resources` and `/notes` no longer link them (the old URLs now serve no file).
5. Discoverability: sitemap +4 URLs (/topicals + 3 subjects), footer +Topical MCQs.

**Deliberately NOT ingested (copyright):** KIPS/Prep Titans FLPs, MedExel compilations, FRTS papers — the board's rule stands; they sit in the TODO folder as reference only. The founder's own extracted mcquniverse bank was ingested as instructed.

**Gates:** `npx tsc --noEmit` 0 · eslint 0 errors on all 13 touched files (1 pre-existing Footer warning) · `npx next build` clean (69/69 pages; /topicals + 22 chapter drills + board pages prerendered) · live smoke: 200s on hub/chapters/boards, correct not-found titles on bogus slugs, reader 307s to /login logged-out, deleted PDF URLs serve no file.

## 2026-09-21 — Knowledge-base consolidation (founder-directed)
- **Ask:** every study file/notes/flashcards on the laptop into one knowledge base; no academy names; no AKU anywhere (incl. note contents); no duplicate copies; delete the scattered folders.
- **Done:** `knowledge-base/` (in-repo, 189 text files, 11 MB) + `Studies/07-Consolidated/` (80 binaries) built by `scripts/consolidate-knowledge-base.mjs`; AKU/Aga Khan + all academy brands scrubbed from names and contents (verified 0 hits); 45 hash-dupes + 2 format twins removed; 305 Studies files renamed out of academy brands; Downloads folders (Antigravity, TODO, AR AKU, AKU, AKU pics, 2024/2025 KIPS, cat website, _Duplicates) deleted after hash-verified copy. Inventories: `Studies/_REMOVALS-2026-09-21.csv`, `Studies/_RENAMES-2026-09-21.csv`. Commercial KIPS/Prep Titans/MedExel PDFs remain excluded (copyright rule). Website: `lib/merit.ts` "Aga Khan-tier" line removed; internal AKUMA alias renamed FOUNDER. Personal admission photos preserved at `Studies/07-Consolidated/Personal/Admission-Photos/`.
- **Gates:** tsc 0 · eslint 0 errors · next build clean · KB brand-scan 0 hits.

## 2026-09-22 — Topicals 3,721 + KB reader library (founder-directed push+deploy)
- **Done:** `scripts/ingest-topicals-v2.mjs` regenerates `lib/topicals-bank.ts` from the founder's JSON bank + KB chapter collections + keyed past-paper PYQ dumps → **3,721 questions** (Bio 1,828 / Chem 1,334 / Phys 559, 28 chapters incl. real past-paper year chapters). Master reader now serves `knowledge-base/notes` via `lib/kb-notes.ts` (library grid + per-doc protected pages, force-dynamic, no bundling/downloads).
- **Push:** `19d0087` + `e12efeb` on `origin/master` and `origin/main` (founder-authorized).
- **Deploy:** live site still serves the Sept-12 build 15+ min after push — Git→Vercel delivery confirmed still dead; needs founder's Vercel account (CLI login/token) to unblock. Gates: tsc 0 · eslint 0 · build 75/75 · smoke: /topicals 3,721, PYQ chapter 200, reader 307 gated.

## 2026-09-22 — PRODUCTION UNFROZEN: build failures, not a dead webhook (founder + agent)
- **Root cause:** Vercel builds had been FAILING since Sept 12 — the day's commits shipped importing halves without their data files (public-notes, public-stats exports, pastPaperTag, SocialProofBar). Local builds passed because the working tree masked the holes. Vercel kept serving the last green build (ba9636c).
- **Fix:** `85a8b4f` (lib/public-notes.ts) + `1202f98` (the streak-wall/bank data halves) — proven first by an isolated git-worktree build of the exact commit. Deploy verified live ~02:18.
- **New standing gate:** run `node scripts/verify-committed-imports.mjs` (or a worktree build) before every push.


## 2026-11-09 — Wave 1: public production access and canonical host

Founder approved making the production deployment URLs publicly accessible while keeping preview deployments private. Updated Vercel `edweb` SSO scope from `all_except_custom_domains` to `preview`; read-back confirms SSO enabled for previews only, password protection disabled, trusted IPs disabled. Verified the latest `main` production deployment is READY and aliases include `edweb-nine.vercel.app`. Production HTTP reachability could not be tested from this environment and remains an external smoke-test item. Aligned the canonical fallback to the verified production alias; no custom domain attached or purchased. This is an approved Vercel project setting change, not a production database or secret change.


## 2026-11-09 — Wave 2: remove inherited-site branding and close unsafe demo/webhook paths

- Disabled the synthetic demo-activity cron in `vercel.json`; the route now requires `CRON_SECRET` and is documented as internal-test-only. Existing demo profiles/data were not inspected, modified or deleted. The legacy suffix remains only as an exclusion marker so any old synthetic accounts cannot inflate public real-student metrics.
- Hardened the WhatsApp webhook: removed the predictable fallback verification token, require configured verification/app/access credentials, and verify Meta's HMAC signature over the exact raw POST body before any database write or message action. Added unit tests for valid, tampered and malformed signatures; maintenance env inventory now lists all four required WhatsApp settings.
- Renamed the service-worker cache generation to `apex-prep`; renamed the offline queue event and last-sync key while reading/migrating the old localStorage timestamp. Kept the existing IndexedDB database name so downloaded questions and queued answers are not lost.
- Removed the unused foreign-site footer, corrected stale brand references in active source comments and dormant testimonials copy, and clarified that PMA/ISSB prep is an Apex Prep Space while cadet-college admissions content is out of scope.
- No production Supabase data/schema, auth, or Vercel secrets were changed. Preview build and new CI gates must pass before considering merge.


## 2026-11-09 — Wave 2 verification complete

The final Apex preview at commit `6dfc8a3222f3aeb6259bfc0162dcab0427e744d9` reached Vercel `READY`. GitHub Actions quality gates passed: `npm test` (including WhatsApp signature tests), `npm run lint` over active Apex source, and `npx tsc --noEmit`. The earlier failures were resolved: explicit `.ts` test import, six active-source lint errors, and the archived handoff folder excluded from Apex lint. Production deployment was not triggered; the PR remains draft pending unauthenticated public-host smoke and responsive browser checks.


## 2026-11-09 — Wave 3: bundled-answer persistence and offline safety

- Unified the database-ID and bundled-question-key recording paths behind the same server-side attempt insert, correctness calculation and idempotency rules.
- Bundled attempts now receive client-generated idempotency IDs; a replay with the same question/answer is a success, while reusing an ID for a different question/answer is rejected.
- Added a key-based offline outbox entry type and made the drain route those entries back through `recordAttemptByQuestionKey`.
- If the canonical question row has not been ingested yet, the answer is queued and retained instead of being silently discarded. The drain also holds "Question not found" responses for later retry.
- Fixed offline queue lease tracking: the 60-second stale-claim window now uses `syncStartedAt`, not the original enqueue timestamp, preventing old entries from being immediately reclaimed by another tab.
- PracticeSession and MockTestPlayer no longer suppress save errors; they report them to the console for diagnosis.
- GitHub Actions run `42526582743` passed unit tests, ESLint and TypeScript. A preview for commit `3d300368` is READY; the newest commit `8257c42` preview is still building at log time.
- No production Supabase schema/data, secrets, or production deployment changed. Because the live questions table remains empty, this makes answer retention safe but does not yet make analytics complete; canonical question ingestion and mapping remain the next blocker.


## 2026-11-09 — Wave 4 foundation: exam registry migration draft

- Added `supabase/migrations/20261109000000_exam_registry_and_student_goals.sql` on the feature branch. It defines exam registry, official variants, versioned assessment profiles, student preparation goals and an internal question-to-variant review map.
- New exposed tables have RLS enabled and least-privilege grants. Students can read only active catalogue records and their own goals; question mappings have no student Data API grant or policy.
- Existing attempts, bookmarks, flashcard reviews and notes are deliberately untouched in this migration. Legacy activity will not be guessed into an exam goal; a separate migration will scope new progress after goal-aware actions are implemented.
- Tested the exact migration SQL inside a transaction against the dedicated Apex `edweb` database, then rolled it back. A follow-up information_schema check confirmed none of the new tables persisted. This was syntax/constraint validation only, not a deployment.
- No exam catalogue rows or questions were seeded; no production schema or data changed.

## 2026-11-09 — Issue #5: real FSRS flashcard scheduling engine

- Replaced the SM-2-lite scheduler for the authenticated dashboard with the real FSRS algorithm via the maintained `ts-fsrs` package (MIT). `lib/flashcards/fsrs.ts` is a pure, clock-injected wrapper exposing Again/Hard/Good/Easy and full memory state (stability, difficulty, lifecycle state, lapses, interval, due date). No fixed-interval or fake-FSRS fallback: the schedule comes from the FSRS-6 memory model.
- `app/actions/flashcards.ts` now persists FSRS state to `flashcard_reviews` and appends every grade to `flashcard_review_history`. When the FSRS columns are absent (migration not yet applied) it detects the missing column and transparently falls back to writing the legacy columns only, deriving the next due date and interval from FSRS — so the running deployment is never broken by the draft migration being unapplied. Reads use `select('*')` and reconstruct FSRS state from legacy columns for pre-migration rows.
- Added `previewFlashcardIntervals` for per-rating next-interval labels, and extended `GradeResult.next` with optional FSRS fields while preserving the existing fields the study UI already reads.
- Added draft migration `supabase/migrations/20261111000000_flashcard_fsrs_engine.sql` (NOT applied): FSRS memory columns, append-only review history, per-student card metadata (star/suspend/bury/tags), student decks + sub-decks + deck cards, and a daily new-card limit on `profiles`. All new tables enable RLS with owner-only policies.
- Tests: `lib/flashcards/fsrs.test.ts` covers the four ratings, learning→review graduation, lapses/relearning, stability growth, difficulty bounds, determinism, UTC due-date handling, preview immutability and rating guards. `npm test` 24/24.
- Gates: `npx tsc --noEmit` exit 0 · `eslint` on touched files exit 0 · `npm test` 24/24 · `npm run build` exit 0.
- Outstanding (documented, not built): deck/sub-deck management UI, tag/search/edit/delete UI, the new/due/learning/relearning study dashboard, alternative study modes (MCQ / true-false / typed recall), and the goal-scoped review filter. The data model and scheduler for these exist; the UI and action wiring are not complete. No production schema, data or secrets were changed.

## 2026-11-09 — Issue #4: mistake recovery and mastery engine

- Added `lib/mistakes/classification.ts`: pure rules for the six classifications, the seven miss reasons, and evidence-based mastery (two correct re-attempts required; viewing an explanation never counts).
- Extended `app/actions/mistakes.ts` without disturbing the existing wrong-answer drill: submit (refresh-safe), update, list, stats, bulk-master and convert-to-flashcard. All reads/writes use the caller's session so RLS isolates each student; duplicate reviews are prevented both in the action and by partial unique indexes.
- Replaced the localStorage notebook with a server-backed dashboard (`app/dashboard/mistake-notebook/page.tsx`) showing totals, unmastered/mastered counts, classification badges, miss-reason selection, mark-mastered and make-flashcard.
- Rewrote the draft migration to fix an invalid index-as-constraint that would fail on apply, add exam-goal scoping, partial unique indexes for duplicate prevention, and a `review_flashcards` table that preserves the source question, topic, goal and creation date.
- Tests: `lib/mistakes/classification.test.ts` covers classification priority, miss-reason validation and the mastery threshold. `npm test` 33/33.
- Gates: tsc exit 0, eslint on touched files exit 0, build exit 0.
- Not applied: no production migration was run; the draft is additive and owner-only under RLS.

## 2026-11-09 — Issue #3: blueprint-driven quiz planning engine

- Added `lib/quiz/blueprint.ts`: a pure planner that allocates a requested number of questions across weighted blueprint sections (largest-remainder, deterministic), clamps to bank availability, selects concrete questions without duplicates, and validates blueprints and custom mixes.
- Added `lib/quiz/registry.ts` with only the one split the repo's audit confirms (NUST NET-Engineering 50% Mathematics / 30% Physics / 20% English) and a `verified` flag; unverified patterns never resolve. No absolute exam counts are invented — students choose the total.
- Added `lib/quiz/load.ts` and `app/dashboard/practice/blueprint/page.tsx` to build and play a blueprint quiz from the published bank via the existing `McqPlayer`, showing the per-section allocation and any bank shortfall.
- Tests: `lib/quiz/blueprint.test.ts` covers exact-sum allocation, uneven totals, stability, availability clamping, validation failures, duplicate-free selection, shortfall reporting and topic scoping. `npm test` 43/43.
- Gates: tsc exit 0, eslint on touched files exit 0, build exit 0. No database or production change.

## 2026-11-09 — Issue #5 (continued): flashcard review dashboard and daily limit

- Added `lib/flashcards/dashboard.ts`: a pure, timezone-safe summariser for new / due / learning / relearning counts and the next-seven-day workload, plus a queue-size rule that caps only new cards (due reviews are never capped).
- Added dashboard server actions: `getFlashcardDashboard`, `readDailyNewLimit`, `setDailyNewLimit` (clamped 0-500), and `getFlashcardHistory` (best-effort; empty until the history table is applied).
- Added `ReviewDashboard` above the deck grid: counts, a 7-day workload strip and an editable daily new-card limit. The limit reads from `profiles.flashcard_new_limit` with a 20-card default when the draft column is absent.
- Tests: `lib/flashcards/dashboard.test.ts` covers new/due/learning/relearning bucketing, UTC upcoming-day grouping and sorting, and the new-card-only cap. `npm test` 48/48.
- Gates: tsc exit 0, eslint on touched files exit 0, build exit 0. No database or production change.

## 2026-11-09 — Issue #5 (continued): organization and study-mode engines

- Added `lib/flashcards/organization.ts`: tag normalisation (lowercase, hyphenated, 12-tag / 32-char bounds), bury-window expiry and a studyability rule that excludes suspended cards and currently buried cards.
- Added `app/actions/flashcard-organization.ts`: RLS-scoped actions to read metadata, star, suspend, bury/unbury, set tags, and create/rename/delete decks and sub-decks and attach/remove cards. Parent-deck ownership is re-checked before nesting, and deck ownership before attaching, so a forged id cannot touch another student's rows.
- Added `lib/flashcards/study-modes.ts`: deterministic multiple-choice generation using real answers from the same deck, true/false items built from real card pairs, and forgiving-but-content-strict typed-answer grading. No generated prompt invents content.
- Tests: `lib/flashcards/organization.test.ts` (6) and `lib/flashcards/study-modes.test.ts` (8). `npm test` 62/62.
- Gates: tsc exit 0, eslint on touched files exit 0, build exit 0. No database or production change. Organization and alternative study modes currently have no dashboard UI wired; that remains outstanding.

## 2026-11-09 — Issue #2: student Prep Space goals foundation

- Reviewed the existing `20261109000000` cut: it created the catalogue and a `student_goals` table, but had no duplicate-active rule, let students update every column (including exam/variant/owner), had no atomic primary switch, and gave progress rows no way to name a goal.
- Added `supabase/migrations/20261112000000_student_goals_foundation.sql` (draft, unapplied):
  - stable kebab-case id checks for exams/variants (NOT VALID);
  - one active goal per (student, exam, variant) via partial unique index;
  - `(id, student_id)` unique key for ownership-checked references;
  - trigger forcing non-active goals to be non-primary and maintaining `updated_at`;
  - `set_primary_goal(uuid)` SECURITY INVOKER RPC for an atomic primary switch, rejecting retired variants;
  - column-level grants so students may insert/update only lifecycle fields, never `exam_id`, `variant_id`, `student_id`, ids or timestamps;
  - explicit revokes on the exam catalogue and `question_exam_map` for anon/authenticated;
  - nullable `goal_id` on attempts, bookmarks and flashcard reviews with a composite `(goal_id, student_id)` FK and no historical backfill.
- Added `app/actions/goals.ts`: list goals with catalogue titles, list active exams/variants, create (first active goal becomes primary), update only target date/status, atomic primary switch, archive. Ownership always comes from the session.
- Added `scripts/rls-goals.test.mjs` running real PostgreSQL via PGlite (new dev-only dependency, MIT) with a stubbed `auth.uid()`: 15 tests cover cross-user read/update, forged ownership, duplicate active goals, primary uniqueness, atomic primary scoping, archive-and-restart, inactive/retired variants, identity-field lockout, catalogue/mapping write denial, goal-reference ownership, no legacy backfill and untouched `profiles.exam_target`.
- Gates: tsc exit 0, eslint exit 0, `npm test` 77/77, `next build` exit 0. No live migration, student data, deployment or paid service.

## 2026-11-10 — Issue #2 A1: catalogue, goals surface and branch reconciliation

- Reconciled the two sibling lines of `apex/prepspace-foundation`: the 40-commit Prep Space catalogue/UX work and the 7-commit quiz/flashcard/mistake/goals work now live on one branch (merge `06246d8`). No new branch, no history rewrite.
- Added `supabase/migrations/20261113000000_prep_space_catalogue_seed.sql` (draft, idempotent, unapplied): canonical exam IDs from `EXAM-REGISTRY-PROPOSAL.md` plus one paper variant each. Only beta Prep Spaces are `active`; in-progress/coming-soon spaces stay `draft`, so RLS keeps them out of goals. No question, assessment-profile or student data is seeded.
- Added `/dashboard/goals` and its client: add multiple goals (exam + paper + optional target date), make primary, pause/resume, archive. Ownership and safe fields remain enforced by the database, not the UI. Sidebar and dashboard switcher now point to saved goals instead of implying a route change creates one.
- Extended the PGlite RLS suite to 16 tests: the seed is applied twice, beta spaces are visible to anon, a goal can attach to a seeded active paper, and a draft space is rejected. `npm test` 89/89, tsc 0, eslint 0 on touched files, `next build` 0, `/dashboard/goals` returns 307 → `/login` logged out.
- The catalogue migration is still **unapplied** and no production data or deployment was touched, so issue #2 is code-complete but not live-complete.

## 2026-11-20 — Board A1 + A5: diagnostic survives a missing service key; subject counts agree

- Root cause of the board's A1: `app/diagnostic/page.tsx` called `createServiceClient()` at the top of the render, and that factory throws when `SUPABASE_SERVICE_ROLE_KEY` is absent. The homepage's primary CTA therefore showed "Something went wrong" on any deployment without the key.
- The page now guards the factory in try/catch and, when server-side storage is unavailable, draws its 10 questions from the bundled MDCAT bank (a fixed stride of 3 per core subject) instead of failing. A configured deployment keeps the existing same-day-exclusion quota path untouched, so the fix adds a fallback rather than replacing the database draw.
- A5 (subject counts disagreeing in public): the diagnostic covers four subjects by design (Biology, Chemistry, Physics, English), so the dashboard first-run card and the homepage "how it works" step now say four rather than five. The sign-up "N Subjects" badge now reads `BANK_SECTION_COUNT` from `lib/stats.ts` (5, including Logical Reasoning) with a sub-label naming all five, so the figure is derived from the bank instead of typed.
- Runtime check with the key blanked (`SUPABASE_SERVICE_ROLE_KEY= npx next dev -p 3111`): `GET /diagnostic` returned 200, the quiz UI rendered, Biology/Chemistry/Physics/English all appeared in the served HTML, and the dev log held no service-role exception. This is the evidence the board asks for; it was not inferred from the code.
- Gates: `npx tsc --noEmit` 0, eslint 0 errors on the four touched files (two pre-existing unused-import warnings in `app/dashboard/page.tsx`), `npm run build` 0, `npm test` 94/94. No database, deployment, env or content change.

## 2026-11-20 — Board A8: past-paper sets are no longer listed as chapters

- `/topicals` took every value in the bank's `chapter` column at face value, so "Past Paper 2023", "Past Paper 2024", "Past Paper 2025", "Past Paper 2022" and "Mixed Bank" appeared as chapters beside real syllabus chapters such as Respiration and Waves. They are whole-paper sets, not topics.
- `lib/topicals.ts` now classifies them (`isSetChapter`) into a separate `sets` array per subject. `TOPICALS_CHAPTER_COUNT` counts real chapters only (27 → 22) and a new `TOPICALS_SET_COUNT` reports the 6 set cards. `topicalChapter()` and `generateStaticParams()` search both lists, so every existing `/topicals/<subject>/<chapter>` URL still resolves and prerenders.
- The hub renders the sets under their own "Whole-paper sets" heading with a dashed-card treatment, and each subject line now reads e.g. "1,828 questions · 9 chapters · 3 sets".
- Honesty fix found while doing this: the page note said "no question on this page claims a past-paper year" while four chapters were literally named "Past Paper <year>", and set pages titled themselves "Chapter-wise Practice". Set pages now use "Past Paper 2023 — Biology MCQs" with a note that the year comes from the third-party extraction, not a verified official sitting. Chapter pages keep their original copy.
- Verified on a production build (`next start`): `/topicals` 200, `/topicals/biology/past-paper-2023` 200, `/topicals/biology/respiration` 200, set page title is `Past Paper 2023 — Biology MCQs | MED Prep` and the chapter page title is unchanged.
- Gates: tsc 0, eslint 0, `next build` 0, `npm test` 94/94.

## 2026-11-20 — Board A7: the feedback button gets out of the way

- The floating "Feedback" control was pinned bottom-right on every route and never moved, so it sat on top of whatever was under it while a student read (the board's A7).
- It now tucks itself away (translated down, faded out, `pointer-events-none`) while the page scrolls *down*, and returns on scroll-up or when the page is back near the top. The listener is rAF-throttled and passive, so it costs nothing per scroll event.
- It never hides while its own panel is open — an open form must stay put — and keyboard focus restores it, because `pointer-events-none` does not remove an element from the tab order.
- Transition is suppressed under `motion-reduce`, matching the board's reduced-motion rule. The mobile 44px circular form is unchanged.
- Verified in a real browser against a production build (`next start`): at the top the container is `translate-y-0 opacity-100`; after scrolling down it becomes `pointer-events-none translate-y-3 opacity-0`; after scrolling back up it returns to visible; with the panel open, scrolling down leaves it visible and `aria-expanded="true"`.
- Gates: tsc 0, eslint 0, `next build` 0.

## 2026-11-20 — Board D8: import-ready bank with per-question readiness

- Added `data/MCQS/_pipeline/build_final.mjs`, which classifies the whole bank (canonical 8,873 + OCR tier 4,672 = 13,545) into `ready`, `needs_key`, `needs_option`, `figure` and `duplicate`, and writes only the `ready` rows to `data/MCQS_FINAL/_import/` in 7 resumable batches of 500.
- Readiness is computed from the row's own contents (one A–D key, four distinct options, a stem, no figure, no duplicate), never from a curated list, so a content fix moves a row automatically. Answer provenance is labelled `official_paper` / `key_present` / `unresolved`; only paper-provenance rows are marked `public`, the academy compilations stay `private` pending the founder's decision.
- Verified after the build: 3,301 import rows, 0 invalid keys, 0 missing options, 0 duplicate keys; the rejected rows sit in `by_status/` with the blockers that rejected them.
- No database contact, no deployment, no push. `data/MCQS_FINAL/` (like the rest of `data/MCQS`) is untracked, so bank data in git remains a founder decision.

## 2026-11-20 — Extract every remaining text source into the question bank

- Added `_pipeline/pdf_text.mjs`: 102 PDFs were being skipped as binaries, but 61 of them carry a real text layer. Those are now extracted (1.98M characters), de-branded, and stripped of contact and QR/social promo lines, into `PDF_TEXT/` — outside `LIBRARY/` so a library rebuild cannot delete them. One PDF is excluded outright as AKU under the standing ruling; the exclusion regex spells out its boundary because `\b` fails between a letter and an underscore.
- Added `_pipeline/ocr_scans.mjs` for the 40 PDFs that are page scans and have no text layer. It rasterises with poppler at 180 dpi and OCRs with tesseract, splitting each page into its two columns first: whole-page OCR interleaves the columns and shreds every stem, while the split produces clean, ordered questions.
- Fixed `splitOptions()` in `extract_ocr_text.mjs` to accept lowercase `a) b) c) d)` option markers. OCR prints those constantly, so the options were silently dropped and whole questions with them. The OCR tier went from 4,672 to 7,231 questions and the bank from 13,545 to 16,104; import-ready rows went 3,301 to 3,393, because the newly added documents are answer-key-light.
- Brand scanning is clean on both new trees: 0 files in `PDF_TEXT/` or `OCR_SCANS/` contain an academy token, and 0 contain a local Windows path. No database contact, no deployment, no push.

## 2026-11-20 — Entry-test material: include the questions, drop the name

- Corrected my own earlier mistake: I had excluded that private university's files from extraction and had kept its papers under an exam tag. The rule the founder set is the opposite — the questions belong in the bank, the name does not.
- All 11 entry-test papers are now ingested as neutral `Entry Test` sources (ids `entry-*`, 258 questions, `OTHER` bucket). The name is removed from question text, file names, source ids, test buckets, per-question tallies and export labels; `LIBRARY/`, `PDF_TEXT/` and `OCR_SCANS/` all scan to zero hits.
- The scrub rule needed its boundary spelled out again: `\baku\b` fails on `AKU_INSTANT_FACTS` because `_` is a word character. Now `\baku(?![a-z])`.
- Canonical tier 8,873 → 8,971, bank 16,104 → 16,210, import-ready 3,399. No database contact, no deployment, no push.

## 2026-11-21 — Board D10: the scan tier finished, and the bank ends up name-clean

- The scan OCR pass was killed mid-document by a machine disconnect. It resumed by design (a document is skipped once its output file exists), but the run also exposed a real bug: every page rasterised into the *same* `<doc>.png` and unlinked it afterwards, so a decoder that still held the handle failed the page with `EBUSY`, and a failed `pdftoppm` could leave the previous page's raster behind to be OCRed twice. Each page now rasterises to its own file, the target is removed first, and a busy unlink no longer fails the page. Final run: 19 documents / 451 pages, **0 failed pages**, 19 files.
- Brand names survived in the output *file* names (they mirror the source PDF name) and that name becomes each row's `source_file`, so 100 rows carried `KIPS` / `MedExel` / `Dawar` / `FUTURE MED STARS` in provenance. The name is de-branded before it names the output, and the four existing files were renamed in place.
- Three generators still let non-content text through, now cut at source: `extract.mjs` carried the compiler notice "Premedical.pk … Disclaimer: This document is recreated … appeared for the … Entrance Test 2021 and might contain mistakes due to human error." inside 9 stems; `extract_ocr_text.mjs` carried scan page headers into option text; `build_library.mjs` had neither rule. The notice sentence, the brand domain and the brand roots are removed in all three, and the generated report tables no longer emit a per-university exam column.
- Result: bank **16,258** (canonical 8,972 + OCR 7,286), ready **3,398**, `needs_key` 12,357, `needs_option` 313, `figure` 67, `duplicate` 123. One row left the ready set because its entire stem *was* the notice — with the notice gone there was no question left, so it was dropped rather than padded.
- Verified: every pipeline stage exits 0; **0 of 19,656 rows** in `MCQS_FINAL/_import/` and `by_status/` contain an academy or university name in any field; `LIBRARY/subject/`, `PDF_TEXT/` and `OCR_SCANS/` scan clean. Fifteen new questions arrived keyed and the rest stayed `unresolved` — no key was guessed. No database contact, no deployment, no push.

## 2026-11-21 — The founder's own papers go live on /topicals

- Ingested `E:\RAW\Med\Sorted text\WhatsApp Unknown 2026-11-21 at 9.13.50 PM.zip` (45 PDFs). 29 carry a text layer; 16 are page scans and are recorded as needing OCR rather than guessed at. Text lands in `data/MCQS_INBOX/text/`, which is untracked like the rest of `data/`.
- Wrote `data/MCQS_INBOX/_pipeline/inbox_text.mjs` (pdf.js text layer only) and `inbox_parse.mjs`, a dedicated parser for these layouts: numbered papers, `Q1)` worksheets with long wrapped options, single-line papers with all four options inline, files with a fifth option (`E. Virus`), printed key sections (`Answer Key` then `12. B`, or `| 12 | B |` tables) and files holding several worksheets whose numbering restarts.
- After dedupe against the 16,258-question corpus and the served bank: **1,425 genuinely new questions**, of which **698 have a key printed in the source**. `scripts/ingest-inbox-bank.mjs` publishes exactly those 698 into `lib/founder-bank.ts`; `lib/topicals.ts` now merges that bank with the existing one, so every count and page follows automatically. Verified end to end: 39 questions on `/topicals/biology/past-paper-2021`, and answering "Albumin is an example of" with B returns "Correct. The answer is B — Simple proteins."
- The other **727 are held back on purpose**: their papers printed no answer key (SET 1 TEST BIO+CHEM 239, PHYSICS COMPILED 308, the three worksheets 148, plus a few key-less items inside the year papers). They stay in `data/MCQS_INBOX/parsed/questions.json` for the key-recovery pass. Publishing them without a key would mean either showing an unanswerable question or inventing the answer.
- Also fixed the page's sourcing line, which credited every set to a third-party extraction: a set now says when its questions are the founder's own, and says "11 of these 540" when a set mixes both.
- Gates: tsc 0, eslint 0 on the touched files, `next build` 0 with the new sets prerendered, live check of the new route and its scoring. No database contact, no deployment, no push.

## 2026-11-21 — Coverage expansion: 3,721 → 5,389 served questions, and the boards caught up

- Two new generated banks are merged into the pages: `lib/founder-bank.ts` (926 rows from the founder's own PDFs — the WhatsApp zip plus the rest of `E:/RAW/Med`) and `lib/pipeline-bank.ts` (742 public, keyed rows from `data/MCQS_FINAL/by_status/ready.json`). Site bank **3,721 → 5,389** questions, **58** prerendered topical pages.
- Rules that are enforced in code, not prose: a published row must carry a key printed in its source; only `visibility: public` rows leave the corpus (1,478 academy-book rows stay unpublished); any file whose name marks it as an academy compilation is parsed and counted but never served.
- The inbox extractor now reads `E:/RAW/Med` too and inserts the spaces the text layer omits between glyph runs — without that, files like the 500-MCQS compilation came out as `1.Whenthe totalcharge ina capacitorisdoubled` and parsed to nothing. Option letters are case-insensitive now (`(a) Maltose`), which is how the official Balochistan 2022 paper prints them, and an academy-name check no longer misses `MedExel_Biology` (the `\b` after a letter and before `_` never matches).
- Board: **D12 closed** (static publication), and **D13–D16 opened** with the real blockers — practice-only mode for key-less rows, OCR of the 44 image-only PDFs, the chapter-taxonomy split (pipeline "Genetics" vs served "Inheritance"), and key recovery. C2/A10 note updated: the sets route is content-full now, the board/year routes still need C3.
- Gates: tsc 0, eslint 0 on the touched files, `next build` 0 (58 topical paths prerendered), hub shows 5,389 and `/topicals/biology/mixed-bank` renders 654 questions. No database contact, no deployment, no push.

## 2026-11-21 — Practice-only mode: 5,389 → 6,742 served questions

- A question whose source printed no answer key is now served instead of withheld: the drill shows the four options, accepts a pick, and answers "Practice only. The paper this question came from printed no answer key, so there is no answer to reveal and this one is not scored." No green highlight, no score, no invented letter.
- `correct_answer` is nullable in `TopicalsQuestion`; the score counter and the results panel treat a run with no keyed questions as a practice run rather than "0/0". The set page states how many of its questions are unscored, and the "instant explanations" promise was replaced with the true one: the answer appears where the source printed a key.
- Published this way: 1,015 parsed inbox rows (SET 1 TEST, PHYSICS COMPILED, the worksheets) and 338 public `needs_key` rows that already had four clean options — **1,353 more studyable questions**. Site bank 5,389 → **6,742**: 3,721 curated + 926 founder keyed + 742 pipeline keyed + 1,353 practice-only.
- Board: **D13 closed**; D14 (OCR the 44 image-only PDFs), D15 (chapter taxonomy split) and D16 (key recovery) stay open with their real blockers recorded.
- Gates: tsc 0, eslint 0 on the touched files, `next build` 0, and a live run in the browser on `/topicals/physics/mixed-bank` confirming the practice-only message and the disabled options. No database contact, no deployment, no push.

## 2026-11-21 — D15: one page per chapter, and 24 unreachable questions found

- The two banks spell one Physics chapter differently (`Work And Energy` in the curated bank, `Work and Energy` in the pipeline bank). Both slugged to `/topicals/physics/work-and-energy`, so the hub listed two entries with the same URL and the page rendered only whichever came first — 24 questions existed in the bank and could not be reached by anyone. Chapters are now grouped by slug with their counts summed, and the page filter matches questions by slug rather than by exact title: the page went 86 → 110.
- `Biology|Genetics` is folded into `Inheritance` through one explicit alias map, because both name the same MDCAT chapter: 85 → 147 questions on that page. Nothing else was renamed by guesswork; the deeper re-filing ("Cell Biology" vs "Acellular Life", "Force And Motion" vs "Kinematics"/"Dynamics") needs a syllabus decision and stays with the roadmap's syllabus-map item.
- Added a verifier (`data/MCQS_INBOX/_pipeline/verify_pages.mjs`) that compares every hub entry's count with the count its own page renders. It covers this whole bug class: **63 pages checked, 0 mismatches**.
- Gates: tsc 0, eslint 0, `next build` 0, and the hub/page check above against the running dev server. No database contact, no deployment, no push.

## 2026-11-21 — One true access sentence across the public site (P0 trust)

- `app/pricing/page.tsx` was already honest (no fake checkout, no Rs. 0 passes, explicit "does not activate a pass"). What remained was the *other* direction: **eleven** public surfaces still promised permanence — "Free forever" on signup and the register section, "Everything Is 100% Free" in the landing CTA, "100% free — no hidden charges" in the hero, "100% free" on the homepage badge, notes pages, resources, the MDCAT guide ("free, forever"), both FAQ surfaces ("completely free … no expiry"), and the WhatsApp share copy students send to friends.
- All of them now say the same true thing, the sentence the pricing page already used: **free during beta**, with "if paid access is introduced later, it will be announced before anything is locked" wherever a permanence question is being answered outright.
- Why it matters: a permanent-free promise is a price the founder can never lower and a promise the product may have to break. The approved model is pricing-ready, exam-scoped access; the copy now matches it without claiming anything is already paid or locked.
- Verified on the served HTML of `/`, `/signup`, `/pricing`, `/faq`, `/resources`, `/exams`, `/blog/mdcat-guide`, `/notes/biology`: no "free forever", "100% free", "completely free" remains; the only "no expiry" left is the qualified "no expiry while the beta runs".
- Gates: tsc 0, eslint 0 errors on all 13 touched files, `next build` 0. No database, deployment, pricing or entitlement change; the access policy itself is still the founder's call.

## 2026-11-21 — D16 measured: duplicate-based key recovery is a dead end (1 of 1,568)

- Before building any key-recovery machinery, I measured the cheapest honest route: treat a question as recoverable only when its stem **and** all four options exactly match a question whose key is already known.
- Result: **1 row** out of 1,568 key-less candidates — 1 of 341 in the pipeline tier (`ready.json` vs `needs_key.json`) and **0 of 1,227** across the parsed inbox files. The key-less questions are almost all single-source originals whose paper printed no key.
- So D16 is closed on evidence rather than shipped half-built. Scoring those questions requires OCR of printed key pages (D14) or keys from the founder — not inference from option order and not a model re-solving the question, neither of which is evidence.
- Measurement script kept with the pipeline tools: `data/MCQS_INBOX/_pipeline/measure_key_recovery.mjs` (untracked extracts folder, same as the other ingest scripts). No bank rows, database or deployment changed.

## 2026-11-22 — Private-use ruling: 6,742 → 15,810 served questions (D17)

- The founder confirmed the site is private and personal-use and that no other account will ever be approved. That lifts the blanket rule that kept academy-derived rows unpublished; the compensating condition is de-branding, enforced in code rather than promised in prose.
- Measured the pool before publishing anything (`data/MCQS_INBOX/_pipeline/measure_private_bank.mjs`): of 1,478 private `ready` rows, **1,450 are usable and all keyed**; of 11,951 private `needs_key` rows, **8,332 have four clean options** and are served practice-only. Rejections are counted, not lumped: 3,253 missing an option, 138 with duplicate options, 66 still naming a brand, 12 glued-word extractions, 12 with a letter marker left inside the option text, 3 carrying a URL or watermark, 1 too short, 12 duplicates.
- The gate that matters for the ruling: a row that still names an academy, coaching brand or university is **dropped, not reworded** — editing a stem to hide a name is rewriting someone's question. The 66 rows that still carried a name are therefore absent, and private rows get the generic source label (`Keyed collection` / `Practice (no printed key)`), so no brand reaches a page. Chapter labels are syllabus terms only; the private pool's 29 chapters contain none.
- Ingest fix worth recording: the allow-list accepted `English` while `lib/topicals.ts` renders only Biology/Chemistry/Physics, so those rows would have entered the bank and never appeared on any page — inflating the total without being reachable. The allow-list now matches the rendered subjects exactly and English rows are reported as skipped (285 of them). They are real questions; giving English a home is a syllabus decision, not a silent addition.
- `lib/pipeline-bank.ts` is emitted in 500-row typed chunks: one 10k-row object literal made TypeScript fail with TS2590 ("union type that is too complex to represent"), which is inference cost, not a data problem.
- Site bank 6,742 → **15,810**: 3,721 curated + 1,941 founder + 10,148 pipeline (1,828 keyed, 8,320 practice-only). Still 63 topical pages, no new route invented.
- Gates: tsc 0, eslint 0 on the touched files, `next build` 0 (63 topical paths prerendered), hub-vs-page verifier **63 pages, 0 mismatches**. The verifier needed a 256 MB `execSync` buffer — pages now embed their whole question list and the largest (`/topicals/biology/mixed-bank`, 3,716 questions) is 1.7 MB of HTML. That weight is worth a follow-up: the drill shows one question at a time, so the payload could be paginated later. No database contact, no deployment, no push.

## 2026-11-22 — Everything usable on disk, and the three subjects that had no page (D18)

- Measured the gap against every corpus on disk instead of assuming it (`data/MCQS_INBOX/_pipeline/measure_coverage.mjs`): canonical `ALL_SUBJECTS.json` (8,971), its per-subject files, both inbox extractions, and all five `MCQS_FINAL` tiers, each compared by normalised stem against the served banks.
- The finding that mattered: **English, Mathematics and Reasoning had never been rendered at all.** `lib/topicals.ts` listed only Biology, Chemistry and Physics, so 285 English, 94 Mathematics and 57 Reasoning questions sat in the bank with no page that could reach them. They are now real subjects on the hub (📖 📐 🧩), and the hub's own copy now says "all six MDCAT subjects" instead of "all three science subjects". The ingest allow-list is kept identical to the render list, with a comment in both files, because that mismatch is what hid them.
- The inbox's second extraction (`questions_e.json`) was being held back only because its file names marked it as an academy compilation; under the private-use ruling it now goes through the same gate as the rest.
- De-branding needed two fixes the earlier sweep was too narrow to catch. First, the brand list missed the bare words `academy`, `institute`, `college`, `coaching` and names like `MedExel`, `Dawar`, `Anees` — which is how `GRIP (BIOLOGY) · DHW ACADEMY`, `Sentence Completion … by NK ACADEMY` and `MedExel Biology Most Repeated MCQs` became chapter labels on the hub. Second, scan furniture had been baked into stems: `COMPILED BY NASRULLAH Page 3 of 141 03432511840 VISIT NK ACADEMY YOUTUBE CHANNEL`. Both are now hard rejects (`brand-name`, `scan-furniture`) and a dirty chapter label falls back to the mixed bank. 188 brand-bearing and 66 scan-furniture rows were dropped rather than reworded.
- `data/MCQS_INBOX/_pipeline/sweep_banks.mjs` scans chapter labels, question text and source labels of all three banks: **0 suspicious items**. That is the check behind the de-branding claim, so it runs after every ingest.
- Site bank 15,810 → **16,556** (3,721 curated + 1,941 founder + 10,894 pipeline, of which 2,126 keyed). 48 chapters plus 19 whole-paper sets across six subjects; 67 hub entries, **0 mismatches**.
- Not served, and why — these are the honest residue: **5,671** rows genuinely missing an option in the source, 15 whose stem needs a figure the site does not display, 188 still naming a brand, 66 carrying scan furniture, plus 1,927 duplicates and 4,118 rejected by the quality gate. Nothing was invented or reworded to reach a bigger number.
- Gates: tsc 0, eslint 0 on the touched files, `next build` 0, hub/page verifier 0 mismatches, bank sweep 0 brand items. No database contact, no deployment, no push.

## 2026-11-22 — Crawl foundation: route inventory, 0 sitemap contradictions (Phase 0 / sprint 9)

- Built `scripts/audit-routes.mjs`: it fetches every URL in `/sitemap.xml`, checks status, self-canonical, `robots` meta, duplicate titles and missing descriptions, then checks the must-not-index list for `noindex`. It is the check behind the Phase 0 route-inventory item and the Phase 4 "404/redirect/noindex/sitemap" item; write-up in `docs/ROUTE-INVENTORY.md`.
- First run: **27 problems**. After the fixes: **0 problems** across 94 sitemap URLs and 13 private routes, on a fresh production build as well as the dev server.
- Six real crawl bugs, all found by measurement rather than reading code:
  1. Three sitemap URLs were **404s** — `/topicals/biology|chemistry|physics` are submitted but no subject route exists (only the hub and `/topicals/<subject>/<chapter>`), and each 404 shell carried `noindex`, the exact submitted-vs-noindex contradiction `lib/seo-pages.ts` forbids. Removed.
  2. **19 whole-paper set pages were never submitted** — they prerender and hold real questions but were excluded from `topicalDrillPaths()`. Added.
  3. **Five canonical tags pointed at the homepage** (`/diagnostic`, `/privacy`, `/copyright`, plus the `/past-papers/[board]` error path) because no explicit canonical was set and Next fell back to the root. Each now declares its own.
  4. **`SZABMU MDCAT (reconducted)` was unreachable at its own URL**: the slug ended in a separator (`szabmu-mdcat-reconducted-`) while the sitemap submitted the clean form. Slug normalisation now runs on both sides.
  5. **Ten private routes shipped `index, follow` while robots.txt disallowed them** (login, signup, pending, rejected, suspended, forgot/reset password, admin, dashboard, dashboard/practice). All now send `noindex, nofollow`, admin and dashboard at layout level so children inherit it.
  6. `/copyright` had no meta description.
- Also corrected my own audit's misclassification: `/nust|usat|pma/practice` are public practice surfaces, not private, and are no longer reported as failures.
- Gates: tsc 0, eslint 0 on all 14 touched files, `next build` 0 (125/125 static pages), audit 0 problems after the build. No database contact, no deployment, no push.

## 2026-11-22 — The hero counted a different bank from the pages (Phase 2 count reconciliation)

- Board item "Confirm all question counts displayed on the site reconcile to actual bundled content" measured against the running site: the homepage hero said **889 "Practice MCQs" and 5 subjects**, while `/topicals` — two clicks away, same session — said **16,556 questions and six subjects**. Two public numbers for the same claim.
- Cause: `contentHero()` in `lib/public-stats.ts` read `BANK_TOTAL` / `BANK_SECTION_COUNT`, which are derived from the legacy MDCAT portal array (`lib/mdcat.ts`), not from the served topical bank. The hero is advertising what a student can practise, so it now reads `TOPICALS_TOTAL` and `TOPICALS_SUBJECTS.length` — the same seam `/topicals` renders from, so the two can no longer disagree.
- Also found: `components/landing/SocialProofBar.tsx` imports `BANK_TOTAL` and is **never rendered anywhere** — dead code carrying a stale count and pulling the bank into a client bundle. Left in place (deleting a component is a separate call) but recorded here so nobody trusts its number.
- Gates: tsc 0, eslint 0, `next build` 0 (125/125 static pages), homepage renders "Practice MCQs 16,556" and "Subjects 6", route audit still 0 problems. No database contact, no deployment, no push.

## 2026-11-22 — No broken links, no dead anchors, and two public pages submitted

- Built `scripts/audit-links.mjs`: crawls the public entry pages plus every internal target one level deeper, then checks each href for a real 200, and each `#anchor` against **the page it points at** (my first version compared against the linking page and reported 584 false hits — worth recording, because a checker that cries wolf gets ignored).
- First honest run found two real bug classes:
  1. **Five of the six blog cards linked to pages that do not exist** — `/blog/nums-guide`, `/blog/mdcat-{biology,chemistry,physics,english}-guide` all 404'd, from the most crawlable content page on the site. The one published guide is now the only card that renders as a link; the rest are plain cards marked "In progress", so there is no href for a crawler to follow and nothing for a student to click into a 404.
  2. **The shared navbar and footer used bare fragments** (`#features`, `#how-it-works`, `#past-papers`, `#faq`, `#cta`). Those ids exist only on the homepage, so on ~90 other pages every one of them was a dead click — and `#cta` never existed anywhere: the closing section's id is `register`. All now carry the homepage path (`/#features`, …), and Contact points at `/#register`.
- Also fixed while in there: the blog's MDCAT card still advertised the old **"Biology 68, Chemistry 56, Physics 56, English 20"** pattern (200 marks) while the guide page it links to correctly says 180 MCQs; the card now states the verified PMDC split (81/45/36/9/9) and the Biology card title says 81-Mark, not 68.
- `/exams` and `/pricing` were indexable, public and never submitted — and both had no canonical, so they inherited the homepage's. Both now declare a canonical (pricing had no metadata at all) and are in the sitemap: **96 URLs**.
- Current state: link audit **0 broken links, 0 dead anchors** (4 informational redirects from public pages to the login-gated dashboard, which is correct for signed-out visitors); route audit **96 sitemap URLs + 13 private routes, 0 problems**.
- D14 recorded as **blocked on tooling**, not code: the poppler binary and tesseract.js bundle the OCR script points at are gone from Temp. The earlier OCR tier (451 pages → 7,286 questions) is already in the bank and already served.
- Gates: tsc 0, eslint 0 on touched files, `next build` 0 (125/125 static pages), both audits clean against a rebuilt dev server. No database contact, no deployment, no push.

## 2026-11-22 — Source explanations wired in, branch merged, and the push hold lifted by the founder

- Added `explanation` to `TopicalsQuestion` and to the drill: when the revealed answer's source wrote an explanation, the drill now shows it under the answer. Attached **46 rows** that genuinely have one (38 in `ready.json`, 21 in `needs_key.json`, 61 in the canonical `ALL_SUBJECTS.json`, deduplicated by stem). Nothing is generated: 16,510 of the 16,556 served questions have no written explanation in any source I hold, and they show none rather than a plausible invention.
- Corrected the hero's now-false claim: "an explanation behind every answer" became "the answer key each source printed, the source's own explanation where it wrote one". The old line was true of the marketing, not of the data.
- Merged `origin/main` (three commits behind, including the OMR homepage redesign) into this branch. One conflict, in `app/page.tsx`: resolved by taking the newer redesign but keeping this branch's truthful "Free during beta" badge instead of "100% free", which the access policy no longer promises.
- Push hold lifted by the founder, so the branch and `main` are pushed; Vercel rebuilds production from `main`.
- Gates after the merge: tsc 0, eslint 0, `next build` 0 (125/125 static pages), route audit 96 URLs + 13 private routes 0 problems, link audit 0 broken links and 0 dead anchors. Homepage renders "16,556 Practice MCQs · 25 Past papers · 6 Subjects" — the strip reads value-then-label, so an earlier grep that reported "Practice MCQs 25" was reading across two tiles, not a wrong count.

## 2026-11-22 — HEC past papers measured: the scans on disk cannot be completed, and MDCAT is already ahead

Asked to complete the HEC past papers from the PDFs and OCR on this PC, then MDCAT. Measured first
(`data/MCQS_INBOX/_pipeline/measure_hec.mjs`, `probe_hec_parse.mjs`, `gate_hec_parse.mjs`,
`measure_hec_papers.mjs`) instead of assuming the material was usable.

- **10 HEC/USAT OCR text files, 146k chars.** Parsed with the existing shared parser: **632 questions,
  0 with a printed key**. A strict quality gate (real words in stem and all four options, distinct
  options, closed stem) passes **4 of 632 (0.6%)**, and those four are truncated mid-sentence
  ("Which one of the foll tracking a satellite?"). Sample of what the text actually contains:
  "Thy srr the ressesios ar bapresshess of $y", options "Tissies / Foss / Calum / Statutes", and answer
  key tables rendered as "| 2% | 0 [ o | a". The OCR is two-column damage, not a parsing bug.
- **No HEC PDFs survive to re-OCR.** `find data -iname "*hec*.pdf"` returns three files: a 424 KB HEC
  sample, a guidance book, and a backup copy. The papers themselves exist only as those `.txt` scans.
- **The typed canonical bank adds nothing new.** Word-boundary match for HEC/USAT in `ALL_SUBJECTS.json`
  (573 rows, 209 keyed, across HEC 2018/2019/2023/2024, USAT sample, English notes). Only **74 are
  clean, and all 74 are already served** — 0 clean rows are unserved. The 2018 and 2019 files, whose
  names promise answer keys, carry **0 keys** in the parsed data.
- Corrected a false positive I had measured earlier in this session: a "724 HEC rows" figure came from
  matching the substring `hec` inside `MCQS_AI_CHECK`. The strict count is 573, of which 74 are clean.
- `LIBRARY/test/HEC.json` is empty (0 rows).
- Conclusion: completing the HEC papers needs clean source documents, not more parsing. The blocker is
  the same D14 one — no poppler (`pdftoppm`) and no tesseract/canvas bundle — and it would still need
  the original HEC PDFs, which are not on this machine.

MDCAT, by contrast, is already served: live past-paper sets `Past Paper 2021/2022/2023/2024/2025`
hold **2,038 questions**. The 2024 UHS and KMU papers on disk still have real text layers
(`uhs_2024_code_A_incomplete.pdf` 22 font refs, `kmu_mdcat_2024_code_a.pdf` 43), so those can be
extracted without OCR once a PDF text extractor is available — no OCR tooling needed for that route.

## 2026-11-22 — D14 unblocked for real: OCR toolchain restored, 304 pages re-OCRed, and the answer keys are simply not in the scans

D14 said the poppler binary and tesseract bundle were missing from Temp. Both are back, and the OCR
pass has now been run. The result is measured, not assumed.

**Toolchain restored (no repo change needed — the script's paths are correct):**
- `C:/Users/admin/AppData/Local/Temp/poppler/poppler-24.08.0/Library/bin/pdftoppm.exe` — the original
  15 MB `p.zip` was still sitting in that folder; extracted it rather than re-downloading.
- `C:/Users/admin/AppData/Local/Temp/kips-ocr/node/node_modules` — `tesseract.js@5.1.1` and
  `@napi-rs/canvas` installed, plus `eng.traineddata` (23 MB) at the script's `langPath`.

**What was run:** `node data/MCQS/_pipeline/ocr_scans.mjs --dpi=300` (the default 180 dpi shredded
stems; 300 dpi measured better on a smoke test first, see `_pipeline/ocr_smoke.mjs`).
- The report lists **40 image-only PDFs** (the "44" was approximate), 2,064 pages; deduped by
  page/char signature and excluding the three practice books, that is **19 documents / 451 pages**.
- **304 pages across 14 documents** were OCRed and written: the HEC Model QCA key, HEC 2018 with key,
  HEC past papers (18 pp), HEC past papers 2019-1, HEC PAST PAPER 2019 with Answer Keys, HEC 2022,
  HEC Complete pre-medical 2023, HEC test 2022-2023, HEC Test 2024, HEC Past Papers (67 pp),
  Chemistry Shorlisting, Physics one-page shortlist, and two Super Batch papers.
- The run was stopped deliberately with 5 duplicate/notes documents left (~139 pages): two scans of
  the same 26/40-page document, an organic-chemistry shortlist, and NUMS 2026 (37 pp, partial).
  Resumable — rerunning skips the finished files.

**Quality, measured:** structure improved a lot. Numbered stems that pass a clean-token check went
from the old interleaved text (which yielded 4 of 632 usable) to 69 of 83 in the HEC Model QCA file,
69 of 91 in HEC Past Papers, 49 of 69 in HEC 2018.

**Keys, measured: zero recovered.** The answer-key tables in these scans are stacked grids that OCR
into `oe | ow | oc | a | 0` even at 300 dpi — the information is not in the image, so no matcher can
recover it. Consequence: the rebuilt OCR tier is 7,271 rows with **244 keyed, exactly as before**, and
the pipeline bank came out **10,864 published / 2,126 keyed** versus 10,894 / 2,126 — 30 rows fewer
and no new keys. That rebuild was **reverted** (`lib/pipeline-bank.ts` back to 10,894 rows) rather
than ship a shrink.

So D14's code path works now; what it cannot do is invent keys that the scanner destroyed. Adding HEC
past papers with answers needs clean source PDFs, not better OCR of these copies.

The pre-rerun OCR text is preserved in `data/MCQS/OCR_SCANS_PREV/` (outside the extraction roots, so
it cannot double-count) in case the old text is ever wanted for comparison.

## 2026-11-23 — the last 5 scans finished (451/451 pages), and the rebuild that came out 9 rows smaller is kept because it is cleaner, not because it is bigger

The previous entry left 5 documents un-OCRed. They are done: the OCR tier now covers **all 19
documents / 451 pages** the report calls image-only, with **0 failed pages and 0 thin pages**.

**What went wrong on the way, and was fixed rather than hidden:**
- The first run died at 279/451 pages when the desktop dropped. Resume worked as designed.
- The relaunch found `pdftoppm.exe` gone: Windows had cleared `Temp/poppler` down to the leftover
  `p.zip`. Every page failed `ENOENT`, and because the driver counts a failed page as a processed
  page the run "completed" in 60 s while writing two stub files (651 and 791 chars). The stubs are
  quarantined in `data/MCQS/_pipeline/cache/trash/`, poppler was re-extracted from `p.zip`, and the
  two documents were re-OCRed properly.
- Lesson recorded for the next person: a run that finishes suspiciously fast is a broken toolchain,
  not a fast machine. `grep -c PAGE_FAIL` is the check.

**Documents finished (chars of cleaned text):** `Organic Chemistry shortlisting` 28,776 (was 651),
`. pdf (1)` 56,238 (was 791, and it is the 26/40-page duplicate scan), `NUMS 2026` 32,989.

**The rebuild, measured against 10,894 published / 2,126 keyed:**

| | before | after |
|---|---|---|
| published | 10,894 | **10,885** |
| keyed | 2,126 | **2,126** |
| practice-only | 8,768 | **8,759** |
| source explanations | 46 | 46 |

That is 9 rows fewer, and unlike the rejected 2026-11-22 rebuild it was kept. The reason is the row
diff, not the total: of 65 rows that left the bank, 56 came back under new keys as **visibly cleaner
renderings of the same questions** (e.g. `A car moving on a more steeply bank … (o] Small speed`
became `… C Small speed a…`), one old stem still ships verbatim under a new key, and the 8 that are
genuinely gone are practice-only rows whose stems were OCR debris (`La cusmertbon with X-ray eoslesien
the vy=`). Keyed count is identical, which is the proof no answer key was dropped: the OCR tier
cannot produce keys at all (see the 2026-11-22 entry), so every loss here is by definition an unkeyed
practice row.

**Still true, and still the real limit:** these scans carry no recoverable answer keys. 451 pages of
better OCR bought 0 keyed questions. The bank is 41% keyed and that will not move without clean
source PDFs that print keys as text.

**Gates:** `npx tsc --noEmit` clean · `npx eslint lib/pipeline-bank.ts` clean · `npx next build` OK
(125/125 static pages, `/topicals/biology/mixed-bank` 1,823 kB, the largest) · `audit-routes.mjs`
and `audit-links.mjs` 0 problems · brand sweep of the three served banks: 0 real hits (the two in
`lib/topicals-bank.ts` are a source comment and the buffalo breed `Bhadawari`).

## 2026-11-23 — hand-typed HEC answer keys: a sheet you fill in, and a chain that only attaches a key the paper actually supports

The HEC scans print their keys as image grids that no OCR can read (2026-11-22 entry). A person reads
those grids in seconds, so this is the entry path for them: `scripts/hec-keys.mjs`.

**The three commands:**
- `node scripts/hec-keys.mjs list` — every HEC/USAT/NUMS paper in the OCR tier, how many questions
  parse with four distinct options, and how many of those are reachable as bank rows.
- `node scripts/hec-keys.mjs sheet <paper>` — writes `question-keys/<paper>.tsv`, one question per
  line: `row · letter · in bank · page · qno · stem · options`. You type a letter in column two.
  Regenerating preserves letters already typed.
- `node scripts/hec-keys.mjs apply` — validates the letters and writes `question-keys/resolved.json`,
  which `scripts/ingest-pipeline-bank.mjs` now reads. Commit `resolved.json` to ship keys to Vercel.

**Why `row` exists and not just "question number":** printed numbers restart in every section of these
papers (English 1-20, then Biology 1-20), so "question 7" identifies nothing on its own. `row` is the
tool's own unique number; `page` and `qno` are shown so a person can find it in the PDF.

**How a letter is trusted.** Three checks, none of them a guess:
1. the paper's option TEXT for that letter must appear among the bank row's four options — so a row
   whose options are ordered differently still gets the correct letter;
2. the row is matched by exact stem, or by a unique token-overlap match with a clear margin over the
   runner-up; anything ambiguous is reported and left untouched;
3. a row already keyed with a different letter is never overwritten — it is reported.

**Proved end to end, then reverted.** Typing two letters into `hec-past-papers.tsv` moved the bank to
`published 10885 | keyed 2128 | practice-only 8757 | hand-typed keys applied 2`; clearing them and
re-running ingest returned it to `keyed 2126` with `git diff lib/pipeline-bank.ts` empty. The test
letters were my own inferences, not printed keys, so they were removed rather than kept.

**The limit, measured, and it is not the tool.** Of 218 questions that parse out of these papers, only
**38 are reachable as bank rows today** (19 of them NUMS 2026; `HEC Past Papers` 7, 2018 6, 2022 3,
2019 2, Test 2024 1). Confirmed from both directions: of 8,938 unkeyed four-option rows in the built
tiers, only 35 correspond to any HEC paper text at all. The cause is upstream — the OCR parse merges
successive questions into `option_d` (667 rows have an option longer than 200 characters, 32 contain a
literal `Ans:`), so those rows fail the gate and never reach a page. Until the HEC paper parse is fixed
there is very little for a typed key to land on; the tool is ready for when there is.

**Gates:** `npx tsc --noEmit` clean · `npx eslint scripts/hec-keys.mjs scripts/ingest-pipeline-bank.mjs`
clean · `npx next build` OK · bank unchanged from HEAD.

## 2026-11-23 — the answers HEC printed are now servable: 103 keyed rows from the official USAT samples and the past-paper compilation's worked answers

The bank had no HEC question with an official key. Two sources on disk print their answers as text,
so this reads them from the PDF text layer — no OCR, no key invented:
`node scripts/extract-hec-official.mjs` → `data/MCQS_INBOX/parsed/hec_official.json`, which
`scripts/ingest-pipeline-bank.mjs` now admits **before** the practice rows, so a keyed official copy of
a question claims the stem instead of being skipped as a duplicate of the unkeyed copy.

**Source 1 — the five official USAT sample papers.** Each ends with an `ANSWER KEY` table
(`1 A 7 A 13 C 19 C …`). A question is emitted only when its own number appears in that table.
104 rows. Spot check: Pre-Medical Q1 "She usually is a careful driver but yesterday she had a / an
______." → `A`, and the table's Q1 is `A`, and option A is "accident". Two questions refer to a
reading passage that is not in the text layer; they are dropped, not served unanswerable.

**Source 2 — the 48-page past-paper compilation.** First half prints questions with A–D options, the
back half prints worked solutions ending `Answer: <value>`. 180 questions, 124 worked solutions, 59
join by stem (full, then first 60, then first 40 normalised characters, requiring a unique match), and
**36 rows** where the printed answer equals one of the four options exactly. The other 22 joined
answers are dropped because they do not: the source prints "5.09 m" against an option of "5.1 m",
"198 sq units" against "198", "8 and 12" against "8, 12". A near miss is not rounded into a key.

**Subject labels are a stated rule, not a guess.** The samples name their sections, so subject comes
from the section header. The compilation names none, so: a word-pair analogy is English, a stem with
arithmetic is Mathematics, the rest is Reasoning. An all-caps section the site does not serve
(PAKISTAN STUDIES, GENERAL KNOWLEDGE, COMPUTER SCIENCE) also ends the previous section and marks its
own rows `needs_subject` — 36 rows are held in the tier that way and skipped by ingest, rather than
inherited into the section above, which had briefly filed a capital-city question under Mathematics.

**Measured result:** official tier 140 rows — 104 servable, 36 held back. Bank moves from
`published 10885 | keyed 2126` to **`published 10985 | keyed 2229 | practice-only 8756`**, i.e. +100
published and +103 keyed, every one of them carrying "Official USAT sample paper (HEC)" or
"HEC past-paper compilation (worked answer)" as its source label. Brand sweep of the served bank: 0.

**One dependency worth knowing:** the tier lives under `data/` (untracked, like the rest of the
pipeline inputs), so re-running ingest on a machine without that file silently loses these 103 rows.
`lib/pipeline-bank.ts` — the committed artefact Vercel builds from — already carries them.

**Gates:** `npx tsc --noEmit` clean · `npx eslint scripts/extract-hec-official.mjs
scripts/ingest-pipeline-bank.mjs` clean · `npx next build` OK, 125/125 static pages ·
`audit-routes.mjs` and `audit-links.mjs` 0 problems.

## 2026-11-23 — every text-layer PDF audited against the bank: 572 real questions sit unharvested, and the USAT samples are fully in

Prompted by the USAT samples turning out to be almost entirely absent, the same check was run over
**all 62 PDFs the report calls text-layer** (`data/MCQS_INBOX/_pipeline/audit_textlayer.mjs`): parse
numbered questions with four options out of each PDF, then match them to the bank by exact stem or a
unique token-overlap match (inverted index, so 3k questions against 16.4k rows is quick).

**Totals:** 62 files → 16 are the same PDF stored twice, 0 read errors, **46 distinct parsed**,
3,094 questions found, **2,019 already in the bank, 1,075 missing**, of which **572 end in a question
mark, a blank or a colon** and are therefore real questions rather than headings.

The five USAT samples now show **0 missing** — yesterday's extraction covers them completely.

**Biggest gaps:** `500 MOST POWERFUL MCQS ... with key` 159 (154 real, has a printed key),
`Biologgy.pdf` 138 (136 real, Italian IMAT booklet with a grading key), `HEC PAST PAPER BY NK ACADEMY`
101 (40 real), `MedExel_Biology_Most_Repeated_MCQs` 120 (29), `FINAL JETS MDCAT MOCK` 67 (44),
`Balochistan-MDCAT-2022` 57 (36), `GRIP (PHYSICS)` 60 (7), `DOC-20260917-WA0021` 26 (23, has a key),
and `Physics and Maths Med..pdf` 21 (21) where **none** of its questions reached the bank.

**Why they are missing:** their text is already in the pipeline tier
(`data/MCQS/PDF_TEXT/RAW/Med/…`), so this is a parsing loss, not a discovery gap — the block parser
never turns those layouts into rows.

**Parser fix made on the way out:** `parsePaper` in `scripts/hec-keys.mjs` now accepts `(a)` and
`(a).` option markers as well as `a)` and `A.`. That alone recovered `Balochistan-MDCAT-2022`'s 185
questions, which had been invisible; the audit total went from 1,017 missing to 1,075.

**Blind spot, stated:** 20 text-layer files parse zero questions. Most are prose or near-empty
(~1–2k chars over 30–121 pages is a scan, not a text layer), but `Biology in 3 hours` (48k chars),
`Biology_Master_Notes` (117k), `Chemistry_Master_Notes` (84k) and `MedExel_MDCAT_Revision_Guide`
(80k) are substantive and may hide MCQs in a layout this parser does not read — unmeasured, not
counted as clear.

---

## OCR backlog: the missing document was not the one we thought, and formulas were typewriter text

**The 26/40-page "duplicates" were already done.** Both pairs are byte-identical (`md5`
`661f0db…` for `RAW/Med/(1).pdf` = `.pdf`; `e9f4996…` for `. pdf (1).pdf` = `. pdf.pdf`), and each
pair has one complete output: 40/40 pages, 0 empty pages, 56,317 chars (`RAW-Med pdf (1).txt`);
26/26 pages, 2 near-empty pages, 27,334 chars (`RAW-Med-(1).txt`). The organic chemistry shortlist
(33/33) and NUMS 2026 (37/37, 9 near-empty pages) were complete too. Nothing was re-OCR'd, because
identical bytes cannot produce different text.

**The document actually missing was hidden by the old dedupe.** Bumping the dedupe signature to
include file size (`pages|chars|size`) exposed `MedQuack NUMS FLP2.pdf` (26 pp, 7,658,049 B), which
`pages|chars` had merged with the unrelated `(1).pdf` (5,351,927 B) on a shared 26-page count and a
header-only 381-char score. It was never OCR'd. Now: **26/26 pages, 0 failures, 0 thin pages**,
sidecar written, and a re-run skips it cleanly. (That first pass ran with the old column splitter;
the 300 dpi re-run after the splitter fix below supersedes its text — 33,823 chars, 170 four-option
questions. The 34,967-char / 181-question figures came from the splintered output and are not the
numbers to quote.)

**Chemistry and maths were being shown as typewriter text.** `lib/sci.ts` rewrites notation to real
Unicode — subscripts (`H₂O`, `C₆H₁₂O₆`, `Ca(OH)₂`), charges (`Fe²⁺`, `SO₄²⁻`), powers (`1.1 × 10⁻³`),
arrows (`→`, `⇌`), unit exponents (`cm³`, `mol⁻¹`), general formulas (`CₙH₂ₙ₊₂`) — and is applied in
`toQuizQuestion`, the one seam every question surface shares, so stems, options and solutions all
render properly with no maths renderer and no per-component edits. Guarded against known false
positives (`SN2`/`SN1` are mechanisms, not formulas) and idempotent; 36-case test battery, and a
sweep of the real bank rewrites only 46 of 3,258 strings, all of them genuine formulas.

**Limits, stated:** notation that OCR already destroyed (`A. l.1x10*C B.42#10°C`) is untouched by any
formatter — that needs re-OCR at higher resolution, not a regex. Fractions stay inline (`1/2`), and
no maths expression is laid out two-dimensionally.

---

## Splitter fix and two-up option parsing: FLP2 goes from 6 usable questions to 170

**The column splitter was cutting single-column pages in half.** `findGutter` in
`data/MCQS/_pipeline/ocr_scans.mjs` accepted any vertical strip narrower than one gutter width as a
cut, and `--split` defaults to 2, so a one-column paper whose two-up *option* rows happened to line up
was chopped down the middle of its own option grid. The OCR then read each half as a separate column
and the option letters landed in the wrong order. A candidate gutter is now only accepted when the
same strip is ink-free for more than 60% of the sampled rows (`findGutter` returns `0` otherwise, and
`bands` falls back to `[[0, width]]`). Measured: FLP2 page 3's candidate strip is 8% clear → no cut;
QCA page 1's is 98% clear → still splits at 52.4%. Genuinely two-column pages are unaffected.

**FLP2 re-OCRed at 300 dpi:** 26/26 pages, 0 failures, 0 thin pages, **33,823 chars**, 218 numbered
blocks of which **172 carry all four options** (was 6 before the splitter fix). Re-runs skip it via
the sidecar.

**Parser: two options printed on one line were being swallowed.** `parsePaper` in
`scripts/hec-keys.mjs` matched only a line-leading option marker, so a row like
`A. W.M. Stanley  B. Edward Jenner` stored all of it as option A and the following
`C. …  D. …` row as option C — two options instead of four, so the question was dropped. A line that
begins with a marker is now split at every later marker. FLP2: **7 → 170 parsed**. Papers with
one option per line are unaffected (NUMS 2026 has zero multi-marker lines; its count is unchanged at
59 by `parsePaper` — the 61 quoted earlier came from a different heuristic in `doc_report.mjs`).
Whole-paper total: 377 questions parsed, 114 reachable as bank rows.

**Per-document state, measured after the run**

| document | pages | failures | near-empty | chars | four-option questions |
|---|---|---|---|---|---|
| `MedQuack NUMS FLP2.pdf` (new) | 26 | 0 | 0 | 33,823 | 170 |
| `Med pdf (1).pdf` | 40 | 0 | 0 | 56,317 | 0 |
| `Med-(1).pdf` | 26 | 0 | 2 | 27,334 | 0 |
| `MedQuack NUMS 2026.pdf` | 37 | 0 | 9 | 32,824 | 59 |
| `Organic Chemistry shortlisting by Junaid Khattak.pdf` | 33 | 0 | 0 | 28,841 | 0 |

**The three zero-question documents are not parser failures.** Rendering their pages
(`data/MCQS/_pipeline/cache/look/organics.png`, `dup40s.png`) shows CamScanner photographs of
handwritten notes and drawn structures — benzene rings, `4πn+2`, sp² annotations — with no printed
option grid. Their text is degradation, not content to be recovered by a better parser; they need
either the printed originals or manual transcription.

**Gates:** `tsc --noEmit` clean, `eslint scripts/hec-keys.mjs lib/sci.ts lib/questions.ts` clean,
`next build` clean.

---

## Domain-cutover readiness: the public site was open, but three things would have bitten at launch

Verified rather than assumed, from outside the deployment on 2026-11-25.

**The public site is genuinely public.** `https://edweb-nine.vercel.app` returns 200 to an
unauthenticated request with the real app and `/robots.txt`, not a Vercel login page — the Phase 0
SSO blocker is closed. `mdcatprep-eight.vercel.app` returns 404 and is referenced by no shipped code.

**Crawl health on the live deployment: 0 problems.** 96 sitemap URLs all 200, self-canonical, indexable,
unique titles, every one with a description; all 13 private routes send `noindex, nofollow`. Run with
`node scripts/audit-routes.mjs https://edweb-nine.vercel.app`.

**The cron endpoint was publishing the deployment's configuration.** `/api/cron/maintenance` answered
`200` to anyone — including with a wrong bearer token — and returned the deployment hostname plus which
of `CRON_SECRET`, Supabase, VAPID and EmailJS variables were present or missing. That is free
reconnaissance for an attacker and it existed only because `CRON_SECRET` is unset in production, which
made the handler treat \"no secret configured\" as \"no auth needed\" *and* disclose everything. It now
gates disclosure on the caller proving it is the cron: unauthenticated callers get `{ ok, service, utc }`
and nothing else, while the checks and heartbeat still run. `/api/cron/demo-activity` was already
fail-closed (503 with no secret, 401 on a wrong bearer) and is unchanged.

**Email and push are not working in production.** The env inventory (names only, via that endpoint's
presence check) shows Supabase configured 2/2, but `CRON_SECRET`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`,
`VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` and all six `EMAILJS_*` keys missing. Consequences: approval and
enrolment email is skipped with a log line (`lib/email.ts`), so a student who signs up now is never
told they were approved, and web push is dead. This is configuration, not code — the founder must add
the keys in Vercel; nothing was invented or written here.

**The route audit now guards the domain switch itself.** It knew exactly one stale hostname
(`mdcatprep-eight`). It now also flags a `localhost`/`127.0.0.1` URL in shipped HTML and — the case that
matters after cutover — any `*.vercel.app` URL in a page whose canonical host is no longer a vercel.app
address. Without that, a domain switch leaves mixed hosts in the markup and splits indexing. Predicate
proven with a 6-case test (fires on each bad host, quiet on legitimate `vercel.app` and custom-domain
HTML), and the live sweep still reports 0 problems.

**Domain cutover is one variable.** Canonical, `metadataBase`, OpenGraph URLs, sitemap, IndexNow and
`/llms.txt` all derive from `getSiteUrl()`; auth email links use it and `/auth/callback` routes off the
request origin. Setting `NEXT_PUBLIC_SITE_URL` to the final origin plus a redeploy is the whole code
change — no source edit.

**Gates:** `tsc --noEmit` clean · `eslint app/api/cron/maintenance/route.ts scripts/audit-routes.mjs`
clean · `next build` clean · live route audit 0 problems · host-predicate test 6/6.

**Still founder-only, not done here:** buying/attaching the domain, the final brand name (three names
are live: \"MED Prep\", \"Apex Pakistan\", \"MED\"), the Vercel env keys above, and Supabase advisor/RLS
triage.

## Maintenance heartbeat

Auto-appended by the 03:00 UTC cron (app/api/cron/maintenance/route.ts). On Vercel the filesystem is read-only, so appends happen only on hosts that allow file writes — elsewhere the run's heartbeat is the cron's own log line.

- `2026-11-25 17:53 UTC` — routes: / 200, /api/health 200, /daily-quiz 200 · env missing: CRON_SECRET, SUPABASE_SERVICE_ROLE_KEY, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY, EMAILJS_TEMPLATE_ID_APPROVAL, EMAILJS_TEMPLATE_ID_REJECTION · checked http://127.0.0.1:3117

**Deployed and verified on production (2026-11-25).** Founder approved promotion; `main` was
fast-forwarded to `19b8147` and pushed (`b271323..19b8147`). Vercel built within ~45 s, detected by
polling the cron endpoint itself for the change. On `https://edweb-nine.vercel.app` after the deploy:
anonymous and wrong-bearer calls both return only `{"ok":true,"service":"…","utc":"…"}` with no host
and no env inventory, `/api/cron/demo-activity` still fail-closed at 503, the homepage 200, and the
full route sweep reports **96 sitemap URLs + 13 private routes, 0 problems**.

---

## The test picker now lives in the hero, and the three practice drills wear the site's own header

**Which test are you sitting? moved into the hero.** The seven test tiles (MDCAT, NUMS, NUST NET,
GIKI, LUMS, HEC USAT, PMA & ISS B) sat in their own section a long scroll down — the one question a
visitor needs answered first was the answer they had to hunt for. The grid now sits inside the hero,
directly under the headline and CTAs and above the stats strip, in the same 12-column rhythm
(two 6-wide, three 4-wide, two 6-wide), compacted for the hero: 104px tiles on mobile rising to 124px
on `sm`, the body line hidden on mobile so the list stays short, the answer-bubble corner kept, and
the WhatsApp line carried along with it. The old section is gone rather than duplicated, and its
`#other-exams` anchor moved with it. Measured at 1164px: seven cards at 523/523/344/344/344/523/523,
zero horizontal overflow; at 327px: seven 104px cards, zero overflow.

**The drills no longer look like a different product.** `/nust/practice`, `/pma/practice` and
`/usat/practice` each shipped a cloned sticky header — "Elite Practice & Drills", a purple or amber
"Master Bank" pill, no site navigation — while every other public page uses the shared `Navbar`.
That was the board's A6 finding, and the same header had been copy-pasted into all three pages, so
the fix went into all three: the shared nav on top, then a thin breadcrumb sub-bar carrying the
portal back-link, the page name, the "Preparing for" chooser and the bank badge. The sub-bar stacks
on mobile instead of squeezing the chooser into the same 64px row, and carries `pt-16 md:pt-18`
because the nav is `fixed` (without it the sub-bar slid under the nav — caught by measuring at 360px,
not by looking). Page footers now read `SITE_NAME` instead of inventing a third sub-brand
("Apex Pakistan — NUST NET/GIKI/LUMS Elite Prep Engine"). The per-exam purple/amber palettes stay:
they come from `lib/exams-config.ts` and are deliberate exam identity, not drift.

**USAT's timed practice could not time.** `startTimer()` existed but nothing ever called it, so
"Start Timed Practice" set a flag and no countdown, auto-skip or progress ever ran — a control that
promised a behaviour it did not have. It is now one effect that owns the interval (guarded on
`examStarted` / answered / skipped, restarted per question) with the clock derived from state rather
than mirrored into it, so there is no second source of truth and no `setState` inside an effect.
Verified in the browser: the clock appears at 20, decrements, stops the moment an option is answered,
and the rationale then reveals. A broken `absolute`-positioned timer overlay that painted a purple
band across the whole page was removed; the countdown display and the "Xs remaining" footer already
say the same thing honestly.

**Not verified visually, stated plainly:** the Freebuff window was minimised while this landed, so the
automation tab could not be painted — screenshots and wheel-scrolling were blocked. Layout was checked
by measuring boxes in the live DOM (card counts, widths, heights, overflow, nav clearance) rather than
by eye; the final look needs the founder's glance.

**Gates:** `tsc --noEmit` clean · `eslint` clean on all four touched pages · `next build` clean.

---

## Access that can be sold: exam-scoped entitlements, with the boundaries proven in Postgres

Nothing in the schema modelled "this student bought this Prep Space". A student had an approved
account — the global gate — and that was the whole access model, which is why the site can only be
free today. This adds the missing half without wiring a payment provider.

**`supabase/migrations/20261125000000_prep_space_entitlements.sql` (written, NOT applied).**
`access_orders` records a student's claim of payment (amount, method — raast / easypaisa / jazzcash /
bank transfer / manual — reference, status pending → verified|rejected, who verified it and when).
`prep_space_entitlements` records the grant itself: one Prep Space, a source (purchase, scholarship,
trial, sponsored, staff, launch grant), a status, and a window where `ends_at = null` means "no fixed
end" for launch grants. Two partial unique indexes keep the history honest: one open claim per
student per space, and at most one live grant per student per space — re-granting means ending the
old row, not overwriting it.

**The boundaries are enforced in the database, not the UI.** A student can read only their own rows
and can insert only their own `pending` order; there is no insert/update/delete policy on
entitlements at all, so only the service role can grant, extend or revoke. `has_prep_space_access(text)`
is `SECURITY DEFINER` with a pinned `search_path` and takes the student from `auth.uid()` rather than
an argument, so it cannot be used to probe another student's access.

**`lib/entitlements.ts` is the decision, and it is pure.** `LAUNCH_ACCESS_POLICY` is `beta_open`
today; flipping it to `entitled_only` is the whole difference between "free while we prove the bank"
and "chargeable", and both states are tested. `decideAccess` refuses an unknown Prep Space before
anything else (so a typo can never fall through to the beta allowance), treats the end of a grant as
exclusive, and reports *why*: `public_beta`, `entitled`, `revoked`, `expired`, `not_started`,
`no_entitlement`.

**Proven, not asserted: 21 tests.** Eight of them run the real migration SQL in PGlite as the
`authenticated` role and try what a student would — a student cannot grant themselves access, cannot
file a pre-verified order, cannot file one for someone else, cannot see another student's rows, does
not inherit access from another Prep Space, loses access on a lapsed or revoked grant, and cannot
hold two live grants for the same space. The other thirteen cover the policy matrix directly. Full
suite: 115/115.

**Gates:** `tsc --noEmit` clean · `eslint` clean · `next build` clean · `npm test` 115/115.

**What this deliberately does not do:** it does not apply the migration to the `edweb` project, add a
price, add a payment provider, or lock any existing content. Those are founder decisions; the code
now exists so the decision is a switch, not a rewrite.

---

## The conversion path had four leaks; three of them were invisible

Audited the way a student actually moves — hero → practice → signup → login → portal — against how
course platforms of this shape behave. The pages looked fine; the path leaked.

**The practice wall bought nothing.** `/practice/session` redirected every anonymous visitor to
`/login`, but that run is held in localStorage and the recording layer already returns
`{ local: true }` for guests (`lib/offline-sync.ts`) — the gate protected no data and cost the page
the visitor had just clicked. Guests can now practise, with a banner that says the truth ("answers
stay on this device") and a *Save my progress* link, plus the same offer on the results screen as
"Keep this run" — the account is offered where it has value, not before the first question.
Verified: anonymous request returns **200**, not a redirect, and the banner renders.

**Signup forgot what the student had already chosen.** Every test card, portal and drill knows which
paper someone wants, and `/signup` still reset the dropdown to MDCAT. `/signup?exam=nust` now
pre-selects that exact option (aliases for mdcat, nums, usat/-m/e, nust/net, giki, lums, pma, issb,
mbbs; unknown values fall back to MDCAT). Verified in the served HTML:
`<option value="NUST (NET)" selected>`, and plain `/signup` still selects MDCAT. The three public
drills now carry a *Save progress* link that lands on the right preselected form.

**Nobody was told the account is reviewed by hand.** Signup creates a `pending` account behind a
manual approval gate, and the page said only "free during beta" — so "I signed up and nothing
happened" was the predictable outcome, made worse by approval email not being configured. Signup now
states the three steps (create → we review it → check status) with a link to `/pending`, and the
sign-in form gained "Applied already? Check your application status".

**The hero sample ended in a loop.** After the third question the only control said "Try again",
sending an interested visitor back to question one. The last sample now offers **Try 10 for real →**
(the public two-minute diagnostic) alongside a restart.

**Gates:** `tsc --noEmit` clean · `eslint` clean on all nine touched files · `next build` clean ·
runtime checks on a fresh production build for all four flows.

**The MDCAT portal CTA dead-ended too.** Its "Start Practice Session" pointed at
`/dashboard/practice`, which is login-gated — so the flagship portal sent every visitor who had not
signed up to a login form. It now points at the public `/practice/session`, and only the portal reads
that field, so no other navigation changed. `tsc`, `eslint` and `next build` clean.

---

## The landing page read as a medical site, which is what it was

A NUST or PMA aspirant could arrive, answer a Biology question at 1/3 in the hero, see two half-width
medical tiles on the top row of the test grid and a section of medical board papers, and leave
convinced this was a medical site. Every one of those signals was ours, not theirs.

**Hero sample.** `components/landing/ExamPaper.tsx` opened on DNA ligase and spent two of three
samples on medical subjects. It now runs five samples across four families — physics (MDCAT, NUST
NET, USAT), quantitative reasoning (NUST NET, LUMS, USAT, PMA), verbal reasoning (PMA, ISSB, USAT),
chemistry, biology — and every question carries chips naming the papers that ask it, so the first
card a visitor sees says "NUST NET" before they have read the question. The card also labels itself
"written by us", because these are original questions, not leaked papers.

**Hero copy and CTA.** The paragraph now names all eight tests and explains the papers honestly. The
secondary button was "Browse past papers" — a medical destination as the second thing on the page —
and is now "See every test", which jumps to the grid.

**The grid favoured medical by geometry.** MDCAT and NUMS held two `col-span-6` cards on the top row
while GIKI, LUMS, USAT and PMA shared half-width cards below. There are now eight identical
`col-span-3` tiles — PMA and ISSB separated — interleaved Medical / Engineering / University /
Defence, two rows of four on desktop and a 2×4 grid on tablet.

**The past-papers section.** It was titled "Real papers, sorted by board and year" as if that were
the whole library. It is now "The papers medical boards actually released", and says plainly that
NUST, GIKI, LUMS, USAT, PMA and ISSB do not publish papers, so those banks are written from each
test's syllabus and nothing is dressed up as a real paper. The column also links straight to those
banks, and the section points back to the test grid.

**FAQ.** The first four questions were MDCAT-only, so the FAQ confirmed the medical read. The first
answers now name every test and answer "is this only for medical students?" directly; the MDCAT paper
facts survive as question five. FAQ JSON-LD is generated from the same array, so structured data
followed automatically.

**Metadata.** `homeDescription` and the LearningResource name now include ISSB and describe the
papers as "released board papers where they exist".

**Gates:** `tsc --noEmit` clean · `eslint` clean on `app/page.tsx`, `ExamPaper.tsx`, `FAQ.tsx` ·
`next build` clean · served HTML checked for 8 tiles, physics-first sample, exam chips,
"See every test", the new papers heading and the absence of "Browse past papers".

**The tab and the search result still led with MDCAT.** `app/page.tsx` set its own title,
"MDCAT, NUMS, NUST, GIKI, USAT & PMA Test Preparation — Free", which is read before any hero copy.
It is now "Entry Test Practice — MDCAT, NUMS, NUST, USAT, PMA & More", short enough not to be cut
off and not led by one test. Layout-width smoke at 1280 / 768 / 390: eight tiles, four per row, two
per row, one per row respectively, equal widths, no horizontal overflow, hero chips visible at 390.
