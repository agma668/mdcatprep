"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  EXAM_TRACK_IDS,
  partitionTrackChapters,
  type ChapterEntry,
  type ExamTrackId,
} from "@/lib/exam-chapters-core";
import type { ChapterResumeSummary } from "@/lib/chapter-resume";
import { OVERLAP_SHORT, sessionHref, slugify } from "./chapter-browser-utils";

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
  if (ch.kind === "official_unit") {
    return track === "bfap"
      ? "Shared FSc science core (PMDC unit order)"
      : "Official PMDC-2025 syllabus order";
  }
  if (ch.kind === "nums_area") return "Official NUMS-2026 TOS content areas";
  if (ch.kind === "bfap_section") return `HEC Pre-Medical ${ch.subject} sections`;
  if (ch.kind === "fsc_extra") return "FSc extras — not standalone PMDC-2025 units";
  if (ch.kind === "legacy_grouping") return "Legacy / pre-2025 groupings — not official 2026 units";
  return "Broader multi-unit drills — not individual PMDC units";
}

function curriculumBadge(ch: ChapterEntry, track: ExamTrackId): { label: string; cls: string } | null {
  if (track !== "mdcat") return null;
  if (ch.kind === "fsc_extra") {
    return { label: "FSc extra", cls: "border-sky-400/30 bg-sky-500/10 text-sky-300" };
  }
  if (ch.kind === "broader_grouping") {
    return { label: "Multi-unit drill", cls: "border-white/15 bg-white/[0.05] text-[var(--color-text-secondary)]" };
  }
  if (ch.kind === "legacy_grouping") {
    return { label: "Legacy grouping", cls: "border-white/15 bg-white/[0.05] text-[var(--color-text-secondary)]" };
  }
  if (ch.officialNote?.includes("pending")) {
    return { label: "PDF heading pending", cls: "border-[var(--brass)]/35 bg-[var(--brass)]/10 text-[var(--brass)]" };
  }
  return null;
}

function primaryNoun(subject: string, count: number): string {
  if (subject === "English") return `official skill area${count === 1 ? "" : "s"}`;
  if (subject === "Logical Reasoning") return `official reasoning theme${count === 1 ? "" : "s"}`;
  return `official unit${count === 1 ? "" : "s"}`;
}

function ChapterRows({
  chapters,
  track,
  resumeByRunId,
  flashcardsBase,
  showSections,
  listLabel,
}: {
  chapters: ChapterEntry[];
  track: ExamTrackId;
  resumeByRunId: ReadonlyMap<string, ChapterResumeSummary>;
  flashcardsBase: string;
  showSections: boolean;
  listLabel: string;
}) {
  return (
    <ol aria-label={listLabel} className="space-y-2.5">
      {chapters.map((ch, idx) => {
        const sec = sectionLabel(ch, track);
        const prev = idx > 0 ? chapters[idx - 1] : null;
        const showSection = showSections && (!prev || sectionLabel(prev, track) !== sec);
        const badge = statusBadge(ch);
        const kindBadge = curriculumBadge(ch, track);
        const saved = resumeByRunId.get(`${track}:${ch.id}`);
        const hasSaved = Boolean(saved && saved.answered > 0);
        const rowSlug = slugify(ch.id);
        const titleId = `chapter-title-${track}-${rowSlug}`;
        const chapterName = `${ch.code ? `${ch.code} ` : ""}${ch.title}`;
        return (
          <li key={ch.id} data-testid={`chapter-row-${rowSlug}`}>
            {showSection && (
              <p className="pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] first:pt-0">
                {sec}
              </p>
            )}
            <article
              aria-labelledby={titleId}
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
                    <h3 id={titleId} className="text-sm font-extrabold text-[var(--color-text-primary)]">
                      {ch.title}
                    </h3>
                    {kindBadge && (
                      <span className={`rounded-full border px-2 py-0.5 text-[9px] font-bold ${kindBadge.cls}`}>
                        {kindBadge.label}
                      </span>
                    )}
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
                          {ch.duplicatesCollapsed > 0
                            ? ` · −${ch.duplicatesCollapsed} twin${ch.duplicatesCollapsed === 1 ? "" : "s"}`
                            : ""}
                          )
                        </>
                      ) : (
                        <span className="text-[var(--color-text-muted)]">0 original/shared Qs yet</span>
                      )}
                    </span>
                    <span
                      className="flex items-center gap-1"
                      aria-label={`Available in: ${ch.overlaps.map((o) => OVERLAP_SHORT[o]).join(", ")}`}
                    >
                      {EXAM_TRACK_IDS.map((t) => {
                        const on = ch.overlaps.includes(t);
                        return (
                          <span
                            key={t}
                            aria-hidden="true"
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
                        <Layers className="h-3 w-3" aria-hidden="true" /> {ch.cardCount} cards
                      </Link>
                    )}
                  </div>

                  {ch.officialNote && (
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
                      {ch.officialNote}
                    </p>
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
                        <BookOpen className="h-3 w-3" aria-hidden="true" /> Deep notes
                      </Link>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-stretch gap-1.5 lg:w-52">
                  {ch.playableCount > 0 ? (
                    hasSaved && saved ? (
                      <>
                        <Link
                          data-testid={`chapter-resume-${rowSlug}`}
                          aria-label={`${saved.finished ? "Review" : `Resume question ${saved.nextQuestion} of`} ${chapterName}`}
                          href={sessionHref(track, ch.id, { resume: "1" })}
                          className="inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-3.5 py-2 text-xs font-bold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-light)]"
                        >
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          {saved.finished ? "Review run" : `Resume Q${saved.nextQuestion}`}
                        </Link>
                        <div className="h-1 overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className="h-full bg-[var(--signal-400)]"
                            style={{ width: `${Math.round((saved.answered / Math.max(saved.total, 1)) * 100)}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="tabular-nums text-[var(--color-text-muted)]">
                            {saved.answered}/{saved.total} answered
                          </span>
                          <Link
                            data-testid={`chapter-start-${rowSlug}`}
                            aria-label={`Start ${chapterName} from beginning`}
                            href={sessionHref(track, ch.id, { start: "1" })}
                            className="inline-flex items-center gap-1 font-semibold text-[var(--color-text-secondary)] hover:text-white"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" /> Start from beginning
                          </Link>
                        </div>
                      </>
                    ) : (
                      <>
                        <Link
                          data-testid={`chapter-start-${rowSlug}`}
                          aria-label={`Start ${chapterName} from beginning`}
                          href={sessionHref(track, ch.id, { start: "1" })}
                          className="inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-3.5 py-2 text-xs font-bold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-light)]"
                        >
                          <Play className="h-3.5 w-3.5" aria-hidden="true" /> Start from beginning
                        </Link>
                        <Link
                          aria-label={`Start a 10-question quick drill for ${chapterName}`}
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
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Open public drill ({ch.publicDrill.count})
                      </Link>
                    </>
                  ) : ch.notesHref ? (
                    <Link
                      href={ch.notesHref}
                      className="inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-bold text-[var(--color-text-primary)]"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Study notes first
                    </Link>
                  ) : (
                    <span className="inline-flex items-center justify-center gap-1 rounded-[var(--radius-md)] border border-white/10 px-3 py-2 text-[11px] text-[var(--color-text-muted)]">
                      <CheckCircle2 className="h-3.5 w-3.5 opacity-50" aria-hidden="true" /> Queued for authoring
                    </span>
                  )}
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}

export function ChapterList({
  allChapters,
  chapters,
  track,
  subjectName,
  resumeByRunId,
  flashcardsBase,
  revealSupplemental,
  onResetFilters,
}: {
  allChapters: ChapterEntry[];
  chapters: ChapterEntry[];
  track: ExamTrackId;
  subjectName: string;
  resumeByRunId: ReadonlyMap<string, ChapterResumeSummary>;
  flashcardsBase: string;
  /** Searches and non-default filters also search supplemental rows. */
  revealSupplemental: boolean;
  onResetFilters: () => void;
}) {
  // null = automatic (open for a matching search/filter); explicit choice wins.
  const [supplementalChoice, setSupplementalChoice] = useState<boolean | null>(null);
  const rowProps = { track, resumeByRunId, flashcardsBase };

  if (track !== "mdcat") {
    return (
      <>
        <ChapterRows
          {...rowProps}
          chapters={chapters}
          showSections
          listLabel={`${subjectName} chapters in syllabus order`}
        />
        {chapters.length === 0 && (
          <EmptyChapters subjectName={subjectName} onResetFilters={onResetFilters} />
        )}
      </>
    );
  }

  const all = partitionTrackChapters(allChapters, track);
  const filtered = partitionTrackChapters(chapters, track);
  const showSupplemental =
    supplementalChoice ?? (revealSupplemental && filtered.supplemental.length > 0);
  const extraCount = revealSupplemental
    ? filtered.supplemental.length
    : all.supplemental.length;

  return (
    <div className="space-y-4">
      <div
        data-testid="official-chapter-section"
        className="rounded-[var(--radius-lg)] border border-[var(--color-primary)]/20 bg-[var(--color-primary)]/[0.035] p-3 sm:p-4"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <h3 className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.13em] text-[var(--color-primary-light)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            PMDC-2025 order · used for MDCAT 2026
          </h3>
          <span className="text-[11px] tabular-nums text-[var(--color-text-muted)]">
            Showing {filtered.primary.length} of {all.primary.length} {primaryNoun(subjectName, all.primary.length)}
          </span>
        </div>
        {filtered.primary.length > 0 ? (
          <ChapterRows
            {...rowProps}
            chapters={filtered.primary}
            showSections={false}
            listLabel={`${subjectName} official MDCAT syllabus chapters`}
          />
        ) : chapters.length > 0 ? (
          <p className="rounded-[var(--radius-md)] border border-dashed border-white/10 p-4 text-center text-xs text-[var(--color-text-muted)]">
            No official {subjectName} units match; {showSupplemental
              ? "matching supplemental drills are shown separately below."
              : "use the toggle below to show matching supplemental drills."}
          </p>
        ) : null}
      </div>

      {all.supplemental.length > 0 && (!revealSupplemental || extraCount > 0) && (
        <button
          type="button"
          data-testid="toggle-supplemental-chapters"
          aria-expanded={showSupplemental}
          aria-controls="mdcat-supplemental-chapters"
          onClick={() => setSupplementalChoice(!showSupplemental)}
          className="flex w-full items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-dashed border-white/15 bg-white/[0.02] px-4 py-3 text-left transition-colors hover:border-white/25 hover:bg-white/[0.04]"
        >
          <span>
            <span className="block text-xs font-extrabold text-[var(--color-text-primary)]">
              {showSupplemental ? "Hide" : "Show"} {extraCount} supplemental &amp; legacy drill{extraCount === 1 ? "" : "s"}
            </span>
            <span className="mt-0.5 block text-[11px] leading-relaxed text-[var(--color-text-muted)]">
              Extra FSc revision and broader/pre-2025 mixes — separate from the {all.primary.length} official MDCAT rows.
            </span>
          </span>
          {showSupplemental ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
          )}
        </button>
      )}

      {showSupplemental && all.supplemental.length > 0 && (
        <section
          id="mdcat-supplemental-chapters"
          data-testid="supplemental-chapter-section"
          aria-label={`${subjectName} supplemental and legacy drills`}
          className="rounded-[var(--radius-lg)] border border-dashed border-white/15 bg-white/[0.015] p-3 sm:p-4"
        >
          <h3 className="mb-1 px-1 text-xs font-extrabold uppercase tracking-[0.13em] text-[var(--color-text-secondary)]">
            Supplemental &amp; legacy drills · outside the 61 official units
          </h3>
          <p className="mb-3 px-1 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
            Useful extra practice, but not standalone chapters in the PMDC-2025 curriculum used for MDCAT 2026.
          </p>
          <ChapterRows
            {...rowProps}
            chapters={filtered.supplemental}
            showSections
            listLabel={`${subjectName} supplemental and legacy drills`}
          />
        </section>
      )}

      {chapters.length === 0 && (
        <EmptyChapters subjectName={subjectName} onResetFilters={onResetFilters} />
      )}
    </div>
  );
}

function EmptyChapters({
  subjectName,
  onResetFilters,
}: {
  subjectName: string;
  onResetFilters: () => void;
}) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-white/10 bg-white/[0.03] p-6 text-center">
      <p className="text-sm text-[var(--color-text-muted)]">
        No {subjectName} chapters or supplemental drills match this filter.
      </p>
      <button
        type="button"
        onClick={onResetFilters}
        className="mt-3 text-xs font-bold text-[var(--color-primary-light)] hover:underline"
      >
        Clear search &amp; show all official units
      </button>
    </div>
  );
}
