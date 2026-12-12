import "server-only";

import { getExamChapterData } from "./exam-chapters.ts";
import type { ExamTrackId } from "./exam-overlap.ts";
import {
  assembleOfficialPaper,
  type AssembledMock,
  type MockCandidate,
  type OfficialMockSpec,
} from "./exam-mock-core.ts";

let poolCache: Partial<Record<ExamTrackId, MockCandidate[]>> | null = null;

/** Deduped playable first-party pool for one track, carrying unit + own/shared provenance. */
export function getTrackMockPool(track: ExamTrackId): MockCandidate[] {
  if (poolCache?.[track]) return poolCache[track]!;
  const data = getExamChapterData();
  const prefix = `${track}:`;
  const out: MockCandidate[] = [];
  const seen = new Set<string>();
  for (const [runId, run] of Object.entries(data.runs)) {
    if (!runId.startsWith(prefix)) continue;
    for (const key of run.orderedKeys) {
      if (seen.has(key)) continue;
      seen.add(key);
      const q = data.questionByKey.get(key);
      if (!q) continue;
      out.push({
        key,
        subject: run.subject,
        unitId: run.code ?? run.chapterId,
        own: run.keyOrigin[key] === "own",
        question_text: q.question_text ?? "",
        option_a: q.option_a ?? "",
        option_b: q.option_b ?? "",
        option_c: q.option_c ?? null,
        option_d: q.option_d ?? null,
        correct_answer: q.correct_answer ?? "",
      });
    }
  }
  poolCache = { ...(poolCache ?? {}), [track]: out };
  return out;
}

export type BuiltTrackMock = AssembledMock<MockCandidate>;

export function buildTrackMockPaper(
  track: ExamTrackId,
  spec: OfficialMockSpec,
  options: { seed: string; strict?: boolean },
): BuiltTrackMock {
  return assembleOfficialPaper(getTrackMockPool(track), spec, options);
}
