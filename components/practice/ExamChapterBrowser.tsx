"use client";

/**
 * Shared Test → Subject → Syllabus-ordered Chapters navigator.
 * Used by BOTH public /practice (guests) and /dashboard/practice (signed-in):
 * one component, one count source (ExamTrackCatalog), one durable resume index.
 */

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  History,
  Layers,
  Play,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import type {
  ChapterEntry,
  ExamTrackCatalog,
  ExamTrackId,
} from "@/lib/exam-chapters-core";
import type { ChapterRunIndexEntry } from "@/lib/exam-chapters";
import {
  clearChapterResume,
  listValidChapterResumes,
  subscribeChapterResumes,
  type ChapterResumeSummary,
} from "@/lib/chapter-resume";
import { writePrepChoice } from "@/lib/prep-tests";

export const EXAM_TRACK_ORDER: readonly ExamTrackId[] = ["mdcat", "nums", "bfap"];

const TRACK_MARKS: Record<ExamTrackId, string> = { mdcat: "🩺", nums: "🎖️", bfap: "🎓" };
const OVERLAP_SHORT: Record<ExamTrackId, string> = { mdcat: "MDCAT", nums: "NUMS", bfap: "HEC" };

const MDCAT_BOARDS = [
  { id: "MDCAT", label: "National MDCAT" },
  { id: "UHS", label: "UHS (Punjab)" },
  { id: "SZABMU", label: "SZABMU (Federal)" },
  { id: "ETEA", label: "KMU ETEA / CAT (KPK & ex-FATA)" },
  { id: "BUMHS", label: "BUMHS (Balochistan)" },
  { id: "Shifa", label: "Shifa (STMU)" },
] as const;

type FilterId = "all" | "playable" | "public" | "needs_originals" | "saved";

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All chapters" },
  { id: "playable", label: "Playable now" },
  { id: "public", label: "Has public drill" },
  { id: "needs_originals", label: "Needs original Qs" },
  { id: "saved", label: "In progress" },
];

const SERVER_RESUMES: ChapterResumeSummary[] = [];
let resumeCache: {
  raw: string | null;
  version: number;
  list: ChapterResumeSummary[];
} = { raw: null, version: -1, list: [] };
let externalVersion = 0;

function readResumes(runIndex: Record<string, ChapterRunIndexEntry>): ChapterResumeSummary[] {
  if (typeof window === "undefined") return SERVER_RESUMES;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem("med-prep:chapter-run:index:v1");
  } catch {
    return [];
  }
  const version = externalVersion;
  if (resumeCache.raw === raw && resumeCache.version === version) return resumeCache.list;
  const list = listValidChapterResumes(runIndex);
  resumeCache = { raw, version, list };
  return list;
}

function subscribeResumes(onChange: () => void): () => void {
  return subscribeChapterResumes(() => {
    externalVersion += 1;
    onChange();
  });
}

function getServerResumes(): ChapterResumeSummary[] {
  return SERVER_RESUMES;
}

export function sessionHref(
  track: ExamTrackId,
  chapterId: string,
  extra?: Record<string, string>,
): string {
  const p = new URLSearchParams({ exam: track, chapter: chapterId, ...extra });
  return `/practice/session?${p.toString()}`;
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function statusBadge(ch: ChapterEntry): { label: string; cls: string } {
  switch (ch.status) {
    case "ready":
      return ch.ownCount > 0 && ch.sharedCount > 0
        ? { label: "Own + shared", cls: "border-[var(--signal-400)]/35 bg-[var(--signal-500)]/10 text-[var(--signal-300)]" }
        : ch.sharedCount > 0
          ? { label: "Shared core", cls: "border-[var(--signal-400)]/30 bg-[var(--signal-500)]/[0.08] text-[var(--signal-300)]" }
          : { label: "Own bank", cls: "border-[var(--color-primary)]/30 bg-[var(--color-primary)]/10 text-[var(--color-primary-light)]" };
    case "shared_only":
      return { label: "Shared core only", cls: "border-[var(--signal-400)]/30 bg-[var(--signal-500)]/[0.08] text-[var(--signal-300)]" };
    case "public_drill_only":
      return { label: "Public drill ready · 0 originals", cls: "border-[var(--brass)]/35 bg-[var(--brass)]/10 text-[var(--brass)]" };
    case "notes_or_cards_only":
      return { label: "Notes / cards only · 0 Qs", cls: "border-white/15 bg-white/[0.04] text-[var(--color-text-secondary)]" };
    default:
      return { label: "Scope / originals pending", cls: "border-white/15 bg-white/[0.03] text-[var(--color-text-muted)]" };
  }
}

function sectionLabel(ch: ChapterEntry, track: ExamTrackId): string {
  if (ch.kind === "official_unit") return track === "bfap" ? "Shared FSc science core (PMDC unit order)" : "Official PMDC-2025 syllabus order";
  if (ch.kind === "nums_area") return "Official NUMS-2026 TOS content areas";
  if (ch.kind === "bfap_section") return `HEC Pre-Medical ${ch.subject} sections`;
  if (ch.kind === "fsc_extra") return "FSc chapters beyond standalone PMDC-2025 units";
  if (ch.kind === "legacy_grouping") return "Pre-2025 / FSc broader chapters (kept separate from exact unit counts)";
  return "Broader multi-unit chapter groupings";
}

export function ExamChapterBrowser({
  catalogs,
  runIndex,
  initialTrack = "mdcat",
  initialSubject = null,
  initialBoard = "MDCAT",
  boardLabel = null,
  signedIn = false,
  syncPrepChoice = false,
  onTrackChange,
}: {
  catalogs: Record<ExamTrackId, ExamTrackCatalog>;
  runIndex: Record<string, ChapterRunIndexEntry>;
  initialTrack?: ExamTrackId;
  initialSubject?: string | null;
  initialBoard?: string;
  boardLabel?: string | null;
  signedIn?: boolean;
  syncPrepChoice?: boolean;
  onTrackChange?: (track: ExamTrackId, prepTestId: string) => void;
}) {
  const [track, setTrack] = useState<ExamTrackId>(initialTrack);
  const [boardId, setBoardId] = useState(initialBoard);
  const [subjectByTrack, setSubjectByTrack] = useState<Partial<Record<ExamTrackId, string>>>(() =>
    initialSubject ? { [initialTrack]: initialSubject } : {},
  );
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");

  const getResumes = () => readResumes(runIndex);
  const resumes = useSyncExternalStore(subscribeResumes, getResumes, getServerResumes);
  const resumeByRunId = useMemo(() => {
    const m = new Map<string, ChapterResumeSummary>();
    for (const r of resumes) m.set(r.runId, r);
    return m;
  }, [resumes]);

  const catalog = catalogs[track];
  const activeSubject =
    catalog.subjects.find((s) => s.name === subjectByTrack[track]) ?? catalog.subjects[0];

  const chooseTrack = (next: ExamTrackId) => {
    setTrack(next);
    setQuery("");
    setFilter("all");
    const prepId = next === "bfap" ? "HEC USAT-M" : next === "nums" ? "NUMS" : boardId;
    if (syncPrepChoice) writePrepChoice("medical", prepId);
    onTrackChange?.(next, prepId);
  };

  const chooseBoard = (id: string) => {
    setBoardId(id);
    if (syncPrepChoice) writePrepChoice("medical", id);
    onTrackChange?.(track, id);
  };

  const flashcardsBase = signedIn ? "/dashboard/flashcards" : "/flashcards";

  const filteredChapters = useMemo(() => {
    if (!activeSubject) return [];
    const q = query.trim().toLowerCase();
    return activeSubject.chapters.filter((ch) => {
      if (q && !`${ch.code ?? ""} ${ch.title} ${ch.officialNote ?? ""}`.toLowerCase().includes(q)) return false;
      const saved = resumeByRunId.get(`${track}:${ch.id}`);
      switch (filter) {
        case "playable":
          return ch.playableCount > 0;
        case "public":
          return ch.publicDrill !== null;
        case "needs_originals":
          return ch.playableCount === 0;
        case "saved":
          return Boolean(saved && saved.answered > 0);
        default:
          return true;
      }
    });
  }, [activeSubject, query, filter, resumeByRunId, track]);

  const savedInTrack = resumes.filter((r) => r.track === track && r.answered > 0);
  const needsOriginals = activeSubject?.chapters.filter((c) => c.playableCount === 0).length ?? 0;

  return (
    <div className="space-y-6" data-testid="exam-chapter-browser">
      {/* STEP 1 — Test cards with real substance, not bare logos */}
      <section aria-label="1. Choose your test">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary-light)]">Step 1 · Test</p>
            <h2 className="text-lg font-extrabold text-[var(--color-text-primary)]">Choose your test</h2>
          </div>
          <Link
            href={`/syllabus/readiness#${track}`}
            className="text-xs font-semibold text-[var(--color-primary-light)] hover:underline"
          >
            Full readiness table →
          </Link>
        </div>
        <div role="tablist" aria-label="Exam tracks" className="grid gap-3 lg:grid-cols-3">
          {EXAM_TRACK_ORDER.map((id) => {
            const c = catalogs[id];
            const active = id === track;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`exam-track-tab-${id}`}
                onClick={() => chooseTrack(id)}
                className={`rounded-[var(--radius-lg)] border p-4 text-left transition-all duration-[var(--transition-fast)] ${
                  active
                    ? "border-[var(--color-primary)]/55 bg-[var(--color-primary)]/[0.1] shadow-[0_0_0_1px_var(--color-primary)/20]"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05]"
                }`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="icon-tile flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-white/[0.06] text-lg">
                      {TRACK_MARKS[id]}
                    </span>
                    <span>
                      <span className={`block text-sm font-extrabold ${active ? "text-[var(--color-primary-light)]" : "text-[var(--color-text-primary)]"}`}>
                        {c.label}
                      </span>
                      <span className="block text-[11px] text-[var(--color-text-muted)]">{c.pattern}</span>
                    </span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                      c.readinessTone === "progress"
                        ? "border-[var(--brass)]/40 bg-[var(--brass)]/10 text-[var(--brass)]"
                        : "border-[var(--color-primary)]/35 bg-[var(--color-primary)]/10 text-[var(--color-primary-light)]"
                    }`}
                  >
                    {c.readinessTone === "progress" ? "In progress" : "Beta"}
                  </span>
                </span>
                <span className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <span className="rounded-[var(--radius-sm)] bg-white/[0.04] px-2 py-1.5">
                    <span className="block text-sm font-extrabold tabular-nums text-[var(--color-text-primary)]">{c.totals.playable}</span>
                    <span className="block text-[9px] font-semibold text-[var(--color-text-muted)]">chapter Qs</span>
                  </span>
                  <span className="rounded-[var(--radius-sm)] bg-white/[0.04] px-2 py-1.5">
                    <span className="block text-sm font-extrabold tabular-nums text-[var(--color-text-primary)]">{c.totals.publicTopical.toLocaleString("en-PK")}</span>
                    <span className="block text-[9px] font-semibold text-[var(--color-text-muted)]">public drill</span>
                  </span>
                  <span className="rounded-[var(--radius-sm)] bg-white/[0.04] px-2 py-1.5">
                    <span className="block text-sm font-extrabold tabular-nums text-[var(--color-text-primary)]">{c.totals.cards}</span>
                    <span className="block text-[9px] font-semibold text-[var(--color-text-muted)]">{c.totals.decks} decks</span>
                  </span>
                </span>
                <span className="mt-2.5 block text-[11px] leading-relaxed text-[var(--color-text-secondary)]">
                  {c.differentiator}
                </span>
                <span className="mt-2 block text-[10px] font-semibold text-[var(--color-text-muted)]">
                  {c.totals.ownPlayable} own + {c.totals.sharedPlayable} shared ·{" "}
                  {c.totals.chaptersPlayable}/{c.totals.chaptersTotal} chapters playable
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span className="font-semibold text-[var(--color-text-secondary)]">
            {catalog.readiness} · {catalog.body}
          </span>
          <Link href={catalog.syllabusHref} className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary-light)] hover:underline">
            <FileText className="h-3.5 w-3.5" /> Syllabus &amp; scope
          </Link>
          <Link href={catalog.guideHref} className="font-semibold text-[var(--color-primary-light)] hover:underline">
            Exam guide
          </Link>
          <Link href={`${flashcardsBase}?exam=${track}`} className="font-semibold text-[var(--color-primary-light)] hover:underline">
            {catalog.totals.cards} flashcards
          </Link>
        </div>

        {track === "mdcat" && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-[var(--radius-md)] border border-white/10 bg-white/[0.03] px-3 py-2.5">
            <span className="text-[11px] font-semibold text-[var(--color-text-muted)]">Conducting body / board:</span>
            {MDCAT_BOARDS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => chooseBoard(b.id)}
                className={`touch-chip rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  boardId === b.id || (b.id !== "MDCAT" && boardLabel?.includes(b.label.split(" ")[0]))
                    ? "bg-[var(--color-primary)] text-[var(--color-text-inverse)]"
                    : "bg-white/[0.05] text-[var(--color-text-secondary)] ring-1 ring-white/10 hover:bg-white/[0.09]"
                }`}
              >
                {b.label}
              </button>
            ))}
            <span className="w-full text-[10px] text-[var(--color-text-muted)] sm:w-auto sm:flex-1 sm:text-right">
              Common PMDC-2025 national syllabus — same chapter order, board label kept for context.
            </span>
          </div>
        )}
      </section>

      {/* Continue where you left off — across tabs & browser restarts */}
      {savedInTrack.length > 0 && (
        <section data-testid="continue-strip" aria-label="Continue where you left off" className="rounded-[var(--radius-lg)] border border-[var(--signal-400)]/25 bg-[var(--signal-500)]/[0.06] p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--signal-300)]">
            <History className="h-3.5 w-3.5" /> Continue where you left off · saved on this device
          </p>
          <div className="mt-3 grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {savedInTrack.slice(0, 3).map((r) => {
              const rTrack: ExamTrackId = r.track === "nums" || r.track === "bfap" ? r.track : "mdcat";
              const runEntry = runIndex[r.runId];
              const chId = runEntry ? r.runId.slice(`${rTrack}:`.length) : null;
              return (
                <div key={r.runId} className="rounded-[var(--radius-md)] border border-white/10 bg-[#0d1117]/70 p-3">
                  <p className="truncate text-sm font-bold text-[var(--color-text-primary)]">{r.title}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                    {r.subject} · {r.answered}/{r.total} answered
                  </p>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.08]">
                    <div className="h-full bg-[var(--signal-400)]" style={{ width: `${Math.round((r.answered / Math.max(r.total, 1)) * 100)}%` }} />
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {chId && (
                      <Link
                        href={sessionHref(rTrack, chId, { resume: "1" })}
                        className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-3 py-1.5 text-xs font-bold text-[var(--color-text-inverse)]"
                      >
                        <Play className="h-3 w-3" /> {r.finished ? "Review run" : `Resume Q${r.nextQuestion}`}
                      </Link>
                    )}
                    {chId && (
                      <Link
                        href={sessionHref(rTrack, chId, { start: "1" })}
                        className="text-[11px] font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                      >
                        From Q1
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => clearChapterResume(r.runId)}
                      className="ml-auto text-[10px] font-semibold text-[var(--color-text-muted)] hover:text-white"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* STEP 2 — Subject tabs in official weight order */}
      <section aria-label="2. Choose a subject">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary-light)]">Step 2 · Subject</p>
            <h2 className="text-lg font-extrabold text-[var(--color-text-primary)]">{catalog.shortLabel} subjects</h2>
          </div>
          <Link
            href={`/practice/session?exam=${track}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-bold text-[var(--color-text-primary)] hover:border-[var(--color-primary)]/40"
          >
            Full {catalog.shortLabel} run · {catalog.totals.playable} Qs <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div role="tablist" aria-label={`${catalog.shortLabel} subjects`} className="flex flex-wrap gap-2">
          {catalog.subjects.map((s) => {
            const active = s.name === activeSubject?.name;
            return (
              <button
                key={s.name}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`exam-subject-tab-${slugify(s.name)}`}
                onClick={() => setSubjectByTrack((prev) => ({ ...prev, [track]: s.name }))}
                className={`touch-chip rounded-[var(--radius-md)] border px-3.5 py-2 text-left transition-colors ${
                  active
                    ? "border-[var(--color-primary)]/55 bg-[var(--color-primary)]/15 text-[var(--color-primary-light)]"
                    : "border-white/10 bg-white/[0.03] text-[var(--color-text-secondary)] hover:bg-white/[0.06]"
                }`}
              >
                <span className="block text-xs font-extrabold">{s.name}</span>
                <span className="mt-0.5 block text-[10px] tabular-nums text-[var(--color-text-muted)]">
                  {s.playableCount} Qs{s.publicCount > 0 ? ` · ${s.publicCount.toLocaleString("en-PK")} public` : ""}
                </span>
              </button>
            );
          })}
        </div>
        {activeSubject && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-text-muted)]">
            <span>
              {activeSubject.weightLabel ? <strong className="font-semibold text-[var(--color-text-secondary)]">{activeSubject.weightLabel}</strong> : null}
              {activeSubject.weightLabel ? " · " : ""}
              {activeSubject.chapters.length} chapters in order · {activeSubject.playableCount} original/shared Qs
              {activeSubject.cardCount > 0 ? ` · ${activeSubject.cardCount} cards` : ""}
              {needsOriginals > 0 ? ` · ${needsOriginals} awaiting original Qs` : ""}
            </span>
            <Link
              href={`/practice/session?exam=${track}&subject=${encodeURIComponent(activeSubject.name)}`}
              className="font-semibold text-[var(--color-primary-light)] hover:underline"
            >
              Run all {activeSubject.name} ({activeSubject.playableCount}) →
            </Link>
          </div>
        )}
      </section>

      {/* NUMS special sets + excluded PMDC units */}
      {track === "nums" && (
        <section className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--brass)]/25 bg-[var(--brass)]/[0.06] p-4">
          <p className="text-[11px] leading-relaxed text-[var(--color-text-secondary)]">
            <strong className="text-[var(--color-text-primary)]">51 official TOS content areas → {catalog.totals.chaptersTotal} chapter rows:</strong>{" "}
            English NE-03–05 are taught together under NE-02 rather than padded into separate rows;{" "}
            {catalog.totals.chaptersTotal - catalog.totals.chaptersPlayable} rows still have 0 own/shared items (NC-07, NC-17, NC-19, NP-03, NP-06, NP-09).{" "}
            <Link href="/syllabus/readiness#nums" className="font-semibold text-[var(--color-primary-light)] hover:underline">
              Full NUMS gap audit →
            </Link>
          </p>
          {catalog.specialSets.map((set) => (
            <div key={set.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-extrabold text-[var(--color-text-primary)]">
                  {set.title} · {set.count} items
                </p>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--color-text-secondary)]">{set.note}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Object.entries(set.bySubject).map(([sub, n]) => (
                    <Link
                      key={sub}
                      href={`/practice/session?exam=nums&set=${set.id}&subject=${encodeURIComponent(sub)}&start=1`}
                      className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-bold text-[var(--color-text-primary)] hover:border-[var(--color-primary)]/40"
                    >
                      {sub} · {n}
                    </Link>
                  ))}
                </div>
              </div>
              {set.href && (
                <Link
                  href={`${set.href}&start=1`}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-[var(--color-text-inverse)]"
                >
                  Start recall set <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          ))}
          {catalog.excludedUnits.length > 0 && (
            <details className="text-xs text-[var(--color-text-secondary)]">
              <summary className="cursor-pointer font-bold text-[var(--brass)]">
                PMDC-2025 units NOT listed in NUMS-2026 Paper-I ({catalog.excludedUnits.length})
              </summary>
              <ul className="mt-2 space-y-1.5 pl-4">
                {catalog.excludedUnits.map((e) => (
                  <li key={e.unitId} className="list-disc">
                    <strong className="text-[var(--color-text-primary)]">{e.unitId} · {e.title}:</strong> {e.reason}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>
      )}

      {/* STEP 3 — Syllabus-ordered chapter list */}
      {activeSubject && (
        <section aria-label={`3. ${activeSubject.name} chapters in syllabus order`}>
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary-light)]">
                Step 3 · Syllabus chapters in order
              </p>
              <h2 className="text-lg font-extrabold text-[var(--color-text-primary)]">
                {activeSubject.name} chapters
              </h2>
            </div>
            <label className="relative w-full sm:w-72">
              <span className="sr-only">Search chapters</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Filter ${activeSubject.name} chapters…`}
                className="w-full rounded-[var(--radius-md)] border border-white/10 bg-white/[0.04] py-2 pl-9 pr-3 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)]/50 focus:outline-none"
              />
            </label>
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`touch-chip rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                  filter === f.id
                    ? "bg-[var(--color-primary)] text-[var(--color-text-inverse)]"
                    : "bg-white/[0.04] text-[var(--color-text-secondary)] ring-1 ring-white/10 hover:bg-white/[0.08]"
                }`}
              >
                {f.label}
                {f.id === "needs_originals" && needsOriginals > 0 ? ` (${needsOriginals})` : ""}
              </button>
            ))}
          </div>

          <p className="mb-3 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
            <strong className="text-[var(--color-text-secondary)]">Own</strong> = written for this bank ·{" "}
            <strong className="text-[var(--color-text-secondary)]">Shared</strong> = eligible cross-exam FSc originals (exact twins counted once) ·{" "}
            <strong className="text-[var(--color-text-secondary)]">Public drill</strong> = larger open topical bank (keyed + unkeyed mix shown on its page).
          </p>

          <ol className="space-y-2.5">
            {filteredChapters.map((ch, idx) => {
              const sec = sectionLabel(ch, track);
              const prev = idx > 0 ? filteredChapters[idx - 1] : null;
              const showSection = !prev || sectionLabel(prev, track) !== sec;
              const badge = statusBadge(ch);
              const saved = resumeByRunId.get(`${track}:${ch.id}`);
              const hasSaved = Boolean(saved && saved.answered > 0);
              const rowSlug = slugify(ch.id);
              return (
                <li key={ch.id} data-testid={`chapter-row-${rowSlug}`}>
                  {showSection && (
                    <p className="pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] first:pt-0">
                      {sec}
                    </p>
                  )}
                  <article
                    className={`rounded-[var(--radius-lg)] border p-4 transition-colors ${
                      ch.playableCount > 0
                        ? "border-white/10 bg-white/[0.03] hover:border-[var(--color-primary)]/30"
                        : "border-white/[0.07] bg-white/[0.015]"
                    }`}
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {ch.code && (
                            <span className="rounded-[var(--radius-sm)] border border-white/15 bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--color-text-primary)]">
                              {ch.code}
                            </span>
                          )}
                          <h3 className="text-sm font-extrabold text-[var(--color-text-primary)]">{ch.title}</h3>
                          <span className={`rounded-full border px-2 py-0.5 text-[9px] font-bold ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-[var(--color-text-secondary)]">
                          <span className="tabular-nums">
                            {ch.playableCount > 0 ? (
                              <>
                                <strong className="text-[var(--color-text-primary)]">{ch.playableCount} Qs</strong>{" "}
                                ({ch.ownCount} own + {ch.sharedCount} shared
                                {ch.duplicatesCollapsed > 0 ? ` · −${ch.duplicatesCollapsed} twin${ch.duplicatesCollapsed === 1 ? "" : "s"}` : ""})
                              </>
                            ) : (
                              <span className="text-[var(--color-text-muted)]">0 original/shared Qs yet</span>
                            )}
                          </span>
                          <span className="flex items-center gap-1" aria-label={`Available in: ${ch.overlaps.map((o) => OVERLAP_SHORT[o]).join(", ")}`}>
                            {EXAM_TRACK_ORDER.map((t) => {
                              const on = ch.overlaps.includes(t);
                              return (
                                <span
                                  key={t}
                                  className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                                    on
                                      ? t === track
                                        ? "bg-[var(--color-primary)]/20 text-[var(--color-primary-light)] ring-1 ring-[var(--color-primary)]/35"
                                        : "bg-[var(--signal-500)]/10 text-[var(--signal-300)]"
                                      : "bg-white/[0.03] text-white/25 line-through"
                                  }`}
                                >
                                  {OVERLAP_SHORT[t]}
                                </span>
                              );
                            })}
                          </span>
                          {ch.cardCount > 0 && (
                            <Link
                              href={`${flashcardsBase}?exam=${track}&subject=${encodeURIComponent(ch.subject)}`}
                              className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary-light)] hover:underline"
                            >
                              <Layers className="h-3 w-3" /> {ch.cardCount} cards
                            </Link>
                          )}
                        </div>

                        {ch.officialNote && (
                          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--color-text-muted)]">{ch.officialNote}</p>
                        )}

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                          {ch.publicDrill && (
                            <Link href={ch.publicDrill.href} className="font-semibold text-[var(--color-primary-light)] hover:underline">
                              Public drill: {ch.publicDrill.count.toLocaleString("en-PK")} Qs ({ch.publicDrill.keyedCount.toLocaleString("en-PK")} keyed ·{" "}
                              {ch.publicDrill.exact ? "exact unit" : "broader chapter"}) →
                            </Link>
                          )}
                          {ch.extraPublicDrills.map((d) => (
                            <Link key={d.href} href={d.href} className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary-light)] hover:underline">
                              + {d.title} ({d.count})
                            </Link>
                          ))}
                          {ch.notesHref && (
                            <Link href={ch.notesHref} className="inline-flex items-center gap-1 font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary-light)]">
                              <BookOpen className="h-3 w-3" /> Deep notes
                            </Link>
                          )}
                        </div>
                      </div>

                      {/* Actions: Start from beginning / Resume where left off */}
                      <div className="flex shrink-0 flex-col items-stretch gap-1.5 lg:w-52">
                        {ch.playableCount > 0 ? (
                          hasSaved && saved ? (
                            <>
                              <Link
                                data-testid={`chapter-resume-${rowSlug}`}
                                href={sessionHref(track, ch.id, { resume: "1" })}
                                className="inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-3.5 py-2 text-xs font-bold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-light)]"
                              >
                                <Play className="h-3.5 w-3.5" />
                                {saved.finished ? "Review run" : `Resume Q${saved.nextQuestion}`}
                              </Link>
                              <div className="h-1 overflow-hidden rounded-full bg-white/[0.08]">
                                <div className="h-full bg-[var(--signal-400)]" style={{ width: `${Math.round((saved.answered / Math.max(saved.total, 1)) * 100)}%` }} />
                              </div>
                              <div className="flex items-center justify-between gap-2 text-[10px]">
                                <span className="tabular-nums text-[var(--color-text-muted)]">{saved.answered}/{saved.total} answered</span>
                                <Link
                                  data-testid={`chapter-start-${rowSlug}`}
                                  href={sessionHref(track, ch.id, { start: "1" })}
                                  className="inline-flex items-center gap-1 font-semibold text-[var(--color-text-secondary)] hover:text-white"
                                >
                                  <RotateCcw className="h-3 w-3" /> Start from beginning
                                </Link>
                              </div>
                            </>
                          ) : (
                            <>
                              <Link
                                data-testid={`chapter-start-${rowSlug}`}
                                href={sessionHref(track, ch.id, { start: "1" })}
                                className="inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-3.5 py-2 text-xs font-bold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-light)]"
                              >
                                <Play className="h-3.5 w-3.5" /> Start from beginning
                              </Link>
                              <Link
                                href={sessionHref(track, ch.id, { count: "10", start: "1" })}
                                className="text-center text-[10px] font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                              >
                                or 10-question quick drill
                              </Link>
                            </>
                          )
                        ) : ch.publicDrill ? (
                          <>
                            <span className="inline-flex items-center justify-center gap-1 rounded-[var(--radius-md)] border border-white/10 px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-muted)]">
                              Original run not ready yet
                            </span>
                            <Link
                              href={ch.publicDrill.href}
                              className="inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--brass)]/40 bg-[var(--brass)]/10 px-3.5 py-2 text-xs font-bold text-[var(--brass)]"
                            >
                              <Sparkles className="h-3.5 w-3.5" /> Open public drill ({ch.publicDrill.count})
                            </Link>
                          </>
                        ) : ch.notesHref ? (
                          <Link
                            href={ch.notesHref}
                            className="inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-bold text-[var(--color-text-primary)]"
                          >
                            <BookOpen className="h-3.5 w-3.5" /> Study notes first
                          </Link>
                        ) : (
                          <span className="inline-flex items-center justify-center gap-1 rounded-[var(--radius-md)] border border-white/10 px-3 py-2 text-[11px] text-[var(--color-text-muted)]">
                            <CheckCircle2 className="h-3.5 w-3.5 opacity-50" /> Queued for authoring
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
          {filteredChapters.length === 0 && (
            <p className="rounded-[var(--radius-lg)] border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-[var(--color-text-muted)]">
              No {activeSubject.name} chapters match this filter. Try &ldquo;All chapters&rdquo;.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
