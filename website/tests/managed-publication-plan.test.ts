import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MANAGED_DEV_TARGET,
  managedInitialization,
  managedInitializationSql,
  managedPublicationConnection,
  managedSnapshotSql,
  verifyManagedDryRun,
} from "../scripts/content/managed-publication-plan.ts";
import { fingerprint } from "../scripts/content/publication-plan.ts";
import { manifestDigest } from "../src/features/content/manifest/canonicalManifest.ts";

const revision = "a".repeat(40);
const empty = {
  schemaVersion: 1 as const,
  domains: [],
  modules: [],
  lessons: [],
  assessments: [],
  practices: [],
};
const manifest = {
  ...empty,
  sourceRevision: revision,
  contentDigest: manifestDigest(empty),
};
const snapshot = {
  fingerprint: "b".repeat(64),
  state: null,
  manifest: empty,
  questions: [],
};
const validation = {
  checkedQuestions: 0,
  publishedLessons: 0,
  publishedModules: 0,
  maxLessonBytes: 1024,
  maxModuleBytes: 1024,
};

test("managed operator SQL binds direct DEV host, TLS, role and transaction before any call", () => {
  assert.throws(
    () => managedSnapshotSql("hosted-prod:another"),
    /TARGET_NOT_ALLOWED/,
  );
  assert.throws(
    () => managedPublicationConnection("local:98765/postgres"),
    /TARGET_NOT_ALLOWED/,
  );
  assert.throws(
    () => managedPublicationConnection("local:5432/postgres;"),
    /TARGET_NOT_ALLOWED/,
  );
  assert.match(
    managedSnapshotSql(MANAGED_DEV_TARGET),
    /read only;[\s\S]*db\.chqshdbntttxzrahlcma\.supabase\.co[\s\S]*not rolsuper[\s\S]*pg_stat_ssl[\s\S]*publication_connection_ok[\s\S]*publication_snapshot_v2/u,
  );
  assert.match(
    managedSnapshotSql("local:5432/postgres"),
    /inet_server_addr\(\) = '127\.0\.0\.1'/u,
  );
});

test("managed initialization refuses nonempty, active or wrong-provenance input", () => {
  assert.throws(
    () =>
      managedInitialization(
        MANAGED_DEV_TARGET,
        "c".repeat(40),
        manifest,
        snapshot,
      ),
    /provenance/i,
  );
  const content = {
    ...empty,
    domains: [{ id: "some-domain", status: "draft" as const }],
  };
  assert.throws(
    () =>
      managedInitialization(
        MANAGED_DEV_TARGET,
        revision,
        {
          ...content,
          sourceRevision: revision,
          contentDigest: manifestDigest(content),
        },
        snapshot,
      ),
    /Draft rows are excluded/,
  );
  for (const status of ["published", "archived"] as const) {
    const nonempty = { ...empty, domains: [{ id: "some-domain", status }] };
    assert.throws(
      () =>
        managedInitialization(
          MANAGED_DEV_TARGET,
          revision,
          {
            ...nonempty,
            sourceRevision: revision,
            contentDigest: manifestDigest(nonempty),
          },
          snapshot,
        ),
      /MANIFEST_NOT_EMPTY/,
    );
  }
  const active = {
    schemaVersion: 1,
    contentDigest: manifest.contentDigest,
    sourceRevision: revision,
    questionBankRevision: "0",
  };
  assert.throws(
    () =>
      managedInitialization(MANAGED_DEV_TARGET, revision, manifest, {
        ...snapshot,
        state: active,
      }),
    /active registry/i,
  );
  assert.throws(
    () =>
      managedInitialization(MANAGED_DEV_TARGET, revision, manifest, {
        ...snapshot,
        manifest: content,
      }),
    /empty content/i,
  );
});

test("managed plan uses exact expected-absent snapshot and requires matched safe dry-run evidence", () => {
  const plan = managedInitialization(
    MANAGED_DEV_TARGET,
    revision,
    manifest,
    snapshot,
  );
  assert.equal(plan.review.expected, null);
  assert.equal(plan.review.beforeFingerprint, snapshot.fingerprint);
  assert.equal(plan.review.after.questionBankRevision, "0");
  const reviewFingerprint = fingerprint(plan.review);
  const server = { reviewFingerprint, validation };
  assert.doesNotThrow(() =>
    verifyManagedDryRun(server, plan, reviewFingerprint),
  );
  assert.throws(
    () => verifyManagedDryRun(server, plan, "0".repeat(64)),
    /REVIEW_FINGERPRINT_MISMATCH/,
  );
  assert.throws(
    () =>
      verifyManagedDryRun(
        { ...server, validation: { ...validation, checkedQuestions: 1 } },
        plan,
        reviewFingerprint,
      ),
    /DRY_RUN_MISMATCH/,
  );
  const other = managedInitialization(MANAGED_DEV_TARGET, revision, manifest, {
    ...snapshot,
    fingerprint: "c".repeat(64),
  });
  assert.throws(
    () => verifyManagedDryRun(server, other, reviewFingerprint),
    /REVIEW_FINGERPRINT_MISMATCH/,
  );
  assert.match(
    managedInitializationSql("dry-run", plan),
    /read only;[\s\S]*private\.publication_dry_run_v2/u,
  );
  assert.doesNotMatch(
    managedInitializationSql("dry-run", plan),
    /private\.publication_apply_v2/u,
  );
  assert.match(
    managedInitializationSql("apply", plan),
    /read write;[\s\S]*private\.publication_apply_v2/u,
  );
});
