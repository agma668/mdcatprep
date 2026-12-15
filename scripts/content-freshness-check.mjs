#!/usr/bin/env node
// READ-ONLY content & claim freshness gate.
//
//   node scripts/content-freshness-check.mjs [--today YYYY-MM-DD]
//
// Fails (exit 1) when:
//   • any registered dated claim has passed its `reviewBy` date,
//   • data/question-bank/readiness-report.json has drifted from live banks/audits,
//   • nums-2026-content-areas.json fails crosswalk validation (throws on import), or
//     its recorded official TOS SHA-256 disagrees with a locally present PDF.
// Warns (exit 0) when a claim is due within 30 days or CONTENT_REVIEWED_ON is >45 days old.
// Never writes files, never touches the network or Supabase.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { register } from "node:module";
import { fileURLToPath } from "node:url";

register("./_jev-serveronly-loader.mjs", import.meta.url);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const todayArgIdx = process.argv.indexOf("--today");
const today =
  todayArgIdx >= 0 && process.argv[todayArgIdx + 1]
    ? process.argv[todayArgIdx + 1]
    : new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) {
  console.error(`FRESHNESS_FAIL: invalid --today "${today}" (expected YYYY-MM-DD)`);
  process.exit(1);
}

const { CONTENT_REVIEWED_ON, DATED_CLAIMS, staleClaims } = await import("../lib/dated-claims.ts");
const { NUMS_TOS_SOURCE, NUMS_CONTENT_AREAS } = await import("../lib/exam-overlap.ts");
const { getExamReadinessReport } = await import("../lib/exam-readiness.ts");

const failures = [];
const warnings = [];

// 1. Dated claims (exam dates, "unannounced" statements).
const stale = staleClaims(today);
for (const c of stale) {
  failures.push(`Dated claim "${c.id}" is stale: verifiedOn=${c.verifiedOn} reviewBy=${c.reviewBy} < ${today} (${c.source})`);
}
const soonCutoff = new Date(`${today}T00:00:00Z`);
soonCutoff.setUTCDate(soonCutoff.getUTCDate() + 30);
const soonIso = soonCutoff.toISOString().slice(0, 10);
for (const c of DATED_CLAIMS) {
  if (c.reviewBy >= today && c.reviewBy <= soonIso) {
    warnings.push(`Dated claim "${c.id}" is due for re-check by ${c.reviewBy} (${c.source})`);
  }
}
const ageDays = Math.floor(
  (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${CONTENT_REVIEWED_ON}T00:00:00Z`)) / 86_400_000,
);
if (ageDays > 45) {
  warnings.push(`CONTENT_REVIEWED_ON=${CONTENT_REVIEWED_ON} is ${ageDays} days old as of ${today}.`);
}

// 2. NUMS official TOS PDF hash — checked only when the gitignored PDF is on disk.
const numsPdf = path.join(ROOT, "data/papers/nums/2026-syllabus.pdf");
if (existsSync(numsPdf)) {
  const sha = createHash("sha256").update(readFileSync(numsPdf)).digest("hex");
  const expected = NUMS_TOS_SOURCE?.sha256;
  if (expected && sha !== expected) {
    failures.push(`NUMS 2026 TOS PDF SHA-256 mismatch: registry=${expected} file=${sha}`);
  }
}
if (NUMS_CONTENT_AREAS.length !== 51) {
  failures.push(`NUMS crosswalk area count changed unexpectedly: ${NUMS_CONTENT_AREAS.length} (expected 51)`);
}

// 3. Readiness snapshot freshness (same builder as /syllabus/readiness).
const snapshotPath = path.join(ROOT, "data/question-bank/readiness-report.json");
if (!existsSync(snapshotPath)) {
  failures.push("data/question-bank/readiness-report.json missing — run node scripts/build-readiness-report.mjs");
} else {
  const live = `${JSON.stringify(getExamReadinessReport(), null, 2)}\n`;
  if (readFileSync(snapshotPath, "utf8") !== live) {
    failures.push("readiness-report.json is stale vs live banks/audits — run node scripts/build-readiness-report.mjs");
  }
}

for (const w of warnings) console.warn(`FRESHNESS_WARN: ${w}`);
if (failures.length > 0) {
  for (const f of failures) console.error(`FRESHNESS_FAIL: ${f}`);
  process.exit(1);
}
console.log(
  `FRESHNESS_OK today=${today} claims=${DATED_CLAIMS.length} reviewedOn=${CONTENT_REVIEWED_ON} numsAreas=${NUMS_CONTENT_AREAS.length} readiness=current`,
);
