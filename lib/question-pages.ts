// QUESTION PERMALINKS — one addressable page per scored MCQ.
//
// Why: our questions only existed inside a chapter drill, so a student could
// not send one question to a friend, bookmark it, or come back to it from
// search. BeambePrep gives every past-paper MCQ its own URL; this is the same
// idea built from the bank we already have, with none of the invented copy.
//
// Rules this file keeps:
//  - Only a row with a printed key gets a page. A keyless row has no answer to
//    show, so it stays practice-only inside the drill instead of becoming a
//    thin page with nothing on it.
//  - Nothing is written into a question. The explanation shown is the source's
//    own, when it carries one; when it does not, the page says so.
//  - Counts are derived from the bank at module scope, never typed by hand.
import { TOPICALS_BANK, type TopicalsQuestion } from "./topicals-bank";
import { FOUNDER_BANK } from "./founder-bank";
import { PIPELINE_BANK } from "./pipeline-bank";
import { isUnclassifiedBucket, topicSlug } from "./topicals";

const ROWS: TopicalsQuestion[] = [
  ...TOPICALS_BANK,
  ...FOUNDER_BANK,
  ...PIPELINE_BANK,
].filter((q) => !isUnclassifiedBucket(q.chapter));

/** A row's own explanation counts only when it says something. */
function realExplanation(q: TopicalsQuestion): string | null {
  const text = typeof q.explanation === "string" ? q.explanation.trim() : "";
  return text.length >= 40 ? text : null;
}

const PAGES = new Map<string, TopicalsQuestion>();
for (const q of ROWS) {
  if (q.correct_answer) PAGES.set(q.key, q);
}

/** Chapter order, so a question can offer the one before and after it. */
const BY_CHAPTER = new Map<string, TopicalsQuestion[]>();
for (const q of PAGES.values()) {
  const id = `${topicSlug(q.subject)}/${topicSlug(q.chapter)}`;
  const list = BY_CHAPTER.get(id);
  if (list) list.push(q);
  else BY_CHAPTER.set(id, [q]);
}

export type QuestionPage = {
  q: TopicalsQuestion;
  subjectSlug: string;
  chapterSlug: string;
  subjectName: string;
  chapterTitle: string;
  /** The source's own explanation, or null when it printed none. */
  explanation: string | null;
};

export function questionPagePath(key: string): string {
  return `/q/${encodeURIComponent(key)}`;
}

export function getQuestionPage(key: string): QuestionPage | null {
  const q = PAGES.get(key);
  if (!q) return null;
  return {
    q,
    subjectSlug: topicSlug(q.subject),
    chapterSlug: topicSlug(q.chapter),
    subjectName: q.subject,
    chapterTitle: q.chapter,
    explanation: realExplanation(q),
  };
}

export function adjacentQuestions(key: string): {
  previous: TopicalsQuestion | null;
  next: TopicalsQuestion | null;
} {
  const q = PAGES.get(key);
  if (!q) return { previous: null, next: null };
  const list = BY_CHAPTER.get(`${topicSlug(q.subject)}/${topicSlug(q.chapter)}`) ?? [];
  const i = list.findIndex((row) => row.key === key);
  return {
    previous: i > 0 ? list[i - 1] : null,
    next: i >= 0 && i + 1 < list.length ? list[i + 1] : null,
  };
}

/**
 * Pages a crawler is invited to: the ones that carry a real explanation.
 * A key-only page still exists for the student who holds the link, but it is
 * noindexed and stays out of the sitemap until someone writes the reasoning.
 */
export function explainedQuestionPaths(): string[] {
  const out: string[] = [];
  for (const q of PAGES.values()) {
    if (realExplanation(q)) out.push(questionPagePath(q.key));
  }
  return out;
}

export function questionPageCounts(): {
  bankRows: number;
  scored: number;
  explained: number;
} {
  let explained = 0;
  for (const q of PAGES.values()) if (realExplanation(q)) explained += 1;
  return { bankRows: ROWS.length, scored: PAGES.size, explained };
}
