'use client';

import { useState, useEffect, useCallback } from 'react';
import { USAT_ELITE_BANK } from '@/lib/usat-comprehensive-bank';
import Link from 'next/link';
import { Navbar } from '@/components/landing/Navbar';
import { SITE_NAME } from '@/lib/site';
import { StudyTools } from '@/components/practice/StudyTools';

/** Seconds per MCQ on the 100-MCQ / 100-minute BFAP Pre-Medical paper, and an optional speed sprint. */
const PACE_MODES = [
  { seconds: 60, label: '60s · exam pace', description: 'Matches 100 minutes for 100 MCQs.' },
  { seconds: 20, label: '20s · speed sprint', description: 'Optional recall drill — faster than the real paper.' },
] as const;
type PaceSeconds = (typeof PACE_MODES)[number]['seconds'];

export default function USATPracticePage() {
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [paceSeconds, setPaceSeconds] = useState<PaceSeconds | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(60);
  const [questionSkipped, setQuestionSkipped] = useState(false);
  const examStarted = paceSeconds !== null;

  const filteredQuestions = selectedSubject === 'All'
    ? USAT_ELITE_BANK
    : USAT_ELITE_BANK.filter(q => q.subject === selectedSubject);

  const totalQuestions = filteredQuestions.length;
  const currentQ = filteredQuestions[currentIdx] || filteredQuestions[0];
  const userChoice = selectedAnswers[currentQ.key];
  const isAnswered = userChoice !== undefined;
  const isCorrect = isAnswered && currentQ.correct_answer === userChoice;
  // The clock is derived, never mirrored into state: it runs while a timed question is unanswered.
  const showClock = examStarted && !isAnswered;

  // One effect owns the countdown. It restarts on every question change and stops the moment the
  // question is answered or time runs out, because its guard reads derived state rather than setting
  // any. Before this, startTimer() existed but was never called: "Start Timed Practice" set a flag
  // and no clock ever ran, so the timer and the auto-skip it advertises were dead controls.
  useEffect(() => {
    if (!examStarted || isAnswered || questionSkipped) return;
    const id = window.setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          window.clearInterval(id);
          setQuestionSkipped(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [examStarted, isAnswered, questionSkipped, currentIdx]);

  const handleSelectOption = (option: 'A' | 'B' | 'C' | 'D') => {
    setSelectedAnswers(prev => ({ ...prev, [currentQ.key]: option }));
    setQuestionSkipped(false);
  };

  const nextQuestion = useCallback(() => {
    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx(prev => prev + 1);
      setQuestionSkipped(false);
      if (paceSeconds !== null) setTimeRemaining(paceSeconds);
    }
  }, [currentIdx, totalQuestions, paceSeconds]);

  const prevQuestion = () => {
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
      setQuestionSkipped(false);
      if (paceSeconds !== null) setTimeRemaining(paceSeconds);
    }
  };

  const choosePace = (next: PaceSeconds | null) => {
    setPaceSeconds(next);
    setTimeRemaining(next ?? 60);
    setQuestionSkipped(false);
  };

  const chooseSubject = (subject: string) => {
    setSelectedSubject(subject);
    setCurrentIdx(0);
    setSelectedAnswers({});
    setQuestionSkipped(false);
    setTimeRemaining(paceSeconds ?? 60);
  };

  // Auto-advance when timer runs out (no answer selected)
  useEffect(() => {
    if (timeRemaining !== 0 || isAnswered || questionSkipped) return;
    const id = window.setTimeout(nextQuestion, 0);
    return () => window.clearTimeout(id);
  }, [timeRemaining, isAnswered, questionSkipped, nextQuestion]);

  const subjects = ['All', 'Quantitative', 'Verbal', 'Biology', 'Chemistry', 'Physics'];

  return (
    <div className="min-h-screen bg-[var(--field-1)] text-[var(--steel-100)] flex flex-col justify-between font-sans">
      <div>
        {/* Shared site nav — same fix as the NUST and PMA drills, which had cloned this header. */}
        <Navbar />
        <div className="pt-16 md:pt-18 border-b border-[var(--line-2)] bg-[var(--srf-1)] backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-2 text-xs">
              <Link href="/start/usat" className="shrink-0 text-[var(--steel-400)] transition-colors hover:text-[var(--steel-100)]">
                ← HEC Pre-Medical start
              </Link>
              <span className="text-[var(--line-2)]" aria-hidden="true">/</span>
              <span className="truncate font-extrabold text-[var(--steel-100)]">BFAP Pre-Medical Practice</span>
            </div>
            <span className="shrink-0 self-start rounded-full bg-[var(--tint-signal)] px-3 py-1 text-xs font-bold text-[var(--signal-300)] sm:self-auto">
              {USAT_ELITE_BANK.length}-question Pre-Medical bank
            </span>
            <Link
              href="/signup?exam=usat"
              className="shrink-0 self-start text-xs font-semibold text-[var(--steel-400)] underline underline-offset-4 transition-colors hover:text-[var(--steel-100)] sm:self-auto"
            >
              Save progress
            </Link>
          </div>
        </div>

        {/* Main Workspace */}
        <main className="mx-auto max-w-4xl px-4 py-8 sm:py-10">
          <div className="flex flex-col gap-5 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                HEC Balochistan &amp; Ex-FATA Scholarship — Pre-Medical Drill
              </h1>
              <p className="text-sm text-[var(--steel-300)] mt-2 max-w-3xl leading-relaxed">
                Original questions with trap distractors and worked rationales, weighted toward HEC&apos;s Batch-IV Pre-Medical paper:{' '}
                <strong className="text-[var(--steel-100)]">100 MCQs · 100 minutes · 50% pass</strong>{' '}
                (Verbal 26 · Quantitative 32 · Physics 11 · Chemistry 11 · Biology 20). This is{' '}
                <strong className="text-[var(--steel-100)]">not</strong> mainstream HEC USAT-M (75 MCQs + two essays) —{' '}
                <Link href="/notes/usat-m" className="font-semibold text-[var(--signal-300)] underline underline-offset-4">
                  compare both in the notes
                </Link>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Subject Tabs */}
              <div role="group" aria-label="Filter by section" className="flex flex-wrap gap-1 bg-[var(--srf-3)] p-1 rounded-xl border border-[var(--line-2)]">
                {subjects.map(sub => (
                  <button
                    key={sub}
                    type="button"
                    aria-pressed={selectedSubject === sub}
                    onClick={() => chooseSubject(sub)}
                    className={`min-h-11 px-3 rounded-lg text-xs font-semibold transition-all ${
                      selectedSubject === sub
                        ? 'bg-[var(--signal-600)] text-white shadow'
                        : 'text-[var(--steel-300)] hover:text-[var(--steel-100)]'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>

              {/* Pace selector: untimed always navigates; timed modes auto-skip only when running. */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--steel-400)]">Pace</span>
                <div role="group" aria-label="Practice pace" className="inline-flex flex-wrap rounded-xl border border-[var(--line-2)] bg-[var(--srf-3)] p-1">
                  <button
                    type="button"
                    aria-pressed={paceSeconds === null}
                    onClick={() => choosePace(null)}
                    className={`min-h-11 px-3 rounded-lg text-xs font-semibold transition-colors ${
                      paceSeconds === null ? 'bg-[var(--signal-600)] text-white' : 'text-[var(--steel-300)] hover:text-[var(--steel-100)]'
                    }`}
                  >
                    Untimed
                  </button>
                  {PACE_MODES.map((mode) => (
                    <button
                      key={mode.seconds}
                      type="button"
                      aria-pressed={paceSeconds === mode.seconds}
                      title={mode.description}
                      onClick={() => choosePace(mode.seconds)}
                      className={`min-h-11 px-3 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                        paceSeconds === mode.seconds ? 'bg-[var(--signal-600)] text-white' : 'text-[var(--steel-300)] hover:text-[var(--steel-100)]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {examStarted && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--line-2)] bg-[var(--srf-1)] px-4 py-2.5">
                <p className="text-xs text-[var(--steel-300)]">
                  {PACE_MODES.find((m) => m.seconds === paceSeconds)?.description} Auto-advances if left unanswered.
                </p>
                <div className={`text-xl font-extrabold tabular-nums ${showClock && timeRemaining <= 5 ? 'text-rose-500 dark:text-rose-400' : 'text-[var(--signal-300)]'}`}>
                  {showClock ? `${timeRemaining}s` : 'Answered'}
                </div>
              </div>
            )}
          </div>

          <div className="mx-auto w-full max-w-2xl">
          <StudyTools exam="usat" contained />
          {/* Question Card */}
          {filteredQuestions.length === 0 ? (
            <div className="bg-[var(--srf-1)] border border-[var(--line-2)] rounded-2xl p-12 text-center">
              <p className="text-[var(--steel-400)]">No questions found for this category.</p>
            </div>
          ) : (
            <div className="bg-[var(--srf-1)] border border-[var(--line-2)] rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
              {/* Question Header */}
              <div className="flex flex-col gap-2 text-xs text-[var(--steel-400)] border-b border-[var(--line-2)] pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-[var(--srf-3)] text-[var(--steel-300)] font-bold">
                    {currentQ.subject}
                  </span>
                  <span>• Topic: {currentQ.topic}</span>
                </div>
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <span className={`px-2 py-0.5 rounded font-medium uppercase text-[10px] ${
                    currentQ.difficulty === 'hard' ? 'bg-rose-500/10 text-rose-400' :
                    currentQ.difficulty === 'medium' ? 'bg-[var(--signal-500)]/10 text-[var(--signal-300)]' : 'bg-emerald-500/10 text-emerald-400'
                  }`}>
                    {currentQ.difficulty}
                  </span>
                  <span>Question {currentIdx + 1} of {filteredQuestions.length}</span>
                </div>
              </div>

              {/* Question Text */}
              <div className="text-base md:text-lg font-semibold text-[var(--steel-100)] leading-relaxed">
                {currentQ.question_text}
              </div>

              {/* Options */}
              <div className="space-y-3 pt-2">
                {(['A', 'B', 'C', 'D'] as const).map(optKey => {
                  const optText = currentQ[`option_${optKey.toLowerCase() as 'a'|'b'|'c'|'d'}`];
                  const isSelected = userChoice === optKey;
                  const isCorrect = isAnswered && currentQ.correct_answer === optKey;

                  let btnStyle = 'border-[var(--line-2)] bg-[var(--srf-1)] hover:bg-[var(--srf-2)] text-[var(--steel-100)]';
                  if (showClock && timeRemaining <= 5) {
                    btnStyle = 'border-[var(--signal-500)] bg-[var(--tint-signal)] text-[var(--signal-200)] font-semibold';
                  }
                  if (userChoice) {
                    if (isCorrect) btnStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-semibold';
                    else if (isSelected && !isCorrect) btnStyle = 'border-rose-500 bg-rose-500/10 text-rose-300 font-semibold';
                  } else if (isSelected) {
                    btnStyle = 'border-accent bg-[var(--tint-signal)] text-[var(--signal-300)] font-semibold';
                  }

                  return (
                    <button
                      key={optKey}
                      onClick={() => handleSelectOption(optKey)}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-4 ${btnStyle}`}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--line-2)] bg-[var(--srf-3)] text-xs font-bold text-[var(--steel-100)]">
                        {optKey}
                      </span>
                      <span className="text-sm md:text-base">{optText}</span>
                    </button>
                  );
                })}
              </div>

              {/* Explanation Box */}
              {userChoice && (
                <div className={`p-5 rounded-xl border mt-6 space-y-2 animate-fadeIn ${
                  isCorrect
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-rose-500/10 border-rose-500/30'
                }`}>
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {isCorrect ? (
                      <span className="text-emerald-700 dark:text-emerald-300">✓ Correct! Excellent grasp of the concept.</span>
                    ) : (
                      <span className="text-rose-700 dark:text-rose-300">✕ Incorrect. The correct answer is ({currentQ.correct_answer}).</span>
                    )}
                  </div>
                  <p className="text-xs md:text-sm text-[var(--steel-200)] leading-relaxed pt-1">
                    <strong className="text-[var(--steel-100)]">Pedagogical Rationale:</strong> {currentQ.explanation}
                  </p>
                </div>
              )}

              {/* Navigation Footer — untimed runs always navigate; starting a clock is optional. */}
              <div className="flex items-center justify-between gap-3 pt-6 border-t border-[var(--line-2)]">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => prevQuestion()}
                  className="min-h-11 px-4 py-2 rounded-xl bg-[var(--srf-3)] text-[var(--steel-200)] text-xs font-semibold disabled:opacity-40 hover:bg-[var(--srf-2)] transition-colors"
                >
                  ← Previous
                </button>

                <div className="text-xs tabular-nums text-[var(--steel-400)]">
                  {showClock ? `${timeRemaining}s remaining` : `Question ${currentIdx + 1} of ${filteredQuestions.length}`}
                </div>

                <button
                  type="button"
                  disabled={currentIdx >= filteredQuestions.length - 1}
                  onClick={() => nextQuestion()}
                  className="min-h-11 px-4 py-2 rounded-xl bg-[var(--signal-600)] text-white font-semibold text-sm disabled:opacity-40 hover:opacity-90 transition-opacity"
                >
                  Next Question →
                </button>
              </div>
            </div>
          )}
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-[var(--line-2)] py-8 text-center text-xs text-[var(--steel-400)]">
          <p>© {new Date().getFullYear()} {SITE_NAME} — HEC Balochistan &amp; ex-FATA Pre-Medical scholarship practice (legacy /usat URL — BFAP Pre-Medical, not standard USAT-M).</p>
        </footer>
      </div>
    </div>
  );
}