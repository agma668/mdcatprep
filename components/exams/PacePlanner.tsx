'use client'

// Exam-day pacing planner.
//
// Why this exists: PrepMDCAT publishes a fixed time budget for its paper
// ("MDCAT 2027 · 180 MCQs · 3h 30m", with a per-subject minute split) and
// BeambePrep sells an OMR chamber built around timed sittings. We shipped a
// practice engine and a past-paper hub but never told a student how fast they
// need to move, so the first timed paper they sit is the real one.
//
// This tool deliberately takes the paper's numbers as INPUT rather than
// asserting them. PMDC has not confirmed the 2027 pattern, and this repo's rule
// is that unverified exam structure is never stated as fact. The maths is
// plain arithmetic: seconds per question, quarter checkpoints, and how far
// ahead or behind the student is right now.

import { useMemo, useState } from 'react'

const CHECKPOINTS = [0.25, 0.5, 0.75, 1] as const

function toInt(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const n = Number(trimmed)
  return Number.isFinite(n) ? Math.round(n) : null
}

function formatMinutes(minutes: number): string {
  const whole = Math.floor(minutes)
  const seconds = Math.round((minutes - whole) * 60)
  if (whole <= 0) return `${seconds}s`
  return seconds > 0 ? `${whole}m ${seconds}s` : `${whole}m`
}

export default function PacePlanner() {
  const [totalQuestions, setTotalQuestions] = useState('')
  const [totalMinutes, setTotalMinutes] = useState('')
  const [currentQuestion, setCurrentQuestion] = useState('')
  const [elapsedMinutes, setElapsedMinutes] = useState('')

  const paper = useMemo(() => {
    const questions = toInt(totalQuestions)
    const minutes = toInt(totalMinutes)
    if (questions === null || minutes === null) return null
    if (questions < 5 || questions > 1000) return null
    if (minutes < 10 || minutes > 600) return null
    return {
      questions,
      minutes,
      secondsPerQuestion: (minutes * 60) / questions,
      checkpoints: CHECKPOINTS.map((share) => ({
        share,
        question: Math.max(1, Math.round(questions * share)),
        minute: Math.round(minutes * share),
      })),
    }
  }, [totalQuestions, totalMinutes])

  const position = useMemo(() => {
    if (!paper) return null
    const question = toInt(currentQuestion)
    const elapsed = toInt(elapsedMinutes)
    if (question === null || elapsed === null) return null
    if (question < 1 || question > paper.questions) return null
    if (elapsed < 0 || elapsed > paper.minutes) return null
    const targetMinute = (question * paper.minutes) / paper.questions
    const deltaMinutes = elapsed - targetMinute
    // One question's worth of time, so the verdict can be stated in questions
    // as well as minutes.
    const questionValue = paper.minutes / paper.questions
    return {
      targetMinute,
      deltaMinutes,
      deltaQuestions: deltaMinutes / questionValue,
      onPace: Math.abs(deltaMinutes) < Math.max(0.5, questionValue / 2),
    }
  }, [paper, currentQuestion, elapsedMinutes])

  return (
    <div className="mx-auto w-full max-w-7xl px-4">
      <div className="rounded-2xl border border-border bg-card p-5 md:p-7">
        <h2 className="text-lg font-semibold text-foreground">Exam-day pace planner</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Enter your paper&apos;s own numbers. We do not assume a pattern for any exam, so the
          questions and minutes come from you.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-xs font-semibold text-muted-foreground">
            Questions in the paper
            <input
              type="number"
              inputMode="numeric"
              min={5}
              max={1000}
              value={totalQuestions}
              onChange={(e) => setTotalQuestions(e.target.value)}
              placeholder="e.g. 180"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            />
          </label>
          <label className="block text-xs font-semibold text-muted-foreground">
            Minutes allowed
            <input
              type="number"
              inputMode="numeric"
              min={10}
              max={600}
              value={totalMinutes}
              onChange={(e) => setTotalMinutes(e.target.value)}
              placeholder="e.g. 210"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            />
          </label>
          <label className="block text-xs font-semibold text-muted-foreground">
            You are on question
            <input
              type="number"
              inputMode="numeric"
              min={1}
              value={currentQuestion}
              onChange={(e) => setCurrentQuestion(e.target.value)}
              placeholder="optional"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            />
          </label>
          <label className="block text-xs font-semibold text-muted-foreground">
            Minutes elapsed
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={elapsedMinutes}
              onChange={(e) => setElapsedMinutes(e.target.value)}
              placeholder="optional"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            />
          </label>
        </div>

        {paper ? (
          <div className="mt-6 space-y-5">
            <p className="text-sm text-foreground">
              <span className="font-semibold">{paper.questions}</span> questions in{' '}
              <span className="font-semibold">{paper.minutes}</span> minutes gives you{' '}
              <span className="font-semibold">{Math.floor(paper.secondsPerQuestion)}s</span> per
              question
              {paper.secondsPerQuestion - Math.floor(paper.secondsPerQuestion) > 0.5 ? ' and a bit' : ''}
              . Anything slower than that needs to be paid back later in the paper.
            </p>

            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Quarter checkpoints for this paper</caption>
                <thead className="bg-background/60 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-semibold">Checkpoint</th>
                    <th scope="col" className="px-3 py-2 font-semibold">You should be on</th>
                    <th scope="col" className="px-3 py-2 font-semibold">Clock</th>
                  </tr>
                </thead>
                <tbody>
                  {paper.checkpoints.map((point) => (
                    <tr key={point.share} className="border-t border-border">
                      <td className="px-3 py-2 text-muted-foreground">{Math.round(point.share * 100)}%</td>
                      <td className="px-3 py-2 text-foreground">Question {point.question}</td>
                      <td className="px-3 py-2 text-foreground">{point.minute} min</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {position ? (
              <div
                className="rounded-xl border border-border bg-background/60 px-4 py-3 text-sm text-foreground"
                role="status"
              >
                {position.onPace ? (
                  <>You are on pace. Question {toInt(currentQuestion)} should start around minute{' '}
                    {Math.round(position.targetMinute)}, and you are at {toInt(elapsedMinutes)}.</>
                ) : position.deltaMinutes > 0 ? (
                  <>
                    You are <span className="font-semibold">{formatMinutes(position.deltaMinutes)}</span>{' '}
                    behind pace, about{' '}
                    <span className="font-semibold">{Math.abs(position.deltaQuestions).toFixed(1)}</span>{' '}
                    questions&apos; worth. Question {toInt(currentQuestion)} was due at minute{' '}
                    {Math.round(position.targetMinute)}. Recover it on the next easy block rather than
                    by rushing this one.
                  </>
                ) : (
                  <>
                    You are <span className="font-semibold">{formatMinutes(-position.deltaMinutes)}</span>{' '}
                    ahead of pace, about{' '}
                    <span className="font-semibold">{Math.abs(position.deltaQuestions).toFixed(1)}</span>{' '}
                    questions&apos; worth. Bank it, and spend it on the questions you flagged.
                  </>
                )}
              </div>
            ) : null}
          </div>
        ) : (
          <p className="mt-5 text-sm text-muted-foreground">
            Fill in the first two fields to see your seconds per question and your quarter
            checkpoints.
          </p>
        )}
      </div>
    </div>
  )
}
