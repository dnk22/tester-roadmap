// Deterministic editorial diagnostics over the same parsed MDX as lesson QA.
// Only explicit internal marker leakage and clearly exposed answer markers block.
const internal = /\b(?:REF[-_ ]?\d+|CP-0\d|AR-0\d|TODO|FIXME|INTERNAL)\b/iu;
const escaped = (value) => value.replace(/[.*+?^$\{\}()|[\]\\]/gu, "\\$&");
const skipped = new Set([
  "code",
  "inlineCode",
  "mdxjsEsm",
  "definition",
  "link",
  "linkReference",
  "image",
  "imageReference",
]);
const answer = /^(?:Đáp án|Lời giải)\s*:/iu;
const compare = /Đối chiếu sau khi tự trả lời/iu;
const compareExtended = /Đối chiếu sau khi (?:tự trả lời|thử)/iu;

// Shadow calibration only. Vietnamese whitespace-delimited units are not model tokens.
export const editorialConfig = Object.freeze({
  paragraphWords: 90,
  sentenceWords: 45,
  tableCellWords: 45,
  annotationWords: 24,
  repeatSentenceWords: 8,
  repeatAllowlist: Object.freeze([
    "Nếu chưa thấy đủ các cột, cuộn ngang trong bảng.",
    "Trên màn hình hẹp, bạn có thể cuộn ngang bảng để đọc trọn nội dung.",
  ]),
  denseTerms: Object.freeze(["lượt", "đối chiếu", "căn cứ", "phiếu"]),
  denseMinimum: 12,
  denseRatio: 0.025,
});
const wordCount = (s) => (s.match(/[\p{L}\p{N}]+/gu) ?? []).length;
const normalized = (s) =>
  s.normalize("NFC").replace(/\s+/gu, " ").trim().toLocaleLowerCase("vi");
const sentences = new Intl.Segmenter("vi", { granularity: "sentence" });
const literalTerm = (term) =>
  new RegExp(
    "(?<![\\p{L}\\p{N}])" + escaped(term) + "(?![\\p{L}\\p{N}])",
    "giu",
  );

export function preferredTerms(markdown) {
  return markdown
    .flatMap((content) =>
      [...content.matchAll(/^\|\s*([^|]+?)\s*\|/gmu)].map((m) =>
        m[1].trim().replace(/\s+\([^)]*\)$/u, ""),
      ),
    )
    .filter(
      (term) =>
        /^[A-Za-z][A-Za-z -]+$/u.test(term) &&
        (term.includes(" ") || term === "Port") &&
        !["Preferred term", "Topic owner"].includes(term),
    );
}

function nodeText(node) {
  if (skipped.has(node.type)) return "";
  if (node.type === "text") return node.value;
  return (node.children ?? []).map(nodeText).join("");
}

// Preserve sentence boundaries across inline code and visible link labels for shadow
// metrics only. Do not feed protected code into vocabulary/voice or duplicate rules.
function shadowText(node) {
  if (node.type === "inlineCode") return "⟦code⟧";
  if (node.type === "link" || node.type === "linkReference")
    return (node.children ?? []).map(shadowText).join("");
  if (skipped.has(node.type)) return "";
  if (node.type === "text") return node.value;
  return (node.children ?? []).map(shadowText).join("");
}

// The real MDX parser can place inline JSX inside Markdown paragraph
// wrappers (notably an inline <summary> inside a flow <details>).
function disclosureSummary(node) {
  for (const child of node.children ?? []) {
    if (child.name === "summary") return nodeText(child);
    if (child.type === "paragraph") {
      const nested = disclosureSummary(child);
      if (nested) return nested;
    }
  }
  return "";
}

function trailingDisclosure(node) {
  if (node?.name === "details") return node;
  if (node?.type !== "paragraph") return null;
  const children = (node.children ?? []).filter(
    (child) => child.type !== "text" || child.value.trim(),
  );
  return children.length === 1 && children[0].name === "details"
    ? children[0]
    : null;
}

export function lintEditorial(
  tree,
  terms = [],
  { extended = false, config = editorialConfig } = {},
) {
  const findings = [];
  function report(code, severity, node, excerpt) {
    findings.push({
      code,
      severity,
      line: node.position?.start?.line ?? null,
      excerpt: excerpt.trim(),
    });
  }
  const prose = [];
  const seenSentences = new Set();
  const repeatAllowlist = new Set(
    (config.repeatAllowlist ?? []).map(normalized),
  );
  function shadow(node) {
    if (node.type === "heading") {
      const visible = nodeText(node);
      // A valid heading followed by a separate list is not a finding.
      if (/\s(?:[-*+]\s+|\d+\.\s+)\S/u.test(visible))
        report("ED-L12", "warning", node, visible);
    }
    if (node.type === "tableCell") {
      const visible = shadowText(node);
      if (wordCount(visible) > config.tableCellWords)
        report("ED-L08", "warning", node, visible);
    }
    if (node.type !== "paragraph") return;
    const visible = shadowText(node).trim();
    if (!visible) return;
    prose.push({ node, visible });
    if (wordCount(visible) > config.paragraphWords)
      report("ED-L05", "warning", node, visible);
    for (const { segment } of sentences.segment(visible)) {
      const count = wordCount(segment);
      if (count > config.sentenceWords)
        report("ED-L07", "warning", node, segment);
      const key = normalized(segment);
      if (
        count >= config.repeatSentenceWords &&
        /[.!?…]$/u.test(key) &&
        !repeatAllowlist.has(key) &&
        !key.includes("⟦code⟧")
      ) {
        if (seenSentences.has(key)) report("ED-L10", "warning", node, segment);
        seenSentences.add(key);
      }
    }
    // A long explanatory parenthesis immediately after a bold term.
    const children = node.children ?? [];
    for (let i = 0; i + 1 < children.length; i++) {
      if (children[i].type !== "strong" || children[i + 1].type !== "text")
        continue;
      const annotation = children[i + 1].value.match(/^\s*\(([^()]+)\)/u);
      if (annotation && wordCount(annotation[1]) > config.annotationWords)
        report(
          "ED-L09",
          "warning",
          node,
          nodeText(children[i]) + " " + annotation[0].trim(),
        );
    }
    if (
      /(?:^|[.!?]\s+)(?:khi in (?:bài|trang|tài liệu)|(?:trong|với|ở) bản in|hướng dẫn in|in bài này ra)\b/iu.test(
        visible,
      )
    )
      report("ED-L11", "warning", node, visible);
  }
  function inspect(node) {
    if (skipped.has(node.type)) return;
    if (
      ["mdxFlowExpression", "mdxTextExpression", "html"].includes(node.type)
    ) {
      const value = node.value ?? "";
      // Do not inspect ordinary JS expression contents, example code or imported props.
      const comment = /^(?:\s*\/\*[\s\S]*\*\/\s*|\s*<!--[\s\S]*-->\s*)$/u.test(
        value,
      );
      if (comment)
        report(
          "ED-L01",
          internal.test(value) ? "error" : "warning",
          node,
          value,
        );
      return;
    }
    if (extended) shadow(node);
    if (node.type === "text") {
      const value = node.value;
      if (/\b(?:TODO|FIXME)\b/u.test(value))
        report("ED-L01", "warning", node, value);
      for (const match of value.matchAll(/\([^()\n]+\)\s+\([^()\n]+\)/gu))
        report("ED-L02", "warning", node, match[0]);
      for (const term of terms) {
        const pattern = new RegExp("\\b" + escaped(term) + "\\b", "giu");
        for (const match of value.matchAll(pattern))
          if (match[0] !== term)
            report("ED-L04", "warning", node, match[0] + " → " + term);
      }
      // Numbers are contextual (ports, identifiers, test data, years). Never auto-fix.
      for (const match of value.matchAll(
        /(?<!\w)(?<!\d[.,])\d{5,}(?!\w|[.,]\d)/gu,
      ))
        report("ED-L04", "warning", node, match[0]);
    }
    const siblings = node.children ?? [];
    for (let i = 0; i < siblings.length; i++) {
      const prior = siblings[i - 1];
      const current = siblings[i];
      const disclosure = trailingDisclosure(prior);
      if (disclosure) {
        const visible = nodeText(current).trimStart();
        const next = nodeText(
          siblings[i + 1] ?? { type: "text", value: "" },
        ).trimStart();
        const summary = disclosureSummary(disclosure).replace(/\s+/gu, " ");
        if (
          answer.test(visible) &&
          /(?:đáp án|lời giải|tự trả lời)/iu.test(summary)
        )
          report("ED-L03", "error", current, visible);
        else if (compare.test(visible))
          report(
            "ED-L03",
            answer.test(next) ? "error" : "warning",
            current,
            visible,
          );
        else if (extended && compareExtended.test(visible))
          report("ED-L03", "warning", current, visible);
      }
      inspect(current);
    }
  }
  inspect(tree);
  if (extended && prose.length) {
    const all = prose.map(({ visible }) => visible).join(" ");
    const total = wordCount(all);
    const counts = config.denseTerms.map((term) => [
      term,
      (all.match(literalTerm(term)) ?? []).length,
    ]);
    const hits = counts.reduce((sum, [, count]) => sum + count, 0);
    if (hits >= config.denseMinimum && hits / total >= config.denseRatio)
      report(
        "ED-L06",
        "warning",
        prose[0].node,
        counts
          .filter(([, n]) => n)
          .map(([term, n]) => term + ": " + n)
          .join("; "),
      );
    const em = prose.find(({ visible }) => literalTerm("em").test(visible));
    const ban = prose.find(({ visible }) => literalTerm("bạn").test(visible));
    if (em && ban) report("ED-L13", "warning", em.node, "em / bạn");
  }
  return findings;
}

// Compare occurrences, not line numbers. Previously known identical diagnostics
// are not made new failures by unrelated edits or a move.
export function introducedFindings(before, after) {
  const key = (f) => JSON.stringify([f.code, f.severity, f.excerpt]);
  const counts = new Map();
  for (const f of before) counts.set(key(f), (counts.get(key(f)) ?? 0) + 1);
  return after.filter((f) => {
    const n = counts.get(key(f)) ?? 0;
    if (n) counts.set(key(f), n - 1);
    return !n;
  });
}

export function changedLessonPairs(nulDiff, root) {
  const fields = nulDiff.split("\0");
  const pairs = [];
  const eligible = (p) => p?.startsWith(root) && /(?:^|\/)_.*\.mdx$/u.test(p);
  for (let i = 0; i < fields.length && fields[i]; ) {
    const status = fields[i++];
    const old = fields[i++];
    const rename = status.startsWith("R");
    const copy = status.startsWith("C");
    const current = rename || copy ? fields[i++] : old;
    if (status.startsWith("D") || !eligible(current)) continue;
    pairs.push({
      path: current,
      previous:
        (rename || status.startsWith("M")) && eligible(old) ? old : null,
    });
  }
  return pairs;
}
