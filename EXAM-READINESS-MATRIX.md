# Apex Pakistan — Exam Prep Space Readiness Matrix

**Prepared:** 2026-11-09  
**Repository:** `agma668/mdcatprep`  
**Status:** Internal planning and truthful-claims guide. Not a launch announcement.

## Status definitions

- **Available:** Current official blueprint verified, core content reviewed, student workflow works, durable goal-scoped progress is verified, and the public description matches the actual product.
- **Beta:** A useful, deliberately limited workflow exists, with its limitations visible; it is not a complete official-format preparation experience.
- **Content in progress:** Some code or bundled content exists, but core exam mapping, content, assessment rules or persistence are incomplete.
- **Coming soon:** No sufficiently verified, exam-specific learning workflow is established.
- **Not offered:** Explicitly outside the current product scope.

No Prep Space should be marked **Available** while the shared question-attempt persistence path cannot resolve bundled questions in the empty canonical Supabase question table.

## Current readiness

| Exam / goal | Evidence in repository | Main gap | Current status |
|---|---|---|---|
| PMDC MDCAT | Large bundled Biology, Chemistry, Physics and English bank; topical content; mock and practice surfaces. PMDC 2026 notice applies the 2025 syllabus and confirms a 180-MCQ structure including Logical Reasoning. | Current generic 100-question mock is not the official 180-question split and has no Logical Reasoning section. Canonical DB question rows are absent, so durable attempts/analytics are blocked. | **Beta — limited practice** |
| NUMS MDCAT | NUMS-2026 TOS, advertisement and centralised-admission notice are now transcribed (`/syllabus/nums`): Paper-I 150 MCQs (55 Bio / 40 Chem / 40 Phys / 15 Eng) in 165 min + Paper-II 50 MCQs in 15 min, no negative marking, 55% MBBS / 50% BDS pass marks, sitting held 13 Sep 2026. All 51 TOS content areas are mapped in `data/question-bank/nums-2026-content-areas.json` (48 chapter rows after merging NE-03–05 into NE-02); 42 rows are playable with 798 shared/own items; 7 PMDC-only units and National-MDCAT-only LR are excluded from NUMS runs. | 6 chapter rows still have 0 items (NC-07, NC-17, NC-19, NP-03, NP-06, NP-09). NUMS leaves the official Paper-II content page blank: only 3 situational-judgement orientation items exist (no 50-item simulation), and the TOS 5% vs 50/200 weighting inconsistency is unresolved by NUMS. No official 150+50 mock or canonical DB persistence yet. | **Beta — TOS-mapped shared/own chapter practice; 6 empty rows & Paper-II gap** |
| HEC Balochistan & Ex-FATA scholarship — Pre-Medical | Dedicated bundled question bank and 100-MCQ / 100-minute mock. The split matches HEC Batch-IV published weightages. | The located official pattern is Batch-IV (2025); a newer 2026 batch-specific blueprint was not found. Canonical DB ingestion and durable goal-scoped progress are incomplete. | **Beta — limited pattern practice** |
| Standard HEC USAT | Some broad config labels and partial shared content. | Standard USAT variants (Pre-Medical, Pre-Engineering, Arts & Humanities, Commerce, Computer Science, General Science) are not represented by a verified complete assessment workflow. The scholarship bank must not be labelled standard USAT-M. | **Coming soon** |
| NUST NET Engineering | 81-question NET-pattern bank; timed mock uses current NUST admissions-page weighting (Math 50%, Physics 30%, English 20%) and scales to the bank. | Bank is too small for a full 200-question paper simulation; no durable goal-scoped progress. The older prospectus has a different weighting and must not override the current official admissions page without a dated version decision. | **Beta — scaled practice** |
| NUST Applied Sciences / Business & Social Sciences / Architecture / Natural Sciences | Official NUST page lists distinct weightings for each variant. | No separate bank and assessment profile established for each variant. | **Coming soon** |
| GIKI Undergraduate Test | GIKI is listed in the engineering chooser and shares a NET-pattern bank. | No independent GIKI blueprint, question bank or mock verified. Shared NET content must be labelled as shared, not GIKI-specific. | **Content in progress** |
| LUMS SBASSE / LCAT | LUMS is listed in the engineering chooser and shares a NET-pattern bank. | No independent LCAT workflow or official pattern mapping verified. LUMS admissions routes should not be reduced to a universal NET-style test. | **Content in progress** |
| PMA Long Course initial test | 41-question bundled bank across Verbal, Non-Verbal and Academic; original scaled mock with clearly disclosed site pacing. | Standalone practice state is local-only; bundled question attempts cannot yet be durably recorded. Official written-test counts/timing are not published by the source reviewed. | **Beta — original practice** |
| ISSB selection preparation | Focused Verbal/Non-Verbal reasoning drill from the PMA-style bank. | Official ISSB describes a four-day, three-dimensional selection process (psychologist, GTO, Deputy President/interview). No complete selection-preparation workflow exists. | **Content in progress** |
| Pakistan Navy / PAF / AFNS | Mentioned in older broad taxonomy/configuration. | No independent verified assessment workflow or content bank established. | **Coming soon** |
| MBBS Clinical Learning | A notes surface exists. | Separate post-admission curriculum, year mapping and clinical learning workflow need their own audit. | **Content in progress** |

## Non-negotiable launch rule

A question count or attractive portal page is not enough to make a Prep Space ready. A student must be able to:

1. Understand the exact exam and variant being prepared for.
2. See the verified syllabus/pattern version and content provenance.
3. Practise only questions explicitly mapped to that exam/variant.
4. Receive accurate explanations and honest assessment feedback.
5. Save attempts, bookmarks and review state against their own preparation goal.
6. Return later and see the same goal-specific progress.
7. Understand what is available, limited, in progress or not offered.

## Source references reviewed on 2026-11-09

- PM&DC MDCAT-2026 public notice: https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20MDCAT-2026%20Date%20Announcement.pdf
- PM&DC syllabus publication page: https://pmdc.pk/Publication/Syllabus
- NUMS MDCAT-2026 official admissions/syllabus page: https://numspak.edu.pk/news-detail/nums-mdcat-2026-for-admissions-in-mbbs-bds-session-2026-27
- HEC Balochistan/Ex-FATA Batch-IV content weightages: https://www.hec.gov.pk/english/scholarshipsgrants/BF-III/Documents/Content-Weightages-BAL-FATA.pdf
- HEC Batch-IV programme page: https://www.hec.gov.pk/english/scholarshipsgrants/BF-III/Pages/default.aspx
- NUST subjects included in NET with weightings: https://nust.edu.pk/admissions/undergraduates/subjects-included-in-net-with-weightings
- ISSB official selection system: https://www.issb.gov.pk/selection-system

~~The NUMS 2026 page links a dedicated syllabus PDF, but that PDF could not be fetched during this review. Its detailed sections and weightings are therefore intentionally not asserted here.~~ *(Superseded 2026-12-10 — see addendum below.)*

## Addendum — 2026-12-10 cross-exam audit

The table above is the original 2026-11-09 snapshot except the NUMS row, which was reconciled against the official NUMS-2026 TOS PDF (SHA-256 pinned in `NUMS_TOS_SOURCE`, `lib/exam-overlap.ts`). The live, CI-checked quantitative audit now ships in one place so this planning note cannot drift from the banks:

- **Public page:** `/syllabus/readiness` (anchors `#mdcat`, `#nums`, `#hec-pre-med` / `#bfap`).
- **Single builder:** `lib/exam-readiness.ts` (`getExamReadinessReport()`), verified against `data/question-bank/readiness-report.json` by `npm run readiness:check` in CI and `lib/exam-readiness.test.ts`.
- **Headline verified state (2026-12-10):** 1,346/1,346 first-party originals complete & keyed (929 MDCAT + 417 HEC Pre-Medical); 1,102 unique playable MDCAT-run items across 53/61 official PMDC-2025 units (8 units still have 0 own+shared originals; 9 English/LR headings await verbatim PMDC PDF transcription); 1,123 unique playable HEC Pre-Medical items (414 HEC-own after twin collapse); 798 NUMS Paper-I shared/own items across 42/48 rows; public topicals 5,939 keyed / 6,260 unkeyed of 12,199 public rows (+4,448 withheld); corpus sorter 13,666 deterministic placements and 10,202 items requiring human adjudication or abstention; 42 per-option distractor autopsies (all 40 P-01/P-12 gap items + 2 Biology); 16 flashcard decks / 409 provenance-tagged cards; 25 registered past-paper sittings (12 with a circulating key) and only UHS-2025 Code D interactive as a full 180-item sitting; `public.questions` still has 0 published rows.
- **Launch gate unchanged:** MDCAT-first original gap authoring + human sort/key-conflict sign-off → public topicals rights resolution → verbatim PMDC PDF transcription of the 9 scope-pending headings → official 180-MCQ PMDC mock + reviewed `public.questions` ingestion → 10/10 release gate and explicit founder approval **before** any domain purchase/attach or Vercel cut-over.
