import assert from "node:assert/strict";
import { test } from "node:test";
import {
  resolveLearningHref,
  selectLessonReferences,
  selectRelatedPractice,
  type PracticeLink,
} from "../src/features/learning/learningResources.ts";

const resolveFixtureHref = (path: string) =>
  path === "/learn/mounted/"
    ? "/test/lesson/"
    : path === "/practice/demo/"
      ? path
      : undefined;

test("internal learning links only use resolved, same-origin published routes", () => {
  assert.equal(
    resolveLearningHref("internal", "/learn/mounted/", resolveFixtureHref),
    "/test/lesson/",
  );
  assert.equal(
    resolveLearningHref("internal", "/learn/unmounted/", resolveFixtureHref),
    undefined,
  );
  for (const url of [
    "//example.test/",
    "https://example.test/",
    "lesson/",
    "/ path/",
  ]) {
    assert.equal(
      resolveLearningHref("internal", url, () => "/safe/"),
      undefined,
    );
  }
  for (const url of [
    "//example.test/",
    "/\t/example.test/",
    "/\\example.test/",
    "https://example.test/",
  ]) {
    assert.equal(
      resolveLearningHref("internal", "/learn/mounted/", () => url),
      undefined,
    );
  }
});

test("external learning links only allow explicit HTTP(S) URLs without credentials", () => {
  const neverResolve = () =>
    assert.fail("external link should not request local routing");
  assert.equal(
    resolveLearningHref(
      "external",
      "https://example.test/resource",
      neverResolve,
    ),
    "https://example.test/resource",
  );
  assert.equal(
    resolveLearningHref("external", "http://example.test/", neverResolve),
    "http://example.test/",
  );
  for (const url of [
    "mailto:example@example.test",
    "javascript:void(0)",
    "data:text/plain,a",
    "https://user@example.test/",
    "https://example.test/\npage",
    "//example.test/",
    "/learn/",
  ]) {
    assert.equal(resolveLearningHref("external", url, neverResolve), undefined);
  }
});

test("reference selection reuses the foundation schema, filters unavailable entries and preserves author order", () => {
  const fields = {
    provider: "Example",
    language: "vi",
    access: "free",
    importance: "recommended",
  };
  const selected = selectLessonReferences(
    [
      {
        ...fields,
        type: "internal",
        title: "Tài liệu nội bộ",
        url: "/learn/mounted/",
      },
      {
        ...fields,
        type: "internal",
        title: "Hidden",
        url: "/learn/unmounted/",
      },
      {
        ...fields,
        type: "article",
        title: "Nguồn bên ngoài",
        url: "https://example.test/reading",
        description: "Nguồn kiểm thử.",
      },
      {
        ...fields,
        type: "bad-type",
        title: "Invalid type",
        url: "https://example.test/",
      },
      undefined,
    ],
    resolveFixtureHref,
  );
  assert.deepEqual(
    selected.map(({ title, url, language, description }) => [
      title,
      url,
      language,
      description,
    ]),
    [
      ["Tài liệu nội bộ", "/test/lesson/", "vi", undefined],
      [
        "Nguồn bên ngoài",
        "https://example.test/reading",
        "vi",
        "Nguồn kiểm thử.",
      ],
    ],
  );
  assert.deepEqual(selectLessonReferences([], resolveFixtureHref), []);
});

test("related practice leaves unresolved and unlabelled entries absent without inventing a link", () => {
  const practices: PracticeLink[] = [
    { kind: "internal", title: "  Demo  ", url: "/practice/demo/" },
    { kind: "internal", title: "Unavailable", url: "/practice/no-route/" },
    {
      kind: "external",
      title: "External",
      url: "https://example.test/exercise",
    },
    { kind: "external", title: "Wrong scheme", url: "ftp://example.test/" },
    { kind: "internal", title: "   ", url: "/practice/demo/" },
  ];
  assert.deepEqual(
    selectRelatedPractice(practices, resolveFixtureHref).map(
      ({ kind, title, href }) => [kind, title, href],
    ),
    [
      ["internal", "Demo", "/practice/demo/"],
      ["external", "External", "https://example.test/exercise"],
    ],
  );
  assert.deepEqual(selectRelatedPractice([], resolveFixtureHref), []);
});
