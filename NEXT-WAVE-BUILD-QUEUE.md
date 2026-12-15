# Apex Pakistan — Next-Wave Build Queue

**Prepared:** 2026-11-09  
**Repository:** `agma668/mdcatprep`  
**Working branch:** `apex/free-beta-truth-and-content-readiness`  
**Base:** `apex/confirm-edweb-boundary` at `bff93fbaf3d25f78292f73c923d80078fa749a7e`  
**Purpose:** Build a focused, verifiable work queue before using the founder's limited Freebuff session.

This document is planning and source-code inspection only. It does not authorize production database writes, schema changes, deployment promotion, billing changes, or paid services.

## 1. Product direction (confirmed)

Apex is one academy, one account system and one application, with multiple exam-specific Prep Spaces. A student can hold multiple goals; each Prep Space gets only the tools, content, mock rules and progress relevant to that exam.

Do not build a separate website/account for every exam. Do not put every exam's tools into one undifferentiated dashboard. Reuse infrastructure and learning engines underneath, but keep exam content, assessment rules, access and progress explicitly scoped.

Project boundary:
- Repository: `agma668/mdcatprep`
- Supabase: founder-confirmed Apex project `edweb`
- Vercel: founder-confirmed Apex project `edweb`
- Credit College Prep and Cadet College projects are separate and out of scope.
- Agent Board work is owned by Freebuff and is out of scope for this queue.

## 2. Verified current blockers

### P0 — Practice attempts cannot become reliable server-side progress yet

The live `questions` table was verified empty during the preceding read-only audit. The source banks are bundled in the repository. `recordAttemptByQuestionKey()` in `app/actions/practice.ts` looks up a stable question key (then exact question text) in `public.questions` before inserting `question_attempts`. With no canonical row, it returns `Question not found.`.

The offline queue can preserve a signed-in student's pending answer locally, but it cannot create the canonical database attempt until the matching question row exists. A held queue item is not the same as a durable analytics record.

**2026-12-10 status:** re-verified read-only via the Supabase connector that `edweb` `public.questions` = **0** (0 published). Step 1 (local read-only audit) is now covered for all 16,647 bundled rows + 76 KB files by `lib/question-bank-audit.ts`, `data/question-bank/pmdc-2025-units.json` and `scripts/reconcile-tracked-questions.mjs` (`data/question-bank/audits/tracked-*`), and `/dashboard/practice` no longer claims every answer reaches analytics. No seed/migration was run; canonical ingestion still requires rights clearance (MCQUniverse gate open), conflict review (35 true candidate-vs-runtime answer-text disagreements), explicit exam/variant mappings and founder approval.

**2026-12-10 turn-2 addendum:** `scripts/propose-pmdc-item-units.mjs` (`lib/pmdc-item-sort.ts`) adds calibrated, anti-leakage item→unit proposals for 23,828 items plus `pmdc-unit-coverage-gaps.md` (61 units; **P-01 & P-12 have 0 labelled supply anywhere**, 8 units have optionless KB stems only, 4 rely on rights-held structured supply). Any future curated `public.questions` manifest should consume these ID/hash proposals only after human sign-off of unit disagreements (6), donor conflicts (16) and rights gates; `/practice/session?bank=usat` now also labels its fallback chip `HEC USAT-M · BFAP Pre-Medical`. No DB writes or bank edits were made.

**2026-12-10 turn-3 addendum:** `/dashboard/practice/quiz` no longer dead-ends on empty `public.questions`: when `fetchAdaptiveQuestions` returns 0 rows it serves complete keyed bundled items (`lib/bundled-practice.ts`) and records through `recordBundledAnswer` (queued on-device until canonical rows exist, with an explicit pending-sync banner — still not durable analytics until reviewed ingestion). Content execution now runs through `data/question-bank/content-queue.json` + `npm run content:next` / `npm run content:verify` (`scripts/content-batch-runner.mjs`, `data/question-bank/audits/content-batch-report.json`): 4 tasks shipped (**+40** original P-01/P-12 MCQs in separate `lib/physics-gap-questions.ts`, **+66** provenance-checked cards across 3 decks), 5 `ready_to_author` (P-13 Electronics + P-01 donor expansion; P-14..16 deck; C-03/C-05 Gases & Solids; verified-key NUMS 2025 shared-FSc recall; BFAP Bio/Phys decks) and 2 `blocked_external` (official current NUMS syllabus/Paper-II spec; separate mainstream 75-MCQ + 2-essay USAT workflow). Sorter refreshed to **23,868** items / **18** watched SHAs (P-01 & P-12 now `first_party_signed_in_only`; P-01 holdout profile still provisional at 0/4 recall) and reconciler to **33,900** proposals / **143** SHAs. BFAP Pre-Medical moved to Medical with its 417 count; standard `hec-usat` stays `coming_soon` guide-only. Zero DB writes, migrations or `PUBLIC_*` grants.

**2026-12-10 turn-4 addendum:** Cross-exam chapter runs (`lib/exam-chapters{,-core}.ts`, `lib/exam-overlap.ts`, `nums-2026-content-areas.json`) now separate own vs shared vs public-topical vs recall sets without summing overlapping buckets (MDCAT 1,102 playable; NUMS 798 shared across 42/48 TOS rows; HEC Pre-Med 1,123 with 414 own). The official NUMS-2026 TOS PDF was located, transcribed and SHA-pinned (Paper-I exclusions + 51→48 merge), but Paper-II's official content page remains blank (3 orientation items only) and no NUMS-own chapter bank exists yet. Durable on-device resume (`lib/chapter-resume{,-core}.ts`) keeps guest chapter runs across reload/tab-close with fingerprint/total sanitisation and non-destructive `?start=1` gating — still device-local, not cross-device DB sync. `lib/exam-readiness.ts` feeds `/syllabus/readiness` + `data/question-bank/readiness-report.json` (`npm run readiness:check`) and `scripts/content-freshness-check.mjs` (`npm run freshness:check`) runs in `quality.yml` + weekly `content-freshness.yml`. Canonical `public.questions` remains 0; any future curated ingestion manifest should follow the readiness launch sequence (human sort/key-conflict sign-off → rights clearance → reviewed exam/variant mapping → founder approval). Zero DB writes, migrations or deploys; `tsc` 0, `npm test` 202/202, build 130/130, Chromium smoke 131 checks.

**2026-12-11 turn-5 addendum:** Commits A `ce3856c`, B `3a0d4e7`, C `45a51a1` and D hardened `/api/questions` & offline-pack boundaries, added official-clock original PMDC-180 (3h 30m) / NUMS Paper-I-150 (2h 45m) mocks + public 10-MCQ PMDC sample, enforced default-deny topical rights (8 public / 12,191 rights-held / 4,448 excluded; held slugs hard-404), and shipped Batch `t5-batch1-gaps`: **+147 original MCQs + 147 per-option autopsies (189 total)** across all 8 zero-supply science gaps plus `C-03/C-05`, `P-13` and National-MDCAT `LR-01`/`LR-05` (placed via shared `lib/lr-themes.ts` + `national_mdcat_lr_theme` gate, never called verbatim PMDC PDF headings). Live totals: `MDCAT_QUESTIONS` **1,076**, unique explained first-party **1,605**, playable **MDCAT 1,249 / NUMS 930 / HEC Pre-Med 1,267**; **61/61 PMDC units have ≥1 playable original (42 MDCAT-own)** and **48/48 NUMS TOS rows are non-empty** (19 science units still have only 1–4 shared BFAP items → `q-mcat-batch2-own-unit-depth-mcq`). Reconciler (`34,047` proposals / `153` SHAs) & sorter (`24,015` items / `28` SHAs) now share the manifest public gate while conserving pre-hold counts (`4 public + 7,609 held = 7,613 labelled exact`). Canonical `public.questions` remains **0** — next step is a **first-party-only dry-run importer → isolated free/local staging + RLS & cross-exam negative tests → PAUSE for explicit founder go before any production write**. Gates: `tsc` 0, touched `eslint` 0 errors, `npm test` **224/224**, all content/readiness/freshness/pipeline checks green, offline `next build --webpack` exit 0, Chromium **`SMOKE_T5_D_OK checks=68`**. Zero DB writes, migrations, pushes or deploys.

**2026-12-10 turn-12 Practice UX addendum:** `/practice` and `/dashboard/practice` now show five explicit National-MDCAT subject cards and, on selection, all **61 official PMDC-2025 rows** in exact registry order (Biology 16, Chemistry 20, Physics 16, English 3, Logical Reasoning 6), with shareable subject anchors and working Start/quick-drill/Resume links. The **18** FSc-extra/broader/legacy rows are no longer mixed into that spine: **1,279 official-row Qs + 294 supplemental Qs = 1,573 playable**. PM&amp;DC's official listing was rechecked 2026-12-10: the 2025 curriculum remains the verified edition used for MDCAT 2026; no 2027 syllabus is published, and 9 English/LR verbatim-heading-pending labels remain disclosed. Legacy `/dashboard/practice/<subject>` MDCAT routes now redirect to bundled chapters rather than DB-zero tiles; Exit preserves the subject and stale mock copy now deep-links to live PMDC-180 / NUMS-150 blueprints. Gates: **245/245** tests, ESLint **0 errors / 50 warnings**, **81/81** build, all canonical checks green, production **171** Practice + **115** signed-in (disposable loopback auth only) + **211** public-regression checks at 1440/390 with 0 browser errors. Rights **8 / 12,191 / 4,448**, canonical `public.questions = 0`, 374 recovered rows and staging/RLS/founder-go gates are unchanged; zero external writes, migrations, grants, pushes or deploys.

**2026-12-10 turn-11 checkpoint addendum:** All three formerly ready recall tasks shipped as `t7-recall-decks`: **54 originals / 6 subject-clean decks** (20 MDCAT atomic/nuclear depth; 16 shared-FSc NUMS-informed across 6 Biology/5 Chemistry/5 Physics; 18 BFAP-own across 12 Biology/6 Physics). Site totals are **22 decks / 463 cards**, with eligible views **MDCAT 18/373 · NUMS 19/367 (7 Partial NUMS fit) · BFAP 22/463**. `recall-deck-provenance.json` covers **54/54** cards; `nums-recall-key-audit.json` binds **16** unique reviewed `solved-*` anchors and conservatively bans all **25 `keypdf-*` overlap rows**. Multi-deck queue gates verify counts, prefixes, subjects, units, allowlisted sources, academic review, option/key/hash drift, corroboration, audience-aware duplicates and short-stem near-copy reuse. BFAP Biology/Physics stay `HEC USAT-M`, disclose embryology/measurement extras to NUMS and are not presented as whole-deck MDCAT matches; chapter catalogs now use the same `eligibleTracks`. Queue is **21 = 19 shipped (+535 MCQs,+120 cards) / 0 ready / 2 blocked**. Library **174 files / 17,377 keys**, reconciler **34,347/158**, sorter **24,315/30**; readiness now states **120** manifest-backed + **343** older deck-mapped cards honestly. Gates: **243/243** tests, TypeScript clean, ESLint **0 errors / 51 warnings**, **81/81** build, **`SMOKE_B7_OK checks=243`** and **`SMOKE_B6_OK checks=7716`**. Mobile study-open scroll/return behavior was visually caught, fixed and browser-gated. Rights **8 / 12,191 / 4,448**, 0 grants/DB/Drive writes/migrations/pushes/deploys; the **374** revision rows and canonical founder-go ingestion sequence remain unchanged. Next content requires a fresh reviewed NUMS/BFAP original-MCQ queue tranche, not fabricated ready tasks.

**2026-12-10 turn-10 checkpoint addendum:** Batch `t6-batch6-thin-decks` shipped **+120 originals +120 autopsies / 360 traps** across MDCAT shared science/LR (72), BFAP FSc Monera/Animal Diversity shared with NUMS (24), and BFAP Geometry/Work/POS/Comprehension (24). Live totals: MDCAT **1,376**, BFAP **465**, complete MDCAT+BFAP **1,841/1,841**, unique explained first-party **1,953**, playable **MDCAT 1,573 / NUMS 1,230 / BFAP 1,603**, **538** autopsies. Queue `2026-12-10.t6-batch6` = **21 tasks / 16 shipped (+535 MCQs,+66 cards) / 3 ready / 2 blocked**; reconciler **34,347 / 158 SHAs**; sorter **24,315 / 30 SHAs**. Placement-aware queue gates, LR-06 canonical registry provenance and bounded BFAP drill routing now have positive/negative regressions; readiness BFAP prose is live-derived. Metadata-only `audits/founder-source-recovery-2026-12-10.json` records GitHub/Drive counts, hashes and holds: **0** third-party rows mounted, all **45** promotional LR items held, and the structurally parsed **374** revision rows still await item-level academic/rights screening. Gates: **238/238** tests, TypeScript clean, ESLint **0 errors / 51 warnings**, **81/81** build, **`SMOKE_B6_OK checks=7716`**, **`SMOKE_TOOLS_MATRIX_OK checks=388 viewports=8`**, all canonical checks green. Next: three ready recall decks, then thin NUMS/BFAP originals. Rights **8 / 12,191 / 4,448**, 0 grants/DB/Drive writes/migrations/pushes/deploys; canonical founder-go sequence unchanged.

**2026-12-11 turn-9 checkpoint addendum:** Batch `t5-batch5-depth` shipped **+48 originals +48 autopsies** across `B-13,P-02,P-09,P-16`, completing **61/61 MDCAT-own** and **52/52 science-own** unit coverage. Live totals: `MDCAT_QUESTIONS` **1,304**, complete MDCAT+BFAP **1,721/1,721**, explained first-party **1,833**, playable **MDCAT 1,477 / NUMS 1,146 / HEC Pre-Med 1,495**, **418** autopsies. Registry **61 units / 111 labels / 210 min**; reconciler **34,275 / 157 SHAs**; sorter **24,243 / 29 SHAs**; queue `2026-12-11.t5-batch5` = **13 shipped (+415 MCQs,+66 cards) / 3 ready / 2 blocked**. Practice UX now keeps Study Tools in-flow below `xl`, clears the card at `xl+` (including 1280×650), isolates modal/tool keyboard input, supports physical calculator keys/focus restoration, bounds Report popovers, hides Feedback below `lg` on public players and removes 320px overflow. Gates: **235/235** tests, full ESLint 0 errors, **81/81** build, **`SMOKE_B45_OK checks=4687`**, disabled-GPU **`SMOKE_TOOLS_MATRIX_OK checks=388 viewports=8`**, all canonical checks green. Next executable content is the three ready recall decks followed by original NUMS/BFAP depth. Rights **8 / 12,191 / 4,448** and canonical ingestion/founder-go boundaries are unchanged; zero DB/Drive writes, grants, pushes or deploys.

**2026-12-11 turn-8 checkpoint addendum:** Batch `t5-batch4-depth` mounted **+60 original MCQs +60 autopsies** across `B-01,B-06,B-11,C-01,C-18`, plus an additive nomenclature clarification on immutable shared row `usat-hec3-543`. Live totals: `MDCAT_QUESTIONS` **1,256**, complete MDCAT+BFAP **1,673/1,673**, unique explained first-party **1,785**, playable **MDCAT 1,429 / NUMS 1,098 / HEC Pre-Med 1,447**, **370** autopsies, **57/61** MDCAT-own units and **61/61** with originals. New first-party-only `Human Respiratory System → B-13` and `Force, Momentum and Collisions → P-02` labels/chapters avoid promoting broad legacy buckets; the registry has **111 labels**. Reconciler/sorter: **34,227 / 156 SHAs** and **24,195 / 28 SHAs**; queue **18 tasks (12 shipped, 4 ready, 2 blocked)**. `tsc`, touched ESLint, **233/233 tests** and all deterministic pipeline checks pass. Next actionable content is Batch 5 (+48/+48 across `B-13,P-02,P-09,P-16`) followed by NUMS/BFAP depth, flashcards and practice UX; combined build/browser smoke follows Batch 5. Zero held visibility grants, DB/Drive writes, migrations, pushes or deploys.


**2026-12-11 turn-6/7 addendum:** Turn 6 added the default-deny `audit-held-rights-clearance.mjs` partition (1,090 founder-labelled rows → 0 directly eligible, **112** chapter-corroboration candidates, **93** third-party text matches, **885** structurally/provenance blocked) and Batch 2 (+60 originals/+60 autopsies). Turn 7 shipped Batch `t5-batch3-depth`: **+60 original MCQs +60 autopsies (309 total)** across `B-14,C-12,C-13,C-15,C-16`, bringing live supply to `MDCAT_QUESTIONS` **1,196**, complete MDCAT+BFAP originals **1,613/1,613**, unique explained first-party **1,725**, playable **MDCAT 1,369 / NUMS 1,038 / HEC Pre-Med 1,387**, **52/61** MDCAT-own units and **61/61** units with originals. Reconciler/sorter now cover **34,167 occurrences / 155 SHAs** and **24,135 items / 27 SHAs**; queue = **17 tasks (11 shipped, 4 ready, 2 blocked)**. All **112** candidates now have ID+SHA-pinned human academic decisions in `held-founder-candidate-review.json` and metadata-only corroboration reports: **18** current-unit + **11** clean-remap rows may enter written founder-attestation review, while **83** need repair/key adjudication/rewrite; **0** received visibility, **0** have worked explanations ≥40 chars and **0** were silently re-keyed. Next own-depth queue: Batch 4 `B-01,B-06,B-11,C-01,C-18`, then `P-09,P-16` and `B-13/P-02` mapping decisions. Canonical `public.questions` remains **0** and the required dry-run → isolated staging + RLS/cross-exam negative tests → explicit founder go sequence is unchanged. Gates: `tsc` 0, full ESLint 0 errors, `npm test` **232/232**, all audits fresh, offline build **81/81**, Chromium **`SMOKE_B3_OK checks=1256`**. Zero DB writes, migrations, pushes or deploys.

Relevant files:
- `app/actions/practice.ts`
- `lib/offline-sync.ts`
- `lib/offline.ts`
- `components/practice/PracticeSession.tsx`
- `app/dashboard/mock-test/test/MockTestPlayer.tsx`
- `scripts/seed-mdcat-questions.mjs`

**Do not run the legacy seed script.** It uses the service-role key, publishes rows immediately, only handles the MDCAT bank, and creates no exam/variant mappings. Its default invocation writes to whichever Supabase URL is in `.env.local`. It is not a safe multi-exam ingestion pipeline.

Required safe sequence:
1. Audit and normalize each bundled bank locally without contacting Supabase.
2. Establish the approved exam/variant IDs and mapping rules.
3. Add a new idempotent importer with dry-run as the default and explicit allowlisted target checks.
4. Test importer and RLS on an isolated, genuinely free environment or a local disposable database. Do not create a paid Supabase branch.
5. Import only reviewed content as draft/review state first; publish only after explicit content QA.
6. Verify server-side exam mapping and student-goal authorization before enabling persistent student practice.
7. Test answer → database row → refresh → progress query → goal-specific analytics, including retry/idempotency and offline sync.

### P0 — Exam taxonomy and content labels are not yet trustworthy

The source audit found several mismatches that must be resolved before publicly advertising all current portals as complete:

| Current surface / bank | Verified concern | Safe next action |
|---|---|---|
| `lib/usat-comprehensive-bank.ts` and `/usat/practice` | The 100-MCQ bank is described in the audit as the Balochistan / Ex-FATA scholarship Pre-Medical bank, not a complete standard HEC USAT-M paper. | Verify the current official scholarship pattern and rename the Prep Space accurately. Keep standard HEC USAT as a separate exam with variants. |
| `lib/nust-questions.ts` and engineering chooser | NUST, GIKI and LUMS are grouped together, but the current bank is NET-pattern content. No independent GIKI or LUMS LCAT bank is established. | Label shared NET-pattern content honestly; do not imply independent GIKI/LUMS coverage. |
| `lib/exams-config.ts` | Four broad portal keys combine distinct exams and variants. | Move toward stable exam IDs plus variant IDs from `EXAM-REGISTRY-PROPOSAL.md`. |
| `lib/prep-tests.ts` | Current choices live in localStorage and do not model multiple account-owned goals. | Keep it as a temporary UI preference only; do not use it for authorization or analytics boundaries. |
| `lib/questions-repo.ts` | Published-question queries and fallback filling are not scoped by stable exam mappings. | Do not add more shared-pool content until server queries filter through explicit exam mappings. |

Official exam names, eligibility, patterns, dates, marks and section weightings must be sourced and dated before being presented as official. Do not invent a paper pattern to make a portal look complete.

### P0 — Progress is student-scoped but not goal-scoped

The existing audit found:
- `question_attempts` is tied to the student and question, not a `student_goal_id`.
- Bookmarks and flashcard review state are not independently scoped per preparation goal.
- Analytics and mistake review aggregate across the student's overall attempt history.
- One free-text `profiles.exam_target` is not a multi-goal model.

The intended model is already documented in `EXAM-DATA-BOUNDARY-DESIGN.md`: identity, student goal, content mapping, entitlement and progress are separate concepts. The active goal is a navigation preference, never a security boundary. Every server request must validate the goal belongs to the authenticated user.

Do not add a client-only exam filter and call that data isolation.

### P1 — Readiness claims and pricing need to match reality

The existing readiness audit records that several exam-specific tools are partial or local-only. The public exam pages and pricing page must distinguish implemented, beta, in-progress and coming-soon functionality.

On this branch, `app/pricing/page.tsx` has been changed to remove the fake enrollment form and false success message. The new page says account creation is free during beta, does not claim a pass was activated, and links to signup and exam discovery. This code change is committed but still requires lint/build/preview verification.

Do not add a payment provider, paid API, paid integration, paid Supabase branch, paid Vercel feature, trial or billing setting. No monetization implementation is part of this work queue.

### Fresh official-source verification — 2026-11-09

These are source-backed checks for the next blueprint review. They do not authorize a content import or a public claim that an entire Prep Space is complete.

| Exam / process | Official-source finding | Product implication |
|---|---|---|
| PMDC MDCAT 2026 | PM&DC's 19 May 2026 notice says the MDCAT-2025 curriculum applies to MDCAT-2026. The official pattern is 180 paper-based MCQs, 3 hours, no negative marking, with 81 Biology / 45 Chemistry / 36 Physics / 9 English / 9 Logical Reasoning. | The generic mock in `app/dashboard/mock-test/page.tsx` currently has a 100-mark custom split (34/24/30/12) and no Logical Reasoning section. It must be labelled as a scaled practice mock, not an official-format full mock, until its content pool and assessment profile match the current official blueprint. |
| HEC Balochistan & Ex-FATA scholarship test | The latest official content-weightage PDF located is Batch-IV (HEC page references 2025): 100 MCQs / 100 minutes. Pre-Medical split is Verbal 26, Quantitative 32, Physics 11, Chemistry 11, Biology 20. This exactly matches the current scholarship mock split. No newer 2026 batch-specific pattern was located in this search. | Preserve the bank as scholarship-specific preparation, not standard HEC USAT-M. Store the batch/version and source date in the assessment profile; re-check the next HEC batch before presenting it as current. |
| NUST NET | NUST's current admissions weightings page lists NET-Engineering as Mathematics 50%, Physics 30%, English 20%; Applied Sciences as Biology 50%, Chemistry 30%, English 20%; Business/Social Sciences as Quantitative Mathematics 50%, English 50%; Architecture as Design Aptitude 50%, Mathematics 30%, English 20%; Natural Sciences as Mathematics 50%, English 50%. An older 2025 prospectus shows a different Engineering weighting. | Keep NET paper variants separate. The current NET-Engineering mock uses the current 50/30/20 weighting and scales down to the 81-question bank; do not reuse it for Applied Sciences, Business/Social Sciences, Architecture or Natural Sciences. Record source retrieval/version dates. |
| NUMS MDCAT 2026 | NUMS's official 2026 admissions page links a dedicated NUMS MDCAT-2026 syllabus and identifies the test as mandatory for the listed NUMS/affiliated/armed-forces-administered colleges. The linked PDF could not be fetched during this review, so exact sections and weightings remain unverified here. | Do not assume NUMS is identical to the PMDC MDCAT, and do not advertise a separate Paper-II psychological test without an official source. This branch now labels NUMS as a separate syllabus and hides the unverified psychology feature until the syllabus is reviewed. |
| ISSB selection | ISSB's official page describes a four-day, three-dimensional selection process: psychologist, GTO and Deputy President/interview dimensions. | The current Verbal/Non-Verbal question set is only a focused reasoning drill. It must not be named or presented as a complete ISSB mock or full ISSB preparation workflow. This branch updates the labels accordingly. |

Official sources reviewed:
- PM&DC, Public Notice Regarding MDCAT-2026: https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20MDCAT-2026%20Date%20Announcement.pdf
- PM&DC, MDCAT syllabus publication page: https://pmdc.pk/Publication/Syllabus
- HEC, Balochistan/Ex-FATA Batch-IV content weightages: https://www.hec.gov.pk/english/scholarshipsgrants/BF-III/Documents/Content-Weightages-BAL-FATA.pdf
- HEC, Batch-IV programme page: https://www.hec.gov.pk/english/scholarshipsgrants/BF-III/Pages/default.aspx
- NUST, Subjects Included in NET with Weightings: https://nust.edu.pk/admissions/undergraduates/subjects-included-in-net-with-weightings
- NUST, 2025 prospectus (older conflicting weighting reference): https://nust.edu.pk/wp-content/uploads/2020/03/MARCOMS-PROSPECTUS-2025-V.5.0-04032025_compressed.pdf
- NUMS, MDCAT 2026 official admissions/syllabus page: https://numspak.edu.pk/news-detail/nums-mdcat-2026-for-admissions-in-mbbs-bds-session-2026-27\n- ISSB, Selection System: https://www.issb.gov.pk/selection-system

See also: [EXAM-READINESS-MATRIX.md](EXAM-READINESS-MATRIX.md) for the current internal status of each exam/variant and its evidence-based readiness level.

## 3. Recommended architecture

Use the approved Prep Space model:

- `exam_registry`: stable exam identity, category and readiness.
- `exam_variants`: official stream/paper variants under an exam.
- `exam_blueprints` / `assessment_profiles`: versioned syllabus, assessment rules and sources.
- `student_goals`: one account can own multiple exam/variant goals.
- `question_exam_map`: explicit question-to-exam/variant relationship and review state.
- `question_attempts.goal_id` (or a reviewed equivalent): durable progress belongs to a goal.
- Equivalent goal scoping for bookmarks, flashcard reviews and student-created notes.
- Future entitlement products/grants are exam-scoped and server-enforced; do not repurpose global profile approval as a purchase entitlement.

A question may map to multiple exams only through explicit reviewed mapping rows. A shared subject is not evidence that a question belongs to two exams.

The current migration proposal is a foundation, not a complete entitlement or goal-scoped progress implementation. Review the proposal against the existing schema before writing any production migration.

## 4. Work to do before the next Freebuff session

### Our preparation work

- [x] Inspect the current PR and verify that Freebuff's local commit is not yet on GitHub.
- [x] Create a separate working branch so new work does not overwrite his local workspace.
- [x] Remove the fake pricing activation flow and unnecessary phone-number collection.
- [x] Record the content-ingestion and exam-isolation blockers in this build queue.
- [x] Add structural bank audit coverage for MDCAT, scholarship, NUST-pattern and PMA banks; the new test still needs to be executed.
- [ ] Review academic correctness, official syllabus alignment, source provenance and answer distributions with human QA.
- [x] Produce a read-only structural bank audit/validation tool; no network access and no database writes.
- [x] Pricing-only commit reached Vercel READY; latest combined head still needs a READY build and preview smoke.
- [x] Prepare an exact file-level implementation and QA plan for the question-ingestion pipeline.
- [x] Create `EXAM-READINESS-MATRIX.md` with evidence-based statuses and source references; keep it internal until the public UI can reflect it.

### Freebuff's later one-hour session

Use his time for implementation and independent verification, not open-ended discovery:

1. Push his existing local changes to the intended branch and report the exact commit SHA.
2. Rebase/compare carefully; do not overwrite the new branch or force-push.
3. Run `npm test`, `npm run lint`, `npx tsc --noEmit` and `npm run build` on the combined head.
4. Verify the pricing page at desktop and mobile widths; confirm no fake activation, no phone collection, and signup/exam links work.
5. Review the static-bank validator and add missing test coverage.
6. Review the exam/variant taxonomy and flag any unsupported or misleading public label.
7. Inspect the practice save path and prove the exact failure mode with tests; do not write to production Supabase.
8. Review RLS/data-boundary assumptions and produce a migration plan only; no production SQL.
9. Return a concise report with commit SHA, changed files, exact command results, preview URL/status, unresolved blockers and zero-cost confirmation.

## 5. Release gates

Do not merge or promote this work until all of the following are true:

- Final feature-branch head passes tests, lint, typecheck and production build.
- Vercel preview for the exact final head reaches READY.
- Public access and responsive smoke are verified in a clean browser.
- Pricing and exam readiness claims are accurate.
- Question banks pass structural validation and content review.
- Every student attempt is associated with a validated exam goal and explicit question mapping.
- Online, offline, retry, duplicate submission and refresh flows are verified.
- RLS and server actions prevent cross-student and cross-exam reads/writes.
- No production data/schema, billing or paid infrastructure has been changed without explicit approval.

**Current status:** not student-launch-ready. The immediate priority is trustworthy content identity and goal-scoped persistence, not adding more features or more portals.
