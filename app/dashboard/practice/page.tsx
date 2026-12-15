import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from "@/lib/supabase/server";
import { getStudentProfile } from "@/lib/student";
import { USAT_ELITE_BANK } from "@/lib/usat-comprehensive-bank";
import { USAT_SUBJECTS } from "@/lib/subjects";
import { getChapterRunIndex, getExamChapterData } from "@/lib/exam-chapters";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { PracticeClient } from './PracticeClient'

export const metadata: Metadata = { title: 'Practice' }

export const dynamic = 'force-dynamic'

/**
 * Test → Subject → Syllabus-ordered chapters.
 *
 * Counts come from the classified bundled banks + public topical map
 * (lib/exam-chapters.ts), never from an empty `public.questions` table. Durable
 * cross-device attempt analytics still depend on reviewed DB ingestion, which
 * is stated plainly instead of rendering zeroed-out DB tiles.
 */
export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ college?: string; exam?: string; subject?: string }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const usatCountsBySubject: Record<string, number> = {}
  for (const s of USAT_SUBJECTS) usatCountsBySubject[s] = 0
  for (const row of USAT_ELITE_BANK) {
    usatCountsBySubject[row.subject] = (usatCountsBySubject[row.subject] ?? 0) + 1
  }

  const data = getExamChapterData()
  const runIndex = getChapterRunIndex()
  const { profile } = await getStudentProfile()
  const params = await searchParams

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto w-full">
      <PageHeader
        eyebrow="Sharpen your skills"
        title="Practice"
        description="Choose your test, pick a subject, and work through every syllabus chapter in official order. Shared FSc chapters carry eligible MDCAT, NUMS and HEC Pre-Medical originals together — start from Question 1 or resume where you left off on this device."
      />

      <PracticeClient
        catalogs={data.tracks}
        runIndex={runIndex}
        queryExam={params.exam ?? null}
        queryCollege={params.college ?? null}
        querySubject={params.subject ?? null}
        profileCollege={profile?.exam_target || null}
        usatCountsBySubject={usatCountsBySubject}
      />
    </div>
  )
}
