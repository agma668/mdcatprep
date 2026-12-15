// Pure offline-pack selection + cached-row identity rules (no bank imports).
//
// Offline self-scoring needs keys on the device. Rather than dumping DB keys
// through a service-role endpoint, the pack is selected ONLY from complete,
// keyed first-party originals already served to guests in /practice/session,
// spread across the official PMDC section weights (81/45/36/9/9).

export const OFFLINE_PACK_MAX = 200;

export const PMDC_SECTION_WEIGHTS = [
  { subject: "Biology", weight: 81 },
  { subject: "Chemistry", weight: 45 },
  { subject: "Physics", weight: 36 },
  { subject: "English", weight: 9 },
  { subject: "Logical Reasoning", weight: 9 },
] as const;

export type OfflinePackItem = {
  key: string;
  subject: string;
  topic: string | null;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string | null;
  option_d: string | null;
  correct_answer: string;
  explanation: string | null;
  difficulty?: string | null;
};

const LETTERS = new Set(["A", "B", "C", "D"]);

export function isCompleteOfflineItem(q: Partial<OfflinePackItem> & { key?: string }): boolean {
  return Boolean(
    q.key?.trim() &&
      q.question_text?.trim() &&
      q.option_a?.trim() &&
      q.option_b?.trim() &&
      q.option_c?.trim() &&
      q.option_d?.trim() &&
      LETTERS.has(q.correct_answer ?? ""),
  );
}

function normalizeSection(subject: string): string {
  return /logical|reasoning/i.test(subject) ? "Logical Reasoning" : subject;
}

/**
 * Weighted section quotas (largest remainder), own-first within each section,
 * then backfill from sections with spare supply so a thin section never pads
 * the pack with duplicates or drops total size when other sections are full.
 */
export function selectOfflinePack<T extends OfflinePackItem>(
  rows: readonly T[],
  ownKeys: ReadonlySet<string>,
  requestedLimit = OFFLINE_PACK_MAX,
): T[] {
  const limit = Math.max(0, Math.min(OFFLINE_PACK_MAX, Math.floor(requestedLimit) || 0));
  if (limit === 0) return [];

  const seen = new Set<string>();
  const pools = new Map<string, T[]>();
  for (const { subject } of PMDC_SECTION_WEIGHTS) pools.set(subject, []);
  for (const row of rows) {
    if (!isCompleteOfflineItem(row) || seen.has(row.key)) continue;
    const section = normalizeSection(row.subject);
    if (!pools.has(section)) continue;
    seen.add(row.key);
    pools.get(section)!.push(row);
  }
  for (const pool of pools.values()) {
    pool.sort((a, b) => Number(ownKeys.has(b.key)) - Number(ownKeys.has(a.key)));
  }

  const weightTotal = PMDC_SECTION_WEIGHTS.reduce((n, s) => n + s.weight, 0);
  const quotas = PMDC_SECTION_WEIGHTS.map((s) => {
    const exact = (limit * s.weight) / weightTotal;
    return { subject: s.subject, base: Math.floor(exact), rem: exact - Math.floor(exact) };
  });
  let assigned = quotas.reduce((n, q) => n + q.base, 0);
  for (const q of [...quotas].sort((a, b) => b.rem - a.rem)) {
    if (assigned >= limit) break;
    q.base += 1;
    assigned += 1;
  }

  const chosen: T[] = [];
  const taken = new Set<string>();
  const cursors = new Map<string, number>();
  for (const q of quotas) {
    const pool = pools.get(q.subject)!;
    let i = 0;
    while (chosen.length < limit && i < pool.length && i < q.base) {
      chosen.push(pool[i]);
      taken.add(pool[i].key);
      i += 1;
    }
    cursors.set(q.subject, i);
  }
  // Backfill round-robin in official section order if any section ran short.
  while (chosen.length < limit) {
    let progressed = false;
    for (const { subject } of PMDC_SECTION_WEIGHTS) {
      if (chosen.length >= limit) break;
      const pool = pools.get(subject)!;
      const i = cursors.get(subject) ?? 0;
      if (i < pool.length && !taken.has(pool[i].key)) {
        chosen.push(pool[i]);
        taken.add(pool[i].key);
        cursors.set(subject, i + 1);
        progressed = true;
      }
    }
    if (!progressed) break;
  }
  return chosen;
}

// ── IndexedDB cached-row identity ────────────────────────────────────────────

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const BUNDLED_CACHE_PREFIX = "bundled:";

export function isDbUuid(id: string | null | undefined): boolean {
  return typeof id === "string" && UUID_RE.test(id);
}

/** Storage key for IndexedDB (`keyPath: "id"`): UUID for DB rows, `bundled:<key>` for originals. */
export function offlineStorageId(row: { id?: string | null; key?: string | null }): string {
  if (isDbUuid(row.id)) return row.id!;
  const key = (row.key ?? row.id ?? "").replace(/^bundled:/, "").trim();
  if (!key) throw new Error("Offline question needs a DB id or stable key.");
  return `${BUNDLED_CACHE_PREFIX}${key}`;
}

/**
 * Map a cached row back to player identity. A non-UUID cache id MUST become
 * `id: undefined` + `key`, otherwise PracticeSession calls recordAnswer(<key>)
 * (the DB path) instead of recordBundledAnswer(<key>).
 */
export function cachedRowIdentity(row: { id: string; key?: string | null }): { id?: string; key?: string } {
  if (isDbUuid(row.id)) return { id: row.id, key: row.key ?? undefined };
  const key = (row.key ?? row.id.replace(/^bundled:/, "")).trim();
  return key ? { id: undefined, key } : { id: undefined, key: undefined };
}
