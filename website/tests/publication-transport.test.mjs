import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  configuredBankDatabase,
  parseLocalDatabase,
  queryPublication,
} from "../scripts/content/publication-transport.mjs";

const local = "postgresql://operator:example@127.0.0.1:54322/disposable";

test("local publication retains the explicit IPv4 loopback guard", () => {
  assert.equal(
    configuredBankDatabase("local", { TESTERLAB_PUBLISH_DB_URL: local }).label,
    "local:54322/disposable",
  );
  for (const url of [
    local.replace("127.0.0.1", "localhost"),
    local.replace("127.0.0.1", "[::1]"),
    local.replace("54322", "65536"),
    local + "?sslmode=disable",
  ])
    assert.throws(() => parseLocalDatabase(url, "local:54322/disposable"));
  assert.throws(() => parseLocalDatabase(local, "local:54322/postgres"));
  assert.throws(
    () => configuredBankDatabase("prod", {}),
    /SUPABASE_PROD_PROJECT_REF/u,
  );
});

test("DEV target requires the independently configured host, exact tenant, role, port, DB and CA", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "question-publish-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const ca = join(dir, "test.pem");
  // This parser fixture does not make any network connection or claim TLS verification.
  writeFileSync(ca, "-----BEGIN CERTIFICATE-----\nfixture\n");
  const host = "aws-0-ap-southeast-2.pooler.supabase.com";
  const url =
    "postgresql://postgres.chqshdbntttxzrahlcma:synthetic%40pass@" +
    host +
    ":5432/postgres";
  const env = {
    SUPABASE_DEV_DB_URL: url,
    SUPABASE_DEV_POOLER_HOST: host,
    SUPABASE_DEV_CA_FILE: ca,
  };
  assert.equal(configuredBankDatabase("dev", env).label, "dev");
  for (const value of [
    url + "?sslmode=disable",
    url + "?",
    url + "#",
    url.replace("5432", "6543"),
    url.replace("chqshdbntttxzrahlcma", "wrongproject"),
    url.replace("postgres.", "service_role."),
    url.replace("/postgres", "/other"),
    url.replace(host, "aws-1-ap-southeast-2.pooler.supabase.com"),
    url.replace(host, "db.chqshdbntttxzrahlcma.supabase.co"),
  ]) {
    assert.throws(
      () =>
        configuredBankDatabase("dev", { ...env, SUPABASE_DEV_DB_URL: value }),
      (error) =>
        /DEV requires/u.test(error.message) &&
        !error.message.includes("synthetic"),
    );
  }
  assert.throws(
    () =>
      configuredBankDatabase("dev", {
        ...env,
        SUPABASE_DEV_CA_FILE: "missing.pem",
      }),
    /CA certificate/u,
  );
});

test("unknown operations and missing write plans are rejected before transport", async () => {
  await assert.rejects(
    queryPublication({}, "toString"),
    /Invalid publication operation/u,
  );
  await assert.rejects(
    queryPublication({}, "apply"),
    /Invalid publication operation/u,
  );
});

test("local psql launch fences transactions and suppresses child diagnostics", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "question-publish-process-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const original = process.env.PATH;
  const oldService = process.env.PGSERVICE;
  t.after(() => {
    if (original === undefined) delete process.env.PATH;
    else process.env.PATH = original;
    if (oldService === undefined) delete process.env.PGSERVICE;
    else process.env.PGSERVICE = oldService;
  });
  process.env.PATH = dir;
  process.env.PGSERVICE = "must-not-be-inherited";
  writeFileSync(
    join(dir, "psql"),
    `#!/bin/sh
test "$PGHOST" = 127.0.0.1 && test "$PGHOSTADDR" = 127.0.0.1 || exit 7
test "$PGSSLMODE" = disable && test -z "$PGSERVICE" || exit 8
IFS= read -r transaction
found=no
while IFS= read -r line; do
  case "$line" in
    *PUBLICATION_TARGET_MISMATCH*) found=yes;;
  esac
done
test "$found" = yes || exit 9
if test "$transaction" = "begin isolation level read committed read only;"; then
  printf '{"status":"READ_PATH"}\\n'
else
  printf 'injected diagnostic containing synthetic credential: %s\\n' "$PGPASSWORD" >&2
  exit 1
fi
`,
    { mode: 0o700 },
  );
  const db = parseLocalDatabase(local, "local:54322/disposable");
  assert.deepEqual(await queryPublication(db, "snapshot"), {
    status: "READ_PATH",
  });
  const plan = {
    review: { beforeFingerprint: "a".repeat(64), expected: {}, after: {} },
    effective: {},
    changeSet: [],
  };
  assert.deepEqual(await queryPublication(db, "dryRun", plan), {
    status: "READ_PATH",
  });
  await assert.rejects(
    queryPublication(db, "apply", plan),
    (error) =>
      /command failed/u.test(error.message) &&
      !error.message.includes("example"),
  );
});

test("PROD is separately configured and cannot use the DEV project", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "prod-publish-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const ca = join(dir, "test.pem");
  writeFileSync(ca, "-----BEGIN CERTIFICATE-----\nfixture\n");
  const ref = "abcdefghijklmnopqrst";
  const host = "aws-1-us-east-1.pooler.supabase.com";
  const url = `postgresql://postgres.${ref}:synthetic%40pass@${host}:5432/postgres`;
  const env = {
    SUPABASE_PROD_PROJECT_REF: ref,
    SUPABASE_PROD_DB_URL: url,
    SUPABASE_PROD_POOLER_HOST: host,
    SUPABASE_PROD_CA_FILE: ca,
  };
  const db = configuredBankDatabase("prod", env);
  assert.equal(db.label, "prod:" + ref);
  assert.throws(
    () =>
      configuredBankDatabase("prod", {
        ...env,
        SUPABASE_PROD_PROJECT_REF: "chqshdbntttxzrahlcma",
      }),
    /separate verified PROD project/u,
  );
  assert.throws(
    () => configuredBankDatabase("dev", env),
    /SUPABASE_DEV_DB_URL/u,
  );
  for (const wrong of [
    url.replace(ref, "chqshdbntttxzrahlcma"),
    url.replace("5432", "6543"),
    url.replace("postgres.", "service_role."),
    url.replace(host, "example.com"),
    url + "?sslmode=disable",
  ]) {
    assert.throws(
      () =>
        configuredBankDatabase("prod", { ...env, SUPABASE_PROD_DB_URL: wrong }),
      /PROD requires/u,
    );
  }
  assert.throws(
    () =>
      configuredBankDatabase("prod", {
        ...env,
        SUPABASE_PROD_CA_FILE: "not-absolute.pem",
      }),
    /CA certificate/u,
  );
  const inputs = [];
  const transport = {
    resolveAddress: async (value) => {
      assert.equal(value, host);
      return "192.0.2.20";
    },
    spawn: (command, args, options) => {
      assert.equal(command, "psql");
      assert.equal(options.env.PGHOST, host);
      assert.equal(options.env.PGHOSTADDR, "192.0.2.20");
      assert.equal(options.env.PGSSLROOTCERT, ca);
      assert.equal(options.env.PGSSLMODE, "verify-full");
      assert.equal(options.env.PGUSER, "postgres." + ref);
      inputs.push(options.input);
      return { status: 0, stdout: "{}" };
    },
  };
  const plan = {
    review: { beforeFingerprint: "a".repeat(64), expected: {}, after: {} },
    effective: {},
    changeSet: [],
  };
  await queryPublication(db, "snapshot", undefined, transport);
  await queryPublication(db, "dryRun", plan, transport);
  await queryPublication(db, "apply", plan, transport);
  for (const sql of inputs) {
    assert.match(sql, /PUBLICATION_PROD_CONTRACT_MISMATCH/u);
    assert.match(sql, /PUBLICATION_TARGET_MISMATCH/u);
  }
  assert.match(inputs[0], /^begin isolation level read committed read only;/u);
  assert.match(inputs[1], /^begin isolation level read committed read only;/u);
  assert.match(inputs[2], /^begin isolation level read committed;/u);
  assert.match(inputs[2], /pg_try_advisory_xact_lock/u);
});
