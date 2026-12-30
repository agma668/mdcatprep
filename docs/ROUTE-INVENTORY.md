# Route inventory and indexability (historical baseline: 2026-11-22)

> **Snapshot status (2026-12-26):** The counts and route findings below are the original 2026-11-22 crawl, not a current production audit. Do not use the 94-URL count or the route lists below as today's sitemap inventory without regenerating this report against the current production deployment.

Phase 0 deliverable: one place that says what every route is, whether search engines may index it, and
which crawl bugs are known. It is generated from the running site, not typed by hand — re-run:

```bash
node scripts/audit-routes.mjs http://localhost:3111
```

The audit fetches every URL in `/sitemap.xml`, checks status, canonical, `robots` meta, duplicate
titles and missing descriptions, then checks the private list for `noindex`. A pass is
**0 problems**.

## Current result (historical crawl: 2026-11-22)

| Check | Result |
|---|---|
| Sitemap URLs submitted | **94** (75 static/hub + 19 whole-paper set pages) |
| Sitemap URLs returning 200 | 94 |
| Self-canonical | 94 (0 pointing at the site root) |
| Duplicate titles | 0 |
| Missing meta description | 0 |
| Private routes with `noindex, nofollow` | 13 of 13 |

`app/robots.ts` blocks `/admin`, `/dashboard`, `/api/`, `/login`, `/signup`, `/pending`, `/rejected`,
`/suspended`, `/forgot-password`, `/reset-password`, `/account-deleted`. Every one of those now also
ships a matching `noindex` meta tag; before this pass, ten of them shipped `index, follow` while being
disallowed in robots.txt — a contradiction crawlers report.

## Route classes (historical crawl: 2026-11-22)

**Indexable, in the sitemap** (from `lib/seo-pages.ts`, the single list the sitemap and IndexNow share):
home, `/diagnostic`, `/resources`, `/daily-quiz`, `/faq`, `/flashcards`, `/topicals`, `/notes` and its
five subject pages, `/past-papers` and its 10 board pages, `/blog`, `/blog/mdcat-guide`, `/privacy`,
`/copyright`, plus every chapter drill and whole-paper set under `/topicals/<subject>/<chapter>`.

**Indexable, public, but NOT in the sitemap** (deliberate omissions in the 2026-11-22 snapshot):
`/exams`, `/pricing`, `/nust/practice`, `/usat/practice`, `/pma/practice`. They returned 200 and were
not noindex in that snapshot, so they could be indexed if linked; they were simply not submitted.
Do not assume these omissions remain current: compare the current `SEO_PAGES` registry and a fresh
crawl before changing sitemap membership.

**Noindex, blocked from crawling** (2026-11-22 snapshot): `/login`, `/signup`, `/pending`, `/rejected`,
`/suspended`, `/forgot-password`, `/reset-password`, `/account-deleted`, `/practice/session`,
`/offline-practice`.

**Noindex, session-scoped app** (2026-11-22 snapshot): `/dashboard` and all its children (layout-level noindex),
`/admin` and all its children (layout-level noindex).

## Crawl bugs found and fixed in the 2026-11-22 pass

1. **Three sitemap URLs were 404s.** `/topicals/biology`, `/topicals/chemistry`, `/topicals/physics`
   were submitted but no `app/topicals/[subject]/page.tsx` route exists — only the hub and the
   `/topicals/<subject>/<chapter>` drills. Each returned a 404 shell that itself carried noindex: the
   exact submitted-versus-noindex contradiction `lib/seo-pages.ts` documents as forbidden. Removed.
2. **Nineteen real pages were never submitted.** Whole-paper set pages (`past-paper-<year>`,
   `mixed-bank`) are prerendered and content-full but were excluded from `topicalDrillPaths()`. Added.
3. **Five canonical tags pointed at the homepage.** `/diagnostic`, `/privacy`, `/copyright` (and the
   error paths of `/past-papers/[board]`) had no explicit canonical, so Next fell back to the root — telling
   search engines they were duplicates of the homepage. Each now declares its own.
4. **One board page was unreachable at its own URL.** `SZABMU MDCAT (reconducted)` slugged to
   `szabmu-mdcat-reconducted-` (trailing separator, never stripped), while the sitemap submitted
   `szabmu-mdcat-reconducted`. Slugs are now normalised on both sides of the contract.
5. **Ten private routes were crawlable in practice.** robots.txt only stops a polite crawler from
   *fetching*; a page that is disallowed but linked can still be indexed from the link text. All now
   ship `noindex, nofollow` as well.
6. **`/copyright` had no meta description.**

## Link integrity (historical crawl: 2026-11-22)

`node scripts/audit-links.mjs` crawled 97 pages and 103 internal links: **0 broken links, 0 dead anchors**.
The only remaining findings were four links from public pages to `/dashboard*`, which redirect signed-out
visitors to `/login` — correct behaviour, listed for information.

Fixed in that pass: five blog cards linked to unwritten guides (now plain "In progress" cards, no href),
the shared navbar/footer used homepage-only anchor fragments so they were dead on ~90 pages, and
`#cta` never existed (the section id is `register`).

## Known issues from the 2026-11-22 audit (re-check before acting)

- `/nust/practice`, `/usat/practice`, `/pma/practice` were public client components that imported
  full question banks, so answer keys and explanations were shipped to the browser. This was tracked
  in `NEXT-WAVE-BUILD-QUEUE.md`; re-check current route ownership and architecture before changing it.
- `/topicals/biology/mixed-bank` served 3,716 questions and was approximately 1.7 MB of HTML. The drill
  rendered one question at a time, so payload pagination was identified as a contained follow-up.
- Three brand names were live (MED Prep / Apex Pakistan / MED); founder decision (A3) was pending.
- The canonical host was `https://edweb-nine.vercel.app` pending the A4 domain decision.

## Addendum — 2026-12-26: sitemap lastmod correction

The 2026-11-22 known-issues list incorrectly says sitemap `lastModified` uses `new Date()` on every build.
That issue is resolved in current `main`:

- `app/sitemap.ts` imports `CONTENT_REVIEWED_ON` from `lib/dated-claims.ts`.
- Every sitemap entry uses `new Date(`${CONTENT_REVIEWED_ON}T00:00:00Z`)`.
- `lib/dated-claims.ts` currently sets `CONTENT_REVIEWED_ON = '2026-12-11'`.
- The source comment explicitly rejects build-time `new Date()` because it falsely marks every URL as freshly modified.

This is source-code verification, not a fresh live crawl. Public inspection of the configured production host's
`/sitemap.xml`, `/robots.txt` and homepage was attempted on 2026-12-26 but the inspection service could
not retrieve those URLs. A current status/canonical/indexability count is therefore **not verified** in this
addendum. Re-run `node scripts/audit-routes.mjs <current-production-origin>` and
`node scripts/audit-links.mjs` against the current deployment before replacing the historical counts above.

## Addendum — 2026-12-30 live production crawl

A fresh read-only crawl was completed against the publicly accessible production alias
`https://edweb-nine.vercel.app` on 2026-12-30 using the repository's own
`node scripts/audit-routes.mjs https://edweb-nine.vercel.app` script.

| Check | Live result |
|---|---|
| `/sitemap.xml` | **200** |
| Unique sitemap URLs | **53** |
| Sitemap URLs returning 200 | **53** |
| Self-canonical URLs | **53** |
| Duplicate titles | **0** |
| Missing descriptions | **0** |
| Private routes checked | **13** |
| Private routes with `noindex, nofollow` | **13 of 13** |
| Audit problems | **0** |
| `/robots.txt` | **200** |

All 53 sitemap entries use the single canonical host `https://edweb-nine.vercel.app`.
The live sitemap includes `/exams`, `/pricing`, the dedicated portal routes and the current
topic-drill URLs. The previous 94-URL count remains only a 2026-11-22 historical snapshot.

Direct live checks also returned 200, self-canonical and `index, follow` for the homepage,
`/exams` and `/portal/mdcat`.

### Historical mixed-bank route re-check

The 2026-11-22 note that `/topicals/biology/mixed-bank` served 3,716 questions in approximately
1.7 MB of HTML is no longer an active route finding:

- The live path returns **404** with `noindex`.
- It is absent from the current 53-URL sitemap.
- The live `/topicals` hub has no link to that path.
- The current dynamic topical route only serves the subject/chapter or set paths enumerated by
  `TOPICALS_SUBJECTS`; `dynamicParams = false` deliberately rejects unenumerated paths.

Do not implement payload pagination for this removed path. The `Mixed Bank` label remains in
historical/source bank data, but any decision to expose it again needs a separate product, rights
and content-quality review.

### Sitemap lastmod note

All 53 current entries return the same `lastmod` value, `2026-12-11T00:00:00.000Z`, sourced from
`CONTENT_REVIEWED_ON`. This is a deliberate reviewed-on date rather than a build timestamp, but it
is not a per-URL modification date. A future improvement may introduce per-page reviewed/updated
dates only when those dates can be maintained accurately; do not replace this with `new Date()`
on every build.

### Remaining verification boundary

The live route audit above is complete and returned zero problems. A separate live internal-link
audit was attempted on 2026-12-30 but the execution service returned an internal error before
producing a result; no new link-integrity result is claimed.
