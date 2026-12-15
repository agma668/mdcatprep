import { NextResponse } from "next/server";
import { getExamChapterData } from "@/lib/exam-chapters";
import { MDCAT_QUESTIONS } from "@/lib/mdcat";
import {
  OFFLINE_PACK_MAX,
  clampQuestionsLimitSafe,
  selectOfflinePack,
  type OfflinePackItem,
} from "./helpers";

export const dynamic = "force-dynamic";

/**
 * Downloadable first-party MDCAT pack for Offline Practice.
 *
 * Contains ONLY complete, keyed first-party items (MDCAT-own + shared HEC
 * originals) already served in guest chapter runs — never third-party topical
 * rows and never a service-role dump of unpublished DB records.
 */
export async function GET(request: Request) {
  const limit = clampQuestionsLimitSafe(new URL(request.url).searchParams.get("limit"), OFFLINE_PACK_MAX);
  const data = getExamChapterData();
  const ownKeys = new Set(MDCAT_QUESTIONS.map((q) => q.key));
  const playableKeys = new Set<string>();
  for (const [runId, run] of Object.entries(data.runs)) {
    if (runId.startsWith("mdcat:")) for (const k of run.orderedKeys) playableKeys.add(k);
  }
  const rows: OfflinePackItem[] = [];
  for (const [key, q] of data.questionByKey) {
    if (!playableKeys.has(key)) continue;
    rows.push({
      key,
      subject: q.subject ?? "",
      topic: q.topic ?? null,
      question_text: q.question_text ?? "",
      option_a: q.option_a ?? "",
      option_b: q.option_b ?? "",
      option_c: q.option_c ?? null,
      option_d: q.option_d ?? null,
      correct_answer: q.correct_answer ?? "",
      explanation: q.explanation ?? null,
      difficulty: q.difficulty ?? null,
    });
  }
  const pack = selectOfflinePack(rows, ownKeys, limit);
  return NextResponse.json(
    { questions: pack, count: pack.length, source: "first-party-originals" },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
