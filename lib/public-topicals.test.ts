import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  classifyTopicalRowForPublic,
  partitionTopicalRows,
  topicalOrigin,
  type PublicTopicalsManifest,
  type TopicalRightsRow,
} from "./public-topicals-core.ts";

const manifest = JSON.parse(
  readFileSync(new URL("../data/question-bank/public-topicals-manifest.json", import.meta.url), "utf8"),
) as PublicTopicalsManifest;

function row(source: string, chapter = "Cell Biology", extra: Partial<TopicalRightsRow> = {}): TopicalRightsRow {
  return {
    id: `id-${source}`,
    subject: "Biology",
    chapter,
    source,
    question_text: "Which organelle produces ATP?",
    option_a: "Mitochondrion",
    option_b: "Golgi apparatus",
    option_c: "Ribosome",
    option_d: "Lysosome",
    correct_answer: "A",
    ...extra,
  };
}

test("manifest is default-deny and clears only affirmatively approved official sample origin", () => {
  assert.equal(manifest.policy, "default_deny");
  assert.deepEqual(manifest.approvedOrigins, ["hec-usat"]);
  assert.equal(classifyTopicalRowForPublic(row("Official USAT sample paper (HEC) · chapter placed from the question text"), manifest).decision, "approved_public");
  const heldSources = [
    "MCQ Universe (curated extraction)",
    "MCQ Universe (chapter collection)",
    "Founder bank — MDCAT past paper set, 2021",
    "Past-paper PYQs (curated extraction, labeled 2023)",
    "Keyed collection",
    "Keyed collection · chapter placed from the question text",
    "Question bank — past-paper provenance",
    "Question bank — practice (no printed key)",
    "Practice (no printed key)",
    "MCQ collection (curated extraction)",
    "HEC past-paper compilation (worked answer)",
    "Unknown source",
  ];
  for (const source of heldSources) {
    const c = classifyTopicalRowForPublic(row(source), manifest);
    assert.equal(c.decision, "held_unclear_rights", source);
  }
});

test("unclassified buckets, quality damage and empty approved lists behave deterministically", () => {
  assert.equal(classifyTopicalRowForPublic(row("Official USAT sample paper (HEC)", "FINAL JETS MDCAT MOCK"), manifest).decision, "excluded_unclassified");
  assert.equal(classifyTopicalRowForPublic(row("Official USAT sample paper (HEC)", "Cell Biology", { option_d: "—" }), manifest).decision, "held_quality");
  assert.equal(classifyTopicalRowForPublic(row("Official USAT sample paper (HEC)", "Cell Biology", { question_text: "bad\uFFFDstem" }), manifest).decision, "held_quality");
  const empty: PublicTopicalsManifest = { ...manifest, approvedOrigins: [], approvedIds: ["id-Keyed collection"] };
  const part = partitionTopicalRows([row("Keyed collection"), row("Official USAT sample paper (HEC)")], empty);
  assert.equal(part.publicRows.length, 1);
  assert.equal(part.publicRows[0].source, "Keyed collection"); // explicit ID allowlist only
  assert.equal(part.heldRights.length, 1);
  assert.equal(part.heldKeyedRights, 1);
  assert.equal(topicalOrigin("Keyed collection · chapter placed from the question text"), "keyed-collection");
});

test("live imported banks never leak held origins into lib/topicals public exports or chapter lookups", async () => {
  const t = await import("./topicals.ts");
  const p = t.partitionImportedTopicals();
  assert.equal(
    p.publicRows.length + p.heldRights.length + p.heldQuality.length + p.excludedUnclassified.length,
    t.TOPICALS_BUNDLED_COUNT,
  );
  assert.equal(t.TOPICALS_TOTAL, p.publicRows.length);
  assert.equal(t.TOPICALS_EXCLUDED_COUNT, p.excludedUnclassified.length);
  assert.equal(t.TOPICALS_RIGHTS_HELD_COUNT, p.heldRights.length);
  assert.ok(t.TOPICALS_TOTAL <= 20, `expected only cleared HEC sample rows publicly, got ${t.TOPICALS_TOTAL}`);
  assert.ok(t.TOPICALS_RIGHTS_HELD_COUNT > 12000);
  for (const q of p.publicRows) {
    assert.equal(t.topicalOrigin(q.source), "hec-usat");
    assert.equal(t.hasIncompleteOptions(q), false);
    assert.equal(t.hasEncodingDamage(q), false);
  }
  for (const s of t.TOPICALS_SUBJECTS) {
    for (const c of [...s.chapters, ...s.sets]) {
      const found = t.topicalChapter(s.slug, c.slug);
      assert.ok(found);
      assert.equal(found.questions.length, c.count);
      for (const q of found.questions) {
        assert.equal(classifyTopicalRowForPublic(q, manifest).decision, "approved_public");
      }
    }
  }
  // A previously-public third-party chapter (Liquids / C-04 from MCQUniverse) is no longer served.
  assert.equal(t.topicalChapter("chemistry", "liquids"), null);
});

test("first-party public counts never include third-party topicals or sum overlapping track unions", async () => {
  const { getFirstPartyPublicCounts } = await import("./public-content-counts.ts");
  const { getExamChapterData } = await import("./exam-chapters.ts");
  const { MDCAT_QUESTIONS } = await import("./mdcat.ts");
  const { USAT_ELITE_BANK } = await import("./usat-comprehensive-bank.ts");
  const c = getFirstPartyPublicCounts();
  const d = getExamChapterData();
  assert.equal(c.mdcatPlayable, d.tracks.mdcat.totals.playable);
  assert.equal(c.numsPlayable, d.tracks.nums.totals.playable);
  assert.equal(c.bfapPlayable, d.tracks.bfap.totals.playable);
  assert.ok(c.mdcatPlayable < MDCAT_QUESTIONS.length + USAT_ELITE_BANK.length);
  assert.equal(c.explainedOriginalMcqs + c.incompleteOrUnkeyedRows + c.collapsedDuplicates, c.inputRows);
  assert.ok(c.explainedOriginalMcqs >= MDCAT_QUESTIONS.length + USAT_ELITE_BANK.length);
  assert.ok(c.explainedOriginalMcqs < 2000);
  assert.equal(c.subjectNames.includes(""), false);
  assert.equal(c.subjects, c.subjectNames.length);
  assert.equal(c.officialInteractivePaperItems, 180);
  assert.equal(c.clearedPublicSampleItems, 8);
});
