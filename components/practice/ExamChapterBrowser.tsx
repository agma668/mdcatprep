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
  CheckCircle2,
  FileText,
  History,
  Play,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  partitionTrackChapters,
  type ExamTrackCatalog,
  type ExamTrackId,
} from "@/lib/exam-chapters-core";
import type { ChapterRunIndexEntry } from "@/lib/exam-chapters";
import {
  clearChapterResume,
  listValidChapterResumes,
  subscribeChapterResumes,
  type ChapterResumeSummary,
} from "@/lib/chapter-resume";
import { writePrepChoice } from "@/lib/prep-tests";
import { subjectIcon } from "@/lib/subjects";
import { DATED_CLAIMS, formatReviewedOn } from "@/lib/dated-claims";
import { ChapterList } from "./ChapterList";
import { EXAM_TRACK_ORDER, sessionHref, slugify } from "./chapter-browser-utils";

export { EXAM_TRACK_ORDER, sessionHref };

const TRACK_MARKS: Record<ExamTrackId, string> = { mdcat: "🩺", nums: "🎖️", bfap: "🎓" };
const MDCAT_2027_VERIFIED_ON =
  DATED_CLAIMS.find((claim) => claim.id === "mdcat-2027-unannounced")?.verifiedOn ??
  "2026-12-10";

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

function primaryNoun(track: ExamTrackId, subject: string, count: number): string {
  const plural = count === 1 ? "" : "s";
  if (track === "nums") return `TOS area${plural}`;
  if (track === "bfap") return `core chapter${plural}`;
  if (subject === "English") return `official skill area${plural}`;
  if (subject === "Logical Reasoning") return `official reasoning theme${plural}`;
  return `official unit${plural}`;
}

function primaryQuestionLabel(track: ExamTrackId): string {
  return track === "mdcat" ? "syllabus Qs" : track === "nums" ? "TOS Qs" : "core Qs";
}

function paperWeight(weightLabel: string | null): string | null {
  return weightLabel ? weightLabel.split(" · ").slice(0, 2).join(" · ") : null;
}

/** Keep chapter deep-links accurate without a server round-trip on every tab pick. */
function syncBrowserLocation(track: ExamTrackId, subject: string | null, revealChapters: boolean) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.set("exam", track);
  url.searchParams.delete("college");
  if (subject) url.searchParams.set("subject", subject);
  else url.searchParams.delete("subject");
  url.hash = revealChapters ? "chapters" : "";
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

function revealChapterHeading() {
  window.requestAnimationFrame(() => {
    const section = document.getElementById("chapters");
    const heading = document.getElementById("chapter-list-heading");
    if (!section || !heading) return;
    heading.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });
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
  const wantedSubject = subjectByTrack[track]?.trim().toLowerCase();
  const activeSubject =
    catalog.subjects.find((s) => s.name.toLowerCase() === wantedSubject) ?? catalog.subjects[0];
  const activePartition = activeSubject
    ? partitionTrackChapters(activeSubject.chapters, track)
    : { primary: [], supplemental: [] };
  const activePrimaryPlayable = activePartition.primary.reduce((sum, ch) => sum + ch.playableCount, 0);

  const chooseTrack = (next: ExamTrackId) => {
    const nextSubject =
      catalogs[next].subjects.find(
        (s) => s.name.toLowerCase() === subjectByTrack[next]?.trim().toLowerCase(),
      )?.name ?? catalogs[next].subjects[0]?.name ?? null;
    setTrack(next);
    setQuery("");
    setFilter("all");
    syncBrowserLocation(next, nextSubject, false);
    const prepId = next === "bfap" ? "HEC USAT-M" : next === "nums" ? "NUMS" : boardId;
    if (syncPrepChoice) writePrepChoice("medical", prepId);
    onTrackChange?.(next, prepId);
  };

  const chooseSubject = (name: string) => {
    setSubjectByTrack((prev) => ({ ...prev, [track]: name }));
    // A subject pick is an explicit request to see its complete syllabus list.
    setQuery("");
    setFilter("all");
    syncBrowserLocation(track, name, true);
    revealChapterHeading();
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
            const primaryTotal = c.subjects.reduce(
              (sum, subject) => sum + partitionTrackChapters(subject.chapters, id).primary.length,
              0,
            );
            const primaryPlayable = c.subjects.reduce(
              (sum, subject) =>
                sum +
                partitionTrackChapters(subject.chapters, id).primary.filter(
                  (chapter) => chapter.playableCount > 0,
                ).length,
              0,
            );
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
                  {id === "mdcat"
                    ? `${primaryPlayable}/${primaryTotal} official units playable · ${c.totals.chaptersTotal - primaryTotal} extra drills`
                    : `${c.totals.chaptersPlayable}/${c.totals.chaptersTotal} chapters playable`}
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

        {track === "mdcat" && (
          <div
            data-testid="mdcat-syllabus-status"
            className="mt-3 flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--signal-400)]/25 bg-[var(--signal-500)]/[0.055] p-4 sm:flex-row sm:items-start"
          >
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--signal-300)]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold text-[var(--color-text-primary)]">
                Verified edition: PMDC-2025 curriculum · officially used for MDCAT 2026
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--color-text-secondary)]">
                All <strong>61 official syllabus rows</strong> appear below in PMDC order; 18 extra FSc / broader / legacy drills stay separate.
                PM&amp;DC had not published a 2027 syllabus when checked on {formatReviewedOn(MDCAT_2027_VERIFIED_ON)}, so this is not relabelled “MDCAT 2027”.
                English and Logical Reasoning rows whose verbatim PDF headings still need transcription are marked inline.
              </p>
            </div>
            <Link
              href="/syllabus/mdcat"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[var(--color-primary-light)] hover:underline"
            >
              Edition &amp; official source <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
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

      {/* STEP 2 — Every subject in official paper-weight order */}
      <section aria-label="2. Choose a subject">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary-light)]">Step 2 · Subject</p>
            <h2 className="text-lg font-extrabold text-[var(--color-text-primary)]">
              Choose an {catalog.shortLabel} subject
            </h2>
            <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
              Select a subject to reveal its complete syllabus-ordered chapter list.
            </p>
          </div>
          <Link
            href={`/practice/session?exam=${track}`}
            title="Untimed practice across the full playable bank; includes any labelled supplemental drills"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-bold text-[var(--color-text-primary)] hover:border-[var(--color-primary)]/40"
          >
            All-bank {catalog.shortLabel} practice · {catalog.totals.playable} Qs <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div
          role="group"
          aria-label={`${catalog.shortLabel} subjects in official weight order`}
          className={`grid grid-cols-2 gap-2.5 md:grid-cols-3 ${catalog.subjects.length === 4 ? "xl:grid-cols-4" : "xl:grid-cols-5"}`}
        >
          {catalog.subjects.map((s, index) => {
            const active = s.name === activeSubject?.name;
            const partition = partitionTrackChapters(s.chapters, track);
            const primaryPlayable = partition.primary.reduce((sum, ch) => sum + ch.playableCount, 0);
            const weight = paperWeight(s.weightLabel);
            const spansLastMobileRow =
              catalog.subjects.length % 2 === 1 && index === catalog.subjects.length - 1;
            return (
              <button
                key={s.name}
                type="button"
                aria-pressed={active}
                aria-expanded={active}
                aria-controls="chapters"
                data-testid={`exam-subject-tab-${slugify(s.name)}`}
                onClick={() => chooseSubject(s.name)}
                className={`group flex min-h-[196px] flex-col rounded-[var(--radius-lg)] border p-3.5 text-left transition-all duration-[var(--transition-fast)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] ${
                  spansLastMobileRow ? "col-span-2 md:col-span-1" : ""
                } ${
                  active
                    ? "border-[var(--color-primary)]/60 bg-[var(--color-primary)]/[0.12] shadow-[0_0_0_1px_var(--color-primary)/15]"
                    : "border-white/10 bg-white/[0.03] hover:-translate-y-0.5 hover:border-[var(--color-primary)]/35 hover:bg-white/[0.05]"
                }`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className={`icon-tile flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-xl ${
                      active ? "bg-[var(--color-primary)]/20" : "bg-white/[0.06]"
                    }`}
                  >
                    {subjectIcon(s.name)}
                  </span>
                  {active && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-primary)]/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--color-primary-light)]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Selected
                    </span>
                  )}
                </span>
                <span className={`mt-3 block text-sm font-extrabold leading-snug ${active ? "text-[var(--color-primary-light)]" : "text-[var(--color-text-primary)]"}`}>
                  {s.name}
                </span>
                {weight && (
                  <span className="mt-0.5 block text-[10px] font-semibold tabular-nums text-[var(--color-text-muted)]">
                    {weight} of paper
                  </span>
                )}
                <span className="mt-3 grid grid-cols-2 gap-1.5">
                  <span className="rounded-[var(--radius-sm)] bg-white/[0.045] px-2 py-1.5">
                    <span className="block text-sm font-extrabold tabular-nums text-[var(--color-text-primary)]">
                      {partition.primary.length}
                    </span>
                    <span className="block text-[9px] leading-tight text-[var(--color-text-muted)]">
                      {primaryNoun(track, s.name, partition.primary.length)}
                    </span>
                  </span>
                  <span className="rounded-[var(--radius-sm)] bg-white/[0.045] px-2 py-1.5">
                    <span className="block text-sm font-extrabold tabular-nums text-[var(--color-text-primary)]">
                      {primaryPlayable}
                    </span>
                    <span className="block text-[9px] leading-tight text-[var(--color-text-muted)]">
                      {primaryQuestionLabel(track)}
                    </span>
                  </span>
                </span>
                <span className="mt-auto flex items-end justify-between gap-2 pt-3">
                  <span className="text-[9px] leading-tight text-[var(--color-text-muted)]">
                    {partition.supplemental.length > 0
                      ? `+${partition.supplemental.length} supplemental drill${partition.supplemental.length === 1 ? "" : "s"}`
                      : s.publicCount > 0
                        ? `${s.publicCount.toLocaleString("en-PK")} public drill Qs`
                        : `${s.playableCount} total Qs`}
                  </span>
                  <span className={`inline-flex shrink-0 items-center gap-0.5 text-[10px] font-bold ${active ? "text-[var(--color-primary-light)]" : "text-[var(--color-text-secondary)] group-hover:text-[var(--color-primary-light)]"}`}>
                    {active ? "Showing" : "Chapters"}
                    <ArrowRight className={`h-3 w-3 transition-transform ${active ? "rotate-90" : "group-hover:translate-x-0.5"}`} aria-hidden="true" />
                  </span>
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
              {activePrimaryPlayable} {primaryQuestionLabel(track)}
              {activePartition.supplemental.length > 0
                ? ` + ${activeSubject.playableCount - activePrimaryPlayable} in ${activePartition.supplemental.length} supplemental drills`
                : ""}
              {activeSubject.cardCount > 0 ? ` · ${activeSubject.cardCount} cards` : ""}
              {needsOriginals > 0 ? ` · ${needsOriginals} awaiting original Qs` : ""}
            </span>
            <Link
              href={`/practice/session?exam=${track}&subject=${encodeURIComponent(activeSubject.name)}`}
              title={activePartition.supplemental.length > 0 ? "Includes official rows and labelled supplemental drills" : undefined}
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

      {/* STEP 3 — Official syllabus spine first; MDCAT extras stay separate */}
      {activeSubject && (
        <section
          id="chapters"
          aria-labelledby="chapter-list-heading"
          className="scroll-mt-24"
        >
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary-light)]">
                Step 3 · {activePartition.primary.length} {primaryNoun(track, activeSubject.name, activePartition.primary.length)} in syllabus order
              </p>
              <h2
                id="chapter-list-heading"
                tabIndex={-1}
                className="scroll-mt-24 text-lg font-extrabold text-[var(--color-text-primary)] focus:outline-none"
              >
                {activeSubject.name} {track === "mdcat" ? "· official syllabus chapters" : "chapters"}
              </h2>
              {track === "mdcat" && (
                <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                  Every row below has a working original/shared practice run. No per-unit weightage is published by PM&amp;DC.
                </p>
              )}
            </div>
            <label className="relative w-full sm:w-72">
              <span className="sr-only">Search chapters</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={track === "mdcat" ? `Search ${activeSubject.name} units & extra drills…` : `Filter ${activeSubject.name} chapters…`}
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
                {f.id === "all" && track === "mdcat" ? "All official units" : f.label}
                {f.id === "needs_originals" && needsOriginals > 0 ? ` (${needsOriginals})` : ""}
              </button>
            ))}
          </div>

          <p className="mb-3 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
            <strong className="text-[var(--color-text-secondary)]">Own</strong> = written for this bank ·{" "}
            <strong className="text-[var(--color-text-secondary)]">Shared</strong> = eligible cross-exam FSc originals (exact twins counted once) ·{" "}
            <strong className="text-[var(--color-text-secondary)]">Public drill</strong> = larger open topical bank (keyed + unkeyed mix shown on its page).
          </p>

          <ChapterList
            key={`${track}:${activeSubject.name}`}
            allChapters={activeSubject.chapters}
            chapters={filteredChapters}
            track={track}
            subjectName={activeSubject.name}
            resumeByRunId={resumeByRunId}
            flashcardsBase={flashcardsBase}
            revealSupplemental={query.trim().length > 0 || filter !== "all"}
            onResetFilters={() => {
              setQuery("");
              setFilter("all");
            }}
          />
        </section>
      )}
    </div>
  );
}
