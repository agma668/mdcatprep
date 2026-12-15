import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_CALIBRATION_POLICY,
  UnionFind,
  calibrateThresholds,
  countContentUnigrams,
  evaluateThreshold,
  isPromoOrNav,
  scoreStem,
  sortTokens,
  splitExamplesByCluster,
  trainSubjectCentroidModel,
  type HeldoutPrediction,
  type SplitExample,
} from "./pmdc-item-sort.ts";

test("promo guard and tokenizer drop boilerplate, years and scaffolding while keeping science terms", () => {
  assert.equal(
    isPromoOrNav("Want to look through some MCQs for your upcoming tests? Take a look at the following grammar tests"),
    true
  );
  assert.equal(isPromoOrNav("Visit our page on WhatsApp for more MCQs"), true);
  assert.equal(isPromoOrNav("The efficiency of a Carnot engine depends on:"), false);

  const toks = sortTokens("How many moles of Cl₂ are present at pH 7? (MDCAT 2015) Which of the following is correct?");
  assert.ok(toks.includes("moles"));
  assert.ok(toks.includes("cl2"));
  assert.ok(toks.includes("ph"));
  assert.ok(toks.includes("bi:moles_cl2"));
  assert.ok(!toks.includes("2015"));
  assert.ok(!toks.includes("mdcat"));
  assert.ok(!toks.includes("following"));
  assert.ok(!toks.some((t) => t.startsWith("bi:") && /_(?:which|following)$/.test(t)));
  assert.equal(countContentUnigrams("Which of the following statements is correct?"), 0);
  assert.equal(countContentUnigrams("Carnot engine efficiency"), 3);
});

test("UnionFind roots are order-independent and cluster split never leaks a group across train/holdout", () => {
  const a = new UnionFind();
  a.union("b", "a");
  a.union("c", "b");
  const b = new UnionFind();
  b.union("c", "a");
  b.union("b", "c");
  assert.equal(a.find("c"), "a");
  assert.equal(b.find("b"), "a");

  const examples: SplitExample[] = [];
  for (const unitId of ["C-01", "C-02"]) {
    for (let g = 0; g < 10; g++) {
      for (let r = 0; r < 2; r++) {
        examples.push({ id: `${unitId}-g${g}-r${r}`, subject: "Chemistry", unitId, stem: `stem ${g}`, groupKey: `g${g}` });
      }
    }
  }
  // Singleton unit stays train-only with zero holdout support rather than losing its sole example.
  examples.push({ id: "C-03-only", subject: "Chemistry", unitId: "C-03", stem: "rare gas stem", groupKey: "solo" });
  const { train, holdout, splitByExampleId } = splitExamplesByCluster(examples);
  assert.equal(train.length + holdout.length, examples.length);
  const seen = new Map<string, Set<string>>();
  for (const ex of examples) {
    const split = splitByExampleId.get(ex.id)!;
    if (!seen.has(`${ex.unitId}|${ex.groupKey}`)) seen.set(`${ex.unitId}|${ex.groupKey}`, new Set());
    seen.get(`${ex.unitId}|${ex.groupKey}`)!.add(split);
  }
  for (const splits of seen.values()) assert.equal(splits.size, 1);
  for (const unitId of ["C-01", "C-02"]) {
    assert.equal(holdout.filter((e) => e.unitId === unitId).length, 4); // 2 of 10 groups × 2 rows
  }
  assert.equal(holdout.filter((e) => e.unitId === "C-03").length, 0);

  const reversed = splitExamplesByCluster([...examples].reverse());
  assert.deepEqual(
    train.map((e) => e.id).sort(),
    reversed.train.map((e) => e.id).sort()
  );
});

test("TF-IDF unit centroids rank clear stems, respect candidate scoping and expose supporting terms", () => {
  const model = trainSubjectCentroidModel("Chemistry", [
    { id: "1", subject: "Chemistry", unitId: "C-01", stem: "Calculate moles from molar mass and limiting reactant yield" },
    { id: "2", subject: "Chemistry", unitId: "C-01", stem: "Number of atoms in two moles using Avogadro constant stoichiometry" },
    { id: "3", subject: "Chemistry", unitId: "C-07", stem: "Order of reaction rate constant half life activation energy catalyst" },
    { id: "4", subject: "Chemistry", unitId: "C-07", stem: "Rate law increases when concentration doubles first order kinetics" },
    { id: "5", subject: "Chemistry", unitId: "C-09", stem: "Standard electrode potential galvanic cell anode cathode oxidation" },
  ]);
  const ranked = scoreStem(model, "How many moles react with the limiting reactant in stoichiometry?");
  assert.equal(ranked[0]?.unitId, "C-01");
  assert.ok(ranked[0].score > (ranked[1]?.score ?? 0));
  assert.ok(ranked[0].supportingTerms.length > 0);
  assert.ok(ranked[0].supportingTerms.some((t) => /moles|limiting/.test(t.term)));

  const scoped = scoreStem(model, "How many moles react with the limiting reactant?", ["C-07", "C-09"]);
  assert.deepEqual(scoped.map((r) => r.unitId), ["C-07", "C-09"]);
  assert.deepEqual(scoreStem(model, "zzzz qqqq xxxx"), []);
});

test("threshold calibration maximizes coverage inside precision floors and flags unmet targets honestly", () => {
  const preds: HeldoutPrediction[] = [];
  for (let i = 0; i < 10; i++) {
    preds.push({
      id: `ok-${i}`,
      subject: "Physics",
      goldUnitId: "P-07",
      ranked: [{ unitId: "P-07", score: 0.3, supportingTerms: [] }, { unitId: "P-03", score: 0.1, supportingTerms: [] }],
    });
  }
  for (let i = 0; i < 8; i++) {
    preds.push({
      id: `ok2-${i}`,
      subject: "Physics",
      goldUnitId: "P-08",
      ranked: [{ unitId: "P-08", score: 0.25, supportingTerms: [] }, { unitId: "P-10", score: 0.1, supportingTerms: [] }],
    });
  }
  // One low-margin error is filtered out by margin >= 0.08 while high-margin rows pass.
  preds.push({
    id: "err-low-margin",
    subject: "Physics",
    goldUnitId: "P-08",
    ranked: [{ unitId: "P-10", score: 0.2, supportingTerms: [] }, { unitId: "P-08", score: 0.18, supportingTerms: [] }],
  });
  const evalPoint = evaluateThreshold(preds, 0.18, 0.08);
  assert.equal(evalPoint.predictedBeforeGate, 18);
  assert.equal(evalPoint.predicted, 18);
  assert.equal(evalPoint.correct, 18);
  assert.equal(evalPoint.accuracy, 1);
  assert.equal(evalPoint.perUnit["P-08"].support, 9);

  // A predicted unit that fails repeatedly (>=3 predictions, <60% precision) is gated out per-unit
  // instead of collapsing whole-subject coverage.
  const withBadUnit: HeldoutPrediction[] = [...preds];
  for (let i = 0; i < 4; i++) {
    withBadUnit.push({
      id: `bad-digestion-${i}`,
      subject: "Physics",
      goldUnitId: "P-14",
      ranked: [{ unitId: "P-16", score: 0.3, supportingTerms: [] }, { unitId: "P-14", score: 0.05, supportingTerms: [] }],
    });
  }
  const gated = evaluateThreshold(withBadUnit, 0.18, 0.08);
  assert.deepEqual(gated.unreliableUnits["P-16"], { truePositive: 0, predicted: 4, precision: 0 });
  assert.equal(gated.predictedBeforeGate, 22);
  assert.equal(gated.droppedUnreliable, 4);
  assert.equal(gated.predicted, 18);
  assert.equal(gated.correct, 18);
  assert.equal(gated.accuracy, 1);
  // At margin 0.01 the single P-10 error (n=1 < 3) enters as provisional, not unreliable.
  assert.ok(evaluateThreshold(withBadUnit, 0.18, 0.01).provisionalUnits.includes("P-10"));

  const cal = calibrateThresholds(preds, { ...DEFAULT_CALIBRATION_POLICY, minPredicted: 10 });
  assert.equal(cal.targetMet, true);
  assert.ok(cal.chosen);
  assert.ok((cal.chosen.accuracy ?? 0) >= cal.policy.targetAccuracy);
  const bestPassingCoverage = Math.max(
    ...cal.grid.filter((g) => g.predicted >= 10 && (g.accuracy ?? 0) >= cal.policy.targetAccuracy).map((g) => g.coverage)
  );
  assert.equal(cal.chosen.coverage, bestPassingCoverage);
  assert.ok(cal.chosen.correct >= 18);
  // At the strict (0.18, 0.08) point the low-margin error is excluded entirely.
  assert.equal(evalPoint.correct, evalPoint.predicted);

  // Auxiliary-only unit: never gold-validated; uses stricter (0.18, 0.12) subject-wide floor and
  // reports false attraction separately instead of pretending 0/N gold precision.
  const withAux: HeldoutPrediction[] = [
    ...preds,
    {
      id: "aux-attracted",
      subject: "Physics",
      goldUnitId: "P-07",
      ranked: [{ unitId: "P-02", score: 0.25, supportingTerms: [] }, { unitId: "P-07", score: 0.05, supportingTerms: [] }],
    },
    {
      id: "aux-below-floor",
      subject: "Physics",
      goldUnitId: "P-08",
      ranked: [{ unitId: "P-02", score: 0.12, supportingTerms: [] }, { unitId: "P-08", score: 0.05, supportingTerms: [] }],
    },
  ];
  const auxPoint = evaluateThreshold(withAux, 0.08, 0.05, {
    ...DEFAULT_CALIBRATION_POLICY,
    auxiliaryOnlyUnits: ["P-02"],
  });
  assert.deepEqual(auxPoint.auxiliaryAttraction, { "P-02": { attractedGoldPredictions: 1 } });
  assert.equal(auxPoint.unreliableUnits["P-02"], undefined);
  assert.equal(auxPoint.perUnit["P-02"].precision, null);
  assert.equal(auxPoint.predicted, 19);
  assert.equal(auxPoint.correct, 18);

  // Systematic confusion: no point reaches 85% accuracy, so targetMet must be false and confusion listed.
  const noisy: HeldoutPrediction[] = Array.from({ length: 20 }, (_, i) => ({
    id: `n-${i}`,
    subject: "Biology",
    goldUnitId: i % 2 === 0 ? "B-02" : "B-13",
    ranked: [
      { unitId: i < 10 ? "B-13" : "B-02", score: 0.3, supportingTerms: [] },
      { unitId: i < 10 ? "B-02" : "B-13", score: 0.05, supportingTerms: [] },
    ],
  }));
  const noisyCal = calibrateThresholds(noisy);
  assert.equal(noisyCal.targetMet, false);
  assert.ok(noisyCal.chosen);
  assert.ok(
    (noisyCal.chosen.accuracy ?? 0) < noisyCal.policy.targetAccuracy ||
      Object.keys(noisyCal.chosen.unreliableUnits).length > 0
  );
  assert.ok(
    noisyCal.confusion.length > 0 || Object.keys(noisyCal.chosen.unreliableUnits).length > 0
  );
});
