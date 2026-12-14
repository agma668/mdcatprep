import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, CircleDashed, LockKeyhole } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { getExamReadinessReport, type ReadinessTone } from "@/lib/exam-readiness";
import { formatReviewedOn } from "@/lib/dated-claims";
import { getSiteUrl } from "@/lib/site";
import { MDCAT_QUESTIONS } from "@/lib/mdcat";
import { USAT_ELITE_BANK } from "@/lib/usat-comprehensive-bank";
import { BFAP_SCIENCE_KEY_OVERRIDES } from "@/lib/exam-overlap";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "Question Bank Readiness & Syllabus Sorting — MDCAT, NUMS & HEC Pre-Medical",
  description:
    "Transparent readiness table for MED Prep: how many MDCAT, NUMS and HEC Pre-Medical questions are complete and keyed, sorted to official syllabus units, topically sorted, awaiting human adjudication, unkeyed, withheld or incomplete — plus past-paper and launch-gate status.",
  alternates: { canonical: "/syllabus/readiness" },
  openGraph: {
    type: "website",
    url: `${siteUrl}/syllabus/readiness`,
    title: "Question Bank Readiness & Syllabus Sorting | MED Prep",
    description:
      "Exact counts of complete, unit-sorted, topically sorted, unkeyed, withheld and in-review questions across MDCAT, NUMS and HEC Pre-Medical.",
    siteName: "MED Prep",
    images: [{ url: `${siteUrl}/og.png`, width: 1200, height: 630, alt: "Question bank readiness — MED Prep" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Question Bank Readiness & Syllabus Sorting | MED Prep",
    description: "What is complete, what is sorted, and what is not ready yet — with real counts.",
    images: [`${siteUrl}/og.png`],
  },
};

function toneIcon(tone: ReadinessTone) {
  if (tone === "ready") return <CheckCircle2 className="h-4 w-4 text-[var(--signal-300)]" aria-label="Ready" />;
  if (tone === "partial") return <CircleDashed className="h-4 w-4 text-[var(--color-primary-light)]" aria-label="Partially ready" />;
  return <AlertTriangle className="h-4 w-4 text-[var(--brass)]" aria-label="Blocked / not 100% ready" />;
}

function pct(part: number, whole: number): string {
  return whole > 0 ? `${Math.round((part / whole) * 100)}%` : "0%";
}

export default function ReadinessPage() {
  const report = getExamReadinessReport();
  const h = report.headline;
  const u = report.mdcatOfficialUnits;
  const bfapScienceCount = USAT_ELITE_BANK.filter((q) => ["Biology", "Chemistry", "Physics"].includes(q.subject)).length;
  const bfapQuantCount = USAT_ELITE_BANK.filter((q) => q.subject === "Quantitative").length;
  const bfapVerbalCount = USAT_ELITE_BANK.filter((q) => q.subject === "Verbal").length;
  const bfapScienceOverrideCount = Object.keys(BFAP_SCIENCE_KEY_OVERRIDES).length;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "MED Prep question-bank readiness and syllabus-sorting audit",
    url: `${siteUrl}/syllabus/readiness`,
    dateModified: report.reviewedOn,
    description: metadata.description,
    creator: { "@type": "Organization", name: "MED Prep", url: siteUrl },
    variableMeasured: [
      "complete_keyed_originals",
      "pmdc_2025_units_with_originals",
      "nums_2026_tos_areas_with_shared_items",
      "public_topical_keyed",
      "public_topical_unkeyed",
      "withheld_topical_rows",
      "deterministic_unit_sorted",
      "needs_human_sort_or_abstained",
    ],
  };

  return (
    <div className="dark-surface min-h-screen bg-[#0a0a0a] font-sans text-white antialiased">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main className="pt-28 pb-16">
        <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            Audited {formatReviewedOn(report.reviewedOn)} · reconciler &amp; sorter as of {report.sorterAsOfDate}
          </p>
          <h1 className="mb-3 max-w-3xl text-3xl font-extrabold tracking-tight text-gradient-brand sm:text-4xl">
            What is complete, what is sorted, and what is not ready yet
          </h1>
          <p className="mb-6 max-w-3xl text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-base">
            A big raw number means little if questions are unkeyed, mis-sorted or outside the exam&apos;s syllabus.
            This page separates <strong className="text-[var(--color-text-secondary)]">complete &amp; keyed</strong>,{" "}
            <strong className="text-[var(--color-text-secondary)]">exact official-unit sorted</strong>,{" "}
            <strong className="text-[var(--color-text-secondary)]">broader / topical sorted</strong>,{" "}
            <strong className="text-[var(--color-text-secondary)]">needing human adjudication</strong> and{" "}
            <strong className="text-[var(--color-text-secondary)]">not ready / withheld</strong>. Every figure is
            computed from the same builder verified in CI against the read-only reconciler and anti-leakage sorter.
          </p>
          <div className="mb-8 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
            <Link href="/practice" className="text-[var(--color-primary-light)] hover:underline">Open chapter practice →</Link>
            <Link href="/syllabus/mdcat" className="text-[var(--color-text-secondary)] hover:text-white">PMDC-2025 syllabus →</Link>
            <Link href="/syllabus/nums" className="text-[var(--color-text-secondary)] hover:text-white">NUMS-2026 TOS →</Link>
            <Link href="/past-papers" className="text-[var(--color-text-secondary)] hover:text-white">Past papers →</Link>
            <Link href="/topicals" className="text-[var(--color-text-secondary)] hover:text-white">Public topical hub →</Link>
          </div>

          {/* Headline cards */}
          <section aria-label="Headline counts" className="mb-10 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {[
              {
                label: "Original banks complete & keyed",
                value: `${h.originalCompleteKeyed.toLocaleString("en-PK")}/${h.originalBanksTotal.toLocaleString("en-PK")}`,
                sub: `${MDCAT_QUESTIONS.length.toLocaleString("en-PK")} MDCAT + ${USAT_ELITE_BANK.length} HEC Pre-Med originals · deduped playable unions: ${h.mdcatPlayableUnion.toLocaleString("en-PK")} MDCAT / ${h.bfapPlayableUnion.toLocaleString("en-PK")} HEC Pre-Med · ${h.autopsiesAuthored} with per-option autopsies`,
              },
              {
                label: "PMDC-2025 official units with originals",
                value: `${u.withOwnOrShared}/${u.total}`,
                sub: `${u.withOwn} have MDCAT-own items · ${u.withZeroPlayableOriginals} have 0 originals · ${u.withExactPublicDrill} have exact public drills`,
              },
              {
                label: "NUMS-2026 TOS shared core",
                value: h.numsPlayableShared.toLocaleString("en-PK"),
                sub: `${report.numsAreas.rowsWithItems}/${report.numsAreas.chapterRowsAfterMerge} chapter rows playable · 0 NUMS-own chapter bank yet`,
              },
              {
                label: "Public topical bank: keyed vs unkeyed",
                value: `${h.publicTopicalKeyed.toLocaleString("en-PK")} / ${h.publicTopicalRows.toLocaleString("en-PK")}`,
                sub: `${pct(h.publicTopicalKeyed, h.publicTopicalRows)} keyed · ${h.publicTopicalUnkeyed.toLocaleString("en-PK")} unkeyed · ${h.withheldTopicalRows.toLocaleString("en-PK")} withheld`,
              },
              {
                label: "Corpus deterministic unit sort",
                value: `${h.deterministicUnitSorted.toLocaleString("en-PK")} / ${h.sortedCorpusItems.toLocaleString("en-PK")}`,
                sub: `${pct(h.deterministicUnitSorted, h.sortedCorpusItems)} deterministic · ${h.needsHumanSortOrAbstained.toLocaleString("en-PK")} TF-IDF / abstained / out-of-scope (${h.reconciledOccurrences.toLocaleString("en-PK")} occurrences reconciled)`,
              },
              {
                label: "Past-paper sittings registered",
                value: String(report.pastPapers.registeredSittings),
                sub: `${report.pastPapers.officialSittings} official · ${report.pastPapers.memoryBasedSittings} memory-based · ${report.pastPapers.withCirculatingKey} with circulating key · 1 full interactive sitting (180 Qs)`,
              },
            ].map((k) => (
              <div key={k.label} className="glass-tile-glow rounded-[var(--radius-lg)] border border-white/10 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">{k.label}</p>
                <p className="mt-2 text-2xl font-extrabold tabular-nums text-[var(--color-text-primary)]">{k.value}</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--color-text-secondary)]">{k.sub}</p>
              </div>
            ))}
          </section>

          {/* Main readiness table */}
          <section aria-labelledby="readiness-table-heading" className="mb-12">
            <h2 id="readiness-table-heading" className="mb-3 text-xl font-extrabold text-[var(--color-text-primary)]">
              Readiness by bank and workflow
            </h2>
            <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-white/10">
              <table className="w-full min-w-[980px] border-collapse text-left text-xs">
                <thead className="bg-white/[0.05] text-[10px] uppercase tracking-wider text-[var(--color-text-muted)]">
                  <tr>
                    <th scope="col" className="px-3.5 py-3">Area / bank</th>
                    <th scope="col" className="px-3.5 py-3">Complete &amp; keyed</th>
                    <th scope="col" className="px-3.5 py-3">Sorted to syllabus</th>
                    <th scope="col" className="px-3.5 py-3">Needs sorting / review</th>
                    <th scope="col" className="px-3.5 py-3">Not 100% ready / incomplete</th>
                    <th scope="col" className="px-3.5 py-3">Past-paper status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.07]">
                  {report.rows.map((r) => (
                    <tr key={r.id} data-testid={`readiness-row-${r.id}`} className="align-top">
                      <th scope="row" className="w-52 px-3.5 py-3.5 font-bold text-[var(--color-text-primary)]">
                        <span className="flex items-start gap-2">
                          <span className="mt-0.5 shrink-0">{toneIcon(r.tone)}</span>
                          <span>
                            {r.evidenceHref ? (
                              <Link href={r.evidenceHref} className="hover:text-[var(--color-primary-light)] hover:underline">{r.area}</Link>
                            ) : (
                              r.area
                            )}
                            <span className="mt-1 block text-[10px] font-semibold text-[var(--color-text-muted)]">{r.totalLabel}</span>
                          </span>
                        </span>
                      </th>
                      <td className="px-3.5 py-3.5 leading-relaxed text-[var(--color-text-secondary)]">{r.complete}</td>
                      <td className="px-3.5 py-3.5 leading-relaxed text-[var(--color-text-secondary)]">{r.sorted}</td>
                      <td className="px-3.5 py-3.5 leading-relaxed text-[var(--color-text-secondary)]">{r.needsSorting}</td>
                      <td className="px-3.5 py-3.5 leading-relaxed text-[var(--color-text-secondary)]">{r.notReady}</td>
                      <td className="px-3.5 py-3.5 leading-relaxed text-[var(--color-text-muted)]">{r.pastPapers}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Per-exam subject table */}
          <section id="tracks" aria-labelledby="subject-readiness-heading" className="mb-12 scroll-mt-24">
            <h2 id="subject-readiness-heading" className="mb-3 text-xl font-extrabold text-[var(--color-text-primary)]">
              Per-test subject coverage (own + shared vs public topical)
            </h2>
            <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-white/10">
              <table className="w-full min-w-[860px] border-collapse text-left text-xs tabular-nums">
                <thead className="bg-white/[0.05] text-[10px] uppercase tracking-wider text-[var(--color-text-muted)]">
                  <tr>
                    <th scope="col" className="px-3.5 py-3">Test · Subject</th>
                    <th scope="col" className="px-3.5 py-3">Official weight</th>
                    <th scope="col" className="px-3.5 py-3 text-right">Own</th>
                    <th scope="col" className="px-3.5 py-3 text-right">Shared</th>
                    <th scope="col" className="px-3.5 py-3 text-right">Playable</th>
                    <th scope="col" className="px-3.5 py-3 text-right">Chapters</th>
                    <th scope="col" className="px-3.5 py-3 text-right">Public keyed / total</th>
                    <th scope="col" className="px-3.5 py-3 text-right">Cards</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.07]">
                  {report.subjects.map((s) => (
                    <tr key={`${s.track}-${s.subject}`}>
                      <th scope="row" className="px-3.5 py-2.5 font-bold">
                        <Link
                          href={`/practice?exam=${s.track}&subject=${encodeURIComponent(s.subject)}`}
                          className="text-[var(--color-text-primary)] hover:text-[var(--color-primary-light)]"
                        >
                          <span className="mr-1.5 text-[10px] uppercase text-[var(--color-primary-light)]">{s.trackLabel}</span>
                          {s.subject}
                        </Link>
                      </th>
                      <td className="px-3.5 py-2.5 font-normal text-[var(--color-text-muted)]">{s.weight ?? "—"}</td>
                      <td className="px-3.5 py-2.5 text-right">{s.own}</td>
                      <td className="px-3.5 py-2.5 text-right text-[var(--signal-300)]">{s.shared}</td>
                      <td className="px-3.5 py-2.5 text-right font-bold text-[var(--color-text-primary)]">{s.playable}</td>
                      <td className={`px-3.5 py-2.5 text-right ${s.chaptersPlayable < s.chaptersTotal ? "text-[var(--brass)]" : ""}`}>
                        {s.chaptersPlayable}/{s.chaptersTotal}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-[var(--color-text-secondary)]">
                        {s.publicRows > 0 ? `${s.publicKeyed.toLocaleString("en-PK")} / ${s.publicRows.toLocaleString("en-PK")}` : "—"}
                      </td>
                      <td className="px-3.5 py-2.5 text-right">{s.cards || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* All 61 PMDC official units */}
          <section id="mdcat" aria-labelledby="unit-gaps-heading" className="mb-12 scroll-mt-24">
            <h2 id="unit-gaps-heading" className="mb-2 text-xl font-extrabold text-[var(--color-text-primary)]">
              All {u.total} PMDC-2025 official units — exact gap list
            </h2>
            <p className="mb-3 text-xs leading-relaxed text-[var(--color-text-muted)]">
              &ldquo;Public exact&rdquo; counts only chapters mapped 1:1 to that unit. Broader multi-unit groupings and
              first-party-only P-01/P-12 items are never padded into exact public counts.
            </p>
            <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-white/10">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs tabular-nums">
                <thead className="bg-white/[0.05] text-[10px] uppercase tracking-wider text-[var(--color-text-muted)]">
                  <tr>
                    <th scope="col" className="px-3.5 py-3">Unit</th>
                    <th scope="col" className="px-3.5 py-3 text-right">MDCAT own</th>
                    <th scope="col" className="px-3.5 py-3 text-right">Shared HEC</th>
                    <th scope="col" className="px-3.5 py-3 text-right">Public exact (keyed)</th>
                    <th scope="col" className="px-3.5 py-3 text-right">Cards</th>
                    <th scope="col" className="px-3.5 py-3">Gap / next action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.07]">
                  {u.gaps.map((g) => (
                    <tr key={g.unitId} className={g.own + g.shared === 0 ? "bg-[var(--brass)]/[0.04]" : ""}>
                      <th scope="row" className="px-3.5 py-2.5 font-semibold text-[var(--color-text-primary)]">
                        <span className="mr-2 font-mono text-[11px] text-[var(--color-primary-light)]">{g.unitId}</span>
                        {g.publicExactHref ? (
                          <Link href={g.publicExactHref} className="hover:underline">{g.title}</Link>
                        ) : (
                          g.title
                        )}
                        <span className="ml-1.5 text-[10px] font-normal text-[var(--color-text-muted)]">{g.subject}</span>
                      </th>
                      <td className="px-3.5 py-2.5 text-right">{g.own}</td>
                      <td className="px-3.5 py-2.5 text-right">{g.shared}</td>
                      <td className="px-3.5 py-2.5 text-right">
                        {g.publicExact > 0 ? `${g.publicExact} (${g.publicExactKeyed})` : "—"}
                      </td>
                      <td className="px-3.5 py-2.5 text-right">{g.cards || "—"}</td>
                      <td className="px-3.5 py-2.5 font-normal text-[var(--color-text-secondary)]">
                        {g.gap}
                        {g.own + g.shared > 0 && (
                          <Link
                            href={`/practice/session?exam=mdcat&chapter=${g.unitId}&start=1`}
                            className="ml-2 font-semibold text-[var(--color-primary-light)] hover:underline"
                          >
                            Start →
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* NUMS boundaries */}
          <section id="nums" aria-labelledby="nums-boundaries-heading" className="mb-12 grid scroll-mt-24 gap-4 md:grid-cols-2">
            <div className="rounded-[var(--radius-lg)] border border-white/10 bg-white/[0.03] p-5">
              <h2 id="nums-boundaries-heading" className="text-base font-extrabold text-[var(--color-text-primary)]">
                NUMS-2026 empty rows &amp; Paper-II status
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--color-text-secondary)]">
                {report.numsAreas.rowsEmpty.map((r) => <li key={r}>{r} — 0 items yet</li>)}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-[var(--color-text-muted)]">{report.numsAreas.paperTwoNote}</p>
            </div>
            <div className="rounded-[var(--radius-lg)] border border-white/10 bg-white/[0.03] p-5">
              <h2 className="text-base font-extrabold text-[var(--color-text-primary)]">
                PMDC material excluded from NUMS Paper-I
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--color-text-secondary)]">
                {report.numsAreas.excludedPmdcUnits.map((e) => (
                  <li key={e.unitId}><strong>{e.unitId}:</strong> {e.reason}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-[var(--color-text-muted)]">
                <Link href="/practice?exam=nums" className="font-semibold text-[var(--color-primary-light)] hover:underline">
                  Open NUMS chapter browser →
                </Link>
              </p>
            </div>
            <div id="hec-pre-med" className="relative scroll-mt-24 rounded-[var(--radius-lg)] border border-white/10 bg-white/[0.03] p-5 md:col-span-2">
              <span id="bfap" className="absolute -top-24" aria-hidden="true" />
              <h2 className="text-base font-extrabold text-[var(--color-text-primary)]">
                HEC Pre-Medical (BFAP scholarship) — boundaries vs standard USAT-M
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                <li><strong>Scholarship paper, not standard USAT-M:</strong> 100 MCQs in 100 minutes with no essays (Batch-IV weightages: 20 Biology, 11 Chemistry, 11 Physics, 26 Verbal, 32 Quantitative). Standard HEC USAT-M is a different 75-MCQ + 2-essay test and stays <em>Coming soon</em>.</li>
                <li><strong>Science grouping is shared FSc core:</strong> HEC publishes subject weightages, not a numbered unit list. {bfapScienceCount} science items are placed by topic rules (including {bfapScienceOverrideCount} stem-verified key overrides); shared MDCAT/FSc chapters are labelled shared rather than HEC-authored.</li>
                <li><strong>Quant &amp; Verbal are HEC-only:</strong> {bfapQuantCount} Quantitative + {bfapVerbalCount} Verbal items sit in their own named sections and are never counted inside MDCAT or NUMS science units.</li>
                <li><strong>Held separately:</strong> 60 HEC scan transcriptions remain outside the verified {USAT_ELITE_BANK.length}-item bank until review; canonical DB ingestion and cross-device durable analytics are still blocked.</li>
              </ul>
              <p className="mt-3 text-xs text-[var(--color-text-muted)]">
                <Link href="/practice?exam=hec-pre-med" className="font-semibold text-[var(--color-primary-light)] hover:underline">
                  Open HEC Pre-Medical browser →
                </Link>
              </p>
            </div>
          </section>

          {/* Launch sequence */}
          <section aria-labelledby="launch-sequence-heading" className="rounded-[var(--radius-xl)] border border-[var(--color-primary)]/25 bg-[var(--color-primary)]/[0.06] p-6">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary-light)]">
              <LockKeyhole className="h-3.5 w-3.5" /> Launch sequence &amp; domain gate
            </p>
            <h2 id="launch-sequence-heading" className="mt-2 text-xl font-extrabold text-[var(--color-text-primary)]">
              Complete MDCAT first → pass the 10/10 release gate → domain → public acquisition
            </h2>
            <ol className="mt-4 space-y-2.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
              {report.launchBlockers.map((b, i) => (
                <li key={b} className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)]/20 text-[10px] font-extrabold text-[var(--color-primary-light)]">
                    {i + 1}
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ol>
            <Link
              href="/practice?exam=mdcat"
              className="mt-5 inline-flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-light)]"
            >
              Continue MDCAT chapter practice <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
