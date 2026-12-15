import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { getSiteUrl } from "@/lib/site";
import {
  TOPICALS_SUBJECTS,
  TOPICAL_ORIGIN_LABELS,
  topicalChapter,
  type TopicalOrigin,
} from "@/lib/topicals";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PUBLIC_NOTES_SUBJECTS } from "@/lib/public-notes";
import { TopicalDrill } from "@/components/practice/TopicalDrill";

const siteUrl = getSiteUrl();

const linkFocus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--signal-300)]";

type Props = { params: Promise<{ subject: string; chapter: string }> };

// Every public-rights-cleared chapter/set is enumerated in generateStaticParams.
// Anything else (including rights-held legacy slugs) is a hard 404 before streaming,
// never a soft-200 shell and never a dynamic read into quarantined banks.
export const dynamicParams = false;

export function generateStaticParams(): { subject: string; chapter: string }[] {
  const out: { subject: string; chapter: string }[] = [];
  for (const s of TOPICALS_SUBJECTS) {
    // Sets are prerendered too — they are re-grouped in the hub UI, not moved or removed.
    for (const c of [...s.chapters, ...s.sets]) out.push({ subject: s.slug, chapter: c.slug });
  }
  return out;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject, chapter } = await params;
  const found = topicalChapter(subject, chapter);
  if (!found) return { title: "Topical practice not found", robots: { index: false, follow: false } };
  const { chapter: c, subject: s } = found;
  const isSet = c.curriculumStatus === "set";
  const isLegacy = c.curriculumStatus === "legacy";
  const isReview = c.curriculumStatus === "review";
  const scoring =
    c.keyedCount === c.count
      ? "instant answer reveal"
      : c.keyedCount === 0
        ? "unscored practice (no printed key)"
        : `${c.keyedCount} keyed and ${c.count - c.keyedCount} unscored practice questions`;
  const title = isSet
    ? `${c.title} — ${s.name} MCQs`
    : isLegacy
      ? `${c.title} MCQs — ${s.name} Practice (Pre-2025 FSc Grouping)`
      : isReview
        ? `${c.title} MDCAT MCQs — ${s.name} Practice (Broader Chapter Grouping)`
        : `${c.title} MDCAT MCQs — ${s.name} Chapter-wise Practice`;
  const description = isSet
    ? `${c.count} MDCAT ${s.name.toLowerCase()} MCQs from the ${c.title} source-file set with ${scoring}. Free practice, no signup needed.`
    : isLegacy
      ? `${c.count} ${s.name.toLowerCase()} MCQs in the pre-2025 FSc ${c.title} grouping with ${scoring}. Free practice, no signup needed.`
      : isReview
        ? `${c.count} ${s.name.toLowerCase()} MCQs in the broader ${c.title} source chapter${c.unitId ? ` (primary PMDC-2025 unit ${c.unitId}; spans unit boundaries)` : " spanning PMDC-2025 units"} with ${scoring}. Free, no signup needed.`
        : `${c.count} chapter-wise MDCAT ${s.name.toLowerCase()} MCQs on ${c.title}${c.unitId ? ` (PMDC-2025 ${c.unitId})` : ""} with ${scoring}. Free, no signup needed.`;
  return {
    title,
    description,
    alternates: { canonical: `/topicals/${subject}/${chapter}` },
    openGraph: {
      type: "website",
      url: `${siteUrl}/topicals/${subject}/${chapter}`,
      title: `${title} | MED Prep`,
      description: `${c.count} MDCAT ${s.name.toLowerCase()} MCQs on ${c.title} — free practice.`,
      siteName: "MED Prep",
    },
  };
}

export default async function TopicalChapterPage({ params }: Props) {
  const { subject, chapter } = await params;
  const found = topicalChapter(subject, chapter);
  if (!found) notFound();
  const { subject: s, chapter: c, questions } = found;
  const siblingPmdcChapters = s.pmdcChapters.filter((ch) => ch.slug !== c.slug);
  const siblingGroupedChapters = s.groupedChapters.filter((ch) => ch.slug !== c.slug);
  const siblingSets = s.sets.filter((set) => set.slug !== c.slug);
  const notesSlug = PUBLIC_NOTES_SUBJECTS.some((n) => n.slug === s.slug) ? s.slug : null;
  const isSet = c.curriculumStatus === "set";
  const isLegacy = c.curriculumStatus === "legacy";
  const isReview = c.curriculumStatus === "review";

  // Every note below is derived from the rows on THIS page (c.* rollups), not assumed
  // from one bank's origin or from explanation coverage that most rows do not have.
  const unkeyed = c.count - c.keyedCount;
  const keyNote =
    unkeyed === 0
      ? "Every question here has a source answer key."
      : c.keyedCount === 0
        ? "None of these questions had a printed answer key in their source, so the drill runs in practice-only mode and scores nothing."
        : `${c.keyedCount} questions have a source answer key; ${unkeyed} had no printed key and run as practice-only, unscored.`;
  const explanationNote =
    c.explanationCount === 0
      ? "These rows carry no source explanations, so answering reveals the keyed answer text only — no reasoning is generated."
      : c.explanationCount === c.count
        ? "Every question carries its source explanation."
        : `${c.explanationCount} of ${c.count} questions carry a source explanation; the rest show the keyed answer text only, with no generated reasoning.`;
  const placementNote =
    c.placedCount === 0
      ? ""
      : ` ${c.placedCount} came from a mixed compilation that printed no chapter, so their chapter was placed from the question's own wording (marked in the ingest source).`;
  const qualityFlags: string[] = [];
  if (c.incompleteOptionCount > 0) {
    qualityFlags.push(
      `${c.incompleteOptionCount} ${c.incompleteOptionCount === 1 ? "row has" : "rows have"} an empty or punctuation-only option`
    );
  }
  if (c.encodingIssueCount > 0) {
    qualityFlags.push(
      `${c.encodingIssueCount} ${c.encodingIssueCount === 1 ? "row carries" : "rows carry"} character-encoding damage from extraction`
    );
  }
  const qualityNote = qualityFlags.length
    ? ` Quality hold for review: ${qualityFlags.join(" and ")}; preserved as sourced rather than rewritten.`
    : "";
  const originEntries = (Object.entries(c.origins) as [TopicalOrigin, number][]).sort(
    (a, b) => b[1] - a[1]
  );
  const provenanceText = originEntries
    .map(([origin, count]) => `${count} from ${TOPICAL_ORIGIN_LABELS[origin]}`)
    .join("; ");
  const sourcingNote =
    `Sourcing (${c.count} questions): ${provenanceText}. ` +
    (isSet
      ? "The set name follows the source file; nothing here is presented as a verified official paper. "
      : "These are chapter-bucketed practice items, not verified past-paper occurrences. ") +
    keyNote +
    " " +
    explanationNote +
    placementNote +
    qualityNote;

  const unitContextNote = isSet
    ? null
    : isLegacy
      ? c.mappingNote
      : isReview
        ? `Primary unit: ${c.unitTitle ?? c.title}${c.unitId ? ` (${c.unitId})` : ""}. ${c.mappingNote ?? "This source chapter spans PMDC-2025 unit boundaries."}`
        : c.unitTitle && c.unitTitle.toLowerCase() !== c.title.toLowerCase()
          ? `Official PMDC-2025 unit title: ${c.unitTitle}.`
          : null;

  return (
    <div className="min-h-screen bg-[var(--field-1)] font-sans text-[var(--steel-100)] antialiased">
      <Navbar />
      <main>
        <section className="relative pt-28 pb-8 overflow-hidden">
          <div className="container-page relative z-10">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Topical MCQs", href: "/topicals" },
                { name: s.name, href: `/topicals#${s.slug}` },
                { name: c.title },
              ]}
            />
            {!isSet && (c.unitBadge || isLegacy) && (
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[var(--signal-300)]">
                {isLegacy ? "Pre-2025 FSc grouping" : c.unitBadge}
                {isReview && " · primary unit (spans boundaries)"}
              </p>
            )}
            <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight">
              {c.title}{" "}
              <span className="text-[var(--color-accent-light)]">— {s.name} MCQs</span>
            </h1>
            <p className="mt-2 text-sm text-[var(--steel-400)] max-w-3xl">
              {questions.length} {isSet ? "questions in this source-file set" : "chapter questions"} ·{" "}
              {unkeyed === 0
                ? "all keyed — answer reveals on selection"
                : c.keyedCount === 0
                  ? "no printed keys — unscored practice"
                  : `${c.keyedCount} keyed · ${unkeyed} unscored practice`}{" "}
              · guest-friendly (progress stays on your device).
            </p>
            {(unitContextNote || c.notesHref) && (
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--steel-400)]">
                {unitContextNote && (
                  <p className="max-w-2xl leading-relaxed">
                    {unitContextNote}
                    {(isReview || isLegacy) && s.unitCoverage.length > 0 && (
                      <>
                        {" "}
                        <Link
                          href={`/topicals#${s.slug}`}
                          className={`font-semibold text-[var(--signal-300)] underline underline-offset-4 hover:text-[var(--signal-200)] ${linkFocus}`}
                        >
                          See all {s.unitCoverage.length} official {s.name} units →
                        </Link>
                      </>
                    )}
                  </p>
                )}
                {c.notesHref && (
                  <Link
                    href={c.notesHref}
                    className={`shrink-0 font-semibold text-[var(--signal-300)] underline underline-offset-4 hover:text-[var(--signal-200)] ${linkFocus}`}
                  >
                    {isReview ? "Read primary-unit notes →" : "Read this unit's notes →"}
                  </Link>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="pb-16">
          <div className="container-page">
            <TopicalDrill questions={questions} subjectName={s.name} chapterTitle={c.title} />

            {/* Lateral links derived from the same registry the route resolves. */}
            <nav
              aria-label={`More ${s.name} practice`}
              className="mt-14 border-t border-[var(--line-1)] pt-10"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-lg font-extrabold text-[var(--steel-100)]">
                  More {s.name} practice
                </h2>
                <Link
                  href={`/topicals#${s.slug}`}
                  className={`text-sm font-semibold text-[var(--signal-300)] underline underline-offset-4 hover:text-[var(--signal-200)] ${linkFocus}`}
                >
                  All {s.name} chapters →
                </Link>
              </div>

              {siblingPmdcChapters.length > 0 && (
                <ul role="list" className="mt-5 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                  {siblingPmdcChapters.map((ch) => (
                    <li key={ch.slug}>
                      <Link
                        href={`/topicals/${s.slug}/${ch.slug}`}
                        className={`group flex items-baseline justify-between gap-3 py-2 text-sm ${linkFocus}`}
                      >
                        <span className="min-w-0 text-[var(--steel-200)] transition-colors group-hover:text-[var(--steel-100)] group-hover:underline">
                          {ch.unitId && (
                            <span className="mr-1.5 text-[10px] font-bold text-[var(--steel-500)]">
                              {ch.unitId}
                            </span>
                          )}
                          {ch.title}
                        </span>
                        <span className="shrink-0 text-[11px] tabular-nums text-[var(--steel-500)]">
                          {ch.count} Qs
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              {siblingGroupedChapters.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--steel-400)]">
                    Broader multi-unit &amp; pre-2025 groupings (not dedicated PMDC unit drills)
                  </p>
                  <ul role="list" className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                    {siblingGroupedChapters.map((ch) => (
                      <li key={ch.slug}>
                        <Link
                          href={`/topicals/${s.slug}/${ch.slug}`}
                          className={`group flex items-baseline justify-between gap-3 py-2 text-sm ${linkFocus}`}
                        >
                          <span className="min-w-0 text-[var(--steel-300)] transition-colors group-hover:text-[var(--steel-100)] group-hover:underline">
                            {ch.curriculumStatus === "review" && ch.unitId && (
                              <span className="mr-1.5 text-[10px] font-bold text-[var(--brass)]">
                                {ch.unitId} primary ·{" "}
                              </span>
                            )}
                            {ch.title}
                          </span>
                          <span className="shrink-0 text-[11px] tabular-nums text-[var(--steel-500)]">
                            {ch.count} Qs
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {siblingSets.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--steel-400)]">
                    Source-file paper sets in {s.name}
                  </p>
                  <ul role="list" className="flex flex-wrap gap-2">
                    {siblingSets.map((set) => (
                      <li key={set.slug}>
                        <Link
                          href={`/topicals/${s.slug}/${set.slug}`}
                          className={`inline-flex min-h-11 items-baseline gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--line-2)] px-3 py-2 text-xs font-semibold text-[var(--steel-200)] hover:border-[var(--signal-500)]/40 ${linkFocus}`}
                        >
                          {set.title}
                          <span className="text-[10px] font-normal tabular-nums text-[var(--steel-500)]">
                            {set.count}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {notesSlug && (
                <p className="mt-6 text-sm leading-relaxed text-[var(--steel-300)]">
                  Reading before drilling works better: the{" "}
                  <Link
                    href={c.notesHref ?? `/notes/${notesSlug}`}
                    className={`font-semibold text-[var(--signal-300)] underline underline-offset-4 hover:text-[var(--signal-200)] ${linkFocus}`}
                  >
                    {s.name} notes
                  </Link>{" "}
                  cover {c.notesHref && !isReview ? "this PMDC unit" : `the PMDC ${s.name.toLowerCase()} units`}.
                </p>
              )}
            </nav>
            <p className="mt-10 text-xs leading-relaxed text-[var(--steel-500)] max-w-3xl mx-auto text-center">
              {sourcingNote}
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
