import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import { MockTestPlayer } from "@/app/dashboard/mock-test/test/MockTestPlayer";
import { buildTrackMockPaper } from "@/lib/exam-mock";
import { PMDC_SAMPLE_SPEC, normalizeSeed, scoringRuleLabel } from "@/lib/exam-mock-core";
import { toQuizQuestion } from "@/lib/questions";

export const metadata: Metadata = {
  title: "PMDC MDCAT Format Sample — 10 Original MCQs, No Signup",
  description:
    "Try 10 original exam-style MCQs across all five PMDC MDCAT sections (Biology, Chemistry, Physics, English, Logical Reasoning) with no negative marking and full answer review. Not a past paper.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/practice/sample" },
};

export const dynamic = "force-dynamic";

export default async function PublicPmdcSamplePage({
  searchParams,
}: {
  searchParams: Promise<{ seed?: string }>;
}) {
  const { seed: rawSeed } = await searchParams;
  const seed = normalizeSeed(rawSeed) || crypto.randomUUID();
  const built = buildTrackMockPaper("mdcat", PMDC_SAMPLE_SPEC, { seed, strict: true });
  const questions = built.questions.map((q) => ({ ...toQuizQuestion(q), id: undefined, key: q.key }));

  return (
    <div className="dark-surface min-h-screen bg-[#0a0a0a] font-sans text-white antialiased">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-4 pt-28 pb-14 md:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-white/55">
          <Link href="/practice" className="font-semibold text-[var(--color-primary-light)] hover:underline">
            ← Chapter practice
          </Link>
          <span>Sample only · answers are not added to account stats</span>
        </div>
        <div className="mb-5 rounded-[var(--radius-md)] border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-white/65">
          <p className="font-bold text-white/85">{scoringRuleLabel()}</p>
          <p className="mt-1">{PMDC_SAMPLE_SPEC.provenance}</p>
          <p className="mt-2 text-white/55">
            Want the real-length run?{" "}
            <Link href="/dashboard/mock-test?format=pmdc-180" className="font-semibold text-[var(--color-primary-light)] hover:underline">
              Full 180-MCQ · 3h 30m PMDC mock
            </Link>{" "}
            (free account) or{" "}
            <Link href="/signup?exam=mdcat" className="font-semibold text-[var(--color-primary-light)] hover:underline">
              create a free account
            </Link>
            .
          </p>
        </div>
        <MockTestPlayer
          questions={questions}
          durationMinutes={built.spec.minutes}
          recordAttempts={false}
          title={built.spec.title}
          rulesNote={`${scoringRuleLabel()} · Original items, not a past paper.`}
          exitHref="/practice"
          exitLabel="Back to chapter practice"
          againLabel="Back to chapters"
        />
        <div className="mt-8 text-center text-xs text-white/55">
          <Link href="/practice/sample" className="font-semibold text-[var(--color-primary-light)] hover:underline">
            Draw a fresh 10-question sample →
          </Link>
        </div>
      </main>
    </div>
  );
}
