# Engineering Agent Board — Apex Pakistan / MED Prep

> Scope: dependency security, application reliability, build health and cross-cutting engineering quality. Maintained separately from SEO, design and question-content ownership.

## Active change — 2026-12-29

- **P0:** Upgrade Next.js and matching ESLint config from 16.2.10 to 16.5.3.
- Official vendor security release: https://nextjs.org/blog/december-2026-security-release (2026-12-15).
- npm stable latest checked 2026-12-29: 16.5.3; 16.6.0 is canary and is not selected.
- Branch: `security/nextjs-16-5-3-dec-2026`.
- Scope: `package.json`, `package-lock.json`.
- Lockfile regenerated with npm 11.21.3 under Node 24.24.0; no hand edits.
- Validation: `npm ci` passed; `npm run lint` passed (0 errors, 51 warnings); `npx tsc --noEmit` passed; test suite passed 245/245 with test concurrency 1; `npm run build` passed.
- Residual: npm audit still reports 12 transitive advisories (8 moderate, 3 high, 1 critical); these are not claimed fixed by the Next.js bump and need a separate dependency-triage task.
- No production settings, secrets, auth, database or deployment were changed.

## Prioritized backlog

1. **P0:** Review and merge the Next.js security upgrade only after PR checks and preview smoke tests.
2. **P0:** Owner-controlled verification of production `CRON_SECRET`; never handle or publish its value.
3. **P1:** Triage remaining npm audit advisories, starting with the critical `cross-spawn` dependency chain; keep fixes semver-safe and independently tested.
4. **P1:** Re-run public route/canonical/sitemap audit against the active production alias.
5. **P1:** Measure and reduce the 3,716-question Biology mixed-bank HTML payload without changing question order or answer behavior.
6. **P1:** Improve discoverability and revision of reviewed worked explanations; coordinate with content owner.
7. **P2:** Collect field Core Web Vitals and accessibility evidence across mobile and desktop.

## Coordination and safety

- Do not edit files owned by active design, SEO, question-bank or content agents.
- Keep dependency updates isolated and reversible.
- Never merge, deploy, modify production environment variables, change auth/security settings, billing, domains or production database state.
- Record actual command results; distinguish source checks, CI, preview and production evidence.
