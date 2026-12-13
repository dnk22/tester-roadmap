import assert from "node:assert/strict";
import { test } from "node:test";
import { createContentRegistry } from "../src/features/content/contentRegistry.ts";
import { areaPath } from "../src/features/content/contentRoutes.ts";
import { contentMetadataSchema } from "../src/features/content/contentSchemas.ts";
import {
  ContentValidationError,
  type ContentSource,
} from "../src/features/content/validateContent.ts";

const common = {
  title: "Tiêu đề kiểm thử",
  description: "Mô tả dùng cho kiểm thử",
  status: "published",
};
const topic = {
  ...common,
  kind: "domain",
  id: "topic-a",
  slug: "computing-fixture",
  group: "foundational-knowledge",
  order: 2,
};
const otherTopic = {
  ...topic,
  id: "topic-b",
  slug: "other-topic",
  order: 1,
};
const chapter = {
  ...common,
  kind: "module",
  id: "module-z",
  slug: "chapter-fixture",
  domainId: topic.id,
  order: 5,
  difficulty: "beginner",
};
const lesson = {
  ...common,
  kind: "lesson",
  id: "lesson-a",
  moduleId: chapter.id,
  slug: "getting-started",
  order: 10,
  version: 2,
  estimatedMinutes: 15,
  prerequisites: [],
};
const second = {
  ...lesson,
  id: "lesson-b",
  slug: "next-step",
  order: 30,
  prerequisites: [lesson.id],
};
const hidden = {
  ...lesson,
  id: "lesson-draft",
  slug: "not-visible",
  status: "draft",
  order: 20,
};
const otherChapter = {
  ...chapter,
  id: "module-other",
  domainId: otherTopic.id,
};
const base = [
  { source: "fixture/topic.mdx", data: topic },
  { source: "fixture/chapter.md", data: chapter },
  { source: "fixture/lesson.mdx", data: lesson },
];

const source = (name: string, data: unknown) => ({
  source: "fixture/" + name,
  data,
});
const lessonPath = "/learn/computing-fixture/chapter-fixture/getting-started/";
const quizPath = "/learn/computing-fixture/chapter-fixture/quiz/";

function invalid(sources: readonly ContentSource[], ...patterns: RegExp[]) {
  assert.throws(
    () => createContentRegistry(sources),
    (error) => {
      assert.ok(error instanceof ContentValidationError);
      for (const pattern of patterns) assert.match(error.message, pattern);
      return true;
    },
  );
}

test("metadata: trims presentation, uses canonical VI by default and accepts optional tags", () => {
  const parsed = contentMetadataSchema.parse({
    ...lesson,
    title: "  Bài học  ",
    careerStages: ["fresher", "middle"],
    difficulty: "beginner",
  });
  assert.equal(parsed.kind, "lesson");
  assert.equal(parsed.title, "Bài học");
  assert.equal(parsed.locale, "vi");
  assert.deepEqual(parsed.references, []);
  assert.deepEqual(parsed.prerequisites, []);
});

test("metadata: rejects invalid kinds, IDs, fields, taxonomy, status, durations and tags", () => {
  const cases = [
    { ...lesson, kind: "overview" },
    { ...lesson, id: "x".repeat(129) },
    { ...lesson, id: "UPPER" },
    { ...lesson, id: "-not-valid-" },
    { ...lesson, title: " " },
    { ...lesson, description: "" },
    { ...topic, group: "senior" },
    { ...topic, order: 0 },
    { ...lesson, version: 1.5 },
    { ...lesson, status: "demo" },
    { ...lesson, locale: "fr" },
    { ...lesson, estimatedMinutes: -1 },
    { ...lesson, careerStages: ["junior", "junior"] },
    { ...lesson, difficulty: "expert" },
    { ...lesson, prerequisites: [second.id, second.id] },
  ];
  for (const data of cases)
    assert.equal(
      contentMetadataSchema.safeParse(data).success,
      false,
      JSON.stringify(data),
    );
  assert.ok(
    contentMetadataSchema.safeParse({ ...topic, id: "x".repeat(128) }).success,
  );
});

test("metadata: rejects path injection, nested slugs and a chapter quiz collision", () => {
  for (const slug of [
    "quiz",
    "a/b",
    "a%2Fb",
    "../abc",
    "a?b",
    "a#x",
    "a b",
    "a--b",
  ])
    assert.equal(
      contentMetadataSchema.safeParse({ ...lesson, slug }).success,
      false,
      slug,
    );
  invalid(
    [
      ...base,
      source("reserved.md", { ...lesson, id: "reserved", slug: "quiz" }),
    ],
    /reserved\.md · reserved · slug: Reserved route/,
  );
});

test("metadata: reuses the resource schema without network access", () => {
  const reference = {
    title: "Example reference",
    url: "https://example.test/reference",
    type: "documentation",
    provider: "Fixture",
    language: "en",
    access: "free",
    importance: "recommended",
    description: "Why it complements the example.",
    verifiedAt: "2026-12-12",
  };
  assert.ok(
    contentMetadataSchema.safeParse({ ...lesson, references: [reference] })
      .success,
  );
  assert.ok(
    contentMetadataSchema.safeParse({
      ...lesson,
      references: [{ ...reference, type: "internal", url: "/learn/" }],
    }).success,
  );
  for (const url of [
    "javascript:alert(1)",
    "//example.test/reference",
    "/learn/",
  ])
    invalid(
      [
        ...base.slice(0, 2),
        source("bad-resource.md", {
          ...lesson,
          references: [{ ...reference, url }],
        }),
      ],
      /bad-resource\.md · lesson-a · references\.0\.url/,
    );
});

test("registry: explicit parents, unique sibling order and published-only selection", () => {
  const siblingModule = {
    ...chapter,
    id: "earlier-module",
    slug: "earlier-chapter",
    order: 1,
  };
  const registry = createContentRegistry([
    source("second.md", second),
    source("archive.md", {
      ...lesson,
      id: "archive-lesson",
      slug: "archive-lesson",
      order: 25,
      status: "archived",
    }),
    source("hidden.md", hidden),
    source("sibling.md", siblingModule),
    source("other-module.md", otherChapter),
    ...base,
    source("other-topic.md", otherTopic),
    source("draft-topic.md", {
      ...topic,
      id: "draft-topic",
      slug: "draft-topic",
      order: 50,
      status: "draft",
    }),
  ]);
  assert.deepEqual(
    registry.listDomains().map((x) => x.entry.id),
    [otherTopic.id, topic.id],
  );
  assert.deepEqual(
    registry.listModules(topic.id).map((x) => x.entry.id),
    [siblingModule.id, chapter.id],
  );
  assert.deepEqual(
    registry.listLessons(chapter.id).map((x) => x.entry.id),
    [lesson.id, second.id],
  );
  assert.equal(registry.resolveDomain("draft-topic"), undefined);
  assert.equal(registry.resolveLesson(hidden.id), undefined);
  assert.equal(registry.resolveLesson("archive-lesson"), undefined);
  assert.deepEqual(registry.listLessons("unknown"), []);
  assert.equal(
    registry.resolveModule(otherChapter.id)?.href,
    "/learn/other-topic/chapter-fixture/",
  );
});

test("registry: an empty selected curriculum is valid and does not invent links", () => {
  const registry = createContentRegistry([]);
  assert.deepEqual(registry.listDomains(), []);
  assert.equal(registry.quizPath("missing"), undefined);
  assert.equal(registry.lessonNavigation("missing"), undefined);
  assert.equal(
    registry.filterPath("quizzes", { domainId: "missing" }),
    undefined,
  );
  assert.equal(registry.filterPath("quizzes"), "/quizzes/");
});

test("registry: reports duplicate IDs per kind and locale, but permits shared IDs across kinds", () => {
  invalid(
    [...base, source("dupe.md", lesson)],
    /dupe\.md · lesson lesson-a · id: duplicate vi/,
    /fixture\/lesson\.mdx/,
  );
  const en = { ...lesson, locale: "en", translatedFromVersion: 2 };
  invalid(
    [...base, source("en-a.md", en), source("en-b.md", en)],
    /en-b\.md · lesson lesson-a · id: duplicate en/,
    /en-a\.md/,
  );
  const reused = createContentRegistry([
    source("same-id-topic.md", { ...topic, id: chapter.id }),
    source("same-id-module.md", { ...chapter, domainId: chapter.id }),
  ]);
  assert.equal(reused.resolveDomain(chapter.id)?.entry.id, chapter.id);
  assert.equal(reused.resolveModule(chapter.id)?.entry.id, chapter.id);
});

test("registry: detects independent slug and order collisions among all siblings", () => {
  invalid(
    [
      ...base,
      source("dupe-slug.md", { ...lesson, id: "other-slug", order: 11 }),
      source("dupe-order.md", {
        ...lesson,
        id: "other-order",
        slug: "other-order",
        status: "draft",
      }),
      source("dupe-chapter.md", { ...chapter, id: "same-chapter", order: 9 }),
      source("dupe-topic.md", {
        ...topic,
        id: "same-topic",
        slug: "different-topic",
      }),
    ],
    /dupe-slug\.md · lesson other-slug · slug: duplicate/,
    /dupe-order\.md · lesson other-order · order: duplicate/,
    /dupe-chapter\.md · module same-chapter · slug: duplicate/,
    /dupe-topic\.md · domain same-topic · order: duplicate/,
  );
});

test("registry: detects missing parents and published descendants of hidden ancestors", () => {
  invalid(
    [
      source("orphan-chapter.md", chapter),
      source("orphan-lesson.md", { ...lesson, moduleId: "missing-module" }),
    ],
    /orphan-chapter\.md.*domainId: unknown parent topic-a/,
    /orphan-lesson\.md.*moduleId: unknown parent missing-module/,
  );
  invalid(
    [source("draft-topic.md", { ...topic, status: "draft" }), ...base.slice(1)],
    /chapter\.md.*domainId: published content has an unpublished parent/,
    /draft-topic\.md/,
  );
  invalid(
    [
      base[0],
      source("archived-chapter.md", { ...chapter, status: "archived" }),
      base[2],
    ],
    /lesson\.mdx.*moduleId: published content has an unpublished parent/,
  );
});

test("registry: checks missing prerequisites and detects cross-lesson and single-lesson cycles", () => {
  invalid(
    [
      ...base,
      source("missing-ref.md", { ...second, prerequisites: ["missing"] }),
    ],
    /missing-ref\.md.*prerequisites\.0: unknown lesson missing/,
  );
  invalid(
    [
      ...base.slice(0, 2),
      source("starts-cycle.md", { ...lesson, prerequisites: [second.id] }),
      source("ends-cycle.md", second),
    ],
    /ends-cycle\.md.*prerequisites\.0: cycle lesson-a -> lesson-b -> lesson-a/,
  );
  invalid(
    [
      ...base.slice(0, 2),
      source("self-ref.md", { ...lesson, prerequisites: [lesson.id] }),
    ],
    /self-ref\.md.*cycle lesson-a -> lesson-a/,
  );
  const allowed = createContentRegistry([
    ...base,
    source("draft.md", hidden),
    source("soft-prerequisite.md", { ...second, prerequisites: [hidden.id] }),
  ]);
  assert.equal(allowed.resolveLesson(second.id)?.entry.id, second.id);
});

test("locale: requires a VI original, equivalent identity and a valid translation revision", () => {
  const en = {
    ...lesson,
    locale: "en",
    translatedFromVersion: 2,
    title: "Translated lesson",
  };
  invalid(
    [...base, source("orphan-en.md", { ...en, id: "unknown-translation" })],
    /orphan-en\.md.*id: missing canonical VI/,
  );
  invalid(
    [
      ...base,
      source("drift.md", {
        ...en,
        slug: "different",
        status: "draft",
        order: 15,
        moduleId: "different-module",
        version: 3,
      }),
    ],
    ...["slug", "status", "order", "moduleId", "version"].map(
      (field) =>
        new RegExp("drift\\.md.*" + field + ": differs from canonical VI"),
    ),
  );
  assert.equal(
    contentMetadataSchema.safeParse({ ...en, translatedFromVersion: 3 })
      .success,
    false,
  );
  assert.equal(
    contentMetadataSchema.safeParse({ ...en, translatedFromVersion: undefined })
      .success,
    false,
  );
  assert.equal(
    contentMetadataSchema.safeParse({ ...lesson, translatedFromVersion: 2 })
      .success,
    false,
  );
});

test("locale: picks whole entries for eligible EN and falls back to VI for stale or missing EN", () => {
  const registry = createContentRegistry([
    ...base,
    source("second.md", second),
    source("en-topic.md", { ...topic, locale: "en", title: "English topic" }),
    source("en-lesson.md", {
      ...lesson,
      locale: "en",
      title: "Stale translation",
      description: "Stale description",
      translatedFromVersion: 1,
    }),
    source("en-second.md", {
      ...second,
      locale: "en",
      title: "English second lesson",
      translatedFromVersion: 2,
    }),
  ]);
  assert.equal(
    registry.resolveDomain(topic.id, "en")?.entry.title,
    "English topic",
  );
  assert.equal(registry.resolveModule(chapter.id, "en")?.isFallback, true);
  const fallback = registry.resolveLesson(lesson.id, "en");
  assert.ok(fallback);
  assert.equal(fallback.href, "/en" + lessonPath);
  assert.equal(fallback.requestedLocale, "en");
  assert.equal(fallback.contentLocale, "vi");
  assert.equal(fallback.isFallback, true);
  assert.equal(fallback.entry.source, "fixture/lesson.mdx");
  assert.equal(fallback.entry.description, common.description);
  const english = registry.resolveLesson(second.id, "en");
  assert.equal(english?.entry.title, "English second lesson");
  assert.equal(english?.entry.id, second.id);
  assert.equal(english?.contentLocale, "en");
  assert.equal(english?.isFallback, false);
});

test("routes: stable VI/EN paths, deterministic prev/next, skip unpublished, end at chapter quiz", () => {
  const input = [
    ...base,
    source("second.md", second),
    source("hidden.md", hidden),
  ];
  const registry = createContentRegistry([...input].reverse());
  assert.equal(areaPath("learn"), "/learn/");
  assert.equal(areaPath("quizzes", "en"), "/en/quizzes/");
  assert.equal(areaPath("practice", "vi"), "/practice/");
  assert.equal(
    registry.resolveDomain(topic.id)?.href,
    "/learn/computing-fixture/",
  );
  assert.equal(
    registry.resolveModule(chapter.id, "en")?.href,
    "/en/learn/computing-fixture/chapter-fixture/",
  );
  assert.equal(registry.resolveLesson(lesson.id)?.href, lessonPath);
  assert.equal(registry.quizPath(chapter.id), quizPath);
  assert.deepEqual(
    registry.lessonNavigation(second.id, "en"),
    createContentRegistry(input).lessonNavigation(second.id, "en"),
  );
  const first = registry.lessonNavigation(lesson.id);
  assert.equal(first?.previous, null);
  assert.equal(first?.next?.kind, "lesson");
  if (first?.next?.kind === "lesson")
    assert.equal(first.next.lesson.entry.id, second.id);
  const last = registry.lessonNavigation(second.id, "en");
  assert.equal(last?.previous?.lesson.href, "/en" + lessonPath);
  assert.deepEqual(last?.next, {
    kind: "chapter-quiz",
    moduleId: chapter.id,
    href: "/en" + quizPath,
  });
  assert.equal(registry.lessonNavigation(hidden.id), undefined);
});

test("routes: canonicalizes scoped filters and rejects wrong, archived and unsupported selections", () => {
  const registry = createContentRegistry([
    ...base,
    source("other-topic.md", otherTopic),
    source("other-chapter.md", otherChapter),
    source("hidden.md", hidden),
  ]);
  assert.equal(
    registry.filterPath("quizzes", { lessonId: lesson.id }, "en"),
    "/en/quizzes/?domain=topic-a&module=module-z&lesson=lesson-a",
  );
  assert.equal(
    registry.filterPath("quizzes", { domainId: topic.id }),
    "/quizzes/?domain=topic-a",
  );
  assert.equal(
    registry.filterPath("practice", { moduleId: chapter.id }),
    "/practice/?domain=topic-a&module=module-z",
  );
  assert.equal(registry.filterPath("practice", {}, "en"), "/en/practice/");
  assert.equal(
    registry.filterPath("quizzes", {
      domainId: otherTopic.id,
      moduleId: chapter.id,
    }),
    undefined,
  );
  assert.equal(
    registry.filterPath("quizzes", {
      lessonId: lesson.id,
      moduleId: otherChapter.id,
    }),
    undefined,
  );
  assert.equal(
    registry.filterPath("quizzes", {
      lessonId: lesson.id,
      domainId: otherTopic.id,
    }),
    undefined,
  );
  assert.equal(
    registry.filterPath("quizzes", { lessonId: hidden.id }),
    undefined,
  );
  assert.equal(
    registry.filterPath("quizzes", { domainId: "../escape" }),
    undefined,
  );
  assert.equal(registry.filterPath("quizzes", { domainId: "" }), undefined);
  assert.equal(
    registry.filterPath("practice", { lessonId: lesson.id }),
    "/practice/?domain=" +
      topic.id +
      "&module=" +
      chapter.id +
      "&lesson=" +
      lesson.id,
  );
});
