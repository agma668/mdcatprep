"use client";

// The /topicals drill player for guests. Deliberately SEPARATE from
// PracticeSession: that player records attempts (Supabase / offline queue),
// which needs an account to make sense of. Topicals are a public SEO surface —
// progress is device-local state for the run, nothing is recorded, and the
// honest note says so. Rendering follows the same option-grid vocabulary as
// QuizOptions so the look matches the rest of the platform.

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import type { TopicalsQuestion } from "@/lib/topicals";

const LETTERS = ["A", "B", "C", "D"] as const;
type RunLimit = 10 | 25 | null;

function optionText(q: TopicalsQuestion, letter: (typeof LETTERS)[number]): string {
  switch (letter) {
    case "A":
      return q.option_a;
    case "B":
      return q.option_b;
    case "C":
      return q.option_c;
    case "D":
      return q.option_d;
  }
}

const controlFocus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--signal-300)]";

function SegmentButton({
  active,
  onClick,
  children,
  label,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] px-3 text-xs font-semibold tabular-nums transition-colors ${controlFocus} ${
        active
          ? "bg-[var(--signal-500)]/20 text-[var(--signal-200)] ring-1 ring-[var(--signal-500)]/45"
          : "text-[var(--steel-300)] hover:bg-white/[0.06] hover:text-[var(--steel-100)]"
      }`}
    >
      {children}
    </button>
  );
}

export function TopicalDrill({
  questions,
  subjectName,
  chapterTitle,
}: {
  questions: TopicalsQuestion[];
  subjectName: string;
  chapterTitle: string;
}) {
  const [keyedOnly, setKeyedOnly] = useState(false);
  const [runLimit, setRunLimit] = useState<RunLimit>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<(typeof LETTERS)[number] | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [sawExplanation, setSawExplanation] = useState(false);
  const [finished, setFinished] = useState(false);

  const chapterTotal = questions.length;
  const keyedTotal = useMemo(
    () => questions.reduce((n, q) => n + (q.correct_answer !== null ? 1 : 0), 0),
    [questions]
  );
  // Bank order is preserved: filters never shuffle, rewrite or drop content from the chapter page.
  const pool = useMemo(
    () => (keyedOnly ? questions.filter((q) => q.correct_answer !== null) : questions),
    [questions, keyedOnly]
  );
  const runQuestions = useMemo(
    () => (runLimit === null ? pool : pool.slice(0, runLimit)),
    [pool, runLimit]
  );

  const q = runQuestions[index];
  const total = runQuestions.length;
  const letters = useMemo(() => LETTERS.slice(0, 4), []);
  const isSubsetRun = keyedOnly || total < chapterTotal;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [index]);

  if (!q || total === 0) return null;

  const resetRun = (next?: { keyedOnly?: boolean; runLimit?: RunLimit }) => {
    if (next?.keyedOnly !== undefined) setKeyedOnly(next.keyedOnly);
    if (next && "runLimit" in next) setRunLimit(next.runLimit ?? null);
    setIndex(0);
    setPicked(null);
    setCorrectCount(0);
    setAnswered(0);
    setSawExplanation(false);
    setFinished(false);
  };

  const runControls =
    (keyedTotal > 0 && keyedTotal < chapterTotal) || pool.length > 10 ? (
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        {keyedTotal > 0 && keyedTotal < chapterTotal && (
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--steel-500)]">
              Items
            </span>
            <div
              role="group"
              aria-label="Question key filter"
              className="inline-flex flex-wrap rounded-[var(--radius-md)] border border-[var(--line-2)] bg-white/[0.03] p-0.5"
            >
              <SegmentButton
                active={!keyedOnly}
                onClick={() => {
                  if (keyedOnly) resetRun({ keyedOnly: false });
                }}
                label={`All ${chapterTotal} questions, including unscored practice`}
              >
                All {chapterTotal}
              </SegmentButton>
              <SegmentButton
                active={keyedOnly}
                onClick={() => {
                  if (!keyedOnly) resetRun({ keyedOnly: true });
                }}
                label={`Only the ${keyedTotal} questions with a source answer key`}
              >
                Keyed {keyedTotal}
              </SegmentButton>
            </div>
          </div>
        )}

        {pool.length > 10 && (
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--steel-500)]">
              Run
            </span>
            <div
              role="group"
              aria-label="Run length in bank order"
              className="inline-flex flex-wrap rounded-[var(--radius-md)] border border-[var(--line-2)] bg-white/[0.03] p-0.5"
            >
              <SegmentButton
                active={runLimit === 10}
                onClick={() => {
                  if (runLimit !== 10) resetRun({ runLimit: 10 });
                }}
                label="First 10 questions in bank order"
              >
                10
              </SegmentButton>
              {pool.length > 25 && (
                <SegmentButton
                  active={runLimit === 25}
                  onClick={() => {
                    if (runLimit !== 25) resetRun({ runLimit: 25 });
                  }}
                  label="First 25 questions in bank order"
                >
                  25
                </SegmentButton>
              )}
              <SegmentButton
                active={runLimit === null}
                onClick={() => {
                  if (runLimit !== null) resetRun({ runLimit: null });
                }}
                label={`All ${pool.length} selected questions`}
              >
                All {pool.length}
              </SegmentButton>
            </div>
          </div>
        )}
      </div>
    ) : null;

  if (finished) {
    const pct = answered ? Math.round((correctCount / answered) * 100) : 0;
    const unscoredSeen = total - answered;
    return (
      <div className="max-w-2xl mx-auto">
        {runControls}
        <div className="glass-tile-glow rounded-[var(--radius-lg)] border border-[var(--line-2)] p-6 sm:p-8 text-center">
          <h2 className="text-2xl font-extrabold mb-2">
            {isSubsetRun ? "Practice run complete" : "Chapter complete"}
          </h2>
          <p className="text-sm text-[var(--steel-300)] mb-1">
            {subjectName} · {chapterTitle}
            {isSubsetRun && ` · ${total} of ${keyedOnly ? `${pool.length} keyed` : chapterTotal} questions`}
          </p>
          <p className="text-4xl font-extrabold text-[var(--color-accent-light)] my-4">
            {answered ? `${correctCount}/${answered}` : "Practice run"}
          </p>
          <p className="text-sm text-[var(--steel-300)] mb-6">
            {!answered
              ? "None of the questions in this run had a printed key, so nothing is scored."
              : `${pct >= 80 ? "Strong — this run went well." : sawExplanation ? (pct >= 50 ? "Solid — reread the source explanations and run it again." : "Review the source explanations under your answers and go again.") : "This run carries answer keys without source explanations — check the unit notes on any item you missed, then run it again."}${unscoredSeen > 0 ? ` (${unscoredSeen} unkeyed ${unscoredSeen === 1 ? "item was" : "items were"} unscored.)` : ""}`}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              type="button"
              onClick={() => resetRun()}
              className={`min-h-11 inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-md)] bg-gradient-to-r from-[var(--cta-from)] to-[var(--cta-to)] text-[var(--on-cta)] font-bold hover:opacity-90 transition-opacity ${controlFocus}`}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" /> Run it again
            </button>
            {isSubsetRun && (
              <button
                type="button"
                onClick={() => resetRun({ keyedOnly: false, runLimit: null })}
                className={`min-h-11 inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-md)] bg-white/[0.06] ring-1 ring-[var(--line-2)] text-[var(--steel-100)] font-bold hover:bg-white/[0.1] transition-colors ${controlFocus}`}
              >
                Full chapter ({chapterTotal})
              </button>
            )}
            <Link
              href="/signup"
              className="min-h-11 inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-md)] bg-white/10 ring-1 ring-[var(--line-3)] text-[var(--steel-100)] font-bold hover:bg-white/[0.14] transition-colors"
            >
              Track progress — free account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // A question whose paper printed no key is practice-only: it is never scored, never reveals a
  // green answer, and the picked option is marked neutral (never a red "wrong" cross).
  const hasKey = q.correct_answer !== null;
  const isCorrect = hasKey && picked !== null && picked === q.correct_answer;
  const revealed = picked !== null;

  return (
    <div className="max-w-2xl mx-auto">
      {runControls}

      {/* Command bar */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-4 text-xs text-[var(--steel-400)]">
        <span className="min-w-0">
          {subjectName} · {chapterTitle}
        </span>
        <span className="tabular-nums">
          Question {index + 1} of {total}
          {isSubsetRun && ` (of ${chapterTotal})`} ·{" "}
          {answered ? `${correctCount}/${answered} correct` : hasKey ? "practice" : "unscored practice"}
        </span>
      </div>

      <div className="glass-tile-glow rounded-[var(--radius-lg)] border border-[var(--line-2)] p-5 md:p-6">
        <p className="text-sm md:text-base font-semibold text-[var(--steel-100)] mb-5 leading-relaxed">
          {q.question_text}
        </p>

        <div className="space-y-2.5">
          {letters.map((letter) => {
            const text = optionText(q, letter);
            const isPicked = picked === letter;
            const isAnswer = hasKey && letter === q.correct_answer;
            let cls =
              "border-[var(--line-2)] bg-white/[0.04] hover:bg-white/[0.08] hover:border-[var(--signal-500)]/40";
            if (revealed && isAnswer)
              cls = "border-[var(--ok)]/60 bg-[var(--ok)]/10";
            else if (revealed && isPicked && hasKey)
              cls = "border-[var(--danger)]/60 bg-[var(--danger)]/10";
            else if (revealed && isPicked)
              cls = "border-[var(--signal-500)]/60 bg-[var(--signal-500)]/10";
            else if (revealed) cls = "border-[var(--line-1)] opacity-60";
            return (
              <button
                key={letter}
                type="button"
                disabled={revealed}
                onClick={() => {
                  setPicked(letter);
                  if (q.explanation && q.explanation.trim()) setSawExplanation(true);
                  if (hasKey) {
                    setAnswered((n) => n + 1);
                    if (letter === q.correct_answer) setCorrectCount((n) => n + 1);
                  }
                }}
                className={`w-full min-h-11 flex items-start gap-3 text-left rounded-[var(--radius-md)] border px-4 py-3 transition-colors disabled:cursor-default ${controlFocus} ${cls}`}
              >
                <span className="w-6 h-6 shrink-0 flex items-center justify-center rounded-md bg-white/[0.08] text-xs font-bold text-[var(--steel-200)]">
                  {letter}
                </span>
                <span className={`text-sm flex-1 ${text.trim() ? "text-[var(--steel-200)]" : "italic text-[var(--steel-500)]"}`}>
                  {text.trim() ? text : "(empty in source extraction)"}
                </span>
                {revealed && isAnswer && (
                  <CheckCircle2 className="w-4 h-4 text-[var(--ok)] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                {revealed && hasKey && isPicked && !isCorrect && (
                  <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {revealed && (
          <div className="mt-5 rounded-[var(--radius-md)] bg-[var(--signal-500)]/10 border border-[var(--signal-500)]/25 px-4 py-3">
            <p className="text-sm text-[var(--steel-200)]">
              {q.correct_answer !== null ? (
                optionText(q, q.correct_answer).trim() ? (
                  <>
                    <span className="font-semibold text-[var(--signal-300)]">
                      {isCorrect ? "Correct. " : q.explanation?.trim() ? "Why this is the answer: " : "Answer: "}
                    </span>
                    {q.correct_answer} — {optionText(q, q.correct_answer)}.
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-[var(--signal-300)]">Flagged for review. </span>
                    The source key says {q.correct_answer}, but that option is blank in the extraction.
                  </>
                )
              ) : (
                <>
                  <span className="font-semibold text-[var(--signal-300)]">Practice only — your pick is not marked right or wrong. </span>
                  The source printed no answer key, so there is no answer to reveal and this item is not
                  scored. Reason it through, check the unit notes if needed, then move on.
                </>
              )}
            </p>
            {/* The source's own explanation, when it wrote one. Most questions have none, and the
                absence is shown as nothing rather than filled with generated reasoning. */}
            {q.explanation && (
              <p className="mt-2 border-t border-[var(--signal-500)]/20 pt-2 text-sm text-[var(--steel-300)]">
                {q.explanation}
              </p>
            )}
            {/* Every scored question has its own page, so a student can keep or
                share one instead of losing it when the run ends. */}
            {hasKey && (
              <p className="mt-2 text-xs">
                <Link
                  href={`/q/${encodeURIComponent(q.key)}`}
                  className="text-[var(--signal-300)] hover:underline"
                >
                  Open this question as its own page
                </Link>
              </p>
            )}
          </div>
        )}
      </div>

      {revealed && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => {
              if (index + 1 >= total) {
                setFinished(true);
              } else {
                setIndex((i) => i + 1);
                setPicked(null);
              }
            }}
            className={`min-h-11 inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-md)] bg-gradient-to-r from-[var(--cta-from)] to-[var(--cta-to)] text-[var(--on-cta)] font-bold hover:opacity-90 transition-opacity ${controlFocus}`}
          >
            {index + 1 >= total ? "See results" : "Next question"}
          </button>
        </div>
      )}

      <p className="mt-6 text-xs text-[var(--steel-500)] text-center">
        Guest run — progress stays on this device.{" "}
        <Link href="/signup" className="text-[var(--signal-300)] hover:underline">
          Free account
        </Link>{" "}
        adds streaks, analytics and the mistake notebook.
      </p>
    </div>
  );
}
