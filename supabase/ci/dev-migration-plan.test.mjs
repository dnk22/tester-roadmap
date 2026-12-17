import assert from "node:assert/strict";
import test from "node:test";
import {
  assertAppendOnlyHistory,
  assertDryRun,
  coordinateMigration,
  digest,
  hostedRecoveryRevision,
  parseMigrationEntry,
  pendingSuffix,
  readOptions,
} from "./dev-migration-plan.mjs";

const revision = "a".repeat(40);
const old = { version: "20261201000000", name: "old" };
const next = { version: "20261202000000", name: "new" };
const manifest = [old, next].map((row) => ({
  ...row,
  file: row.version + "_" + row.name + ".sql",
  sha256: digest(row.name),
}));
const ledger = [old, next].map((row) => ({ ...row, digest: digest(row.name) }));
const input = [
  "--mode",
  "apply",
  "--revision",
  revision,
  "--approved-plan",
  digest("plan"),
];
const evidence = [
  "--change-class",
  "compatible-additive",
  "--recovery-id",
  "DEV-backup-42",
  "--writer-barrier-id",
  "DEV-barrier-42",
];

test("manual guarded mode denies missing enablement, breaking class or evidence", () => {
  const enable = { TESTERLAB_DEV_MIGRATIONS_ENABLED: "true" };
  assert.throws(() => readOptions([...input, ...evidence], {}), /DISABLED/u);
  assert.throws(
    () => readOptions([...input, "--change-class", "breaking"], enable),
    /BREAKING/u,
  );
  assert.throws(
    () => readOptions([...input, ...evidence.slice(0, 4)], enable),
    /EVIDENCE/u,
  );
  assert.equal(readOptions([...input, ...evidence], enable).revision, revision);
  assert.throws(
    () => readOptions([...input, "--revision", revision], enable),
    /INVALID/u,
  );
});

test("manifest accepts exact regular Git blob paths only", () => {
  const file = "supabase/migrations/20261202000000_new.sql";
  assert.equal(
    parseMigrationEntry("100644 blob " + revision + "\t" + file).name,
    "new",
  );
  for (const bad of ["120000 blob ", "160000 commit "]) {
    assert.throws(
      () => parseMigrationEntry(bad + revision + "\t" + file),
      /INVALID/u,
    );
  }
  assert.throws(
    () =>
      parseMigrationEntry(
        "100644 blob " + revision + "\t" + "supabase/migrations/folder/" + file,
      ),
    /INVALID/u,
  );
});

test("only an exact ordered version/name prefix permits pending migrations", () => {
  assert.deepEqual(
    pendingSuffix(manifest, ledger.slice(0, 1)),
    manifest.slice(1),
  );
  assert.deepEqual(pendingSuffix(manifest, ledger), []);
  for (const rows of [
    [ledger[1]],
    [{ ...ledger[0], name: "different" }],
    [...ledger, ledger[1]],
  ]) {
    assert.throws(() => pendingSuffix(manifest, rows), /DRIFT/u);
  }
  assert.throws(
    () => pendingSuffix([manifest[0], manifest[0]], []),
    /MANIFEST/u,
  );
});

test("structured dry-run must match exact target, suffix, and absence of seed/role writes", () => {
  const target = "accepted.test";
  const actual = {
    dryRun: true,
    target: { kind: "db-url", host: target },
    seeds: [],
    roles: [],
    migrations: [manifest[1].file],
    upToDate: false,
  };
  assertDryRun(JSON.stringify(actual), manifest.slice(1), target);
  for (const mismatch of [
    { target: { kind: "local", host: target } },
    { target: { kind: "db-url", host: "wrong.test" } },
    { migrations: [] },
    { roles: ["roles.sql"] },
    { seeds: ["seed.sql"] },
    { upToDate: true },
  ]) {
    assert.throws(
      () =>
        assertDryRun(
          JSON.stringify({ ...actual, ...mismatch }),
          manifest.slice(1),
          target,
        ),
      /UNEXPECTED/u,
    );
  }
  assert.throws(
    () =>
      assertDryRun(
        [actual, actual].map(JSON.stringify).join("\n"),
        manifest.slice(1),
        target,
      ),
    /UNEXPECTED/u,
  );
});

function fixture(overrides = {}) {
  let state = { ledger: ledger.slice(0, 1), contract: ["rpc-v1"] };
  let writes = 0;
  const run = (mode, approvedPlan) =>
    coordinateMigration({
      options: { mode, revision, approvedPlan },
      manifest,
      verifySource: async () => {},
      snapshot: async () => state,
      dryRun: async () => {},
      apply: async () => {
        writes += 1;
        state = { ledger, contract: ["rpc-v1", "rpc-v2"] };
      },
      ...overrides,
    });
  return {
    run,
    writes: () => writes,
    replace: (value) => {
      state = value;
    },
  };
}

test("plan is read-only, exact review applies once, healthy replay is no-op", async () => {
  const f = fixture();
  const planned = await f.run("plan");
  assert.equal(planned.status, "PLAN");
  assert.equal(f.writes(), 0);
  await assert.rejects(f.run("apply", digest("bad")), /NOT_APPROVED/u);
  assert.equal(f.writes(), 0);
  assert.equal((await f.run("apply", planned.plan)).status, "APPLIED");
  assert.equal((await f.run("apply", planned.plan)).status, "NO_CHANGE");
  assert.equal(f.writes(), 1);
});

test("writer, ledger or source drift during planning fails before applying", async () => {
  let f;
  f = fixture({
    verifySource: async () => f.replace({ ledger, contract: ["rpc-v1"] }),
  });
  await assert.rejects(f.run("plan"), /STALE/u);
  assert.equal(f.writes(), 0);
  f = fixture({
    verifySource: async () => {
      throw new Error("STALE_OR_WRONG_DEV_SOURCE");
    },
  });
  await assert.rejects(f.run("apply", digest("invalid")), /STALE/u);
  assert.equal(f.writes(), 0);
});

test("interrupted apply and incompatible RPC evidence never report success", async () => {
  const interrupted = fixture({
    apply: async () => {
      throw new Error("raw child secret must not surface");
    },
  });
  const p = await interrupted.run("plan");
  await assert.rejects(
    interrupted.run("apply", p.plan),
    /^Error: APPLY_OUTCOME_UNVERIFIED_KEEP_BARRIER_NO_RETRY$/u,
  );
  let f;
  f = fixture({
    apply: async () => f.replace({ ledger, contract: ["rpc-v2"] }),
  });
  const plan = await f.run("plan");
  await assert.rejects(f.run("apply", plan.plan), /OUTCOME_UNVERIFIED/u);
});

test("approved dev migration history permits additions, not same-name rewrites or deletions", async () => {
  const path = "supabase/migrations/20261202000000_new.sql";
  const history =
    (changes, ancestor = hostedRecoveryRevision) =>
    async ([operation]) =>
      Buffer.from(
        operation === "rev-list" ? revision + "\n" + ancestor + "\n" : changes,
      );
  await assertAppendOnlyHistory(history("A\0" + path + "\0"), revision);
  for (const kind of ["M", "D", "T"]) {
    await assert.rejects(
      assertAppendOnlyHistory(history(kind + "\0" + path + "\0"), revision),
      /NON_APPEND_ONLY/u,
    );
  }
  await assert.rejects(
    assertAppendOnlyHistory(history("", "0".repeat(40)), revision),
    /MISSING_VERIFIED/u,
  );
});
