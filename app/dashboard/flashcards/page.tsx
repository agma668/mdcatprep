import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { FLASHCARD_DECKS } from '@/lib/flashcards/flashcards-data'
import { getFlashcardDashboard, getFlashcardReviewState } from '@/app/actions/flashcards'
import { resolveTrackChoice, type ExamTrackId } from '@/lib/exam-overlap'
import { FlashcardsClient } from './FlashcardsClient'
import { ReviewDashboard } from './ReviewDashboard'

export const metadata: Metadata = { title: 'Flashcards' }
export const dynamic = 'force-dynamic'

function asTrack(v: string | undefined): ExamTrackId | undefined {
  return v === 'mdcat' || v === 'nums' || v === 'bfap' ? v : undefined
}

export default async function FlashcardsPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string; college?: string; subject?: string }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Fails open: if flashcard_reviews isn't applied yet, the client shows all
  // decks as "all new" with stats hidden instead of erroring.
  const reviewState = await getFlashcardReviewState()
  const dashboard = await getFlashcardDashboard()
  const params = await searchParams
  const initialTrack =
    asTrack(params.exam) ??
    (params.exam || params.college ? resolveTrackChoice(params.exam ?? params.college).track : undefined)

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto w-full">
      <PageHeader
        eyebrow="Retain what you learn"
        title="Flashcards"
        description="Choose MDCAT, NUMS or HEC Pre-Medical, then study by subject and syllabus chapter — shared FSc decks included where they fit, with partial-coverage notes shown plainly. Again, Hard, Good or Easy brings weak cards back sooner."
      />
      <ReviewDashboard initial={dashboard} />
      <FlashcardsClient
        decks={FLASHCARD_DECKS}
        initialReviewState={reviewState}
        dailyNewLimit={dashboard.dailyNewLimit}
        initialTrack={initialTrack}
        initialSubject={params.subject ?? null}
        practiceBase="/dashboard/practice"
      />
    </div>
  )
}
