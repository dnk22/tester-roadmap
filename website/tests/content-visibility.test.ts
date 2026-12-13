import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildCanonicalSite } from "../src/features/content/canonicalSite.ts";
import {
  allowDraftVisibility,
  isContentVisible,
} from "../src/features/content/contentVisibility.ts";
import { manifestSourcesSchema } from "../src/features/content/manifest/contentManifest.ts";
import { buildBrowserRuntimeCatalog } from "../src/features/data-core/runtimeCatalogV2.ts";
import { buildPracticeCatalog } from "../src/features/practice/catalog/practiceCatalog.ts";
import { representativePracticeEngines } from "../src/features/practice/registry/representativePracticeEngines.ts";
import { createPracticeEngineRegistry } from "../src/features/practice/registry/practiceEngineRegistry.ts";

function bundle() {
  return manifestSourcesSchema.parse(
    JSON.parse(
      readFileSync(
        new URL("./fixtures/content-manifest/bundle.json", import.meta.url),
        "utf8",
      ),
    ),
  );
}

test("draft visibility is local dev or exact Vercel dev preview only", () => {
  const dev = {
    VERCEL: "1",
    VERCEL_ENV: "preview",
    VERCEL_GIT_COMMIT_REF: "dev",
  };
  assert.equal(allowDraftVisibility("dev", {}), true);
  assert.equal(allowDraftVisibility("build", {}), false);
  assert.equal(allowDraftVisibility("dev", { CI: "true" }), false);
  assert.equal(allowDraftVisibility("build", dev), true);
  assert.equal(
    allowDraftVisibility("build", { ...dev, VERCEL_ENV: "production" }),
    false,
  );
  for (const ref of ["main", "feature/content"])
    assert.equal(
      allowDraftVisibility("build", { ...dev, VERCEL_GIT_COMMIT_REF: ref }),
      false,
    );
  assert.equal(allowDraftVisibility("build", { VERCEL: "1" }), false);
  assert.equal(isContentVisible("archived", true), false);
});

test("draft learning and Practice never enter the published runtime", () => {
  const sources = bundle();
  sources.content = sources.content.map((entry) => ({
    ...entry,
    data: { ...(entry.data as object), status: "draft" },
  }));
  sources.assessments = [];
  sources.practices.push({
    source: "draft-practice.json",
    data: {
      id: "draft-practice",
      slug: "draft-practice",
      moduleId: "fixture-module",
      lessonIds: ["fixture-lesson"],
      title: "Draft exercise",
      description: "Review only",
      objectives: ["Observe RAM"],
      context: "Review",
      tasks: [{ id: "observe", description: "Observe" }],
      componentKey: "system-observation",
      engineVersion: 1,
      version: 1,
      type: "DOCUMENTATION_EDITOR",
      assessmentMethod: "UNASSESSED",
      status: "draft",
      config: { topics: ["ram"], offerNotes: false },
    },
  });
  const input = {
    sources,
    sourceRevision: "a".repeat(40),
    resolvePractice: createPracticeEngineRegistry(representativePracticeEngines)
      .resolve,
  };
  const normal = buildCanonicalSite(input);
  const dev = buildCanonicalSite({ ...input, includeDrafts: true });
  assert.deepEqual(normal.routes, []);
  assert.deepEqual(dev.routes.map(({ kind }) => kind), [
    "domain",
    "module",
    "lesson",
  ]);
  assert.deepEqual(dev.englishRoutes.map(({ kind }) => kind), [
    "domain",
    "module",
    "lesson",
  ]);
  assert.equal(dev.registry.quizPath("fixture-module"), undefined);
  assert.equal(dev.resumeHref("fixture-lesson"), "/learn/");
  assert.equal(
    dev.registry.filterPath("quizzes", { lessonId: "fixture-lesson" }),
    undefined,
  );
  assert.deepEqual(
    buildBrowserRuntimeCatalog(dev, "vi"),
    buildBrowserRuntimeCatalog(normal, "vi"),
  );
  assert.equal(dev.manifest.contentDigest, normal.manifest.contentDigest);
  const catalog = (site: typeof dev) =>
    buildPracticeCatalog({
      site,
      sources: sources.practices,
      registrations: representativePracticeEngines,
      includeDrafts: site.includeDrafts,
    });
  assert.deepEqual(catalog(normal).routes, []);
  assert.equal(catalog(dev).routes[0]?.path, "/practice/draft-practice/");
  assert.equal(
    catalog(dev).workspace("draft-practice", "vi")?.definition.status,
    "draft",
  );
  assert.throws(
    () =>
      buildCanonicalSite({
        ...input,
        includeDrafts: true,
        otherRoutes: [
          {
            path: "/learn/fixture-domain/fixture-module/fixture-lesson/",
            owner: "collision",
          },
        ],
      }),
    /Route collision/u,
  );
});

test("draft child of an archived ancestor remains invisible", () => {
  const sources = bundle();
  sources.assessments = [];
  sources.content = sources.content.map((entry, index) => ({
    ...entry,
    data: {
      ...(entry.data as object),
      status: index === 0 ? "archived" : "draft",
    },
  }));
  const site = buildCanonicalSite({
    sources,
    sourceRevision: "a".repeat(40),
    resolvePractice: () => undefined,
    includeDrafts: true,
  });
  assert.deepEqual(site.routes, []);
});
