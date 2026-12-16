import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getSiteUrl } from "@/lib/site";
import { adjacentQuestions, getQuestionPage, questionPagePath } from "@/lib/question-pages";

const siteUrl = getSiteUrl();

const linkFocus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--signal-300)]";

const LETTERS = ["A", "B", "C", "D"] as const;

function optionText(
  q: { option_a: string; option_b: string; option_c: string; option_d: string },
  letter: (typeof LETTERS)[number],
): string {
  return letter === "A" ? q.option_a : letter === "B" ? q.option_b : letter === "C" ? q.option_c : q.option_d;
}

type Props = { params: Promise<{ key: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { key } = await params;
  const found = getQuestionPage(key);
  if (!found) return { title: "Question not found" };
  const { q, subjectName, chapterTitle, explanation } = found;
  const stem = q.question_text.replace(/\s+/g, " ").trim();
  const short = stem.length > 62 ? `${stem.slice(0, 59).trimEnd()}…` : stem;
  const title = `${short} — ${subjectName} ${chapterTitle} MCQ`;
  const description = explanation
    ? `${stem} The printed answer key and the source's own explanation for this ${subjectName} ${chapterTitle} MCQ.`
    : `${stem} The printed answer key and source for this ${subjectName} ${chapterTitle} MCQ. Free practice, no signup needed.`;
  return {
    title,
    description,
    alternates: { canonical: questionPagePath(q.key) },
    // A key-only page is useful to the student holding the link, but it is not
    // a page we would want a search engine to rank: the reasoning is missing.
    robots: explanation ? undefined : { index: false, follow: true },
    openGraph: {
      type: "article",
      url: `${siteUrl}${questionPagePath(q.key)}`,
      title: `${title} | MED Prep`,
      description,
      siteName: "MED Prep",
    },
  };
}

export default async function QuestionPage({ params }: Props) {
  const { key } = await params;
  const found = getQuestionPage(key);
  if (!found) notFound();
  const { q, subjectName, chapterTitle, subjectSlug, chapterSlug, explanation } = found;
  const { previous, next } = adjacentQuestions(q.key);
  const chapterHref = `/topicals/${subjectSlug}/${chapterSlug}`;

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-10 md:py-14">
        <Breadcrumbs
          items={[
            { name: "Topicals", href: "/topicals" },
            { name: subjectName, href: `/topicals/${subjectSlug}` },
            { name: chapterTitle, href: chapterHref },
            { name: "Question" },
          ]}
        />

        <p className="text-xs uppercase tracking-wide text-[var(--steel-400)]">
          {subjectName} · {chapterTitle} · {q.source}
        </p>

        <h1 className="mt-3 text-xl md:text-2xl font-semibold leading-relaxed text-[var(--steel-100)]">
          {q.question_text}
        </h1>

        <div className="mt-6 space-y-2.5">
          {LETTERS.map((letter) => {
            const isAnswer = letter === q.correct_answer;
            return (
              <div
                key={letter}
                className={`flex items-start gap-3 rounded-[var(--radius-md)] border px-4 py-3 ${
                  isAnswer
                    ? "border-[var(--ok)]/60 bg-[var(--ok)]/10"
                    : "border-[var(--line-2)] bg-white/[0.04]"
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/[0.08] text-xs font-bold text-[var(--steel-200)]">
                  {letter}
                </span>
                <span className="flex-1 text-sm text-[var(--steel-200)]">{optionText(q, letter)}</span>
                {isAnswer && <span className="shrink-0 text-xs font-semibold text-[var(--ok)]">key</span>}
              </div>
            );
          })}
        </div>

        <section className="mt-6 rounded-[var(--radius-md)] border border-[var(--signal-500)]/25 bg-[var(--signal-500)]/10 px-4 py-4">
          <p className="text-sm text-[var(--steel-200)]">
            <span className="font-semibold text-[var(--signal-300)]">Printed key: </span>
            {q.correct_answer} — {optionText(q, q.correct_answer as (typeof LETTERS)[number])}
          </p>
          {explanation ? (
            <p className="mt-2 border-t border-[var(--signal-500)]/20 pt-2 text-sm text-[var(--steel-300)]">
              {explanation}
            </p>
          ) : (
            <p className="mt-2 border-t border-[var(--signal-500)]/20 pt-2 text-sm text-[var(--steel-300)]">
              The source of this question printed the answer key but no written explanation, so none is
              shown here. Reason it through in the drill, where you can test yourself on it again.
            </p>
          )}
        </section>

        <p className="mt-4 text-xs text-[var(--steel-400)]">
          Source label as recorded in our bank: {q.source}. This page reproduces the question as the
          source printed it and never rewrites it.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href={chapterHref}
            className={`rounded-[var(--radius-md)] border border-[var(--line-2)] px-4 py-2 text-sm text-[var(--steel-200)] hover:border-[var(--signal-500)]/40 ${linkFocus}`}
          >
            Practise all {chapterTitle} MCQs
          </Link>
          <Link href="/topicals" className={`text-sm text-[var(--signal-300)] hover:underline ${linkFocus}`}>
            Browse every subject
          </Link>
        </div>

        {(previous || next) && (
          <nav
            aria-label="Adjacent questions"
            className="mt-8 flex items-center justify-between gap-3 border-t border-[var(--line-2)] pt-4 text-sm"
          >
            {previous ? (
              <Link
                href={questionPagePath(previous.key)}
                className={`text-[var(--signal-300)] hover:underline ${linkFocus}`}
              >
                ← Previous question
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={questionPagePath(next.key)}
                className={`text-[var(--signal-300)] hover:underline ${linkFocus}`}
              >
                Next question →
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </main>
      <Footer />
    </>
  );
}
