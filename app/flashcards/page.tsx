import type { Metadata } from 'next'
import { getSiteUrl } from '@/lib/site'
import { FLASHCARD_META } from '@/lib/flashcards/flashcards-data'
import { resolveTrackChoice, type ExamTrackId } from '@/lib/exam-overlap'
import { PublicFlashcardsClient } from './PublicFlashcardsClient'

// The public flashcards page — the same decks, the same FSRS scheduler and the
// same study UI as the dashboard, but zero signup: progress lives in the
// visitor's localStorage. This is the discovery funnel the big prep sites run:
// let guests taste the spaced-repetition engine, then convert with a
// persistent, cross-device account.

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  // Same rule as /notes: this page is the category, not one exam. Shared decks
  // cover the PMDC medical syllabus; HEC decks serve the Balochistan & ex-FATA
  // Pre-Medical scholarship test, and engineering coverage is not implied.
  title: 'Free Entry-Test Flashcards — Biology, Chemistry, Physics & Maths',
  description:
    'Free spaced-repetition flashcards for MDCAT, NUMS and HEC Balochistan & ex-FATA Pre-Medical scholarship prep: Biology, Chemistry, Physics, English and Mathematics decks. No signup; Again/Hard/Good/Easy scheduling.',
  keywords: [
    'MDCAT flashcards free',
    'MDCAT online flashcards',
    'biology flashcards MDCAT',
    'chemistry flashcards MDCAT',
    'physics flashcards MDCAT',
    'spaced repetition MDCAT',
    'MDCAT revision cards',
    'NUMS flashcards free',
    'medical entry test flashcards Pakistan',
    'PMDC syllabus flashcards',
  ],
  openGraph: {
    type: 'website',
    url: `${siteUrl}/flashcards`,
    title: 'Free Entry-Test Flashcards — Spaced Repetition, No Signup | MED Prep',
    description: `Free spaced-repetition flashcards for MDCAT, NUMS and HEC Pre-Medical scholarship prep: ${FLASHCARD_META.totalDecks} decks across Biology, Chemistry, Physics, English and Mathematics. Progress saved on your device.`,
    siteName: 'MED Prep',
    images: [{ url: `${siteUrl}/og.png`, width: 1200, height: 630, alt: 'Free entry-test flashcards — MED Prep' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Entry-Test Flashcards | MED Prep',
    description: 'Spaced-repetition flashcards for MDCAT, NUMS and HEC Pre-Medical scholarship prep. Free, no signup.',
    images: [`${siteUrl}/og.png`],
  },
  alternates: { canonical: '/flashcards' },
}

function asTrack(v: string | undefined): ExamTrackId | undefined {
  return v === 'mdcat' || v === 'nums' || v === 'bfap' ? v : undefined
}

export default async function PublicFlashcardsPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string; college?: string; subject?: string }>
}) {
  const params = await searchParams
  const initialTrack =
    asTrack(params.exam) ??
    (params.exam || params.college ? resolveTrackChoice(params.exam ?? params.college).track : undefined)
  return <PublicFlashcardsClient initialTrack={initialTrack} initialSubject={params.subject ?? null} />
}
