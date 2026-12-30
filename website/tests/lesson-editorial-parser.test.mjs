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

test("shadow diagnostics use real GFM/MDX paragraph, table, heading and disclosure nodes", () => {
  const body = [
    "## Kết quả",
    "",
    "- Kiểm tra lại",
    "",
    "| Mục | Nội dung |",
    "| --- | --- |",
    "| A | " + "chữ ".repeat(46) + "|",
    "",
    "<details>",
    "<summary>Xem đáp án</summary>",
    "",
    "Đáp án: A",
    "",
    "</details>",
    "",
    "Đối chiếu sau khi thử",
    "",
    "**Test condition** (" + "chữ ".repeat(25) + ").",
    "",
    "Em thử lại.",
    "",
    "Bạn kiểm tra kết quả.",
  ].join("\n");
  const result = lintEditorial(
    parseLessonBody({ path: "_example.mdx", body }),
    [],
    { extended: true },
  );
  assert.deepEqual(result.map((f) => f.code).sort(), [
    "ED-L03",
    "ED-L08",
    "ED-L09",
    "ED-L13",
  ]);
  assert.ok(result.every((f) => f.severity === "warning"));
});

// Single calibration run on this draft PR; removed after corpus evidence is retrieved.
test("temporary whole corpus editorial shadow calibration", async () => {
  const { execFileSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  const cli = fileURLToPath(
    new URL(
      "../scripts/content/lesson-quality/editorial-cli.mjs",
      import.meta.url,
    ),
  );
  const audit = JSON.parse(
    execFileSync(process.execPath, [cli, "--audit"], {
      encoding: "utf8",
      maxBuffer: 32 * 1024 * 1024,
    }),
  );
  console.log(
    "EDITORIAL_CALIBRATION_META " +
      JSON.stringify({
        candidate: audit.candidate,
        scannedLessons: audit.scannedLessons,
        byRule: audit.byRule,
        config: audit.config,
      }),
  );
  for (const finding of audit.findings) {
    console.log("EDITORIAL_CALIBRATION_ROW " + JSON.stringify(finding));
  }
  assert.ok(audit.scannedLessons > 0);
});
