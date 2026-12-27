import { overviewCount } from "../src/features/learning/learningMetadata.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { overviewHeadings } from "../src/features/learning/overviewHeadings.ts";

test("overview TOC follows the rendered order without losing native Markdown labels", () => {
  const native = { depth: 2, slug: "native", text: "Native label" };
  const html = `
    <h1 id="_top">Title</h1>
    <h2 id="native">Native label <a href="#native">#</a></h2>
    <section><h2 id="objectives"><svg></svg> Goals &amp; examples</h2></section>
    <h2>No anchor</h2><h2 id="empty"> </h2>
    <h2 id="module-lesson-list">Lessons</h2>
  `;
  assert.deepEqual(overviewHeadings(html, [native]), [
    native,
    { depth: 2, slug: "objectives", text: "Goals & examples" },
    { depth: 2, slug: "module-lesson-list", text: "Lessons" },
  ]);
  assert.throws(
    () => overviewHeadings(html + '<h2 id="native">Collision</h2>', [native]),
    /Duplicate overview heading/,
  );
  assert.deepEqual(
    overviewHeadings('<h2 id="domain-chapter-list">Chapters</h2>', []),
    [],
  );
});

test("overview shows accessible draft lesson counts without altering published-only counts", () => {
  assert.equal(overviewCount("module", 0, 10, "vi"), "10 bài học bản nháp");
  assert.equal(overviewCount("module", 0, 10, "en"), "10 draft lessons");
  assert.equal(
    overviewCount("module", 1, 1, "en"),
    "1 lesson · 1 draft lesson",
  );
  assert.equal(overviewCount("module", 1, 0, "vi"), "1 bài học");
  assert.equal(overviewCount("module", 0, undefined, "en"), "0 lessons");
  assert.equal(overviewCount("domain", 1, 2, "en"), "1 chapter");
});
