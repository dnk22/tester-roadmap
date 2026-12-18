import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { publicationEnvironment } from "../scripts/content/publication-env.mjs";
import { publicationSourceRevision } from "../scripts/content/publication-git-source.mjs";

test("target dotenv files are isolated; process overrides and local stay unchanged", (t) => {
  const root = mkdtempSync(join(tmpdir(), "publish-env-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(
    join(root, ".env.publication.dev.local"),
    'SUPABASE_DEV_DB_URL="dev-synthetic"\nSUPABASE_PROD_DB_URL=wrong\nNODE_OPTIONS=unsafe\n',
  );
  writeFileSync(
    join(root, ".env.publication.prod.local"),
    "SUPABASE_PROD_DB_URL=prod-synthetic\nSUPABASE_DEV_DB_URL=wrong\n",
  );
  const before = process.env.SUPABASE_DEV_DB_URL;
  const dev = publicationEnvironment("dev", {}, root);
  assert.equal(dev.SUPABASE_DEV_DB_URL, "dev-synthetic");
  assert.equal(dev.SUPABASE_PROD_DB_URL, undefined);
  assert.equal(dev.NODE_OPTIONS, undefined);
  const prod = publicationEnvironment("prod", {}, root);
  assert.equal(prod.SUPABASE_PROD_DB_URL, "prod-synthetic");
  assert.equal(prod.SUPABASE_DEV_DB_URL, undefined);
  assert.equal(
    publicationEnvironment("dev", { SUPABASE_DEV_DB_URL: "override" }, root)
      .SUPABASE_DEV_DB_URL,
    "override",
  );
  assert.deepEqual(
    publicationEnvironment(
      "local",
      { TESTERLAB_PUBLISH_DB_URL: "local" },
      root,
    ),
    { TESTERLAB_PUBLISH_DB_URL: "local" },
  );
  assert.equal(process.env.SUPABASE_DEV_DB_URL, before);
  rmSync(join(root, ".env.publication.dev.local"));
  assert.equal(
    publicationEnvironment("dev", {}, root).SUPABASE_DEV_DB_URL,
    undefined,
  );
});

const revision = "a".repeat(40);
function gitFixture({ branch = "main", remote = revision, dirty = "" } = {}) {
  return (args, operation, isRemote) => {
    switch (args[0]) {
      case "rev-parse":
        return revision;
      case "branch":
        return branch;
      case "ls-files":
        return "";
      case "status":
        return dirty;
      case "ls-remote":
        assert.equal(isRemote, true);
        assert.equal(args[3], "refs/heads/" + (branch || "main"));
        return remote + "\t" + args[3];
      default:
        throw new Error("Unexpected Git operation " + operation);
    }
  };
}

test("PROD requires exact current main; DEV still requires dev", () => {
  assert.equal(publicationSourceRevision("prod", gitFixture()), revision);
  assert.equal(
    publicationSourceRevision("prod", gitFixture({ branch: "" })),
    revision,
  );
  assert.equal(
    publicationSourceRevision("dev", gitFixture({ branch: "dev" })),
    revision,
  );
  assert.throws(
    () => publicationSourceRevision("prod", gitFixture({ branch: "dev" })),
    /clean main/u,
  );
  assert.throws(
    () => publicationSourceRevision("dev", gitFixture()),
    /clean dev/u,
  );
  assert.throws(
    () => publicationSourceRevision("prod", gitFixture({ dirty: " M file" })),
    /clean main/u,
  );
  assert.throws(
    () =>
      publicationSourceRevision("prod", gitFixture({ remote: "b".repeat(40) })),
    /latest merged tester-roadmap main/u,
  );
});
