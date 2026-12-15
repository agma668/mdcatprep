import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
  PMDC_LABEL_MAPPINGS,
  PMDC_PAPER,
  PMDC_SUBJECTS,
  PMDC_UNITS,
  lookupPmdcLabel,
  notesHeadingId,
  notesHrefForUnit,
  pmdcSubject,
  pmdcUnit,
} from "./pmdc-curriculum.ts";
import { PUBLIC_NOTES_SUBJECTS } from "./public-notes.ts";
import {
  MDCAT_TAXONOMY,
  resolveTaxonomyChapter,
  singleLeafTopicForMapping,
  taxonomyChapterForTopic,
  taxonomyChapterPlacement,
} from "./mdcat-topics.ts";
import { MDCAT_QUESTIONS } from "./mdcat.ts";
import { TOPICALS_BANK } from "./topicals-bank.ts";
import { FOUNDER_BANK } from "./founder-bank.ts";
import { PIPELINE_BANK } from "./pipeline-bank.ts";
import {
  TOPICALS_BUNDLED_COUNT,
  TOPICALS_CHAPTER_COUNT,
  TOPICALS_EXCLUDED_COUNT,
  TOPICALS_EXPLANATION_COUNT,
  TOPICALS_KEYED_COUNT,
  TOPICALS_ROLLUP,
  TOPICALS_SET_COUNT,
  TOPICALS_RIGHTS_HELD_COUNT,
  TOPICALS_RIGHTS_HELD_BY_ORIGIN,
  TOPICALS_QUALITY_HELD_COUNT,
  partitionImportedTopicals,
  TOPICALS_SUBJECTS,
  TOPICALS_TOTAL,
  TOPICALS_VISIBLE_SUBJECTS,
  isSetChapter,
  isUnclassifiedBucket,
  resolveChapter,
  topicalChapter,
  topicalChapterForUnit,
  topicalOrigin,
  topicSlug,
} from "./topicals.ts";

const ALL_TOPICAL_ROWS = [...TOPICALS_BANK, ...FOUNDER_BANK, ...PIPELINE_BANK];

test("PMDC-2025 registry holds 61 units with verified subject weights and no invented per-unit weights", () => {
  assert.equal(PMDC_UNITS.length, 61);
  assert.equal(new Set(PMDC_UNITS.map((u) => u.id)).size, 61);
  assert.equal(PMDC_PAPER.total_mcqs, 180);
  assert.equal(PMDC_PAPER.duration_minutes, 210); // 3 h 30 min, not the separate UHS-2025 sitting clock
  assert.equal(PMDC_PAPER.per_unit_weightage_published, false);

  const expected: Record<string, { units: number; mcqs: number; pct: number }> = {
    Biology: { units: 16, mcqs: 81, pct: 45 },
    Chemistry: { units: 20, mcqs: 45, pct: 25 },
    Physics: { units: 16, mcqs: 36, pct: 20 },
    English: { units: 3, mcqs: 9, pct: 5 },
    "Logical Reasoning": { units: 6, mcqs: 9, pct: 5 },
  };
  assert.equal(
    PMDC_SUBJECTS.reduce((sum, s) => sum + s.paper_mcqs, 0),
    180
  );
  for (const [subject, want] of Object.entries(expected)) {
    const summary = PMDC_SUBJECTS.find((s) => s.subject === subject);
    assert.ok(summary, `Missing subject ${subject}`);
    assert.equal(summary.paper_mcqs, want.mcqs);
    assert.equal(summary.paper_percent, want.pct);
    assert.equal(summary.official_unit_count, want.units);
    const units = PMDC_UNITS.filter((u) => u.subject === subject);
    assert.equal(units.length, want.units);
    assert.deepEqual(
      units.map((u) => u.unit),
      Array.from({ length: want.units }, (_, i) => i + 1)
    );
    if (subject === "English" || subject === "Logical Reasoning") {
      for (const u of units) {
        assert.equal(u.title_status, "scope_only_pending_pdf_transcription");
        assert.equal(u.official_heading, null);
        assert.equal(u.notes_unit, null);
      }
    }
  }
  assert.equal(pmdcUnit("C-04")?.title_status, "inferred_from_outcomes");

  const unitIds = new Set(PMDC_UNITS.map((u) => u.id));
  for (const label of PMDC_LABEL_MAPPINGS) {
    if (label.unit_id) assert.ok(unitIds.has(label.unit_id), `${label.label} -> ${label.unit_id}`);
    for (const candidate of label.candidate_unit_ids) {
      assert.ok(unitIds.has(candidate), `${label.label} candidate ${candidate}`);
    }
    if (label.disposition === "legacy" || label.disposition === "hold") {
      assert.equal(label.unit_id, null, `${label.subject}|${label.label} must not assert one unit`);
    }
  }
});

test("public science notes render all 52 deep units and every science registry anchor matches a real section id", () => {
  const bySlug = new Map(PUBLIC_NOTES_SUBJECTS.map((s) => [s.slug, s]));
  assert.equal(bySlug.get("biology")?.deep.length, 16);
  assert.equal(bySlug.get("chemistry")?.deep.length, 20);
  assert.equal(bySlug.get("physics")?.deep.length, 16);

  const scienceUnits = PMDC_UNITS.filter((u) => u.notes_unit !== null);
  assert.equal(scienceUnits.length, 52);
  for (const unit of scienceUnits) {
    const href = notesHrefForUnit(unit.id);
    assert.ok(href, `Missing notes anchor for ${unit.id}`);
    const [pathname, hash] = href.split("#");
    const subjectSlug = pathname.replace("/notes/", "");
    const notes = bySlug.get(subjectSlug);
    assert.ok(notes, `Unknown notes route ${pathname}`);
    const section = notes.deep.find((s) => notesHeadingId(s.title) === hash);
    assert.ok(section, `${unit.id} anchor ${href} does not match any rendered heading`);
    assert.ok(section.title.startsWith(`u${unit.notes_unit} — `));
  }
});

test("every hand-written MDCAT question topic is reachable in MDCAT_TAXONOMY and mapped in the registry", () => {
  const taxTopics = new Set(
    Object.entries(MDCAT_TAXONOMY).flatMap(([subject, tax]) =>
      tax.chapters.flatMap((chapter) => chapter.topics.map((t) => `${subject}|${t.name}`))
    )
  );
  const orphanTopics = new Set<string>();
  for (const q of MDCAT_QUESTIONS) {
    if (!taxTopics.has(`${q.subject}|${q.topic}`)) orphanTopics.add(`${q.subject}|${q.topic}`);
    assert.ok(lookupPmdcLabel(q.subject, q.topic), `Unmapped question topic ${q.subject}|${q.topic}`);
  }
  assert.deepEqual([...orphanTopics], []);

  for (const [subject, tax] of Object.entries(MDCAT_TAXONOMY)) {
    for (const chapter of tax.chapters) {
      assert.ok(lookupPmdcLabel(subject, chapter.name), `Unmapped taxonomy chapter ${subject}|${chapter.name}`);
      for (const topic of chapter.topics) {
        assert.ok(lookupPmdcLabel(subject, topic.name), `Unmapped taxonomy leaf ${subject}|${topic.name}`);
      }
    }
  }

  // Legacy FSc elasticity must never be filed as PMDC semiconductors or crystal lattices.
  const solidState = lookupPmdcLabel("Physics", "Solid State");
  assert.equal(solidState?.disposition, "legacy");
  assert.equal(solidState?.unit_id, null);
  assert.equal(lookupPmdcLabel("Physics", "Simple Harmonic Motion")?.unit_id, "P-06");
  assert.equal(lookupPmdcLabel("English", "Spelling")?.disposition, "review");
  assert.equal(lookupPmdcLabel("Logical Reasoning", "Clock and Calendar")?.disposition, "review");
  assert.equal(lookupPmdcLabel("Logical Reasoning", "Cause and Effect")?.unit_id, "LR-06");
  assert.equal(lookupPmdcLabel("Logical Reasoning", "Cause and Effect")?.confidence, "medium");
});

test("Nov-28 chapter crosswalk and notes directories stay covered by the canonical registry", () => {
  const crosswalk = JSON.parse(
    readFileSync(new URL("../data/question-bank/mdcat-chapter-crosswalk.json", import.meta.url), "utf8")
  ) as { subjects: Record<string, [string, string | null, string, string][]> };
  for (const [subject, rows] of Object.entries(crosswalk.subjects)) {
    for (const [sourceLabel, candidateLabel, status] of rows) {
      const mapped = lookupPmdcLabel(subject, sourceLabel);
      assert.ok(mapped, `Crosswalk source missing: ${subject}|${sourceLabel}`);
      if (status === "map") assert.equal(mapped.disposition, "map", `${subject}|${sourceLabel}`);
      if (status === "hold") assert.equal(mapped.disposition, "hold", `${subject}|${sourceLabel}`);
      if (candidateLabel) {
        assert.ok(lookupPmdcLabel(subject, candidateLabel), `Crosswalk target missing: ${subject}|${candidateLabel}`);
      }
    }
  }

  for (const subject of ["biology", "chemistry", "physics"]) {
    const slugs = readdirSync(new URL(`../content/mdcat/notes/${subject}/`, import.meta.url));
    const unitSlugs = new Set(
      PMDC_UNITS.filter((u) => u.subject.toLowerCase() === subject).flatMap((u) => [
        topicSlug(u.title),
        u.id === "B-11" ? "circulation" : "",
        u.id === "C-01" ? "fundamental-concepts" : "",
        u.id === "C-12" ? "transition-elements-and-coordination-chemistry" : "",
        u.id === "C-17" ? "aldehydes-ketones" : "",
        u.id === "P-01" ? "vectors-equilibrium" : "",
        u.id === "P-02" ? "force-motion" : "",
        u.id === "P-03" ? "work-energy" : "",
        u.id === "P-04" ? "rotational-circular-motion" : "",
        u.id === "P-06" ? "waves-oscillations" : "",
      ])
    );
    for (const slug of slugs) {
      assert.ok(unitSlugs.has(slug), `Notes file slug ${subject}/${slug} has no PMDC-2025 unit`);
    }
  }
});

test("topicals seam accounts for every bundled row once, preserves all URLs, and classifies provenance exactly", () => {
  assert.equal(TOPICALS_BUNDLED_COUNT, ALL_TOPICAL_ROWS.length);
  const classifiedRows = ALL_TOPICAL_ROWS.filter((q) => !isUnclassifiedBucket(q.chapter));
  const publicRows = partitionImportedTopicals().publicRows;
  assert.equal(TOPICALS_TOTAL, publicRows.length);
  assert.equal(TOPICALS_EXCLUDED_COUNT, ALL_TOPICAL_ROWS.length - classifiedRows.length);
  assert.equal(
    TOPICALS_TOTAL + TOPICALS_RIGHTS_HELD_COUNT + TOPICALS_QUALITY_HELD_COUNT + TOPICALS_EXCLUDED_COUNT,
    ALL_TOPICAL_ROWS.length,
  );
  assert.equal(TOPICALS_TOTAL + TOPICALS_RIGHTS_HELD_COUNT + TOPICALS_QUALITY_HELD_COUNT, classifiedRows.length);
  assert.equal(
    Object.values(TOPICALS_RIGHTS_HELD_BY_ORIGIN).reduce((n, c) => n + (c ?? 0), 0),
    TOPICALS_RIGHTS_HELD_COUNT,
  );
  assert.equal(TOPICALS_KEYED_COUNT, publicRows.filter((q) => q.correct_answer !== null).length);
  assert.equal(
    TOPICALS_EXPLANATION_COUNT,
    publicRows.filter((q) => q.explanation && q.explanation.trim()).length
  );

  const otherOrigins = ALL_TOPICAL_ROWS.filter((q) => topicalOrigin(q.source) === "other");
  assert.deepEqual(
    otherOrigins.map((q) => q.source).slice(0, 5),
    []
  );
  const classifiedMcqUniverse = classifiedRows.filter((q) => /^MCQ Universe\b/.test(q.source)).length;
  assert.ok(classifiedMcqUniverse > 1000);
  assert.equal(TOPICALS_ROLLUP.origins["mcq-universe"], undefined); // quarantined, never public
  assert.equal(TOPICALS_RIGHTS_HELD_BY_ORIGIN["mcq-universe"], classifiedMcqUniverse);

  const seenPublicKeys = new Set<string>();
  const paths = new Set<string>();
  let chapterTotal = 0;
  let setTotal = 0;
  for (const s of TOPICALS_SUBJECTS) {
    assert.equal(
      s.chapters.reduce((n, c) => n + c.count, 0) + s.sets.reduce((n, c) => n + c.count, 0),
      s.count
    );
    if (s.count > 0) {
      assert.ok(TOPICALS_VISIBLE_SUBJECTS.includes(s));
      const unitNumbers = s.pmdcChapters.map((c) => c.unitNumber ?? -1);
      assert.deepEqual(unitNumbers, [...unitNumbers].sort((a, b) => a - b));
    }
    for (const c of [...s.chapters, ...s.sets]) {
      const path = `/topicals/${s.slug}/${c.slug}`;
      assert.ok(!paths.has(path), `Duplicate route ${path}`);
      paths.add(path);
      assert.ok(!c.title.includes(" And "), `Non-canonical title casing: ${c.title}`);
      const resolved = topicalChapter(s.slug, c.slug);
      assert.ok(resolved, `Route does not resolve: ${path}`);
      assert.equal(resolved.questions.length, c.count);
      assert.equal(
        c.keyedCount + (c.count - c.keyedCount),
        c.count
      );
      if (c.curriculumStatus !== "set") {
        chapterTotal += c.count;
        assert.ok(c.mappingDisposition, `Missing disposition on ${path}`);
        if (c.curriculumStatus === "legacy") {
          assert.equal(c.unitId, null);
          assert.equal(c.notesHref, null);
        }
      } else {
        setTotal += c.count;
      }
      for (const q of resolved.questions) {
        assert.ok(!seenPublicKeys.has(q.key), `Public row served twice: ${q.key}`);
        seenPublicKeys.add(q.key);
      }
    }
  }
  assert.equal(chapterTotal + setTotal, TOPICALS_TOTAL);
  assert.equal(seenPublicKeys.size, publicRows.length);
  assert.equal(TOPICALS_CHAPTER_COUNT + TOPICALS_SET_COUNT, paths.size);

  // Alias folding is preserved for any future cleared row; under the 2026-12-11 rights hold,
  // third-party Work and Energy rows stay quarantined rather than served from top-/pipe- banks.
  assert.equal(resolveChapter("Biology", "Genetics"), "Inheritance");
  assert.equal(resolveChapter("Physics", "Work and Energy"), "Work and Energy");
  for (const subj of TOPICALS_SUBJECTS) for (const ch of subj.chapters) assert.ok(!ch.title.includes(" And "));
  const rawWorkRows = classifiedRows.filter(
    (q) => q.subject === "Physics" && /^work and energy$/i.test(resolveChapter(q.subject, q.chapter))
  );
  assert.ok(rawWorkRows.some((q) => q.key.startsWith("top-")));
  assert.ok(rawWorkRows.some((q) => q.key.startsWith("pipe-")));
  if (rawWorkRows.every((q) => topicalOrigin(q.source) !== "hec-usat")) {
    assert.equal(topicalChapter("physics", "work-and-energy"), null);
  }

  // Sets remain sets, never chapters.
  for (const s of TOPICALS_SUBJECTS) {
    for (const set of s.sets) assert.ok(isSetChapter(set.title));
  }

  // Only HEC official sample placements survive the public-rights gate today.
  const exactLink = topicalChapterForUnit("biology", "B-02");
  assert.equal(exactLink?.exact, true);
  assert.equal(exactLink?.chapter.slug, "bioenergetics");
  assert.equal(topicalChapterForUnit("biology", "B-03"), null);
  assert.equal(topicalChapterForUnit("biology", "B-13"), null);
  assert.equal(topicalChapterForUnit("biology", "B-12"), null);
  assert.equal(topicalChapterForUnit("chemistry", "C-04"), null); // Liquids was third-party supply
});

test("topicals unit map lists every official science unit in order without calling broad or notes-only units covered drills", () => {
  // Post-hold (2026-12-11) public drill coverage: only 8 text-placed official HEC sample items remain public.
  const expected: Record<string, { exact: number; broad: number; notes: number; broadIds: string[]; notesIds: string[] }> = {
    biology: {
      exact: 1, broad: 0, notes: 15,
      broadIds: [],
      notesIds: ["B-01", "B-03", "B-04", "B-05", "B-06", "B-07", "B-08", "B-09", "B-10", "B-11", "B-12", "B-13", "B-14", "B-15", "B-16"],
    },
    chemistry: {
      exact: 1, broad: 0, notes: 19,
      broadIds: [],
      notesIds: ["C-01", "C-02", "C-03", "C-04", "C-05", "C-06", "C-07", "C-08", "C-09", "C-11", "C-12", "C-13", "C-14", "C-15", "C-16", "C-17", "C-18", "C-19", "C-20"],
    },
    physics: {
      exact: 1, broad: 2, notes: 13,
      broadIds: ["P-02", "P-10"],
      notesIds: ["P-01", "P-03", "P-04", "P-05", "P-06", "P-08", "P-09", "P-11", "P-12", "P-13", "P-14", "P-15", "P-16"],
    },
  };
  for (const [slug, want] of Object.entries(expected)) {
    const s = TOPICALS_SUBJECTS.find((x) => x.slug === slug);
    assert.ok(s, `Missing subject ${slug}`);
    const official = PMDC_UNITS.filter((u) => u.subject.toLowerCase() === slug);
    assert.deepEqual(s.unitCoverage.map((u) => u.unit.id), official.map((u) => u.id));
    const byStatus = (status: string) => s.unitCoverage.filter((u) => u.status === status);
    assert.equal(byStatus("exact").length, want.exact, `${slug} exact`);
    assert.equal(byStatus("broad").length, want.broad, `${slug} broad`);
    assert.equal(byStatus("notes_only").length, want.notes, `${slug} notes_only`);
    assert.deepEqual(s.broadOnlyUnits.map((u) => u.unit.id), want.broadIds);
    assert.deepEqual(s.notesOnlyUnits.map((u) => u.unit.id), want.notesIds);
    assert.equal(want.exact + want.broad + want.notes, official.length);
    for (const entry of s.unitCoverage) {
      assert.ok(entry.notesHref, `${entry.unit.id} needs a deep-notes anchor`);
      if (entry.status === "exact") {
        assert.ok(entry.exactChapter && entry.exactChapter.count > 0);
        assert.equal(entry.exactChapter.curriculumStatus, "pmdc-2025");
        assert.equal(entry.broadChapter, null);
      } else if (entry.status === "broad") {
        assert.equal(entry.exactChapter, null);
        assert.equal(entry.broadChapter?.curriculumStatus, "review");
      } else {
        assert.equal(entry.exactChapter, null);
        assert.equal(entry.broadChapter, null);
      }
    }
  }
  // English scope-only units are never presented as verified unit drills.
  const english = TOPICALS_SUBJECTS.find((s) => s.slug === "english");
  assert.deepEqual(english?.unitCoverage.map((u) => u.status), ["scope_only", "scope_only", "scope_only"]);
});

test("taxonomy chapters, crosswalk targets and single-leaf topic inference agree on one unit seam", () => {
  // No navigator chapter may silently downgrade its own single-unit claim or contradict the registry.
  const singleUnitBySubject = new Map<string, Map<string, string>>();
  const leafOwners = new Map<string, string[]>();
  for (const [subject, tax] of Object.entries(MDCAT_TAXONOMY)) {
    const unitsSeen = new Map<string, string>();
    singleUnitBySubject.set(subject, unitsSeen);
    for (const chapter of tax.chapters) {
      const placed = taxonomyChapterPlacement(subject, chapter);
      // Combined Organic Chemistry legitimately holds a C-14 leaf; it never claimed pmdc-2025.
      assert.ok(
        !placed.issues.some((i) => i.includes("downgraded") || i.includes("disagrees") || i.includes("missing") || i.includes("unknown")),
        `${subject}|${chapter.name} placement conflict: ${placed.issues.join(", ")}`
      );
      if (placed.status === "pmdc-2025" && placed.unit) {
        assert.equal(placed.issues.length, 0, `${subject}|${chapter.name}`);
        assert.ok(!unitsSeen.has(placed.unit.id), `Duplicate single-unit tile ${subject}|${placed.unit.id}`);
        unitsSeen.set(placed.unit.id, chapter.name);
      }
      for (const topic of chapter.topics) {
        const key = `${subject}|${topic.name}`;
        leafOwners.set(key, [...(leafOwners.get(key) ?? []), chapter.name]);
      }
    }
  }

  // Every hand-written question topic is owned by exactly one chapter, so TopicDrill counts sum to the bank.
  const handwrittenTopics = new Map<string, number>();
  for (const q of MDCAT_QUESTIONS) {
    const key = `${q.subject}|${q.topic}`;
    handwrittenTopics.set(key, (handwrittenTopics.get(key) ?? 0) + 1);
  }
  let counted = 0;
  for (const [key, n] of handwrittenTopics) {
    const [subject, topic] = [key.slice(0, key.indexOf("|")), key.slice(key.indexOf("|") + 1)];
    const owners = leafOwners.get(key) ?? [];
    assert.equal(owners.length, 1, `${key} must have one owning chapter, got ${owners.join(", ")}`);
    assert.equal(taxonomyChapterForTopic(subject, topic), owners[0]);
    counted += n;
  }
  assert.equal(counted, MDCAT_QUESTIONS.length);
  assert.equal(taxonomyChapterForTopic("Chemistry", "States of Matter"), "States of Matter");
  const c13Chapter = MDCAT_TAXONOMY.Chemistry.chapters.find((c) => c.name === "Fundamental Principles of Organic Chemistry")!;
  assert.equal(taxonomyChapterForTopic("Chemistry", "Fundamental Principles of Organic Chemistry"), c13Chapter.name);
  assert.equal(taxonomyChapterPlacement("Chemistry", c13Chapter).unit?.id, "C-13");

  // First-party disambiguation labels unlock exact B-13/P-02 authoring without
  // promoting legacy mixed Respiration or P-01/P-02 Force-and-Motion buckets.
  for (const [subject, label, unitId] of [
    ["Biology", "Human Respiratory System", "B-13"],
    ["Physics", "Force, Momentum and Collisions", "P-02"],
  ] as const) {
    const mapping = lookupPmdcLabel(subject, label);
    assert.equal(mapping?.disposition, "map");
    assert.equal(mapping?.confidence, "high");
    assert.deepEqual(mapping?.candidate_unit_ids, [unitId]);
    const chapter = resolveTaxonomyChapter(subject, label)!;
    assert.equal(chapter.name, label);
    const placed = taxonomyChapterPlacement(subject, chapter);
    assert.equal(placed.status, "pmdc-2025");
    assert.equal(placed.unit?.id, unitId);
    assert.deepEqual(placed.issues, []);
    assert.equal(singleLeafTopicForMapping(subject, mapping), label);
  }
  const legacyRespiration = lookupPmdcLabel("Biology", "Respiration");
  assert.equal(legacyRespiration?.disposition, "review");
  assert.deepEqual(legacyRespiration?.candidate_unit_ids, ["B-13", "B-02"]);
  assert.equal(resolveTaxonomyChapter("Biology", "Respiration")?.name, "Respiration");
  assert.equal(singleLeafTopicForMapping("Biology", legacyRespiration), null);
  assert.equal(taxonomyChapterPlacement("Biology", resolveTaxonomyChapter("Biology", "Respiration")!).status, "combined");
  assert.equal(taxonomyChapterPlacement("Physics", resolveTaxonomyChapter("Physics", "Force and Motion")!).status, "combined");

  // C-01 mole/stoichiometry no longer inherits the legacy States of Matter leaf.
  for (const label of ["Basic Concept", "Basic Concepts", "Fundamental Concepts", "Fundamental Concepts of Chemistry"]) {
    assert.equal(singleLeafTopicForMapping("Chemistry", lookupPmdcLabel("Chemistry", label)), "Fundamental Concepts of Chemistry");
    assert.equal(resolveTaxonomyChapter("Chemistry", label)?.name, "Basic Concepts");
  }
  assert.equal(taxonomyChapterPlacement("Chemistry", taxonomyChapterPlacement("Chemistry", MDCAT_TAXONOMY.Chemistry.chapters.find((c) => c.name === "States of Matter")!).chapter).status, "legacy");

  // Alias targets that previously missed taxonomy names now resolve through their unique map unit.
  const aliases: Array<[string, string, string, string | null]> = [
    ["Biology", "Inheritance", "Genetics", "Genetics"],
    ["Biology", "Body Fluids and Circulation", "Circulation", "Circulation"],
    ["Chemistry", "Hydrocarbons", "Chemistry of Hydrocarbons", "Chemistry of Hydrocarbons"],
    ["Physics", "Waves", "Oscillations and Waves", null],
    ["Physics", "Force and Motion", "Force and Motion", null],
    ["Chemistry", "Organic Chemistry", "Organic Chemistry", null],
    ["Chemistry", "States of Matter", "States of Matter", null],
  ];
  for (const [subject, label, wantChapter, wantLeaf] of aliases) {
    const mapping = lookupPmdcLabel(subject, label);
    assert.equal(resolveTaxonomyChapter(subject, mapping?.runtime_title, label)?.name, wantChapter);
    assert.equal(singleLeafTopicForMapping(subject, mapping), wantLeaf);
  }

  // English scope-only headings and combined leaves never assert a verified single PMDC unit.
  for (const chapter of MDCAT_TAXONOMY.English.chapters) {
    assert.equal(taxonomyChapterPlacement("English", chapter).status, "combined");
  }

  // Every crosswalk `map` row resolves to a same-unit single-unit taxonomy chapter; its source unit
  // agrees with the canonical registry row.
  const crosswalk = JSON.parse(
    readFileSync(new URL("../data/question-bank/mdcat-chapter-crosswalk.json", import.meta.url), "utf8")
  ) as { subjects: Record<string, [string, string | null, string, string, string?][]> };
  for (const [subject, rows] of Object.entries(crosswalk.subjects)) {
    for (const [source, candidate, status, , unitId] of rows) {
      const mapping = lookupPmdcLabel(subject, source);
      assert.equal(mapping?.unit_id ?? null, unitId ?? null, `${subject}|${source} crosswalk unit drift`);
      if (status !== "map" || !unitId) continue;
      const chapter = resolveTaxonomyChapter(subject, candidate, mapping?.runtime_title, source);
      assert.ok(chapter, `${subject}|${source} map target ${candidate} has no taxonomy chapter`);
      const placed = taxonomyChapterPlacement(subject, chapter);
      assert.equal(placed.status, "pmdc-2025", `${subject}|${source} -> ${chapter.name}`);
      assert.equal(placed.unit?.id, unitId);
    }
  }
});


test("PMDC subject lookup canonicalizes legacy Practice URL names without admitting non-MDCAT subjects", () => {
  assert.equal(pmdcSubject("biology")?.subject, "Biology");
  assert.equal(pmdcSubject(" Chemistry ")?.subject, "Chemistry");
  assert.equal(pmdcSubject("PHYSICS")?.subject, "Physics");
  assert.equal(pmdcSubject("english")?.subject, "English");
  assert.equal(pmdcSubject("logical-reasoning")?.subject, "Logical Reasoning");
  assert.equal(pmdcSubject("Logical%20Reasoning"), null); // route decodes params before lookup
  assert.equal(pmdcSubject("Quantitative"), null);
  assert.equal(pmdcSubject("Verbal"), null);
  assert.equal(pmdcSubject(""), null);
});
