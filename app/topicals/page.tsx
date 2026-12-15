import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { getSiteUrl } from "@/lib/site";
import { CONTENT_REVIEWED_ON, formatReviewedOn } from "@/lib/dated-claims";
import {
  TOPICALS_BUNDLED_COUNT,
  TOPICALS_CHAPTER_COUNT,
  TOPICALS_EXCLUDED_COUNT,
  TOPICALS_EXPLANATION_COUNT,
  TOPICALS_KEYED_COUNT,
  TOPICAL_ORIGIN_LABELS,
  TOPICALS_PLACED_COUNT,
  TOPICALS_ROLLUP,
  TOPICALS_SET_COUNT,
  TOPICALS_TOTAL,
  TOPICALS_RIGHTS_HELD_COUNT,
  TOPICALS_RIGHTS_HELD_KEYED_COUNT,
  TOPICALS_RIGHTS_HELD_BY_ORIGIN,
  TOPICALS_QUALITY_HELD_COUNT,
  TOPICALS_VISIBLE_SUBJECTS,
  topicSlug,
  type TopicalOrigin,
  type TopicChapter,
  type TopicSubject,
} from "@/lib/topicals";

const siteUrl = getSiteUrl();
const reviewedOn = formatReviewedOn(CONTENT_REVIEWED_ON);

const linkFocus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--signal-300)]";

export const metadata: Metadata = {
  title: "MDCAT Topical MCQs — PMDC Chapter-wise Practice by Subject (Free)",
  description:
    "Chapter-wise MDCAT practice for Biology, Chemistry and Physics, ordered by PMDC-2025 unit with broader pre-2025 groupings and paper sets kept separate. Answer reveal where the source printed a key; free, no signup needed.",
  keywords: [
    "MDCAT topical MCQs",
    "MDCAT chapter wise questions",
    "MDCAT biology chapter wise MCQs",
    "MDCAT physics topical practice",
    "MDCAT chemistry chapter wise MCQs",
    "PMDC MDCAT unit wise MCQs",
  ],
  openGraph: {
    type: "website",
    url: `${siteUrl}/topicals`,
    title: "MDCAT Topical MCQs — Chapter-wise | MED Prep",
    description:
      "Biology, Chemistry and Physics chapter drills ordered by PMDC-2025 unit, with paper sets and pre-2025 groupings kept separate. Free, no signup needed.",
    siteName: "MED Prep",
    images: [{ url: `${siteUrl}/og.png`, width: 1200, height: 630, alt: "MDCAT topical MCQs — MED Prep" }],
  },
  alternates: { canonical: "/topicals" },
};

function keySummary(chapter: TopicChapter): string {
  if (chapter.keyedCount === chapter.count) return `${chapter.count} Qs · all keyed`;
  if (chapter.keyedCount === 0) return `${chapter.count} Qs · practice only`;
  return `${chapter.count} Qs · ${chapter.keyedCount} keyed`;
}

function ChapterCard({
  subjectSlug,
  chapter,
}: {
  subjectSlug: string;
  chapter: TopicChapter;
}) {
  const isLegacy = chapter.curriculumStatus === "legacy";
  const isReview = chapter.curriculumStatus === "review";
  const showsOfficialAlias =
    chapter.unitTitle &&
    chapter.unitTitle.toLowerCase() !== chapter.title.toLowerCase() &&
    chapter.curriculumStatus === "pmdc-2025";
  return (
    <div
      className={`rounded-[var(--radius-lg)] border px-5 py-4 transition-colors ${
        isLegacy || isReview
          ? "border-dashed border-[var(--line-2)] bg-white/[0.02]"
          : "glass-tile-glow border-[var(--line-2)] hover:border-[var(--signal-500)]/40"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {chapter.unitBadge && (
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--signal-300)]">
              {chapter.unitBadge}
              {isReview && " · primary unit"}
            </p>
          )}
          {isLegacy && (
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--brass)]">
              Pre-2025 FSc grouping
            </p>
          )}
          <Link
            href={`/topicals/${subjectSlug}/${chapter.slug}`}
            className={`group inline-block text-sm font-bold leading-snug text-[var(--steel-100)] hover:text-[var(--color-accent-light)] transition-colors ${linkFocus}`}
          >
            {chapter.title}
            <span className="sr-only"> — start drill</span>
          </Link>
          {showsOfficialAlias && (
            <p className="mt-0.5 text-[11px] text-[var(--steel-400)]">PMDC title: {chapter.unitTitle}</p>
          )}
        </div>
        <span className="shrink-0 rounded-full bg-white/[0.06] px-2 py-1 text-[10px] font-bold tabular-nums text-[var(--steel-300)]">
          {chapter.count} Qs
        </span>
      </div>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-[11px] text-[var(--steel-400)]">
        <Link
          href={`/topicals/${subjectSlug}/${chapter.slug}`}
          className={`-my-2 inline-flex min-h-11 items-center font-semibold text-[var(--signal-300)] hover:underline ${linkFocus}`}
        >
          {keySummary(chapter)} →
        </Link>
        {chapter.notesHref && (
          <Link
            href={chapter.notesHref}
            className={`-my-2 inline-flex min-h-11 items-center gap-1.5 text-[var(--steel-300)] hover:text-[var(--steel-100)] hover:underline ${linkFocus}`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            {isReview ? "Primary-unit notes" : "Unit notes"}
          </Link>
        )}
      </div>
      {(isLegacy || isReview) && chapter.mappingNote && (
        <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-[var(--steel-500)]">
          {chapter.mappingNote}
        </p>
      )}
    </div>
  );
}

/**
 * Every official PMDC-2025 unit for a science subject in official unit order, with its honest
 * public state. Broad chapters are never counted as dedicated unit supply: their counts belong
 * to the whole multi-unit chapter, and notes-only units link to deep notes rather than empty drills.
 */
function UnitCoverageChecklist({ subject }: { subject: TopicSubject }) {
  const entries = subject.unitCoverage.filter((u) => u.status !== "scope_only");
  if (!entries.length) return null;
  const exact = entries.filter((u) => u.status === "exact");
  const broad = entries.filter((u) => u.status === "broad");
  const notesOnly = entries.filter((u) => u.status === "notes_only");

  return (
    <div className="mt-7 rounded-[var(--radius-lg)] border border-[var(--line-2)] bg-white/[0.02] p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--steel-300)]">
          Complete PMDC-2025 {subject.name} unit map · {entries.length} official units
        </h3>
        <p className="text-[11px] tabular-nums text-[var(--steel-400)]">
          {exact.length} dedicated {exact.length === 1 ? "drill" : "drills"}
          {broad.length > 0 && ` · ${broad.length} primary in a broader chapter`}
          {notesOnly.length > 0 && ` · ${notesOnly.length} notes-only`}
        </p>
      </div>
      <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--steel-400)]">
        Unit counts below belong to dedicated unit drills only. Where a unit has no dedicated drill,
        we link the broader chapter or unit notes rather than guessing items into an empty page.
      </p>
      <ol role="list" className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {entries.map(({ unit, status, exactChapter, broadChapter, notesHref }) => (
          <li
            key={unit.id}
            className={`min-w-0 rounded-[var(--radius-md)] border px-3 py-2.5 ${
              status === "exact"
                ? "border-[var(--line-2)] bg-white/[0.03]"
                : status === "broad"
                  ? "border-dashed border-[var(--line-brass)] bg-[var(--tint-brass)]"
                  : "border-[var(--line-1)] bg-transparent"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--signal-300)]">
                {unit.id} · U{unit.unit}
              </span>
              <span
                className={`shrink-0 text-[9px] font-bold uppercase tracking-wider ${
                  status === "exact"
                    ? "text-[var(--signal-300)]"
                    : status === "broad"
                      ? "text-[var(--brass)]"
                      : "text-[var(--steel-400)]"
                }`}
              >
                {status === "exact" ? "Unit drill" : status === "broad" ? "Broader chapter" : "Notes only"}
              </span>
            </div>
            <p className="mt-1 text-xs font-semibold leading-snug text-[var(--steel-200)]">{unit.title}</p>
            <div className="-mb-2 mt-0.5 flex flex-wrap items-center gap-x-3 text-[11px]">
              {status === "exact" && exactChapter ? (
                <Link
                  href={`/topicals/${subject.slug}/${exactChapter.slug}`}
                  className={`-ml-1 -my-1 inline-flex min-h-11 items-center px-1 font-semibold text-[var(--signal-300)] hover:underline ${linkFocus}`}
                >
                  {exactChapter.slug === topicSlug(unit.title) ? `${exactChapter.count} Qs` : `${exactChapter.title} · ${exactChapter.count} Qs`}
                  {" →"}
                </Link>
              ) : status === "broad" && broadChapter ? (
                <Link
                  href={`/topicals/${subject.slug}/${broadChapter.slug}`}
                  className={`-ml-1 -my-1 inline-flex min-h-11 items-center px-1 font-semibold text-[var(--brass)] hover:underline ${linkFocus}`}
                >
                  In {broadChapter.title} ({broadChapter.count} mixed) →
                </Link>
              ) : notesHref ? (
                <Link
                  href={notesHref}
                  className={`-ml-1 -my-1 inline-flex min-h-11 items-center px-1 text-[var(--steel-300)] hover:text-[var(--steel-100)] hover:underline ${linkFocus}`}
                >
                  Read unit notes →
                </Link>
              ) : (
                <span className="-my-1 inline-flex min-h-11 items-center text-[var(--steel-400)]">No public drill</span>
              )}
              {status !== "notes_only" && notesHref && (
                <Link
                  href={notesHref}
                  className={`-my-1 inline-flex min-h-11 items-center text-[var(--steel-400)] hover:text-[var(--steel-200)] hover:underline ${linkFocus}`}
                >
                  Notes
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function TopicalsHubPage() {
  const publicOriginEntries = Object.entries(TOPICALS_ROLLUP.origins) as [TopicalOrigin, number][];
  const unkeyedPublic = TOPICALS_TOTAL - TOPICALS_KEYED_COUNT;

  return (
    <div className="min-h-screen bg-[var(--field-1)] font-sans text-[var(--steel-100)] antialiased">
      <Navbar />
      <main>
        <section className="relative pt-32 pb-10 overflow-hidden">
          <div className="container-page relative z-10">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
              Topical <span className="text-[var(--color-accent-light)]">MCQs</span>
            </h1>
            <p className="text-lg text-[var(--steel-300)] max-w-2xl">
              This hub now serves only imported rows with affirmatively cleared public rights, and
              publishes the hold register for everything else. For full chapter-by-chapter preparation,
              start with our explained first-party originals in official PMDC, NUMS and HEC Pre-Medical order.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link href="/practice" className="inline-flex items-center rounded-[var(--radius-md)] bg-[var(--color-accent)] px-4 py-2 text-sm font-bold text-[var(--color-text-inverse)] hover:bg-[var(--color-accent-light)]">
                Open first-party chapter practice →
              </Link>
              <Link href="/practice/sample" className="inline-flex items-center rounded-[var(--radius-md)] border border-[var(--line-2)] px-4 py-2 text-sm font-semibold text-[var(--steel-200)] hover:text-white">
                Try 10-MCQ PMDC sample
              </Link>
              <Link href="/syllabus/readiness" className="text-sm font-semibold text-[var(--signal-300)] hover:underline">
                Live readiness table →
              </Link>
            </div>
            <p className="mt-3 text-sm text-[var(--steel-400)] max-w-3xl">
              {TOPICALS_TOTAL.toLocaleString("en-US")} public questions ({TOPICALS_KEYED_COUNT.toLocaleString("en-US")}{" "}
              keyed, {unkeyedPublic.toLocaleString("en-US")} practice-only) across{" "}
              {TOPICALS_CHAPTER_COUNT} chapter pages in {TOPICALS_VISIBLE_SUBJECTS.length} science
              subjects, plus {TOPICALS_SET_COUNT} source-file paper sets · free, no signup needed.
            </p>
            <p className="mt-2 text-xs text-[var(--steel-500)] max-w-3xl">
              English and Logical Reasoning originals are open without signup in{" "}
              <Link href="/practice?exam=mdcat" className={`text-[var(--signal-300)] hover:underline ${linkFocus}`}>
                MDCAT chapter practice
              </Link>
              , alongside{" "}
              <Link href="/notes/english" className={`text-[var(--signal-300)] hover:underline ${linkFocus}`}>
                English notes
              </Link>
              . PM&DC publishes subject weights, not per-unit weights, so none are shown.
            </p>
          </div>
        </section>

        <section className="pb-20">
          <div className="container-page space-y-12">
            {TOPICALS_VISIBLE_SUBJECTS.map((s) => {
              const subjectUnkeyed = s.count - s.keyedCount;
              return (
                <div key={s.slug} id={s.slug} className="scroll-mt-28">
                  <div className="flex items-center gap-3 mb-5">
                    <span
                      className="w-10 h-10 flex items-center justify-center rounded-[var(--radius-md)] bg-white/[0.06] border border-[var(--line-2)] text-xl"
                      aria-hidden="true"
                    >
                      {s.icon}
                    </span>
                    <div>
                      <h2 className="text-xl font-extrabold">{s.name}</h2>
                      <p className="text-xs text-[var(--steel-400)]">
                        {s.count.toLocaleString("en-US")} questions · {s.keyedCount.toLocaleString("en-US")} keyed
                        {subjectUnkeyed > 0 && ` · ${subjectUnkeyed.toLocaleString("en-US")} practice-only`} ·{" "}
                        {s.pmdcChapters.length} PMDC unit drills
                        {s.groupedChapters.length > 0 && ` · ${s.groupedChapters.length} broader/legacy groupings`}
                        {s.sets.length > 0 && ` · ${s.sets.length} sets`}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {s.pmdcChapters.map((c) => (
                      <ChapterCard key={c.slug} subjectSlug={s.slug} chapter={c} />
                    ))}
                  </div>

                  {s.groupedChapters.length > 0 && (
                    <div className="mt-7">
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--steel-400)]">
                        Broader &amp; pre-2025 groupings
                      </p>
                      <p className="mb-3 text-xs text-[var(--steel-500)] max-w-3xl">
                        Kept separate rather than silently split: these source chapters either span
                        more than one PMDC-2025 unit or come from an older FSc syllabus boundary.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {s.groupedChapters.map((c) => (
                          <ChapterCard key={c.slug} subjectSlug={s.slug} chapter={c} />
                        ))}
                      </div>
                    </div>
                  )}

                  <UnitCoverageChecklist subject={s} />

                  {/* Whole-paper sets sit apart from chapters: "Past Paper 2023" is provenance,
                      not a syllabus unit, and the year follows the source file name. */}
                  {s.sets.length > 0 && (
                    <div className="mt-6">
                      <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-[var(--steel-400)]">
                        Source-file paper sets (not syllabus chapters or verified official sittings)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {s.sets.map((c) => (
                          <Link
                            key={c.slug}
                            href={`/topicals/${s.slug}/${c.slug}`}
                            className={`group flex items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-dashed border-[var(--line-2)] px-5 py-3 hover:border-[var(--signal-500)]/40 transition-colors ${linkFocus}`}
                          >
                            <span className="min-w-0">
                              <span className="block text-sm font-semibold group-hover:text-[var(--color-accent-light)] transition-colors leading-snug">
                                {c.title}
                              </span>
                              <span className="block text-[11px] text-[var(--steel-500)]">
                                {keySummary(c)}
                              </span>
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--steel-400)] shrink-0">
                              {c.count} Qs
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Honest source, scoring and quality notes — every number computed from the banks. */}
            <div className="max-w-3xl space-y-3 border-t border-[var(--line-1)] pt-8 text-xs leading-relaxed text-[var(--steel-500)]">
              <p>
                <span className="font-semibold text-[var(--steel-400)]">Provenance (public rows):</span>{" "}
                {publicOriginEntries
                  .sort((a, b) => b[1] - a[1])
                  .map(([origin, count]) => `${count.toLocaleString("en-US")} ${TOPICAL_ORIGIN_LABELS[origin]}`)
                  .join("; ")}
                . Only affirmatively cleared official sample items are served here; MED Prep&apos;s
                explained first-party originals are in /practice (no signup needed) and /dashboard/practice.
              </p>
              <p>
                <span className="font-semibold text-[var(--steel-400)]">Answers &amp; explanations:</span>{" "}
                {TOPICALS_KEYED_COUNT.toLocaleString("en-US")} of {TOPICALS_TOTAL.toLocaleString("en-US")}{" "}
                public rows carry a source answer key; {unkeyedPublic.toLocaleString("en-US")} have no
                printed key and are never scored. {TOPICALS_EXPLANATION_COUNT.toLocaleString("en-US")}{" "}
                public rows carry a source explanation — where none exists, only the keyed answer text
                is shown and no reasoning is generated.
              </p>
              <p>
                <span className="font-semibold text-[var(--steel-400)]">Placement &amp; preservation:</span>{" "}
                {TOPICALS_PLACED_COUNT.toLocaleString("en-US")} public rows came from compilations that
                printed no chapter and carry a wording-based placement label from their ingest.{" "}
                {TOPICALS_ROLLUP.incompleteOptionCount.toLocaleString("en-US")} public rows have an empty
                or punctuation-only option and {TOPICALS_ROLLUP.encodingIssueCount.toLocaleString("en-US")}{" "}
                carry character-encoding damage from extraction; they are preserved as sourced for review
                rather than silently rewritten.
              </p>
              <p>
                <span className="font-semibold text-[var(--steel-400)]">Held out of public serving:</span>{" "}
                {TOPICALS_RIGHTS_HELD_COUNT.toLocaleString("en-US")} classified rows (
                {TOPICALS_RIGHTS_HELD_KEYED_COUNT.toLocaleString("en-US")} keyed) are quarantined under
                the 11 December 2026 default-deny rights gate because republication permission is not
                documented: {" "}
                {(Object.entries(TOPICALS_RIGHTS_HELD_BY_ORIGIN) as [TopicalOrigin, number][])
                  .sort((a, b) => b[1] - a[1])
                  .map(([origin, count]) => `${count.toLocaleString("en-US")} ${TOPICAL_ORIGIN_LABELS[origin]}`)
                  .join("; ")}
                . De-branding a third-party row is not rights clearance. A further{" "}
                {TOPICALS_EXCLUDED_COUNT.toLocaleString("en-US")} unclassified mixed/filename-bucket rows
                and {TOPICALS_QUALITY_HELD_COUNT} quality-held rows on cleared origins are also excluded,
                out of {TOPICALS_BUNDLED_COUNT.toLocaleString("en-US")} imported rows audited. Disputed or
                uncleared rows stay offline unless added to data/question-bank/public-topicals-manifest.json
                with documented permission (see{" "}
                <Link href="/copyright#editorial" className={`text-[var(--signal-300)] hover:underline ${linkFocus}`}>
                  editorial &amp; takedown policy
                </Link>
                ). Counts checked {reviewedOn}.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
