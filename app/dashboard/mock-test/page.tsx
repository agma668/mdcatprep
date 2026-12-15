import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { USAT_MOCK_SPLIT, USAT_MOCK_TOTAL } from '@/lib/usat-mock'
import {
  buildNetMockSections,
  netMockMinutes,
} from '@/lib/nust-mock'
import { NUST_NET_BANK } from '@/lib/nust-questions'
import {
  buildPmaMockSections,
  pmaMockMinutes,
} from '@/lib/pma-mock'
import { PMA_QUESTIONS } from '@/lib/pma-questions'
import {
  CUSTOM_MOCK_SPECS,
  NUMS_PAPER1_MOCK_SPEC,
  PMDC_MOCK_SPEC,
  scoringRuleLabel,
  specTotal,
  type OfficialMockSpec,
} from '@/lib/exam-mock-core'
import { MockTestSetup, type TestFormat } from './MockTestSetup'

export const metadata: Metadata = { title: 'Mock Test' }
export const dynamic = 'force-dynamic'

/**
 * The HEC USAT-M scholarship paper's sections come from the USAT mock lib so
 * the format card, the assembled paper and the pattern line it names can never
 * drift apart — one split, three readers.
 */
const USAT_M_FORMAT = {
  id: 'usat-m',
  name: 'HEC Pre-Medical Scholarship Mock',
  badge: 'Official scholarship split',
  rules: scoringRuleLabel(),
  duration: 100,
  totalMarks: USAT_MOCK_TOTAL,
  description:
    'The Balochistan / ex-FATA scholarship pattern (stored choice: HEC USAT-M; NOT standard HEC USAT-M with 75 MCQs + essays) — Verbal 26 · Quantitative 32 · Physics 11 · Chemistry 11 · Biology 20, 50% pass. Served from our original HEC Pre-Medical bank; not a past paper.',
  sections: USAT_MOCK_SPLIT.map((s) => ({ name: s.subject, questions: s.count, marks: s.count })),
}

/**
 * The NET-Engineering paper's sections derive from the bundled bank at render
 * time (each official-paper share clamped to what the bank holds), so the
 * format card and the assembled paper can never drift apart — one clamp, two
 * readers, the same rule the USAT format card follows.
 */
const NET_FORMAT = {
  id: 'net-eng',
  name: 'NUST NET-Engineering Mock',
  badge: 'Scaled to bank',
  rules: scoringRuleLabel(),
  duration: netMockMinutes(NUST_NET_BANK),
  totalMarks: buildNetMockSections(NUST_NET_BANK).reduce((sum, s) => sum + s.count, 0),
  description:
    'The official NET-Engineering weighting — Mathematics 50% · Physics 30% · English 20% (200 MCQs · 180 min · no negative, verbatim from nust.edu.pk), served from the NET bank and paced at the real 0.9 min per MCQ. Chemistry is not on the official engineering paper. Original practice items, not past papers — runs scaled to the current NET bank, not 200.',
  sections: buildNetMockSections(NUST_NET_BANK).map((s) => ({
    name: s.subject,
    questions: s.count,
    marks: s.count,
  })),
}

const PMA_BANK = PMA_QUESTIONS

/**
 * The military papers derive from the bundled PMA bank at render time, the
 * same one-clamp-two-readers rule the USAT and NET format cards follow. The
 * descriptions name the honesty out loud: no official counts exist anywhere,
 * so the clock is this site's own pacing, and the questions are original.
 */
const PMA_FORMAT = {
  id: 'pma-initials',
  name: 'PMA Long Course Initials Mock',
  badge: 'Original simulation',
  duration: pmaMockMinutes(PMA_BANK, 'pma'),
  totalMarks: buildPmaMockSections(PMA_BANK, 'pma').reduce((sum, s) => sum + s.count, 0),
  description:
    'An original paper-style simulation of the PMA Long Course initial test — Verbal · Non-Verbal · Academic, in the reported paper order. joinpakarmy.gov.pk publishes no question counts or timings, so this runs scaled to the bundled PMA bank at our own pacing (0.75 min per verbal item, 1 min per non-verbal/academic). Original sample questions — not official PMA papers.',
  sections: buildPmaMockSections(PMA_BANK, 'pma').map((s) => ({
    name: s.category,
    questions: s.count,
    marks: s.count,
  })),
}

const ISSB_FORMAT = {
  id: 'issb-intelligence',
  name: 'Verbal & Non-Verbal Reasoning Drill',
  badge: 'Focused drill',
  duration: pmaMockMinutes(PMA_BANK, 'issb'),
  totalMarks: buildPmaMockSections(PMA_BANK, 'issb').reduce((sum, s) => sum + s.count, 0),
  description:
    'A focused Verbal + Non-Verbal reasoning drill using original sample questions from the PMA-style bank. This is not a simulation of the ISSB selection process, which includes multiple assessment dimensions over four days.',
  sections: buildPmaMockSections(PMA_BANK, 'issb').map((s) => ({
    name: s.category,
    questions: s.count,
    marks: s.count,
  })),
}

function officialCard(spec: OfficialMockSpec, featured = false): TestFormat {
  return {
    id: spec.id,
    name: spec.shortName,
    badge: 'Official blueprint',
    featured,
    duration: spec.minutes,
    totalMarks: specTotal(spec),
    rules: scoringRuleLabel(),
    description: spec.provenance,
    sections: spec.sections.map((s) => ({ name: s.subject, questions: s.count, marks: s.count })),
  }
}

function customCard(spec: OfficialMockSpec): TestFormat {
  return {
    id: spec.id,
    name: spec.shortName,
    badge: 'Custom drill',
    duration: spec.minutes,
    totalMarks: specTotal(spec),
    rules: scoringRuleLabel(),
    description: spec.provenance,
    sections: spec.sections.map((s) => ({ name: s.subject, questions: s.count, marks: s.count })),
  }
}

const TEST_FORMATS: TestFormat[] = [
  officialCard(PMDC_MOCK_SPEC, true),
  officialCard(NUMS_PAPER1_MOCK_SPEC),
  USAT_M_FORMAT,
  customCard(CUSTOM_MOCK_SPECS.full),
  customCard(CUSTOM_MOCK_SPECS['bio-heavy']),
  customCard(CUSTOM_MOCK_SPECS.quick),
  NET_FORMAT,
  PMA_FORMAT,
  ISSB_FORMAT,
]

export default async function MockTestPage({
  searchParams,
}: {
  searchParams: Promise<{ format?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { format } = await searchParams
  const initialFormat = TEST_FORMATS.some((f) => f.id === format) ? format! : TEST_FORMATS[0].id
  const netCount = NUST_NET_BANK.length
  const pmaCount = PMA_BANK.length

  return (
    <div className="dark-surface p-4 md:p-8 max-w-4xl mx-auto w-full">
      <PageHeader
        eyebrow="Official blueprints first · custom drills labelled"
        title="Mock Tests"
        description={`Full-length PMDC MDCAT (180 MCQs · 3h 30m · 81/45/36/9/9) and NUMS Paper-I (150 MCQs · 2h 45m · 55/40/40/15) follow their official blueprints with no negative marking, assembled from explained first-party originals — never past papers. HEC Pre-Medical uses the Balochistan/ex-FATA scholarship split, not standard USAT-M. Custom drills say so on the card. NET runs scaled to ${netCount} bank items (official paper: 200); PMA (${pmaCount} items) and the Verbal/Non-Verbal drill are original simulations, not official military papers.`}
      />
      <MockTestSetup formats={TEST_FORMATS} initialFormat={initialFormat} />
    </div>
  )
}
