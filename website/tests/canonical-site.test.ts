import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  buildCanonicalLearningSidebar,
  buildCanonicalSite,
  canonicalHomeActions,
  verifyRouteOwners,
} from "../src/features/content/canonicalSite.ts";
import { manifestSourcesSchema } from "../src/features/content/manifest/contentManifest.ts";

const revision = "a".repeat(40);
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
function draft(source: string, fields: Record<string, unknown>) {
  return {
    source,
    data: { ...(bundle().content[2]!.data as object), ...fields },
  };
}
function build(
  sources = bundle(),
  otherRoutes?: Array<{ path: string; owner: string }>,
) {
  return buildCanonicalSite({
    sources,
    sourceRevision: revision,
    resolvePractice: () => undefined,
    otherRoutes,
  });
}

test("authoring retains every status while release and routes select eligible rows", () => {
  const sources = bundle();
  sources.content[2]!.source = "odd-author-filename.mdx";
  sources.content.push(
    draft("in-progress.md", {
      id: "in-progress",
      slug: "in-progress",
      status: "draft",
      order: 2,
    }),
    draft("historical.md", {
      id: "historical",
      slug: "historical",
      status: "archived",
      order: 3,
    }),
  );
  const site = build(sources);
  assert.equal(site.curriculum.lesson.get("in-progress")?.status, "draft");
  assert.deepEqual(site.manifest.lessons.map(({ status }) => status).sort(), [
    "archived",
    "published",
  ]);
  assert.deepEqual(
    site.routes.map(({ kind, path }) => [kind, path]),
    [
      ["domain", "/learn/fixture-domain/"],
      ["module", "/learn/fixture-domain/fixture-module/"],
      ["lesson", "/learn/fixture-domain/fixture-module/fixture-lesson/"],
      ["chapter-quiz", "/learn/fixture-domain/fixture-module/quiz/"],
    ],
  );
  const lesson = site.routes.find(({ kind }) => kind === "lesson");
  assert.ok(
    lesson && "source" in lesson && lesson.source === "odd-author-filename.mdx",
  );
  assert.equal(
    site.resolveLearningHref(
      "/learn/fixture-domain/fixture-module/historical/",
    ),
    undefined,
  );
  assert.equal(
    site.resolveLearningHref(
      "/learn/fixture-domain/fixture-module/in-progress/",
    ),
    undefined,
  );
  assert.equal(
    site.resolveLearningReference(lesson.path + "#known"),
    lesson.path + "#known",
  );
  assert.equal(
    site.resolveLearningReference(
      "/learn/fixture-domain/fixture-module/historical/#old",
    ),
    undefined,
  );
  assert.equal(
    site.resolveLearningReference("//elsewhere.invalid/learn/"),
    undefined,
  );
  assert.equal(site.resumeHref("fixture-lesson"), lesson.path);
  assert.throws(
    () =>
      build(sources, [
        {
          path: "/learn/fixture-domain/fixture-module/historical",
          owner: "generic impostor",
        },
      ]),
    /Route collision.*historical/u,
  );
  for (const invalid of [
    undefined,
    null,
    "historical",
    "fake-demo",
    "in-progress",
  ])
    assert.equal(site.resumeHref(invalid), "/learn/");
});

test("deterministic Overview-first sidebar opens the correct real ancestors and uses chapter quiz", () => {
  const site = build();
  const lesson = "/learn/fixture-domain/fixture-module/fixture-lesson/";
  const entries = buildCanonicalLearningSidebar(site, lesson);
  assert.deepEqual(entries[0], {
    type: "link",
    label: "Tổng quan",
    href: "/learn/",
    current: false,
  });
  const domain = entries[1];
  assert.ok(domain?.type === "group" && domain.expanded);
  const module = domain.entries[1];
  assert.ok(module?.type === "group" && module.expanded);
  assert.equal(module.entries[0]?.label, "Tổng quan chương");
  assert.deepEqual(module.entries[1], {
    type: "link",
    label: "Bài thử nghiệm",
    href: lesson,
    current: true,
  });
  assert.equal(module.entries[2]?.label, "Ôn tập chương");
  const outside = buildCanonicalLearningSidebar(site, "/learn/");
  assert.ok(outside[1]?.type === "group" && !outside[1].expanded);
  assert.deepEqual(
    canonicalHomeActions.map(({ href }) => href),
    ["/learn/", "/quizzes/", "/practice/"],
  );
});

test("duplicates, reserved quiz slugs and generic/explicit route collisions fail closed", () => {
  const sources = bundle();
  sources.content.push({ ...sources.content[2]! });
  assert.throws(() => build(sources), /Duplicate canonical source entry/u);
  const reserved = bundle();
  reserved.content[2]!.data = {
    ...(reserved.content[2]!.data as object),
    slug: "quiz",
  };
  assert.throws(() => build(reserved), /Reserved route/u);
  assert.throws(
    () =>
      build(bundle(), [
        { path: "/learn/fixture-domain", owner: "generic docs" },
      ]),
    /Route collision.*generic docs/u,
  );
  assert.throws(
    () =>
      verifyRouteOwners([
        { path: "/quizzes", owner: "Astro page" },
        { path: "/quizzes/", owner: "Starlight doc" },
      ]),
    /Route collision/u,
  );
});

test("empty official site builds a real overview without fake lessons or counts", () => {
  const site = build({ content: [], assessments: [], practices: [] });
  assert.deepEqual(site.routes, []);
  assert.deepEqual(site.manifest.lessons, []);
  assert.deepEqual(buildCanonicalLearningSidebar(site, "/learn/"), [
    { type: "link", label: "Tổng quan", href: "/learn/", current: true },
  ]);
  assert.equal(site.resumeHref("fixture-lesson"), "/learn/");
});
