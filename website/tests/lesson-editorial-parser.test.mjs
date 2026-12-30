import assert from "node:assert/strict";
import { test } from "node:test";
import { parseLessonBody } from "../scripts/content/lesson-quality/scope.mjs";
import { lintEditorial } from "../scripts/content/lesson-quality/editorial.mjs";

test("real MDX parser excludes fenced examples and detects internal marker and visible answer", () => {
  const body = [
    "{/* REF-12 */}",
    "",
    "~~~mdx",
    "{/* REF-13 */}",
    "~~~",
    "",
    "<details>",
    "  <summary>Xem đáp án</summary>",
    "",
    "  Đáp án: A",
    "",
    "</details>",
    "",
    "Đáp án: B",
  ].join("\n");
  const tree = parseLessonBody({ path: "_example.mdx", body });
  const findings = lintEditorial(tree);
  assert.equal(
    findings.filter((f) => f.code === "ED-L01" && f.severity === "error")
      .length,
    1,
  );
  assert.equal(
    findings.filter((f) => f.code === "ED-L03" && f.severity === "error")
      .length,
    1,
  );
});
