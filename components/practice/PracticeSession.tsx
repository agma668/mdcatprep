"use client";

// Dedicated, distraction-free practice surface (rendered outside the dashboard
// chrome at /practice/session). One question, four options, nothing else —
// built for fast laptop/web drilling:
//
//   Keys 1–4        choose A–D
//   ←  / →          previous / next question
//   Enter / Space   next question (after answering)
//   Esc             back to practice home
//
// A slim key-legend strip sits above the card on desktop. All run state —
// position, answers, the navigation debounce, the keyboard bindings — lives
// in the shared useQuizSession hook; this component only renders the surface
// and records attempts (once per question, at the moment of answering).

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, History, LogOut, Play, RotateCcw } from "lucide-react";
import { recordAnswer, recordBundledAnswer } from "@/lib/offline-sync";
import { ScoreRing, AnimatedNumber } from "@/components/ui/ScoreRing";
import { QuizKeyLegend } from "@/components/ui/QuizKeyLegend";
import { QuizOptions } from "@/components/ui/QuizOptions";
import { BookmarkFlag } from "@/components/practice/BookmarkFlag";
import { QuestionActions } from "@/components/practice/QuestionActions";
import { TrapReasons } from "@/components/practice/TrapReasons";
import { NoteLink } from "@/components/practice/NoteLink";
import { useQuizSession } from "@/lib/quiz-session";
import { pastPaperTag, type OptionLetter, type QuizQuestion } from "@/lib/questions";
import { StudyTools } from "@/components/practice/StudyTools";
import type { ExamToolsId } from "@/lib/exam-tools";
import {
  clearChapterResume,
  getChapterResumeServerSnapshot,
  getChapterResumeSnapshot,
  saveChapterResume,
  shouldShowResumeGate,
  subscribeChapterResumes,
  summarizeChapterResume,
} from "@/lib/chapter-resume";

export type ChapterRunSessionProps = {
  runId: string;
  fingerprint: string;
  track: "mdcat" | "nums" | "bfap";
  trackShortLabel: string;
  title: string;
  code: string | null;
  subject: string;
  ownCount: number;
  sharedCount: number;
  duplicatesCollapsed: number;
  sameStemVariantsKept: number;
  keyOrigin: Record<string, "own" | "shared">;
  keySourceBank: Record<string, "mdcat" | "bfap">;
  notesHref: string | null;
  publicDrillHref: string | null;
  chaptersHref: string;
  selfHref: string;
  /** ?start=1 — bypass the gate with a fresh Q1 run. */
  startFresh: boolean;
  /** ?resume=1 — bypass the gate and continue saved progress. */
  resumeRequested: boolean;
  nextChapter: { href: string; label: string; count: number } | null;
  /** Memory-based recall sets carry no chapter order and no shared originals. */
  isRecall?: boolean;
};

type PracticeSessionProps = {
  questions: QuizQuestion[];
  sessionKey: string;
  subjectLabel?: string;
  homeHref?: string;
  /** Guests may practise; nothing is written for them, so say so plainly. */
  signedIn?: boolean;
  signupHref?: string;
  /** Which toolkit the dock offers: mdcat for topicals/past papers, usat for the USAT bank. */
  exam?: ExamToolsId;
  /** Present only for syllabus-chapter / track runs; all other surfaces are unchanged. */
  chapterRun?: ChapterRunSessionProps;
};

type DurableInitial = { idx: number; answers: Record<number, OptionLetter> };

function sameAnswers(a: Record<number, OptionLetter>, b: Record<number, OptionLetter>): boolean {
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => a[Number(k)] === b[Number(k)]);
}

export function PracticeSession(props: PracticeSessionProps) {
  if (!props.chapterRun) return <PracticeSessionBody {...props} />;
  return <DurableChapterSession {...props} chapterRun={props.chapterRun} />;
}

function originChip(
  run: ChapterRunSessionProps,
  key: string | undefined,
): string | null {
  if (!key || run.isRecall) return null;
  const bank = run.keySourceBank[key];
  if (!bank) return null;
  if (run.track === "mdcat" && bank === "bfap") return "Shared · HEC Pre-Med";
  if (run.track === "bfap" && bank === "mdcat") return "Shared · MDCAT";
  if (run.track === "nums") return bank === "mdcat" ? "Shared · MDCAT core" : "Shared · HEC core";
  return null;
}

/**
 * Opt-in durable wrapper for chapter runs. Reads localStorage AFTER mount (no
 * hydration mismatch); when saved answers exist and the link picked neither
 * ?start=1 nor ?resume=1, offers BOTH choices before starting the clock/keys.
 */
const EMPTY_INITIAL: DurableInitial = { idx: 0, answers: {} };

function DurableChapterSession({
  chapterRun: run,
  ...rest
}: PracticeSessionProps & { chapterRun: ChapterRunSessionProps }) {
  const total = rest.questions.length;
  const getSnapshot = useCallback(
    () => getChapterResumeSnapshot(run.runId, run.fingerprint, total),
    [run.runId, run.fingerprint, total],
  );
  const snap = useSyncExternalStore(subscribeChapterResumes, getSnapshot, getChapterResumeServerSnapshot);
  const [decision, setDecision] = useState<{
    initial: DurableInitial;
    resetNotice: boolean;
  } | null>(null);
  // Set as soon as THIS mount emits progress (e.g. Q1 of a brand-new run):
  // our own save notifies the external store and must not open the entry gate.
  const [activeHere, setActiveHere] = useState(false);

  const saved = snap.record;
  const hasProgress = Boolean(saved && Object.keys(saved.answers).length > 0);

  let initial: DurableInitial = EMPTY_INITIAL;
  let resetNotice = false;
  if (decision) {
    initial = decision.initial;
    resetNotice = decision.resetNotice;
  } else if (!run.startFresh && saved) {
    initial = { idx: saved.idx, answers: saved.answers };
  }

  // `?start=1` with saved answers must STILL gate: mounting at Q1 without a
  // decision would overwrite saved progress on the next pick. Only `?resume=1`
  // or an explicit button choice below bypasses the gate.
  const showGate =
    saved !== null &&
    shouldShowResumeGate({
      hydrated: snap.hydrated,
      decided: decision !== null,
      resumeRequested: run.resumeRequested,
      answeredCount: hasProgress ? Object.keys(saved.answers).length : 0,
      activeSession: activeHere,
    });

  const handleStateChange = useCallback(
    (state: { idx: number; answers: Record<number, OptionLetter>; finished: boolean }) => {
      setActiveHere(true);
      // Do not bump "last saved" merely for mounting an untouched restored run.
      if (!state.finished && state.idx === initial.idx && sameAnswers(state.answers, initial.answers)) return;
      saveChapterResume(
        run.runId,
        run.fingerprint,
        total,
        state.idx,
        state.answers,
        state.finished,
        {
          track: run.track,
          title: run.title,
          subject: run.subject,
          href: run.selfHref,
        },
      );
    },
    [initial, run.runId, run.fingerprint, run.track, run.title, run.subject, run.selfHref, total],
  );

  const handleRestart = useCallback(() => {
    setActiveHere(true);
    clearChapterResume(run.runId);
  }, [run.runId]);

  if (!snap.hydrated) {
    return (
      <div className="dark-surface mx-auto w-full max-w-2xl px-4 py-10">
        <div className="glass-tile-glow rounded-[var(--radius-lg)] border border-white/10 p-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--color-primary-light)]">
            {run.trackShortLabel} · {run.code ?? run.subject}
          </p>
          <p className="mt-2 text-lg font-bold text-white">{run.title}</p>
          <p className="mt-2 text-xs text-[var(--color-text-muted)]">Loading chapter run…</p>
        </div>
      </div>
    );
  }

  if (showGate && saved) {
    const sum = summarizeChapterResume(saved);
    return (
      <main className="dark-surface mx-auto flex min-h-[80vh] w-full max-w-xl flex-col justify-center px-4 py-10">
        <Link
          href={run.chaptersHref}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-muted)] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All {run.trackShortLabel} {run.subject} chapters
        </Link>
        <div className="glass-tile-glow rounded-[var(--radius-xl)] border border-[var(--color-primary)]/25 p-6 sm:p-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary-light)]">
            {run.trackShortLabel} · {run.code ?? run.subject} · {total} questions
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white">{run.title}</h1>
          <p className="mt-2 text-xs text-[var(--color-text-muted)]">
            {run.isRecall
              ? "Memory-based recall set · separate from chapter drills"
              : `${run.ownCount} own-bank + ${run.sharedCount} shared questions${run.duplicatesCollapsed > 0 ? ` · ${run.duplicatesCollapsed} exact twin${run.duplicatesCollapsed === 1 ? "" : "s"} not repeated` : ""}`}
          </p>

          <div className="mt-6 rounded-[var(--radius-md)] border border-[var(--signal-400)]/25 bg-[var(--signal-500)]/[0.07] p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-white">
              <History className="h-4 w-4 text-[var(--signal-300)]" />
              {sum.finished
                ? `Completed · ${sum.answered}/${sum.total} answered on this device`
                : `You left off around Question ${sum.nextQuestion} of ${sum.total}`}
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-[var(--color-primary)]"
                style={{ width: `${Math.round((sum.answered / Math.max(sum.total, 1)) * 100)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              {sum.answered} answered · saved across tabs and reloads on this device
              {sum.updatedAt ? ` · ${new Date(sum.updatedAt).toLocaleDateString("en-PK", { day: "numeric", month: "short" })}` : ""}
            </p>
          </div>

          {run.startFresh && (
            <p role="status" className="mt-4 rounded-[var(--radius-md)] border border-amber-400/30 bg-amber-400/[0.08] px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-amber-200">
              You asked to start from the beginning. Your {sum.answered} saved {sum.answered === 1 ? "answer is" : "answers are"} still intact — confirm &ldquo;Start from beginning&rdquo; to erase them, or keep your saved run.
            </p>
          )}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              data-testid="chapter-resume-btn"
              onClick={() => setDecision({ initial: { idx: saved.idx, answers: saved.answers }, resetNotice: false })}
              className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] px-5 py-3 text-sm font-bold transition-colors ${
                run.startFresh
                  ? "border border-white/15 bg-white/[0.05] text-white hover:bg-white/[0.1]"
                  : "bg-[var(--color-primary)] text-[var(--color-text-inverse)] shadow-[var(--shadow-cta)] hover:bg-[var(--color-primary-light)]"
              }`}
            >
              <Play className="h-4 w-4" />
              {sum.finished ? "Review saved run" : `Resume Q${sum.nextQuestion}`}
            </button>
            <button
              type="button"
              data-testid="chapter-start-btn"
              onClick={() => {
                clearChapterResume(run.runId);
                setDecision({ initial: EMPTY_INITIAL, resetNotice: true });
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] px-5 py-3 text-sm font-bold transition-colors ${
                run.startFresh
                  ? "bg-[var(--color-primary)] text-[var(--color-text-inverse)] shadow-[var(--shadow-cta)] hover:bg-[var(--color-primary-light)]"
                  : "border border-white/15 bg-white/[0.05] text-white hover:bg-white/[0.1]"
              }`}
            >
              <RotateCcw className="h-4 w-4" />
              Start from beginning
            </button>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
            Starting from the beginning resets this chapter&apos;s saved answers on this device. Resuming keeps every answer you already locked in.
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="dark-surface">
      {resetNotice && (
        <p className="mx-auto mt-4 w-full max-w-2xl px-4 text-xs font-semibold text-[var(--signal-300)]">
          Started fresh from Question 1 — previous saved answers for this chapter were cleared on this device.
        </p>
      )}
      <PracticeSessionBody
        {...rest}
        chapterRun={run}
        durableInitial={initial}
        onDurableChange={handleStateChange}
        onDurableRestart={handleRestart}
      />
    </div>
  );
}

function PracticeSessionBody({
  questions,
  sessionKey,
  subjectLabel,
  homeHref = "/dashboard/practice",
  signedIn = true,
  signupHref = "/signup",
  exam = "mdcat",
  chapterRun,
  durableInitial,
  onDurableChange,
  onDurableRestart,
}: PracticeSessionProps & {
  durableInitial?: DurableInitial;
  onDurableChange?: (state: { idx: number; answers: Record<number, OptionLetter>; finished: boolean }) => void;
  onDurableRestart?: () => void;
}) {
  const router = useRouter();
  const total = questions.length;

  const session = useQuizSession({
    questions,
    mode: "instant",
    resumeKey: sessionKey,
    escHref: homeHref,
    escOnResults: true,
    initialState: chapterRun ? (durableInitial ?? { idx: 0, answers: {} }) : undefined,
    onStateChange: chapterRun ? onDurableChange : undefined,
    onRestart: chapterRun ? onDurableRestart : undefined,
    onReveal: (i, letter) => {
      const q = questions[i];
      if (!q) return;
      // Bundled questions always carry a key; bank rows always an id — this
      // fires at most once per question (the hook locks answers in). The id
      // path is the queue-aware seam: online it records through the shared
      // server action exactly as before, and offline a signed-in answer
      // queues for sync instead of being dropped (guests stay purely local).
      const pending = q.id
        ? recordAnswer(q.id, letter)
        : q.key
          ? recordBundledAnswer(q.key, q.question_text, letter)
          : Promise.resolve({ error: "Question has no persistent identity." });
      void pending.then((result) => {
        if (result && "error" in result) {
          console.error("Could not save practice attempt:", result.error);
        }
      }).catch((error) => console.error("Could not save practice attempt:", error));
    },
  });
  const { index, current: q, answers, finished, revealed, pick, next, prev, restart, statusFor } = session;

  const answeredCount = Object.keys(answers).length;
  const correctCount = session.correctCount;

  // Jump back to the top on question change (short page, but mobile panels
  // can still leave the verdict scrolled out of view).
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [index]);

  if (!q) return null;

  if (finished) {
    const pct = answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0;
    const verdict =
      pct >= 90
        ? "Outstanding — you are entry-test ready."
        : pct >= 70
          ? "Strong work — keep drilling your weaker topics."
          : pct >= 50
            ? "Solid effort — read the explanations and go again."
            : "Every attempt counts — run it once more and watch it climb.";
    return (
      <>
        <StudyTools exam={exam} tone="dark" />
        <div className="glass-tile-glow relative overflow-hidden rounded-[var(--radius-xl)] border border-white/10 p-8 text-center sm:p-10">
        <div className="mx-auto">
          <ScoreRing value={pct} size={168} stroke={12}>
            <span className="text-[2.75rem] font-extrabold leading-none tabular-nums text-gradient-brand">
              <AnimatedNumber value={pct} />
            </span>
            <span className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
              accuracy
            </span>
          </ScoreRing>
        </div>
        <h3 className="mt-7 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Practice complete
        </h3>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          <span className="font-bold tabular-nums text-[var(--color-primary-light)]">
            <AnimatedNumber value={correctCount} />
          </span>{" "}
          of{" "}
          <span className="font-bold tabular-nums text-white">{answeredCount}</span>{" "}
          questions correct
        </p>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">{verdict}</p>
        {chapterRun?.nextChapter && (
          <div className="mx-auto mt-6 max-w-md rounded-[var(--radius-md)] border border-[var(--color-primary)]/25 bg-[var(--color-primary)]/[0.08] p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary-light)]">
              Next in {chapterRun.subject} syllabus order · {chapterRun.nextChapter.count} Qs
            </p>
            <Link
              href={chapterRun.nextChapter.href}
              data-testid="next-chapter-link"
              className="mt-2 flex items-center justify-between gap-3 text-sm font-bold text-white hover:text-[var(--color-primary-light)]"
            >
              <span>{chapterRun.nextChapter.label}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={restart}
            className="inline-flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-8 py-3 text-sm font-bold text-[var(--color-text-inverse)] shadow-[var(--shadow-cta)] transition-all duration-[var(--transition-fast)] hover:-translate-y-px hover:bg-[var(--color-primary-light)]"
          >
            Try Again
          </button>
          <button
            onClick={() => router.push(chapterRun?.chaptersHref ?? homeHref)}
            className="inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-white/10 bg-white/[0.06] px-8 py-3 text-sm font-bold text-white transition-all duration-[var(--transition-fast)] hover:bg-white/[0.1]"
          >
            {chapterRun ? "Back to chapters" : "Back to Practice"}
          </button>
        </div>
        {/* Honest conversion moment: chapter runs persist on this device across
            tabs; non-chapter runs last for this tab. An account syncs across devices. */}
        {!signedIn && (
          <div className="mx-auto mt-8 max-w-md rounded-[var(--radius-md)] border border-[var(--color-primary)]/25 bg-[var(--color-primary)]/10 p-4 text-center">
            <p className="text-sm font-semibold text-white">{chapterRun ? "Sync this chapter across devices." : "Keep this run."}</p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              {chapterRun
                ? "Your chapter answers are saved on this device even after closing the tab. A free account adds cross-device sync, streaks, mistakes and weak-area planning."
                : "These answers live on this device only. A free account stores your streak, mistakes and weak areas so the next session starts where this one ended."}
            </p>
            <a
              href={signupHref}
              className="mt-3 inline-flex rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2 text-xs font-bold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-light)]"
            >
              Create a free account →
            </a>
          </div>
        )}
        <p className="mt-6 text-[11px] text-[var(--color-text-muted)]">
          <kbd className="rounded-[4px] border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-sans text-[10px] text-[var(--color-primary-light)]">Esc</kbd>{" "}
          to exit anytime · answering every question improves your weak-area plan
        </p>
      </div>
      </>
    );
  }

  const answered = !!answers[index];
  const correct = answers[index] === q.correct_answer;
  const progressPct = ((index + 1) / total) * 100;

  return (
    <div className="dark-surface">
      <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:py-10">
      {chapterRun && (
        <div data-testid="chapter-run-bar" className="mb-4 rounded-[var(--radius-md)] border border-white/10 bg-white/[0.03] px-3.5 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary-light)]">
                {chapterRun.trackShortLabel} · {chapterRun.code ?? chapterRun.subject}
              </p>
              <p className="truncate text-sm font-bold text-white">{chapterRun.title}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--signal-300)]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Auto-saved on this device
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--color-text-muted)]">
            {chapterRun.isRecall ? (
              <span>Memory-based recall · 6 shared items carry source key disagreements</span>
            ) : (
              <span>
                <strong className="text-white/80">{chapterRun.ownCount}</strong> own +{" "}
                <strong className="text-white/80">{chapterRun.sharedCount}</strong> shared
                {chapterRun.duplicatesCollapsed > 0 ? ` · ${chapterRun.duplicatesCollapsed} twin${chapterRun.duplicatesCollapsed === 1 ? "" : "s"} not repeated` : ""}
              </span>
            )}
            <Link href={chapterRun.chaptersHref} className="font-semibold text-[var(--color-primary-light)] hover:underline">
              Chapters
            </Link>
            {chapterRun.notesHref && (
              <Link href={chapterRun.notesHref} className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary-light)] hover:underline">
                <BookOpen className="h-3 w-3" /> Notes
              </Link>
            )}
            {chapterRun.publicDrillHref && (
              <Link href={chapterRun.publicDrillHref} className="font-semibold text-[var(--color-primary-light)] hover:underline">
                Public drill
              </Link>
            )}
          </div>
        </div>
      )}
      {!signedIn && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-primary)]/25 bg-[var(--color-primary)]/10 px-3 py-2 text-xs text-white/80">
          <span>{chapterRun ? "Guest chapter run — saved on this device across tabs." : "Practising as a guest — answers stay on this device."}</span>
          <a href={signupHref} className="font-bold text-[var(--color-primary-light)] hover:underline">
            Save my progress →
          </a>
        </div>
      )}
      {/* In-flow on phones/tablets so tools never cover options or trap reasons;
          becomes a clear right rail on wide screens. */}
      <StudyTools exam={exam} tone="dark" contained />
      {/* Slim session header. On phones, Exit/score own row one and the
          subject/position own row two, so revealing a score never squeezes
          the subject pill mid-run. */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap sm:gap-3">
        <button
          onClick={() => router.push(chapterRun?.chaptersHref ?? homeHref)}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/70 transition-colors hover:border-white/25 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Exit
        </button>
        <div className="order-3 flex w-full min-w-0 items-center justify-between gap-2 sm:order-none sm:w-auto sm:justify-start">
          {subjectLabel ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-primary)]/25 bg-[var(--color-primary)]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary-light)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]"
              />
              {subjectLabel}
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-primary)]/25 bg-[var(--color-primary)]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary-light)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]"
              />
              Entry Test
            </span>
          )}
          <span className="whitespace-nowrap text-xs tabular-nums text-[var(--color-text-muted)]">
            Question {index + 1} <span className="text-white/45">/ {total}</span>
          </span>
        </div>
        {answeredCount > 0 && (
          <span className="whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-bold tabular-nums text-[var(--color-primary-light)]">
            {correctCount}
            <span className="text-[var(--color-text-muted)]">/{answeredCount}</span>
          </span>
        )}
      </div>

      {/* Progress hairline */}
      <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${progressPct}%`,
            background: "linear-gradient(90deg, var(--color-primary), var(--color-primary-light))",
            boxShadow: "0 0 10px rgba(61, 126, 219, 0.5)",
          }}
        />
      </div>

      {/* Key-role legend — desktop only (keys are a laptop/web surface) */}
      <QuizKeyLegend
        className="mb-5"
        items={[
          { keys: "1–4", label: "choose answer" },
          { keys: "← →", label: "move between questions" },
          { keys: "Enter", label: "next question" },
          { keys: "Space", label: "or" },
          { keys: "Esc", label: "exit" },
        ]}
      />

      <div className="glass-tile-glow rounded-[var(--radius-lg)] border border-white/10 p-6">
        <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">
              {q.subject}
              {q.topic ? ` · ${q.topic}` : ""}
            </span>
            {/* Only shows for questions genuinely taken from a real paper —
                original exam-style questions carry no year. */}
            {pastPaperTag(q) && (
              <span className="rounded-full border border-[var(--color-primary)]/25 bg-[var(--color-primary)]/[0.08] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary-light)]">
                {pastPaperTag(q)}
              </span>
            )}
            {chapterRun && originChip(chapterRun, q.key) && (
              <span data-testid="shared-origin-chip" className="rounded-full border border-[var(--signal-400)]/30 bg-[var(--signal-500)]/[0.1] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--signal-300)]">
                {originChip(chapterRun, q.key)}
              </span>
            )}
          </div>
          {/* Persist per question: flag it, turn it into a card, report a bad key.
              All three sit beside every question, answered or not. */}
          <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-auto">
            {q.id && <BookmarkFlag questionId={q.id} />}
            <QuestionActions
              question={q}
              signedIn={signedIn}
              signupHref={signupHref}
              page="/practice/session"
              reportAlign="right"
            />
          </div>
        </div>
        <p className="text-sm font-semibold leading-relaxed text-[var(--color-text-primary)] sm:text-base">
          {q.question_text}
        </p>

        <QuizOptions
          question={q}
          reveal={revealed}
          onChoose={pick}
          disabled={answered}
          status={statusFor}
        />

        {answered && (
          <div
            className={`mt-5 rounded-[var(--radius-md)] border p-4 text-sm ${
              correct
                ? "border-[var(--color-primary)]/25 bg-[var(--color-primary)]/[0.07]"
                : "border-amber-500/20 bg-amber-500/10"
            }`}
          >
            {correct ? (
              <p className="mb-1 font-bold text-[var(--color-primary-light)]">✓ Correct</p>
            ) : (
              <p className="mb-1 font-bold text-amber-300">
                ✗ Not quite — the answer is{" "}
                <span className="text-[var(--color-primary-light)]">{q.correct_answer}</span>
              </p>
            )}
            {q.explanation && (
              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {q.explanation}
              </p>
            )}
            {/* A wrong answer should end somewhere the gap can be closed. */}
            {!correct && <NoteLink subject={q.subject} className="mt-2" />}
          </div>
        )}

        {/* Trap Reasons — why each wrong option was tempting. Renders
            nothing when no authored autopsy exists yet (never invented). */}
        {answered && (
          <TrapReasons question={q} picked={(answers[index] as OptionLetter) ?? null} />
        )}

        {answered && (
          <div className="mt-5 flex items-center gap-3">
            {index > 0 && (
              <button
                onClick={prev}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-bold text-white/80 transition-all duration-[var(--transition-fast)] hover:bg-white/[0.09]"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>
            )}
            <button
              onClick={next}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-bold text-[var(--color-text-inverse)] shadow-[var(--shadow-cta)] transition-all duration-[var(--transition-fast)] hover:bg-[var(--color-primary-light)] sm:flex-none"
            >
              {index < total - 1 ? "Next Question" : "See Results"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {!answered && index > 0 && (
          <button
            onClick={prev}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-muted)] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Previous question
          </button>
        )}
      </div>
      </div>
    </div>
  );
}
