// Read-only: extract the PM&DC 2025 curriculum units from the PDF text layer and diff them against the
// 47 repository-derived labels. Writes data/AUDIT-2026-11-29/17-syllabus-diff.md + syllabus-diff.json.
//
// Text is produced by:  pdftotext -enc UTF-8 data/MCQS/_reference/pmdc_mdcat_curriculum_2025.pdf \
//                          data/AUDIT-2026-11-29/syllabus-2025-raw.txt
// No question, bank or label is changed; the mapping table below is a reading aid, not an import.
import fs from 'fs';
import path from 'path';

const OUT = 'data/AUDIT-2026-11-29';
const RAW = path.join(OUT, 'syllabus-2025-raw.txt');
const repo = JSON.parse(fs.readFileSync(path.join(OUT, 'reconciliation.json'), 'utf8'));
const labels = repo.taxonomy.labels;

// ── 1. extract units ─────────────────────────────────────────────────────────
const pages = fs.readFileSync(RAW, 'utf8').split('\f');
const HEADS = /^\s*\d\.\s*(BIOLOGY|CHEMISTRY|PHYSICS|ENGLISH|LOGICAL REASONING)\s*$/i;
// a unit marker: "5-", "16.", or a number glued to the name ("16BIOTECHNOLOGY")
const MARK = /(?<!\d\.\s?)(?<!\d)(\d{1,2})\s*[-.)]\s*(?=[A-Z])|(?<!\d)(\d{1,2})(?=[A-Z]{5,})/g;
const OUTCOME = /^\s*\d{1,2}\.\d/;

const units = [];
let subject = null;
const pushUnit = (num, rawName, page) => {
  let s = rawName;
  const cut = s.search(/\s\d{1,2}\.\d/);
  if (cut > 0) s = s.slice(0, cut);
  // a unit name is uppercase; the first capitalised lowercase word starts the topic column
  const m = s.match(/^([^a-z]*)/);
  s = (m ? m[1] : s)
    .replace(/[^A-Za-z0-9 &/().,':-]/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    // a lone trailing capital is the first letter of the next (mixed-case) topic word
    .replace(/(\s[A-Z])+$/, '')
    .trim();
  if (s.length < 4 || !/[A-Z]{3,}/.test(s)) return;
  if (units.some((u) => u.subject === subject && u.num === num)) return;
  units.push({ subject, num, name: s, page, nameSource: 'text-layer' });
};

pages.forEach((page, pi) => {
  const lines = page.split(/\r?\n/);
  for (const l of lines) {
    const h = l.match(HEADS);
    if (h) subject = h[1].toUpperCase();
  }
  if (!subject) return;
  for (const line of lines) {
    if (HEADS.test(line)) continue;
    // the logical-reasoning page numbers its themes 5.1–5.6, which the outcome guard would eat
    if (subject === 'LOGICAL REASONING') {
      const m = [...line.matchAll(/(?:^|\s)5\.(\d)\s+([A-Z][A-Z0-9 &/().,':-]+?)(?=\s+5\.\d|\s*$)/g)];
      for (const x of m) pushUnit(Number(x[1]), x[2], pi + 1);
      continue;
    }
    if (OUTCOME.test(line)) continue;
    const marks = [...line.matchAll(MARK)];
    if (!marks.length) continue;
    marks.forEach((m, i) => {
      const from = m.index + m[0].length;
      const to = i + 1 < marks.length ? marks[i + 1].index : line.length;
      pushUnit(Number(m[1] ?? m[2]), line.slice(from, to), pi + 1);
    });
  }
});

// chemistry unit 4 has outcomes (4.x) but no name line survived the text layer
const chem4 = units.some((u) => u.subject === 'CHEMISTRY' && u.num === 4);
if (!chem4) {
  units.push({
    subject: 'CHEMISTRY',
    num: 4,
    name: '(name missing from the text layer)',
    page: 9,
    nameSource: 'inferred-from-outcomes',
    note: 'Outcomes 4.1–4.4 cover properties of liquids, hydrogen bonding and anomalous behaviour of water.',
  });
}
// typographic artefacts in the text layer, recorded rather than silently repaired
const FIX = [
  ['THERMODYNAMI CS', 'THERMODYNAMICS', 'letter-spacing artefact in the PDF text layer'],
  ['CHEMICAL EQULIBRUM', 'CHEMICAL EQUILIBRIUM', 'spelling in the PDF text layer'],
  ['CELL STRUCTURE', 'CELL STRUCTURE & FUNCTION', 'wrapped heading, second half on the next line'],
  ['BIOENERGETICS Respiration', 'BIOENERGETICS', 'first topic printed on the same line'],
  ['COORDINATION & CONTROL/ NERVOUS & CHEMICAL COORDINATION Neurons', 'COORDINATION & CONTROL / NERVOUS & CHEMICAL COORDINATION', 'first topic printed on the same line'],
];
for (const u of units) {
  for (const [prefix, to, why] of [
    ['BIOENERGETICS', 'BIOENERGETICS', 'first topic printed on the same line'],
    ['COORDINATION & CONTROL', 'COORDINATION & CONTROL / NERVOUS & CHEMICAL COORDINATION', 'first topic printed on the same line; slash restored'],
  ]) {
    if (u.name.startsWith(prefix) && u.name !== to) {
      u.nameRaw = u.name;
      u.name = to;
      u.note = [u.note, why].filter(Boolean).join(' · ');
      u.nameSource = 'text-layer, cleaned';
    }
  }
  for (const [from, to, why] of FIX) {
    if (u.name === from) {
      u.nameRaw = from;
      u.name = to;
      u.note = [u.note, why].filter(Boolean).join(' · ');
      u.nameSource = 'text-layer, cleaned';
    }
  }
}
units.sort((a, b) => (a.subject === b.subject ? a.num - b.num : a.subject.localeCompare(b.subject)));

// ── 2. the mapping table (human reading, recorded so it can be challenged) ───
// type: exact | alias | partial | probable | none
const MAP = {
  'BIOLOGY|1': ['Acellular Life', 'exact', ''],
  'BIOLOGY|2': ['Bioenergetics', 'exact', ''],
  'BIOLOGY|3': ['Biological Molecules', 'exact', ''],
  'BIOLOGY|4': ['Cell Biology', 'alias', 'the bank calls this chapter Cell Biology; the syllabus says Cell Structure & Function'],
  'BIOLOGY|5': ['Coordination and Control', 'exact', 'syllabus adds "Nervous & Chemical Coordination"'],
  'BIOLOGY|6': ['Enzymes', 'exact', ''],
  'BIOLOGY|7': ['Evolution', 'exact', ''],
  'BIOLOGY|8': ['Reproduction', 'exact', ''],
  'BIOLOGY|9': ['Support and Movement', 'exact', ''],
  'BIOLOGY|10': ['Inheritance', 'alias', 'the bank also carries Genetics for the same chapter'],
  'BIOLOGY|11': ['Body Fluids And Circulation', 'partial', 'bank label is the fuller name'],
  'BIOLOGY|12': [null, 'none', 'no immunity chapter exists in the banks'],
  'BIOLOGY|13': ['Respiration', 'exact', ''],
  'BIOLOGY|14': ['Digestion', 'exact', ''],
  'BIOLOGY|15': ['Homeostasis', 'exact', ''],
  'BIOLOGY|16': ['Biotechnology', 'exact', ''],
  'CHEMISTRY|1': ['Basic Concepts', 'alias', 'the bank splits the introductory unit into Basic Concepts'],
  'CHEMISTRY|2': ['Atomic Structure', 'exact', ''],
  'CHEMISTRY|3': [null, 'none', 'no gases chapter exists in the banks'],
  'CHEMISTRY|4': ['Liquids', 'probable', 'name inferred from outcomes 4.1–4.4; the bank label is Liquids'],
  'CHEMISTRY|5': [null, 'none', 'no solids chapter exists in the banks'],
  'CHEMISTRY|6': ['Chemical Equilibrium', 'exact', 'text layer spells it EQULIBRUM'],
  'CHEMISTRY|7': [null, 'none', 'reaction kinetics has no chapter of its own'],
  'CHEMISTRY|8': ['Chemical Energetics', 'alias', 'syllabus calls it Thermochemistry and Energetics of Chemical Reaction'],
  'CHEMISTRY|9': ['Electrochemistry', 'exact', ''],
  'CHEMISTRY|10': ['Chemical Bonding', 'exact', ''],
  'CHEMISTRY|11': ['s and p Block Elements', 'exact', 'case differs only'],
  'CHEMISTRY|12': [null, 'none', 'transition elements are folded into s and p Block Elements or Organic Chemistry at best; no dedicated chapter'],
  'CHEMISTRY|13': ['Organic Chemistry', 'partial', 'the bank has one Organic Chemistry chapter, not a fundamentals unit'],
  'CHEMISTRY|14': ['Hydrocarbons', 'exact', ''],
  'CHEMISTRY|15': ['Alkyl Halides', 'exact', ''],
  'CHEMISTRY|16': ['Alcohols And Phenols', 'exact', ''],
  'CHEMISTRY|17': ['Aldehydes And Ketones', 'exact', ''],
  'CHEMISTRY|18': ['Carboxylic Acids', 'exact', ''],
  'CHEMISTRY|19': [null, 'none', 'macromolecules has no chapter'],
  'CHEMISTRY|20': [null, 'none', 'industrial chemistry has no chapter'],
  'PHYSICS|1': [null, 'none', 'vectors and equilibrium has no chapter; Kinematics is a different unit'],
  'PHYSICS|2': ['Force And Motion', 'exact', ''],
  'PHYSICS|3': ['Work and Energy', 'exact', 'the label set carries both Work And Energy and Work and Energy'],
  'PHYSICS|4': ['Rotational And Circular Motion', 'exact', ''],
  'PHYSICS|5': ['Fluid Dynamics', 'exact', ''],
  'PHYSICS|6': ['Waves', 'exact', 'Oscillations and Waves is the same chapter under another name'],
  'PHYSICS|7': ['Heat and Thermodynamics', 'alias', 'syllabus says Thermodynamics'],
  'PHYSICS|8': [null, 'none', 'no electrostatics chapter'],
  'PHYSICS|9': ['Current Electricity', 'exact', ''],
  'PHYSICS|10': ['Electricity and Magnetism', 'probable', 'syllabus unit is Electromagnetism; the bank label is broader'],
  'PHYSICS|11': ['Electromagnetic Induction', 'exact', ''],
  'PHYSICS|12': [null, 'none', 'no alternating current chapter'],
  'PHYSICS|13': [null, 'none', 'no electronics chapter'],
  'PHYSICS|14': ['Modern Physics', 'alias', 'syllabus says Dawn of Modern Physics'],
  'PHYSICS|15': [null, 'none', 'no atomic spectra chapter'],
  'PHYSICS|16': [null, 'none', 'no nuclear physics chapter'],
  'ENGLISH|1': [null, 'none', 'banks carry question types (Synonyms, Analogies, Sentence Completion), not a reading-skills chapter'],
  'ENGLISH|2': [null, 'none', 'no grammar/lexis chapter'],
  'ENGLISH|3': [null, 'none', 'no writing-skills chapter'],
  'LOGICAL REASONING|1': [null, 'none', 'only the umbrella Logical Reasoning label exists'],
  'LOGICAL REASONING|2': [null, 'none', 'only the umbrella Logical Reasoning label exists'],
  'LOGICAL REASONING|3': [null, 'none', 'only the umbrella Logical Reasoning label exists'],
  'LOGICAL REASONING|4': [null, 'none', 'only the umbrella Logical Reasoning label exists'],
  'LOGICAL REASONING|5': [null, 'none', 'only the umbrella Logical Reasoning label exists'],
  'LOGICAL REASONING|6': [null, 'none', 'only the umbrella Logical Reasoning label exists'],
};
for (const u of units) {
  const m = MAP[`${u.subject}|${u.num}`];
  u.repoLabel = m ? m[0] : null;
  u.match = m ? m[1] : 'unmapped';
  u.why = m ? m[2] : 'no mapping row — extracted unit not reviewed';
}
const matched = units.filter((u) => u.repoLabel);
const targeted = new Set(matched.map((u) => u.repoLabel));
const extras = labels.filter((l) => !targeted.has(l));

// ── 3. row impact ────────────────────────────────────────────────────────────
const rows = [];
for (const f of fs.readdirSync('data/MCQS_FINAL/by_status')) {
  for (const q of JSON.parse(fs.readFileSync(`data/MCQS_FINAL/by_status/${f}`, 'utf8')).questions || []) {
    rows.push({ subject: q.subject, chapter: q.chapter, tier: f.replace('.json', '') });
  }
}
const missingUnits = units.filter((u) => !u.repoLabel);
const impact = {};
for (const u of missingUnits) {
  const sameSubject = rows.filter((r) => String(r.subject || '').toLowerCase() === u.subject.toLowerCase().replace(' logical reasoning', ' reasoning'));
  impact[`${u.subject} ${u.num}`] = {
    subjectRows: sameSubject.length,
    unplacedInSubject: sameSubject.filter((r) => !r.chapter).length,
  };
}

// ── 4. report ────────────────────────────────────────────────────────────────
const bySubject = new Map();
for (const u of units) {
  if (!bySubject.has(u.subject)) bySubject.set(u.subject, []);
  bySubject.get(u.subject).push(u);
}
const pct = (a, b) => ((a / (b || 1)) * 100).toFixed(0) + '%';
const lines = [
  '# PM&DC 2025 curriculum vs the 47 repository labels',
  '',
  `Extracted from \`data/MCQS/_reference/pmdc_mdcat_curriculum_2025.pdf\` (text layer, ${pages.length} pages) on ${new Date().toISOString().slice(0, 10)}. **Read-only** — nothing imported, no label changed.`,
  '',
  '## What the document contains',
  '',
  `**${units.length} units** across five subjects. The banking layer is matched against **${labels.length} repository labels**, which were derived from bank strings, not from this document.`,
  '',
  '| subject | units in the syllabus | matched to a repository label | missing from the banks |',
  '| --- | ---: | ---: | ---: |',
  ...[...bySubject.entries()].map(([s, list]) => {
    const m = list.filter((u) => u.repoLabel).length;
    return `| ${s} | ${list.length} | ${m} (${pct(m, list.length)}) | ${list.length - m} |`;
  }),
  `| **total** | **${units.length}** | **${matched.length}** (${pct(matched.length, units.length)}) | **${missingUnits.length}** |`,
  '',
  '## Syllabus units with no counterpart in the banks',
  '',
  '| # | subject | unit (as extracted) | evidence | unplaced rows in that subject / all rows |',
  '| ---: | --- | --- | --- | ---: |',
  ...missingUnits.map((u) => {
    const i = impact[`${u.subject} ${u.num}`] || {};
    return `| ${u.num} | ${u.subject} | ${u.name} | ${u.why} | ${i.unplacedInSubject ?? '—'} / ${i.subjectRows ?? '—'} |`;
  }),
  '',
  'The last column is a coarse signal only: rows in that subject whose chapter is empty today. It is **not** a claim that those rows belong to that unit.',
  '',
  '## Repository labels with no syllabus counterpart',
  '',
  `**${extras.length} of ${labels.length}** labels are not the destination of any syllabus unit. Grouped by why:`,
  '',
  '| label | reading |',
  '| --- | --- |',
  ...extras.map((l) => {
    const why = /measurement/i.test(l)
      ? 'legacy bank chapter, no syllabus unit of that name'
      : /kinematics|dynamics$/i.test(l)
        ? 'legacy bank chapter; the syllabus merges these into Vectors & Equilibrium / Force and Motion'
        : /oscillations and waves/i.test(l)
          ? 'second name for the Waves unit'
          : l === 'Work And Energy'
            ? 'case variant of the same chapter as "Work and Energy", which is the string the syllabus unit maps to'
            : /^genetics$/i.test(l)
              ? 'second name for the Inheritance unit'
              : /math|sat |general mathematics|entry-test/i.test(l)
                ? 'mathematics is not an MDCAT subject in this curriculum'
                : /synonym|analogies|sentence completion|mixed english/i.test(l)
                  ? 'English question type, not a syllabus chapter'
                  : /logical reasoning/i.test(l)
                    ? 'umbrella label; the syllabus breaks it into six themes'
                    : 'bank chapter the 2025 curriculum does not list'
    return `| ${l} | ${why} |`;
  }),
  '',
  '## Per-unit detail',
  '',
  ...['BIOLOGY', 'CHEMISTRY', 'PHYSICS', 'ENGLISH', 'LOGICAL REASONING'].flatMap((s) => [
    `### ${s}`,
    '',
    '| # | syllabus unit | repository label | match | note |',
    '| ---: | --- | --- | --- | --- |',
    ...(bySubject.get(s) || []).map(
      (u) => `| ${u.num} | ${u.name} | ${u.repoLabel || '**— none —**'} | ${u.match} | ${u.note || ''} |`
    ),
    '',
  ]),
  '## Uncertainty, stated',
  '',
  '- The text layer is not OCR, but it is a table: unit names sometimes share a line with their first topic, and one name (Chemistry 4) does not survive at all. That unit is listed with its name inferred from outcomes 4.1–4.4 and marked as such.',
  '- Two strings were cleaned rather than copied: `THERMODYNAMI CS` (letter-spacing) and `CHEMICAL EQULIBRUM` (spelling). The original is kept in `nameRaw`.',
  '- `partial` and `probable` matches are readings, not identities: Chemistry 13 (`Organic Chemistry`), Biology 11 (`Body Fluids And Circulation`), Physics 10 (`Electricity and Magnetism`) and Chemistry 4 (`Liquids`) could each be challenged.',
  '- The syllabus is the **2025** curriculum. PMDC 2027 is unpublished, so no claim here extends to it.',
];
fs.writeFileSync(path.join(OUT, '17-syllabus-diff.md'), lines.join('\n') + '\n');
fs.writeFileSync(
  path.join(OUT, 'syllabus-diff.json'),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      source: 'data/MCQS/_reference/pmdc_mdcat_curriculum_2025.pdf (text layer via pdftotext)',
      repoLabels: labels.length,
      units: units.map((u) => ({ subject: u.subject, num: u.num, name: u.name, nameRaw: u.nameRaw, page: u.page, nameSource: u.nameSource, repoLabel: u.repoLabel, match: u.match, note: u.note, why: u.why })),
      summary: { units: units.length, matched: matched.length, missing: missingUnits.length, extras: extras.length },
      extras,
      impact,
    },
    null,
    1
  )
);
console.log(
  JSON.stringify(
    {
      units: units.length,
      bySubject: Object.fromEntries([...bySubject].map(([s, l]) => [s, l.length])),
      matched: matched.length,
      missing: missingUnits.length,
      extras: extras.length,
      cleaned: units.filter((u) => u.nameRaw).length,
      inferred: units.filter((u) => u.nameSource === 'inferred-from-outcomes').length,
    },
    null,
    1
  )
);
