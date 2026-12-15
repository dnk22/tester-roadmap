import assert from "node:assert/strict";
import { test } from "node:test";
import { getLearningPage } from "../src/features/learning/learningPage.ts";
import { fixtureHref, registry } from "./fixtures/learning/catalog.ts";

test("topic overview keeps only published chapters in registry order", () => {
  const page = getLearningPage(
    registry,
    "domain",
    "fixture-topic",
    "vi",
    fixtureHref,
  );
  assert.equal(page?.kind, "domain");
  assert.deepEqual(
    page.children.map(({ id }) => id),
    ["fixture-chapter", "fixture-empty"],
  );
  assert.deepEqual(page.breadcrumbs, []);
  assert.equal(page.areaHref, "/learn/");
  assert.equal(page.children[0]?.href, "/__fixtures/learning/chapter/");
});

test("chapter overview keeps published lessons, without links to unmounted routes", () => {
  const page = getLearningPage(
    registry,
    "module",
    "fixture-chapter",
    "en",
    fixtureHref,
  );
  assert.equal(page?.kind, "module");
  assert.deepEqual(
    page.children.map(({ title, locale }) => [title, locale]),
    [
      ["First test lesson", "en"],
      ["Bài thử thứ hai", "vi"],
    ],
  );
  assert.equal(page.breadcrumbs[0]?.title, "Chủ đề thử nghiệm");
  assert.equal(page.breadcrumbs[0]?.href, undefined);
  assert.equal(page.areaHref, undefined);
});

test("empty chapters are valid; unpublished and unknown pages are unavailable", () => {
  const page = getLearningPage(
    registry,
    "module",
    "fixture-empty",
    "vi",
    fixtureHref,
  );
  assert.equal(page?.kind, "module");
  assert.deepEqual(page.children, []);
  assert.equal(
    getLearningPage(registry, "module", "hidden-chapter", "vi", fixtureHref),
    undefined,
  );
  assert.equal(
    getLearningPage(registry, "lesson", "hidden-lesson", "vi", fixtureHref),
    undefined,
  );
  assert.equal(
    getLearningPage(registry, "lesson", "archived-lesson", "vi", fixtureHref),
    undefined,
  );
  assert.equal(
    getLearningPage(registry, "domain", "unknown", "vi", fixtureHref),
    undefined,
  );
});

test("lesson metadata, ancestors and neighbouring links are localized independently", () => {
  const first = getLearningPage(
    registry,
    "lesson",
    "fixture-intro",
    "en",
    fixtureHref,
  );
  assert.equal(first?.kind, "lesson");
  assert.equal(first.content.entry.estimatedMinutes, 8);
  assert.equal(first.content.entry.difficulty, "beginner");
  assert.equal(first.previous, undefined);
  assert.equal(first.next?.kind, "lesson");
  assert.equal(first.next.locale, "vi");
  assert.equal(first.next.href, "/__fixtures/learning/fallback/");

  const last = getLearningPage(
    registry,
    "lesson",
    "fixture-finish",
    "en",
    fixtureHref,
  );
  assert.equal(last?.kind, "lesson");
  assert.deepEqual(
    last.breadcrumbs.map(({ id }) => id),
    ["fixture-topic", "fixture-chapter"],
  );
  assert.equal(last.content.contentLocale, "vi");
  assert.equal(last.content.isFallback, true);
  assert.equal(last.previous?.title, "First test lesson");
  assert.equal(last.previous?.href, "/__fixtures/learning/english/");
  assert.equal(last.next, undefined);
});

test("navigation does not guess a neighbouring lesson or a chapter quiz URL", () => {
  const unavailable = getLearningPage(
    registry,
    "lesson",
    "fixture-intro",
    "vi",
    () => undefined,
  );
  assert.equal(unavailable?.kind, "lesson");
  assert.equal(unavailable.next, undefined);

  const quizPath = "/en/learn/fixture-topic/fixture-chapter/quiz/";
  const available = getLearningPage(
    registry,
    "lesson",
    "fixture-finish",
    "en",
    (path) => (path === quizPath ? quizPath : fixtureHref(path)),
  );
  assert.equal(available?.kind, "lesson");
  assert.deepEqual(available.next, {
    href: quizPath,
    kind: "chapter-quiz",
    locale: "en",
  });
});

test("overview metadata reflects the registry, including absent optional fields", () => {
  const page = getLearningPage(
    registry,
    "module",
    "fixture-chapter",
    "vi",
    fixtureHref,
  );
  assert.equal(page?.kind, "module");
  assert.deepEqual(
    page.children.map(({ estimatedMinutes, difficulty }) => [
      estimatedMinutes,
      difficulty,
    ]),
    [
      [8, "beginner"],
      [undefined, undefined],
    ],
  );
  const topic = getLearningPage(
    registry,
    "domain",
    "fixture-topic",
    "vi",
    fixtureHref,
  );
  assert.equal(topic?.kind, "domain");
  assert.deepEqual(
    topic.children.map(({ lessonCount }) => lessonCount),
    [2, 0],
  );
});
