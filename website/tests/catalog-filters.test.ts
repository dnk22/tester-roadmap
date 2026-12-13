import assert from "node:assert/strict";
import { test } from "node:test";
import {
  catalogFilterHref,
  createCatalogFilterResolver,
} from "../src/features/content/catalogFilters.ts";
const filters = createCatalogFilterResolver({
  domains: [
    { id: "first", label: "First topic" },
    { id: "second", label: "Second topic" },
  ],
  modules: [
    { id: "alpha", domainId: "first", label: "Alpha" },
    { id: "beta", domainId: "second", label: "Beta" },
  ],
  lessons: [
    { id: "reading", moduleId: "alpha", label: "Reading" },
    { id: "practice", moduleId: "beta", label: "Practice" },
  ],
});
const parse = (query: string) => filters.parse(new URLSearchParams(query));

test("accepted children resolve exact stable ancestry and locale-aware URLs", () => {
  const lesson = parse("?lesson=reading");
  assert.ok(lesson.ok);
  assert.deepEqual(lesson.filters, {
    domainId: "first",
    moduleId: "alpha",
    lessonId: "reading",
  });
  assert.deepEqual(lesson.scope, { scopeType: "LESSON", scopeId: "reading" });
  assert.equal(lesson.normalizes, true);
  assert.equal(
    catalogFilterHref("quizzes", lesson, "en"),
    "/en/quizzes/?domain=first&module=alpha&lesson=reading",
  );
  assert.equal(
    catalogFilterHref("practice", lesson, "vi"),
    "/practice/?domain=first&module=alpha&lesson=reading",
  );
  const full = parse("?lesson=reading&domain=first&module=alpha");
  assert.ok(full.ok);
  assert.equal(full.normalizes, false);
  const module = parse("?module=beta");
  assert.ok(module.ok && module.normalizes);
  assert.deepEqual(module.scope, { scopeType: "MODULE", scopeId: "beta" });
});

test("bad, empty, hidden, duplicated and mismatched inputs never become Global implicitly", () => {
  for (const query of [
    "?domain=first&domain=first",
    "?lesson=reading&lesson=practice",
    "?module=",
    "?lesson=archived",
    "?module=alpha&domain=second",
    "?module=beta&lesson=reading",
    "?domain=second&lesson=reading",
    "?domain=FIRST",
    "?module=%2Falpha",
    "?domain=unknown&lesson=reading",
  ]) {
    const result = parse(query);
    assert.equal(result.ok, false, query);
    assert.equal(filters.choose(result, "domain", ""), result, query);
  }
  const reset = filters.reset();
  assert.ok(reset.ok);
  assert.deepEqual(reset.scope, { scopeType: "GLOBAL", scopeId: "global" });
});

test("changing parents drops only descendants and choices remain scoped", () => {
  const initial = parse("?lesson=reading");
  assert.ok(initial.ok);
  assert.deepEqual(
    filters.choices(initial).lessons.map(({ id }) => id),
    ["reading"],
  );
  const changed = filters.choose(initial, "domain", "second");
  assert.ok(changed.ok);
  assert.deepEqual(changed.filters, { domainId: "second" });
  assert.deepEqual(changed.scope, { scopeType: "DOMAIN", scopeId: "second" });
  const module = filters.choose(initial, "module", "");
  assert.ok(module.ok);
  assert.deepEqual(module.filters, { domainId: "first" });
  const lesson = filters.choose(initial, "lesson", "");
  assert.ok(lesson.ok);
  assert.deepEqual(lesson.filters, { domainId: "first", moduleId: "alpha" });
  assert.equal(filters.choose(initial, "module", "beta").ok, false);
});
