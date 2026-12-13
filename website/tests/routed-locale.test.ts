import assert from "node:assert/strict";
import test from "node:test";
import { safeReturnPath } from "../src/features/auth/authInput.ts";
import {
  routedReturnPath,
  type ReturnRoutes,
} from "../src/features/auth/routedAuth.ts";
import { localeSwitchTarget } from "../src/i18n/localeSwitch.ts";
import {
  localeDocumentFor,
  localeFromPath,
  pathForLocale,
  usesRoutedLocale,
} from "../src/i18n/routing.ts";

const routes: ReturnRoutes = {
  paths: [
    "/",
    "/en/",
    "/learn/foo/",
    "/en/learn/foo/",
    "/quizzes/",
    "/en/quizzes/",
    "/practice/",
    "/en/practice/",
  ],
  headings: { "/en/learn/foo/": ["heading"], "/learn/foo/": ["goc"] },
  taxonomy: {
    domains: [{ id: "known-domain", label: "A" }],
    modules: [{ id: "known-chapter", domainId: "known-domain", label: "B" }],
    lessons: [{ id: "known-lesson", moduleId: "known-chapter", label: "C" }],
  },
};
test("locale-prefixed auth returns reject recursive, unserved and nonlocal targets", () => {
  for (const path of [
    "/login/",
    "/register/",
    "/en/login/",
    "/en/register/",
    "/en/%6cogin",
    "/EN/LOGIN/",
    "//example.invalid/x",
    "https://example.invalid/x",
    "/does-not-exist/",
    "/learn/unpublished/",
  ])
    assert.equal(routedReturnPath(path, "en", routes), "/en/");
  assert.equal(
    safeReturnPath("/en/register/?returnTo=/learn/", "/en/"),
    "/en/",
  );
  assert.equal(
    routedReturnPath("/learn/foo/#heading", "en", routes),
    "/en/learn/foo/#heading",
  );
  assert.equal(routedReturnPath("/en/learn/foo/", "vi", routes), "/learn/foo/");
  assert.equal(
    routedReturnPath("/en/learn/foo/#heading", "vi", routes),
    "/learn/foo/",
  );
  assert.equal(
    routedReturnPath("/en/learn/foo/#goc", "vi", routes),
    "/learn/foo/#goc",
  );
  const scoped =
    "/en/quizzes/?domain=known-domain&module=known-chapter&lesson=known-lesson";
  assert.equal(
    routedReturnPath("/quizzes/?lesson=known-lesson", "en", routes),
    scoped,
  );
  assert.equal(
    routedReturnPath(
      "/quizzes/?lesson=known-lesson&lesson=other",
      "en",
      routes,
    ),
    "/en/",
  );
});
test("locale switch keeps only verified scope and an available heading", () => {
  const src = new URL(
    "https://testerlab.invalid/quizzes/?lesson=known-lesson#actual",
  );
  const result = localeSwitchTarget(src, "/en/quizzes/", "en", {
    taxonomy: routes.taxonomy,
    headings: ["actual"],
  });
  assert.ok(result);
  assert.equal(
    result.pathname + result.search + result.hash,
    "/en/quizzes/?domain=known-domain&module=known-chapter&lesson=known-lesson#actual",
  );
  assert.equal(
    localeSwitchTarget(src, "/en/quizzes/", "en", {
      taxonomy: routes.taxonomy,
      headings: [],
    })?.hash,
    "",
  );
  src.searchParams.append("lesson", "conflict");
  assert.equal(
    localeSwitchTarget(src, "/en/quizzes/", "en", {
      taxonomy: routes.taxonomy,
      headings: [],
    }),
    undefined,
  );
  assert.equal(
    localeSwitchTarget(src, "//example.invalid/quizzes/", "en", {
      headings: [],
    }),
    undefined,
  );
});
test("shared VI/EN routes use truthful native fallback metadata", () => {
  assert.equal(localeFromPath("/en"), "en");
  assert.equal(localeFromPath("/english/"), "vi");
  assert.equal(pathForLocale("/en/learn/foo/", "vi"), "/learn/foo/");
  assert.equal(usesRoutedLocale("/learn/demo/"), false);
  assert.deepEqual(localeDocumentFor("/en/learn/foo/", "vi", true), {
    contentLocale: "vi",
    canonicalPath: "/learn/foo/",
    alternates: {},
    fallback: true,
  });
  assert.deepEqual(localeDocumentFor("/en/learn/foo/", "en", true).alternates, {
    vi: "/learn/foo/",
    en: "/en/learn/foo/",
  });
});
