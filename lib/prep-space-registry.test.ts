import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getPrepSpaceBySlug,
  getPrepSpacesByCategory,
  prepSpaceEntry,
  PREP_SPACES,
} from "./prep-space-registry.ts";

test("Prep Space IDs and slugs are unique", () => {
  assert.equal(new Set(PREP_SPACES.map((space) => space.id)).size, PREP_SPACES.length);
  assert.equal(new Set(PREP_SPACES.map((space) => space.slug)).size, PREP_SPACES.length);
});

test("every Prep Space has explicit readiness and compatibility metadata", () => {
  for (const space of PREP_SPACES) {
    assert.ok(["beta", "content_in_progress", "coming_soon"].includes(space.readiness));
    assert.ok(space.id.length > 0);
    assert.ok(space.name.length > 0);
    assert.ok(space.summary.length > 0);
    assert.ok(space.legacyRoute === null || space.legacyRoute.startsWith("/"));
  }
});

test("standard HEC USAT is a guide card while the Pre-Medical BFAP scholarship drill sits under Medical", () => {
  const usat = getPrepSpaceBySlug("hec-usat");
  const scholarship = getPrepSpaceBySlug("hec-bfap-scholarship");

  assert.ok(usat && scholarship);
  assert.notEqual(usat.id, scholarship.id);
  // The live /usat/practice bank is the 100-MCQ Balochistan & ex-FATA Pre-Medical
  // scholarship bank. Standard USAT-M (75 MCQs + essays) must never borrow that
  // drill or its count: it offers the structure guide until its own bank exists.
  assert.equal(scholarship.id, "hec-bfap-scholarship-pre-medical");
  assert.equal(scholarship.category, "medical");
  assert.equal(scholarship.readiness, "beta");
  assert.equal(scholarship.legacyRoute, "/usat/practice");
  assert.equal(prepSpaceEntry(scholarship), "practice");
  assert.ok((scholarship.capabilities as readonly string[]).includes("mcq_practice"));
  assert.ok((scholarship.capabilities as readonly string[]).includes("flashcards"));

  assert.equal(usat.category, "scholarship");
  assert.equal(usat.readiness, "coming_soon");
  assert.deepEqual(usat.capabilities, []);
  assert.equal(usat.legacyRoute, "/notes/usat-m");
  assert.notEqual(usat.legacyRoute, scholarship.legacyRoute);
  assert.equal(prepSpaceEntry(usat), "guide");

  assert.deepEqual(
    getPrepSpacesByCategory("medical").map((s) => s.id),
    ["pmdc-mdcat", "nums-mdcat", "hec-bfap-scholarship-pre-medical"],
  );
  assert.deepEqual(
    getPrepSpacesByCategory("scholarship").map((s) => s.id),
    ["hec-usat"],
  );
});

test("GIKI and LUMS have distinct identities from NUST NET", () => {
  const nust = getPrepSpaceBySlug("nust-net-engineering");
  const giki = getPrepSpaceBySlug("giki-undergraduate-test");
  const lums = getPrepSpaceBySlug("lums-sbasse-lcat");

  assert.ok(nust && giki && lums);
  assert.equal(new Set([nust.id, giki.id, lums.id]).size, 3);
  // GIKI drills on the shared engineering bank; LUMS has no drill because it
  // sets no subject paper (SAT/ACT/LCAT), and the catalogue says so instead of
  // advertising practice the site cannot provide.
  assert.deepEqual(giki.capabilities, ["mcq_practice"]);
  assert.deepEqual(lums.capabilities, []);
  assert.equal(giki.legacyRoute, "/giki/practice");
  assert.equal(lums.legacyRoute, "/lums/practice");
});

test("a catalogue card only offers practice when the space has a tool", () => {
  for (const space of PREP_SPACES) {
    if (space.capabilities.length === 0) {
      // No tool means no practice button, even when a guidance route exists.
      assert.notEqual(prepSpaceEntry(space), "practice", space.id);
    }
  }
  const lums = getPrepSpaceBySlug("lums-sbasse-lcat");
  assert.ok(lums);
  assert.equal(lums.readiness, "content_in_progress");
  assert.equal(prepSpaceEntry(lums), "guide");
  const nust = getPrepSpaceBySlug("nust-net-engineering");
  assert.ok(nust);
  assert.equal(prepSpaceEntry(nust), "practice");
});

test("category lookup returns only matching Prep Spaces", () => {
  assert.ok(
    getPrepSpacesByCategory("medical").every((space) => space.category === "medical"),
  );
  assert.ok(getPrepSpacesByCategory("medical").length >= 2);
});
