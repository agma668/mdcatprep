#!/usr/bin/env node
/**
 * Builds data/question-bank/pmdc-2025-units.json (curriculum metadata + source-label dispositions ONLY).
 *
 * Write: node scripts/build-pmdc-2025-units.mjs
 * Check: node scripts/build-pmdc-2025-units.mjs --check   (fails if tracked registry drifts; writes nothing)
 *
 * Preservation boundary: never rewrites bank labels, question text, keys, or content/. Science unit
 * titles follow knowledge-base/notes/PMDC_2025_Syllabus_Map.md; English (3) & LR (6) counts follow
 * the 2026-11-29 PDF diff in scripts/syllabus-diff-2025.mjs, with verbatim Eng/LR headings held
 * pending PDF transcription rather than guessed. No per-unit weightage is asserted.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAP_PATH = path.join(ROOT, 'knowledge-base/notes/PMDC_2025_Syllabus_Map.md');
const OUT_PATH = path.join(ROOT, 'data/question-bank/pmdc-2025-units.json');
const mapMd = fs.readFileSync(MAP_PATH, 'utf8');
const sections = mapMd.split(/^## /gm).slice(1).map((chunk) => {
  const nl = chunk.indexOf('\n');
  const m = chunk.slice(0, nl).match(/^(Biology|Chemistry|Physics) — (\d+)% of the paper, (\d+) MCQs$/);
  return m ? [chunk, m[1], m[2], m[3], chunk.slice(nl + 1)] : null;
}).filter(Boolean);
const PREFIX = { Biology: 'B', Chemistry: 'C', Physics: 'P' };
const DISPLAY_TITLES = {
  'CELL STRUCTURE & FUNCTION': 'Cell Structure and Function',
  'COORDINATION & CONTROL/ NERVOUS & CHEMICAL COORDINATION': 'Coordination and Control',
  'SUPPORT & MOVEMENT': 'Support and Movement',
  'THERMOCHEMISTRY / ENERGETICS OF CHEMICAL REACTIONS': 'Thermochemistry',
  'S- AND P- BLOCK ELEMENTS': 's- and p-Block Elements',
};
const titleCase = (s) => {
  if (DISPLAY_TITLES[s]) return DISPLAY_TITLES[s];
  const lower = new Set(['of', 'and', 'the', 'in', 'to']);
  return s.toLowerCase().replace(/[a-z]+/g, (w, i) => (i > 0 && lower.has(w) ? w : w[0].toUpperCase() + w.slice(1)));
};

const notes = {
  'B-01': 'PMDC-2025 Biology u1; PDF topics column also spills AIDS/HIV text into u2.',
  'B-04': 'Official heading: CELL STRUCTURE & FUNCTION; runtime banks call it Cell Biology.',
  'B-05': 'Official heading adds Nervous & Chemical Coordination.',
  'B-09': 'PDF topics column spills Mendel’s laws into u9; inheritance items belong to B-10.',
  'B-15': 'PDF shares one table row with u16 Biotechnology; digestive-system text spills into u15.',
  'B-16': 'Shares unit 15’s printed table row; treated as its own examinable unit.',
  'C-04': 'Unit number 4 has no name in the PDF Unit column (jumps 3 -> 5); title inferred from outcomes 4.1–4.4 and liquid-state topics.',
  'C-06': 'PDF text layer spells EQULIBRUM; buffers, solubility product and common-ion effect sit here.',
  'C-08': 'Official heading: Thermochemistry / Energetics of Chemical Reactions; runtime calls it Chemical Energetics.',
  'C-12': 'Official notes title expands to Transition Elements and Coordination Chemistry.',
  'C-15': 'PDF text layer spells ALKYL HALIDES.',
  'C-16': 'Unit name spills into the Topics column in the PDF (…AND PHENOLS); restored.',
  'C-17': 'Unit name spills into the Topics column in the PDF (…KETONES); restored.',
  'P-01': 'PMDC-2025 folds basic displacement/velocity/acceleration graphs and projectile introduction into Vectors and Equilibrium; legacy FSc Measurements/Kinematics labels are separate.',
  'P-02': 'Covers Newton’s laws, momentum, collisions and projectile parameters; legacy FSc Dynamics is a separate bank label.',
  'P-06': 'Official heading is WAVES; topics include SHM, sound, superposition, stationary waves and organ pipes. Runtime calls it Waves or Oscillations and Waves.',
  'P-07': 'Official heading: THERMODYNAMICS; runtime calls it Heat and Thermodynamics.',
  'P-13': 'EM-waves text spills into u13’s PDF row; rectification and PN junction spill into u14. Do not file EM-spectrum or elasticity items under Electronics without item-level review.',
  'P-14': 'Official heading: Dawn of Modern Physics.',
};

const subjects = [];
const units = [];
for (const [, subj, pct, mcqs, body] of sections) {
  const list = [];
  for (const m of body.matchAll(/^\*\*(\d+)\.\s+([^*]+)\*\*\n([^\n]*)/gm)) {
    const num = Number(m[1]);
    const id = `${PREFIX[subj]}-${String(num).padStart(2, '0')}`;
    const rawOfficial = m[2].trim();
    const title = titleCase(rawOfficial);
    const entry = {
      id,
      subject: subj,
      unit: num,
      title,
      official_heading: rawOfficial,
      title_status: id === 'C-04' ? 'inferred_from_outcomes' : 'transcribed',
      notes_unit: num,
      note: notes[id] ?? 'Transcribed from PMDC_2025_Syllabus_Map.md; PDF topic-column spillover is not treated as a subtopic list.',
    };
    units.push(entry);
    list.push({ id, title });
  }
  subjects.push({
    subject: subj,
    slug: subj.toLowerCase(),
    paper_mcqs: Number(mcqs),
    paper_percent: Number(pct),
    official_unit_count: list.length,
    notes_slug: subj.toLowerCase(),
    umbrella_label: null,
  });
}

subjects.push(
  {
    subject: 'English',
    slug: 'english',
    paper_mcqs: 9,
    paper_percent: 5,
    official_unit_count: 3,
    notes_slug: 'english',
    umbrella_label: 'English',
  },
  {
    subject: 'Logical Reasoning',
    slug: 'logical-reasoning',
    paper_mcqs: 9,
    paper_percent: 5,
    official_unit_count: 6,
    notes_slug: null,
    umbrella_label: 'Logical Reasoning',
  },
);
for (const [subj, prefix, scopes] of [
  ['English', 'E', ['Reading skills', 'Grammar and lexis', 'Writing skills']],
  ['Logical Reasoning', 'LR', [
    'Logical Reasoning theme 5.1',
    'Logical Reasoning theme 5.2',
    'Logical Reasoning theme 5.3',
    'Logical Reasoning theme 5.4',
    'Logical Reasoning theme 5.5',
    'Logical Reasoning theme 5.6',
  ]],
]) {
  scopes.forEach((scope, i) => {
    units.push({
      id: `${prefix}-${String(i + 1).padStart(2, '0')}`,
      subject: subj,
      unit: i + 1,
      title: scope,
      official_heading: null,
      title_status: 'scope_only_pending_pdf_transcription',
      notes_unit: null,
      note: 'Unit count and numbering are recorded in scripts/syllabus-diff-2025.mjs (2026-11-29 PDF diff), but the verbatim PDF heading was not preserved in tracked files and data/papers/pmdc/2025-2026-curriculum.pdf is absent in this checkout. Do not present this scope label as a verbatim official heading.',
    });
  });
}

// Canonical label dispositions: [subject, canonical label, disposition, unit_id | null, candidate_unit_ids, confidence, runtime_title | null, evidence]
const L = [
  // Biology — official units
  ['Biology', 'Acellular Life', 'map', 'B-01', ['B-01'], 'high', 'Acellular Life', 'Exact PMDC-2025 Biology u1 match across KB, structured MD, runtime Topicals and deep notes.'],
  ['Biology', 'Bioenergetics', 'map', 'B-02', ['B-02'], 'high', 'Bioenergetics', 'Exact PMDC-2025 Biology u2 match (photosynthesis and cellular respiration).'],
  ['Biology', 'Biological Molecules', 'map', 'B-03', ['B-03'], 'high', 'Biological Molecules', 'Exact PMDC-2025 Biology u3 match.'],
  ['Biology', 'Cell Structure and Function', 'map', 'B-04', ['B-04'], 'high', 'Cell Biology', 'PMDC u4 official heading; KB and structured MD use this name, runtime uses Cell Biology / Cell Structure.'],
  ['Biology', 'Cell Biology', 'map', 'B-04', ['B-04'], 'high', 'Cell Biology', 'Runtime alias for PMDC u4 Cell Structure & Function; /topicals/biology/cell-structure 308-redirects here.'],
  ['Biology', 'Cell Structure', 'map', 'B-04', ['B-04'], 'high', 'Cell Biology', 'Short alias for PMDC u4 Cell Structure & Function (legacy redirect).'],
  ['Biology', 'Coordination and Control', 'map', 'B-05', ['B-05'], 'high', 'Coordination and Control', 'PMDC u5 (nervous & chemical coordination).'],
  ['Biology', 'Enzymes', 'map', 'B-06', ['B-06'], 'high', 'Enzymes', 'Exact PMDC-2025 Biology u6 match.'],
  ['Biology', 'Evolution', 'map', 'B-07', ['B-07'], 'high', 'Evolution', 'Exact PMDC-2025 Biology u7 match.'],
  ['Biology', 'Reproduction', 'map', 'B-08', ['B-08'], 'high', 'Reproduction', 'Exact PMDC-2025 Biology u8 match (human reproduction, menstrual cycle, STIs); plant reproduction items need item-level check when sourced from mixed plant sets.'],
  ['Biology', 'Support and Movement', 'map', 'B-09', ['B-09'], 'high', 'Support and Movement', 'Exact PMDC-2025 Biology u9 match; Mendelian items spilled into the PDF row belong to B-10.'],
  ['Biology', 'Inheritance', 'map', 'B-10', ['B-10'], 'high', 'Inheritance', 'Exact PMDC-2025 Biology u10 match.'],
  ['Biology', 'Genetics', 'map', 'B-10', ['B-10'], 'high', 'Inheritance', 'Runtime/textbook alias folded into Inheritance (PMDC u10) in lib/topicals.ts.'],
  ['Biology', 'Circulation', 'map', 'B-11', ['B-11'], 'high', 'Body Fluids and Circulation', 'Official PMDC u11 title; runtime Topicals uses Body Fluids and Circulation.'],
  ['Biology', 'Body Fluids and Circulation', 'map', 'B-11', ['B-11'], 'high', 'Body Fluids and Circulation', 'Fuller textbook title for PMDC u11 Circulation (heart, vessels, blood, lymph).'],
  ['Biology', 'Hemostasis', 'review', 'B-11', ['B-11'], 'medium', null, 'Clotting/coagulation sits within blood & circulation (PMDC u11), not a separate 2025 unit; verify item context before filing.'],
  ['Biology', 'Immunity', 'map', 'B-12', ['B-12'], 'high', 'Immunity', 'Exact PMDC-2025 Biology u12 match; present in KB/structured MD and deep notes, currently 0 public Topicals chapter rows.'],
  ['Biology', 'Respiration', 'review', 'B-13', ['B-13', 'B-02'], 'medium', 'Respiration', 'PMDC u13 covers the human respiratory system; gas-exchange/ventilation items map here, while aerobic/anaerobic cellular respiration belongs to B-02 Bioenergetics.'],
  ['Biology', 'Human Respiratory System', 'map', 'B-13', ['B-13'], 'high', 'Human Respiratory System', 'First-party-only disambiguation label restricted to PMDC u13 human ventilation, respiratory anatomy and gas exchange. Cellular respiration stays B-02; the legacy broad Respiration label remains review/medium and no existing row is promoted.'],
  ['Biology', 'Digestion', 'map', 'B-14', ['B-14'], 'high', 'Digestion', 'Exact PMDC-2025 Biology u14 match.'],
  ['Biology', 'Homeostasis', 'map', 'B-15', ['B-15'], 'high', 'Homeostasis', 'Exact PMDC-2025 Biology u15 match (kidney/osmoregulation, thermoregulation, excretion).'],
  ['Biology', 'Biotechnology', 'map', 'B-16', ['B-16'], 'high', 'Biotechnology', 'Exact PMDC-2025 Biology u16 match.'],
  // Biology — non-single-unit / legacy
  ['Biology', 'Ecology', 'legacy', null, [], 'high', 'Ecology', 'FSc Biology unit omitted from PMDC-2025’s 16 Biology units (confirmed by PMDC_2025_Syllabus_Map.md and the 2026-11-29 PDF diff). Kept visible as legacy, not labelled PMDC-2025.'],
  ['Biology', 'Plants', 'hold', null, ['B-02', 'B-08', 'B-09'], 'low', null, 'Mixed plant structure, transport, photosynthesis and reproduction; no PMDC-2025 Plants unit. Requires per-question placement.'],
  ['Biology', 'Plant Functions', 'hold', null, ['B-02', 'B-08', 'B-09'], 'low', null, 'Structured-MD heading for plant physiology; same mixed scope as KB plants-mcqs. Requires per-question placement.'],

  // Chemistry — official units
  ['Chemistry', 'Fundamental Concepts of Chemistry', 'map', 'C-01', ['C-01'], 'high', 'Basic Concepts', 'Official PMDC u1 title (moles, stoichiometry, limiting reactant, yield, solutions).'],
  ['Chemistry', 'Fundamental Concepts', 'map', 'C-01', ['C-01'], 'high', 'Basic Concepts', 'Short title used by deep notes for PMDC u1.'],
  ['Chemistry', 'Basic Concept', 'map', 'C-01', ['C-01'], 'high', 'Basic Concepts', 'KB/MDCAT_Practice_Questions singular label for PMDC u1.'],
  ['Chemistry', 'Basic Concepts', 'map', 'C-01', ['C-01'], 'high', 'Basic Concepts', 'Runtime/structured-MD label for PMDC u1; states-of-matter items inside broad pipeline rows may belong to C-03/C-04/C-05 on item review.'],
  ['Chemistry', 'Atomic Structure', 'map', 'C-02', ['C-02'], 'high', 'Atomic Structure', 'Exact PMDC-2025 Chemistry u2 match.'],
  ['Chemistry', 'Gases', 'map', 'C-03', ['C-03'], 'high', 'Gases', 'Exact PMDC-2025 Chemistry u3 match; in KB/structured MD/notes, currently no public Topicals chapter.'],
  ['Chemistry', 'Liquids', 'map', 'C-04', ['C-04'], 'high', 'Liquids', 'Single-candidate exact PMDC-2025 u4 mapping (only C-04): outcomes 4.1–4.4 cover evaporation, boiling point, vapour pressure, hydrogen bonding and anomalous water behaviour, and mdcat-chapter-crosswalk.json records Liquids as an exact PMDC 2025 unit. Unit title_status stays inferred_from_outcomes because the PDF Unit column omits 4.'],
  ['Chemistry', 'Solids', 'map', 'C-05', ['C-05'], 'high', 'Solids', 'Exact PMDC-2025 Chemistry u5 match (crystals, lattice energy); not Physics elasticity.'],
  ['Chemistry', 'Chemical Equilibrium', 'map', 'C-06', ['C-06'], 'high', 'Chemical Equilibrium', 'PMDC u6 (PDF text layer: EQULIBRUM), including Kc/Kp, Le Chatelier, buffers, Ksp and common ion.'],
  ['Chemistry', 'Reaction Kinetics', 'map', 'C-07', ['C-07'], 'high', 'Reaction Kinetics', 'Exact PMDC-2025 Chemistry u7 match; in KB/structured MD/notes, currently no public Topicals chapter.'],
  ['Chemistry', 'Thermochemistry', 'map', 'C-08', ['C-08'], 'high', 'Chemical Energetics', 'Official PMDC u8 title (Thermochemistry / Energetics of Chemical Reactions).'],
  ['Chemistry', 'Chemical Energetics', 'map', 'C-08', ['C-08'], 'high', 'Chemical Energetics', 'Runtime alias for PMDC u8 Thermochemistry.'],
  ['Chemistry', 'Electrochemistry', 'map', 'C-09', ['C-09'], 'high', 'Electrochemistry', 'Exact PMDC-2025 Chemistry u9 match.'],
  ['Chemistry', 'Chemical Bonding', 'map', 'C-10', ['C-10'], 'high', 'Chemical Bonding', 'Exact PMDC-2025 Chemistry u10 match.'],
  ['Chemistry', 's- and p-Block Elements', 'map', 'C-11', ['C-11'], 'high', 's and p Block Elements', 'PMDC u11 (s- and p-block); d-block items belong to C-12.'],
  ['Chemistry', 's and p Block Elements', 'map', 'C-11', ['C-11'], 'high', 's and p Block Elements', 'Punctuation/case variant of PMDC u11 used by KB and runtime.'],
  ['Chemistry', 'Transition Elements', 'map', 'C-12', ['C-12'], 'high', 'Transition Elements', 'PMDC u12 (Transition Elements and Coordination Chemistry in deep notes); no public Topicals chapter yet.'],
  ['Chemistry', 'Fundamental Principles of Organic Chemistry', 'map', 'C-13', ['C-13'], 'high', 'Organic Chemistry', 'Official PMDC u13 title (structure, classification, functional groups, nomenclature, isomerism).'],
  ['Chemistry', 'Organic Chemistry', 'review', 'C-13', ['C-13', 'C-14', 'C-15', 'C-16', 'C-17', 'C-18'], 'medium', 'Organic Chemistry', 'Broad runtime/pipeline bucket: fundamentals belong to C-13, but hydrocarbon/halide/oxygen-functional-group items need item-level routing to C-14…C-18.'],
  ['Chemistry', 'Chemistry of Hydrocarbons', 'map', 'C-14', ['C-14'], 'high', 'Hydrocarbons', 'Official PMDC u14 title.'],
  ['Chemistry', 'Hydrocarbons', 'map', 'C-14', ['C-14'], 'high', 'Hydrocarbons', 'Bank short title for PMDC u14 Chemistry of Hydrocarbons.'],
  ['Chemistry', 'Alkyl Halides', 'map', 'C-15', ['C-15'], 'high', 'Alkyl Halides', 'PMDC u15 (PDF text layer: ALKYL HALIDES).'],
  ['Chemistry', 'Alcohols and Phenols', 'map', 'C-16', ['C-16'], 'high', 'Alcohols and Phenols', 'Exact PMDC-2025 Chemistry u16 match (title-case And variant folded).'],
  ['Chemistry', 'Aldehydes and Ketones', 'map', 'C-17', ['C-17'], 'high', 'Aldehydes and Ketones', 'Exact PMDC-2025 Chemistry u17 match (title-case And variant folded).'],
  ['Chemistry', 'Carboxylic Acid', 'map', 'C-18', ['C-18'], 'high', 'Carboxylic Acids', 'KB singular label for PMDC u18 Carboxylic Acids.'],
  ['Chemistry', 'Carboxylic Acids', 'map', 'C-18', ['C-18'], 'high', 'Carboxylic Acids', 'Exact PMDC-2025 Chemistry u18 match; in KB/notes, currently no public Topicals chapter.'],
  ['Chemistry', 'Macromolecules', 'map', 'C-19', ['C-19'], 'high', 'Macromolecules', 'PMDC Chemistry u19 (polymers/proteins/enzymes as macromolecules in chemistry scope); distinguish from Biology B-03 by item context.'],
  ['Chemistry', 'Industrial Chemistry', 'map', 'C-20', ['C-20'], 'high', 'Industrial Chemistry', 'Exact PMDC-2025 Chemistry u20 match (biocatalysts, adhesives, dyes, polymers); Haber/process items in equilibrium sets need item context.'],
  // Chemistry — legacy / multi-unit
  ['Chemistry', 'Acids and Bases', 'review', 'C-06', ['C-06', 'C-01'], 'medium', 'Acids, Bases and Salts', 'Taxonomy leaf under legacy Acids, Bases and Salts; pH/buffers/hydrolysis belong to C-06, molarity/neutralisation stoichiometry to C-01.'],
  ['Chemistry', 'Acids, Bases and Salts', 'legacy', null, ['C-06', 'C-01'], 'high', 'Acids, Bases and Salts', 'Legacy FSc heading with no standalone PMDC-2025 unit; buffer/pH content is now inside C-06 Chemical Equilibrium and solution stoichiometry in C-01.'],
  ['Chemistry', 'States of Matter', 'legacy', null, ['C-03', 'C-04', 'C-05'], 'high', 'States of Matter', 'Legacy hand-written taxonomy chapter (gas laws, vapour pressure/boiling, phase changes, plasma); PMDC-2025 splits Gases (C-03), Liquids (C-04) and Solids (C-05), so no single unit is asserted.'],
  ['Chemistry', 'Hydrocarbons and Fuels', 'map', 'C-14', ['C-14'], 'medium', null, 'Taxonomy leaf under broad Organic Chemistry; hydrocarbon chemistry maps to C-14 (fuel/combustion energetics may touch C-08).'],

  // Physics — official units
  ['Physics', 'Vectors and Equilibrium', 'map', 'P-01', ['P-01'], 'high', 'Vectors and Equilibrium', 'Exact PMDC-2025 Physics u1 match; in taxonomy/notes, no public Topicals chapter yet.'],
  ['Physics', 'Force and Motion', 'review', 'P-02', ['P-02', 'P-01'], 'high', 'Force and Motion', 'PMDC u2; basic kinematics graphs/uniform acceleration also appear in P-01 in PMDC-2025, so pure kinematics items keep a P-01 secondary candidate.'],
  ['Physics', 'Force, Momentum and Collisions', 'map', 'P-02', ['P-02'], 'high', 'Force, Momentum and Collisions', 'First-party-only exact-unit authoring label for PMDC u2 Newton’s laws, linear momentum, impulse, explosive forces and collisions. It deliberately excludes pure P-01 kinematics; legacy Force and Motion stays review/high with its P-01 secondary candidate.'],
  ['Physics', 'Work and Energy', 'map', 'P-03', ['P-03'], 'high', 'Work and Energy', 'Exact PMDC-2025 Physics u3 match; Work And Energy (top-*) and Work and Energy (pipe-*) share one slug and are titled consistently.'],
  ['Physics', 'Rotational and Circular Motion', 'map', 'P-04', ['P-04'], 'high', 'Rotational and Circular Motion', 'Exact PMDC-2025 Physics u4 match (title-case And variant folded).'],
  ['Physics', 'Fluid Dynamics', 'map', 'P-05', ['P-05'], 'high', 'Fluid Dynamics', 'Exact PMDC-2025 Physics u5 match; static pressure/elasticity items in legacy sets need item context.'],
  ['Physics', 'Waves', 'map', 'P-06', ['P-06'], 'high', 'Waves', 'Official PMDC u6 title; includes SHM, sound, superposition and stationary waves.'],
  ['Physics', 'Waves and Oscillations', 'map', 'P-06', ['P-06'], 'high', 'Waves', 'Deep-notes ordering of PMDC u6.'],
  ['Physics', 'Oscillations and Waves', 'map', 'P-06', ['P-06'], 'high', 'Waves', 'Runtime/taxonomy alias folded into Waves (/topicals/physics/oscillations-and-waves 308-redirects to /topicals/physics/waves).'],
  ['Physics', 'Simple Harmonic Motion', 'map', 'P-06', ['P-06'], 'high', null, 'Hand-written Physics topic: SHM is explicitly inside PMDC u6 (PMDC_2025_Syllabus_Map.md u6).'],
  ['Physics', 'Thermodynamics', 'map', 'P-07', ['P-07'], 'high', 'Heat and Thermodynamics', 'Official PMDC u7 title.'],
  ['Physics', 'Heat and Thermodynamics', 'map', 'P-07', ['P-07'], 'high', 'Heat and Thermodynamics', 'Runtime/taxonomy alias for PMDC u7 Thermodynamics.'],
  ['Physics', 'Electrostatics', 'map', 'P-08', ['P-08'], 'high', 'Electrostatics', 'Exact PMDC-2025 Physics u8 match; in KB/structured MD/notes, no public Topicals chapter yet.'],
  ['Physics', 'Current Electricity', 'map', 'P-09', ['P-09'], 'high', 'Current Electricity', 'Exact PMDC-2025 Physics u9 match.'],
  ['Physics', 'Electromagnetism', 'map', 'P-10', ['P-10'], 'high', 'Electromagnetism', 'Exact PMDC-2025 Physics u10 match; in KB/structured MD/notes.'],
  ['Physics', 'Magnetism', 'map', 'P-10', ['P-10'], 'high', null, 'Taxonomy leaf under Electricity and Magnetism; maps to PMDC u10 Electromagnetism.'],
  ['Physics', 'Electromagnetic Induction', 'map', 'P-11', ['P-11'], 'high', 'Electromagnetic Induction', 'Exact PMDC-2025 Physics u11 match (Faraday, Lenz, transformers).'],
  ['Physics', 'Alternating Current', 'map', 'P-12', ['P-12'], 'high', 'Alternating Current', 'Exact PMDC-2025 Physics u12 match; AC/power-factor items currently sit inside Electromagnetic Induction in Topicals and need item-level split before creating a chapter.'],
  ['Physics', 'Electronics', 'map', 'P-13', ['P-13'], 'high', 'Electronics', 'Exact PMDC-2025 Physics u13 match (PN junction, rectification); not legacy elasticity Solid State.'],
  ['Physics', 'Dawn of Modern Physics', 'map', 'P-14', ['P-14'], 'high', 'Dawn of Modern Physics', 'Exact PMDC-2025 Physics u14 match.'],
  ['Physics', 'Atomic Spectra', 'map', 'P-15', ['P-15'], 'high', 'Atomic Spectra', 'Exact PMDC-2025 Physics u15 match; in KB/notes, no public Topicals chapter yet.'],
  ['Physics', 'Nuclear Physics', 'map', 'P-16', ['P-16'], 'high', 'Nuclear Physics', 'Exact PMDC-2025 Physics u16 match; in KB/structured MD/notes, no public Topicals chapter yet.'],
  // Physics — broad or legacy labels
  ['Physics', 'Electricity and Magnetism', 'review', 'P-10', ['P-08', 'P-09', 'P-10', 'P-11'], 'medium', 'Electricity and Magnetism', 'Broad pipeline/taxonomy bucket spanning Electrostatics (P-08), Current Electricity (P-09), Electromagnetism (P-10) and Induction (P-11); point-charge sample pipe-df23295a is electrostatics.'],
  ['Physics', 'Modern Physics', 'review', 'P-14', ['P-14', 'P-15', 'P-16'], 'medium', 'Modern Physics', 'Broad pipeline/taxonomy bucket spanning Dawn of Modern Physics (P-14), Atomic Spectra (P-15) and Nuclear Physics (P-16).'],
  ['Physics', 'Electromagnetic Waves', 'review', 'P-06', ['P-06', 'P-13'], 'medium', null, 'Hand-written Physics topic: spectrum/wave properties align with P-06 wave concepts; PDF spills EM waves into P-13 Electronics row. Needs item-level confirmation, not Electronics by default.'],
  ['Physics', 'Measurements', 'legacy', null, ['P-01'], 'high', 'Measurements', 'Legacy FSc chapter outside PMDC-2025’s 16 Physics units (2026-11-29 PDF diff); SI units/uncertainty support P-01 quantitative work.'],
  ['Physics', 'Measurement', 'legacy', null, ['P-01'], 'high', null, 'Hand-written taxonomy leaf under legacy Measurements.'],
  ['Physics', 'Kinematics', 'legacy', null, ['P-01', 'P-02'], 'high', null, 'Legacy FSc chapter; Topicals folds it into Force and Motion (308 redirect), while PMDC-2025 splits basic kinematics graphs across P-01 and projectile motion across P-01/P-02.'],
  ['Physics', 'Dynamics', 'legacy', null, ['P-02'], 'high', 'Dynamics', 'Legacy FSc chapter outside PMDC-2025’s 16 Physics units; Newton’s laws/momentum content corresponds to P-02 Force and Motion.'],
  ['Physics', 'Light and Optics', 'legacy', null, ['P-06'], 'high', 'Light and Optics', 'Legacy FSc chapter outside PMDC-2025’s 16 Physics units; interference/diffraction overlap wave optics adjacent to P-06.'],
  ['Physics', 'Physics of Solids', 'legacy', null, [], 'high', null, 'Legacy FSc elasticity chapter (Hooke’s law, stress/strain, Young’s modulus); no standalone PMDC-2025 unit.'],
  ['Physics', 'Physics of Solids (Elasticity — legacy)', 'legacy', null, [], 'high', null, 'Explicit navigator title for the legacy Solid State elasticity topic so it is never confused with P-13 Electronics or C-05 Solids.'],
  ['Physics', 'Solid State', 'legacy', null, [], 'high', null, 'Hand-written Physics topic samples are Hooke’s law, Young’s modulus, stress/strain and elastic limit (legacy FSc Physics of Solids — elasticity), NOT crystal lattices (C-05) or semiconductors (P-13). No direct PMDC-2025 unit.'],

  // English & Logical Reasoning — hand-written / NUMS-aligned leaves (exact 5.1–5.6 PDF headings pending)
  ['English', 'Vocabulary', 'review', 'E-02', ['E-02'], 'medium', null, 'Hand-written English topic (synonyms/antonyms/word meanings); aligns with PMDC English grammar & lexis scope (unit 2), exact PDF heading pending.'],
  ['English', 'Spelling', 'review', 'E-03', ['E-03', 'E-02'], 'medium', null, 'Hand-written English topic; orthography/word-choice sits between writing skills (E-03) and lexis (E-02). Generic stem reused across distinct option sets — never dedup on stem alone.'],
  ['English', 'Grammar', 'review', 'E-02', ['E-02'], 'medium', null, 'Hand-written English topic (tenses, agreement, articles, prepositions, punctuation); aligns with English unit 2 scope.'],
  ['English', 'Sentence Completion', 'review', 'E-02', ['E-02', 'E-03'], 'medium', null, 'Hand-written Sentence Skills leaf; spans grammar/lexis (E-02) and writing conventions (E-03).'],
  ['English', 'Comprehension', 'review', 'E-01', ['E-01'], 'medium', null, 'Hand-written Reading Comprehension leaf; aligns with English reading-skills unit 1 scope.'],
  ['English', 'Reading Comprehension', 'review', 'E-01', ['E-01'], 'medium', null, 'Taxonomy chapter holding Comprehension; aligns with English reading-skills unit 1 scope.'],
  ['English', 'Sentence Skills', 'review', 'E-02', ['E-02', 'E-03'], 'medium', null, 'Taxonomy chapter holding Sentence Completion; spans grammar/lexis (E-02) and writing conventions (E-03).'],
  ['Logical Reasoning', 'Logical Deduction', 'review', null, ['LR-01', 'LR-02', 'LR-03', 'LR-04', 'LR-05', 'LR-06'], 'low', null, 'NUMS Paper-I / hand-written LR leaf under Verbal Reasoning; PMDC-2025 has 6 themes (5.1–5.6) whose verbatim headings are not yet transcribed, so no single LR unit is asserted.'],
  ['Logical Reasoning', 'Cause and Effect', 'review', 'LR-06', ['LR-06'], 'medium', null, 'Verbatim NUMS-2026 TOS §6 National MDCAT theme 5.6 (LR-06 Cause and Effect, p. 33); PMDC-2025 verbatim 5.x PDF heading remains untranscribed, so registry keeps review/medium while lib/lr-themes.ts places original paired-statement causal items by this NUMS TOS title.'],
  ['Logical Reasoning', 'Letter Coding', 'review', null, ['LR-01', 'LR-02', 'LR-03', 'LR-04', 'LR-05', 'LR-06'], 'low', null, 'Coding/pattern leaf; exact PMDC 5.x theme pending PDF transcription.'],
  ['Logical Reasoning', 'Word Pattern', 'review', null, ['LR-01', 'LR-02', 'LR-03', 'LR-04', 'LR-05', 'LR-06'], 'low', null, 'Hand-written LR topic (codes, opposites, analogies); NUMS-style verbal patterns — exact PMDC 5.x theme pending PDF transcription.'],
  ['Logical Reasoning', 'Letter Series', 'review', null, ['LR-01', 'LR-02', 'LR-03', 'LR-04', 'LR-05', 'LR-06'], 'low', null, 'Series leaf under Non-Verbal Reasoning; exact PMDC 5.x theme pending PDF transcription.'],
  ['Logical Reasoning', 'Number Series', 'review', null, ['LR-01', 'LR-02', 'LR-03', 'LR-04', 'LR-05', 'LR-06'], 'low', null, 'Series leaf under Non-Verbal Reasoning; exact PMDC 5.x theme pending PDF transcription.'],
  ['Logical Reasoning', 'Direction Sense', 'review', null, ['LR-01', 'LR-02', 'LR-03', 'LR-04', 'LR-05', 'LR-06'], 'low', null, 'Spatial/analytical leaf; exact PMDC 5.x theme pending PDF transcription.'],
  ['Logical Reasoning', 'Blood Relations', 'review', null, ['LR-01', 'LR-02', 'LR-03', 'LR-04', 'LR-05', 'LR-06'], 'low', null, 'Analytical puzzle leaf; exact PMDC 5.x theme pending PDF transcription.'],
  ['Logical Reasoning', 'Clock and Calendar', 'review', null, ['LR-01', 'LR-02', 'LR-03', 'LR-04', 'LR-05', 'LR-06'], 'low', null, 'Hand-written NUMS-style quantitative/analytical puzzle topic; PMDC-2025 LR is critical-thinking themes (5.1–5.6), so held as review rather than forced into a theme.'],
  ['Logical Reasoning', 'Verbal Reasoning', 'review', null, ['LR-01', 'LR-02', 'LR-03', 'LR-04', 'LR-05', 'LR-06'], 'low', null, 'Taxonomy grouping chapter for deduction, cause/effect, coding and word patterns; exact PMDC 5.x theme pending PDF transcription.'],
  ['Logical Reasoning', 'Non-Verbal Reasoning', 'review', null, ['LR-01', 'LR-02', 'LR-03', 'LR-04', 'LR-05', 'LR-06'], 'low', null, 'Taxonomy grouping chapter for letter/number series and direction sense; exact PMDC 5.x theme pending PDF transcription.'],
  ['Logical Reasoning', 'Analytical Reasoning', 'review', null, ['LR-01', 'LR-02', 'LR-03', 'LR-04', 'LR-05', 'LR-06'], 'low', null, 'Umbrella analytical leaf; exact PMDC 5.x theme pending PDF transcription.'],
  ['Logical Reasoning', 'Critical Thinking', 'review', 'LR-01', ['LR-01'], 'medium', null, 'Verbatim NUMS-2026 TOS §6 National MDCAT theme 5.1 (LR-01 Critical Thinking, p. 31); PMDC-2025 verbatim 5.x PDF heading remains untranscribed, so registry keeps review/medium while lib/lr-themes.ts places original assumption/argument items by this NUMS TOS title.'],
  ['Logical Reasoning', 'Course of Action', 'review', 'LR-05', ['LR-05'], 'medium', null, 'Verbatim NUMS-2026 TOS §6 National MDCAT theme 5.5 (LR-05 Course of Action, p. 32); PMDC-2025 verbatim 5.x PDF heading remains untranscribed, so registry keeps review/medium while lib/lr-themes.ts places original statement/action items by this NUMS TOS title.'],
];

// Aliases normalized by normalizeChapterLabel in lib/pmdc-curriculum.ts:
// '&' -> 'and', '-mcqs' stripped, case folded, non-alphanumeric collapsed.
// Title-case 'And' headings from MDCAT_Practice_Questions.md normalize identically.
const labels = L.map(([subject, label, disposition, unit_id, candidate_unit_ids, confidence, runtime_title, evidence]) => ({
  subject,
  label,
  disposition,
  unit_id,
  candidate_unit_ids,
  confidence,
  runtime_title,
  evidence,
}));

const out = {
  schema_version: 1,
  curriculum_version: 'PMDC-2025',
  applies_to: ['MDCAT-2025', 'MDCAT-2026'],
  status: 'proposed_review_required',
  generated_note: 'Curriculum metadata and label dispositions only. No per-unit weightage is published by PM&DC, so none is asserted. Science unit titles follow knowledge-base/notes/PMDC_2025_Syllabus_Map.md and the 52-unit deep-notes order; English (3) and Logical Reasoning (6) counts follow scripts/syllabus-diff-2025.mjs (2026-11-29) with verbatim headings left untranscribed rather than guessed. Source labels in banks are never rewritten by this registry.',
  sources: [
    'knowledge-base/notes/PMDC_2025_Syllabus_Map.md',
    'scripts/syllabus-diff-2025.mjs (2026-11-29 PDF diff; 61 units: 16/20/16/3/6)',
    'data/question-bank/syllabus-versions.json',
    'data/question-bank/mdcat-chapter-crosswalk.json',
    'lib/mcat-biology-notes.ts / lib/mcat-chemistry-notes.ts / lib/mcat-physics-notes.ts (u1… unit order)',
    'https://pmdc.pk/Documents/Syllabus/Uniform%20Curriculum%20MDCAT-2025%20%20Final%20(26-05-2025).pdf',
    'https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20MDCAT-2026%20Date%20Announcement.pdf',
  ],
  paper: { total_mcqs: 180, duration_minutes: 210, negative_marking: false, per_unit_weightage_published: false },
  subjects,
  units,
  labels,
};
assert.equal(units.length, 61, 'Expected 16 + 20 + 16 + 3 + 6 = 61 PMDC-2025 units');
const serialized = JSON.stringify(out, null, 2) + '\n';
const checkOnly = process.argv.includes('--check');
if (checkOnly) {
  assert.ok(fs.existsSync(OUT_PATH), 'Missing data/question-bank/pmdc-2025-units.json');
  assert.equal(fs.readFileSync(OUT_PATH, 'utf8'), serialized, 'pmdc-2025-units.json drifted from scripts/build-pmdc-2025-units.mjs');
} else {
  fs.writeFileSync(OUT_PATH, serialized);
}
console.log(JSON.stringify({
  mode: checkOnly ? 'check_no_writes' : 'wrote_registry',
  units: units.length,
  bySubject: Object.fromEntries(subjects.map((s) => [s.subject, units.filter((u) => u.subject === s.subject).length])),
  labels: labels.length,
}));
