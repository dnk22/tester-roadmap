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

const shadow = (root, config) =>
  lintEditorial(root, [], { extended: true, ...(config ? { config } : {}) });
const codes = (root) => shadow(root).map((f) => f.code);
const words = (n) =>
  Array.from(
    { length: n },
    (_, i) => "word" + String.fromCharCode(97 + (i % 26)),
  ).join(" ");

test("shadow thresholds warn only above the limit and default CI is unchanged", () => {
  const large = tree(paragraph(words(91) + "."));
  assert.deepEqual(lintEditorial(large), []);
  assert.deepEqual(codes(large), ["ED-L05", "ED-L07"]);
  assert.ok(shadow(large).every((f) => f.severity === "warning"));
  assert.deepEqual(codes(tree(paragraph(words(45) + "."))), []);
  assert.deepEqual(
    codes(
      tree(paragraph(words(45) + ". " + words(45).replace(/^w/, "W") + "!")),
    ),
    [],
  );
  assert.deepEqual(
    codes(tree({ type: "tableCell", children: [text(words(46))] })),
    ["ED-L08"],
  );
  assert.deepEqual(
    codes(tree({ type: "tableCell", children: [text(words(45))] })),
    [],
  );
});

test("dense vocabulary uses Unicode word boundaries and requires a minimum count", () => {
  assert.deepEqual(
    codes(tree(paragraph("Bạn căn cứ vào phiếu để đối chiếu một lượt."))),
    [],
  );
  assert.ok(
    codes(
      tree(paragraph("lượt, đối chiếu, căn cứ, phiếu. ".repeat(3))),
    ).includes("ED-L06"),
  );
  assert.ok(
    !codes(tree(paragraph("lượtx phiếux căn cứx ".repeat(20)))).includes(
      "ED-L06",
    ),
  );
});

test("long bold-term gloss, repeated full sentence and legitimate short gloss", () => {
  const bold = { type: "strong", children: [text("Test condition")] };
  assert.deepEqual(
    codes(
      tree({
        type: "paragraph",
        children: [bold, text(" (" + words(25) + ").")],
      }),
    ),
    ["ED-L09"],
  );
  assert.deepEqual(
    codes(
      tree({
        type: "paragraph",
        children: [bold, text(" (điều kiện kiểm thử).")],
      }),
    ),
    [],
  );
  const repeated = "Bạn nên kiểm tra kết quả trước khi ghi lỗi.";
  assert.deepEqual(codes(tree(paragraph(repeated), paragraph(repeated))), [
    "ED-L10",
  ]);
  assert.deepEqual(
    codes(tree(paragraph("Đúng rồi."), paragraph("Đúng rồi."))),
    [],
  );
});

test("print directions, stuck list and inconsistent learner address are advisory", () => {
  assert.deepEqual(
    codes(tree(paragraph("Khi in bài này, hãy chọn giấy A4."))),
    ["ED-L11"],
  );
  assert.deepEqual(codes(tree(paragraph("Máy in không nhận lệnh."))), []);
  assert.deepEqual(
    codes(
      tree({
        type: "heading",
        children: [text("Kết quả - Kiểm tra lại dữ liệu")],
      }),
    ),
    ["ED-L12"],
  );
  assert.deepEqual(
    codes(
      tree(
        { type: "heading", children: [text("Kết quả")] },
        { type: "list", children: [paragraph("Kiểm tra lại dữ liệu")] },
      ),
    ),
    [],
  );
  assert.deepEqual(
    codes(tree(paragraph("Em thử lại."), paragraph("Bạn kiểm tra kết quả."))),
    ["ED-L13"],
  );
  assert.deepEqual(
    codes(tree(paragraph("Bạn kiểm tra xem hệ thống báo lỗi gì."))),
    [],
  );
  assert.deepEqual(
    codes(
      tree({ type: "code", value: "Em và bạn. Khi in bài này. " + words(100) }),
    ),
    [],
  );
});

test("new debrief marker after disclosure is shadow warning, not another blocking gate", () => {
  const disclosure = {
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
  const root = tree(disclosure, paragraph("Đối chiếu sau khi thử"));
  assert.deepEqual(lintEditorial(root), []);
  assert.deepEqual(codes(root), ["ED-L03"]);
  assert.equal(shadow(root)[0].severity, "warning");
  assert.deepEqual(introducedFindings(shadow(root), shadow(root)), []);
});

test("calibration preserves necessary table cues, inline code and first-use gloss", () => {
  const cue = "Nếu chưa thấy đủ các cột, cuộn ngang trong bảng.";
  assert.deepEqual(codes(tree(paragraph(cue), paragraph(cue))), []);
  const term = { type: "strong", children: [text("Equivalence Partitioning")] };
  assert.deepEqual(
    codes(
      tree({
        type: "paragraph",
        children: [
          term,
          text(
            " (EP, chia dữ liệu thành các nhóm dự kiến có cùng cách xử lý, rồi chọn giá trị thử đại diện).",
          ),
        ],
      }),
    ),
    [],
  );
  const line = {
    type: "paragraph",
    children: [
      text("Bạn kiểm tra mã "),
      { type: "inlineCode", value: "em bạn TODO 50000" },
      text(". "),
      text("Bạn quan sát phản hồi."),
    ],
  };
  assert.deepEqual(codes(tree(line)), []);
});
