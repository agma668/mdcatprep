# APEX PAKISTAN / MED PREP — COMPLETE SYSTEM SPECIFICATION & ONBOARDING GUIDE

> **MANDATORY READING FOR ANY AI AGENT OR DEVELOPER JOINING THIS REPO.**  
> Read this file at the start of your session before touching code or content. It contains the exact business mission, exam taxonomies, code architecture, data repositories, hard rules, and ongoing roadmap for the platform.

---

## 1. Executive Summary & Brand Mission

* **Platform Name:** Apex Pakistan (formerly MED Prep / mdcatprep)
* **Live Deployment:** Deployed to Vercel via GitHub `main` branch (`https://mdcatprep-eight.vercel.app` / custom domain pending).
* **Primary Mission:** Build the undisputed national monopoly education and entrance-exam prep platform in Pakistan across medical, military, engineering, and undergraduate admissions.
* **Launch Access Model (current decision):** The launch may initially be free to build student adoption, but access must be pricing-ready and must not be promised free forever. Future access is granted per exam Prep Space or an explicitly named bundle. See `PRODUCT-ARCHITECTURE-DECISION.md`; it supersedes older commercial assumptions in this file.
* **Core Value Proposition:**
  1. Replaces expensive physical academies (KIPS, STEP, Stars charging Rs. 30k–70k).
  2. Complete, honest, exam-accurate question banks with pedagogical rationales.
  3. Tailored student portals per exam track so students never get confused.
  4. Active recall flashcards, protected master concept notes, mistake notebooks, and timed national mock tests.

---

## 2. Competitive Exam Verticals Covered

The platform is divided into 5 core academic and competitive tracks, coordinated by `lib/exams-config.ts`:

### A. Medical Entrance (The Flagship)
* **Exams:** PMDC MDCAT (UHS Punjab, SZABMU Islamabad, KMU KP, DUHS Sindh, BUMHS Balochistan), NUMS MDCAT & Army Medical College.
* **Subjects:** Biology (Cell, Bioenergetics, Genetics, Physiology), Chemistry (Physical, Inorganic, Organic), Physics, English, and Logical Reasoning.
* **Differentiator:** NUMS Paper-II (50-MCQ Psychological Test & Aptitude Bank).

### B. HEC USAT (Undergraduate Studies Admission Test)
* **Exams:** Mandatory HEC USAT-M (Pre-Medical), USAT-E (Pre-Engineering), and USAT-CS (Computer Science).
* **Subjects:** Quantitative Reasoning (Arithmetic, Algebra, Geometry, Probabilities), Verbal Reasoning (Analogies, Antonyms, Synonyms, Sentence Completion), and Pre-Medical/Pre-Engineering Sciences.
* **Routes:** Dedicated interactive practice engine at `/usat/practice` and portal at `/portal/usat`.

### C. Military & Armed Forces (PMA Long Course & ISSB)
* **Exams:** Pakistan Military Academy (PMA) Long Course Computerized Initial Test & ISSB Intelligence screening.
* **Subjects:**
  - **Verbal Intelligence:** Number series, letter series, coding/decoding, analogies, blood relations, direction sense.
  - **Non-Verbal Intelligence:** Visual matrix patterns, abstract reasoning.
  - **Academic Section:** Basic Math, English Grammar, General Knowledge, Pakistan Affairs, Islamic Studies.
* **Portal:** `/portal/pma`.

### D. Engineering & IT (NUST, GIKI, LUMS)
* **Exams:** NUST NET (Engineering & Computing), GIKI Entrance Exam, LUMS (SBASSE & SDSB).
* **Subjects:** Advanced Calculus & Algebra, Engineering Physics, Chemistry / Computer Science, English & Intelligence.
* **Portal:** `/portal/nust`.

### E. MBBS MedSchool Clinical Notes
* **Target Audience:** 1st through 5th-year MBBS medical students in Pakistan.
* **Subjects:** Gross Anatomy & Neuroanatomy, Medical Physiology, Biochemistry, General & Special Pathology, Pharmacology.
* **Portal:** `/portal/mbbs`.

---

## 3. Technology Stack & Technical Architecture

* **Framework:** Next.js 16.2.10 (App Router) running with Turbopack.
* **Language & Typing:** TypeScript (Strict mode, zero TypeScript errors permitted).
* **Styling & UI:** Tailwind CSS, Lucide React icons, dark-navy medical glassmorphism aesthetic (`app/globals.css`).
* **Database & Auth:** Supabase (PostgreSQL with Row Level Security, Edge Auth, service-role admin utilities).
* **Build & Deploy Pipeline:**
  - **Production Branch:** `main` (auto-deploys to Vercel on push).
  - Note: `master` and `main` are kept in sync; production deploys track `origin/main`.
* **State & Caching:** Next.js Incremental Static Regeneration (ISR) and Server-Side Generation (`SSG`) with dynamic parameters for portals, topicals, and past papers.

---

## 4. Codebase Navigation & Key Files Directory

### A. Central Exam Config & Global Switcher
* `lib/exams-config.ts`: Single source of truth defining all 5 exam categories, syllabi, color tokens, and feature flags.
* `components/exams/ExamHubSelector.tsx`: Grid component showing all exam tracks. Mounted on `/` (landing) and `/exams`.
* `components/dashboard/ExamPortalSwitcher.tsx`: Interactive dropdown mounted in the dashboard header allowing logged-in students to toggle between exam portals.
* `components/exams/ApexGlobalSearch.tsx`: Instant topic/exam search bar.

### B. Question Banks & Data Stores (Current Ground Truth)
* `lib/biology-questions.ts`, `lib/chemistry-questions.ts`, `lib/physics-questions.ts`, `lib/english-questions.ts`: MDCAT science and English repositories (894 bank questions + 3,722 topicals).
* `lib/usat-questions.ts` & `lib/usat-comprehensive-bank.ts`: HEC USAT-M elite bank (417 questions: Quantitative, Verbal, Biology, Chemistry, Physics) with Bloom's taxonomy rationales.
* `lib/pma-questions.ts`: PMA Verbal Intelligence & Initial Academic bank (41 questions).
* `lib/nust-questions.ts`: NUST NET Mathematics, Physics, Chemistry, and English bank (40 questions, scaling for November NET-1).
* `lib/past-papers.ts`: Registry of official Pakistani past papers (25 papers across UHS, NUMS, SZABMU, KMU, DUHS, BUMHS).

### C. Public & Student Portal Routes
* `app/page.tsx`: Main landing page with Hero, Social Proof Bar, Features, Exam Hub Selector, and FAQ.
* `app/exams/page.tsx`: Unified All-Exams Portal Hub.
* `app/portal/[exam]/page.tsx`: Dynamic exam track overview with syllabus modules, resource links, and mock test triggers.
* `app/usat/practice/page.tsx`: Interactive USAT-M practice drill app with instant feedback and pedagogical explanations.
* `app/nust/practice/page.tsx`: Interactive NUST NET/GIKI/LUMS practice drill app.
* `app/pma/practice/page.tsx`: Interactive PMA Verbal Intelligence & Academic practice drill.
* `app/signup/SignupForm.tsx`: Sign-up form with grouped target exam selection (`exam_target`).
* `app/dashboard/page.tsx`: Student dashboard overview displaying accuracy, streaks, daily goals, and `ExamPortalSwitcher`.
* `app/dashboard/practice/`: Chapter-wise topic drill navigation.
* `app/dashboard/notes/master-reader/`: Protected medical master notes white-paper reader with watermark and anti-print deterrence.

---

## 5. Non-Negotiable Operating Rules (The Founders' Charter)

1. **Honesty is the Product:**
   - NEVER fabricate mock stats, student counts, test dates, or marks.
   - Sourced past papers must carry honest provenance badges (`official`, `reconstructed`, `memory-based`).
   - If a feature is not live yet, state "not live yet".
2. **Strict Exclusion Rule:**
   - **NO Aga Khan University (AKU) material anywhere, ever.** No AKU names, question sets, past papers, or references. All other universities (UHS, NUMS, NUST, GIKI, LUMS, HEC) are fully permitted.
3. **Copyright & Original Content:**
   - Question banks must be original PMDC/HEC-aligned exam-style writing or sourced from public official papers.
   - Do NOT re-host commercial pirated academy book scans (KIPS, Prep Titans).
4. **Git Hygiene in Shared Working Tree:**
   - Multiple agents work on this repository. **NEVER use `git add .` or `git commit -a`.**
   - Stage explicit file paths only (`git add path/to/file.ts`).
   - Verify every change using the Gate Ladder before pushing.

---

## 6. Commercial Architecture & Monetization Blueprint (UPDATED 2026-11-08)

**This section supersedes the older free-forever, freemium-feature and fixed-price package proposals previously recorded here.** The authoritative decision is in `PRODUCT-ARCHITECTURE-DECISION.md`.

### A. Launch and future access

- The initial launch may be free, including a time-limited or policy-defined acquisition period.
- Do not promise that every exam, feature or Prep Space will remain free forever.
- Do not hardcode access as permanently free. Model explicit access grants so the launch policy can change without redesigning accounts.
- Public academy discovery, exam information and account creation should remain available. Clearly disclose what preparation content is included, locked, in beta or coming soon.

### B. Exam-scoped entitlements

- Access is enforced server-side and scoped to a stable exam/Prep Space ID and product tier.
- Purchasing MDCAT unlocks MDCAT only. It does not automatically unlock PMA, CSS, IELTS, NUST or every other exam.
- A named bundle may grant several exams only when those exams are explicitly listed in the bundle.
- Trials, free samples, scholarships, sponsored access, staff/test access and launch grants must be explicit policies or grant types.
- Store entitlement status, start/end dates, source/order reference, and revocation/refund state in an auditable model.
- Enforce access on server-rendered content, server actions, APIs, downloads, attempts and progress writes. Hiding a card in the UI is not authorization.
- The current profile approval status is a global account-access gate; it is not a purchase entitlement and must not be repurposed as one.

### C. Payment decisions are not approved yet

- No payment provider, final price, payment schedule, tax treatment, refund terms or checkout flow is approved by this specification.
- Research Pakistani payment options and compliance requirements separately when the entitlement boundary is designed and the founder explicitly authorizes payment planning.
- Do not implement payment processing or change billing settings as part of the architecture audit.

### D. Required engineering order

1. Stable Exam Registry and Preparation Blueprints.
2. Server-enforced exam ownership for content and exam-scoped student progress.
3. Compatibility plan for existing single exam_target profiles and historical attempts.
4. Tests proving one exam grant cannot access another exam's protected content or write cross-exam progress.
5. Only then implement the approved launch policy and any future paid entitlements.

## 7. The Developer Gate Ladder

Before marking any task complete or committing:
1. **Type Check:** `npx tsc --noEmit` must pass with 0 errors.
2. **Lint Check:** Ensure no syntax or import regressions on touched files.
3. **Build Verification:** `npm run build` must compile 100% of routes (84+ static & dynamic routes).
4. **Git Deploy:** Push verified commits to `origin/main` (and sync `master`).

---

## 8. Phased Roadmap & Step Checklist

- [x] **USAT Question Bank Volume:** Scaled `lib/usat-comprehensive-bank.ts` to 152 questions with Bloom's rationales.
- [x] **NUST Practice Engine:** Shipped interactive test player at `/nust/practice` with subject filtering.
- [x] **NUST NET-1 Bank Expansion:** Bank at 81 high-yield questions (Math 28 · Physics 24 · Chemistry 17 · English 12), plus the NET-Engineering timed mock at NUST's official Math 50% · Physics 30% · English 20% weighting (200 MCQs / 180 min paper, scaled to the bank at 0.9 min per MCQ; no negative marking) — next wave grows the bank toward the real paper's 200 MCQs.
- [ ] **PMA Non-Verbal Matrix:** Add visual pattern recognition items to `lib/pma-questions.ts`.
- [x] **HEC Balochistan/FATA Aptitude Bank:** Dedicated scholarship bank shipped at 212 questions (V78/Q62/B30/C21/P21) from the phase-2/3 papers, with the 100-MCQ / 100-min USAT-M mock and chapter-style drill navigation.
- [ ] **Medical Repeater Funnel:** Aggregate calculator (10/40/50 formula) + post-result diagnostic path.
- [ ] **Local Payment Gateway Integration:** Implement Raast QR / EasyPaisa / JazzCash manual verification flow behind admin flag.


## Commercial architecture supersession note — 2026-11-08

Older statements in this document describing “100% Free”, “Free forever”, a permanent free-feature split, or fixed pass prices are historical proposals only. They are not current policy and must not be copied into public product copy. The approved model is one account with multiple exam-specific Prep Spaces and explicit server-enforced entitlements scoped to each exam or named bundle. The current public code still contains free-forever/no-expiry claims across homepage, signup, portal, FAQ, notes/resources and /llms.txt; the pricing page also presents Rs. 0 lifetime/all-access passes with a client-only fake activation state. These are identified audit issues, not approved policy.


## 2026-11-28 — Question-bank refinement preservation rule

Founder instruction: refine and sort the existing question banks; do **not** replace them with AI-generated questions. Preserve raw sources and original wording/options/keys. First produce read-only inventories and dry-run reports; map each question to official subject/chapter/topic; detect exact duplicates using normalized stem + full option set + correct-answer option text; keep near-duplicates for human review; preserve repeated paper occurrences and provenance. Flag malformed/incomplete items rather than deleting them or guessing answers. No bulk writes, ingestion, deduplication deletion or production seeding before founder review. See [QUESTION-BANK-REFINEMENT.md](QUESTION-BANK-REFINEMENT.md).

Important existing-script warning: `scripts/ingest-topicals-v2.mjs` writes directly to `lib/topicals-bank.ts`, has no dry-run mode and deduplicates by stem alone. Do not run it for this preservation-first task.


First-pass source inspection: [MDCAT-QUESTION-BANK-PILOT-AUDIT.md](MDCAT-QUESTION-BANK-PILOT-AUDIT.md). The combined source contains 3,594 parsed markers (Biology 1,439; Chemistry 939; Physics 1,216), with 50 existing chapter headings. Only 1,573 records currently parse with four labelled options; 2,021 require format/content review. No questions were deleted or rewritten. Continue with chapter-file reconciliation and taxonomy mapping.


Biology pilot update: structured MCQUniverse Biology files contain 1,441 records; all parse with four options, a valid answer letter and explanation, and no exact duplicate clusters within those two files. Compared with combined Biology source, 52/54 stem differences remain to reconcile. Rights/permission for MCQUniverse-sourced material is unverified; do not publish commercially until cleared. Full detail: [MDCAT-QUESTION-BANK-PILOT-AUDIT.md](MDCAT-QUESTION-BANK-PILOT-AUDIT.md).


## 2026-11-28 — Permanent question-content visibility and rights policy

This policy governs every public question, explanation, note, flashcard, mock, export, API response, static bundle and SEO-rendered page. It supersedes any older pipeline comment or assumption that de-branding or personal-use extraction makes academy-derived material suitable for public distribution.

1. **Visibility is an access-control boundary.** Only rows individually reviewed and approved for public release may be served to anonymous visitors. A pipeline `visibility: public` label is a candidate classification, not proof of ownership, permission, licence or publication rights. Unknown or disputed provenance defaults to private/withheld.
2. **Private content stays private through the entire learning graph.** Explanations, summaries, notes, flashcards, hints, answer rationales, mock items, embeddings, exports and other derivatives inherit the most restrictive visibility of every source they depend on. A derivative of private or mixed-source content is private unless independently rewritten as genuinely original work from a rights-clear syllabus/official source and reviewed.
3. **Public and owner-only pools are separate.** Public delivery is filtered server-side and build-time; never rely on client-side hiding. Private material may be available only to the founder's specifically verified account(s) through a server-side allowlist/authorization check. Do not hardcode an unverified email, expose the private pool in public JS/static bundles, or treat a generic authenticated account as owner access. If identity/configuration is not verified, fail closed.
4. **Official-paper evidence is item-level.** A paper can be labelled official only when the source PDF itself identifies the examining body, year and paper/code (where applicable), and the item-to-paper mapping is defensible. Retain the source URL/file reference, key provenance and retrieval/review date. Provide a contact/correction/takedown path. Reposts or third-party compilations do not become official merely because a filename says so. Publication permission/terms must still be checked; official origin is not an automatic zero-risk licence.
5. **No textbook or academy copying.** Do not OCR or republish commercial textbook/academy content without explicit rights. Removing names, logos, watermarks or branding does not cure derivative copying. Do not paraphrase academy questions to evade this rule. New questions must be independently authored from a rights-clear official syllabus or source, not transformed versions of protected questions.
6. **Counts and claims follow the approved public pool.** Public counts must be computed only from the verified public release set actually delivered to anonymous users. Never substitute total classified, private, import-ready, keyed or locally stored counts. Remove unsupported `COMMUNITY_BASELINE`, `ANALYSIS_CORPUS` and non-profit/community claims unless independently substantiated and approved. Keep question count distinct from student/activity counts.
7. **No destructive cleanup before review.** Preserve originals and provenance. Use read-only inventories and dry-run reports first; quarantine questionable items rather than deleting, rewriting or guessing. Any publication/import change requires a reviewed manifest and explicit approval.

### P0 implementation and audit sequence
- [ ] Inventory every public delivery path: API, bundled TypeScript/JS, static generation, topical routes, mocks, search/indexing, exports and derivatives. Confirm anonymous users cannot retrieve private rows or answer keys before submission.
- [ ] Replace the caller-controlled question API status filter with an authenticated/authorized server-side policy; public responses must contain only approved public content and no answer key before submission. Owner-only access must use a verified server-side allowlist. Add anonymous, ordinary-user, owner and unauthorized-status regression tests.
- [ ] Audit the complete candidate public set source-by-source and item-by-item. Record source file, original provider/creator, rights basis, paper identity, answer/key evidence, OCR/reconstruction status, derivative links and disposition: APPROVED_PUBLIC / PRIVATE_OWNER_ONLY / HOLD_FOR_RIGHTS / HOLD_FOR_QUALITY / REJECTED_DUPLICATE (without deleting the original).
- [ ] Verify the current manifest and counts against the exact generated data snapshot. Conflicting snapshots must remain explicitly unresolved: the user-supplied 2026-11-23 README figures (16,272 total; 2,393 public; 13,879 private; 3,398 import-ready; 1,981 official-paper answers; 12,417 unresolved) differ from tracked board/log snapshots (16,258 total and 11,152 private in one earlier report; another earlier build reported 13,545). Do not choose or publish a count until the actual manifest and source files are available and reconciled.
- [ ] Keep private corpus files out of public Git history, static assets and client bundles. Confirm repository ignore/tracking state and production artifact contents before launch.
- [ ] Remove unsupported public stats/claims and recalculate homepage, SEO metadata, sitemap and feature copy only after the public manifest is approved.
- [ ] Record a source-level decision and takedown contact for every official paper and public-source collection.

**Evidence limitation at recording time (2026-11-28):** `data/MCQS_FINAL/README.md`, `data/MCQS_FINAL/` and `data/MCQS/_pipeline/build_final.mjs` are not present on the tracked `main` branch (GitHub returned 404); the board describes the data as untracked/local. Therefore the 2,393 candidate rows cannot yet be inspected source-by-source from this repository connection. Do not mark the rights audit complete until the exact README, index/manifest, source-level files and source references are supplied or safely made available for read-only inspection.


## 2026-11-28 — Founder directive: refine the full 13K+ corpus into topicals

- [ ] Reconcile the full 13K+ source corpus into the public topical bank using the preservation-first pipeline in [docs/TOPICALS-13K-REFINEMENT.md](docs/TOPICALS-13K-REFINEMENT.md).
- [ ] Freeze and inventory every source; parse every question occurrence losslessly; assign stable source IDs and preserve provenance.
- [ ] Map every question to subject → PM&DC chapter → topic; quarantine uncertain mappings instead of guessing.
- [ ] Detect exact duplicates using normalized stem + full option set + correct-answer evidence; retain every occurrence/provenance. Flag near-duplicates and conflicting keys for review.
- [ ] Audit structure, explanations, diagrams, OCR and answer-key integrity; never silently repair or discard malformed items.
- [ ] Apply item/source rights and public/private visibility separately. Do not move the private 13,879-row candidate corpus into public topicals without source-level rights clearance and an approved public manifest.
- [ ] Replace the unsafe stem-only ingest path only after the read-only reports and release manifest are reviewed. Do not run ingest-topicals-v2.mjs as-is.

**Current blocker:** the tracked repository records conflicting corpus totals (including 16,272 total / 13,879 private in a 2026-11-23 snapshot), while the underlying data/MCQS_FINAL corpus and its manifest are not present on tracked main. The exact 13K+ records therefore cannot yet be inspected or classified through the connected repository. Do not claim the full corpus is sorted until the actual source files are available and every occurrence is reconciled.


### Taxonomy progress — 2026-11-28

- [x] Compare the existing runtime taxonomy with the repository's PM&DC 2025 syllabus map.
- [x] Add missing official chapter destinations without deleting or renaming existing topic keys.
- [x] Create/update a machine-readable crosswalk for all 50 source chapter headings.
- [x] Validate that every non-empty crosswalk destination exists in `lib/mdcat-topics.ts` (zero missing destinations).
- [x] Apply deterministic chapter-level crosswalk rows to individual question occurrences; keep REVIEW/HOLD rows unresolved (2026-11-28: 2,564 / 949 / 81 → **2026-12-10 registry refresh: 3,087 map / 426 review / 81 hold**, 0 missing).
- [x] Assign the sole canonical leaf topic for deterministic chapter mappings: **3,087** records now have chapter + sole-leaf topic labels (`topic_classified` = 3,087). This is a conservative chapter-derived assignment, not semantic subtopic classification.
- [x] Reconcile the tracked source against the current runtime Topicals bank; record exact full-record matches, same-stem conflicts, unique MCQ candidates and non-question contamination.
- [ ] Review the 58 same-stem/different-record candidates and 19 structurally complete MCQs not already in runtime Topicals; check rights and QA before any import.
- [ ] Add regression tests for taxonomy integrity and occurrence-to-topic coverage.

**Scope note:** The tracked 3,594-occurrence source now has conservative chapter/topic metadata where the crosswalk is deterministic. It is not yet a complete semantic subtopic classification, answer verification, rights clearance, or approved import. The unavailable 13K+ corpus remains a separate blocker.


### Tracked 3,594-question source inventory — 2026-11-28

- [x] Parse the tracked `knowledge-base/questions/MDCAT_Practice_Questions.md` read-only and create stable occurrence references using source path + source line.
- [x] Reconcile declared subject/chapter totals: **3,594 / 3,594** question markers found; Biology **1,439**, Chemistry **939**, Physics **1,216**; all **50** chapter-declared counts match the actual parsed question markers.
- [x] Add `scripts/audit-mdcat-practice-bank.mjs` and metadata-only output `data/question-bank/audits/mdcat-practice-bank-inventory.json`. It preserves original source content and emits no stems/options/answers into the audit inventory.
- [x] Add `data/question-bank/syllabus-versions.json`: PMDC 2025 is a provisional current reference; PMDC 2027 is explicitly pending official publication. Never silently overwrite 2025 mappings when 2027 arrives.
- [x] Review structural exceptions and apply conservative chapter/topic labels where unambiguous; no academic answer correctness is claimed.

**Structural inventory:** 1,566 four-option records with exactly one marked option are structural candidates for further review; 7 four-option records have no marked option; 1,980 have answer text but no option rows; 16 have one option, 10 have two, and 15 have three. All 3,594 have an `Answer:` line, but answer text may be explanatory and is not proof of a valid key. No malformed record is deleted or silently repaired.

**Syllabus caveat:** the source labels and provisional crosswalk are not a promise that PMDC 2025 will remain the MDCAT 2027 syllabus. Reconcile against the official 2027 document when published and preserve both versions.


**Chapter/topic application — 2026-11-28:** Applied the 50-row crosswalk to all 3,594 occurrences. **2,564** map deterministically to a chapter and its sole canonical leaf topic; **949** remain REVIEW; **81** remain HOLD. These topic labels are inherited from single-topic chapter mappings, not semantic subtopic classification. No stem, option, answer or explanation was changed.

**Existing-bank reconciliation — 2026-11-28:** Compared the source against 3,721 existing runtime Topicals rows. Results: **1,549** exact normalized stem overlaps; **1,485** exact full-record matches (stem + ordered A-D options + marked answer); **58** same-stem/different-record candidates needing review; **19** structurally complete four-option/one-mark candidates with no exact stem match in the existing bank. Also flagged **17** promotional/navigation strings masquerading as question stems and **9** duplicate-stem groups (18 occurrences) after excluding those strings. These are review signals, not deletion instructions. See `data/question-bank/audits/mdcat-existing-bank-reconciliation.json`.

**Runtime integration caveat:** `lib/topicals-bank.ts` currently stores chapter but has no `topic` field, and `lib/topicals.ts` groups public pages by chapter. The audit metadata does not yet create topic-level website navigation or import questions. Add that only after rights, QA, and review gates are complete.

### Item-level PMDC-2025 sorting proposals & topical unit-map truth — 2026-12-10 (turn 2)

- [x] Unified taxonomy seam in `lib/mdcat-topics.ts`: C-01 sole leaf `Fundamental Concepts of Chemistry`, pre-2025 `States of Matter` kept separate (17 HW gas/phase stems), Eng `Vocabulary` → E-02 `combined`; `TopicDrill`, registry builder, crosswalk auditor and reconciler share the placement/leaf helpers. Canonical `tracked-*` refreshed (1,834 deltas; 33,860 proposals; 143 SHAs unchanged); `pmdc-curriculum.test.ts` **7/7**.
- [x] Read-only item sorter (`lib/pmdc-item-sort.ts` **4/4** + `scripts/propose-pmdc-item-units.mjs` + freshness test **1/1**, wired into `npm test`) over **23,828** items → canonical `data/question-bank/audits/{pmdc-item-sort-proposals.jsonl,pmdc-item-sort-summary.json,pmdc-unit-coverage-gaps.md}`: 13,192 `chapter_label`, 432 `leaf_label`, 3,898 `text_tfidf_proposal`, 4,656 `abstain_low_signal`, 601 `abstain_unreliable_unit`, 283 `legacy_out_of_scope`, 717 `scope_pending_pdf`, 47 non-question, 2 cross-source transfers. Anti-leakage connected-component holdout + per-unit unreliable/provisional gates + `minScoreFloor: 0.05`; held-out kept accuracy **87.25% Bio / 85.55% Chem / 85.00% Phys** at **52.11% / 53.35% / 51.87% kept coverage** (all targets met). External donors separated from `runtimeMap`; B-13 & P-02 auxiliary train-only profiles no longer falsely suppressed (112/115 and 302/365 broad rows proposed at `low`).
- [x] Public `/topicals` complete 52-science-unit map (`unitCoverage`: Bio 14 exact / 1 broad / 1 notes-only; Chem 12 / 1 / 7; Phys 7 / 3 / 6), `review` chapter metadata + separated lateral nav, `TopicalDrill` neutral unkeyed picks + `All/Keyed` & `10/25/All` bank-order runs with honest run-vs-chapter results, dashboard `TopicDrill` honest unit/grouping subtitles, `/practice/session` `HEC USAT-M · BFAP Pre-Medical` fallback chip.
- [ ] Human review queue (nothing promoted): 3,898 TF-IDF proposals, 6 runtime-vs-external unit disagreements, 16 donor-unit-conflict rows, 49 same-set key mismatches, 75 diagnostic text anomalies, unreliable-unit abstentions (incl. P-14 0/82, C-07).
- [ ] True supply gaps requiring founder-approved content, not relabelling: **P-01 & P-12 zero labelled supply anywhere**; 8 optionless-stem-only units (C-03, C-05, C-12, C-18..20, P-13, P-15); 4 rights-held option-supply units (B-12, C-07, P-08, P-16); C-13 broad-only (57/448 proposed); 9 Eng/LR units awaiting verbatim PDF headings.

### Cross-exam chapter engine, durable Start/Resume, `/practice` & `/syllabus/readiness` — 2026-12-10 (turn 4)

- [x] Official NUMS-2026 TOS transcribed & SHA-pinned (`data/question-bank/nums-2026-content-areas.json`, `lib/exam-overlap.ts`): 51 areas → 48 rows (NE-03–05 under NE-02); PMDC-only `B-16, C-20, P-01(prereq), P-05, P-12, E-03, LR-01..06` excluded from NUMS Paper-I; Paper-II officially blank content page (3 orientation items only).
- [x] `lib/exam-chapters{,-core}.ts` own-first + shared-core runs with option-carried twin guard: MDCAT **1,102** (927 own + 175 shared; 53/61 PMDC units with originals), NUMS **798 shared** (42/48 rows; 6 empty), HEC Pre-Med **1,123** (414 own + 709 shared; Quant/Verbal in `bfap-group:` sections). NUMS-2025 recall (80; 6 key disagreements) & 60 HEC scan transcriptions kept separate.
- [x] Durable on-device resume (`lib/chapter-resume{,-core}.ts`, v1 fingerprint/total sanitised, MRU-60, cross-tab `useSyncExternalStore`): plain reload & `?start=1` gate non-destructively when answers exist (fixed both `startFresh` bypass and own-first-save self-gate bugs found in smoke); `?resume=1` survives tab close; explicit reset clears; full runs show next-chapter CTA; invalid/empty runs stop honestly.
- [x] Shared `ExamChapterBrowser` on new public **`/practice`** + rewritten **`/dashboard/practice`**; Flashcards Test → Subject → Chapter grouping (`lib/flashcards/deck-chapters.ts`: MDCAT 14/337, NUMS 13/313 with partial-fit & hold-back reasons, HEC Pre-Med 16/409) incl. `?exam=usat|hec-pre-med` alias fix.
- [x] `lib/exam-readiness.ts` single builder → public **`/syllabus/readiness`** (`#mdcat` `#nums` `#hec-pre-med`/`#bfap`, all 61 PMDC units, Dataset JSON-LD) + `data/question-bank/readiness-report.json`; `readiness:check` + `freshness:check` (`scripts/content-freshness-check.mjs`) wired into `quality.yml` and new weekly read-only `content-freshness.yml`; `/syllabus/nums` & `EXAM-READINESS-MATRIX.md` reconciled (`2026-12-10`).
- [x] Step G: **40** item-specific P-01/P-12 distractor autopsies (`lib/physics-gap-autopsies.ts`; total **42**) validated by `lib/distractor-autopsies.test.ts` and live `Trap Reasons` smoke.
- [x] Fixed `/practice/session` light-mode white-on-ivory `glass-tile-glow` contrast via `dark-surface` (gate title ≥7:1 asserted); hid Feedback FAB below `md` on `/practice/session` (StudyTools dock + Next clear); `lib/exam-tools.ts` `usat` label → `HEC Pre-Medical`.
- [x] Gates: `tsc` 0 · `lint` 0 errors · `npm test` **202/202** · content/freshness/readiness/reconciler/sorter/runner `--check` all 0 · offline `next build --webpack` **130/130** · sitemap **101** (`/practice/session` disallowed) · Chromium **`SMOKE_T4_ALL_OK checks=131`** (1440/390/360, 0 overflow, 0 non-env errors). Zero DB writes / migrations / deploys.
- [ ] Remaining pre-launch: approved-account dashboard/flashcards visual & cross-device sync pass; MDCAT-first originals for 8 zero-original PMDC units + human sort/key-conflict adjudication; MCQUniverse / Haziq-ARK rights; verbatim PMDC PDF for 9 Eng/LR headings + P-01/P-12 public supply; official 180-MCQ PMDC mock + reviewed `public.questions` ingestion; 10/10 release gate + founder approval before domain/Vercel cut-over.

### HEC Pre-Medical reclassification, bundled quiz fallback & gated content queue — 2026-12-10 (turn 3)

- [x] BFAP Pre-Medical (`hec-bfap-scholarship-pre-medical`, stable slug `hec-bfap-scholarship`) moved to **Medical** across registry, `/exams` (417 count moved off standard `hec-usat`), admin inventory, `/portal/usat`, `/start/usat`, `/usat/practice`, `/notes/usat-m` and `/flashcards`. Standard `hec-usat` is now an honest `coming_soon` guide card (`capabilities: []` → `/notes/usat-m`): officially USAT-M = 75 MCQs / 100 min + 2 essays / 40 min vs BFAP Pre-Medical Batch-IV = 100 MCQs / 100 min, 50% pass, no essays — our two cards had pointed at one BFAP bank. Applied DB seed & prod DB untouched.
- [x] `/usat/practice` untimed Previous/Next deadlock fixed; `Untimed / 60s · exam pace / 20s · speed sprint` selector + light-safe verdict colours + 44px targets. `/start/nums` drops "released papers" phrasing; `/portal/nust` drops bogus NET-Engineering Chemistry subject; `/flashcards` fixes visible `409cards` JSX join + tokenises study-card neutrals.
- [x] Signed-in `/dashboard/practice/quiz` falls back to complete keyed bundled rows (`lib/bundled-practice{,-core}.ts`, 4/4 tests) only when canonical `fetchAdaptiveQuestions` returns 0, recording via `recordBundledAnswer(key, text, …)` with honest pending-sync banner (no non-UUID `recordAnswer` calls).
- [x] Repeatable content queue `data/question-bank/content-queue.json` + `scripts/content-batch-runner.mjs` (`npm run content:next` / `content:verify`) + deterministic `content-batch-report.json` + `data/flashcards/deck-provenance.json` + 5/5 tests (incl. negative gates for unkeyed/`hecsch-*` citations, key imbalance, crosswalk mismatch, near-dup stems/prompts, third-party sources, deep auto-notes).
- [x] Shipped `t3-phys-p01-p12`: **40** original no-calculator MCQs (20 P-01 + 20 P-12; 5A/5B/5C/5D each) in `lib/physics-gap-questions.ts` → `MDCAT_QUESTIONS` **929** (0 existing edits). Reconciler **33,900** proposals / **143** SHAs; sorter **23,868** items / **18** SHAs; P-01 & P-12 now `first_party_signed_in_only` (`zero_labelled_supply` = 0; public topicals still 0). Held-out all `targetMet: true` (Bio 52.11%/87.25%, Chem 53.35%/85.55%, Phys 49.30%/85.14%); P-12 provisional 3/4, **P-01 provisional 0/4 holdout recall → expand donor variety next**.
- [x] Shipped `t3-flashcards-core`: **66** cards / 3 decks (`physics-vectors-ac` 24, `bio-bioenergetics-immunity` 24 shared MDCAT/NUMS, `hec-pre-med-chem` 18 BFAP) → **16 decks / 409 cards** (49 keyed-bank-derived + 17 verified concept). `content/` regenerated (168 files); per-folder README card counts fixed (319 PMDC vs 90 HEC) + NUMS "same paper" overclaim removed.
- [x] Gates: `tsc` 0 · touched eslint **0/0** · `npm test` **179/179** · all 3 `--check` audits fresh · `next build --webpack` **128/128** · Chromium **`SMOKE_T3_ALL_OK checks=136`** (40 viewport pairs, 0 overflow, 0 non-env errors) · sitemap **99/99 200**.
- [ ] Next `content:next` order: (1) P-13 Electronics MCQs + broader P-01 donor phrasing; (2) P-14..16 atomic/nuclear deck; (3) C-03/C-05 Gases & Solids MCQs; (4) verified-key NUMS 2025 shared-FSc recall deck; (5) BFAP Pre-Medical Bio/Phys decks. Blocked externally: official current NUMS syllabus + Paper-II spec; separate mainstream 75-MCQ + essay USAT workflow; human review of 3,892 TF-IDF proposals / 6 unit disagreements / 16 donor conflicts / 35 true key conflicts; MCQUniverse rights; reviewed `public.questions` ingestion.

### Turn 12 checkpoint — complete 5-subject / 61-unit MDCAT Practice drilldown (2026-12-10)

- [x] Show explicit Biology, Chemistry, Physics, English and Logical Reasoning cards in official weight order; selecting one updates the deep link, clears filters and reveals every official row (`16/20/16/3/6 = 61`) with working Start / quick-drill / Resume actions.
- [x] Make the **61 PMDC-2025 rows (1,279 Qs)** the default syllabus spine and keep all **18 FSc/broader/legacy rows (294 Qs)** in a separately labelled disclosure; preserve the **1,573** total and NUMS/BFAP-specific taxonomies. Keep all 9 English/LR verbatim-heading-pending disclosures.
- [x] Verify PM&amp;DC still lists the 2025 curriculum used for MDCAT 2026 and no 2027 syllabus is published (checked 2026-12-10); surface that edition in Practice and `/syllabus/mdcat`. Redirect all legacy MDCAT subject URLs away from empty `public.questions`, preserve subject on session Exit, and repair stale PMDC-180/NUMS-150 mock links/copy.
- [x] Gates: **245/245** tests, TypeScript clean, ESLint **0 errors / 50 warnings**, **81/81** build, all canonical checks fresh; production **171** public Practice checks + **115** isolated-auth signed-in checks + **211** existing public checks, all **0 browser errors** at 1440/390. Rights **8 / 12,191 / 4,448**, `public.questions = 0`, 374 recovered rows and founder-go ingestion unchanged; zero external writes/pushes/deploys.

### Turn 11 checkpoint — 54 verified recall cards + multi-deck gates + honest cross-track placement (2026-12-10)
- [x] Shipped `t7-recall-decks`: **54 originals / 6 subject-clean decks** — `physics-atomic-nuclear` **20** (P-14/15/16), shared-FSc NUMS-informed **6 Biology + 5 Chemistry + 5 Physics**, and BFAP-own **12 Biology + 6 Physics** (`HEC USAT-M`). Site **16/409 → 22 decks/463 cards**; stale `chem-atom-20` queue text corrected to `chem-atom-11` deepen/omit policy.
- [x] Added 54/54 card provenance plus default-deny NUMS audit: **16** one-to-one reviewed `solved-*` anchors, all **25 `keypdf-*` overlap rows** conservatively banned, printed option/letter/stem-hash checks, independent derivations/corroboration, explicit defective-anchor holds and rewritten FSc prompts (never official-paper/key claims). PSII Mn₄Ca/P680⁺ and quantity-vs-SI-unit safeguards recorded.
- [x] Extended queue verifier for multi-deck count/prefix/subject/unit/allowlist/review gates, real UI-audience dedupe and short-stem near-copy detection. BFAP Biology/Physics show **Partial NUMS fit** scope notes and stay out of MDCAT; chapter catalog and flashcard UI now share `eligibleTracks`. Live: **MDCAT 18/373 · NUMS 19/367 (7 partial) · BFAP 22/463**. JSON-LD counts are registry-derived; readiness distinguishes **120** per-card-manifest cards from **343** older base cards.
- [x] Fixed mobile session-open scroll retention found by visual QA: study cards scroll into view below the fixed navbar and Escape/End restores the deck-grid position. Queue **21 = 19 shipped / 0 ready / 2 blocked**; library **174 files / 17,377 keys**; reconciler **34,347/158**, sorter **24,315/30**.
- [x] Gates: TypeScript clean · ESLint **0 errors / 51 warnings** · **243/243 tests** · **81/81 build** · **`SMOKE_B7_OK checks=243 decksStudied=12 browserErrors=0`** · **`SMOKE_B6_OK checks=7716 browserErrors=0`** · all canonical pipeline/readiness/freshness checks green. Rights **8 / 12,191 / 4,448**, 0 grants; zero DB/Drive writes, migrations, pushes or deploys.
- [ ] Next: register and author a fresh original-MCQ tranche for thin NUMS/BFAP supply; do not invent ready tasks under external blockers. Keep the **374** recovered revision rows separate pending item-level academic + rights clearance. Canonical ingestion remains **dry-run → isolated staging + RLS/cross-exam negative tests → PAUSE for explicit founder go**.

### Turn 10 checkpoint — Batch-6 thin-deck expansion + founder-source recovery audit (2026-12-10)
- [x] Shipped `t6-batch6-thin-decks`: **+120 originals +120 autopsies / 360 traps** — 72 MDCAT shared-science/LR (`C-07,C-17,C-19,P-04,P-11,LR-05,LR-06`), 24 BFAP FSc Monera/Animal Diversity (shared into NUMS `NB-10/NB-06`), and 24 BFAP Geometry/Work/POS/Comprehension-Idioms. Canonical queue: **21 tasks = 16 shipped (+535 MCQs,+66 cards) / 3 ready / 2 blocked**.
- [x] Fixed LR-06 first-entry-wins registry provenance, BFAP POS-before-Grammar routing and unbounded `ratio`/`age` substring misroutes; added placement-aware queue gates and negative tests. Replaced one cross-bank POS collision and clarified the rectangle-perimeter topic.
- [x] Recorded metadata-only GitHub/Drive recovery evidence in `audits/founder-source-recovery-2026-12-10.json`: **14,428** GitHub rows triaged; **205+169** revision rows structurally parsed but held for item-level academic/rights review; all **45** promotional LR items held; Haziq used only as a Mathematics concept blueprint. **0 third-party rows mounted.**
- [x] Live totals: MDCAT **1,376**, BFAP **465**, complete MDCAT+BFAP **1,841/1,841**, unique explained first-party **1,953**, autopsies **538**; playable **MDCAT 1,573 / NUMS 1,230 / BFAP 1,603**. Reconciler **34,347 / 158 SHAs**; sorter **24,315 / 30 SHAs**; library **17,377 keys**. BFAP readiness prose is now live-derived; rights remain **8 / 12,191 / 4,448**, 0 grants.
- [x] Gates: all canonical checks green · TypeScript clean · full ESLint **0 errors / 51 warnings** · **238/238 tests** · **81/81 build** · **`SMOKE_B6_OK checks=7716`** (460 visits, 240 Batch-6 viewport pairs, 362 autopsies, 53 sitemap URLs, 0 browser errors) · **`SMOKE_TOOLS_MATRIX_OK checks=388 viewports=8`** · five desktop/mobile captures visually inspected.
- [ ] Next: ship the 3 ready recall decks; deepen NUMS `NC-05/NP-12`, `NB-08/NC-13…16/NP-11` and thin BFAP FSc areas with originals. Separately complete item-level academic + rights screening before any recovered revision-bank row can be considered; possession/parsing alone is not clearance. Canonical ingestion and production push/deploy gates remain unchanged.

### Turn 9 checkpoint — Batch-5 full own-unit coverage + unobstructed responsive practice (2026-12-11)
- [x] Shipped `t5-batch5-depth`: **+48 original MCQs +48 autopsies** across `B-13,P-02,P-09,P-16` (12 each; 3A/3B/3C/3D; 2 easy/8 medium/2 hard; 0 duplicate errors/review pairs). **61/61 PMDC units and 52/52 science units now have MDCAT-own originals**; broad legacy buckets were not promoted. Corrected generated PMDC-2026 metadata to **210 minutes** with a permanent test guard.
- [x] Live totals: `MDCAT_QUESTIONS` **1,304**; complete MDCAT+BFAP **1,721/1,721**; explained first-party **1,833**; playable **MDCAT 1,477 / NUMS 1,146 / HEC Pre-Med 1,495**; **418** autopsies. Reconciler **34,275 / 157 SHAs**; sorter **24,243 / 29 SHAs**; queue **18 = 13 shipped (+415 MCQs,+66 cards) / 3 ready / 2 blocked**; rights remain **8 / 12,191 / 4,448** with 0 grants.
- [x] Rebuilt `StudyTools` as labelled in-flow tools below `xl` and a card-clearing right rail at `xl+`; aligned BFAP/PMA to `max-w-2xl`; added physical calculator keys, focus restoration and shared modal/tool keyboard isolation (`keyboard-trap.ts`); prevented background answers/Escape exits/F/R leaks; bounded Report popovers; hid Feedback below `lg` on public players; stabilized phone headers and removed 320px BFAP/PMA/chooser overflow. Isolated coloured screenshot ghosts to SwiftShader compositing; disabled-GPU captures are clean.
- [x] Gates: `tsc` 0 · full ESLint **0 errors / 51 warnings** · `npm test` **235/235** · build **81/81** · **`SMOKE_B45_OK checks=4687 batch45Questions=218 autopsiesExercised=218 sitemapUrls=53 browserErrors=0`** · **`SMOKE_TOOLS_MATRIX_OK checks=388 viewports=8`** (320–1440px incl. 1280×650). Registry/reconciler/sorter/queue/readiness/freshness green. Zero DB/Drive writes, migrations, pushes or deploys.
- [ ] Next: ship `q-mcat-atomic-nuclear-flashcards`, `q-nums-recall-verified-cards` and `q-hec-flashcards-pre-med-bio-phys`; then audit/deepen thin NUMS/BFAP original MCQ supply and continue practice UX. Canonical ingestion stays **dry-run → isolated staging + RLS/cross-exam negative tests → PAUSE for explicit founder go before production write**.

### Turn 8 checkpoint — Batch-4 own-depth + final four-unit coverage runway (2026-12-11)
- [x] Shipped `t5-batch4-depth`: **+60 original MCQs +60 autopsies** across `B-01,B-06,B-11,C-01,C-18` (12 each; 3A/3B/3C/3D; 2 easy/8 medium/2 hard; canonical and stricter within-batch duplicate errors **0**). Added a non-mutating nomenclature autopsy for shared `usat-hec3-543`.
- [x] Live totals: `MDCAT_QUESTIONS` **1,256**; complete MDCAT+BFAP **1,673/1,673**; explained first-party **1,785**; playable **MDCAT 1,429 / NUMS 1,098 / HEC Pre-Med 1,447**; **57/61** MDCAT-own units, **61/61** with originals, **4** shared-only science units; **370** autopsies. Reconciler **34,227 / 156 SHAs**; sorter **24,195 / 28 SHAs**; queue **18 = 12 shipped (+367 MCQs,+66 cards) / 4 ready / 2 blocked**.
- [x] Added first-party-only `Human Respiratory System → B-13` and `Force, Momentum and Collisions → P-02` exact leaves (registry **111 labels**) without promoting broad `Respiration` or `Force and Motion`.
- [x] Local checkpoint gates: `tsc` 0 · touched ESLint 0 · `npm test` **233/233** · registry/reconciler/sorter/queue/readiness/freshness checks green. Combined Batch-4/5 offline build + Chromium smoke still to run.
- [ ] Next content: author/mount Batch 5 (`B-13,P-02,P-09,P-16`, 12 each + autopsies) to reach **61/61 MDCAT-own**, then thin NUMS/BFAP banks + 3 flashcard tasks + high-impact practice UX. Canonical ingestion remains **dry-run → isolated staging + RLS/cross-exam negative tests → PAUSE for explicit founder go before production write**; push/PR/deploy remain separately gated.

### Turn 7 — Batch-3 own-depth + SHA-pinned 112-candidate academic triage (2026-12-11)

- [x] Shipped `t5-batch3-depth`: **60** original no-calculator MCQs + **60** autopsies across `B-14`, `C-12`, `C-13`, `C-15`, `C-16` (12 each; 3A/3B/3C/3D; `auditMcqBatch` 0 errors; 0 collapsed twins). Added dedicated exact-unit `C-13` taxonomy ownership; every target run is now **12 own + 2 shared**.
- [x] Live totals: `MDCAT_QUESTIONS` **1,196**; complete MDCAT+BFAP originals **1,613/1,613**; explained first-party **1,725**; playable **MDCAT 1,369 / NUMS 1,038 / HEC Pre-Med 1,387**; **52/61** MDCAT-own units, **61/61** with originals, **9** shared-only science units; **309** autopsies. Reconciler **34,167 / 155 SHAs**; sorter **24,135 / 27 SHAs**; queue **17 = 11 shipped (+307 MCQs,+66 cards) / 4 ready / 2 blocked**.
- [x] Reviewed all **112** founder-labelled text-placed candidates into ID+SHA-pinned `held-founder-candidate-review.json` + deterministic metadata-only corroboration JSON/Markdown (`review-held-clearance-candidates.mjs`, 3/3 tests): chapter **72/34/6** corroborated/mismatch/ambiguous; content **29/48/26/9** clean/repair/key-adjudication/malformed. **18** current-unit rows + **11** clean remaps may enter provenance attestation; **83** remain repair/adjudication/rewrite; **0** explanations ≥40 chars; **0** visibility granted.
- [x] Gates: `tsc` 0 · full ESLint **0 errors** · `npm test` **232/232** · all registry/pipeline/content/readiness/freshness/clearance/corroboration checks green · offline build **81/81** · Chromium **`SMOKE_B3_OK checks=1256`** (all 60 Batch-3 stems, keys, explanations and autopsies exercised in-browser; desktop/mobile clean). Zero DB writes/migrations/pushes/deploys.
- [ ] Founder/rights gate: obtain written per-source attestation and resolve the “mixed past-paper compilation” label contradiction before any of the 18+11 rows advances; then add explanations + autopsies and explicit manifest approval. Any row edit changes SHA-16 and reopens academic review. Never silently re-key conflicts or value-edit third-party matches into “originals.”
- [ ] Next content: Batch-4 own-depth `q-mcat-batch4-own-unit-depth-mcq` (`B-01,B-06,B-11,C-01,C-18`, 12 each + autopsies) → `P-09,P-16` → mapping decisions for `B-13` (`review/medium`) and `P-02` (broad `review/high`) → 3 flashcard tasks. Canonical ingestion remains **dry-run → isolated staging + RLS/cross-exam negative tests → PAUSE for explicit founder go before production write**; push/PR/deploy remain separately gated.

### Turn 6 / Commit E — Held-bank clearance audit + Batch-2 own-depth growth (2026-12-11)

- [x] `scripts/audit-held-rights-clearance.mjs` (+ 3/3 tests, `--check`, registered in `npm test`): read-only/metadata-only audit of all **12,191** held rows; exact stem/option-set + **number-neutral stem** (`#`-normalized digits & number-words, ≥6 content tokens) + Jaccard ≥0.80 cross-origin matching. `founder` 1,090 → **0 flag-free eligible / 112 need chapter-label corroboration only / 93 match third-party text / 885 hard-blocked** (854 paper sets, 258 unkeyed). Value-tweaked copy fixture proven blocked. Outputs `data/question-bank/audits/held-rights-clearance.{json,md}`; zero visibility grants.
- [x] Shipped `t5-batch2-depth`: **60** original MCQs + **60** autopsies (`lib/mdcat-own-depth-questions.ts`, `lib/batch2-own-depth-autopsies.ts`) into `B-12` Immunity, `P-15` Atomic Spectra, `B-07` Evolution, `P-14` Dawn of Modern Physics, `B-16` Biotechnology — 12 each, **3A/3B/3C/3D**, `auditMcqBatch` **0 errors**, 0 collapsed twins, all 60 keyed answer texts manually reviewed (fixed `bio-b12-01` key & `phy-p14-12` option placement pre-commit).
- [x] Live totals: `MDCAT_QUESTIONS` **1,136**, MDCAT+BFAP **1,553/1,553**, explained first-party **1,665**; playable **MDCAT 1,309 / NUMS 978 / HEC Pre-Med 1,327**; **47/61** MDCAT-own units, **0** zero-original, **14** shared-only science units left; autopsies **249**. Reconciler **34,107** proposals / **154** SHAs; sorter **24,075** items / **26** SHAs; queue **16 tasks: 10 shipped (+247 MCQs / +66 cards) / 4 ready / 2 blocked**.
- [x] Gates: `tsc` 0 · touched `eslint` 0 errors · `npm test` **228/228** · all content/readiness/freshness/reconciler/sorter/clearance checks pass · offline `next build --webpack` **81/81** · Chromium **`SMOKE_T5_E_OK checks=58`** (1440 & 390). Restored `node_modules` (`npm ci`) + `/tmp` font/Chromium mocks wiped by snapshot. Zero DB writes/migrations/pushes/deploys.
- [ ] Founder decision to actually publish held rows: for each genuinely self-written source label, record a written authorship attestation in `public-topicals-manifest.json` (or evidence correcting a wrong third-party tag), corroborate the **112** text-placed candidates' chapters, verify keys + add autopsies, then clear by `approvedIds`/`approvedSourceLabels`. Third-party-tagged rows stay held without publisher licence; value-editing copies is not a clearance path.
- [ ] Next: Batch-3 own-depth (`q-mcat-batch3-own-unit-depth-mcq`: `B-14`, `C-12`, `C-13`, `C-15`, `C-16` then remaining shared-only units; `B-13` `review/medium` needs leaf-mapping decision) → 3 flashcard tasks → first-party-only ingestion dry-run → isolated staging + RLS/cross-exam negative tests → **PAUSE for founder go before production write** → push/PR for Vercel preview only after full gates.

### Turn 5 — Founder-decision hardening (A–C) & Batch-1 zero-gap closure (D) — 2026-12-11

- [x] **A `ce3856c`:** `/api/questions` anon 401 / non-admin `draft|archived` 403 / invalid status 400 / verified-admin-only answer keys / `private, no-store`; offline pack capped at ≤200 explained `mdcat:` originals; removed unverified 900-student floor, 2,000-corpus and non-profit claims (211/211 tests).
- [x] **B `3a0d4e7`:** official-blueprint original mocks in `lib/exam-mock-core.ts` + `/dashboard/mock-test` (`pmdc-180` 180Q/210m 81·45·36·9·9; `nums-150` Paper-I 150Q/165m 55·40·40·15; public `/practice/sample` 10Q/12m; custom `full`/`bio-heavy`/`quick`; key + `twinSignature` dedup; no negative marking) (218/218 tests; `SMOKE_T5_AB checks=24`).
- [x] **C `45a51a1`:** default-deny `public-topicals-manifest.json` (`8 public + 12,191 rights-held [5,931 keyed] + 0 quality-held + 4,448 excluded = 16,647`), honest first-party counts, public-vs-held readiness breakdown, PMDC 210-min & NUMS 165+15m 2026 copy, rebuilt `/syllabus`, held topical slugs hard-404 (`dynamicParams = false`), `/api/questions` auth-lookup fail-closed 503, offline-sync guards, Nav/Footer/CTA cleanup + light `/syllabus` contrast fix (`SMOKE_T5_C_OK checks=48`).
- [x] **D Stage D1:** `pmdc-2025-units.json` 61 units / 109 labels (`Liquids → C-04` `map/high`; `Critical Thinking → LR-01` & `Course of Action → LR-05` `review/set/medium`); shared `lib/lr-themes.ts`; queue `placement: "national_mdcat_lr_theme"` gate + negative LR-placement tests (LR stays National-MDCAT-only, never called verbatim PMDC PDF headings).
- [x] **D Stage D2 — `t5-batch1-gaps` (+147 originals, 0 existing row edits):** Chemistry 84 (`C-03/C-04/C-05/C-07/C-17/C-19/C-20` ×12, 3A/3B/3C/3D each) in `lib/chemistry-gap-questions.ts`; Physics 60 (`P-04` ×12, `P-08` ×16, `P-11` ×12, `P-13` ×20; balanced keys) appended to `lib/physics-gap-questions.ts` (100 total); LR 3 (`lr-b1-t01-01/02` [A,C] → `LR-01`, `lr-b1-t05-01` [C] → `LR-05`) in `lib/lr-gap-questions.ts`. `MDCAT_QUESTIONS` **1,076**; bank pairs **1,493/1,493**; unique explained first-party **1,605**; playable **MDCAT 1,249 / NUMS 930 / HEC Pre-Med 1,267**; **61/61 PMDC units ≥1 playable original (0 zero-supply; 42 MDCAT-own)** and **48/48 NUMS TOS rows non-empty**.
- [x] **D autopsies 42 → 189:** `lib/batch1-gap-autopsies.ts` (147) spread into `DISTRACTOR_AUTOPSIES`; exact 3 non-key letters, unique `why` ≥25, `counter` ≥20, `rule` ≥20 across all 100 Phys-gap + 84 Chem-gap + 3 LR items.
- [x] **D Stage D3 — audit public-gate alignment:** reconciler records canonical `publicGate` alongside pre-hold `vis`/`rights` (`8 / 12,191 / 0 / 4,448`), exposing manifest-cleared vs `runtimeLabelled*` vs `runtimeRightsHeld*` per unit; sorter gates `m.public.*`, adds `m.held.*` + **Held exact** markdown column, and cross-checks both seams (**4 public + 7,609 held = 7,613 labelled = `bucketByTier`**). Transitive first-party + manifest/core files hashed: reconciler **34,047 proposals / 153 SHAs**, sorter **24,015 items / 28 SHAs**, held-out `targetMet: true` in Bio/Chem/Phys. Queue **15 tasks: 9 shipped (+187 MCQs, +66 cards) / 4 ready / 2 blocked**; `/syllabus/readiness` & `exam-readiness.ts` copy updated; out-of-season dashboard summer-camp modal default-off (`NEXT_PUBLIC_SUMMER_CAMP_ACTIVE`) with contrast + Escape fix.
- [x] **D gates:** `tsc` 0 · touched `eslint` 0 errors · `npm test` **224/224** · `content:verify` + reconciler/sorter `--check` + `readiness:check` + `freshness:check` pass · offline `next build --webpack` exit 0 · Chromium **`SMOKE_T5_D_OK checks=68`** (1440 & 390; held slug 404 & out of sitemap; 0 dead notes→topical links; 0 overflow). Zero DB writes/migrations/pushes/deploys.
- [ ] **Next (founder-ordered):** (1) first-party-only `public.questions` ingestion **dry-run** → isolated free/local staging proof + RLS & cross-exam negative tests → **PAUSE for explicit founder go before any production write**; (2) Batch-2 MDCAT-own depth for the 19 science units carried only by 1–4 shared BFAP twins (`q-mcat-batch2-own-unit-depth-mcq`: `B-12` & `P-15` first), then remaining flashcard tasks (`q-mcat-atomic-nuclear-flashcards` 20, `q-nums-recall-verified-cards` 16, `q-hec-flashcards-pre-med-bio-phys` 18); (3) push/PR for Vercel preview only after full gates; 10/10 release gate + explicit founder approval before domain/production promotion. Still open externally: human adjudication of TF-IDF proposals & 35 true candidate-vs-runtime key conflicts; third-party/founder-compilation republication rights; verbatim PMDC Eng/LR PDF transcription; NUMS Paper-II official content spec.

### PMDC-2025 unit seam & whole-corpus read-only reconciliation — 2026-12-10

- [x] Single registry `data/question-bank/pmdc-2025-units.json` (61 units: 16/20/16/3/6; 107 labels; `scripts/build-pmdc-2025-units.mjs --check`) + `lib/pmdc-curriculum.ts` (5/5 tests) + additive `lib/mdcat-topics.ts` unit metadata (hand-written orphan leaves 107 → 0). Eng/LR verbatim headings stay `scope_only_pending_pdf_transcription`; no per-unit weights asserted.
- [x] Public notes fixed: per-subject deep arrays render **16/20/16** science units (previously 0 via `startsWith(subject)`), 180-MCQ weights **81/45/36/9**, and all 52 science notes anchors resolve from topical unit badges.
- [x] Sign-safe NFKC auditor (`lib/question-bank-audit.ts`, 10/10 tests): hand-written MDCAT/USAT/NUST/PMA 0 issues; all 16,647 bundled rows: 371 report-only issues, 0 answer-key conflicts across 16,397 complete option-set clusters.
- [x] `scripts/reconcile-tracked-questions.mjs` + `scripts/reconcile-tracked-questions.test.mjs` (13/13 tests; wired into `npm test`): all 76 KB files classified, 143 watched inputs SHA-256 verified unchanged, `content/mdcat/mcqs` (13,984) ∪ `content/mdcat/past-papers` (2,663) = 16,647 with 0 missing/extra, 33,860 metadata-only proposals in `data/question-bank/audits/tracked-*`. KB↔structured: 1,323 completions / 1,016 conservative agree / 9 alnum-only / 5 minor distractor / 2 genotype-spacing / 2 true conflicts / 1,237 no twin / 345 structured-only (slot-D scrape artefact). 5 exact clusters, 342 finite near-dup pairs, 282 truncated-stem pairs (34 with page-suffixed options), 56 unique candidate↔runtime conflicts compared by correct option text (35 true disagreements).
- [x] Truthful dashboard practice copy: no "Every answer is recorded to your analytics" while `edweb` `public.questions` = 0; 417-question bank labelled HEC Balochistan & ex-FATA Scholarship — Pre-Medical (Batch-IV), not standard USAT-M; linear MDCAT run no longer called "closest to the real paper".
- [ ] Founder gates still open: MCQUniverse public rights; review of 35 true candidate-vs-runtime answer disagreements + 2 KB/structured conflicts; 58 same-stem/diff-record & 19 complete-only candidates; Eng/LR PDF transcription & public Eng/LR pools; official 180-MCQ (81/45/36/9/9) timed profile; reviewed exam/variant-mapped canonical `public.questions` ingestion; absent local `data/MCQS_FINAL` manifest needed before resolving old 13K+/16,272 corpus claims. No bank rewrite, deletion, re-key or DB write performed (only hand-written English `option_d` `'Occurence'` → `'Ocurrence'`).