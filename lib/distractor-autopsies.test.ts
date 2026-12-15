import assert from "node:assert/strict";
import { test } from "node:test";
import { DISTRACTOR_AUTOPSIES, autopsyFor } from "./distractor-autopsies.ts";
import { MDCAT_QUESTIONS } from "./mdcat.ts";
import { USAT_ELITE_BANK } from "./usat-comprehensive-bank.ts";
import { PHYSICS_GAP_QUESTIONS } from "./physics-gap-questions.ts";
import { CHEMISTRY_GAP_QUESTIONS } from "./chemistry-gap-questions.ts";
import { LR_GAP_QUESTIONS } from "./lr-gap-questions.ts";
import { MDCAT_OWN_DEPTH_QUESTIONS } from "./mdcat-own-depth-questions.ts";
import { MDCAT_OWN_DEPTH_B3_QUESTIONS } from "./mdcat-own-depth-b3-questions.ts";
import { MDCAT_OWN_DEPTH_B4_QUESTIONS } from "./mdcat-own-depth-b4-questions.ts";
import { MDCAT_OWN_DEPTH_B5_QUESTIONS } from "./mdcat-own-depth-b5-questions.ts";
import { MDCAT_OWN_DEPTH_B6_QUESTIONS } from "./mdcat-own-depth-b6-questions.ts";
import { BFAP_OWN_EXPANSION_B6_QUESTIONS } from "./bfap-own-expansion-b6-questions.ts";

const ALL_ORIGINALS = new Map(
  [...MDCAT_QUESTIONS, ...USAT_ELITE_BANK].map((q) => [q.key, q]),
);

test("every autopsy targets a real bundled row and covers exactly its three wrong options", () => {
  const entries = Object.entries(DISTRACTOR_AUTOPSIES);
  assert.equal(entries.length, 538); // prior 418 + 120 Batch-6 shared/FSc/BFAP/LR items
  for (const [key, autopsy] of entries) {
    const q = ALL_ORIGINALS.get(key);
    assert.ok(q, `autopsy key ${key} must exist in a bundled bank`);
    const wrong = (["A", "B", "C", "D"] as const).filter((l) => l !== q.correct_answer);
    assert.equal(autopsy.trapPerOption[q.correct_answer], undefined, `${key} must not autopsy the keyed answer`);
    assert.deepEqual(Object.keys(autopsy.trapPerOption).sort(), [...wrong].sort(), key);
    const whys = new Set<string>();
    for (const letter of wrong) {
      const t = autopsy.trapPerOption[letter];
      assert.ok(t.why.trim().length >= 25, `${key}.${letter} why too thin`);
      assert.ok(t.counter.trim().length >= 20, `${key}.${letter} counter too thin`);
      assert.equal(whys.has(t.why), false, `${key} repeats a why across options`);
      whys.add(t.why);
    }
    assert.ok(autopsy.rule.trim().length >= 20, `${key} rule too thin`);
  }
  assert.equal(autopsyFor("nonexistent-key"), undefined);
  assert.equal(autopsyFor(null), undefined);
  assert.equal(autopsyFor("phy-p12-15")?.trapPerOption.A, undefined);
  assert.match(autopsyFor("usat-hec3-543")?.rule ?? "", /not the aortic or pulmonary semilunar valves/);
});

test("all T3/Batch-1 gap items plus Batch-2/3/4/5/6 expansion items have complete distractor autopsies", () => {
  assert.equal(MDCAT_OWN_DEPTH_QUESTIONS.length, 60);
  assert.equal(MDCAT_OWN_DEPTH_B3_QUESTIONS.length, 60);
  assert.equal(MDCAT_OWN_DEPTH_B4_QUESTIONS.length, 60);
  assert.equal(MDCAT_OWN_DEPTH_B5_QUESTIONS.length, 48);
  assert.equal(MDCAT_OWN_DEPTH_B6_QUESTIONS.length, 72);
  assert.equal(BFAP_OWN_EXPANSION_B6_QUESTIONS.length, 48);
  assert.equal(PHYSICS_GAP_QUESTIONS.length, 100);
  assert.equal(CHEMISTRY_GAP_QUESTIONS.length, 84);
  assert.equal(LR_GAP_QUESTIONS.length, 3);
  for (const q of [
    ...PHYSICS_GAP_QUESTIONS,
    ...CHEMISTRY_GAP_QUESTIONS,
    ...LR_GAP_QUESTIONS,
    ...MDCAT_OWN_DEPTH_QUESTIONS,
    ...MDCAT_OWN_DEPTH_B3_QUESTIONS,
    ...MDCAT_OWN_DEPTH_B4_QUESTIONS,
    ...MDCAT_OWN_DEPTH_B5_QUESTIONS,
    ...MDCAT_OWN_DEPTH_B6_QUESTIONS,
    ...BFAP_OWN_EXPANSION_B6_QUESTIONS,
  ]) {
    const a = autopsyFor(q.key);
    assert.ok(a, `missing autopsy for ${q.key}`);
    assert.equal(Object.keys(a.trapPerOption).length, 3);
  }
});
