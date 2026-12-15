// FAQ structured data for the public flashcards page. Exported separately so
// the server component (which owns metadata) and the client island can share
// it without pulling 'use client' into the metadata module. Counts come from
// the same track-eligibility seam as the UI so additive decks cannot drift.
import { FLASHCARD_DECKS } from '@/lib/flashcards/flashcards-data'
import { deckFitForTrack } from '@/lib/flashcards/deck-chapters'

const pmdcDeckCount = FLASHCARD_DECKS.filter((deck) => !deck.tests).length
const hecDeckCount = FLASHCARD_DECKS.filter((deck) => deckFitForTrack(deck.id, 'bfap').fit === 'own').length

export const flashcardsJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Are these MDCAT flashcards free?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes — all flashcard decks are free to study with no signup. Progress is saved on your device; a free account syncs it across devices.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is spaced repetition and why does it work for MDCAT?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Cards you find hard return sooner; cards you know well return later. Rating each card Again, Hard, Good or Easy schedules weak topics back into your sessions right before you would forget them — the most efficient way to retain the wide PMDC MDCAT syllabus.',
      },
    },
    {
      '@type': 'Question',
      name: 'Which subjects do the flashcards cover?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Biology, Chemistry, Physics, English and Mathematics. ${pmdcDeckCount} shared PMDC-syllabus decks serve MDCAT, NUMS and aligned medical boards; ${hecDeckCount} separately labelled HEC Pre-Medical decks serve the Balochistan & ex-FATA scholarship test (quantitative formulas, verbal pairs, biology, chemistry and physics). HEC science decks are also shown to BFAP learners, and eligible NUMS learners see partial-fit scope notes rather than an assumed whole-deck match. Engineering and defence decks are not written yet.`,
      },
    },
  ],
}
