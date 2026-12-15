import { EXAM_TRACK_IDS, type ExamTrackId } from "@/lib/exam-chapters-core";

export const EXAM_TRACK_ORDER: readonly ExamTrackId[] = EXAM_TRACK_IDS;

export const OVERLAP_SHORT: Record<ExamTrackId, string> = {
  mdcat: "MDCAT",
  nums: "NUMS",
  bfap: "HEC",
};

export function sessionHref(
  track: ExamTrackId,
  chapterId: string,
  extra?: Record<string, string>,
): string {
  const params = new URLSearchParams({ exam: track, chapter: chapterId, ...extra });
  return `/practice/session?${params.toString()}`;
}

export function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
