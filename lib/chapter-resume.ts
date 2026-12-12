"use client";

/**
 * Browser storage adapter for durable chapter runs.
 * localStorage survives tab/browser restarts; sessionStorage is a best-effort
 * mirror when localStorage is blocked or full. All APIs are SSR-safe no-ops.
 */

import {
  CHAPTER_RESUME_EVENT,
  CHAPTER_RESUME_INDEX_KEY,
  chapterResumeStorageKey,
  parseResumeIndex,
  pruneResumeIndex,
  sanitizeChapterResume,
  summarizeChapterResume,
  type ChapterResumeRecord,
  type ChapterResumeSummary,
} from "./chapter-resume-core.ts";
import type { OptionLetter } from "./questions.ts";

export {
  summarizeChapterResume,
  type ChapterResumeRecord,
  type ChapterResumeSummary,
  shouldShowResumeGate,
} from "./chapter-resume-core.ts";

export type ResumeRunContext = {
  track: string;
  title: string;
  subject: string;
  href: string;
};

function notify(): void {
  try {
    window.dispatchEvent(new Event(CHAPTER_RESUME_EVENT));
  } catch {
    /* non-DOM */
  }
}

function local(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function session(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function loadChapterResume(
  runId: string,
  fingerprint: string,
  total: number,
): ChapterResumeRecord | null {
  const key = chapterResumeStorageKey(runId);
  for (const store of [local(), session()]) {
    if (!store) continue;
    try {
      const raw = store.getItem(key);
      if (!raw) continue;
      const parsed = sanitizeChapterResume(JSON.parse(raw), { runId, fingerprint, total });
      if (parsed) return parsed;
    } catch {
      /* try next store */
    }
  }
  return null;
}

export function saveChapterResume(
  runId: string,
  fingerprint: string,
  total: number,
  idx: number,
  answers: Record<number, OptionLetter>,
  finished: boolean,
  context: ResumeRunContext,
  now: Date = new Date(),
): void {
  if (typeof window === "undefined" || total <= 0) return;
  const record: ChapterResumeRecord = {
    v: 1,
    runId,
    fingerprint,
    total,
    idx: Math.max(0, Math.min(total - 1, idx)),
    answers,
    finished,
    ...context,
    updatedAt: now.toISOString(),
  };
  const key = chapterResumeStorageKey(runId);
  const serialized = JSON.stringify(record);
  const l = local();
  if (l) {
    try {
      l.setItem(key, serialized);
      const { kept, evicted } = pruneResumeIndex(parseResumeIndex(l.getItem(CHAPTER_RESUME_INDEX_KEY)), runId);
      l.setItem(CHAPTER_RESUME_INDEX_KEY, JSON.stringify(kept));
      for (const id of evicted) l.removeItem(chapterResumeStorageKey(id));
    } catch {
      /* quota / private mode — session mirror still holds this tab */
    }
  }
  try {
    session()?.setItem(key, serialized);
  } catch {
    /* ignore */
  }
  notify();
}

export function clearChapterResume(runId: string): void {
  if (typeof window === "undefined") return;
  const key = chapterResumeStorageKey(runId);
  const l = local();
  if (l) {
    try {
      l.removeItem(key);
      const rest = parseResumeIndex(l.getItem(CHAPTER_RESUME_INDEX_KEY)).filter((id) => id !== runId);
      l.setItem(CHAPTER_RESUME_INDEX_KEY, JSON.stringify(rest));
    } catch {
      /* ignore */
    }
  }
  try {
    session()?.removeItem(key);
  } catch {
    /* ignore */
  }
  notify();
}

/**
 * List saved runs that still match a live run plan's fingerprint + length, newest
 * first. Stale/unparseable entries are ignored (and pruned from the index).
 */
export function listValidChapterResumes(
  validRuns: Readonly<Record<string, { fingerprint: string; total: number }>>,
): ChapterResumeSummary[] {
  const l = local();
  if (!l) return [];
  let ids: string[] = [];
  try {
    ids = parseResumeIndex(l.getItem(CHAPTER_RESUME_INDEX_KEY));
  } catch {
    return [];
  }
  const out: ChapterResumeSummary[] = [];
  const liveIds: string[] = [];
  for (const runId of ids) {
    const expected = validRuns[runId];
    if (!expected) continue;
    try {
      const raw = l.getItem(chapterResumeStorageKey(runId));
      if (!raw) continue;
      const rec = sanitizeChapterResume(JSON.parse(raw), { runId, ...expected });
      if (!rec) continue;
      liveIds.push(runId);
      out.push(summarizeChapterResume(rec));
    } catch {
      /* skip corrupt entry */
    }
  }
  out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return out;
}

export function subscribeChapterResumes(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key.startsWith("med-prep:chapter-run:")) onChange();
  };
  window.addEventListener(CHAPTER_RESUME_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHAPTER_RESUME_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export type ChapterResumeSnapshot =
  | { readonly hydrated: false; readonly record: null }
  | { readonly hydrated: true; readonly record: ChapterResumeRecord | null };

const SERVER_SNAPSHOT: ChapterResumeSnapshot = { hydrated: false, record: null };
let snapshotCache: {
  runId: string;
  fingerprint: string;
  total: number;
  rawLocal: string | null;
  rawSession: string | null;
  snap: ChapterResumeSnapshot;
} | null = null;

function parseRaw(
  raw: string | null,
  expected: { runId: string; fingerprint: string; total: number },
): ChapterResumeRecord | null {
  if (!raw) return null;
  try {
    return sanitizeChapterResume(JSON.parse(raw), expected);
  } catch {
    return null;
  }
}

export function getChapterResumeServerSnapshot(): ChapterResumeSnapshot {
  return SERVER_SNAPSHOT;
}

/**
 * Referentially-stable client snapshot for useSyncExternalStore: re-parses only
 * when the underlying storage string actually changes, so React never loops.
 */
export function getChapterResumeSnapshot(
  runId: string,
  fingerprint: string,
  total: number,
): ChapterResumeSnapshot {
  const l = local();
  if (!l) return { hydrated: true, record: null };
  const key = chapterResumeStorageKey(runId);
  let rawLocal: string | null = null;
  let rawSession: string | null = null;
  try {
    rawLocal = l.getItem(key);
  } catch {
    /* ignore */
  }
  try {
    rawSession = session()?.getItem(key) ?? null;
  } catch {
    /* ignore */
  }
  if (
    snapshotCache &&
    snapshotCache.runId === runId &&
    snapshotCache.fingerprint === fingerprint &&
    snapshotCache.total === total &&
    snapshotCache.rawLocal === rawLocal &&
    snapshotCache.rawSession === rawSession
  ) {
    return snapshotCache.snap;
  }
  const expected = { runId, fingerprint, total };
  const record = parseRaw(rawLocal, expected) ?? parseRaw(rawSession, expected);
  const snap: ChapterResumeSnapshot = { hydrated: true, record };
  snapshotCache = { runId, fingerprint, total, rawLocal, rawSession, snap };
  return snap;
}
