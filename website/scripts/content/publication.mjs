import { execFileSync } from "node:child_process";
import { open, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  bankChangeSetSchema,
  createPublicationPlan,
  fingerprint,
  fingerprintPublicationRequest,
  matchesPublishedPlan,
  publicationReviewSchema,
  publicationSnapshotSchema,
  verifyPublicationManifest,
} from "./publication-plan.ts";

import {
  parseLocalDatabase,
  queryPublication,
} from "./publication-transport.mjs";

const checkout = fileURLToPath(new URL("../../", import.meta.url));
const limit = 32 * 1024 * 1024;

async function readJson(path, parse, label) {
  const file = await open(path, "r");
  try {
    const info = await file.stat();
    if (!info.isFile() || info.size > limit)
      throw new Error("Input must be a bounded regular file: " + label);
    try {
      const data = await file.readFile("utf8");
      if (Buffer.byteLength(data, "utf8") > limit)
        throw new Error("Input too large");
      return parse(JSON.parse(data));
    } catch (error) {
      // Do not echo input text or authored grading keys, even on parser errors.
      const issue = Array.isArray(error?.issues)
        ? error.issues[0]?.path?.join(".")
        : "";
      throw new Error("Invalid " + label + (issue ? " at " + issue : "") + ".");
    }
  } finally {
    await file.close();
  }
}

async function run() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      "dry-run": { type: "boolean" },
      apply: { type: "boolean" },
      initialize: { type: "boolean" },
      input: { type: "string" },
      questions: { type: "string" },
      plan: { type: "string" },
      target: { type: "string" },
      "source-revision": { type: "string" },
    },
  });
  const [mode] = positionals;
  const sourceRevision = values["source-revision"];
  const target = values.target;
  const initialize = values.initialize ?? false;
  if (
    positionals.length !== 1 ||
    !["manifest", "bank"].includes(mode) ||
    Boolean(values["dry-run"]) === Boolean(values.apply) ||
    !sourceRevision ||
    !target ||
    !values.plan ||
    (mode === "manifest"
      ? !values.input
      : values.input || !values.questions || initialize)
  ) {
    throw new Error(
      "Use exactly one of --dry-run/--apply with --target local:<port>/<database>, --source-revision and --plan. content:sync requires --input <canonical-manifest.json> (optional --questions); the low-level bank fixture command requires --questions.",
    );
  }
  const head = execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: checkout,
    encoding: "utf8",
  }).trim();
  if (!/^[a-f0-9]{40}$/u.test(sourceRevision) || sourceRevision !== head)
    throw new Error("Source revision must match the checked-out Git commit.");
  const db = parseLocalDatabase(process.env.TESTERLAB_PUBLISH_DB_URL, target);
  const manifest = values.input
    ? await readJson(
        values.input,
        verifyPublicationManifest,
        "canonical manifest",
      )
    : undefined;
  if (manifest && manifest.sourceRevision !== sourceRevision)
    throw new Error(
      "Manifest provenance differs from the reviewed source revision.",
    );
  const questions = values.questions
    ? await readJson(
        values.questions,
        (data) => bankChangeSetSchema.parse(data),
        "bank change set",
      )
    : [];
  const request = { target, sourceRevision, manifest, questions, initialize };
  const review = values.apply
    ? await readJson(
        values.plan,
        (data) => publicationReviewSchema.parse(data),
        "review plan",
      )
    : undefined;
  if (
    review &&
    (review.target !== target ||
      review.sourceRevision !== sourceRevision ||
      review.requestedFingerprint !== fingerprintPublicationRequest(request))
  ) {
    throw new Error(
      "Target, source revision or inputs no longer match the review plan.",
    );
  }
  const observed = publicationSnapshotSchema.safeParse(
    await queryPublication(db, "snapshot"),
  );
  if (!observed.success)
    throw new Error("Invalid canonical local publication snapshot.");
  const current = observed.data;
  if (review && matchesPublishedPlan(current, review)) {
    console.log(
      JSON.stringify({ status: "UNCHANGED_VERIFIED", state: review.after }),
    );
    return;
  }
  if (review && current.fingerprint !== review.beforeFingerprint)
    throw new Error("PUBLICATION_STALE_PLAN");
  const plan = createPublicationPlan({ ...request, current });
  if (review) {
    if (fingerprint(review) !== fingerprint(plan.review))
      throw new Error("The reviewed plan changed; run a fresh dry run.");
    const result = await queryPublication(db, "apply", plan);
    console.log(JSON.stringify({ ...result, state: plan.review.after }));
  } else {
    const validation = await queryPublication(db, "dryRun", plan);
    await writeFile(values.plan, JSON.stringify(plan.review, null, 2) + "\n", {
      mode: 0o600,
      flag: "wx",
    });
    console.log(
      JSON.stringify({
        status: "DRY_RUN",
        kind: plan.review.kind,
        actions: plan.review.rows.length,
        affectedScopes: plan.review.affectedScopes,
        validation,
      }),
    );
  }
}

try {
  await run();
} catch (error) {
  console.error(error instanceof Error ? error.message : "Publication failed.");
  process.exitCode = 1;
}
