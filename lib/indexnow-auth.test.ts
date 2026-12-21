import assert from "node:assert/strict";
import { test } from "node:test";
import { indexNowCronAuthorization } from "./indexnow-auth.ts";

test("missing and blank cron secrets fail closed", () => {
  assert.equal(indexNowCronAuthorization(undefined, null), "missing_secret");
  assert.equal(indexNowCronAuthorization("", "Bearer anything"), "missing_secret");
  assert.equal(indexNowCronAuthorization("   ", "Bearer anything"), "missing_secret");
});

test("only the exact bearer token authorizes cron submissions", () => {
  assert.equal(indexNowCronAuthorization("secret-value", "Bearer secret-value"), "authorized");
  assert.equal(indexNowCronAuthorization("secret-value", null), "unauthorized");
  assert.equal(indexNowCronAuthorization("secret-value", "secret-value"), "unauthorized");
  assert.equal(indexNowCronAuthorization("secret-value", "Bearer wrong"), "unauthorized");
});

test("surrounding configuration whitespace is ignored, token whitespace is not", () => {
  assert.equal(indexNowCronAuthorization(" secret-value ", "Bearer secret-value"), "authorized");
  assert.equal(indexNowCronAuthorization("secret-value", "Bearer  secret-value "), "unauthorized");
});
