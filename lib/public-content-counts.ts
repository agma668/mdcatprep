import "server-only";

import { MDCAT_QUESTIONS } from "./mdcat.ts";
import { USAT_ELITE_BANK } from "./usat-comprehensive-bank.ts";
import { NUST_NET_BANK } from "./nust-questions.ts";
import { PMA_QUESTIONS } from "./pma-questions.ts";
import { UHS_2025_PAPER } from "./uhs-2025-paper.ts";
import { getExamChapterData } from "./exam-chapters.ts";
import {
  summarizeFirstPartyOriginals,
  type CountableOriginal,
  type FirstPartyCountSummary,
} from "./public-content-counts-core.ts";
import { TOPICALS_TOTAL } from "./topicals.ts";

export type FirstPartyPublicCounts = FirstPartyCountSummary & {
  /** Deduped playable MDCAT union (own + shared twins collapsed) — matches /practice?exam=mdcat. */
  mdcatPlayable: number;
  numsPlayable: number;
  bfapPlayable: number;
  /** Full official released sitting kept separate from original-writing counts. */
  officialInteractivePaperItems: number;
  /** Imported rows surviving the default-deny public-rights manifest (official HEC sample). */
  clearedPublicSampleItems: number;
};

let cached: FirstPartyPublicCounts | null = null;

export function getFirstPartyPublicCounts(): FirstPartyPublicCounts {
  if (cached) return cached;
  const data = getExamChapterData();
  const inputs: CountableOriginal[] = [
    ...MDCAT_QUESTIONS,
    ...USAT_ELITE_BANK,
    ...NUST_NET_BANK,
    ...PMA_QUESTIONS,
  ].map((q) => ({
    key: String(q.key ?? ""),
    subject: "subject" in q ? String(q.subject ?? "") : "",
    question_text: q.question_text ?? "",
    option_a: q.option_a ?? null,
    option_b: q.option_b ?? null,
    option_c: q.option_c ?? null,
    option_d: q.option_d ?? null,
    correct_answer: q.correct_answer ?? null,
    explanation: q.explanation ?? null,
  }));
  cached = {
    ...summarizeFirstPartyOriginals(inputs),
    mdcatPlayable: data.tracks.mdcat.totals.playable,
    numsPlayable: data.tracks.nums.totals.playable,
    bfapPlayable: data.tracks.bfap.totals.playable,
    officialInteractivePaperItems: UHS_2025_PAPER.length,
    clearedPublicSampleItems: TOPICALS_TOTAL,
  };
  return cached;
}
