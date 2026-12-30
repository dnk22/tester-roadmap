import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { gitReader, parseLessonBody, readLesson } from "./scope.mjs";
import {
  changedLessonPairs,
  editorialConfig,
  introducedFindings,
  lintEditorial,
  preferredTerms,
} from "./editorial.mjs";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const reader = gitReader(root);
const { values } = parseArgs({
  options: {
    base: { type: "string" },
    extended: { type: "boolean" },
    audit: { type: "boolean" },
  },
  strict: true,
});
const candidate = reader.commit("HEAD");
const audit = Boolean(values.audit);
const extended = audit || Boolean(values.extended);
assert.ok(
  !audit || !values.base,
  "--audit scans HEAD, not a diff; omit --base.",
);
const base = audit ? null : reader.commit(values.base || "HEAD^");
if (base)
  assert.ok(
    reader.isAncestor(base, candidate),
    "Editorial lint requires a verified ancestor baseline.",
  );
const lessonRoot = "website/src/content/docs/learn/";
const pairs = audit
  ? reader
      .paths(candidate, lessonRoot)
      .filter((p) => /(?:^|\/)_.*\.mdx$/u.test(p))
      .map((path) => ({ path, previous: null }))
  : changedLessonPairs(
      reader.git(
        "diff",
        "--find-renames",
        "--name-status",
        "-z",
        base,
        candidate,
        "--",
        lessonRoot,
      ),
      lessonRoot,
    );
const vocabulary = "docs/content-production/vocabulary/";
const terms = (ref) =>
  preferredTerms(
    reader
      .paths(ref, vocabulary)
      .filter((p) => p.endsWith(".md") && !p.endsWith("/README.md"))
      .map((p) => reader.read(ref, p)),
  );
const currentTerms = pairs.length ? terms(candidate) : [];
const previousTerms = base && pairs.length ? terms(base) : [];
let scannedLessons = 0;
const lint = (ref, path, vocabularyTerms, extendedMode) => {
  if (!path) return [];
  const lesson = readLesson(path, reader.read(ref, path));
  if (!lesson) return [];
  if (ref === candidate && extendedMode === extended) scannedLessons++;
  return lintEditorial(parseLessonBody(lesson), vocabularyTerms, {
    extended: extendedMode,
  });
};
const findings = pairs.flatMap(({ path, previous }) =>
  introducedFindings(
    lint(base, previous, previousTerms, extended),
    lint(candidate, path, currentTerms, extended),
  ).map((finding) => ({ path, ...finding })),
);
const byRule = {};
for (const finding of findings) {
  const entry = (byRule[finding.code] ??= { findings: 0, files: new Set() });
  entry.findings++;
  entry.files.add(finding.path);
}
const report = { candidate, base, changedLessons: pairs.length, findings };
if (extended)
  Object.assign(report, {
    mode: audit ? "corpus-audit" : "shadow-diff",
    scannedLessons,
    config: editorialConfig,
    byRule: Object.fromEntries(
      Object.entries(byRule).map(([rule, item]) => [
        rule,
        { findings: item.findings, files: item.files.size },
      ]),
    ),
    falsePositiveRate: null, // Only human-labelled diagnostics can establish precision.
  });
console.log(JSON.stringify(report, null, 2));
if (!audit && findings.some((finding) => finding.severity === "error"))
  process.exitCode = 1;
