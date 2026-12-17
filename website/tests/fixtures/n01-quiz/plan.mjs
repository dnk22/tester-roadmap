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
assert.equal(
  input.practices.length,
  1,
  "use the exact integrated N01 Practice",
);
assert.equal(input.practices[0]?.data.id, "n01-system-observation");
assert.equal(input.practices[0]?.data.status, "published");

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
assert.ok(authored.length > 0);
assert.ok(authored.every(({ question }) => question.status !== "draft"));
const sourceRevision = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
const engines = createPracticeEngineRegistry(representativePracticeEngines);
const empty = sortedManifest({
  schemaVersion: 1,
  domains: [],
  modules: [],
  lessons: [],
  assessments: [],
  practices: [],
});
const baseline = buildContentManifest(
  { content: [], assessments: [], practices: [] },
  sourceRevision,
  engines.resolve,
);
const manifest = verifyPublicationManifest(
  buildContentManifest(input, sourceRevision, engines.resolve),
);
assert.notEqual(manifest.contentDigest, baseline.contentDigest);
const before = {
  schemaVersion: 1,
  contentDigest: baseline.contentDigest,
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
  questions: authored,
  sourceRevision,
  target: "offline-disposable-n01",
  initialize: false,
});
assert.equal(plan.review.kind, "COORDINATED");
assert.deepEqual(plan.review.affectedScopes, { lessons: 6, modules: 1 });
assert.equal(plan.review.after.questionBankRevision, "1");
const expectedInserts = {
  domain: 1,
  module: 1,
  lesson: 6,
  assessment: 7,
  practice: 1,
  question: authored.length,
};
assert.equal(
  plan.review.rows.length,
  Object.values(expectedInserts).reduce((sum, count) => sum + count, 0),
);
for (const [family, count] of Object.entries(expectedInserts))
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
      baselineDigest: baseline.contentDigest,
      releaseDigest: manifest.contentDigest,
      bankFingerprint: fingerprint(plan.effective.questions),
      scope: plan.review.affectedScopes,
      plannedRows: plan.review.rows.length,
    },
    null,
    2,
  ),
);
