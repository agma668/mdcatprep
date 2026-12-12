import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cachedRowIdentity,
  isCompleteOfflineItem,
  isDbUuid,
  offlineStorageId,
  selectOfflinePack,
  type OfflinePackItem,
} from "./offline-pack-core.ts";

function makeItem(key: string, subject: string): OfflinePackItem {
  return {
    key,
    subject,
    topic: "T",
    question_text: `Stem ${key}`,
    option_a: "a",
    option_b: "b",
    option_c: "c",
    option_d: "d",
    correct_answer: "A",
    explanation: "why",
  };
}

test("selectOfflinePack respects PMDC weights, prefers own items, drops non-PMDC/incomplete rows and never duplicates", () => {
  const rows: OfflinePackItem[] = [
    ...Array.from({ length: 120 }, (_, i) => makeItem(`sh-b-${i}`, "Biology")),
    ...Array.from({ length: 60 }, (_, i) => makeItem(`sh-c-${i}`, "Chemistry")),
    ...Array.from({ length: 50 }, (_, i) => makeItem(`sh-p-${i}`, "Physics")),
    ...Array.from({ length: 20 }, (_, i) => makeItem(`own-e-${i}`, "English")),
    ...Array.from({ length: 20 }, (_, i) => makeItem(`own-lr-${i}`, "Logical Reasoning")),
    makeItem("bfap-quant-1", "Quantitative"),
    makeItem("bfap-verbal-1", "Verbal"),
    { ...makeItem("broken", "Biology"), correct_answer: "" },
    makeItem("sh-b-0", "Biology"), // duplicate key
  ];
  const own = new Set(["own-e-0", "own-lr-0", "sh-b-119"]);
  const pack = selectOfflinePack(rows, own, 200);
  assert.equal(pack.length, 200);
  assert.equal(new Set(pack.map((q) => q.key)).size, 200);
  const by = (s: string) => pack.filter((q) => q.subject === s).length;
  assert.deepEqual(
    { b: by("Biology"), c: by("Chemistry"), p: by("Physics"), e: by("English"), lr: by("Logical Reasoning") },
    { b: 90, c: 50, p: 40, e: 10, lr: 10 },
  );
  assert.equal(pack.some((q) => q.subject === "Quantitative" || q.key === "broken"), false);
  assert.equal(pack.filter((q) => q.subject === "Biology")[0].key, "sh-b-119");
});

test("selectOfflinePack backfills from other sections when one section is thin and clamps limit", () => {
  const rows = [
    makeItem("b1", "Biology"),
    ...Array.from({ length: 30 }, (_, i) => makeItem(`c${i}`, "Chemistry")),
    makeItem("lr-weird", "Logical reasoning"),
  ];
  const pack = selectOfflinePack(rows, new Set(), 20);
  assert.equal(pack.length, 20);
  assert.equal(new Set(pack.map((q) => q.key)).size, 20);
  assert.equal(selectOfflinePack(rows, new Set(), 999).length, 32);
  assert.equal(selectOfflinePack(rows, new Set(), 0).length, 0);
  assert.equal(isCompleteOfflineItem({ ...makeItem("x", "Biology"), option_d: " " }), false);
});

test("cached offline rows keep DB UUIDs on the DB path and route bundled keys away from recordAnswer", () => {
  const uuid = "123e4567-e89b-42d3-a456-426614174000";
  assert.equal(isDbUuid(uuid), true);
  assert.equal(isDbUuid("phy-p01-01"), false);
  assert.equal(offlineStorageId({ id: uuid }), uuid);
  assert.equal(offlineStorageId({ key: "phy-p01-01" }), "bundled:phy-p01-01");
  assert.deepEqual(cachedRowIdentity({ id: uuid }), { id: uuid, key: undefined });
  assert.deepEqual(cachedRowIdentity({ id: "bundled:phy-p01-01", key: "phy-p01-01" }), {
    id: undefined,
    key: "phy-p01-01",
  });
  // Legacy cache entry stored before `key` column existed.
  assert.deepEqual(cachedRowIdentity({ id: "bundled:usat-el-b-025" }), {
    id: undefined,
    key: "usat-el-b-025",
  });
  assert.throws(() => offlineStorageId({ id: "", key: "" }), /stable key/);
});
