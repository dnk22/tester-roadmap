import assert from "node:assert/strict";
import test from "node:test";
import {
  assertLabAssetInventory,
  selectsF07Lab,
} from "./fixtures/lesson-quality/f07-project-c-lab-preview.mjs";

function unit({
  moduleId = "foundation-f07",
  kind = "lesson",
  status = "draft",
  id = "foundation-f07-sample",
  selectedId = id,
} = {}) {
  return {
    lesson: {
      id: selectedId,
      status,
      source: `---
id: ${id}
moduleId: ${moduleId}
kind: ${kind}
status: ${status}
---
`,
    },
  };
}

test("Lab is selected only by exact canonical F07 Draft lesson units", () => {
  assert.equal(selectsF07Lab([]), false);
  assert.equal(selectsF07Lab([unit()]), true);
  assert.equal(selectsF07Lab([unit({ status: "published" })]), false);
  assert.equal(selectsF07Lab([unit({ moduleId: "foundation-f070" })]), false);
  assert.equal(selectsF07Lab([unit({ kind: "overview" })]), false);
  assert.equal(
    selectsF07Lab([unit({ selectedId: "not-the-selected-id" })]),
    false,
  );
  const inconsistent = unit();
  inconsistent.lesson.source = inconsistent.lesson.source.replace(
    "status: draft",
    "status: published",
  );
  assert.equal(selectsF07Lab([inconsistent]), false);
});

test("Lab inventory rejects unselected assets and selected missing, invalid or extra resources", () => {
  const teaching = "_astro/project-c-demo.X.html";
  const binding = {
    lab: "/_astro/project-c-lab.A.html",
    fixture: "/_astro/project-c-lab-fixture.B.json",
    workbook: "/_astro/project-c-lab-workbook.C.xlsx",
    guide: "/_astro/project-c-lab-review.D.html",
  };
  const paths = Object.values(binding).map((path) => path.slice(1));
  assert.doesNotThrow(() => assertLabAssetInventory([teaching], null));
  assert.throws(() => assertLabAssetInventory([teaching, paths[0]], null));
  assert.doesNotThrow(() =>
    assertLabAssetInventory([teaching, ...paths], binding),
  );
  assert.throws(() =>
    assertLabAssetInventory([teaching, ...paths.slice(0, -1)], binding),
  );
  assert.throws(() =>
    assertLabAssetInventory(
      [teaching, ...paths, "_astro/project-c-lab-review.EXTRA.html"],
      binding,
    ),
  );
  assert.throws(() =>
    assertLabAssetInventory(paths, { ...binding, fixture: binding.guide }),
  );
  assert.throws(() =>
    assertLabAssetInventory(paths, {
      ...binding,
      workbook: "https://example.invalid" + binding.workbook,
    }),
  );
});
