import assert from "node:assert/strict";
import test from "node:test";
import { bloomfallMainRegion, bloomfallSubregions } from "./bloomfall-reach-content";
import { buildContainedPlaceProjection } from "./story-library";
import { auditGeographicHierarchy, type GeographicEntry } from "../scripts/lib/geographic-hierarchy";

const entry = (slug: string, parent: string | null, type = "region"): GeographicEntry => ({
  id: `00000000-0000-5000-8000-${slug.padEnd(12, "0").slice(0, 12)}`,
  slug,
  title: slug,
  kind: "REGION",
  status: "CANON",
  meta: { type, parent },
  placements: [],
  ownedMap: null,
});

test("Bloomfall is top-level while all three canonical subregions remain inside it", () => {
  assert.equal(bloomfallMainRegion.meta.parent, null);
  assert.deepEqual(bloomfallSubregions.map((candidate) => [candidate.slug, (candidate.meta as { parent: string }).parent]), [
    ["the-shattercore", "bloomfall-reach"],
    ["the-mutation-belt", "bloomfall-reach"],
    ["the-living-marsh", "bloomfall-reach"],
  ]);
});

test("the audit detects cycles and top-level nesting without UI exclusions", () => {
  const rows = [entry("the-peninsula", "bloomfall-reach"), entry("bloomfall-reach", "the-peninsula")];
  const audit = auditGeographicHierarchy(rows);
  assert.deepEqual(audit.cycles.sort(), ["bloomfall-reach", "the-peninsula"]);
  assert.equal(audit.topLevelNestedUnderTopLevel.length, 2);
  assert.equal(audit.invalidParentCount, 2);
});

test("the live dossier projection groups descendants beneath direct children", () => {
  const projection = buildContainedPlaceProjection("the-peninsula", [
    { slug: "the-peninsula", title: "Peninsula", summary: null, meta: { type: "region", parent: null } },
    { slug: "port-arcadia", title: "Port Arcadia", summary: null, meta: { type: "settlement", parent: "the-peninsula" } },
    { slug: "waterfront", title: "Waterfront", summary: null, meta: { type: "zone", parent: "port-arcadia" } },
    { slug: "bloomfall-reach", title: "Bloomfall Reach", summary: null, meta: { type: "region", parent: null } },
  ]);
  assert.equal(projection.length, 1);
  assert.equal(projection[0]?.slug, "port-arcadia");
  assert.deepEqual(projection[0]?.meta, { type: "settlement", parent: "the-peninsula" });
  assert.deepEqual(projection[0]?.inside.map((candidate) => candidate.slug), ["waterfront"]);
});
