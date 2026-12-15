/**
 * READ-ONLY, EXPLAINABLE ITEM-LEVEL PMDC-2025 TEXT PROPOSER.
 *
 * Used ONLY for Tier-3 review proposals in scripts/propose-pmdc-item-units.mjs after
 * explicit chapter/leaf labels (Tier 1) and unanimous cross-source matches (Tier 2).
 * Nothing in this module edits questions, options, keys, bank labels, or visibility,
 * and a score here never authorizes publication or auto-placement.
 *
 * Method: per-subject, class-balanced TF-IDF unit centroids over unique substantive
 * stems (unigrams + adjacent content bigrams), cosine similarity with per-term
 * contributions for evidence, calibrated on a holdout split by connected components of
 * (same normalized stem) UNION (near-duplicate pairs >= 0.85) so repeated/reworded
 * stems cannot leak between train and holdout.
 */

const SUBSCRIPT: Record<string, string> = {
  "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4",
  "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
};

/** Same site/promo boilerplate family flagged by the practice-bank and corpus reconcilers. */
export const PROMO_OR_NAV_RE =
  /want to look through some mcqs|upcoming tests|take a look at the following|grammar tests|sign\s*up|log\s*in|subscribe|visit our|leave a reply|related posts|post navigation|search for:|recent posts|contact us|privacy policy|terms and condition|share this|whatsapp|facebook|twitter|telegram|mcquniverse\.com|mcqs universe|download (?:the )?(?:pdf|app)|click here|read more/i;

export function isPromoOrNav(stem: string): boolean {
  return PROMO_OR_NAV_RE.test(stem);
}

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been", "being", "by", "can", "could",
  "did", "do", "does", "for", "from", "had", "has", "have", "how", "if", "in", "into",
  "is", "it", "its", "may", "might", "most", "must", "no", "nor", "not", "of", "on",
  "or", "our", "out", "shall", "should", "so", "such", "than", "that", "the", "their",
  "them", "then", "there", "these", "they", "this", "those", "to", "under", "up", "upon",
  "us", "was", "we", "were", "what", "when", "where", "which", "while", "who", "whom",
  "whose", "why", "will", "with", "would", "you", "your",
  // MCQ stem scaffolding that carries no unit signal on its own.
  "following", "correct", "incorrect", "true", "false", "statement", "statements", "choose",
  "select", "option", "options", "answer", "question", "mcq", "mcqs", "mdcat", "nums",
  "pmc", "pmdc", "etea", "past", "paper", "papers", "year", "chapter", "unit", "test",
  "one", "two", "all", "each", "both", "among", "respectively", "called", "known",
  // Short year numbers stripped separately; standalone single letters (a/b/c/d) excluded.
]);

export type SortToken = { token: string; isBigram: boolean };

/**
 * Content unigrams (>= 2 letters, short scientific symbols like pH/Kc/EMF/AC kept) plus
 * adjacent content bigrams (`carnot engine`, `vapour pressure`, `mass defect`).
 * Pure numbers, exam-year tags and scaffolding stopwords are dropped.
 */
export function sortTokens(stem: string): string[] {
  const normalized = stem
    .normalize("NFKC")
    .replace(/[₀-₉]/g, (c) => SUBSCRIPT[c] ?? c)
    .replace(/\\([_*#])/g, "$1")
    .toLowerCase()
    .replace(/\b(?:mdcat|nums|pmc|etea|fmdc|aku)\s*(?:19|20)\d{2}\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  if (!normalized) return [];
  const words = normalized
    .split(" ")
    .filter((w) => w.length >= 2 && /[a-z]/.test(w) && !STOPWORDS.has(w) && !/^(?:19|20)\d{2}$/.test(w));
  const out: string[] = [];
  for (let i = 0; i < words.length; i++) {
    out.push(words[i]);
    if (i + 1 < words.length) out.push(`bi:${words[i]}_${words[i + 1]}`);
  }
  return [...new Set(out)];
}

export function displayToken(token: string): string {
  return token.startsWith("bi:") ? token.slice(3).replace("_", " ") : token;
}

export function countContentUnigrams(stem: string): number {
  return sortTokens(stem).filter((t) => !t.startsWith("bi:")).length;
}

/** Deterministic 32-bit FNV-1a hash (matches the reconciler's fingerprint convention). */
export function fnv1a32(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

// ── Leakage-safe connected components ────────────────────────────────────────

export class UnionFind {
  private parent = new Map<string, string>();

  find(x: string): string {
    let root = this.parent.get(x) ?? x;
    if (!this.parent.has(x)) this.parent.set(x, x);
    while (root !== (this.parent.get(root) ?? root)) root = this.parent.get(root)!;
    let cur = x;
    while (cur !== root) {
      const next = this.parent.get(cur)!;
      this.parent.set(cur, root);
      cur = next;
    }
    return root;
  }

  union(a: string, b: string): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return;
    // Lexicographically smaller root wins so component ids are order-independent.
    if (ra < rb) this.parent.set(rb, ra);
    else this.parent.set(ra, rb);
  }
}

export type SplitExample = {
  id: string;
  subject: string;
  unitId: string;
  stem: string;
  /** Shared by exact/near-duplicate stems within a subject. */
  groupKey: string;
};

/**
 * Per-unit stratified cluster split: within each subject+unit, sort distinct groups by
 * deterministic hash and send every `1 / holdoutEvery`-th group to holdout. A group
 * never straddles train and holdout; singleton units stay in train with 0 holdout support.
 */
export function splitExamplesByCluster(
  examples: readonly SplitExample[],
  { holdoutEvery = 5 }: { holdoutEvery?: number } = {}
): { train: SplitExample[]; holdout: SplitExample[]; splitByExampleId: Map<string, "train" | "holdout"> } {
  const byUnitGroups = new Map<string, Map<string, SplitExample[]>>();
  for (const ex of examples) {
    const uk = `${ex.subject}|${ex.unitId}`;
    if (!byUnitGroups.has(uk)) byUnitGroups.set(uk, new Map());
    const groups = byUnitGroups.get(uk)!;
    if (!groups.has(ex.groupKey)) groups.set(ex.groupKey, []);
    groups.get(ex.groupKey)!.push(ex);
  }
  const train: SplitExample[] = [];
  const holdout: SplitExample[] = [];
  const splitByExampleId = new Map<string, "train" | "holdout">();
  for (const uk of [...byUnitGroups.keys()].sort()) {
    const groups = [...byUnitGroups.get(uk)!.entries()]
      .map(([gk, rows]) => ({ gk, rows, h: fnv1a32(`${uk}|${gk}`) }))
      .sort((a, b) => a.h - b.h || a.gk.localeCompare(b.gk));
    groups.forEach((g, idx) => {
      const isHoldout = groups.length > 1 && (idx + 1) % holdoutEvery === 0;
      for (const row of g.rows) {
        splitByExampleId.set(row.id, isHoldout ? "holdout" : "train");
        (isHoldout ? holdout : train).push(row);
      }
    });
  }
  return { train, holdout, splitByExampleId };
}

// ── Class-balanced TF-IDF unit centroids ─────────────────────────────────────

export type TrainingDoc = { id: string; subject: string; unitId: string; stem: string };

export type UnitScore = {
  unitId: string;
  score: number;
  supportingTerms: Array<{ term: string; contribution: number }>;
};

export type SubjectCentroidModel = {
  subject: string;
  docCount: number;
  unitDocCounts: Record<string, number>;
  idf: Map<string, number>;
  centroids: Map<string, Map<string, number>>;
  topTermsByUnit: Record<string, string[]>;
};

function sublinearTfWeights(tokens: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
  const out = new Map<string, number>();
  for (const [t, c] of counts) out.set(t, 1 + Math.log(c));
  return out;
}

function l2Normalize(vec: Map<string, number>): Map<string, number> {
  let sumSq = 0;
  for (const v of vec.values()) sumSq += v * v;
  if (sumSq <= 0) return new Map();
  const inv = 1 / Math.sqrt(sumSq);
  const out = new Map<string, number>();
  for (const [k, v] of vec) out.set(k, v * inv);
  return out;
}

function round6(n: number): number {
  return Math.round(n * 1e6) / 1e6;
}

export function trainSubjectCentroidModel(subject: string, docs: readonly TrainingDoc[]): SubjectCentroidModel {
  const df = new Map<string, number>();
  const prepared = docs
    .filter((d) => d.subject === subject)
    .map((d) => ({ ...d, tf: sublinearTfWeights(sortTokens(d.stem)) }))
    .filter((d) => d.tf.size > 0);
  for (const d of prepared) {
    for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  }
  const N = prepared.length;
  const idf = new Map<string, number>();
  for (const [t, n] of df) idf.set(t, Math.log((1 + N) / (1 + n)) + 1);

  const sums = new Map<string, Map<string, number>>();
  const counts: Record<string, number> = {};
  for (const d of prepared) {
    counts[d.unitId] = (counts[d.unitId] ?? 0) + 1;
    const weighted = new Map<string, number>();
    for (const [t, tf] of d.tf) weighted.set(t, tf * (idf.get(t) ?? 1));
    const unitVec = l2Normalize(weighted);
    if (!sums.has(d.unitId)) sums.set(d.unitId, new Map());
    const acc = sums.get(d.unitId)!;
    for (const [t, w] of unitVec) acc.set(t, (acc.get(t) ?? 0) + w);
  }

  const rawMeans = new Map<string, Map<string, number>>();
  for (const [unitId, acc] of sums) {
    const n = counts[unitId] ?? 1;
    rawMeans.set(unitId, new Map([...acc].map(([t, w]) => [t, w / n])));
  }
  const units = [...rawMeans.keys()].sort();
  const background = new Map<string, number>();
  for (const mean of rawMeans.values()) {
    for (const [t, w] of mean) background.set(t, (background.get(t) ?? 0) + w / Math.max(1, units.length));
  }

  const centroids = new Map<string, Map<string, number>>();
  const topTermsByUnit: Record<string, string[]> = {};
  for (const unitId of units) {
    const mean = rawMeans.get(unitId)!;
    centroids.set(unitId, l2Normalize(mean));
    topTermsByUnit[unitId] = [...mean.entries()]
      .map(([t, w]) => ({ t, lift: w - (background.get(t) ?? 0), w }))
      .filter((x) => x.w > 0)
      .sort((a, b) => b.lift - a.lift || b.w - a.w || a.t.localeCompare(b.t))
      .slice(0, 12)
      .map((x) => displayToken(x.t));
  }
  return { subject, docCount: N, unitDocCounts: counts, idf, centroids, topTermsByUnit };
}

export function scoreStem(
  model: SubjectCentroidModel,
  stem: string,
  allowedUnitIds?: readonly string[]
): UnitScore[] {
  const tf = sublinearTfWeights(sortTokens(stem));
  if (tf.size === 0) return [];
  const weighted = new Map<string, number>();
  for (const [t, w] of tf) {
    const idf = model.idf.get(t);
    if (idf !== undefined) weighted.set(t, w * idf);
  }
  const q = l2Normalize(weighted);
  if (q.size === 0) return [];
  const allowed = allowedUnitIds ? new Set(allowedUnitIds) : null;
  const results: UnitScore[] = [];
  for (const [unitId, centroid] of model.centroids) {
    if (allowed && !allowed.has(unitId)) continue;
    let dot = 0;
    const contribs: Array<{ term: string; contribution: number }> = [];
    // Iterate the smaller vector's keys via query terms present in centroid.
    for (const [t, qw] of q) {
      const cw = centroid.get(t) ?? 0;
      if (cw <= 0) continue;
      const c = qw * cw;
      dot += c;
      contribs.push({ term: displayToken(t), contribution: round6(c) });
    }
    contribs.sort((a, b) => b.contribution - a.contribution || a.term.localeCompare(b.term));
    results.push({ unitId, score: round6(dot), supportingTerms: contribs.slice(0, 5) });
  }
  results.sort((a, b) => b.score - a.score || a.unitId.localeCompare(b.unitId));
  return results;
}

// ── Holdout calibration ──────────────────────────────────────────────────────

export type HeldoutPrediction = {
  id: string;
  subject: string;
  goldUnitId: string;
  ranked: UnitScore[];
};

export type UnitHoldoutStat = {
  support: number;
  predictedBeforeGate: number;
  kept: number;
  correct: number;
  truePositive: number;
  precision: number | null;
  recall: number;
  gate: "verified" | "provisional" | "unreliable" | "no_predictions";
};

export type ThresholdPoint = {
  minScore: number;
  minMargin: number;
  evaluated: number;
  predictedBeforeGate: number;
  droppedUnreliable: number;
  /** Predictions kept after the per-unit holdout reliability gate. */
  predicted: number;
  abstained: number;
  coverage: number;
  correct: number;
  accuracy: number | null;
  macroRecall: number;
  /** Lowest kept per-unit precision among units with >= `minUnitPreds` kept predictions. */
  minUnitPrecision: number | null;
  /** Gold-evaluated predicted units with >= `minUnitPreds` attempts and precision < `dropUnitBelowPrecision`. */
  unreliableUnits: Record<string, { truePositive: number; predicted: number; precision: number }>;
  /** Auxiliary-only units (no gold support) that attracted other-unit gold stems under the stricter aux floor. */
  auxiliaryAttraction: Record<string, { attractedGoldPredictions: number }>;
  /** Kept units with small holdout sample (< `provisionalMinPreds`) or precision < `provisionalMinPrecision`. */
  provisionalUnits: string[];
  perUnit: Record<string, UnitHoldoutStat>;
};

export type CalibrationPolicy = {
  targetAccuracy: number;
  /** Predicted unit is suppressed when it has >= `minUnitPreds` holdout predictions below this precision. */
  dropUnitBelowPrecision: number;
  minUnitPreds: number;
  /** Kept unit needs BOTH >= this many TPs-predictions and >= `provisionalMinPrecision` for medium confidence. */
  provisionalMinPreds: number;
  provisionalMinPrecision: number;
  minPredicted: number;
  /** Explicit policy floor on cosine overlap: below 0.05 is too diffuse to propose even with margin. */
  minScoreFloor: number;
};

export const DEFAULT_CALIBRATION_POLICY: CalibrationPolicy = {
  targetAccuracy: 0.85,
  dropUnitBelowPrecision: 0.6,
  minUnitPreds: 3,
  provisionalMinPreds: 5,
  provisionalMinPrecision: 0.75,
  minPredicted: 20,
  minScoreFloor: 0.05,
};

/** Auxiliary-only units have no gold holdout support, so subject-wide use requires this stricter floor. */
export const AUX_SUBJECT_WIDE_MIN_SCORE = 0.18;
export const AUX_SUBJECT_WIDE_MIN_MARGIN = 0.12;

const EMPTY_GATE_POLICY = {
  dropUnitBelowPrecision: DEFAULT_CALIBRATION_POLICY.dropUnitBelowPrecision,
  minUnitPreds: DEFAULT_CALIBRATION_POLICY.minUnitPreds,
  provisionalMinPreds: DEFAULT_CALIBRATION_POLICY.provisionalMinPreds,
  provisionalMinPrecision: DEFAULT_CALIBRATION_POLICY.provisionalMinPrecision,
  auxiliaryOnlyUnits: [] as readonly string[],
};

export type GatePolicy = typeof EMPTY_GATE_POLICY;

export function evaluateThreshold(
  preds: readonly HeldoutPrediction[],
  minScore: number,
  minMargin: number,
  gatePolicy: GatePolicy = EMPTY_GATE_POLICY
): ThresholdPoint {
  const perUnit: Record<string, UnitHoldoutStat> = {};
  const ensure = (u: string): UnitHoldoutStat =>
    (perUnit[u] ??= {
      support: 0, predictedBeforeGate: 0, kept: 0, correct: 0, truePositive: 0,
      precision: null, recall: 0, gate: "no_predictions",
    });
  const goldUnits = new Set<string>();
  const auxSet = new Set(gatePolicy.auxiliaryOnlyUnits ?? []);
  const attempts: Array<{ gold: string; predicted: string; ok: boolean }> = [];
  for (const p of preds) {
    goldUnits.add(p.goldUnitId);
    ensure(p.goldUnitId).support += 1;
    const top = p.ranked[0];
    const second = p.ranked[1];
    if (!top) continue;
    const margin = second ? top.score - second.score : top.score;
    const needScore = auxSet.has(top.unitId) ? Math.max(minScore, AUX_SUBJECT_WIDE_MIN_SCORE) : minScore;
    const needMargin = auxSet.has(top.unitId) ? Math.max(minMargin, AUX_SUBJECT_WIDE_MIN_MARGIN) : minMargin;
    if (top.score < needScore || margin < needMargin) continue;
    attempts.push({ gold: p.goldUnitId, predicted: top.unitId, ok: top.unitId === p.goldUnitId });
  }

  const rawByPred = new Map<string, { tp: number; n: number }>();
  for (const a of attempts) {
    ensure(a.gold).predictedBeforeGate += 1;
    const slot = rawByPred.get(a.predicted) ?? { tp: 0, n: 0 };
    slot.n += 1;
    if (a.ok) slot.tp += 1;
    rawByPred.set(a.predicted, slot);
  }

  const unreliableUnits: ThresholdPoint["unreliableUnits"] = {};
  const auxiliaryAttraction: ThresholdPoint["auxiliaryAttraction"] = {};
  for (const [u, s] of rawByPred) {
    const precision = s.tp / s.n;
    const stat = ensure(u);
    stat.truePositive = s.tp;
    if (auxSet.has(u)) {
      // True positives are structurally impossible without gold support: report attraction, never call verified/unreliable.
      stat.precision = null;
      stat.gate = "provisional";
      auxiliaryAttraction[u] = { attractedGoldPredictions: s.n };
      continue;
    }
    stat.precision = round6(precision);
    if (s.n >= gatePolicy.minUnitPreds && precision < gatePolicy.dropUnitBelowPrecision) {
      stat.gate = "unreliable";
      unreliableUnits[u] = { truePositive: s.tp, predicted: s.n, precision: round6(precision) };
    } else {
      stat.gate =
        s.n >= gatePolicy.provisionalMinPreds && precision >= gatePolicy.provisionalMinPrecision
          ? "verified"
          : "provisional";
    }
  }

  let kept = 0;
  let correct = 0;
  for (const a of attempts) {
    if (unreliableUnits[a.predicted]) continue;
    kept += 1;
    ensure(a.predicted).kept += 1;
    if (a.ok) {
      correct += 1;
      ensure(a.gold).correct += 1;
    }
  }

  let recallSum = 0;
  for (const u of goldUnits) {
    const stat = ensure(u);
    stat.recall = stat.support ? round6(stat.correct / stat.support) : 0;
    recallSum += stat.recall;
  }
  const provisionalUnits = Object.entries(perUnit)
    .filter(([, s]) => s.gate === "provisional")
    .map(([u]) => u)
    .sort();
  const qualifyingKept = [...rawByPred.entries()].filter(
    ([u, s]) => !unreliableUnits[u] && !auxSet.has(u) && s.n >= gatePolicy.minUnitPreds
  );
  const minUnitPrecision = qualifyingKept.length
    ? round6(Math.min(...qualifyingKept.map(([, s]) => s.tp / s.n)))
    : null;

  return {
    minScore,
    minMargin,
    evaluated: preds.length,
    predictedBeforeGate: attempts.length,
    droppedUnreliable: attempts.length - kept,
    predicted: kept,
    abstained: preds.length - kept,
    coverage: preds.length ? round6(kept / preds.length) : 0,
    correct,
    accuracy: kept ? round6(correct / kept) : null,
    macroRecall: goldUnits.size ? round6(recallSum / goldUnits.size) : 0,
    minUnitPrecision,
    unreliableUnits,
    auxiliaryAttraction,
    provisionalUnits,
    perUnit,
  };
}

export type CalibrationResult = {
  policy: CalibrationPolicy;
  auxiliaryOnlyUnits: string[];
  targetMet: boolean;
  /** True when the chosen point sits on the policy `minScoreFloor` or lowest searched margin (0.02). */
  atGridBoundary: boolean;
  chosen: ThresholdPoint | null;
  grid: ThresholdPoint[];
  confusion: Array<{ gold: string; predicted: string; count: number }>;
};

/**
 * Grid search over (minScore, minMargin) with per-unit holdout gating at every point:
 * units with >= `minUnitPreds` predictions and precision < `dropUnitBelowPrecision` are
 * suppressed rather than allowed to fail silently or collapse whole-subject coverage.
 * Among points whose KEPT predictions reach `targetAccuracy`, maximize coverage (then
 * accuracy). If none reaches the target, choose highest kept accuracy with >= 15%
 * coverage and report `targetMet: false` so callers cap confidence at low.
 */
export function calibrateThresholds(
  preds: readonly HeldoutPrediction[],
  policy: CalibrationPolicy = DEFAULT_CALIBRATION_POLICY,
  { auxiliaryOnlyUnits = [] }: { auxiliaryOnlyUnits?: readonly string[] } = {}
): CalibrationResult {
  const scores = [policy.minScoreFloor, 0.06, 0.08, 0.1, 0.12, 0.15, 0.18, 0.22, 0.26, 0.3, 0.35, 0.4]
    .filter((s, i, arr) => s >= policy.minScoreFloor && arr.indexOf(s) === i);
  const margins = [0.02, 0.03, 0.05, 0.08, 0.12, 0.16, 0.2];
  const gatePolicy: GatePolicy = { ...policy, auxiliaryOnlyUnits };
  const grid: ThresholdPoint[] = [];
  for (const s of scores) {
    for (const m of margins) {
      grid.push(evaluateThreshold(preds, s, m, gatePolicy));
    }
  }
  const meets = (p: ThresholdPoint) =>
    p.predicted >= policy.minPredicted && (p.accuracy ?? 0) >= policy.targetAccuracy;
  const passing = grid.filter(meets);
  let chosen: ThresholdPoint | null = null;
  let targetMet = false;
  if (passing.length) {
    targetMet = true;
    passing.sort(
      (a, b) =>
        b.coverage - a.coverage ||
        (b.accuracy ?? 0) - (a.accuracy ?? 0) ||
        (b.minUnitPrecision ?? 0) - (a.minUnitPrecision ?? 0) ||
        a.minScore - b.minScore ||
        a.minMargin - b.minMargin
    );
    chosen = passing[0];
  } else {
    const minFallback = Math.min(policy.minPredicted, Math.ceil(preds.length * 0.15));
    const fallback = grid
      .filter((p) => p.predicted >= minFallback)
      .sort(
        (a, b) =>
          (b.accuracy ?? 0) - (a.accuracy ?? 0) ||
          (b.minUnitPrecision ?? -1) - (a.minUnitPrecision ?? -1) ||
          b.coverage - a.coverage ||
          b.minScore - a.minScore ||
          b.minMargin - a.minMargin
      );
    chosen =
      fallback[0] ??
      grid
        .slice()
        .sort(
          (a, b) =>
            b.predicted - a.predicted ||
            (b.accuracy ?? -1) - (a.accuracy ?? -1) ||
            b.droppedUnreliable - a.droppedUnreliable
        )[0] ??
      null;
  }

  const confusionMap = new Map<string, number>();
  if (chosen) {
    const auxSet = new Set(auxiliaryOnlyUnits);
    for (const p of preds) {
      const top = p.ranked[0];
      if (!top || chosen.unreliableUnits[top.unitId]) continue;
      const margin = p.ranked[1] ? top.score - p.ranked[1].score : top.score;
      const needScore = auxSet.has(top.unitId) ? Math.max(chosen.minScore, AUX_SUBJECT_WIDE_MIN_SCORE) : chosen.minScore;
      const needMargin = auxSet.has(top.unitId) ? Math.max(chosen.minMargin, AUX_SUBJECT_WIDE_MIN_MARGIN) : chosen.minMargin;
      if (top.score < needScore || margin < needMargin) continue;
      if (top.unitId === p.goldUnitId) continue;
      const key = `${p.goldUnitId}>${top.unitId}`;
      confusionMap.set(key, (confusionMap.get(key) ?? 0) + 1);
    }
  }
  const confusion = [...confusionMap.entries()]
    .map(([key, count]) => {
      const [gold, predictedUnit] = key.split(">");
      return { gold, predicted: predictedUnit, count };
    })
    .sort((a, b) => b.count - a.count || a.gold.localeCompare(b.gold) || a.predicted.localeCompare(b.predicted))
    .slice(0, 15);

  const atGridBoundary = Boolean(
    chosen && (chosen.minScore === policy.minScoreFloor || chosen.minMargin === margins[0])
  );
  return {
    policy,
    auxiliaryOnlyUnits: [...auxiliaryOnlyUnits].sort(),
    targetMet,
    atGridBoundary,
    chosen,
    grid,
    confusion,
  };
}
