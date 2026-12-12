// Pure National-MDCAT Logical Reasoning theme placement (no "server-only", no bank imports).
//
// Source of theme titles: NUMS-2026 official TOS §6 (pp. 31–33) National MDCAT themes
// LR-01 Critical Thinking · LR-02 Letter and Symbol Series · LR-03 Logical Deduction ·
// LR-04 Logical Problems · LR-05 Course of Action · LR-06 Cause and Effect
// (data/question-bank/nums-2026-content-areas.json -> national_mdcat_lr_themes).
//
// PMDC-2025 verbatim 5.1–5.6 PDF headings remain untranscribed in this checkout, so
// lib/pmdc-curriculum.ts keeps generic LR leaves at review/low and never calls these
// verbatim PMDC headings. Both the chapter navigator and the content-queue verifier
// read this one map. Logical Reasoning is National MDCAT only — never NUMS Paper-I.

import { readFileSync } from "node:fs";
import path from "node:path";

export const LR_TOPIC_TO_THEME: Readonly<Record<string, string>> = {
  "Critical Thinking": "LR-01",
  "Logical Deduction": "LR-03",
  "Cause and Effect": "LR-06",
  "Letter Series": "LR-02",
  "Number Series": "LR-02",
  "Letter Coding": "LR-02",
  "Word Pattern": "LR-02",
  "Direction Sense": "LR-04",
  "Blood Relations": "LR-04",
  "Clock and Calendar": "LR-04",
  "Analytical Reasoning": "LR-04",
  "Course of Action": "LR-05",
};

/** Stem-read LR placements where the stored topic bucket was broader than the item. */
export const LR_KEY_THEME_OVERRIDES: Readonly<Record<string, string>> = {
  "bank2-lr-008-course-of-action": "LR-05",
  "bank2-lr-012-flood-assumption": "LR-01",
  "bank2-lr-031-power-assumption": "LR-01",
};

const numsRegistry = JSON.parse(
  readFileSync(path.join(process.cwd(), "data/question-bank/nums-2026-content-areas.json"), "utf8"),
) as { national_mdcat_lr_themes: { unit_id: string; title: string }[] };

/** NUMS-2026 TOS §6 verbatim National-MDCAT theme titles eligible for LR batch gating. */
export const NUMS_TOS_LR_THEME_TITLE_TO_UNIT: Readonly<Record<string, string>> = Object.fromEntries(
  numsRegistry.national_mdcat_lr_themes.map((t) => [t.title, t.unit_id]),
);

export function lrThemeUnitFor(key: string | undefined, topic: string): string | null {
  return (key && LR_KEY_THEME_OVERRIDES[key]) || LR_TOPIC_TO_THEME[topic] || null;
}
