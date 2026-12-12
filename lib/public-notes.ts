/**
 * PUBLIC NOTES SEAM — one registry over the existing Master Notes data.
 *
 * The notes content lives in lib/mcat-notes.ts (light concept notes) and
 * lib/mcat-{biology,chemistry,physics}-notes.ts (exam-depth corpus notes).
 * Until now the only surface that rendered them was the login-walled
 * /dashboard/notes/mdcat-master-notes page, so none of it was crawlable or
 * readable without an account. This file is the data seam for the PUBLIC
 * surfaces (/notes, /notes/[subject]): it imports the existing exports and
 * derives every count at module scope from the real data — nothing is
 * duplicated, nothing is invented.
 *
 * Honesty rules carried over: no fabricated numbers (counts are computed,
 * never literals), and no exam years are claimed for the notes — they are
 * written from the PMDC MDCAT syllabus and past-paper patterns, which is
 * exactly what they say about themselves.
 */

import {
  MCAT_NOTES_PREAMBLE,
  MCAT_NOTES_SECTIONS,
  MCAT_DEEP_SECTIONS,
  type NoteBlock,
  type NoteSection,
  type NoteTopic,
} from './mcat-notes.ts';
import { MCAT_BIOLOGY_NOTES_SECTIONS } from './mcat-biology-notes.ts';
import { MCAT_CHEMISTRY_NOTES_SECTIONS } from './mcat-chemistry-notes.ts';
import { MCAT_PHYSICS_NOTES_SECTIONS } from './mcat-physics-notes.ts';

export type { NoteBlock, NoteSection, NoteTopic };
export { MCAT_NOTES_PREAMBLE, MCAT_NOTES_SECTIONS, MCAT_DEEP_SECTIONS };

/** One public, crawlable notes page per entry. Order = page order. */
export type PublicNotesSubject = {
  /** URL segment: /notes/biology */
  slug: string;
  /** Display name on cards and in headings. */
  name: string;
  /** PMDC MDCAT-2025/2026 subject weight (180-MCQ paper; kept in sync with /syllabus/mdcat). */
  weight: string;
  emoji: string;
  /** One-line description for cards + metadata. */
  blurb: string;
  /** The light concept notes section (single-topic overview). */
  concept: NoteSection;
  /** The exam-depth corpus sections for this subject. */
  deep: NoteSection[];
};

export const PUBLIC_NOTES_SUBJECTS: PublicNotesSubject[] = [
  {
    slug: 'biology',
    name: 'Biology',
    weight: '81 MCQs (45%)',
    emoji: '🧬',
    blurb:
      'Acellular life, the cell, biological molecules, physiology, inheritance, immunity and biotechnology — all 16 PMDC Biology units, explained in easy language.',
    concept: MCAT_NOTES_SECTIONS[0],
    // Deep section titles start with "u1 — …", not "Biology": filtering
    // MCAT_DEEP_SECTIONS by subject name silently dropped all 52 units here.
    deep: MCAT_BIOLOGY_NOTES_SECTIONS,
  },
  {
    slug: 'chemistry',
    name: 'Chemistry',
    weight: '45 MCQs (25%)',
    emoji: '⚗️',
    blurb:
      'From moles and stoichiometry through atomic structure, bonding, equilibrium and thermochemistry to organic chemistry — all 20 PMDC Chemistry units.',
    concept: MCAT_NOTES_SECTIONS[1],
    deep: MCAT_CHEMISTRY_NOTES_SECTIONS,
  },
  {
    slug: 'physics',
    name: 'Physics',
    weight: '36 MCQs (20%)',
    emoji: '⚛️',
    blurb:
      'Vectors and motion through work, rotation, fluids, waves, electrostatics, current, magnetism, electronics and modern physics — all 16 PMDC Physics units.',
    concept: MCAT_NOTES_SECTIONS[2],
    deep: MCAT_PHYSICS_NOTES_SECTIONS,
  },
  {
    slug: 'english',
    name: 'English',
    weight: '9 MCQs (5%)',
    emoji: '📖',
    blurb:
      'Grammar essentials, articles and prepositions, vocabulary and sentence patterns — the recurring MDCAT English topics, in plain language.',
    concept: MCAT_NOTES_SECTIONS[3],
    deep: [],
  },
];

/** Subject by slug (null for an unknown slug — callers render notFound()). */
export function publicNotesSubject(slug: string): PublicNotesSubject | null {
  return PUBLIC_NOTES_SUBJECTS.find((s) => s.slug === slug) ?? null;
}

/** Counted from the real data — never a literal. */
export function countTopics(sections: NoteSection[]): number {
  return sections.reduce((n, s) => n + s.topics.length, 0);
}

/** Every block a subject renders, concept + deep combined. */
export function allBlocks(subject: PublicNotesSubject): NoteBlock[] {
  const sections = [subject.concept, ...subject.deep];
  const blocks: NoteBlock[] = [];
  for (const s of sections) {
    for (const t of s.topics) {
      for (const b of t.blocks) blocks.push(b);
    }
  }
  return blocks;
}

export function countBlocks(subject: PublicNotesSubject): number {
  return allBlocks(subject).length;
}
