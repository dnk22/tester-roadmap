import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { readCanonicalSources } from "../../../scripts/content/canonical-input.mjs";
import {
  bankChangeSetSchema,
  createPublicationPlan,
  fingerprint,
  verifyPublicationManifest,
} from "../../../scripts/content/publication-plan.ts";
import { sortedManifest } from "../../../src/features/content/manifest/canonicalManifest.ts";
import { buildContentManifest } from "../../../src/features/content/manifest/contentManifest.ts";
import { createPracticeEngineRegistry } from "../../../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../../../src/features/practice/registry/representativePracticeEngines.ts";

const input = await readCanonicalSources(
  fileURLToPath(new URL("../../../src/", import.meta.url)),
);
const detachedPractice = process.argv[2];
if (detachedPractice) {
  assert.ok(
    !input.practices.some(({ data }) => data.id === "n01-system-observation"),
  );
  input.practices.push({
    source: "exact-stacked-practice.json",
    data: JSON.parse(await readFile(detachedPractice, "utf8")),
  });
}
assert.equal(input.practices.length, 1, "use the exact N01 Practice candidate");
assert.equal(input.practices[0]?.data.id, "n01-system-observation");
assert.equal(input.practices[0]?.data.status, "draft");

const bankDirectory = new URL(
  "../../../../question-bank/newbie/n01/",
  import.meta.url,
);
const files = (await readdir(bankDirectory)).filter((file) =>
  file.endsWith(".json"),
);
const authored = bankChangeSetSchema.parse(
  (
    await Promise.all(
      files.map(async (name) =>
        JSON.parse(await readFile(new URL(name, bankDirectory), "utf8")),
      ),
    )
  ).flat(),
);
assert.equal(authored.length, 72);
assert.ok(authored.every(({ question }) => question.status === "draft"));
const sourceRevision = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
const engines = createPracticeEngineRegistry(representativePracticeEngines);
const normal = buildContentManifest(input, sourceRevision, engines.resolve);
const empty = sortedManifest({
  schemaVersion: 1,
  domains: [],
  modules: [],
  lessons: [],
  assessments: [],
  practices: [],
});
assert.deepEqual(sortedManifest(normal), empty);
const published = (entries) =>
  entries.map(({ source, data }) => {
    assert.equal(data.status, "draft");
    return { source, data: { ...data, status: "published" } };
  });

// Only this in-memory copy is marked published. This script cannot contact a
// database; it checks the existing planner before the disposable stack phase.
const manifest = verifyPublicationManifest(
  buildContentManifest(
    {
      content: published(input.content),
      assessments: input.assessments,
      practices: published(input.practices),
    },
    sourceRevision,
    engines.resolve,
  ),
);
const questions = authored.map(({ question, reviewedPresentation }) => ({
  question: { ...question, status: "published" },
  reviewedPresentation,
}));
const before = {
  schemaVersion: 1,
  contentDigest: normal.contentDigest,
  questionBankRevision: "0",
  sourceRevision,
};
const plan = createPublicationPlan({
  current: {
    manifest: empty,
    questions: [],
    state: before,
    fingerprint: fingerprint({ manifest: empty, questions: [] }),
  },
  manifest,
  questions,
  sourceRevision,
  target: "offline-disposable-n01",
  initialize: false,
});
assert.equal(plan.review.kind, "COORDINATED");
assert.deepEqual(plan.review.affectedScopes, { lessons: 6, modules: 1 });
assert.equal(plan.review.after.questionBankRevision, "1");
assert.equal(plan.review.rows.length, 88);
for (const [family, count] of Object.entries({
  domain: 1,
  module: 1,
  lesson: 6,
  assessment: 7,
  practice: 1,
  question: 72,
}))
  assert.equal(
    plan.review.rows.filter(
      (entry) => entry.family === family && entry.action === "INSERT",
    ).length,
    count,
    family,
  );

console.log(
  JSON.stringify(
    {
      normalDigest: normal.contentDigest,
      rehearsalDigest: manifest.contentDigest,
      bankFingerprint: fingerprint(plan.effective.questions),
      scope: plan.review.affectedScopes,
      plannedRows: plan.review.rows.length,
    },
    null,
    2,
  ),
);
