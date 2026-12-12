export { OFFLINE_PACK_MAX, selectOfflinePack, type OfflinePackItem } from "@/lib/offline-pack-core";

export function clampQuestionsLimitSafe(raw: string | null, max: number): number {
  if (raw === null || raw.trim() === "") return max;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n)) return max;
  return Math.max(1, Math.min(max, n));
}
