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
| PMDC MDCAT | **1,376** bundled first-party rows plus shared FSc supplements give **1,573** playable run items (1,374 own + 199 shared); all **61/61** PMDC units have MDCAT-own originals. Official-blueprint **180-MCQ / 210-minute** mock includes Logical Reasoning; public 10-item sample, chapter Start/Resume and **18 flashcard decks / 373 cards** are live. | Canonical DB question rows remain absent, so durable server analytics are blocked; 9 English/LR headings still await verbatim PMDC PDF transcription and topical rights/conflict review remains separate. | **Beta — broad original practice & official-format mock; DB persistence blocked** |
| NUMS MDCAT | NUMS-2026 TOS, advertisement and centralised-admission notice are transcribed (`/syllabus/nums`): Paper-I 150 MCQs (55 Bio / 40 Chem / 40 Phys / 15 Eng) in 165 min + Paper-II 50 MCQs in 15 min. All 51 areas map to **48/48 playable rows** with **1,230** shared originals, an official-clock **150-MCQ Paper-I mock**, and **19 flashcard decks / 367 cards** (7 explicitly partial-fit). The 80-item 2025 memory-based set stays separate; 16 shared-FSc cards use independently reviewed non-overlap anchors. | There is still **0 NUMS-own chapter bank**. NUMS leaves the official Paper-II content page blank, so no verified 50-item psychological simulation is claimed; the TOS 5% vs 50/200 weighting inconsistency, next-cycle document and canonical DB persistence remain unresolved. | **Content in progress — playable shared Paper-I beta; no NUMS-own bank or Paper-II spec** |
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
- **Headline verified state (2026-12-10, turn 11):** **1,841/1,841** MDCAT+BFAP original-bank rows complete & keyed (1,376 MDCAT + 465 BFAP) and **1,953** unique explained first-party originals; playable **MDCAT 1,573** (61/61 units have MDCAT-own originals), **NUMS 1,230 shared** across 48/48 Paper-I rows, and **BFAP 1,603**; **538** per-option distractor autopsies; **22 flashcard decks / 463 cards** (MDCAT 18/373, NUMS 19/367, BFAP 22/463), of which **120** queue-gated cards carry exact per-card source manifests and **343** older base cards retain deck-level syllabus mapping; public topicals 5,939 keyed / 6,260 unkeyed of 12,199 public rows (+4,448 withheld); reconciler **34,347 / 158 SHAs** and sorter **24,315 / 30 SHAs** (14,098 deterministic placements; 10,217 human-review/abstention); 25 registered past-paper sittings (12 with a circulating key), with UHS-2025 Code D the complete interactive sitting and NUMS-2025 recall kept separate; original-format PMDC-180, NUMS Paper-I-150 and BFAP-100 mocks exist, while `public.questions` still has **0** published rows. `/syllabus/readiness` and `data/question-bank/readiness-report.json` are the canonical live snapshot.
- **Launch gate unchanged:** MDCAT-first original gap authoring + human sort/key-conflict sign-off → public topicals rights resolution → verbatim PMDC PDF transcription of the 9 scope-pending headings → official 180-MCQ PMDC mock + reviewed `public.questions` ingestion → 10/10 release gate and explicit founder approval **before** any domain purchase/attach or Vercel cut-over.
