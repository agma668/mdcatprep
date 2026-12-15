// Pure authorization & response-shaping policy for GET /api/questions.
//
// Launch P0 rule (2026-12-11): the old route used the service role, accepted any
// caller-controlled `?status=` and returned `correct_answer` + `explanation` to
// anonymous callers. Now:
//   • anonymous          → 401, no DB read
//   • signed-in student  → published rows ONLY, safe stem/option columns ONLY
//                          (keys/explanations stripped even if a repo adds them)
//   • ?status != published from a non-admin → 403 (never coerced silently)
//   • unknown status     → 400
//   • verified admin     → published | draft | archived, with review fields
// Offline self-scoring downloads use /api/offline-pack (first-party bundled items
// already public in guest chapter runs), never a service-role DB key dump.

export const QUESTION_STATUSES = ["published", "draft", "archived"] as const;
export type QuestionStatus = (typeof QUESTION_STATUSES)[number];

export const SAFE_STUDENT_COLUMNS =
  "id, subject, topic, question_text, option_a, option_b, option_c, option_d, difficulty" as const;
export const ADMIN_REVIEW_COLUMNS =
  "id, subject, topic, question_text, option_a, option_b, option_c, option_d, difficulty, college, status, correct_answer, explanation" as const;

export const DEFAULT_QUESTIONS_LIMIT = 50;
export const MAX_QUESTIONS_LIMIT = 200;

export type QuestionsActor = { id: string; isAdmin: boolean } | null;

export type QuestionsQueryPlan =
  | {
      ok: true;
      status: QuestionStatus;
      limit: number;
      columns: typeof SAFE_STUDENT_COLUMNS | typeof ADMIN_REVIEW_COLUMNS;
      includeReviewFields: boolean;
    }
  | { ok: false; httpStatus: 400 | 401 | 403; error: string };

export function clampQuestionsLimit(raw: string | null): number {
  if (raw === null || raw.trim() === "") return DEFAULT_QUESTIONS_LIMIT;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n)) return DEFAULT_QUESTIONS_LIMIT;
  return Math.max(1, Math.min(MAX_QUESTIONS_LIMIT, n));
}

export function planQuestionsQuery(
  searchParams: Pick<URLSearchParams, "get">,
  actor: QuestionsActor,
): QuestionsQueryPlan {
  if (!actor) return { ok: false, httpStatus: 401, error: "Sign in is required to load questions." };
  const rawStatus = (searchParams.get("status") ?? "published").trim() || "published";
  if (!(QUESTION_STATUSES as readonly string[]).includes(rawStatus)) {
    return { ok: false, httpStatus: 400, error: "Unknown question status." };
  }
  const status = rawStatus as QuestionStatus;
  if (!actor.isAdmin && status !== "published") {
    return { ok: false, httpStatus: 403, error: "Only published questions are available to student accounts." };
  }
  return {
    ok: true,
    status,
    limit: clampQuestionsLimit(searchParams.get("limit")),
    columns: actor.isAdmin ? ADMIN_REVIEW_COLUMNS : SAFE_STUDENT_COLUMNS,
    includeReviewFields: actor.isAdmin,
  };
}

type Row = Record<string, unknown>;

/** Allowlist projection: non-admin responses can never carry keys, rationales or workflow state. */
export function projectQuestionRow(row: Row, includeReviewFields: boolean): Row {
  const out: Row = {
    id: row.id ?? null,
    subject: row.subject ?? null,
    topic: row.topic ?? null,
    question_text: row.question_text ?? "",
    option_a: row.option_a ?? "",
    option_b: row.option_b ?? "",
    option_c: row.option_c ?? null,
    option_d: row.option_d ?? null,
    difficulty: row.difficulty ?? null,
  };
  if (includeReviewFields) {
    out.college = row.college ?? null;
    out.status = row.status ?? null;
    out.correct_answer = row.correct_answer ?? null;
    out.explanation = row.explanation ?? null;
  }
  return out;
}

export type QuestionsQueryDeps = {
  getActor: () => Promise<QuestionsActor>;
  fetchRows: (plan: Extract<QuestionsQueryPlan, { ok: true }>) => Promise<{ rows?: Row[] | null; error?: string | null }>;
  now?: () => string;
};

export type QuestionsQueryResult = {
  httpStatus: number;
  body: Record<string, unknown>;
};

export async function runQuestionsQuery(
  searchParams: Pick<URLSearchParams, "get">,
  deps: QuestionsQueryDeps,
): Promise<QuestionsQueryResult> {
  let actor: QuestionsActor;
  try {
    actor = await deps.getActor();
  } catch {
    return { httpStatus: 503, body: { error: "Authentication is temporarily unavailable." } };
  }
  const plan = planQuestionsQuery(searchParams, actor);
  if (!plan.ok) return { httpStatus: plan.httpStatus, body: { error: plan.error } };
  const { rows, error } = await deps.fetchRows(plan);
  if (error) return { httpStatus: 500, body: { error: "Could not load questions right now." } };
  const now = deps.now ?? (() => new Date().toISOString());
  return {
    httpStatus: 200,
    body: {
      questions: (rows ?? []).map((r) => projectQuestionRow(r, plan.includeReviewFields)),
      asOf: now(),
    },
  };
}
