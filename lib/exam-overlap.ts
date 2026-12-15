/**
 * CROSS-EXAM OVERLAP SEAM — MDCAT (PMDC-2025) ↔ NUMS (2026 TOS) ↔ HEC BFAP Pre-Medical.
 *
 * Why one seam: students preparing for MDCAT, NUMS and HEC's Balochistan & ex-FATA
 * Pre-Medical scholarship paper study largely the same FSc science core, but each
 * body publishes its own chapter list and paper weights. Previously each surface
 * filtered whole banks by test name, which (a) hid shared science decks from BFAP,
 * (b) handed PMDC-only units (e.g. C-20 Industrial Chemistry, P-12 AC, LR) to NUMS,
 * and (c) gave NUMS/BFAP no chapter-wise union of eligible original items.
 *
 * Rules enforced here:
 *  - NUMS membership comes ONLY from data/question-bank/nums-2026-content-areas.json,
 *    transcribed from NUMS's official 2026 TOS (PDF page + SHA-256 recorded there).
 *  - BFAP Pre-Medical publishes subject counts (20 Bio · 11 Chem · 11 Phys · 26 Verbal ·
 *    32 Quant), NOT an official unit list: shared science originals are labelled
 *    `shared_fsc_core`, never "official BFAP unit".
 *  - Paper-specific aptitude sections never cross over (BFAP Quant stays BFAP;
 *    PMDC Logical Reasoning stays National MDCAT).
 *  - Nothing here mutates a bank row, answer key or stored topic label.
 */

import numsRegistry from "../data/question-bank/nums-2026-content-areas.json" with { type: "json" };
import { PMDC_UNITS } from "./pmdc-curriculum.ts";

export type ExamTrackId = "mdcat" | "nums" | "bfap";

export const EXAM_TRACK_IDS: readonly ExamTrackId[] = ["mdcat", "nums", "bfap"];

export type NumsRelation =
  | "exact_unit"
  | "umbrella_area"
  | "partial_objectives"
  | "fsc_only_no_pmdc_unit";

export type NumsContentArea = {
  id: string;
  subject: "Biology" | "Chemistry" | "Physics" | "English";
  order: number;
  title: string;
  pdf_page: number;
  pmdc_unit_ids: string[];
  partial_unit_ids?: string[];
  fsc_groupings?: string[];
  fsc_chapter_ids?: string[];
  relation: NumsRelation;
  note: string;
};

const RELATIONS = new Set<NumsRelation>([
  "exact_unit",
  "umbrella_area",
  "partial_objectives",
  "fsc_only_no_pmdc_unit",
]);
const NUMS_SUBJECTS = new Set(["Biology", "Chemistry", "Physics", "English"]);
const PMDC_UNIT_IDS = new Set(PMDC_UNITS.map((u) => u.id));

export const NUMS_CURRICULUM_VERSION = numsRegistry.curriculum_version;
export const NUMS_TOS_SOURCE = numsRegistry.source;
export const NUMS_PAPER = numsRegistry.paper;
export const NUMS_EXCLUDED_PMDC_UNITS = numsRegistry.excluded_pmdc_units;
export const NATIONAL_MDCAT_LR_THEMES: readonly { unit_id: string; title: string; pdf_page: number }[] =
  numsRegistry.national_mdcat_lr_themes;

export const NUMS_CONTENT_AREAS: readonly NumsContentArea[] = numsRegistry.areas.map((a) => {
  if (!NUMS_SUBJECTS.has(a.subject)) throw new Error(`NUMS crosswalk: bad subject ${a.subject}`);
  if (!RELATIONS.has(a.relation as NumsRelation)) {
    throw new Error(`NUMS crosswalk: bad relation ${a.relation}`);
  }
  for (const id of [...a.pmdc_unit_ids, ...(a.partial_unit_ids ?? [])]) {
    const unit = PMDC_UNITS.find((u) => u.id === id);
    if (!PMDC_UNIT_IDS.has(id) || !unit || unit.subject !== a.subject) {
      throw new Error(`NUMS crosswalk: ${a.id} references ${id} outside ${a.subject}`);
    }
  }
  return { ...a, subject: a.subject as NumsContentArea["subject"], relation: a.relation as NumsRelation };
});

const AREA_BY_UNIT = new Map<string, NumsContentArea[]>();
for (const area of NUMS_CONTENT_AREAS) {
  for (const id of [...area.pmdc_unit_ids, ...(area.partial_unit_ids ?? [])]) {
    const list = AREA_BY_UNIT.get(id) ?? [];
    list.push(area);
    AREA_BY_UNIT.set(id, list);
  }
}

/** NUMS-2026 areas covering a PMDC unit (empty when the unit is PMDC-only). */
export function numsAreasForUnit(unitId: string): readonly NumsContentArea[] {
  return AREA_BY_UNIT.get(unitId) ?? [];
}

export function numsAreasForSubject(subject: string): NumsContentArea[] {
  return NUMS_CONTENT_AREAS.filter((a) => a.subject === subject).sort((a, b) => a.order - b.order);
}

export type UnitOverlap = {
  mdcat: boolean;
  nums: boolean;
  /** Exact unit vs umbrella/partial vs not listed in NUMS 2026 TOS. */
  numsRelation: NumsRelation | "not_listed";
  /** BFAP Pre-Medical FSc science core (HEC publishes no unit list). */
  bfap: boolean;
};

/** Overlap membership for any PMDC unit; E/LR are never BFAP Quant/Verbal or NUMS LR. */
export function pmdcUnitOverlap(unitId: string): UnitOverlap {
  const unit = PMDC_UNITS.find((u) => u.id === unitId);
  const isScience =
    unit?.subject === "Biology" || unit?.subject === "Chemistry" || unit?.subject === "Physics";
  const areas = numsAreasForUnit(unitId);
  const primary = areas[0];
  return {
    mdcat: true,
    nums: areas.length > 0,
    numsRelation: primary?.relation ?? "not_listed",
    // BFAP Pre-Medical is an FSc Pre-Medical science test; English Verbal has its own HEC deck/bank.
    bfap: isScience,
  };
}

// ── Track & board-choice resolution ─────────────────────────────────────────

export type TrackChoice = {
  track: ExamTrackId;
  /** Canonical PrepTest id stored in the shared medical chooser. */
  prepTestId: string;
  /** PMDC board context (UHS, SZABMU, KMU ETEA, BUMHS, Shifa) sharing the national core. */
  boardLabel: string | null;
};

const BOARD_ALIASES: Record<string, string> = {
  uhs: "UHS (Punjab)",
  szabmu: "SZABMU (Federal / PIMS)",
  etea: "KMU ETEA / CAT (KPK & ex-FATA)",
  kmu: "KMU (KPK)",
  bumhs: "BUMHS (Balochistan)",
  balochistan: "BUMHS (Balochistan)",
  shifa: "Shifa (STMU)",
  duhs: "DUHS (Sindh)",
  sindh: "Sindh (DUHS / SIBA)",
};

/** Map any PrepTest id, ?college=, ?exam= or legacy ?bank=usat value to one track. */
export function resolveTrackChoice(
  raw: string | null | undefined,
  bankHint?: string | null,
): TrackChoice {
  if (bankHint?.trim().toLowerCase() === "usat") {
    return { track: "bfap", prepTestId: "HEC USAT-M", boardLabel: null };
  }
  const v = (raw ?? "").trim();
  const low = v.toLowerCase();
  if (!low) return { track: "mdcat", prepTestId: "MDCAT", boardLabel: null };
  if (low === "bfap" || low === "usat" || low.includes("hec") || low.includes("usat") || low.includes("bfap")) {
    return { track: "bfap", prepTestId: "HEC USAT-M", boardLabel: null };
  }
  if (low === "nums" || low.includes("nums")) {
    return { track: "nums", prepTestId: "NUMS", boardLabel: null };
  }
  for (const [alias, label] of Object.entries(BOARD_ALIASES)) {
    if (low === alias || low.startsWith(`${alias}-`) || low.includes(alias)) {
      const prepId =
        alias === "uhs" ? "UHS" : alias === "szabmu" ? "SZABMU" : alias === "etea" ? "ETEA" : alias === "shifa" ? "Shifa" : "MDCAT";
      return { track: "mdcat", prepTestId: prepId, boardLabel: label };
    }
  }
  return { track: "mdcat", prepTestId: "MDCAT", boardLabel: null };
}

// ── BFAP science topic → shared chapter rules ───────────────────────────────
//
// BFAP science rows carry fine FSc topic strings (e.g. "Photosynthesis — Light
// Reactions", "Bonding — Hybridisation"). Ordered rules map each topic to ONE
// PMDC unit, or to an explicit FSc-extra chapter when PMDC-2025 has no unit for
// it (Ecology, Solutions, Coordination/Analytical, Measurements/Gravitation).
// First matching rule wins; unmatched rows fall into an audited `fsc-unplaced`
// bucket so a count can never vanish silently.

export type BfapScienceRule = {
  target: string; // PMDC unit id (B-04) or fsc-extra id (fsc-bio-ecology)
  test: RegExp;
};

export const BFAP_FSC_EXTRA_CHAPTERS: Record<
  string,
  { subject: "Biology" | "Chemistry" | "Physics"; title: string; note: string }
> = {
  "fsc-bio-ecology": {
    subject: "Biology",
    title: "Ecosystem & Symbiosis (FSc)",
    note: "FSc ecology chapter tested in the BFAP bank; pre-2025 FSc grouping, not a standalone PMDC-2025 unit.",
  },
  "fsc-bio-diversity": {
    subject: "Biology",
    title: "Kingdoms & Animal Diversity (FSc)",
    note: "Fungi, Protista, plant and animal kingdoms — FSc diversity; NUMS lists animal diversity and Monera separately.",
  },
  "fsc-bio-monera": {
    subject: "Biology",
    title: "Prokaryotes — Kingdom Monera (FSc)",
    note: "Bacterial structure, plasmids and conjugation — matches NUMS Biology area 10; folded into broader FSc groupings under PMDC.",
  },
  "fsc-bio-plant-water": {
    subject: "Biology",
    title: "Plant Water Relations, Minerals & Hormones (FSc)",
    note: "Guttation, stomatal ions, mineral/chlorophyll nutrition and growth regulators in FSc plant physiology.",
  },
  "fsc-chem-solutions": {
    subject: "Chemistry",
    title: "Solutions & Colligative Properties (FSc)",
    note: "FSc solutions chapter (vapour pressure, colligative properties); not a standalone PMDC-2025 unit.",
  },
  "fsc-chem-inorganic": {
    subject: "Chemistry",
    title: "Coordination & Analytical Chemistry (FSc)",
    note: "Coordination compounds and analytical/inorganic methods in FSc beyond single PMDC-2025 units.",
  },
  "fsc-phy-measurements": {
    subject: "Physics",
    title: "Measurements, SI Units & Errors (FSc)",
    note: "FSc Measurements chapter: base/derived units, significant figures and uncertainties.",
  },
  "fsc-phy-mixed": {
    subject: "Physics",
    title: "Mixed & Applied Physics (FSc)",
    note: "Multi-topic FSc applications kept together rather than forced into one PMDC unit.",
  },
};

export const BFAP_SCIENCE_RULES: Record<"Biology" | "Chemistry" | "Physics", readonly BfapScienceRule[]> = {
  Biology: [
    { target: "fsc-bio-ecology", test: /ecosystem|symbiosis|ecolog/i },
    { target: "fsc-bio-plant-water", test: /plant hormone|chlorophyll mineral|mineral nutrition|stomata|plant physiology|guttation/i },
    { target: "B-02", test: /photosynth|light reaction|photolysis|bioenergetic|atp|calvin/i },
    { target: "B-06", test: /enzyme/i },
    { target: "B-10", test: /dna replication|genetic|mendelian|multiple alleles|crosses|inherit/i },
    { target: "B-04", test: /cell division|mitosis|meiosis|\bcell\b|cell biology|organelle|membrane/i },
    { target: "B-03", test: /biomolecule|biochem|nucleic acid|keto hexose|carbohydr|protein|lipid/i },
    { target: "B-12", test: /immune|immunity|antibod/i },
    { target: "B-11", test: /circulat|heart|transport — blood|\bblood\b|cardio/i },
    { target: "B-15", test: /excretion|nephron|loop of henle|homeostasis|osmoreg|kidney/i },
    { target: "B-05", test: /nervous|cranial|hormone|endocrine|coordination/i },
    { target: "B-13", test: /respiration|gaseous/i },
    { target: "B-08", test: /reproduction|embryolog|oogenesis|menstru/i },
    { target: "B-09", test: /support|movement|skeleton|muscle|joint/i },
    { target: "B-07", test: /evolution|lamarck|darwin/i },
    { target: "B-16", test: /biotech|recombinant|\bpcr\b/i },
    { target: "fsc-bio-monera", test: /bacteria|conjugation/i },
    { target: "B-01", test: /virus|retrovirus/i },
    { target: "fsc-bio-diversity", test: /kingdom|fungi|protist/i },
    { target: "B-14", test: /digest/i },
    { target: "B-05", test: /human physiolog|human systems/i },
  ],
  Chemistry: [
    { target: "fsc-chem-solutions", test: /solution|colligative/i },
    { target: "fsc-chem-inorganic", test: /coordination compound|analytical|inorganic/i },
    { target: "C-06", test: /equilibrium|acid|base|indicator|le chatelier/i },
    { target: "C-09", test: /electrochem|electroly|galvanic|cell potential/i },
    { target: "C-08", test: /energetic|thermochem|thermodynam|enthalp|calorim/i },
    { target: "C-07", test: /kinetic|rate of reaction|activation/i },
    { target: "C-02", test: /atomic|orbital|quantum|spectrum|rutherford|bohr/i },
    { target: "C-11", test: /periodic|periodicity|s-block|p-block|amphoteric/i },
    { target: "C-12", test: /transition|d-block/i },
    { target: "C-10", test: /bonding|hybridis|vsepr|molecular shapes|intermolecular/i },
    { target: "C-03", test: /\bgas|diffusion/i },
    { target: "C-04", test: /liquid/i },
    { target: "C-05", test: /\bsolid|states of matter|crystal/i },
    { target: "C-15", test: /alkyl halide|\bhalides?\b|haloalkane/i },
    { target: "C-18", test: /carboxyl|esterification|ester\b/i },
    { target: "C-16", test: /alcohol|phenol/i },
    { target: "C-17", test: /aldehyde|ketone|carbonyl/i },
    { target: "C-14", test: /alkane|alkene|alkyne|hydrocarbon|benzene|aromatic/i },
    { target: "C-19", test: /macromolecule|polymer/i },
    { target: "C-13", test: /organic|functional group|nomenclature|isomer|mechanism/i },
    { target: "C-01", test: /stoichiometr|mole|basic chemistry|empirical|avogadro/i },
  ],
  Physics: [
    { target: "fsc-phy-measurements", test: /measurement|\bunits?\b|significant|errors/i },
    { target: "P-12", test: /transformer|alternating|\bac\b|rms|reactance/i },
    { target: "P-11", test: /induction|faraday|lenz/i },
    { target: "P-10", test: /electromagnet|magnetic/i },
    { target: "P-09", test: /current electricity|resistor|galvanometer|ammeter|voltmeter|electrical instruments|electricity|ohm|kirchhoff/i },
    { target: "P-08", test: /electrostat|coulomb|capacit|electric field/i },
    { target: "P-13", test: /electronic|logic gate|rectif|diode|transistor|semiconductor/i },
    { target: "P-15", test: /atomic spectra|bohr|hydrogen spectrum/i },
    { target: "P-16", test: /nuclear|radioactiv|half-life|fission|fusion/i },
    { target: "P-14", test: /modern|photoelectric|quantum|relativ|de broglie/i },
    { target: "P-07", test: /thermo|heat|carnot|entropy|isotherm|adiabat/i },
    { target: "P-06", test: /wave|sound|optic|refraction|reflection|lens|doppler|interference|diffraction/i },
    { target: "P-04", test: /circular|rotational|angular|centripetal|moment of inertia/i },
    { target: "P-03", test: /work|energy|power/i },
    { target: "P-01", test: /vector|equilibrium|torque|couple/i },
    { target: "P-02", test: /kinemat|newton|projectile|mechanics|gravitation|friction|momentum|force/i },
  ],
};

/**
 * Stem-read overrides for BFAP rows whose broad stored `topic` label would misfile
 * them (e.g. "Modern Physics" holding nuclear binding energy, "Cell Biology"
 * holding allosteric enzyme inhibition). Every override below was checked against
 * the full bundled stem + explanation on 2026-12-10; stored bank labels stay intact.
 */
export const BFAP_SCIENCE_KEY_OVERRIDES: Readonly<Record<string, string>> = {
  "usat-el-b-003": "B-15", // ADH acting on DCT / collecting ducts (osmoregulation)
  "usat-el-b-015": "fsc-bio-plant-water", // K+ and stomatal aperture
  "usat-el-b-025": "B-01", // HIV targeting helper T cells (viral disease AIDS)
  "usat-el-b-034": "B-15", // earthworm nephridia
  "usat-el-b-035": "B-02", // C4 PEP carboxylation -> OAA
  "usat-el-c-003": "C-15", // SN1 reactivity of alkyl halides
  "usat-el-c-006": "C-18", // ester functional-group linkage
  "usat-el-c-022": "C-16", // dehydration of ethanol
  "usat-el-c-025": "C-16", // oxidation of ethanol with acidified KMnO4
  "usat-el-p-029": "P-16", // mass defect and nuclear binding energy
  "usat-el-p-030": "P-01", // unlike parallel forces form a couple
  "usat-hec3-301": "P-16", // nuclear reactor fission principle
  "usat-hec3-302": "fsc-phy-mixed", // resonance across radio/MRI/microwave vs fission
  "usat-hec3-312": "P-03", // F · d defines work
  "usat-hec3-402": "C-13", // paper chromatography of ink dyes (matches usat-el-c-015)
  "usat-hec3-408": "C-11", // amphoteric hydroxides of s/p-block elements
  "usat-hec3-412": "C-02", // discovery of positive (canal) rays
  "usat-hec3-420": "C-12", // oxidation state of Mn in KMnO4
  "usat-hec3-422": "C-11", // sodium in rock salt (Group 1)
  "usat-hec3-423": "C-12", // identifying a transition element
  "usat-hec3-424": "C-18", // adipic acid = hexanedioic acid
  "usat-hec3-502": "B-06", // non-competitive / allosteric enzyme inhibitor
  "usat-hec3-505": "B-10", // metacentric chromosome morphology
  "usat-hec3-514": "fsc-bio-plant-water", // guttation through hydathodes
  "usat-hec3-538": "B-01", // HIV / AIDS (viral disease)
  "usat-hec3-548": "fsc-bio-plant-water", // K+ and stomatal opening/closing
  // Batch-6 explicit FSc-only Monera labels: prevent earlier broad B-02/B-04 rules
  // from capturing bacterial photosynthesis or bacterial cell-wall items.
  "bfap-b6-monera-01": "fsc-bio-monera",
  "bfap-b6-monera-02": "fsc-bio-monera",
  "bfap-b6-monera-12": "fsc-bio-monera",
};

/** Resolve one BFAP science row to its shared chapter target (null = unplaced, audited). */
export function bfapScienceTarget(subject: string, topic: string, key?: string): string | null {
  if (key && BFAP_SCIENCE_KEY_OVERRIDES[key]) return BFAP_SCIENCE_KEY_OVERRIDES[key];
  const rules = BFAP_SCIENCE_RULES[subject as keyof typeof BFAP_SCIENCE_RULES];
  if (!rules) return null;
  return rules.find((r) => r.test.test(topic))?.target ?? null;
}

/** True when a stem discusses paper rules/branding rather than a transferable FSc concept. */
export function isExamMetaStem(text: string): boolean {
  return /\b(?:BFAP|USAT(?:-[A-Z])?|Batch-IV|HEC scholarship|according to the (?:pmdc|nums) syllabus)\b/i.test(text);
}
