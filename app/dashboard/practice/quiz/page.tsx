import { TrackedLink } from '@/components/TrackedLink';
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { fetchAdaptiveQuestions } from '@/lib/analytics/question-scheduler'
import { loadBundledPracticeQuestions } from '@/lib/bundled-practice'
import { dayKey } from '@/lib/analytics/date-utils'
import type { BankQuestion } from '@/lib/questions'
import { McqPlayer } from './McqPlayer'

export const metadata: Metadata = { title: 'Practice Session' }

export const dynamic = 'force-dynamic'

export default async function QuizPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; topic?: string; difficulty?: string; count?: string; time?: string; bank?: string }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { subject, topic, difficulty, count, time, bank } = await searchParams
  const bundledBank = bank?.trim().toLowerCase() === 'usat' ? 'usat' : 'medical'

  // Default 10; clamp to a sane range so a URL can't request thousands of rows.
  const parsedCount = Number(count)
  const limit = Number.isFinite(parsedCount) ? Math.min(Math.max(parsedCount, 1), 50) : 10

  // Parse time limit (minutes); 0 = untimed
  const parsedTime = Number(time)
  const timeLimitMinutes = Number.isFinite(parsedTime) && parsedTime > 0
    ? Math.min(Math.max(parsedTime, 1), 120)
    : 0

  // Canonical published DB rows win (full adaptive weak-area history). Only when
  // none match do we serve the bundled bank TopicDrill actually counts, so a live
  // tile never dead-ends on "No questions match your filters" while edweb
  // public.questions is still awaiting reviewed ingestion.
  const canonical = await fetchAdaptiveQuestions(
    user.id,
    { subject, topic, difficulty },
    limit
  )
  const poolKind: 'canonical' | 'bundled' = canonical.length > 0 ? 'canonical' : 'bundled'
  const qs =
    poolKind === 'canonical'
      ? canonical
      : loadBundledPracticeQuestions({
          subject,
          topic,
          difficulty,
          limit,
          bank: bundledBank,
          seed: `${user.id}:${dayKey(new Date())}`,
        })

  if (qs.length === 0) {
    return (
      <div className="p-6 md:p-8 max-w-3xl mx-auto w-full">
        <div className="glass-tile-glow rounded-[var(--radius-lg)] border border-white/10 p-10 text-center">
          <p className="text-4xl mb-3" aria-hidden="true">🔍</p>
          <h1 className="text-lg font-semibold text-[var(--color-text-primary)]">
            No questions match your filters
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-2">
            Try a different subject, topic, or difficulty.
          </p>
          <TrackedLink
            to="/dashboard/practice"
            className="inline-block mt-4 text-sm font-medium text-[var(--color-primary)] hover:underline"
           label="quiz-empty">
            ← Back to practice setup
          </TrackedLink>
        </div>
      </div>
    )
  }

  // Canonical rows need a DB id; bundled rows need their stable key for
  // recordBundledAnswer. Anything with neither is dropped rather than rendered.
  const questions =
    poolKind === 'canonical'
      ? qs.filter((q): q is BankQuestion => !!q.id)
      : qs.filter((q): q is Extract<(typeof qs)[number], { key: string }> => typeof q.key === 'string' && q.key.length > 0)

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto w-full">
      <McqPlayer questions={questions} timeLimitMinutes={timeLimitMinutes} poolKind={poolKind} />
    </div>
  )
}
