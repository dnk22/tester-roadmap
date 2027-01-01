import assert from "node:assert/strict";
import test from "node:test";
import {
  assertLabAssetInventory,
  labRoutes,
  noGuideInInitialSource,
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
  const routes = labRoutes.map((route) => route.slice(1) + "index.html");
  const paths = [
    ...routes,
    ...Object.values(binding).map((path) => path.slice(1)),
  ];
  assert.doesNotThrow(() => assertLabAssetInventory([teaching], null));
  for (const path of paths)
    assert.throws(() => assertLabAssetInventory([teaching, path], null));
  assert.throws(() =>
    assertLabAssetInventory([teaching, ...paths, "en/" + routes[0]], binding),
  );
  assert.throws(() => assertLabAssetInventory(paths.slice(1), binding));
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

test("Before reveal, exact guide href is forbidden except for the neutral page and bodies are always forbidden", () => {
  const guide = "/_astro/project-c-lab-review.Abc-123.html";
  assert.doesNotThrow(() =>
    noGuideInInitialSource(
      '<a href="/project-lab/self-check/">Tiếp tục</a>',
      guide,
    ),
  );
  assert.throws(() =>
    noGuideInInitialSource('<a href="' + guide + '">Mở</a>', guide),
  );
  assert.throws(() =>
    noGuideInInitialSource(
      String.raw`\u002f_astro\x2fproject-c-lab-review.Abc-123.html`,
      guide,
    ),
  );
  assert.doesNotThrow(() =>
    noGuideInInitialSource('<a href="' + guide + '">Mở</a>', guide, {
      allowHref: true,
    }),
  );
  for (const text of [
    "Tự đối chiếu sau Project Lab",
    "Bảy nhóm tự đối chiếu",
    "Ví dụ làm mẫu nối được đến từng dòng",
    "bay-nhom-tu-doi-chieu",
    String.raw`V\u00ed d\u1ee5 l\u00e0m m\u1eabu n\u1ed1i \u0111\u01b0\u1ee3c \u0111\u1ebfn t\u1eebng d\u00f2ng`,
  ]) {
    assert.throws(() => noGuideInInitialSource(text, guide));
    assert.throws(() =>
      noGuideInInitialSource(text, guide, { allowHref: true }),
    );
  }
});
