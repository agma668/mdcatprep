import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { toQuizQuestion, type QuizQuestion } from '@/lib/questions'
import { buildTrackMockPaper } from '@/lib/exam-mock'
import {
  CUSTOM_MOCK_SPECS,
  NUMS_PAPER1_MOCK_SPEC,
  PMDC_MOCK_SPEC,
  normalizeSeed,
  scoringRuleLabel,
  type OfficialMockSpec,
} from '@/lib/exam-mock-core'
import { USAT_ELITE_BANK } from '@/lib/usat-comprehensive-bank'
import { buildUsatMockPaper, USAT_MOCK_MINUTES } from '@/lib/usat-mock'
import { NUST_NET_BANK } from '@/lib/nust-questions'
import { buildNetMockPaper, netMockMinutes } from '@/lib/nust-mock'
import { PMA_QUESTIONS } from '@/lib/pma-questions'
import {
  buildPmaMockPaper,
  pmaMockMinutes,
  pmaFigureOf,
} from '@/lib/pma-mock'
import { MockTestPlayer } from './MockTestPlayer'

export const metadata: Metadata = { title: 'Mock Test' }
export const dynamic = 'force-dynamic'

function toPlayerQuestions(rows: readonly Parameters<typeof toQuizQuestion>[0][], keys: readonly string[]): QuizQuestion[] {
  return rows.map((q, i) => ({ ...toQuizQuestion(q), id: undefined, key: keys[i] }))
}

function renderTrackMock(track: 'mdcat' | 'nums', spec: OfficialMockSpec, seedParam?: string) {
  const seed = normalizeSeed(seedParam) || crypto.randomUUID()
  const built = buildTrackMockPaper(track, spec, { seed, strict: spec.kind === 'official-blueprint' })
  return (
    <div className="dark-surface p-4 md:p-8 max-w-3xl mx-auto w-full">
      <MockTestPlayer
        questions={toPlayerQuestions(built.questions, built.questions.map((q) => q.key))}
        durationMinutes={built.spec.minutes}
        title={built.spec.title}
        rulesNote={`${scoringRuleLabel()} · ${built.spec.provenance}`}
      />
    </div>
  )
}

export default async function MockTestPage({
  searchParams,
}: {
  searchParams: Promise<{ format?: string; seed?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { format, seed } = await searchParams

  if (format === 'pmdc-180') return renderTrackMock('mdcat', PMDC_MOCK_SPEC, seed)
  if (format === 'nums-150') return renderTrackMock('nums', NUMS_PAPER1_MOCK_SPEC, seed)
  if (format === 'full' || format === 'bio-heavy' || format === 'quick' || !format) {
    const spec = CUSTOM_MOCK_SPECS[(format || 'quick') as keyof typeof CUSTOM_MOCK_SPECS]
    return renderTrackMock('mdcat', spec, seed)
  }

  // The USAT paper never touches the Supabase pool: it is assembled from the
  // bundled USAT bank at the official scholarship split, reshuffled every run.
  if (format === 'usat-m') {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto w-full">
        <MockTestPlayer
          questions={buildUsatMockPaper(USAT_ELITE_BANK)}
          durationMinutes={USAT_MOCK_MINUTES}
        />
      </div>
    )
  }

  // The NET-Engineering paper never touches the Supabase pool: it is assembled
  // from the bundled NET bank at NUST's official weighting (scaled to what the
  // bank holds), reshuffled every run.
  if (format === 'net-eng') {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto w-full">
        <MockTestPlayer
          questions={buildNetMockPaper(NUST_NET_BANK)}
          durationMinutes={netMockMinutes(NUST_NET_BANK)}
        />
      </div>
    )
  }

  // The military papers never touch the Supabase pool either: they are
  // assembled from the bundled PMA bank — the full three-section paper for
  // PMA Long Course initials, the intelligence-only variant for ISSB —
  // reshuffled every run. figureSpec hands the player the SVG figures the
  // non-verbal questions are drawn with (their option text is empty by
  // design); text-only questions resolve it to null and render as usual.
  if (format === 'pma-initials' || format === 'issb-intelligence') {
    const variant = format === 'pma-initials' ? 'pma' : 'issb'
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto w-full">
        <MockTestPlayer
          questions={buildPmaMockPaper(PMA_QUESTIONS, variant)}
          durationMinutes={pmaMockMinutes(PMA_QUESTIONS, variant)}
          figureSpec={pmaFigureOf}
        />
      </div>
    )
  }

  redirect('/dashboard/mock-test')
}
