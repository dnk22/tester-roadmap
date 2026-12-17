import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import { chromium } from "playwright";
import { readCanonicalSources } from "../../../scripts/content/canonical-input.mjs";
import { MANAGED_DEV_TARGET } from "../../../scripts/content/managed-publication-plan.ts";
import { buildCanonicalSite } from "../../../src/features/content/canonicalSite.ts";
import { buildContentManifest } from "../../../src/features/content/manifest/contentManifest.ts";
import { createPracticeEngineRegistry } from "../../../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../../../src/features/practice/registry/representativePracticeEngines.ts";
import { createStaticFixture } from "../staticBuildFixture.mjs";

// This is the only runner with SQL execution. The actual managed handoff
// generator is offline and this fixture refuses all other environments.
assert.equal(process.env.TESTERLAB_DISPOSABLE_REAL_STACK, "1");
const db = new URL(process.env.TESTERLAB_BROWSER_DB_URL);
const container = process.env.TESTERLAB_BROWSER_DB_CONTAINER;
assert.equal(db.protocol, "postgresql:");
assert.equal(db.hostname, "127.0.0.1");
assert.equal(db.username, "postgres");
assert.equal(db.pathname, "/postgres");
assert.ok(db.port && !db.search && !db.hash);
assert.match(container, /^supabase_db_testerlab-browser-[a-z0-9]{8}$/u);
const api = new URL(process.env.TESTERLAB_BROWSER_API_URL);
const publicKey = process.env.TESTERLAB_BROWSER_PUBLISHABLE_KEY;
assert.equal(api.href, `http://127.0.0.1:${api.port}/`);
assert.ok(api.port);
assert.match(publicKey, /^sb_publishable_[A-Za-z0-9_-]+$/u);

const target = "local:" + db.port + "/postgres";
const dir = mkdtempSync(join(tmpdir(), "testerlab-managed-publication-"));
const operator = "scripts/content/prepare-managed-initialization.mjs";
const emptyRevisionFile = process.env.TESTERLAB_BROWSER_EMPTY_REVISION_FILE;
assert.match(
  emptyRevisionFile,
  /\/testerlab-browser-[A-Za-z0-9]{8}\/empty-revision\.txt$/u,
);
const fixture = await createStaticFixture("n01-empty-stack");
function prepare(checkout, args, error) {
  const result = spawnSync(
    process.execPath,
    [join(checkout, operator), ...args],
    {
      cwd: checkout,
      encoding: "utf8",
      timeout: 30_000,
    },
  );
  if (error) {
    assert.equal(result.status, 1);
    assert.match(result.stderr, error);
  } else {
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  }
}
function sql(input, failure) {
  const result = spawnSync(
    "docker",
    [
      "exec",
      "--user",
      "postgres",
      "-i",
      "-e",
      "PGPASSWORD",
      container,
      "psql",
      "-XAtqw",
      "-h",
      "127.0.0.1",
      "-p",
      db.port,
      "-U",
      "postgres",
      "-d",
      "postgres",
    ],
    {
      env: { ...process.env, PGPASSWORD: decodeURIComponent(db.password) },
      encoding: "utf8",
      maxBuffer: 2 * 1024 * 1024,
      timeout: 25_000,
      input,
    },
  );
  if (failure) {
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, failure);
    return;
  }
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

function removeRehearsalAccount(email) {
  assert.match(email, /^n01-empty-[a-f0-9-]{36}@example\.test$/u);
  return execFileSync(
    "docker",
    [
      "exec",
      "--user",
      "postgres",
      "-i",
      container,
      "psql",
      "-XAtq",
      "-v",
      "ON_ERROR_STOP=1",
      "-h",
      "/var/run/postgresql",
      "-U",
      "supabase_admin",
      "-d",
      "postgres",
    ],
    {
      input: `
        begin;
        create temp table n01_rehearsal_account on commit drop as
          select id from auth.users where email = '${email}';
        delete from auth.users where id in (select id from n01_rehearsal_account);
        select count(*) || ':' || (
          select count(*) from private.user_import_state
          where user_id in (select id from n01_rehearsal_account)
        ) from n01_rehearsal_account;
        commit;`,
      encoding: "utf8",
      timeout: 25_000,
    },
  ).trim();
}

try {
  const baseline = await fixture.checkout("baseline", {
    authoredContent: false,
  });
  // The initializer only accepts exact, clean, normally empty Git source.
  // Exercise that contract on a real disposable commit without teaching CI
  // to bypass the guard once the application's normal release is nonempty.
  await writeFile(
    join(baseline, ".gitignore"),
    "/node_modules/\n/test-results/\n",
  );
  const git = (...args) =>
    execFileSync("git", args, { cwd: baseline, encoding: "utf8" }).trim();
  git("init", "--quiet");
  git("add", ".");
  git(
    "-c",
    "user.name=TesterLab CI",
    "-c",
    "user.email=testerlab-ci@example.test",
    "-c",
    "commit.gpgsign=false",
    "commit",
    "--quiet",
    "-m",
    "test: pin the disposable empty release",
  );
  const revision = git("rev-parse", "HEAD");
  assert.equal(git("status", "--porcelain"), "");
  const baselineManifest = buildContentManifest(
    await readCanonicalSources(join(baseline, "src")),
    revision,
    () => undefined,
  );
  assert.ok(
    Object.values(baselineManifest)
      .filter(Array.isArray)
      .every((rows) => rows.length === 0),
  );
  const read = prepare(baseline, ["snapshot", "--target", target]);
  const managed = prepare(baseline, [
    "snapshot",
    "--target",
    MANAGED_DEV_TARGET,
  ]);
  sql(managed, /PUBLICATION_TARGET_MISMATCH/u);
  const initial = sql(read);
  assert.equal(JSON.parse(initial).state, null);
  assert.equal(JSON.parse(initial).questions.length, 0);
  const input = join(dir, "snapshot.json");
  writeFileSync(input, initial, { mode: 0o600 });
  const args = [
    "--target",
    target,
    "--snapshot",
    input,
    "--source-revision",
    revision,
    "--out",
    dir,
  ];
  prepare(baseline, ["plan", ...args]);
  const review = JSON.parse(readFileSync(join(dir, "review.json"), "utf8"));
  assert.equal(review.expected, null);
  assert.deepEqual(review.rows, []);
  assert.equal(review.after.contentDigest, baselineManifest.contentDigest);
  const dry = sql(readFileSync(join(dir, "dry-run.sql"), "utf8"));
  assert.equal(JSON.parse(dry).validation.checkedQuestions, 0);
  assert.equal(sql(read), initial);
  const evidence = join(dir, "dry-result.json");
  writeFileSync(evidence, dry, { mode: 0o600 });
  prepare(
    baseline,
    [
      "apply-sql",
      ...args,
      "--dry-run-result",
      evidence,
      "--reviewed-fingerprint",
      "0".repeat(64),
    ],
    /REVIEW_FINGERPRINT_MISMATCH/u,
  );
  prepare(baseline, [
    "apply-sql",
    ...args,
    "--dry-run-result",
    evidence,
    "--reviewed-fingerprint",
    review.reviewFingerprint,
  ]);
  const apply = readFileSync(join(dir, "apply.sql"), "utf8");
  assert.equal(JSON.parse(sql(apply)).result.status, "PUBLISHED");
  const after = JSON.parse(sql(read));
  assert.deepEqual(after.state, review.after);
  assert.equal(after.questions.length, 0);
  assert.ok(
    Object.values(after.manifest)
      .filter(Array.isArray)
      .every((rows) => rows.length === 0),
  );
  sql(apply, /PUBLICATION_STALE_PLAN/u);
  assert.deepEqual(JSON.parse(sql(read)), after);
  console.log(
    "PASS managed handoff refuses wrong target/stale state, verifies a read-only dry run and atomically initializes only the normal empty content",
  );

  // Keep this committed baseline: the next disposable fixture step must
  // replan from observed state, not reset the registry.
  assert.match(after.state.contentDigest, /^[a-f0-9]{64}$/u);
  assert.equal(after.state.sourceRevision, revision);

  fixture.env.PUBLIC_SUPABASE_URL = api.origin;
  fixture.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY = publicKey;
  const candidate = await fixture.checkout("candidate");
  // Model the empty release using the real authoring tree, including already
  // drafted modules. Demote only the disposable copies; keep the bodies and
  // assessment links so a dropped publication guard would expose routes.
  const sourceRoot = join(candidate, "src");
  const source = await readCanonicalSources(sourceRoot);
  assert.ok(source.content.some(({ data }) => data.kind === "lesson"));
  for (const { source: path, data } of source.content) {
    if (data.status === "draft") continue;
    const file = join(sourceRoot, path);
    const { content } = parseFrontmatter(await readFile(file, "utf8"));
    const draft = JSON.stringify({ ...data, status: "draft" });
    await writeFile(file, "---\n" + draft + "\n---\n" + content);
  }
  for (const { source: path, data } of source.practices) {
    if (data.status === "draft") continue;
    await writeFile(
      join(sourceRoot, path),
      JSON.stringify({ ...data, status: "draft" }),
    );
  }
  const drafts = buildCanonicalSite({
    sources: await readCanonicalSources(sourceRoot),
    sourceRevision: revision,
    resolvePractice: createPracticeEngineRegistry(representativePracticeEngines)
      .resolve,
    includeDrafts: true,
  });
  assert.equal(drafts.manifest.contentDigest, baselineManifest.contentDigest);
  const hiddenRoutes = [...drafts.routes, ...drafts.englishRoutes];
  assert.ok(hiddenRoutes.some(({ kind }) => kind === "lesson"));
  assert.equal(fixture.build(candidate), baselineManifest.contentDigest);
  const preview = await fixture.openPreview(candidate);
  let browser;
  const email = `n01-empty-${randomUUID()}@example.test`;
  let confirmed = false;
  try {
    browser = await chromium.launch({
      executablePath: process.env.SMOKE_CHROMIUM,
    });
    const page = await browser.newPage();
    const rpc = (name) =>
      page.waitForResponse(
        (response) =>
          response.url() === api.origin + "/rest/v1/rpc/" + name &&
          response.request().method() === "POST",
      );
    const [registry, bank] = await Promise.all([
      rpc("get_content_registry_state"),
      rpc("get_published_questions"),
      page.goto(preview.url + "/en/progress/"),
    ]);
    assert.equal(registry.status(), 200);
    assert.equal(
      (await registry.json()).contentDigest,
      baselineManifest.contentDigest,
    );
    assert.equal(bank.status(), 200);
    assert.deepEqual(bank.request().postDataJSON(), {
      p_scope: { scopeType: "GLOBAL", scopeId: "global" },
      p_cursor: null,
      p_limit: 100,
    });
    assert.deepEqual(await bank.json(), {
      questionBankRevision: after.state.questionBankRevision,
      questions: [],
      nextCursor: null,
    });
    for (const { path } of hiddenRoutes) {
      assert.equal(
        (await page.request.get(preview.url + path)).status(),
        404,
        path,
      );
    }

    const progress = "/en/progress/";
    await page.goto(
      preview.url + "/en/register/?returnTo=" + encodeURIComponent(progress),
    );
    const password = "ci-fixture-" + randomUUID();
    await page.locator("#auth-name").fill("Empty Registry Tester");
    await page.locator("#auth-email").fill(email);
    await page.locator("#auth-password").fill(password);
    await page.locator("#auth-confirmation").fill(password);
    const [account] = await Promise.all([
      rpc("get_bootstrap"),
      page.waitForURL(preview.url + progress),
      page.locator("[data-auth-submit]").click(),
    ]);
    assert.equal(account.status(), 200);
    assert.equal(
      account.request().postDataJSON().p_expected_content_digest,
      baselineManifest.contentDigest,
    );
    assert.deepEqual((await account.json()).summary.activity, {
      quizSubmissions: 0,
      practiceSubmissions: 0,
    });
    confirmed = true;
  } finally {
    await browser?.close();
    preview.server.kill();
    // Remove only this probe's account and verify its import state cascaded,
    // so the following full-catalog journeys start with their original state.
    const cleanup = removeRehearsalAccount(email);
    if (confirmed) assert.equal(cleanup, "1:0");
  }
  assert.deepEqual(JSON.parse(sql(read)), after);
  await writeFile(emptyRevisionFile, revision + "\n", {
    mode: 0o600,
    flag: "wx",
  });
  console.log(
    "PASS all-draft authoring artifact matches empty release with real Guest and Account requests, without republishing",
  );
} finally {
  await fixture.dispose();
  rmSync(dir, { recursive: true, force: true });
}
