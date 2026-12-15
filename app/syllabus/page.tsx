import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { CONTENT_REVIEWED_ON, formatReviewedOn } from "@/lib/dated-claims";
import { getFirstPartyPublicCounts } from "@/lib/public-content-counts";
import { getSiteUrl } from "@/lib/site";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "Official Exam Syllabi & Paper Patterns — MDCAT, NUMS & HEC Pre-Medical",
  description:
    "Verified official paper patterns, syllabus scope, exclusions and live bank readiness for PMDC MDCAT, NUMS-2026 and the HEC Balochistan & ex-FATA Pre-Medical scholarship test.",
  alternates: { canonical: "/syllabus" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/syllabus`,
    title: "Syllabi & Official Paper Patterns | MED Prep",
    description: "Official blueprints, syllabus scope and honest per-unit bank readiness.",
    siteName: "MED Prep",
  },
};

export default function SyllabusHubPage() {
  const counts = getFirstPartyPublicCounts();
  const cards = [
    {
      title: "PMDC MDCAT",
      pattern: "180 MCQs · 3h 30m (210 min) · no negative marking",
      split: "Biology 81 · Chemistry 45 · Physics 36 · English 9 · Logical Reasoning 9",
      scope: "PMDC-2025 curriculum (used for MDCAT 2026): 61 units tracked; English/LR sub-headings pending verbatim PDF transcription.",
      supply: `${counts.mdcatPlayable.toLocaleString("en-US")} deduped playable first-party MCQs (own + shared twins collapsed)`,
      href: "/syllabus/mdcat",
      practice: "/practice?exam=mdcat",
      mock: "/dashboard/mock-test?format=pmdc-180",
      mockLabel: "180-MCQ blueprint mock",
    },
    {
      title: "NUMS MDCAT 2026",
      pattern: "Paper-I 150 MCQs · 2h 45m + Paper-II 50 psych · 15m · no negative",
      split: "Paper-I: Biology 55 · Chemistry 40 · Physics 40 · English 15 · pass 55% MBBS / 50% BDS",
      scope: "51 TOS areas → 48 rows (NE-03–05 merged under NE-02); PMDC-only units and National-MDCAT Logical Reasoning excluded. Paper-II content page is blank in NUMS's PDF.",
      supply: `${counts.numsPlayable.toLocaleString("en-US")} shared first-party MCQs mapped to NUMS TOS areas`,
      href: "/syllabus/nums",
      practice: "/practice?exam=nums",
      mock: "/dashboard/mock-test?format=nums-150",
      mockLabel: "150-MCQ Paper-I mock",
    },
    {
      title: "HEC Pre-Medical (Balochistan & ex-FATA)",
      pattern: "100 MCQs · 100 min · 50% pass · no essays",
      split: "Verbal 26 · Quantitative 32 · Biology 20 · Physics 11 · Chemistry 11",
      scope: "Scholarship variant (stored choice: HEC USAT-M) — distinct from standard HEC USAT-M (75 MCQs + 2 essays, 40 min), which stays marked coming soon here.",
      supply: `${counts.bfapPlayable.toLocaleString("en-US")} deduped playable MCQs (HEC own + shared FSc)`,
      href: "/usat/practice",
      practice: "/practice?exam=usat",
      mock: "/dashboard/mock-test?format=usat-m",
      mockLabel: "100-MCQ scholarship mock",
    },
  ] as const;

  return (
    <div className="min-h-screen bg-[var(--field-1)] font-sans text-[var(--steel-100)] antialiased">
      <Navbar />
      <main className="container-page pb-16 pt-28">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-[var(--steel-400)]">
          <Link href="/" className="hover:text-[var(--steel-100)]">Home</Link>
          <span className="mx-1.5">/</span>
          <span className="text-[var(--steel-300)]">Syllabi &amp; Paper Patterns</span>
        </nav>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--signal-300)]">
          Official sources only · checked {formatReviewedOn(CONTENT_REVIEWED_ON)}
        </p>
        <h1 className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">
          Syllabi, paper patterns and what our bank actually covers
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--steel-300)] sm:text-base">
          Each test keeps its own authority, clock, section split and exclusions. Mocks built on an
          official blueprint use original exam-style items — never past papers — and overlapping
          shared chapters are counted once per test, never summed across tests.
        </p>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {cards.map((c) => (
            <article key={c.title} className="dark-surface glass-tile-glow flex flex-col rounded-[var(--radius-lg)] border border-white/10 p-6">
              <h2 className="text-xl font-extrabold text-white">{c.title}</h2>
              <p className="mt-2 text-xs font-bold text-emerald-300">{c.pattern}</p>
              <p className="mt-2 text-xs leading-relaxed text-white/75">{c.split}</p>
              <p className="mt-3 text-xs leading-relaxed text-white/60">{c.scope}</p>
              <p className="mt-3 text-xs font-semibold text-white/80">{c.supply}</p>
              <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-5 text-xs font-semibold">
                <Link href={c.href} className="text-[var(--signal-300)] hover:underline">Scope &amp; sources →</Link>
                <Link href={c.practice} className="text-[var(--signal-300)] hover:underline">Chapter practice →</Link>
                <Link href={c.mock} className="text-[var(--signal-300)] hover:underline">{c.mockLabel} →</Link>
              </div>
            </article>
          ))}
        </div>

        <section className="mt-10 grid gap-4 border-t border-white/10 pt-8 md:grid-cols-3">
          <div>
            <h2 className="text-sm font-extrabold text-[var(--steel-100)]">Live unit-by-unit readiness</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--steel-300)]">
              Exact original counts, shared-item counts, withheld/rights-held rows and distractor autopsies,
              generated from the live banks and pinned read-only audits.
            </p>
            <Link href="/syllabus/readiness" className="mt-2 inline-block text-xs font-bold text-[var(--signal-300)] hover:underline">
              Open readiness table →
            </Link>
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-[var(--steel-100)]">Merit &amp; aggregate planning</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--steel-300)]">
              Work out MDCAT / NUMS aggregates from your own Matric, FSc and test marks, then check each
              college&apos;s published formula rather than relying on a single hearsay number.
            </p>
            <Link href="/merit-calculator" className="mt-2 inline-block text-xs font-bold text-[var(--signal-300)] hover:underline">
              Open merit calculator →
            </Link>
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-[var(--steel-100)]">Corrections &amp; source challenges</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--steel-300)]">
              Spot a wrong key, stale notice or unclear provenance? Send the item key or URL with the
              primary reference — disputed rows are held first.
            </p>
            <Link href="/copyright#editorial" className="mt-2 inline-block text-xs font-bold text-[var(--signal-300)] hover:underline">
              Editorial &amp; takedown policy →
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
