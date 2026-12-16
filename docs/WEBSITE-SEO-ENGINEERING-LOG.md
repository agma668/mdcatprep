# Website SEO & Engineering Work Log

## 2026-12-16 — Prevent mobile feedback control from covering topical MCQ options

- **Baseline:** `main` at `9dd4bc38f18935f4eda1b7435825d4c71a610d8d`.
- **Evidence:** `DESIGN-AGENT-BOARD.md` records a persistent 390px overlap between the global Feedback FAB and lower options on public topical drills. The same board records that the global widget is mounted by `components/feedback/FeedbackWidgetMount.tsx` and already supports a `hideBelowDesktop` mode for practice surfaces.
- **Change:** On `/topicals/*` only, pass `hideBelowDesktop=true` to the existing widget. The feedback control remains available at desktop widths; the question canvas is unobstructed on phone and tablet widths. No question content, scoring, navigation, SEO metadata, database or auth behavior changes.
- **Scope:** `components/feedback/FeedbackWidgetMount.tsx`.
- **Branch:** `fix/mobile-topicals-feedback-overlap`.
- **Validation:** Source-level scope and existing prop behavior inspected. Automated tests, build and browser viewport smoke have not yet run; require CI and preview verification at 360px, 390px, 768px and desktop before approval.
- **SEO:** No route, canonical, indexability, metadata or structured-data changes.
- **Accessibility:** Removes a fixed overlay from smaller drill viewports; desktop feedback remains keyboard reachable. Verify no lost mobile feedback pathway is needed before widening this behavior.
- **Performance:** No new dependencies or bundle changes; existing lazy-loaded widget remains unchanged.
- **Rollback:** Revert the single `path.startsWith("/topicals/")` condition in the mount predicate.
- **State:** Commit on isolated branch; PR pending creation; not merged or deployed.
