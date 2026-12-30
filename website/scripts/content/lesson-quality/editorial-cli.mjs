import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { gitReader, parseLessonBody, readLesson } from "./scope.mjs";
import {
  changedLessonPairs,
  introducedFindings,
  lintEditorial,
  preferredTerms,
} from "./editorial.mjs";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const reader = gitReader(root);
const { values } = parseArgs({
  options: { base: { type: "string" } },
  strict: true,
});
const candidate = reader.commit("HEAD");
const base = reader.commit(values.base || "HEAD^");
assert.ok(
  reader.isAncestor(base, candidate),
  "Editorial lint requires a verified ancestor baseline.",
);
const lessonRoot = "website/src/content/docs/learn/";
const diff = reader.git(
  "diff",
  "--find-renames",
  "--name-status",
  "-z",
  base,
  candidate,
  "--",
  lessonRoot,
);
const pairs = changedLessonPairs(diff, lessonRoot);
const vocabulary = "docs/content-production/vocabulary/";
const terms = (ref) =>
  preferredTerms(
    reader
      .paths(ref, vocabulary)
      .filter((p) => p.endsWith(".md") && !p.endsWith("/README.md"))
      .map((p) => reader.read(ref, p)),
  );
const currentTerms = pairs.length ? terms(candidate) : [];
const previousTerms = pairs.length ? terms(base) : [];
const lint = (ref, path, vocabularyTerms) => {
  if (!path) return [];
  const lesson = readLesson(path, reader.read(ref, path));
  return lesson ? lintEditorial(parseLessonBody(lesson), vocabularyTerms) : [];
};
const findings = pairs.flatMap(({ path, previous }) =>
  introducedFindings(
    lint(base, previous, previousTerms),
    lint(candidate, path, currentTerms),
  ).map((finding) => ({ path, ...finding })),
);
console.log(
  JSON.stringify(
    { candidate, base, changedLessons: pairs.length, findings },
    null,
    2,
  ),
);
if (findings.some((finding) => finding.severity === "error"))
  process.exitCode = 1;
