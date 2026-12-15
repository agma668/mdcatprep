// Pure headcount rule (no bank or `@/` imports so plain-Node tests can verify it).

/**
 * Real approved-student headcount — NEVER floored.
 *
 * Removed 2026-12-11: the old `COMMUNITY_BASELINE = 900` turned an unread or
 * 4-account table into "900 students" in public. Now an unread count is `null`
 * (callers hide the tile) and a readable small count renders as itself.
 */
export function communitySize(realStudents?: number | null): number | null {
  if (typeof realStudents !== "number" || !Number.isFinite(realStudents)) return null;
  return Math.max(0, Math.floor(realStudents));
}
