import assert from "node:assert/strict";
import { test } from "node:test";
import {
  changedLessonPairs,
  introducedFindings,
  lintEditorial,
  preferredTerms,
} from "../scripts/content/lesson-quality/editorial.mjs";
const text = (value) => ({
  type: "text",
  value,
  position: { start: { line: 2 } },
});
const paragraph = (value) => ({ type: "paragraph", children: [text(value)] });
const tree = (...children) => ({ type: "root", children });

test("internal markers, adjacent glosses and canonical vocabulary/number formats", () => {
  const terms = preferredTerms([
    "| Feature Flag | gloss | details |\n| Port | gloss | details |",
  ]);
  const found = lintEditorial(
    tree(
      { type: "mdxFlowExpression", value: "/* REF-12 */" },
      paragraph("Feature flag (giải thích) (thừa) port 50000."),
    ),
    terms,
  );
  assert.deepEqual(
    found.map((f) => f.code),
    ["ED-L01", "ED-L02", "ED-L04", "ED-L04", "ED-L04"],
  );
  assert.equal(found[0].severity, "error");
  assert.ok(found.slice(1).every((f) => f.severity === "warning"));
});

test("do not flag protected code, HTML examples or JSX expression strings", () => {
  assert.deepEqual(
    lintEditorial(
      tree(
        { type: "code", value: "TODO 50000" },
        { type: "inlineCode", value: "port" },
        { type: "mdxTextExpression", value: '"{/* REF-12 */}"' },
      ),
      ["Port"],
    ),
    [],
  );
});

test("explicit exposed answer after answer disclosure is blocking; closed answer and generic debrief are not", () => {
  const detail = {
    type: "mdxJsxFlowElement",
    name: "details",
    children: [
      {
        type: "mdxJsxFlowElement",
        name: "summary",
        children: [text("Xem đáp án")],
      },
      paragraph("Đáp án: A"),
    ],
  };
  assert.deepEqual(lintEditorial(tree(detail)), []);
  assert.equal(
    lintEditorial(tree(detail, paragraph("Đáp án: A")))[0].severity,
    "error",
  );
  assert.equal(
    lintEditorial(tree(detail, paragraph("Đối chiếu sau khi tự trả lời")))[0]
      .severity,
    "warning",
  );
  assert.equal(
    lintEditorial(
      tree(
        detail,
        paragraph("Đối chiếu sau khi tự trả lời"),
        paragraph("Lời giải: A"),
      ),
    )[0].severity,
    "error",
  );
});

test("existing diagnostics survive line movements; extra duplicate is new", () => {
  const result = lintEditorial(tree(paragraph("port")), ["Port"]);
  assert.deepEqual(
    introducedFindings(result, [{ ...result[0], line: 10 }]),
    [],
  );
  assert.equal(introducedFindings(result, [...result, ...result]).length, 1);
});

test("rename preserves baseline while new/copy file has none", () => {
  const root = "website/src/content/docs/learn/";
  const a = root + "_a.mdx",
    b = root + "_b.mdx";
  assert.deepEqual(
    changedLessonPairs(["R100", a, b, "A", a, "D", b, ""].join("\0"), root),
    [
      { path: b, previous: a },
      { path: a, previous: null },
    ],
  );
});
