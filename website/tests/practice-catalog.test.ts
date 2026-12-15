import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildCanonicalSite } from "../src/features/content/canonicalSite.ts";
import {
  catalogTaxonomy,
  createCatalogFilterResolver,
} from "../src/features/content/catalogFilters.ts";
import { manifestSourcesSchema } from "../src/features/content/manifest/contentManifest.ts";
import {
  buildPracticeCatalog,
  practiceOptions,
  practiceSidebar,
  selectPracticeCards,
} from "../src/features/practice/catalog/practiceCatalog.ts";
import { createPracticeEngineRegistry } from "../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../src/features/practice/registry/representativePracticeEngines.ts";

const chapter = "fixture-module";
const first = "fixture-lesson";
const second = "second-lesson";
const unlinked = "unlinked-lesson";
function buildSite() {
  const sources = manifestSourcesSchema.parse(
    JSON.parse(
      readFileSync(
        new URL("./fixtures/content-manifest/bundle.json", import.meta.url),
        "utf8",
      ),
    ),
  );
  const base = sources.content[2]!.data as object;
  for (const [index, id] of [second, unlinked].entries()) {
    sources.content.push({
      source: id + ".md",
      data: { ...base, id, slug: id, order: index + 2 },
    });
    sources.assessments.push({
      source: id + ".json",
      data: { purpose: "LESSON_QUIZ", lessonId: id, version: 1 },
    });
  }
  sources.content.push({
    source: "other-topic.md",
    data: {
      kind: "domain",
      id: "other-topic",
      slug: "other-topic",
      title: "Other topic",
      description: "Published topic without practices",
      order: 2,
      status: "published",
      group: "foundational-knowledge",
    },
  });
  return buildCanonicalSite({
    sources,
    sourceRevision: "a".repeat(40),
    resolvePractice: createPracticeEngineRegistry(representativePracticeEngines)
      .resolve,
  });
}
function practice(
  id: string,
  slug: string,
  lessonIds: string[],
  override: Record<string, unknown> = {},
) {
  return {
    source: id + ".json",
    data: {
      id,
      slug,
      lessonIds,
      moduleId: chapter,
      title: "Practice " + id,
      description: "Isolated technical fixture",
      objectives: ["Read the input"],
      context: "Technical fixture",
      tasks: [{ id: "observe", description: "Observe" }],
      componentKey: "system-observation",
      engineVersion: 1,
      version: 1,
      type: "DOCUMENTATION_EDITOR",
      assessmentMethod: "UNASSESSED",
      status: "published",
      config: { topics: ["ram"], offerNotes: false },
      ...override,
    },
  };
}
const rows = [
  practice("stable-a", "alpha", [first], {
    difficulty: "beginner",
    estimatedMinutes: 15,
  }),
  practice("stable-b", "beta", [second]),
  practice("stable-both", "both", [first, second]),
  practice("stable-none", "none", []),
  practice("stable-draft", "draft", [first], { status: "draft" }),
  practice("stable-archive", "historical", [second], { status: "archived" }),
];

test("Practice filters intersect explicit lessons, not parent chapter; valid empty stays valid", () => {
  const site = buildSite();
  const catalog = buildPracticeCatalog({
    site,
    sources: rows,
    registrations: representativePracticeEngines,
  });
  const taxonomy = catalogTaxonomy(site.registry, "vi");
  const resolver = createCatalogFilterResolver(taxonomy);
  const cards = catalog.cards("vi");
  assert.equal(cards[0]?.difficulty, "beginner");
  assert.equal(cards[0]?.estimatedMinutes, 15);
  assert.equal(cards[1]?.estimatedMinutes, undefined);
  assert.equal(catalog.cards("en")[0]?.contentLocale, "vi");
  assert.deepEqual(
    selectPracticeCards(
      cards,
      resolver.parse(new URLSearchParams("lesson=" + first)),
    ).map(({ id }) => id),
    ["stable-a", "stable-both"],
  );
  assert.deepEqual(
    selectPracticeCards(
      cards,
      resolver.parse(new URLSearchParams("lesson=" + second)),
    ).map(({ id }) => id),
    ["stable-b", "stable-both"],
  );
  const empty = resolver.parse(new URLSearchParams("lesson=" + unlinked));
  assert.ok(empty.ok);
  assert.deepEqual(selectPracticeCards(cards, empty), []);
  assert.deepEqual(
    practiceOptions(taxonomy, cards).lessons.map(({ id }) => id),
    [first, second],
  );
  assert.deepEqual(
    practiceOptions(taxonomy, cards, empty).lessons.map(({ id }) => id),
    [first, second, unlinked],
  );
  assert.deepEqual(
    selectPracticeCards(
      cards,
      resolver.parse(new URLSearchParams("module=" + chapter)),
    ).map(({ id }) => id),
    ["stable-a", "stable-b", "stable-both", "stable-none"],
  );
  const invalid = resolver.parse(
    new URLSearchParams("domain=other-topic&lesson=" + first),
  );
  assert.ok(!invalid.ok);
  assert.deepEqual(selectPracticeCards(cards, invalid), []);
  assert.deepEqual(
    practiceOptions(taxonomy, cards).domains.map(({ id }) => id),
    ["fixture-domain"],
  );
  assert.ok(
    cards.every((card) => !("config" in card) && !("componentKey" in card)),
  );
});

test("published routes use global slugs and detail reuses emitted Learning hrefs without loading engines", () => {
  const site = buildSite();
  const registrations = representativePracticeEngines.map((engine) => ({
    ...engine,
    load: async () => {
      throw new Error("Catalog must not load a workspace.");
    },
  }));
  const result = buildPracticeCatalog({ site, sources: rows, registrations });
  assert.deepEqual(
    result.routes.map(({ path }) => path),
    [
      "/practice/alpha/",
      "/practice/beta/",
      "/practice/both/",
      "/practice/none/",
    ],
  );
  assert.equal(result.detail("stable-draft"), undefined);
  assert.equal(result.detail("stable-archive"), undefined);
  const detail = result.detail("stable-a");
  assert.ok(detail);
  assert.deepEqual(
    detail.related.map(({ href }) => href),
    ["/learn/fixture-domain/fixture-module/fixture-lesson/"],
  );
  assert.ok(!("config" in detail));
  assert.deepEqual(
    result.relatedToLesson(first, "vi").map(({ id, href }) => ({ id, href })),
    [
      { id: "stable-a", href: "/practice/alpha/" },
      { id: "stable-both", href: "/practice/both/" },
    ],
  );
  assert.deepEqual(result.relatedToLesson("no-eligible-practice", "vi"), []);

  const fallback = result.detail("stable-a", "en");
  assert.ok(fallback?.isFallback);
  assert.equal(fallback.related[0]?.href, "/en" + detail.related[0]?.href);
  const sidebar = practiceSidebar(
    catalogTaxonomy(site.registry, "vi"),
    result.cards("vi"),
    "/practice/alpha/",
  );
  assert.deepEqual(sidebar[0], {
    type: "link",
    label: "Tổng quan",
    href: "/practice/",
    current: false,
  });
  assert.ok(sidebar[1]?.type === "group" && sidebar[1].expanded);
  const chapter = sidebar[1].entries[0];
  assert.ok(chapter?.type === "group" && chapter.expanded);
  assert.equal(
    chapter.entries.filter((row) => row.type === "link" && row.current).length,
    1,
  );
});

test("reserve draft and archived slugs against all route owners, never infer lesson relationships", () => {
  const site = buildSite();
  const common = { site, registrations: representativePracticeEngines };
  assert.throws(
    () =>
      buildPracticeCatalog({
        ...common,
        sources: rows,
        otherRoutes: [
          { path: "/practice/historical", owner: "Generic docs alias" },
        ],
      }),
    /Route collision.*historical/u,
  );
  assert.throws(
    () =>
      buildPracticeCatalog({
        ...common,
        sources: [practice("later", "demo", [first], { status: "draft" })],
        otherRoutes: [{ path: "/practice/demo/", owner: "legacy route" }],
      }),
    /Route collision.*demo/u,
  );
  assert.throws(
    () =>
      buildPracticeCatalog({
        ...common,
        sources: [
          practice("wrong-engine", "hidden", [first], {
            status: "draft",
            engineVersion: 99,
          }),
        ],
      }),
    /engine|version/iu,
  );
  assert.throws(
    () =>
      buildPracticeCatalog({
        ...common,
        sources: [practice("bad-lesson", "bad", ["missing-lesson"])],
      }),
    /lessonIds/u,
  );
});
