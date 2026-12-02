import type { TopicalsQuestion } from "@/lib/topicals";

/**
 * Revision list for a topical chapter.
 *
 * WHY THIS EXISTS
 * ---------------
 * The drill is the only way a chapter's answers used to be reachable: click a
 * question, see the key, click the next. That is good for practice and useless
 * for revision, printing, or being found from a search engine. Competitors
 * publish the same material as readable text (EdPreps renders every chapter's
 * questions with the answer and a one-line reason), and a student revising the
 * night before a paper should not have to click through 300 items.
 *
 * HONESTY RULES (inherited from the bank, not loosened here):
 *   1. Only rows whose source printed an answer key appear. `correct_answer`
 *      null means the paper printed no key, so the row is practice-only in the
 *      drill and is absent here too. Nothing is guessed to fill a list.
 *   2. An explanation is printed only when the source itself carries one. Most
 *      rows have none, and an invented reason is worse than a blank.
 *   3. The cap keeps the page light; the count says plainly how many are shown
 *      out of how many exist, so the list never implies it is the whole bank.
 */

const OPTION_KEYS = ["A", "B", "C", "D"] as const;

type OptionKey = (typeof OPTION_KEYS)[number];

function optionText(question: TopicalsQuestion, key: OptionKey): string {
  switch (key) {
    case "A":
      return question.option_a;
    case "B":
      return question.option_b;
    case "C":
      return question.option_c;
    case "D":
      return question.option_d;
  }
}

export function ChapterRevisionList({
  questions,
  chapterTitle,
  limit = 25,
}: {
  questions: TopicalsQuestion[];
  chapterTitle: string;
  limit?: number;
}) {
  const keyed = questions.filter(
    (q): q is TopicalsQuestion & { correct_answer: OptionKey } => q.correct_answer !== null
  );
  if (keyed.length === 0) return null;

  const shown = keyed.slice(0, limit);
  const remaining = keyed.length - shown.length;

  return (
    <section
      aria-labelledby="revision-list-heading"
      className="mt-12 border-t border-[var(--line-1)] pt-10"
    >
      <details className="group">
        <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2
              id="revision-list-heading"
              className="text-lg font-extrabold text-[var(--steel-100)]"
            >
              Revision list — read the answers instead of drilling
            </h2>
            <span className="text-sm font-semibold text-[var(--signal-300)] group-open:hidden">
              Open the list
            </span>
            <span className="hidden text-sm font-semibold text-[var(--signal-300)] group-open:inline">
              Close the list
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--steel-400)]">
            {shown.length === keyed.length
              ? `All ${keyed.length} keyed ${chapterTitle} questions, with the answer the source printed.`
              : `The first ${shown.length} of ${keyed.length} keyed ${chapterTitle} questions, with the answer the source printed.`}{" "}
            Questions whose source printed no key stay in the drill as practice-only and are not listed
            here.
          </p>
        </summary>

        <ol role="list" className="mt-8 space-y-8">
          {shown.map((q, index) => (
            <li key={q.key}>
              <p className="text-sm font-semibold leading-relaxed text-[var(--steel-100)]">
                <span className="mr-2 tabular-nums text-[var(--steel-500)]">{index + 1}.</span>
                {q.question_text}
              </p>
              <ul role="list" className="mt-2 grid gap-1 text-sm text-[var(--steel-300)] sm:grid-cols-2">
                {OPTION_KEYS.map((key) => {
                  const isCorrect = key === q.correct_answer;
                  return (
                    <li
                      key={key}
                      className={
                        isCorrect
                          ? "flex gap-2 rounded-[var(--radius-sm)] bg-[var(--signal-500)]/10 px-2 py-1 font-semibold text-[var(--steel-100)]"
                          : "flex gap-2 px-2 py-1"
                      }
                    >
                      <span className="shrink-0 tabular-nums text-[var(--steel-500)]">{key}.</span>
                      <span>{optionText(q, key)}</span>
                      {isCorrect && (
                        <span className="sr-only">Correct answer</span>
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-1.5 text-xs font-semibold text-[var(--steel-400)]">
                Correct answer: {q.correct_answer} — {optionText(q, q.correct_answer)}
              </p>
              {q.explanation && (
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--steel-400)]">
                  {q.explanation}
                </p>
              )}
            </li>
          ))}
        </ol>

        {remaining > 0 && (
          <p className="mt-8 text-sm text-[var(--steel-400)]">
            {remaining} more keyed {remaining === 1 ? "question is" : "questions are"} not shown here.
            The drill covers the whole chapter, keyed and unkeyed alike.
          </p>
        )}
      </details>
    </section>
  );
}
