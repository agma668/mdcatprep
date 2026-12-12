import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { getExamReadinessReport } from "./exam-readiness.ts";
import { MDCAT_QUESTIONS } from "./mdcat.ts";
import { USAT_ELITE_BANK } from "./usat-comprehensive-bank.ts";
import { PAST_PAPERS } from "./past-papers.ts";
import { PMDC_UNITS } from "./pmdc-curriculum.ts";

test("readiness report conserves original, unit and corpus counts", () => {
  const r = getExamReadinessReport();
  const h = r.headline;
  assert.equal(h.originalBanksTotal, MDCAT_QUESTIONS.length + USAT_ELITE_BANK.length);
  assert.equal(h.originalCompleteKeyed, h.originalBanksTotal);
  assert.equal(h.publicTopicalKeyed + h.publicTopicalUnkeyed, h.publicTopicalRows);
  assert.equal(h.publicTopicalRows + h.withheldTopicalRows, 16647);
  assert.equal(h.rightsHeldTopicalRows + h.qualityHeldTopicalRows + h.unclassifiedExcludedTopicalRows, h.withheldTopicalRows);
  assert.ok(h.rightsHeldTopicalRows > 12000);
  assert.ok(h.rightsHeldTopicalKeyed <= h.rightsHeldTopicalRows);
  assert.equal(h.deterministicUnitSorted + h.needsHumanSortOrAbstained, h.sortedCorpusItems);

  assert.equal(r.mdcatOfficialUnits.gaps.length, PMDC_UNITS.length);
  assert.deepEqual(
    r.mdcatOfficialUnits.gaps.map((g) => g.unitId),
    PMDC_UNITS.map((u) => u.id),
  );
  const u = r.mdcatOfficialUnits;
  assert.equal(u.withOwnOrShared + u.withZeroPlayableOriginals, u.total);
  const sumOwn = u.gaps.reduce((n, g) => n + g.own, 0);
  assert.ok(sumOwn <= MDCAT_QUESTIONS.length && sumOwn >= 600);

  assert.equal(r.numsAreas.listedAreas, 51);
  assert.equal(r.numsAreas.chapterRowsAfterMerge, 48); // NE-03..05 merged into NE-02
  assert.equal(r.numsAreas.rowsWithItems + r.numsAreas.rowsEmpty.length, 48);

  assert.equal(r.pastPapers.registeredSittings, PAST_PAPERS.length);
  assert.equal(r.pastPapers.withCirculatingKey + r.pastPapers.withoutKey, PAST_PAPERS.length);
  assert.ok(r.rows.length >= 8);
  for (const row of r.rows) {
    assert.ok(row.complete.length > 0 && row.sorted.length > 0 && row.notReady.length > 0, row.id);
  }
});

test("committed readiness snapshot matches the live builder", () => {
  const live = `${JSON.stringify(getExamReadinessReport(), null, 2)}\n`;
  const onDisk = readFileSync(new URL("../data/question-bank/readiness-report.json", import.meta.url), "utf8");
  assert.equal(onDisk, live, "Run `npm run readiness:write` after changing banks, decks, autopsies or crosswalks.");
});
