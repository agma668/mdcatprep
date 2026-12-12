import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { ExamChapterBrowser } from "@/components/practice/ExamChapterBrowser";
import { getChapterRunIndex, getExamChapterData } from "@/lib/exam-chapters";
import { resolveTrackChoice, type ExamTrackId } from "@/lib/exam-overlap";
import { getSiteUrl } from "@/lib/site";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "Chapter-Wise Entry-Test Practice — MDCAT, NUMS & HEC Pre-Medical",
  description:
    "Practise MDCAT (PMDC-2025), NUMS (2026 TOS) and HEC Balochistan & ex-FATA Pre-Medical scholarship questions in official syllabus order. Shared FSc chapters work across all three tests; start from Question 1 or resume where you left off.",
  keywords: [
    "MDCAT chapter wise practice",
    "MDCAT MCQs by chapter PMDC 2025",
    "NUMS 2026 syllabus MCQs",
    "HEC Pre-Medical scholarship test practice",
    "BFAP Pre-Medical MCQs",
    "MDCAT NUMS shared chapters",
    "free MDCAT practice no signup",
  ],
  alternates: { canonical: "/practice" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/practice`,
    title: "Chapter-Wise MDCAT, NUMS & HEC Pre-Medical Practice | MED Prep",
    description:
      "Pick your test, subject and syllabus chapter. Own-bank + shared FSc questions, honest readiness counts, public topical drills and on-device resume.",
    siteName: "MED Prep",
    images: [{ url: `${siteUrl}/og.png`, width: 1200, height: 630, alt: "Chapter-wise entry-test practice — MED Prep" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Chapter-Wise MDCAT, NUMS & HEC Pre-Medical Practice | MED Prep",
    description: "Test → subject → syllabus chapters. Start from Q1 or resume on your device.",
    images: [`${siteUrl}/og.png`],
  },
};

function isTrack(v: string | undefined): v is ExamTrackId {
  return v === "mdcat" || v === "nums" || v === "bfap";
}

export default async function PublicPracticePage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string; college?: string; subject?: string }>;
}) {
  const params = await searchParams;
  const choice = resolveTrackChoice(params.exam ?? params.college);
  const track = isTrack(params.exam) ? params.exam : choice.track;
  const data = getExamChapterData();
  const runIndex = getChapterRunIndex();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Chapter-wise entry-test practice — MDCAT, NUMS & HEC Pre-Medical",
    url: `${siteUrl}/practice`,
    description: metadata.description ?? undefined,
    isPartOf: { "@type": "WebSite", name: "MED Prep", url: siteUrl },
    about: (["mdcat", "nums", "bfap"] as const).map((id) => ({
      "@type": "Course",
      name: data.tracks[id].label,
      description: `${data.tracks[id].pattern}. ${data.tracks[id].differentiator}`,
      provider: { "@type": "Organization", name: "MED Prep", url: siteUrl },
    })),
  };

  return (
    <div className="dark-surface min-h-screen bg-[#0a0a0a] font-sans text-white antialiased">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main className="pt-28 pb-16">
        <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
          <nav aria-label="Breadcrumb" className="mb-4 text-xs text-[var(--color-text-muted)]">
            <Link href="/" className="hover:text-white">Home</Link>
            <span className="mx-1.5">/</span>
            <Link href="/exams" className="hover:text-white">Tests</Link>
            <span className="mx-1.5">/</span>
            <span className="text-[var(--color-text-secondary)]">Chapter Practice</span>
          </nav>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            Free, no signup · progress saved on your device
          </p>
          <h1 className="mb-3 max-w-3xl text-3xl font-extrabold tracking-tight text-gradient-brand sm:text-4xl">
            Practise by test, subject and syllabus chapter
          </h1>
          <p className="mb-4 max-w-3xl text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-base">
            Cell Structure and Function (B-04 / NB-04), Chemical Equilibrium (C-06 / NC-06), Current
            Electricity and dozens more FSc chapters overlap across <strong className="text-[var(--color-text-secondary)]">PMDC MDCAT</strong>,{" "}
            <strong className="text-[var(--color-text-secondary)]">NUMS</strong> and the{" "}
            <strong className="text-[var(--color-text-secondary)]">HEC Balochistan &amp; ex-FATA Pre-Medical scholarship</strong> paper.
            Each test below keeps its own official chapter order and paper weights, while eligible shared
            originals are available in every matching view — with exact twins counted once and PMDC-only
            units kept out of NUMS.
          </p>
          <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <Link href="/syllabus/readiness#tracks" className="font-bold text-[var(--color-primary-light)] hover:underline">
              Bank readiness &amp; sorting table →
            </Link>
            <Link href="/topicals" className="font-semibold text-[var(--color-text-secondary)] hover:text-white">
              Cleared official sample &amp; topical rights register →
            </Link>
            <Link href="/past-papers" className="font-semibold text-[var(--color-text-secondary)] hover:text-white">
              Past papers →
            </Link>
            <Link href="/notes" className="font-semibold text-[var(--color-text-secondary)] hover:text-white">
              Deep notes →
            </Link>
            <Link href="/flashcards" className="font-semibold text-[var(--color-text-secondary)] hover:text-white">
              Spaced-repetition flashcards →
            </Link>
          </div>

          <section
            aria-label="PMDC format sample"
            className="mb-8 flex flex-col gap-4 rounded-[var(--radius-lg)] border border-emerald-400/25 bg-emerald-500/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="max-w-2xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                Official PMDC blueprint · no signup
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-white">
                Try a 10-question PMDC-format sample first
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-white/65">
                Biology 4 · Chemistry 2 · Physics 2 · English 1 · Logical Reasoning 1, on a 12-minute suggested
                clock with no negative marking and full answer review at submit. Original exam-style items on
                official PMDC proportions — not a past paper. The full 180-MCQ / 3h 30m blueprint mock and NUMS
                Paper-I 150-MCQ mock are in your dashboard.
              </p>
            </div>
            <Link
              href="/practice/sample"
              data-testid="pmdc-sample-cta"
              className="inline-flex shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-emerald-400 px-5 py-2.5 text-sm font-extrabold text-emerald-950 transition-colors hover:bg-emerald-300"
            >
              Start 10-MCQ sample →
            </Link>
          </section>

          <ExamChapterBrowser
            catalogs={data.tracks}
            runIndex={runIndex}
            initialTrack={track}
            initialSubject={params.subject ?? null}
            initialBoard={choice.prepTestId}
            boardLabel={choice.boardLabel}
            signedIn={false}
          />

          <section aria-label="How chapter runs and shared questions work" className="mt-12 grid gap-4 border-t border-white/10 pt-8 md:grid-cols-3">
            <div>
              <h2 className="text-sm font-extrabold text-[var(--color-text-primary)]">Why the same chapter appears in all three tests</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
                PMDC-2025 and NUMS-2026 publish different unit lists over largely the same FSc science core.
                We map each original item once, then expose it under every syllabus that actually tests it —
                own-bank items first, shared items clearly badged, identical re-lettered twins collapsed in the run.
              </p>
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-[var(--color-text-primary)]">Start from Q1 or pick up where you stopped</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
                Every chapter saves your answers and cursor on this device across reloads and closed tabs. If the
                question set changes, a fingerprint check prevents old answers from attaching to new questions.{" "}
                <Link href="/signup" className="font-semibold text-[var(--color-primary-light)] hover:underline">Create a free account</Link>{" "}
                for cross-device sync, streaks and weak-area planning.
              </p>
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-[var(--color-text-primary)]">Original bank vs public topical bank</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
                Chapter runs use our keyed original items. &ldquo;Public drill&rdquo; links open the larger imported topical
                bank where it has been mapped; its exact keyed vs unkeyed count is shown before you enter, and
                unkeyed rows are never silently scored as verified keys. See{" "}
                <Link href="/syllabus/readiness#mdcat" className="font-semibold text-[var(--color-primary-light)] hover:underline">Readiness</Link>{" "}
                for what is complete and what is still in review.
              </p>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
