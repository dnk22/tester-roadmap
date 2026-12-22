import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { inspectLesson } from "./inspect.mjs";

export async function inspectUnit(dist, unit, routes) {
  const { lesson, mode } = unit;
  const rendered = [];
  const issues = [];
  if (!routes?.length)
    issues.push(
      "CP-QG10: no emitted canonical route for selected lesson source.",
    );
  for (const { path, source, shellLocale } of routes ?? []) {
    assert.equal(
      source,
      lesson.path,
      path + ": canonical artifact source mismatch",
    );
    const html = await readFile(join(dist, path, "index.html"), "utf8");
    const item = { ...inspectLesson(html, lesson, path), shellLocale };
    if (
      lesson.status === "draft" &&
      (!/data-content-draft/u.test(html) ||
        /(?:data-runtime-lesson|data-canonical-lesson-quiz)=/u.test(html) ||
        !/noindex,nofollow/u.test(html))
    )
      issues.push(
        path + ": Draft artifact is not isolated from runtime/indexing.",
      );
    if (mode === "lesson")
      issues.push(...item.issues.map((issue) => path + ": " + issue));
    else {
      // Do not retroactively grade or require new web interactions for a Summary-only edit.
      item.interactions = [];
      item.representations = [];
      item.diagnostics = [];
    }
    rendered.push(item);
  }
  return {
    key: unit.key,
    mode,
    source: lesson.digest,
    summary: unit.summary?.digest ?? null,
    status: lesson.status,
    rendered,
    issues,
  };
}
