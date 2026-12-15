import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ADMIN_REVIEW_COLUMNS,
  SAFE_STUDENT_COLUMNS,
  clampQuestionsLimit,
  planQuestionsQuery,
  projectQuestionRow,
  runQuestionsQuery,
} from "./questions-api-core.ts";
import { communitySize } from "./community-stats-core.ts";

const student = { id: "u-student", isAdmin: false };
const admin = { id: "u-admin", isAdmin: true };
const dbRow = {
  id: "q-1",
  subject: "Biology",
  topic: "Cell",
  question_text: "Stem?",
  option_a: "A1",
  option_b: "B1",
  option_c: "C1",
  option_d: "D1",
  difficulty: "easy",
  college: "SecretCollege",
  status: "draft",
  correct_answer: "B",
  explanation: "Hidden rationale",
};

test("anonymous callers get 401 before any DB read", async () => {
  let reads = 0;
  const res = await runQuestionsQuery(new URLSearchParams("status=published"), {
    getActor: async () => null,
    fetchRows: async () => {
      reads += 1;
      return { rows: [dbRow] };
    },
  });
  assert.equal(res.httpStatus, 401);
  assert.equal(reads, 0);
});

test("students are pinned to published safe columns; keys/rationales/status never leave even if DB returns them", async () => {
  const params = new URLSearchParams("status=published&limit=99999");
  const plan = planQuestionsQuery(params, student);
  assert.deepEqual(plan, {
    ok: true,
    status: "published",
    limit: 200,
    columns: SAFE_STUDENT_COLUMNS,
    includeReviewFields: false,
  });
  const res = await runQuestionsQuery(params, {
    getActor: async () => student,
    fetchRows: async (p) => {
      assert.equal(p.status, "published");
      return { rows: [dbRow] };
    },
    now: () => "2026-12-11T00:00:00.000Z",
  });
  assert.equal(res.httpStatus, 200);
  const [row] = res.body.questions as Record<string, unknown>[];
  assert.equal("correct_answer" in row, false);
  assert.equal("explanation" in row, false);
  assert.equal("status" in row, false);
  assert.equal("college" in row, false);
  assert.equal(row.question_text, "Stem?");
  const json = JSON.stringify(res.body);
  assert.ok(!json.includes("Hidden rationale") && !json.includes("SecretCollege"));
});

test("non-admin status tampering (?status=draft / archived / pending_review / nonsense) is rejected", async () => {
  for (const s of ["draft", "archived"]) {
    const res = await runQuestionsQuery(new URLSearchParams(`status=${s}`), {
      getActor: async () => student,
      fetchRows: async () => ({ rows: [dbRow] }),
    });
    assert.equal(res.httpStatus, 403, s);
  }
  for (const s of ["pending_review", "all", "' OR 1=1--"]) {
    const res = await runQuestionsQuery(new URLSearchParams(`status=${s}`), {
      getActor: async () => student,
      fetchRows: async () => ({ rows: [dbRow] }),
    });
    assert.equal(res.httpStatus, 400, s);
  }
});

test("verified admin can review drafts with keys; DB errors return safe 500", async () => {
  const res = await runQuestionsQuery(new URLSearchParams("status=draft&limit=5"), {
    getActor: async () => admin,
    fetchRows: async (p) => {
      assert.equal(p.columns, ADMIN_REVIEW_COLUMNS);
      assert.equal(p.status, "draft");
      assert.equal(p.limit, 5);
      return { rows: [dbRow] };
    },
  });
  assert.equal(res.httpStatus, 200);
  const [row] = res.body.questions as Record<string, unknown>[];
  assert.equal(row.correct_answer, "B");
  assert.equal(row.status, "draft");

  const failed = await runQuestionsQuery(new URLSearchParams(), {
    getActor: async () => student,
    fetchRows: async () => ({ error: "pg internal detail" }),
  });
  assert.equal(failed.httpStatus, 500);
  assert.ok(!JSON.stringify(failed.body).includes("pg internal detail"));
});

test("limit parsing clamps safely and projection defaults missing fields", () => {
  assert.equal(clampQuestionsLimit(null), 50);
  assert.equal(clampQuestionsLimit("abc"), 50);
  assert.equal(clampQuestionsLimit("0"), 1);
  assert.equal(clampQuestionsLimit("-9"), 1);
  assert.equal(clampQuestionsLimit("25"), 25);
  assert.deepEqual(projectQuestionRow({ id: "x", correct_answer: "A" }, false), {
    id: "x",
    subject: null,
    topic: null,
    question_text: "",
    option_a: "",
    option_b: "",
    option_c: null,
    option_d: null,
    difficulty: null,
  });
});

test("communitySize never floors: null stays null and small real counts stay exact", () => {
  assert.equal(communitySize(null), null);
  assert.equal(communitySize(undefined), null);
  assert.equal(communitySize(Number.NaN), null);
  assert.equal(communitySize(0), 0);
  assert.equal(communitySize(4), 4);
  assert.equal(communitySize(1204.9), 1204);
  assert.equal(communitySize(-3), 0);
});

test("auth lookup failure fails closed with 503 and zero DB reads", async () => {
  let reads = 0;
  const res = await runQuestionsQuery(new URLSearchParams("status=published"), {
    getActor: async () => { throw new Error("publishable config is missing"); },
    fetchRows: async () => { reads += 1; return { rows: [] }; },
  });
  assert.equal(res.httpStatus, 503);
  assert.equal(reads, 0);
  assert.ok(!JSON.stringify(res.body).includes("publishable config"));
});
