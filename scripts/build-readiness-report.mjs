#!/usr/bin/env node
// Generates (or verifies) data/question-bank/readiness-report.json from the SAME
// server builder that renders /syllabus/readiness.
//
//   node scripts/build-readiness-report.mjs            # write snapshot
//   node scripts/build-readiness-report.mjs --check    # CI: fail on any drift
//
// Read-only with respect to banks, audits and DB: only the report JSON is written.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { register } from "node:module";
import { fileURLToPath } from "node:url";

// CLI-only hook: lib/exam-readiness.ts is `server-only`; outside Next's RSC
// bundle that guard package throws unless neutralized (same loader as npm test).
register("./_jev-serveronly-loader.mjs", import.meta.url);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "data/question-bank/readiness-report.json");
const check = process.argv.includes("--check");

const { getExamReadinessReport } = await import("../lib/exam-readiness.ts");
const report = getExamReadinessReport();
const serialized = `${JSON.stringify(report, null, 2)}\n`;

if (check) {
  if (!existsSync(OUT)) {
    console.error("READINESS_CHECK_FAIL: data/question-bank/readiness-report.json is missing. Run: node scripts/build-readiness-report.mjs");
    process.exit(1);
  }
  const existing = readFileSync(OUT, "utf8");
  if (existing !== serialized) {
    console.error(
      "READINESS_CHECK_FAIL: committed readiness snapshot is stale vs live banks/audits. Run: node scripts/build-readiness-report.mjs",
    );
    process.exit(1);
  }
  console.log(
    `READINESS_OK reviewed=${report.reviewedOn} originals=${report.headline.originalCompleteKeyed}/${report.headline.originalBanksTotal} mdcatUnits=${report.mdcatOfficialUnits.withOwnOrShared}/${report.mdcatOfficialUnits.total} numsShared=${report.headline.numsPlayableShared} public=${report.headline.publicTopicalKeyed}/${report.headline.publicTopicalRows} keyed rightsHeld=${report.headline.rightsHeldTopicalRows} autopsies=${report.headline.autopsiesAuthored}`,
  );
} else {
  writeFileSync(OUT, serialized);
  console.log(
    `READINESS_WRITTEN data/question-bank/readiness-report.json (${serialized.length} bytes) reviewed=${report.reviewedOn}`,
  );
}
