// Pure, deterministic official-blueprint mock assembler (no bank or `@/` imports).
//
// Rules:
//   • Official section counts & clocks are declared as data, never inferred
//     from bank size.
//   • Same seed → byte-identical paper (reproducible review / tests); a fresh
//     seed per attempt reshuffles within every unit and rotates unit order.
//   • Deduped by stable key AND by normalized stem+sorted-options signature so
//     re-lettered twins can never both land on one paper.
//   • Unit spread: round-robin across every non-empty syllabus unit before any
//     unit is drawn a second time; within a unit, own-track items come before
//     shared items, each group shuffled by the seed.
//   • `strict: true` (default for official formats) throws MockSupplyError if
//     any section cannot meet its official count — never silently ship a short
//     paper under an "180 MCQ" label.

export type MockSectionSpec = { subject: string; count: number };

export type OfficialMockSpec = {
  id: string;
  title: string;
  shortName: string;
  minutes: number;
  /** Official rule for the real exam; scoring here is +1 correct, 0 otherwise. */
  negativeMarking: false;
  kind: "official-blueprint" | "sample" | "custom";
  provenance: string;
  sections: readonly MockSectionSpec[];
};

export const PMDC_MOCK_SPEC: OfficialMockSpec = {
  id: "pmdc-180",
  title: "PMDC MDCAT — Official Blueprint (180 MCQs)",
  shortName: "PMDC MDCAT · Official Blueprint",
  minutes: 210,
  negativeMarking: false,
  kind: "official-blueprint",
  provenance:
    "Official PMDC weighting and 3h 30m clock (MDCAT uses the PMDC-2025 syllabus; 2026 sitting held 20 Sep 2026). Assembled from original exam-style items in our MDCAT bank plus shared first-party HEC Pre-Medical items — not a past paper.",
  sections: [
    { subject: "Biology", count: 81 },
    { subject: "Chemistry", count: 45 },
    { subject: "Physics", count: 36 },
    { subject: "English", count: 9 },
    { subject: "Logical Reasoning", count: 9 },
  ],
};

export const NUMS_PAPER1_MOCK_SPEC: OfficialMockSpec = {
  id: "nums-150",
  title: "NUMS Paper-I — Official Blueprint (150 MCQs)",
  shortName: "NUMS Paper-I · Official Blueprint",
  minutes: 165,
  negativeMarking: false,
  kind: "official-blueprint",
  provenance:
    "Official NUMS-2026 Paper-I weighting and 2h 45m clock (55/40/40/15; pass 55% MBBS · 50% BDS). Assembled from shared first-party originals mapped to NUMS TOS areas — not a past paper. Paper-II (psychological) is not simulated here.",
  sections: [
    { subject: "Biology", count: 55 },
    { subject: "Chemistry", count: 40 },
    { subject: "Physics", count: 40 },
    { subject: "English", count: 15 },
  ],
};

/** Anonymous 10-item sampler on /practice/sample: every PMDC section ≥ 1 item, near official shares. */
export const PMDC_SAMPLE_SPEC: OfficialMockSpec = {
  id: "pmdc-sample-10",
  title: "PMDC Format Sample (10 MCQs)",
  shortName: "PMDC Format Sample",
  minutes: 12,
  negativeMarking: false,
  kind: "sample",
  provenance:
    "10 original exam-style items across all five PMDC sections (approximate blueprint shares, every section included), 12-minute suggested clock, no negative marking. Not a past paper.",
  sections: [
    { subject: "Biology", count: 4 },
    { subject: "Chemistry", count: 2 },
    { subject: "Physics", count: 2 },
    { subject: "English", count: 1 },
    { subject: "Logical Reasoning", count: 1 },
  ],
};

/** Legacy dashboard drills kept working on the bundled first-party pool — labelled custom, never official. */
export const CUSTOM_MOCK_SPECS: Record<"full" | "bio-heavy" | "quick", OfficialMockSpec> = {
  full: {
    id: "full",
    title: "Custom Mixed Drill (100 MCQs)",
    shortName: "Custom Mixed Drill",
    minutes: 100,
    negativeMarking: false,
    kind: "custom",
    provenance:
      "Custom practice split (34 Biology · 24 Chemistry · 30 Physics · 12 English, no Logical Reasoning). Not the official PMDC or NUMS pattern — choose an Official Blueprint card above for the real exam shape.",
    sections: [
      { subject: "Biology", count: 34 },
      { subject: "Chemistry", count: 24 },
      { subject: "Physics", count: 30 },
      { subject: "English", count: 12 },
    ],
  },
  "bio-heavy": {
    id: "bio-heavy",
    title: "Custom Biology Sprint (40 MCQs)",
    shortName: "Biology Sprint",
    minutes: 60,
    negativeMarking: false,
    kind: "custom",
    provenance: "Custom single-subject Biology drill spread across PMDC units — not an official exam section clock.",
    sections: [{ subject: "Biology", count: 40 }],
  },
  quick: {
    id: "quick",
    title: "Custom Mixed Quick Drill (25 MCQs)",
    shortName: "Mixed Quick Drill",
    minutes: 30,
    negativeMarking: false,
    kind: "custom",
    provenance: "Custom 25-item warm-up across Biology, Chemistry and Physics — not an official exam blueprint.",
    sections: [
      { subject: "Biology", count: 10 },
      { subject: "Chemistry", count: 8 },
      { subject: "Physics", count: 7 },
    ],
  },
};

export function specTotal(spec: Pick<OfficialMockSpec, "sections">): number {
  return spec.sections.reduce((n, s) => n + s.count, 0);
}

export function scoringRuleLabel(): string {
  return "+1 per correct answer · 0 for wrong or blank · no negative marking";
}

export function normalizeSeed(raw: string | null | undefined): string {
  const s = (raw ?? "").trim();
  return /^[A-Za-z0-9_-]{1,64}$/.test(s) ? s : "";
}

export function fnv1a(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mulberry32 PRNG driven by FNV-1a(seed) — deterministic in Node and browsers. */
export function seededRandom(seed: string): () => number {
  let a = fnv1a(seed) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function normalizeSectionSubject(subject: string): string {
  return /logical|reasoning/i.test(subject) ? "Logical Reasoning" : subject.trim();
}

const cleanText = (s: string | null | undefined): string =>
  (s ?? "").trim().toLowerCase().replace(/\s+/g, " ");

export type MockCandidate = {
  key: string;
  subject: string;
  unitId: string;
  own: boolean;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string | null;
  option_d: string | null;
  correct_answer: string;
};

export function isPlayableCandidate(q: MockCandidate): boolean {
  return Boolean(
    q.key.trim() &&
      q.question_text.trim() &&
      q.option_a.trim() &&
      q.option_b.trim() &&
      q.option_c?.trim() &&
      q.option_d?.trim() &&
      ["A", "B", "C", "D"].includes(q.correct_answer),
  );
}

/** Normalized stem + sorted option texts: catches re-lettered exact twins regardless of key letter. */
export function twinSignature(q: Pick<MockCandidate, "question_text" | "option_a" | "option_b" | "option_c" | "option_d">): string {
  const opts = [q.option_a, q.option_b, q.option_c, q.option_d].map(cleanText).sort();
  return `${cleanText(q.question_text)}|${opts.join("||")}`;
}

export type MockSectionReport = {
  subject: string;
  requested: number;
  served: number;
  unitsCovered: number;
  ownCount: number;
  sharedCount: number;
};

export class MockSupplyError extends Error {
  readonly shortfalls: MockSectionReport[];
  constructor(specId: string, shortfalls: MockSectionReport[]) {
    const detail = shortfalls.map((s) => `${s.subject} ${s.served}/${s.requested}`).join(", ");
    super(`Cannot assemble ${specId} at full official length: ${detail}.`);
    this.name = "MockSupplyError";
    this.shortfalls = shortfalls;
  }
}

export type AssembledMock<T extends MockCandidate> = {
  spec: OfficialMockSpec;
  seed: string;
  questions: T[];
  sections: MockSectionReport[];
  shortfalls: MockSectionReport[];
  collapsedTwins: number;
};

export function assembleOfficialPaper<T extends MockCandidate>(
  candidates: readonly T[],
  spec: OfficialMockSpec,
  options: { seed: string; strict?: boolean },
): AssembledMock<T> {
  const seed = normalizeSeed(options.seed) || "default-seed";
  const strict = options.strict ?? spec.kind === "official-blueprint";
  const rand = seededRandom(`${spec.id}|${seed}`);

  const wantedSubjects = new Set(spec.sections.map((s) => s.subject));
  const byKey = new Map<string, T>();
  const byTwin = new Set<string>();
  let collapsedTwins = 0;
  const pools = new Map<string, T[]>();
  for (const s of spec.sections) pools.set(s.subject, []);

  // Own-track rows are indexed first so if two rows are exact twins across banks,
  // the track's own copy is the one retained.
  const orderedInput = [...candidates].sort((a, b) => Number(b.own) - Number(a.own));
  for (const raw of orderedInput) {
    if (!isPlayableCandidate(raw)) continue;
    const subject = normalizeSectionSubject(raw.subject);
    if (!wantedSubjects.has(subject)) continue;
    const key = raw.key.trim();
    if (byKey.has(key)) continue;
    const sig = twinSignature(raw);
    if (byTwin.has(sig)) {
      collapsedTwins += 1;
      continue;
    }
    byKey.set(key, raw);
    byTwin.add(sig);
    pools.get(subject)!.push({ ...raw, key, subject });
  }

  const questions: T[] = [];
  const sections: MockSectionReport[] = [];
  for (const section of spec.sections) {
    const pool = pools.get(section.subject) ?? [];
    const units = new Map<string, T[]>();
    for (const q of pool) {
      const bucket = units.get(q.unitId) ?? [];
      bucket.push(q);
      units.set(q.unitId, bucket);
    }
    const unitIds = [...units.keys()].sort();
    // Seeded rotation of sorted units keeps unit order fair without letting a
    // single alphabetically-early chapter lead every paper.
    const rotation = unitIds.length > 0 ? Math.floor(rand() * unitIds.length) : 0;
    const unitOrder = unitIds.map((_, i) => unitIds[(i + rotation) % unitIds.length]);
    const queues = unitOrder.map((unitId) => {
      const bucket = units.get(unitId)!;
      const own = shuffle(bucket.filter((q) => q.own), rand);
      const shared = shuffle(bucket.filter((q) => !q.own), rand);
      return { unitId, items: [...own, ...shared] };
    });

    const picked: T[] = [];
    let progressed = true;
    while (picked.length < section.count && progressed) {
      progressed = false;
      for (const q of queues) {
        if (picked.length >= section.count) break;
        const item = q.items.shift();
        if (item) {
          picked.push(item);
          progressed = true;
        }
      }
    }
    const finalPicked = shuffle(picked, rand);
    questions.push(...finalPicked);
    sections.push({
      subject: section.subject,
      requested: section.count,
      served: finalPicked.length,
      unitsCovered: new Set(finalPicked.map((q) => q.unitId)).size,
      ownCount: finalPicked.filter((q) => q.own).length,
      sharedCount: finalPicked.filter((q) => !q.own).length,
    });
  }

  const shortfalls = sections.filter((s) => s.served < s.requested);
  if (strict && shortfalls.length > 0) throw new MockSupplyError(spec.id, shortfalls);
  return { spec, seed, questions, sections, shortfalls, collapsedTwins };
}
