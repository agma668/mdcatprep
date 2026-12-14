# Staged Public Launch — Live Site + Repository Audit

**Audit date:** 2026-11-28  
**Repository:** `agma668/mdcatprep` · branch `main`  
**Launch model:** Staged public launch (founder-confirmed in this session)  
**Scope:** Public discovery and free sample surfaces first; controlled/gradual registration and learning access; premium monetization only after core reliability and entitlement controls pass.

## How to read this audit

- **DONE** — implementation is present and code-level evidence is clear; runtime acceptance may still be separate.
- **PARTIAL** — a useful implementation exists, but the complete user journey or coverage is incomplete.
- **BROKEN** — source evidence reveals a defect or a critical path cannot work under the verified current data state.
- **MISSING** — the requested capability is not implemented in the inspected source.
- **UNVERIFIED** — code suggests a capability, but production configuration, clean-session runtime, account journey, or content rights cannot be established from available evidence.

Do not interpret code presence as proof of production functionality. This is a source/configuration/data audit, not a completed browser-based QA sign-off.

## 2026-12-10 (T10 checkpoint) delta note — Batch 6 cross-exam depth; recovered sources stay held; launch/DB boundary unchanged
- **Original supply:** Batch 6 added **120 originals +120 autopsies** across shared science/LR, NUMS-FSc Monera/Animal Diversity and BFAP Quant/Verbal thin decks. Current totals: `MDCAT_QUESTIONS` **1,376**, BFAP **465**, complete MDCAT+BFAP **1,841/1,841**, unique explained first-party **1,953**, playable **MDCAT 1,573 · NUMS 1,230 · BFAP 1,603**, **538** autopsies. BFAP readiness copy now uses live counts. Public/held/excluded rights remain **8 / 12,191 / 4,448**; 0 visibility grants.
- **Recovery is not clearance:** the metadata-only recovery manifest reconciles **14,428** GitHub rows and founder Drive PDFs without committing third-party payloads. The **205 Chemistry +169 Physics** revision rows are structurally complete but still need item-level academic and republication-rights clearance; all **45** Nearpeer LR rows are held for provenance and item defects, and Haziq is only a Mathematics concept blueprint. No commercial/academy file was bulk-mounted or relabelled official.
- **Verification:** **238/238** tests, TypeScript clean, ESLint **0 errors / 51 warnings**, **81/81** offline production build, all canonical pipeline/readiness/freshness checks green, **`SMOKE_B6_OK checks=7716`** (460 question visits, 240 Batch-6 viewport pairs, 0 browser errors) and **`SMOKE_TOOLS_MATRIX_OK checks=388 viewports=8`**. This is local QA evidence, not deployment approval. Canonical ingestion still requires dry-run → isolated staging + RLS/cross-exam tests → **explicit founder go** before production write; push/deploy/domain approvals remain separate.

## 2026-12-11 (T9 checkpoint) delta note — all PMDC units own-supplied; practice occlusion closed; launch/DB boundary unchanged
- **Content milestone:** Batch 5 added **48 originals +48 autopsies** across `B-13,P-02,P-09,P-16`. **61/61 PMDC units and 52/52 science units now have MDCAT-own originals.** Current totals: `MDCAT_QUESTIONS` **1,304**, complete MDCAT+BFAP **1,721/1,721**, unique explained first-party **1,833**, playable **MDCAT 1,477 · NUMS 1,146 · HEC Pre-Medical 1,495**, **418** autopsies. Generated PMDC-2026 metadata is guarded at **210 minutes**. Public/held/excluded rights remain **8 / 12,191 / 4,448**; 0 visibility grants.
- **High-impact UX correction:** Study Tools no longer sits fixed over phone/tablet content: labelled in-flow tools below `xl`, card-clearing desktop rail/panel at `xl+`, readable `max-w-2xl` BFAP/PMA workspaces, physical calculator + focus restoration, shared dialog keyboard isolation (no background 1–4/Escape/F/R), bounded Report popovers, Feedback hidden below `lg` on public players, stable phone headers and clean 320px layouts. Coloured ghost panels in earlier screenshots were isolated to SwiftShader capture compositing; disabled-GPU evidence is clean.
- **Verification:** TypeScript clean; full ESLint **0 errors / 51 warnings**; **235/235** tests; production build **81/81**; **`SMOKE_B45_OK checks=4687 batch45Questions=218 autopsiesExercised=218 sitemapUrls=53 browserErrors=0`**; **`SMOKE_TOOLS_MATRIX_OK checks=388 viewports=8`** from 320 to 1440px including 1280×650; all registry/reconciler/sorter/queue/readiness/freshness checks green. This remains local evidence, not a deployment sign-off. Next: three ready recall decks → original NUMS/BFAP depth. Canonical ingestion still requires dry-run → isolated staging + RLS/cross-exam tests → **explicit founder go** before production write.

## 2026-12-11 (T8 checkpoint) delta note — Batch 4 + final-unit mapping; launch/DB boundary unchanged
- **Playable first-party growth:** Batch 4 added **60 MDCAT-own originals +60 autopsies** across `B-01,B-06,B-11,C-01,C-18`. Current totals: `MDCAT_QUESTIONS` **1,256**, complete keyed MDCAT+BFAP originals **1,673/1,673**, unique explained first-party **1,785**, playable **MDCAT 1,429 · NUMS 1,098 · HEC Pre-Medical 1,447**, **370** autopsies, **57/61** MDCAT-own PMDC units and **61/61** with ≥1 original. One immutable shared venous-valve row received an additive terminology autopsy; no existing stem/key/option was rewritten.
- **Final coverage runway:** exact first-party-only `B-13` and `P-02` taxonomy leaves are now available without changing broad legacy dispositions; Batch 5 is queued for those plus `P-09,P-16`. Public topical clearance remains **8**; rights-held **12,191** and excluded **4,448** are unchanged.
- **Verification & gate:** TypeScript/touched ESLint clean, **233/233** tests and all registry/reconciler/sorter/queue/readiness/freshness checks green locally. Combined Batch-4/5 offline build + Chromium smoke remains pending. This is not a deployment sign-off: canonical ingestion stays dry-run → isolated staging + RLS/cross-exam negative tests → **explicit founder go** before any production write; push/deploy/domain approvals remain separate.


## 2026-12-11 (T6–T7) delta note — original supply & held-candidate triage; baseline DB state still unchanged

- **Playable first-party growth:** Batches 2–3 added **120 original MDCAT-own MCQs +120 per-option autopsies** across 10 formerly shared-only exact-map units. Current live totals are `MDCAT_QUESTIONS` **1,196**, complete keyed MDCAT+BFAP originals **1,613/1,613**, unique explained first-party **1,725**, deduped playable **MDCAT 1,369 · NUMS Paper-I 1,038 shared · HEC Pre-Medical 1,387**, **309** autopsies, **52/61** MDCAT-own PMDC units and **61/61** units with ≥1 original. Public topical clearance remains **8**; rights-held **12,191** and excluded **4,448** are unchanged.
- **Founder-authorship follow-through without blanket clearance:** the 112 otherwise structurally/textually clean founder-labelled candidates are now conserved in an ID+SHA-16 academic ledger and deterministic metadata-only reports. Academic review found **72** chapter-corroborated / **34** mismatch / **6** ambiguous; **18** current-unit rows + **11** clean remaps can enter written provenance attestation, while **83** need repair, explicit key adjudication or rewrite. **0/112** has a worked explanation ≥40 characters, **0** received visibility and **0** was silently re-keyed. The “mixed past-paper compilation” source-label contradiction, explanations, autopsies and explicit manifest approval remain mandatory.
- **Verification:** `tsc` 0, full ESLint 0 errors, **232/232** tests, all reconciler/sorter/queue/readiness/freshness/rights/corroboration checks green, offline production build **81/81**, and Chromium **`SMOKE_B3_OK checks=1256`** exercising all 60 Batch-3 MCQs and autopsies in real chapter runs at desktop/mobile widths. This is local source/build/browser evidence, not a production deployment sign-off; zero Supabase writes, migrations, pushes or deploys occurred.
- **Launch gate unchanged:** Batch 4 and remaining shared-only/mapping work may continue locally, but canonical ingestion must remain dry-run → isolated staging with RLS/cross-exam negative tests → **explicit founder go** before any production write, followed by the separate release/domain approval gates.

## 2026-12-11 (T5) delta note — code/audit progress; baseline DB state unchanged

Since the 2026-11-28 baseline above, commits A–C (`ce3856c`, `3a0d4e7`, `45a51a1`) and D closed several source-level gaps without touching production or Supabase:
- **Public rights & claims:** default-deny `public-topicals-manifest.json` now serves only **8** manifest-cleared HEC USAT sample rows; **12,191** imported rows (5,931 keyed) are quarantined for unverified republication rights and **4,448** unclassified rows are excluded, with held chapter slugs returning hard 404 and omitted from `sitemap.xml`. Public counts report only explained first-party originals (**1,605**) and per-track deduped unions (**MDCAT 1,249 · NUMS Paper-I 930 shared · HEC Pre-Medical 1,267**); unverified student-floor / corpus / non-profit claims were removed.
- **Mocks & API boundary:** original exam-style blueprint mocks now match PMDC MDCAT-2026 (**180 MCQs / 210 min / 81·45·36·9·9**) and NUMS-2026 Paper-I (**150 MCQs / 165 min / 55·40·40·15**, no negative marking; Paper-II psych still unsimulated pending official spec), plus an anonymous 10-MCQ `/practice/sample`. `/api/questions` denies anonymous callers (401), blocks non-admin held-status/key access (403), and fails closed (503, `no-store`) if auth lookup is unavailable; offline packs cap at ≤200 explained `mdcat:` originals.
- **Batch-1 content & audits:** +147 balanced original MCQs + 147 per-option distractor autopsies (**189** total) bring `MDCAT_QUESTIONS` to **1,076** and leave **0/61 PMDC units** and **0/48 NUMS TOS rows** with zero playable originals (19 science units still rely on 1–4 shared BFAP items only). Reconciler and sorter now cross-check manifest-cleared public counts separately from pre-hold/rights-held label counts (`4 public + 7,609 held = 7,613 labelled exact`).
- **Still NOT production-proven:** canonical `public.questions` / `question_attempts` persistence, live OAuth/approval journey, hosted Supabase RLS/advisor remediation, Vercel SSO/canonical/domain launch, human key-conflict & TF-IDF adjudication, third-party republication rights, verbatim PMDC Eng/LR PDF headings, and NUMS Paper-II psych spec. Any `public.questions` ingestion must go dry-run → isolated staging + RLS/cross-exam negative tests → **explicit founder go** before production write.

## Executive result

The repository contains substantially more product work than a simple MCQ bank: public topical practice, bundled question arrays, released-paper registry, bookmarks, mistake capture, flashcard/FSRS modules, mock flows, offline queueing, analytics, Google OAuth UI, public merit calculator and official-syllabus pages. Several features are real implementations, but the canonical database currently has **zero question rows and zero attempt rows**, so the database-backed student practice/persistence path cannot be called production-ready.

**Critical security finding:** `app/api/questions/route.ts` uses the service-role client, accepts a caller-controlled `status` query parameter, has no visible authentication/authorization check, and selects `correct_answer`. A public request can therefore ask for non-published statuses and retrieve answer keys if the deployed route matches source. Treat as **P0 / release blocker**; verify and fix before inviting students. Do not expose answer keys in initial question-delivery payloads.

**Second critical trust finding:** `lib/stats.ts` sets `COMMUNITY_BASELINE = 900` and `communitySize()` floors the displayed student count at 900 even when the real count is lower or unknown. This conflicts with the repo's honesty rule and with the public-stats comments claiming counts are real. Remove the artificial floor or label the figure as something other than students; do not publish an inferred user count.

**Public-site limitation:** repository and Vercel configuration were inspected, but a fresh anonymous browser session and end-to-end interaction could not be completed in this audit environment. DNS/HTTP probes were unavailable here. Consequently, visible navigation, live CTA outcomes, mobile layout, exact page status and actual signup/login/attempt journeys remain **UNVERIFIED** unless source/config/data evidence below proves otherwise.

## Evidence reviewed

- `AGENTS.md`, `TODO.md`, `ROADMAP-AGENT-BOARD.md`, `SEO-AGENT-BOARD.md`, `DESIGN-AGENT-BOARD.md`, `APEX-PROJECT-BOUNDARY.md`, `EXAM-READINESS-MATRIX.md`.
- GitHub tree for `main`: 924 entries; Vercel latest production deployment reports READY at commit `45e8b70807daeeba08695fde4dd9611c720176c7`.
- Vercel project `edweb`: production deployment READY; preview SSO protection enabled; no custom domain listed in project aliases; project aliases include `edweb-nine.vercel.app`, `edweb-acma-32c6.vercel.app`, `edweb-git-main-acma-32c6.vercel.app`. A READY deployment is not a public-access or product QA pass.
- Read-only Supabase query on project `edweb` (`niiskuwlpccmdtwjoxvm`): `questions=0`, `question_attempts=0`, `question_bookmarks=0`, `profiles=3`. No rows or personal profile details are reproduced here.
- Source files inspected include homepage, navbar/footer, past-paper index and registry, question repository/actions/API, bookmark actions, attempt recorder, offline sync, quiz-session state, mock setup/player, auth/signup/Google OAuth, public stats, merit calculator, MDCAT/NUMS syllabus, sitemap and site constants.

## Feature-by-feature status

| Capability | Status | Evidence / limitation |
|---|---|---|
| Public academy homepage | PARTIAL | `app/page.tsx` contains exam tiles, practice surfaces, FAQ and CTAs. Live anonymous rendering, current CTA destinations and mobile behaviour were not observed in a clean browser. |
| Visible brand architecture | PARTIAL | Navbar/footer and `SITE_NAME` use **MED Prep**; repo/roadmap use Apex Pakistan as parent academy. Founder has not approved a final visible naming architecture. Do not bulk rename. |
| Public topical question bank | PARTIAL | `app/topicals` and `lib/topicals.ts` provide a large bundled topical bank; homepage describes 16k+ class of questions in prior improvement log. Audit content quality, rights, answer review and actual client interactions before treating all entries as publishable. |
| Question bank canonical Supabase ingestion | BROKEN | Live `questions` table currently has 0 rows. Admin-created questions can exist, but bundled content is not proven seeded in production. |
| Public sample without signup | PARTIAL | Homepage copy and `/start/[test]` architecture indicate free sample routes; exact anonymous start-to-answer-to-explanation journey not browser-tested. |
| Published question read helper | PARTIAL | `lib/questions-repo.ts` reads published DB rows only; with empty table it returns an empty list. Some bundled banks have separate runtime paths. |
| Question answer explanations | PARTIAL | Bundled question types contain explanations and UI advertises explanation after answer; explanation completeness, accuracy and Urdu coverage have not been audited question-by-question. |
| Server-side attempt recording | PARTIAL | `app/actions/practice.ts` derives user and correctness server-side, validates selected answer, checks published status and supports idempotency. However attempts require a resolvable published DB question row; bundled question-key fallback also resolves through the same empty DB table. |
| Offline attempt queue | PARTIAL | `lib/offline-sync.ts` implements queueing/idempotent drain for signed-in students; live sync and recovery are not proven against production question rows. |
| Mock-test UI | PARTIAL | `MockTestPlayer` and format setup exist. MDCAT mock is explicitly a custom 100-question scaled sample, not the official 180-question blueprint; NET is scaled to 81 available questions; HEC option is specifically the Balochistan/Ex-FATA scholarship pattern, not standard USAT-M. |
| Mock resume | PARTIAL | Shared `useQuizSession` supports sessionStorage resume only when a `resumeKey` is supplied; `MockTestPlayer` shown here does not pass one and explicitly warns that reload discards an exam run. |
| Bookmarks | PARTIAL | Server actions exist and derive student ID from session; canonical bookmark table currently has 0 rows and feature cannot be accepted without a real signed-in persistence test. |
| Mistake notebook | PARTIAL | Wrong-answer capture is scheduled by attempt action; requires successful DB attempt. Verify capture, retry schedule and re-practice route end-to-end. |
| Flashcards / spaced repetition | PARTIAL | FSRS, review state, organization and UI modules exist with tests; production content coverage, review persistence and goal scoping need validation. |
| Analytics / progress | PARTIAL | Fetchers and dashboards exist; zero canonical attempts means no real progress baseline. Never substitute fabricated values. |
| Past-paper registry | DONE (code) | `lib/past-papers.ts` records examining body, year, kind, region, key status and notes. |
| Past-paper question mapping | UNVERIFIED / likely incomplete | Registry exists, but each paper's actual file availability, question-to-paper attribution and key verification need item-level audit. A historic internal audit found no tagged questions in a legacy MDCAT array; do not assume that old finding describes current state without rerunning the audit. |
| BUMHS/Balochistan content | PARTIAL | Registry includes BUMHS 2022, 2024 and 2025 entries; `knowledge-base/reference` includes BUMHS 2025 subject files. This is not proof that all PDFs are published, mapped or reviewed. |
| Repeated-question stars | UNVERIFIED | Knowledge-base report identifies repeated-question clusters; no confirmed student-facing repeated-question badge/filters were located in the inspected source. |
| Honest answer/provenance labels | PARTIAL | Paper registry distinguishes official, recreated, memory-based, campus-test and mock; key labels distinguish official vs circulating keys. Needs a full rendered and source-level audit of every mapped item. |
| Public merit calculator | DONE (code) | `/merit-calculator` is public in source, has metadata, PM&DC 2026 source link, review date and no-account label. |
| MDCAT syllabus page | DONE (code) | `/syllabus/mdcat` exists with official pattern, source, review date and limitations. |
| NUMS syllabus page | DONE (code) | `/syllabus/nums` exists with NUMS-specific TOS and explicit caveat about an internal source inconsistency. |
| SEO internal discovery of calculator/syllabus | PARTIAL | Pages exist and are linked to each other; navbar and footer inspected do not directly link these tools. Verify homepage/FAQ contextual links and add durable high-visibility navigation where useful. |
| SEO sitemap | DONE (code) | `app/sitemap.ts` uses canonical SEO page registry and topical drill paths. Verify generated sitemap on public host and canonical host consistency. |
| Google sign-in UI | DONE (code) / UNVERIFIED (provider) | Google OAuth button calls Supabase OAuth; actual provider enablement, redirect allowlist and clean account journey not tested. |
| Email/password sign-in | PARTIAL | Server actions and form exist; profile approval gate and Supabase auth settings need a real test account journey. |
| Phone OTP sign-in | MISSING | Signup includes optional phone field, but current login UI inspected is email/password plus Google OAuth; no phone OTP flow verified. |
| Signup friction | PARTIAL | Google button is present; email/password fields remain. Phone is optional metadata, not phone authentication. |
| Pricing and payment | PARTIAL / UNVERIFIED | `/pricing` exists; no payment provider, price, checkout or refund model is approved by `TODO.md`. Do not charge until entitlements, policy and payment operations are approved. |
| Exam-specific isolation | PARTIAL | Exam IDs/Prep Space architecture exists in docs and configuration, but `question_attempts` and core question schema have historically global shapes. Prove question ownership, progress scoping and entitlement enforcement before multi-exam paid access. |
| Bilingual / Urdu explanations | MISSING (verified workflow) | No reviewable bilingual explanation pipeline or reviewed Urdu content workflow found in inspected source. Do not bulk publish unreviewed AI translations. |
| Short notes | PARTIAL | Notes pages and knowledge-base notes exist; source/reviewer coverage, rights and goal-scoped access need audit. |
| About/editorial standards/corrections | MISSING | No complete verified editorial standards and corrections workflow confirmed in public nav/footer. |
| Analytics instrumentation | PARTIAL | Telemetry module exists; no verified funnel metrics or Search Console baseline supplied. |
| Public launch access | UNVERIFIED | Vercel reports production READY and preview-only SSO. Anonymous clean-browser accessibility and registration eligibility need live test. |
| Domain / canonical | PARTIAL | `lib/site.ts` fallback uses `https://edweb-nine.vercel.app`; Vercel lists that alias. No custom domain is attached. Brand/domain purchase remains deferred. |

## Critical release blockers

### P0 — fix before staged public invitation

1. **Secure `/api/questions`.** Remove caller control over arbitrary status, require explicit authorization for non-public records, return only safe fields and never include `correct_answer` in a public initial payload. Add tests for anonymous, authenticated and admin cases.
2. **Remove fabricated community floor.** `COMMUNITY_BASELINE = 900` is not a measured account count. Replace with real verified counts or suppress the statistic. Audit every homepage, FAQ, metadata and structured-data claim.
3. **Resolve question source of truth.** Decide whether bundled content is delivered directly or ingested into Supabase; make every practice route use a reliable, exam-scoped canonical identity. Verify content rows before claiming answer persistence.
4. **Prove answer persistence.** Seed only reviewed/rights-clear content through a reviewed non-production-to-production process; test online answer, duplicate submission, offline queue/drain, reload, bookmark, mistake capture and analytics. Production data changes require a separate approved task.
5. **Enforce exam separation.** Stable exam/variant ownership must follow each question, attempt, bookmark, flashcard, note and entitlement. Cross-exam negative tests are required.
6. **Public access smoke.** Confirm production alias opens in a logged-out clean browser, with no SSO wall, broken redirects or hydration/loading failure. Check 360px, 390px, 768px and desktop.
7. **Content-rights gate.** Audit OCR and legacy imports. Quarantine unclear commercial-source material. Only original reviewed content or properly licensed/public official papers can be published.

### P1 — staged beta experience

8. Make the first anonymous question useful: no signup wall before sample, immediate feedback, clear explanation, next question, clear route to continue.
9. Surface actual differentiators: released board/year papers, key availability, source type and BUMHS material only where the actual paper/content is present and verified.
10. Add student-facing repeated-question markers only from defensible paper mappings; never infer frequency from duplicate-looking text alone.
11. Build concise, syllabus-mapped short notes and reviewed Urdu explanations. Start with a small high-value subset and human review, not mass AI translation.
12. Link the public merit calculator and syllabus pages from relevant public navigation/landing sections; they should not be orphaned.
13. Add transparent About/editorial/corrections/contact information and clear Beta/Available labels.
14. Test Google OAuth configuration; keep email fallback. Evaluate phone OTP only after demand, provider cost, rate limits and support burden are known.
15. Define staged access states: public discovery, public sample, registration cohort/approval policy, free beta allowance, premium-ready but not charged. Make future exam-scoped entitlements explicit without activating payment.

## Competitor review — evidence quality

This audit distinguishes vendor marketing from tested product behaviour.

- **Maqsad:** Public pages show a free diagnostic with subject/topic structure and a visible question flow; its own pages advertise 15,000+ MCQs, live classes, weekly mocks, recorded lectures and counselling. These are vendor claims, not independently verified counts/outcomes. Its public diagnostic is a useful benchmark for an immediate no-cost first action. Source: https://maqsad.io/mdcat and https://maqsad.io/app/mdcat/diagnostic-test
- **MDCAT Mentor:** Prior founder review inspected its public homepage only. Video lectures, quizzes, mock tests and discussion are advertised; no signed-in flow or question-quality comparison was completed.
- **ePrepare, TestPrep Smart and MDCAT.pk:** Previously collected claims are secondary/marketing material and not independently validated in this audit. Treat MCQ totals, Urdu explanations, flashcards, AI features, price and analytics claims as unverified until their public demo/product flows are observed.
- **Student-style comparative testing:** Not completed. No competitor accounts were created and no private tiers/paywalls were bypassed. Required next test is a manually observed free-tier journey: registration friction (where account is required), time to first question, 20-question explanation sample, one available mock, mobile usability and clear price/access boundary. Record date, plan, device, timings and screenshots. Do not record personal data or copy proprietary question text.

## Six founder additions — decision and tasks

1. **Test as a student:** PARTIAL. Public Maqsad diagnostic was inspected; full competitor free-tier task test remains unverified. Create a repeatable scorecard and complete permitted public/free flows.
2. **Surface existing advantages:** PARTIAL. Past-paper registry, paper kinds, key status, BUMHS entries and no-signup public surfaces exist in source. Repeated-question stars and live discoverability are unverified. Validate and surface only confirmed capabilities.
3. **Urdu explanations:** MISSING as a reviewed workflow. Build a human-review queue, bilingual fields, reviewer identity/date and publish gate; pilot a small set.
4. **Phone or Google sign-in:** PARTIAL. Google OAuth UI exists; provider configuration unverified. Phone is only an optional profile field; phone OTP is missing. Test OAuth and research phone OTP cost/abuse controls before implementation.
5. **Balochistan angle:** PARTIAL. BUMHS papers and 2025 reference files exist. Add official-source-backed admissions/quota/domicile pages only after reviewing current BUMHS/official prospectus rules and effective year. Do not infer individual eligibility.
6. **Revenue model:** UNVERIFIED / not approved. No payment provider, price, tax, refund or checkout is approved. Use staged beta to measure genuine retention and demand first; design free sample vs premium value, then ask founder approval before payment implementation.

**Textbook rule:** Never OCR or republish commercial textbook text for “bookline MCQs”. Map original questions to syllabus topics and cite rights-clear official sources. OCR does not confer rights.

## Revenue and measurement plan (no price decision made)

Measure the funnel before monetizing: anonymous landing sessions → sample starts → sample completions → registrations → first saved attempt → 7-day return → mock completion → upgrade interest → paid conversion (only after approval) → renewal/refund. Separate traffic, account counts, active learners and attempts. Do not fabricate or floor any metric. Use small staged cohorts to learn which premium value students actually use; do not equate signups with willingness to pay.

## Next execution sequence

1. Fix and test the public questions API security defect and misleading community count.
2. Resolve canonical bank delivery and prove one MDCAT sample-to-attempt journey with durable persistence.
3. Complete MDCAT/NUMS exam-scoped question and progress boundaries; add negative isolation tests.
4. Verify BUMHS/past-paper inventory, key status, repeated mapping and rights.
5. Improve first-question experience, explanations and reviewed short notes/Urdu pilot.
6. Validate OAuth and public signup cohort policy.
7. Complete live mobile/browser QA and publish honest beta/readiness states.
8. Only then activate broader SEO outreach and obtain explicit payment/entitlement approval.

**No production DB changes, domain changes, billing changes, deployment-protection changes or payment processing were made during this audit.**


## Additional P0 claim conflict found during board verification

- `components/landing/Footer.tsx` describes MED Prep as a **“non-profit community initiative”** while the founder has now selected a staged launch with a future premium revenue model. Unless the organization is legally/operationally non-profit and paid access is not for profit, this wording is materially misleading. Founder must confirm the actual legal/business status; remove or qualify the non-profit claim before monetization messaging. Do not imply charity/non-profit status as a marketing tactic.


## 2026-11-28 — Question visibility / publication-rights follow-up

This follow-up supersedes any earlier implication that the candidate pipeline's public label alone is sufficient to publish a question.

### Confirmed source-level findings

- app/api/questions/route.ts still accepts caller-controlled ?status= (defaulting to published), queries through the service-role client, has no visible session/role authorization check, and selects correct_answer and explanation in the response. This is a confirmed code-level P0 defect. The public API must not accept arbitrary status values or expose answer keys before submission.
- scripts/ingest-pipeline-bank.mjs explicitly reads both public and private tiers. It admits privateReady, privateNeedKey, and additional private rows, then writes all admitted rows into lib/pipeline-bank.ts. Its comments describe private-use/personal-use as the reason for allowing academy-derived rows; that assumption is incompatible with a staged public launch and is superseded by the permanent policy in TODO.md and ROADMAP-AGENT-BOARD.md.
- lib/topicals.ts merges PIPELINE_BANK into the same ALL_ROWS/public topical surface without checking row visibility. It also merges FOUNDER_BANK; that bank must receive item-level source/rights review before any of its rows are treated as publicly publishable.
- The production commit inspected (45e8b70807daeeba08695fde4dd9611c720176c7) and current main both contain a zero-byte lib/pipeline-bank.ts at the time of this follow-up. Therefore the script demonstrates a latent publishing path, but this evidence alone does not prove that the private pipeline rows are currently present in the deployed bundle. Do not repeat the claim that the live site is serving those exact private rows without inspecting the deployed artifact/current runtime.
- The data/MCQS_FINAL manifest, README and generator are not tracked on main and could not be fetched. The user-supplied 2026-11-23 counts therefore remain unverified; earlier tracked notes contain conflicting snapshots. No public count is approved by this follow-up.

### Required next actions

1. Disable or rewrite the private-tier ingestion path before regenerating any public bundle. Do not run the current importer as-is.
2. Filter by an approved public manifest at the build boundary and again at every server/API delivery boundary. Keep the private corpus outside public bundles and static artifacts.
3. Replace the question API with a fixed, safe public query plus server-verified owner authorization for private access; return no answer key until answer submission. Add regression tests for anonymous, ordinary-user, owner and tampered-status requests.
4. Audit every row in the claimed 2,393 public set against its original source file and rights basis. Audit FOUNDER_BANK separately; its current inclusion in public topicals is not evidence of publication rights.
5. Reconcile the exact data snapshot, source mapping and counts before changing homepage/SEO copy.

Status: P0 / not resolved. This is a read-only source audit; no code, production database, deployment or content rows were changed.
