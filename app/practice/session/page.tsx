import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { USAT_ELITE_BANK } from "@/lib/usat-comprehensive-bank";
import { usatChapterTopics } from "@/lib/usat-drill";
import {
  PracticeSession,
  type ChapterRunSessionProps,
} from "@/components/practice/PracticeSession";
import { toQuizQuestion, type QuizQuestion } from "@/lib/questions";
import { resolveTrackChoice, type ExamTrackId } from "@/lib/exam-overlap";
import {
  getExamTrackCatalog,
  nextPlayableChapter,
  resolveChapterSession,
  resolveNumsRecallSession,
  resolveTrackSession,
  type ResolvedSessionRun,
} from "@/lib/exam-chapters";
import type { ExamToolsId } from "@/lib/exam-tools";

export const metadata: Metadata = {
  title: "Practice Session",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Dedicated full-focus practice surface. Lives OUTSIDE the /dashboard tree so
 * the sidebar, nav and stats never compete with the question — one question,
 * four options, keyboard-driven (see the key legend in PracticeSession).
 *
 * Canonical chapter URLs (guest-friendly; durable Start / Resume on device):
 *   ?exam=mdcat|nums|bfap&chapter=B-04[&start=1 | &resume=1][&count=10]
 *   ?exam=nums&set=nums-2025-recall[&subject=Biology]
 *   ?exam=mdcat|nums|bfap[&subject=Biology]     subject or full track run
 *
 * Legacy params kept working:
 *   ?subject=…&college=NUMS|HEC USAT-M|UHS…   resolves to the same track engine
 *   ?bank=usat[&group=…]                      BFAP own-bank run; an UNKNOWN
 *                                             ?group= now stops honestly
 *                                             instead of serving the whole bank.
 */
export default async function PracticeSessionPage({
  searchParams,
}: {
  searchParams: Promise<{
    subject?: string;
    college?: string;
    count?: string;
    bank?: string;
    group?: string;
    exam?: string;
    chapter?: string;
    set?: string;
    start?: string;
    resume?: string;
  }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const params = await searchParams;
  const subject = params.subject?.trim() || null;
  const college = params.college?.trim() || null;
  const bankHint = params.bank?.trim() || null;
  const group = params.group?.trim() || null;
  const chapterParam = params.chapter?.trim() || null;
  const setParam = params.set?.trim() || null;
  const rawCount = Number.parseInt(params.count ?? "", 10);
  const requestedCount = Number.isFinite(rawCount) && rawCount > 0 ? rawCount : null;
  const choice = resolveTrackChoice(params.exam ?? college, bankHint);
  const track: ExamTrackId = choice.track;
  const catalog = getExamTrackCatalog(track);
  const toolsExam: ExamToolsId = track === "bfap" ? "usat" : track;

  const browserBase = user ? "/dashboard/practice" : "/practice";
  const chaptersQuery = new URLSearchParams({ exam: track });
  if (subject) chaptersQuery.set("subject", subject);
  const chaptersHref = `${browserBase}?${chaptersQuery.toString()}`;
  const homeHref = college && user
    ? `/dashboard/practice?college=${encodeURIComponent(college)}`
    : `${browserBase}?exam=${track}`;
  const signupHref = `/signup?exam=${track === "bfap" ? "usat" : track}`;

  let resolved: ResolvedSessionRun | null = null;
  let isChapterMode = false;
  let isRecall = false;
  let invalidReason: string | null = null;
  let legacyQuestions: QuizQuestion[] | null = null;

  if (setParam) {
    isChapterMode = true;
    isRecall = true;
    if (track === "nums" && setParam === "nums-2025-recall") {
      resolved = resolveNumsRecallSession(subject);
      if (!resolved) invalidReason = `No NUMS 2025 recall items for ${subject ?? "this subject"}.`;
    } else {
      invalidReason = "That practice set does not exist for this exam.";
    }
  } else if (chapterParam) {
    isChapterMode = true;
    resolved = resolveChapterSession(`${track}:${chapterParam}`, requestedCount);
    if (!resolved) invalidReason = `Chapter “${chapterParam}” has no playable original run in ${catalog.shortLabel} yet.`;
  } else if (group) {
    // ?group= must NEVER fall through to a full-bank run on a mistyped name.
    if (track === "bfap" && bankHint?.toLowerCase() === "usat" && !params.exam) {
      const hit = usatChapterTopics(USAT_ELITE_BANK, group);
      if (!hit || hit.topics.size === 0) {
        invalidReason = `HEC Pre-Medical chapter “${group}” was not found.`;
      } else {
        // Prefer the unified BFAP section plan when one exists for this section.
        resolved = resolveChapterSession(`bfap:bfap-group:${hit.subject}:${group}`, requestedCount);
        if (!resolved) {
          const wanted = new Set([...hit.topics].map((t) => t.toLowerCase()));
          const bank = USAT_ELITE_BANK.map((q) => toQuizQuestion(q)).filter(
            (q) =>
              q.subject === hit.subject &&
              typeof q.topic === "string" &&
              wanted.has(q.topic.replace(/\\(["'])/g, "$1").toLowerCase()),
          );
          legacyQuestions = requestedCount ? bank.slice(0, requestedCount) : bank;
          if (legacyQuestions.length === 0) invalidReason = `No questions in “${group}”.`;
        }
      }
    } else {
      const byTitle = catalog.subjects
        .filter((s) => !subject || s.name.toLowerCase() === subject.toLowerCase())
        .flatMap((s) => s.chapters)
        .find((c) => c.title.toLowerCase() === group.toLowerCase());
      resolved =
        resolveChapterSession(`${track}:${group}`, requestedCount) ??
        (byTitle ? resolveChapterSession(`${track}:${byTitle.id}`, requestedCount) : null);
      if (!resolved) invalidReason = `Chapter “${group}” was not found in ${catalog.shortLabel}.`;
    }
    isChapterMode = Boolean(resolved);
  } else if (params.exam || college || bankHint) {
    isChapterMode = true;
    resolved = resolveTrackSession(track, subject, requestedCount);
    if (!resolved) invalidReason = `No playable ${catalog.shortLabel} questions for ${subject ?? "this run"}.`;
  } else {
    // Bare ?subject=… / root session link: MDCAT track own-first + shared core.
    isChapterMode = true;
    resolved = resolveTrackSession("mdcat", subject, requestedCount);
  }

  const questions = resolved?.questions ?? legacyQuestions ?? [];

  if (questions.length === 0 || (isChapterMode && !resolved)) {
    return (
      <main className="dark-surface flex min-h-[70vh] items-center justify-center bg-[#0a0a0a] px-4 text-white">
        <div className="glass-tile-glow w-full max-w-md rounded-[var(--radius-xl)] border border-white/10 p-8 text-center">
          <h1 className="text-xl font-extrabold text-white">Nothing to start in this run yet</h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
            {invalidReason ??
              (subject
                ? `We don't have ${subject} questions in this practice bank yet.`
                : "This practice bank is empty right now.")}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={chaptersHref}
              className="inline-flex rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-light)]"
            >
              Browse {catalog.shortLabel} chapters
            </Link>
            <Link
              href={catalog.syllabusHref}
              className="inline-flex rounded-[var(--radius-md)] border border-white/15 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/[0.06]"
            >
              View syllabus
            </Link>
          </div>
        </div>
      </main>
    );
  }

  let chapterRun: ChapterRunSessionProps | undefined;
  let sessionKey: string;
  let subjectLabel: string | undefined;

  if (resolved) {
    const { plan } = resolved;
    const selfParams = new URLSearchParams({ exam: plan.track });
    if (isRecall) {
      selfParams.set("set", "nums-2025-recall");
      if (subject) selfParams.set("subject", subject);
    } else if (plan.chapterId.startsWith("subject:")) {
      selfParams.set("subject", plan.subject);
    } else if (plan.chapterId !== "full") {
      selfParams.set("chapter", plan.chapterId);
    }
    if (requestedCount) selfParams.set("count", String(requestedCount));
    const selfHref = `/practice/session?${selfParams.toString()}`;
    const runChaptersHref = `${browserBase}?exam=${plan.track}&subject=${encodeURIComponent(plan.subject)}`;
    const next =
      !isRecall && !requestedCount && !plan.chapterId.startsWith("subject:") && plan.chapterId !== "full"
        ? nextPlayableChapter(plan.track, plan.chapterId)
        : null;
    chapterRun = {
      runId: plan.runId,
      fingerprint: plan.fingerprint,
      track: plan.track,
      trackShortLabel: getExamTrackCatalog(plan.track).shortLabel,
      title: plan.title,
      code: plan.code,
      subject: plan.subject,
      ownCount: plan.ownKeys.length,
      sharedCount: plan.sharedKeys.length,
      duplicatesCollapsed: plan.duplicatesCollapsed,
      sameStemVariantsKept: plan.sameStemVariantsKept,
      keyOrigin: plan.keyOrigin,
      keySourceBank: plan.keySourceBank,
      notesHref: plan.notesHref,
      publicDrillHref: plan.publicDrillHref,
      chaptersHref: runChaptersHref,
      selfHref,
      startFresh: params.start === "1",
      resumeRequested: params.resume === "1",
      nextChapter: next
        ? {
            href: `/practice/session?exam=${plan.track}&chapter=${encodeURIComponent(next.id)}`,
            label: `${next.code ? `${next.code} · ` : ""}${next.title}`,
            count: next.count,
          }
        : null,
      isRecall,
    };
    sessionKey = `ccp-session:${plan.runId}:${plan.fingerprint}`;
    subjectLabel = plan.code ? `${plan.subject} · ${plan.code}` : plan.subject;
  } else {
    const label = group && subject ? `${subject} · ${group}` : group ?? subject ?? undefined;
    subjectLabel = label;
    sessionKey = `ccp-session:usat:${group ?? subject ?? "full"}:${questions.length}`;
  }

  return (
    <main className="dark-surface min-h-screen bg-[#0a0a0a] text-white selection:bg-primary/30 selection:text-white">
      <PracticeSession
        questions={questions}
        sessionKey={sessionKey}
        subjectLabel={subjectLabel}
        homeHref={homeHref}
        signedIn={Boolean(user)}
        signupHref={signupHref}
        exam={toolsExam}
        chapterRun={chapterRun}
      />
    </main>
  );
}
