# Design & Website Improvement Agent Board — Apex Pakistan / MED Prep

> Owner: design/product UX agent. Last baseline: 2026-11-08. This board governs visual quality, interaction design, accessibility, responsive behaviour and perceived performance. A design task is not done because a screenshot looks attractive: it must work at real breakpoints and with real content.

## Mission and product promise

Make the website feel like a polished, trustworthy, fast Pakistani learning product—not a generic template or a decorative landing page. The product should help a student answer three questions immediately:

1. Is this the right exam track for me?
2. What can I do here for free, right now?
3. What is my next useful study action?

The initial launch may use free access to build adoption, but the product must be pricing-ready and must not promise that every exam remains free forever. When monetization is enabled, access is exam-scoped: students unlock only the Prep Space(s) they purchase or receive through an explicit bundle, trial, scholarship or sponsored entitlement. Do not imply guaranteed admission, official affiliation or unsupported outcomes.

## Current verified baseline

- The public homepage is implemented in `app/page.tsx` with a fixed navigation, hero, stats, practice surfaces, steps, exam family links, past papers and FAQ.
- Shared landing components live in `components/landing/`; the nav uses tracked links, auth-route prefetching, theme switching and an Escape/resize-aware mobile menu.
- `app/globals.css` contains a detailed dark-navy “Instrument” token system: steel for structure, signal blue for actions, brass reserved for insignia, semantic states, reduced-motion/accessibility intent and a single translucent nav layer.
- The homepage currently brands itself “MED Prep”; `TODO.md` describes the broader platform as “Apex Pakistan (formerly MED Prep / mdcatprep)”. This is a brand decision that must be resolved before domain purchase and then applied consistently.
- The repo has 123 component files, 97 `lib` files and 61 route page files. The design audit must cover the public funnel and logged-in student experience, not just the homepage.
- The current Vercel project is named `edweb`; reported aliases are `edweb-nine.vercel.app`, `edweb-acma-32c6.vercel.app`, `edweb-git-main-acma-32c6.vercel.app`. SSO protection is enabled except for custom domains. Verify anonymous usability before visual sign-off.
- No custom domain is currently listed on the Vercel project. Domain purchase is deliberately deferred until the release gate in the master roadmap passes.
- **2026-12-10 responsive smoke (local production build, headless Chromium):** 11 public routes (`/topicals`, mapped/review drills, a 2023 set drill, `/notes`, all 4 subject notes, `/syllabus/mdcat`) × 4 viewports (1440×900, 768×1024, 390×844, 360×800) = **44 pairs, 0 horizontal overflow, 0 non-env page errors**; option selection/reveal, 16-unit Biology notes chips and `#uN` anchors verified at 1440 & 390. Open polish item: at 390px the fixed global Feedback FAB overlaps the right edge of lower drill options (text remains readable; consider bottom safe-area offset or collapsing FAB on drill surfaces). `/dashboard/practice` copy was also aligned to `hec-bfap-scholarship-pre-medical` and honest analytics/linear-run limits.
- **2026-12-10 turn-2 responsive & state polish:** `/topicals` adds an official-order 16/20/16 unit map (`Unit drill` vs `Broader chapter` vs `Notes only`) using theme-adaptive `var(--brass)` / `var(--signal-300)` / `var(--tint-brass)` and `var(--steel-400)` small text (replacing hardcoded `amber-300`/`emerald-300` that washed out in Daylight mode; visually checked light & dark at 1440 and dark at 390). Chapter pages separate official units from broader/pre-2025 groupings and paper sets. `TopicalDrill` adds `All / Keyed` and `10 / 25 / All` segmented run controls (`min-h-11`, `aria-pressed`, bank order preserved, run reset on switch), neutral selection for unkeyed items (no red X / green reveal / score increment), and subset-aware completion copy + `Full chapter` reset. Chromium smoke: 12 routes × 4 viewports = **48 pairs, 0 overflow, 0 non-env errors**, full unkeyed→keyed→filter→10-item-run→full-chapter flow at 1440 & 390 (**172 assertions total**); dashboard `TopicDrill` tile subtitles now count official PMDC units apart from broader/FSc groupings (auth-gated UI verified via `tsc`/eslint + taxonomy tests; `/dashboard/practice` → `/login` checked). Feedback FAB safe-area overlap at 390px remains an open follow-up.
- **2026-12-10 turn-3 HEC drill, flashcard study & contrast pass:** `/usat/practice` now opens untimed with working Previous/Next (previously disabled until `examStarted`, trapping visitors on Q1) plus a `min-h-11` `Untimed / 60s · exam pace / 20s · speed sprint` group (`aria-pressed`), subject tabs with `role=group`, light-safe verdict text (`emerald-700`/`rose-700` + `dark:`) and `bg-[var(--signal-600)] text-white` primary controls; H1/intro state the BFAP Pre-Medical blueprint and link the USAT-M comparison. `/exams` Medical group now shows PMDC MDCAT (929), NUMS and BFAP Pre-Medical (417) side by side with legible light-mode chips (visually checked at 1440 light + dark and 390). `/flashcards` fixes a visible `409cards` missing-space join (now guarded by rendered `innerText` smoke), shows all 16 decks / 409 cards with guest flip verified on `phy-vac-01`, and `FlashcardsClient` neutral `text-white`/`bg-white/[0.06]`/`border-white/10`/`ring-white/10` utilities now use `--color-text-primary`/`--srf-2`/`--srf-3`/`--line-2` so study cards stay readable outside `.dark-surface` too. Chromium: 10 routes × 4 viewports (1440/768/390/360) = **40 pairs / 80 grid checks, 0 horizontal overflow, 0 non-env errors** + drill/pace/filter/flip/light/auth checks = **136 assertions**; screenshot-reviewed light & dark. **Open follow-ups:** at 390px the global Feedback FAB and the floating practice-utility dock still overlap lower drill/topic chrome (add safe-area offset / collapse on drill routes), and the utility dock exposes a calculator aid on no-calculator exam routes (`/usat/practice`, MDCAT/NUMS) — gate that tool by exam rules. Signed-in `/dashboard/practice/quiz` bundled-fallback banner & `McqPlayer` remain machine-verified (4/4 picker tests, build, auth-gate smoke) pending an approved-account visual pass.
- **2026-12-10 turn-4 chapter browser, resume gate & mobile dock pass:** New shared `ExamChapterBrowser` (`/practice` + `/dashboard/practice`) uses a consistent 3-step hierarchy (Test cards with `role=tab`/`aria-selected` → Subject chips in official exam order → syllabus-ordered chapter rows with status badges, own/shared split, overlap chips, separate public-drill links, Start/Resume actions) plus a `continue-strip` for in-progress runs and filter chips including `In progress`. Flashcards (public + dashboard) follow the same Test → Subject → Chapter order with `Partial NUMS fit` and held-back deck explanations. Durable resume gate (`PracticeSession`) protects saved answers on both plain reload and `?start=1` (amber non-destructive confirmation when `start=1`, primary action matched to intent), resumes across tab close via `?resume=1`, and offers a next-chapter card on full-run completion. **Fixed before commit:** (1) `?start=1` previously bypassed the gate and risked overwriting saved answers; (2) a new run's first own save could trigger its own gate; (3) `/practice/session` lacked `dark-surface`, making `glass-tile-glow` + `text-white` white-on-ivory in Daylight mode (now scoped on player, loading, gate & empty state; gate title contrast asserted **≥7:1**); (4) Feedback FAB is now hidden below `md` on `/practice/session`, keeping the bottom-centre `StudyTools` dock and Next/Finish controls clear (verified non-overlapping at 390 & 360; calculator `6×8=48` fits 390px with exam-ban note). Production Chromium: **`SMOKE_T4_ALL_OK checks=131`**, 0 horizontal overflow at 1440/390/360 across `/practice`, `/syllabus/readiness`, both syllabus pages, `/flashcards?exam=nums` and `P-01` session; desktop & 390px screenshots reviewed. **Open follow-ups:** `/topicals` lower-option FAB safe-area overlap from earlier turns remains separate; track/deck emoji tiles depend on OS emoji fonts (tofu only in bare headless containers); signed-in `/dashboard/practice`, `/dashboard/flashcards` & `McqPlayer` still await an approved-account visual pass.

## Current architecture gap discovered

The existing `lib/exams-config.ts` has four top-level categories (`mdcat`, `pma`, `nust`, `usat`) and groups several distinct exams as subtests. For example, MDCAT's super-portal currently includes NUMS and USAT-M; the engineering portal groups NUST, GIKI, LUMS and USAT-E. This is a useful inventory starting point, but it does not yet prove that each exam has a distinct enough student experience, independent question/configuration rules or a clearly scoped progress context. The USAT portal currently represents Arts/Commerce variants while other USAT variants are nested elsewhere.

**First implementation task:** map each existing route, exam ID, bank, syllabus, mock configuration and feature to the actual exam it serves. Then decide which exams need their own portal route versus an exam-specific sub-workspace inside a category portal. Do not split routes or duplicate banks until this map is complete.

## Academy and portal experience model

Use this discovery-to-learning information architecture:

1. **Apex Pakistan Academy** — the public front door. Ask what the student is preparing for and make the next step obvious. Group options by broad goal, use plain-language labels and show the exact exam names under each group.
2. **Category hub** — a short chooser and orientation page (Medical, Engineering & Computing, University Admissions & Aptitude, Defence, and a clearly separate MBBS clinical-learning area). It helps a student compare related exams without mixing their content.
3. **Public exam information page** — an indexable, exam-specific explanation of the test, verified syllabus/pattern, eligibility and available preparation.
4. **Authenticated Prep Space** — the student's focused workspace inside the same application. Its navigation, syllabus, practice, mock settings, notes, guidance, entitlement and progress are scoped to the selected exam. Keep the exam name/context visible and make switching goals intentional and easy.

**Critical UX rule:** share infrastructure and design components, not the student's cognitive context. Never mix MDCAT questions into NUMS practice, NUST mock rules into GIKI, or defence preparation into university-admission navigation. Where exams overlap, explain the overlap and keep separate exam-specific modes.

- Preserve one account and shared accessibility/design language across the academy.
- Remember the student's selected exam when useful, but always show the active context and provide a clear switch path.
- Ask for an exam goal during onboarding only when needed; allow multiple goals for students preparing for more than one test.
- Every public exam page and Prep Space must show a clear “what's included”, access/entitlement and readiness state. Do not present incomplete tracks as fully operational.
- Keep MBBS clinical notes visibly separate from pre-admission medical entrance preparation.

## Design principles

1. **Clarity before decoration.** Every screen has one dominant task and an obvious hierarchy.
2. **One design language.** Reuse tokens and components; no local random colours, radii, shadows or motion.
3. **Accessible by default.** WCAG 2.2 AA target for text, controls, focus, keyboard, labels and status messaging.
4. **Mobile-first.** The critical experience must work at 360px, 390px and 768px, then scale elegantly to desktop.
5. **Performance is design.** Avoid heavy client bundles, layout shifts, expensive blur, large autoplay media and motion that blocks content.
6. **Honest states.** Loading, empty, error, locked, offline and unavailable states must be explicit; never display guessed zeroes.
7. **Real product, not mockup.** Use actual question data, real routes and authentic user states. No fake counters or placeholder testimonials.
8. **Motion with purpose.** Respect `prefers-reduced-motion`; all animation durations and delays must collapse.
9. **Touch targets.** Aim for at least 44×44 CSS px for primary interactive controls.
10. **Consistent language.** Product naming, exam names, button labels and terminology must match across marketing and app surfaces.

## Board

### P0 — Brand and experience audit

- [ ] Confirm the brand system: Apex Pakistan as the parent academy, with MED Prep considered a medical-portal/product label only if the founder approves. Do not rename production surfaces until the decision and migration map are recorded.
- [ ] Audit homepage as the academy front door: value proposition, plain-language goal selector, exam names, free promise, first action, proof and FAQ.
- [ ] Design category hubs and a repeatable dedicated-exam-portal template; test that students can tell which exam they are in at every step.
- [ ] Create an exam/portal content matrix showing separate syllabus, question bank, practice, mock rules, notes, guidance and completion/readiness state for each exam.
- [ ] Audit navbar on desktop, tablet and mobile: hierarchy, tap targets, active state, focus, Escape, resize and scroll behaviour.
- [ ] Audit all public routes: `/`, `/exams`, `/portal/[exam]`, `/topicals`, `/past-papers`, `/daily-quiz`, `/flashcards`, `/notes`, `/blog`, `/faq`, `/pricing`, `/resources`, `/login`, `/signup`.
- [ ] Audit the complete student journey: signup → pending/approval state → dashboard → choose exam → practice → explanation → mistake notebook → flashcards/notes → mock test → progress.
- [ ] Record screenshots and issues at 360px, 390px, 768px, 1024px and 1440px. Use a consistent page/viewport checklist.
- [ ] Identify any confusing or dead CTAs, duplicate navigation, dead ends, inconsistent terminology and pages that look like separate products.
- [ ] Confirm every visible feature is actually available; label future features honestly.

### P1 — Design system and components

- [ ] Review token naming, contrast notes, spacing scale, typography scale, radius, shadows, elevation and semantic colour roles in `app/globals.css`.
- [ ] Check whether the current dark navy visual system serves the full audience and long study sessions; evaluate a light theme only as a real usability option, not novelty.
- [ ] Consolidate buttons, badges, cards, form controls, tabs, dialogs, toasts, empty states and skeletons into reusable accessible primitives.
- [ ] Remove one-off styles that conflict with the shared token system.
- [ ] Ensure visible focus rings on every keyboard-operable element.
- [ ] Ensure all inputs have persistent labels, useful validation and clear error recovery.
- [ ] Verify contrast at actual rendered states (default, hover, focus, disabled, success, warning, error).
- [ ] Ensure theme changes recolour all app surfaces without reload or flash, and persist safely.
- [ ] Audit icons for consistent size, stroke and accessible naming.
- [ ] Check motion settings and reduced-motion kill switch across every animation library and CSS animation.

### P2 — Homepage conversion and content hierarchy

- [ ] Make the hero answer: who it is for, what is free, which exams are supported, and what to click first.
- [ ] Choose one primary CTA and one secondary CTA; avoid equal-weight CTA overload.
- [ ] Make exam selection clear and fast; avoid sending students to a generic route when a specific practice route exists.
- [ ] Show only defensible live/product stats with an “as of” timestamp or remove the tile when unavailable.
- [ ] Add a playable MCQ sample on the landing page only after it is accurate, keyboard-accessible, mobile-friendly and instrumented.
- [ ] Improve social proof only with verified activity and transparent methodology; no fabricated testimonials or user counts.
- [ ] Clarify the difference between practice, topicals, mock tests, released past papers, notes and flashcards.
- [ ] Add a simple “how it works” path with concrete screenshots/real product moments.
- [ ] Reduce long-page repetition; ensure each section earns its place.
- [ ] Make footer useful: support/contact, privacy, terms, copyright and exam navigation.

### P3 — Student application UX

- [ ] Make the active exam context persistent and unmistakable across dashboard, practice, mock tests, notes and progress; provide a deliberate switcher and support multiple goals.
- [ ] Keep each portal's content and navigation scoped to its own exam; shared UI components must not silently blend exam rules or question banks.
- [ ] Simplify dashboard hierarchy: next best action, today's work, progress and navigation.
- [ ] Make practice sessions excellent: readable question, distinct options, clear selected/correct states, explanation, progress, timing and next question.
- [ ] Make mock-test flow exam-accurate and calm: instructions, timer, navigation, review, submit confirmation and results.
- [ ] Make the mistake notebook actionable: group by subject/topic and provide a one-click re-practice path.
- [ ] Make flashcards comfortable for repeated use: keyboard controls, interval labels, due/empty states and accessible flip behaviour.
- [ ] Make notes reader legible for long sessions: typography, line length, section navigation, progress and accessible print/download policy.
- [ ] Improve analytics so students understand trends without shame, misleading rankings or unsupported comparisons.
- [ ] Ensure offline mode explains what is cached, what needs a connection and how sync conflicts/errors resolve.
- [ ] Audit admin workflows separately; admin density must not leak into student UI.

### P4 — Quality, responsiveness and performance

- [ ] Run visual QA at 360, 390, 768, 1024 and 1440 widths for homepage, exam hub, login/signup, dashboard, practice, mock, notes and admin.
- [ ] Check horizontal overflow, clipped dialogs, sticky/fixed collisions, safe-area insets and keyboard overlap.
- [ ] Check touch targets and thumb reach on primary actions.
- [ ] Check loading, empty, error, offline, locked and success states for every key workflow.
- [ ] Test keyboard-only navigation and screen-reader names on critical journeys.
- [ ] Test zoom to 200% and text scaling without loss of content/functionality.
- [ ] Measure LCP, INP and CLS on mobile; set budgets before polishing micro-interactions.
- [ ] Lazy-load non-critical below-fold sections and heavy visualizations; avoid shipping large animation code to simple content routes.
- [ ] Optimize images/fonts and prevent layout shifts.
- [ ] Verify reduced motion, high contrast/forced-colours and browser fallback behaviour.

### P5 — Brand and launch polish

- [ ] Resolve brand architecture and write a one-page voice/style guide.
- [ ] Ensure favicon, app icons, OG image, PWA manifest, email templates and UI wordmark match the approved brand.
- [ ] Ensure page titles, footer, legal pages and contact details use the same public brand.
- [ ] Prepare a product walkthrough using real, non-sensitive demo content.
- [ ] Run a first-time-student usability pass with a small group; capture issues without collecting unnecessary personal data.
- [ ] Close all P0/P1 issues and all severity-1/2 bugs before the 10/10 release review.

## Design QA scorecard

Score each dimension 0–5 with evidence; a 10/10 launch target is not a subjective thumbs-up.

| Dimension | Weight | Pass condition |
|---|---:|---|
| First impression & clarity | 15% | Student understands value and next action in 5 seconds |
| Visual consistency | 15% | Shared tokens/components; no obvious one-off styling |
| Mobile usability | 20% | Core flows work at 360/390/768 with no blocking defects |
| Learning workflow UX | 20% | Practice/mock/notes/flashcards are clear and reliable |
| Accessibility | 15% | Keyboard, focus, labels, contrast and reduced motion pass |
| Performance & stability | 15% | Core Web Vitals measured; no major layout shifts or blocking JS |

Release gate: weighted score at least 4.5/5 in each category, zero unresolved critical/high-severity defects, and founder sign-off. If a dimension lacks evidence, mark it “not assessed”, not 5/5.

## Definition of done

- Visual system is consistent across marketing, student and admin surfaces.
- All critical journeys work at desktop and mobile widths.
- Accessibility and reduced-motion checks pass.
- No fake data, dead CTA, broken layout, or confusing brand mismatch.
- Performance is measured and acceptable on a mid-range mobile device and slower connection.
- Screenshots, test notes and any remaining known limitations are recorded in `IMPROVEMENT_LOG.md`.

## Agent handoff

Read `AGENTS.md`, `TODO.md`, this board and the relevant component before editing. Coordinate ownership in `ROADMAP-AGENT-BOARD.md`; one agent per tree. Stage explicit file paths. Run typecheck, targeted lint, build and visual smoke tests at the required breakpoints. Append a concise why-focused entry to `IMPROVEMENT_LOG.md`. Do not deploy to production merely because a local screenshot looks good.


## Portal clarity acceptance test

Ask a first-time student to find their exam, start relevant practice, locate its syllabus and identify the mock-test rules. They should not need staff guidance, should never encounter another exam's questions/rules by accident, and should be able to identify the active exam on every learning screen. Test both a single-exam student and a multi-exam student. Record observed confusion and fix the navigation/content model rather than adding more labels.


## Product architecture decision — Prep Spaces (supersedes earlier portal wording)

**Decision, 2026-11-08:** Apex Pakistan is one academy and one application, with dedicated, exam-specific **Prep Spaces** inside it. Do not build a separate website/domain for every exam, and do not force every student into one generic dashboard. A Prep Space is a distinct student experience, not necessarily a separate deployment or codebase.

### Student-facing structure

1. **Academy home:** discover preparation goals and continue active goals.
2. **Category hub:** orient students across a broad family (Medical & Health, Engineering & Computing, School & College, University Admissions, Careers & Recruitment, Defence, Law, International & Graduate, etc.).
3. **Public exam information page:** explain the exact exam, authority, eligibility, verified pattern/syllabus, available preparation and readiness status; provide search-friendly discovery.
4. **Authenticated Prep Space:** focused dashboard and navigation for that exam, with its own syllabus, content, tools, mock rules and progress. The active exam context stays visible. Switching goals is deliberate and simple.

Use stable exam IDs and exam-specific routes within the same product (for example, public `/exams/mdcat` and student `/learn/mdcat`; route names are illustrative and must be mapped against existing routes before implementation). Closely related exams may share a category page or reusable engine, but must not silently share content, scoring rules or progress.

### Preparation Blueprints and reusable capabilities

Each exam receives a data-driven **Preparation Blueprint** defining its audience, official authority/source, syllabus version, navigation, enabled capabilities, assessment types, mock configuration, progress metrics, readiness state and content owner. Build reusable engines/capabilities (MCQ, timed assessment, flashcards, short/long written answers, essays, speaking/listening, interview practice, study planner, past-paper library, mistake review and analytics). A blueprint activates only what genuinely serves that exam. Do not expose irrelevant tools merely because the platform supports them.

Examples (illustrative, subject to official exam research):
- **MDCAT:** subject/topic learning, MCQ bank, explanations, flashcards/spaced revision, timed practice, exam-specific mocks, mistakes and mastery analytics.
- **PMA/Defence:** verified selection-stage guide, reasoning practice, academic screening where applicable, interview/communication preparation and stage readiness. No forced medical-style flashcard or generic MCQ-first UI.
- **CSS/PMS:** compulsory/optional syllabus, current-affairs workflow, essay, precis, comprehension, descriptive answer writing, timed submissions and feedback.
- **IELTS/PTE:** distinct reading, listening, writing and speaking workflows, task feedback and full simulations; do not reduce language tests to MCQs.
- **Matric/FSc/O/A Levels:** class/board/curriculum-specific subjects, chapters, lessons, MCQs, short/long answers, numericals and board-style papers as applicable.
- **Engineering/university aptitude:** shared question-delivery components where useful, but exam-specific topic maps, question pools, timing, scoring, mock patterns and progress.

### One account, multiple goals, strict entitlements

One student account may hold multiple preparation goals. Each goal has isolated attempts, bookmarks, notes, feedback, plans, scores and progress. A student must not see another exam's private content or progress through a shared engine.

**Commercial model must be pricing-ready from the beginning.** The initial launch may offer free access or a free acquisition period to build trust and student adoption, but the product must not promise that every exam remains free forever. When monetization is enabled:
- access is controlled by explicit, server-enforced entitlements scoped to a specific exam/Prep Space and product tier;
- purchasing MDCAT unlocks MDCAT only, not every Apex exam; a student preparing for PMA or CSS needs the corresponding entitlement unless an explicitly described bundle grants it;
- bundles, trials, scholarships, sponsored access and free samples are explicit products/policies, never accidental cross-access;
- public exam pages and account creation remain discoverable; the student sees clear included/locked states and pricing before purchase;
- authorization is checked server-side for content, APIs, downloads, attempts and progress writes—not merely hidden in the UI;
- retain an auditable entitlement model with start/end dates, status, source/order reference and revocation/refund handling. Never expose payment secrets or sensitive billing data.

Do not implement payment processing or change billing in this architecture-documentation task. Monetization details, local payment providers, tax/refund terms and pricing require separate research and explicit approval.

### Architecture principles and non-goals

- Share accounts, design system, infrastructure, content tooling and reusable engines; separate student experience and data by exam.
- Do not create dozens of independent sites/domains or duplicate application infrastructure by default.
- Do not create one universal feature menu for all students.
- Do not merge exams merely because they share subjects or an MCQ engine.
- Do not promise support for an exam until its Blueprint, content, rules and core journey pass readiness review.
- Use honest states: Available, Beta, Content in progress, Coming soon, or unavailable; never market an unbuilt Prep Space as complete.
- Keep the master national exam-demand inventory broad. Portal/Prep Space grouping is a later product decision based on syllabus, exam format, candidate journey, audience overlap and content readiness—not popularity alone.
- Keep Balochistan and smaller-city coverage first-class: local-board accuracy, regional admissions guidance, low-bandwidth/mobile performance and accessible pricing/access options.

### Delivery sequence

1. Inventory current routes, exam IDs, question banks, topic maps, mock settings, progress storage, feature availability and existing user access rules.
2. Define the Exam Registry and Blueprint schema, plus server-side exam-scoped data/access boundaries. Do not migrate production data until reviewed and approved.
3. Design academy home, category discovery, public exam pages, multi-goal student home and the active Prep Space shell.
4. Build and validate MDCAT as the first complete MCQ-heavy Prep Space against the existing product.
5. Build PMA as the contrasting selection-oriented Prep Space to prove the blueprint can support a different workflow.
6. Add CSS/PMS writing workflows, then engineering/university tests, school/college and remaining categories in evidence-based waves.
7. Add pricing/entitlements only after access boundaries and product value are proven; support the launch-free phase without hardcoding a forever-free promise.

### Acceptance criteria

- A student can enter their active Prep Space without repeatedly selecting an exam.
- Each Prep Space shows only relevant navigation and capabilities.
- Exam-specific content, mock rules, attempts and progress cannot bleed across exams.
- Multiple goals work under one account with clear switching and independent progress.
- Paid entitlements can grant exactly one exam or a named bundle; unauthorized API/content access is denied server-side.
- A free launch can transition to paid access without redesigning the account or data model.
- The exam readiness matrix and public claims accurately distinguish implemented, beta and planned experiences.

**Implementation status:** this is an approved product/architecture direction recorded in planning only. It does not mean the application, database, payment system, entitlements, routes or Prep Spaces have been implemented. No code, database, deployment, billing or domain settings are changed by this decision.


## 2026-11-08 codebase audit findings

The first-pass implementation audit is recorded in `EXAM-READINESS-AUDIT.md`. Design must treat the current `/portal/[exam]` pages as public category/portal overviews, not as completed authenticated Prep Spaces. The current portal page also promises “Free forever” / “100% free … Ever”; replace those claims with the approved honest launch/access policy before public release. Subtest cards currently append a `subtest` query parameter while the active family choice is stored separately in browser localStorage; verify that the chosen exam is actually preserved through the full student journey. The shared dashboard currently exposes broad exam switching, while progress is not partitioned by exam. The next visual model must make the active Prep Space explicit and must not imply that GIKI/LUMS/HEC USAT standard/AFNS have distinct content workflows where the code does not yet support them.


The extended audit also found permanent-free claims across the signup and portal surfaces, plus a pricing page whose “pass activated” success state is client-only and does not create an access grant. Treat the pricing/access screen as a trust-critical design defect: do not show false success, lifetime access or future inclusions. Redesign it as an honest access-information page until real entitlement and payment systems exist. Public samples versus protected full preparation need an explicit product rule.


The next data model is documented in `EXAM-DATA-BOUNDARY-DESIGN.md`: one student can have multiple goals, but attempts/bookmarks/notes/flashcard reviews are scoped to a goal; the active exam selector is not an authorization boundary. UX should display locked/available states from server-authorized goal access and keep progress separate when the same student switches exams. The design is not implemented yet.


Official pattern verification also changes the UX taxonomy: standard HEC USAT has six stream variants and an essay-writing component; the existing 100-MCQ bank is the Balochistan/FATA scholarship-test variant and must be labelled separately. NUST NET has five paper types, while the current mock is specifically NET-Engineering. The design must show the selected variant and its exact readiness state, not just the parent exam name.


P0 UX/architecture constraint from the live audit: the standalone USAT/NUST/PMA practice routes import full question banks into public client components, and the shared attempt action cannot resolve bundled question keys because the live questions table is empty. Do not design a fake locked-card solution over this. Full paid banks must be delivered from server-controlled content after the active goal/variant entitlement check; only explicit sample items may be public. Show a truthful progress-empty/error state until attempts are genuinely persisted, rather than implying that local-only answers are saved.


PMDC-2026 official paper UX must show the correct 180-question structure (Biology 81, Chemistry 45, Physics 36, English 9, Logical Reasoning 9; 3 hours; no negative marking). The current 100-question mock card is not a full official-pattern paper. Until the canonical bank and server-side attempt path are repaired, label it as a custom short practice format or keep it out of the “full mock” slot. Never display a full-paper success/ready state for an empty draw.

## 2026-11-28 — Medical competitor audit design queue

### P1 — Student journey parity and UX
- [ ] Benchmark ePrepare, TestPrep Smart and MDCAT.pk using the same student tasks; capture dated screenshots and note friction rather than copying visual styling.
- [ ] Audit Apex mobile-first MDCAT journey: landing page → choose medical exam → signup → dashboard → select topic → answer MCQ → understand explanation → revisit mistake → take mock → review progress.
- [ ] Make the next best learning action obvious; connect incorrect answers to targeted revision and scheduled reattempts.
- [ ] Ensure practice, topicals, mock tests, past papers, notes and flashcards have distinct, understandable purposes and clear entry points.
- [ ] Improve question player readability, option states, explanation hierarchy, progress/timer visibility, touch targets and keyboard accessibility.
- [ ] Make analytics actionable: show weak subjects/topics and a concrete recommended next step, not decorative charts alone.
- [ ] Design clear empty/loading/error/offline/locked states; never show fabricated progress or counters.
- [ ] Test at 360px, 390px, 768px, 1024px and 1440px in light and dark themes.

### P2 — Conversion and trust presentation
- [ ] Explain exactly what medical preparation includes and which features are live, beta or planned.
- [ ] Show a real interactive MCQ sample only when fully functional and accessible.
- [ ] Present question provenance, editorial standards and verified testimonials/results transparently.
- [ ] Keep the visual identity classic, restrained, accessible and consistent; do not imitate competitor branding.

## 2026-11-28 — Homepage credibility and competitor UX follow-up

**Research provenance:** Founder-supplied public-homepage desk review of Apex, Maqsad and MDCAT Mentor. No logged-in task testing, speed measurements or analytics were supplied. Treat competitor metrics/features as unverified marketing claims; benchmark task outcomes rather than copying branding or promotional layouts.

### P0 — Make the product's promises match the experience
- [ ] Review homepage hero, feature cards, FAQ, signup, portal pages, footer and pricing/access surfaces against the actual shipped product. Every feature must be labelled Available, Beta, Planned or unavailable accurately.
- [ ] Clarify the difference between question-bank size, registered accounts, active learners, attempts and verified outcomes. Never use the question count as social proof about people.
- [ ] Reconcile the number of subjects/streams shown in marketing steps with the actual exam/signup options and registry.
- [ ] Review GIKI/LUMS/ISSB cards and journeys. Do not visually imply a complete separate Prep Space or distinct bank if the current experience reuses NUST/PMA content; show honest shared/limited/planned states.
- [ ] Remove unsupported claims about personalization, offline downloads, mocks, leaderboard, analytics, saved progress or full exam coverage unless the complete student journey has been tested.
- [ ] Ensure page content is visible and useful before client hydration; design graceful loading, empty, error and offline states instead of a permanent Loading screen.
- [ ] Align browser title, share/OG title, page heading and visible brand after founder brand approval. Avoid Apex/MED Prep/Apex Academy appearing as competing product names.
- [ ] Audit FAQ and question-source copy. Distinguish original exam-style questions, official released papers, reconstructed and memory-based content; never suggest OCR alone establishes originality or permission.
- [ ] Design a complete, accessible light theme alongside dark mode; verify contrast, focus, disabled/error/success states and system preference at mobile and desktop widths.

### P1 — Strengthen the first-time student journey
- [ ] Make the first screen explain who Apex serves, which exams are genuinely supported, what can be used immediately and the clearest next action.
- [ ] Surface a verified sample question or real product preview only when the interaction works without signup friction, is keyboard/touch accessible and reflects current content quality.
- [ ] Present the medical learning loop clearly: practice → explanation → mistake review → targeted revision → reattempt → progress evidence.
- [ ] Give distinct purposes and entry points to topicals, general practice, timed mock tests, official past papers, notes and flashcards.
- [ ] Make syllabus coverage, source provenance, mock readiness and exam/variant selection visible before a student invests time.
- [ ] Make progress analytics explain the next action, not merely display decorative numbers or rankings.

### P1 — Trust and support patterns (launch-model dependent)
- [ ] Design About, editorial standards, corrections and contact surfaces with verifiable ownership and reviewer details.
- [ ] Use student photos, testimonials, school logos, success stories and outcome metrics only after permission and evidence are confirmed; avoid fabricated or anonymous proof.
- [ ] Consider WhatsApp support/community only with moderation, privacy, safeguarding and response expectations defined.
- [ ] Do not prioritize phone-login redesign or a native app wrapper ahead of a reliable responsive web experience and tested account recovery.
- [ ] Keep conversion and acquisition UI minimal if launch is private/invite-only; for public/staged launch, show clear sample/access states and an honest signup path.

### Founder decision dependency
- [ ] Public vs private vs staged launch model remains unconfirmed. Continue universal product-truth, accessibility, responsive and content-provenance work. Hold public acquisition/social-proof design until the access model is confirmed.

**Acceptance:** First-time students can identify the correct exam, understand what is genuinely available, trust the question provenance and complete the core practice-to-revision journey without encountering false counts, unsupported claims or misleading readiness states.



## 2026-11-28 — Staged public beta + student-journey evidence audit

Founder confirmed **staged**. Design public discovery around a useful no-signup sample; clearly label beta limitations; allow controlled registration during early cohorts; do not design a fake premium checkout before entitlements and payment policy are approved.

**Evidence report:** [STAGED-LAUNCH-AUDIT.md](STAGED-LAUNCH-AUDIT.md).

### P0 — critical trust and safety states
- [ ] Security review `app/api/questions/route.ts`: it currently selects `correct_answer`, accepts arbitrary status and uses service-role access without a visible authorization check. Design only safe question payloads; no answer key before submission. Test anonymous/student/admin states.
- [ ] Remove misleading community baseline (900) and hide the tile when a real verified count is unavailable. Never use question-bank size as social proof.
- [ ] Design a genuine zero-content state for DB-backed practice: live `questions`, `question_attempts`, `question_bookmarks` all returned zero in read-only audit. Do not show a student an empty practice flow or pretend progress was saved.
- [ ] Make public sample states explicit: answer → explanation → next question → optional account creation. Show exactly what is public, beta, locked or planned.
- [ ] Show exam context on every practice/mock/review screen; do not let the shared engine imply cross-exam content is interchangeable.

### P1 — first-session value and differentiators
- [ ] Test first-question usability at 360/390/768/desktop: time to first answer, explanation legibility, keyboard/touch, next action and no dead end.
- [ ] Surface board/year past-paper provenance, key status and BUMHS material only when actual files/questions have been verified; label official/recreated/memory-based clearly.
- [ ] Verify repeated-question stars in the student UI; do not show an icon until its paper mapping is defensible.
- [ ] Pilot short syllabus-mapped notes and reviewed Urdu explanations. Add source/reviewer/date and correction affordance; no unreviewed AI-generated Urdu in public.
- [ ] Improve discovery of public `/merit-calculator`, `/syllabus/mdcat`, `/syllabus/nums` from contextual navigation/cards; code exists, but global nav/footer inspected does not directly link these tools.
- [ ] Test Google sign-in provider end-to-end. Phone field is optional signup data, not phone login; don't add OTP UI before provider/cost/abuse/support validation.
- [ ] Design an honest staged beta status and feedback channel with privacy/safeguarding boundaries; avoid unsupported About/reviewer claims or unconsented testimonials.

### P1 — competitor task benchmarking
- [ ] Use a consistent student scorecard for public/free experiences: first question, explanation clarity, 20-question review, mock entry/exit, mobile friction, signup and price boundary. Do not copy proprietary questions or rely on marketing pages alone.
- [ ] Maqsad public diagnostic is an observable benchmark; other competitor capabilities remain UNVERIFIED until tested. Record date, device, steps and screenshots.

**Acceptance:** a first-time student can discover the right exam, complete a real sample, understand its provenance and see the next step; no fake stats, dead ends, misleading readiness, or cross-exam confusion. No production DB, domain, billing or deployment-protection changes were made in this audit.


### P0 claim follow-up — footer trust copy
- [ ] Footer currently describes MED Prep as a “non-profit community initiative”. Confirm factual/legal status and make the public organization description consistent with staged beta and any future premium model; do not imply charitable status without evidence.
