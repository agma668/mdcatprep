"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Clock3 } from "lucide-react";
import { usePrepChoice } from "@/lib/prep-choice";
import { writePrepChoice } from "@/lib/prep-tests";
import { resolveTrackChoice, type ExamTrackId } from "@/lib/exam-overlap";
import type { ExamTrackCatalog } from "@/lib/exam-chapters-core";
import type { ChapterRunIndexEntry } from "@/lib/exam-chapters";
import { ExamChapterBrowser } from "@/components/practice/ExamChapterBrowser";
import { UsatPaperPanel } from "./UsatPaperPanel";

export function PracticeClient({
  catalogs,
  runIndex,
  queryExam,
  queryCollege,
  querySubject,
  profileCollege,
  usatCountsBySubject,
}: {
  catalogs: Record<ExamTrackId, ExamTrackCatalog>;
  runIndex: Record<string, ChapterRunIndexEntry>;
  queryExam: string | null;
  queryCollege: string | null;
  querySubject: string | null;
  profileCollege: string | null;
  usatCountsBySubject: Record<string, number>;
}) {
  // Precedence: explicit on-page pick > ?exam= / ?college= > sidebar choice > profile.
  const storedChoice = usePrepChoice("medical");
  const [picked, setPicked] = useState<string | null>(null);
  const initial = resolveTrackChoice(picked ?? queryExam ?? queryCollege ?? storedChoice ?? profileCollege);
  const [track, setTrack] = useState<ExamTrackId>(initial.track);

  const handleTrackChange = (next: ExamTrackId, prepTestId: string) => {
    setTrack(next);
    setPicked(prepTestId);
    writePrepChoice("medical", prepTestId);
  };

  return (
    <div className="space-y-10">
      <ExamChapterBrowser
        catalogs={catalogs}
        runIndex={runIndex}
        initialTrack={initial.track}
        initialSubject={querySubject}
        initialBoard={initial.prepTestId}
        boardLabel={initial.boardLabel}
        signedIn
        onTrackChange={handleTrackChange}
      />

      {/* Timed full-paper simulations stay below chapter work, clearly separated
          from syllabus-order drills so "chapter complete" is never confused
          with "official paper complete". */}
      <section aria-labelledby="timed-papers-heading" className="border-t border-white/10 pt-8">
        <div className="mb-4 flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-[var(--color-primary-light)]" />
          <h2 id="timed-papers-heading" className="text-lg font-extrabold text-[var(--color-text-primary)]">
            Timed papers &amp; full-length simulations
          </h2>
        </div>
        {track === "bfap" ? (
          <UsatPaperPanel
            countsBySubject={usatCountsBySubject}
            collegeQuery="college=HEC%20USAT-M"
          />
        ) : (
          <div className="glass-tile-glow flex flex-col gap-4 rounded-[var(--radius-lg)] border border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-[var(--color-text-primary)]">
                {track === "nums" ? "NUMS Paper-I · official 150-MCQ blueprint" : "PMDC MDCAT · official 180-MCQ blueprint"}
              </p>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--color-text-muted)]">
                {track === "nums"
                  ? "150 MCQs (55 Bio · 40 Chem · 40 Phys · 15 English) in 2h 45m, with no negative marking and explained first-party originals — not a past paper. The separate 50-item / 15-minute psychological Paper-II is not simulated here."
                  : "180 MCQs (81 Bio · 45 Chem · 36 Phys · 9 English · 9 Logical Reasoning) in 3h 30m, with no negative marking and explained first-party originals — not a past paper. Chapter runs above are untimed syllabus practice."}
              </p>
            </div>
            <Link
              href={track === "nums" ? "/dashboard/mock-test?format=nums-150" : "/dashboard/mock-test?format=pmdc-180"}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-primary)]/35 bg-[var(--color-primary)]/10 px-4 py-2.5 text-xs font-bold text-[var(--color-primary-light)] hover:bg-[var(--color-primary)]/20"
            >
              Open official mock <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
