import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { readCanonicalSources } from "../scripts/content/canonical-input.mjs";
import { buildCanonicalSite } from "../src/features/content/canonicalSite.ts";
import { serializeSemanticManifest } from "../src/features/content/manifest/canonicalManifest.ts";
import { buildContentManifest } from "../src/features/content/manifest/contentManifest.ts";
import { createPracticeEngineRegistry } from "../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../src/features/practice/registry/representativePracticeEngines.ts";

const resolvePractice = createPracticeEngineRegistry(
  representativePracticeEngines,
).resolve;

const sourceRevision = "a".repeat(40);
const checkedInSources = await readCanonicalSources(
  fileURLToPath(new URL("../src/", import.meta.url)),
);

test("the exact N01 release contains six lessons, seven assessments and one practice", () => {
  const site = buildCanonicalSite({
    sources: checkedInSources,
    sourceRevision,
    resolvePractice,
  });
  assert.equal(site.manifest.domains.length, 1);
  assert.equal(site.manifest.modules.length, 1);
  assert.equal(site.manifest.lessons.length, 6);
  assert.equal(site.manifest.assessments.length, 7);
  assert.equal(site.manifest.practices.length, 1);
  assert.equal(site.manifest.practices[0].id, "n01-system-observation");
  const expectedKinds = [
    "chapter-quiz",
    "domain",
    ...Array(6).fill("lesson"),
    "module",
  ];
  for (const routes of [site.routes, site.englishRoutes]) {
    assert.deepEqual(routes.map(({ kind }) => kind).sort(), expectedKinds);
  }
});

test("draft N01 metadata still resolves to the empty baseline release", () => {
  const draft = (entries) =>
    entries.map(({ source, data }) => ({
      source,
      data: { ...data, status: "draft" },
    }));
  const sources = {
    ...checkedInSources,
    content: draft(checkedInSources.content),
    practices: draft(checkedInSources.practices),
  };
  const baseline = buildContentManifest(
    { content: [], assessments: [], practices: [] },
    "b".repeat(40),
    resolvePractice,
  );
  const site = buildCanonicalSite({ sources, sourceRevision, resolvePractice });
  assert.equal(site.curriculum.lesson.size, 6);
  assert.deepEqual(site.routes, []);
  assert.deepEqual(site.englishRoutes, []);
  assert.equal(
    serializeSemanticManifest(site.manifest),
    serializeSemanticManifest(baseline),
  );
  assert.equal(site.manifest.contentDigest, baseline.contentDigest);
  assert.notEqual(site.manifest.sourceRevision, baseline.sourceRevision);
});
