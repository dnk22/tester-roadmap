import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { readCanonicalSources } from "../scripts/content/canonical-input.mjs";
import { buildCanonicalSite } from "../src/features/content/canonicalSite.ts";
import { serializeSemanticManifest } from "../src/features/content/manifest/canonicalManifest.ts";
import { buildContentManifest } from "../src/features/content/manifest/contentManifest.ts";
import { createPracticeEngineRegistry } from "../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../src/features/practice/registry/representativePracticeEngines.ts";

test("the exact N01 canonical drafts resolve to the empty baseline release", async () => {
  const sources = await readCanonicalSources(
    fileURLToPath(new URL("../src/", import.meta.url)),
  );
  assert.equal(sources.content.length, 8);
  assert.ok(sources.content.every(({ data }) => data.status === "draft"));
  const sourceRevision = "a".repeat(40);
  assert.ok(
    sources.practices.some(
      ({ data }) =>
        data.id === "n01-system-observation" && data.status === "draft",
    ),
  );
  const resolvePractice = createPracticeEngineRegistry(
    representativePracticeEngines,
  ).resolve;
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
