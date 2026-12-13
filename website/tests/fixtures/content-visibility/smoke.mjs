import assert from "node:assert/strict";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createStaticFixture } from "../staticBuildFixture.mjs";

const { checkout, build, env, dispose } =
  await createStaticFixture("content-visibility");
const route = "learn/visibility-topic/visibility-module/visibility-lesson";
try {
  const site = await checkout("site");
  // This is synthetic test data only: remove official canonical inputs in the
  // disposable copy so their IDs and orders cannot affect the regression.
  for (const path of [
    "src/content/docs/learn",
    "src/content/assessments",
    "src/content/practices",
  ])
    await rm(join(site, path), { recursive: true, force: true });
  const dir = join(site, "src/content/docs/learn");
  await mkdir(dir, { recursive: true });
  const common = {
    title: "Visibility draft fixture",
    description: "Technical fixture, not curriculum.",
    status: "draft",
    order: 1,
  };
  const rows = [
    {
      kind: "domain",
      id: "visibility-topic",
      slug: "visibility-topic",
      group: "foundational-knowledge",
    },
    {
      kind: "module",
      id: "visibility-module",
      slug: "visibility-module",
      domainId: "visibility-topic",
    },
    {
      kind: "lesson",
      id: "visibility-lesson",
      slug: "visibility-lesson",
      moduleId: "visibility-module",
      version: 1,
    },
  ];
  for (const row of rows)
    await writeFile(
      join(dir, "_" + row.id + ".md"),
      "---\n" +
        Object.entries({ ...common, ...row })
          .map(([key, value]) => key + ": " + JSON.stringify(value))
          .join("\n") +
        "\n---\n\n## Draft body\n\nvisibilityfixturebody\n",
    );

  const normalDigest = build(site);
  await assert.rejects(readFile(join(site, "dist", route, "index.html")));
  Object.assign(env, {
    VERCEL: "1",
    VERCEL_ENV: "preview",
    VERCEL_GIT_COMMIT_REF: "dev",
  });
  const devDigest = build(site);
  assert.equal(devDigest, normalDigest);
  for (const prefix of ["", "en"]) {
    const html = await readFile(
      join(site, "dist", prefix, route, "index.html"),
      "utf8",
    );
    assert.match(html, /visibilityfixturebody/u);
    assert.match(html, /data-content-draft/u);
    assert.match(html, /noindex,nofollow/u);
    assert.doesNotMatch(html, /data-runtime-lesson=/u);
    assert.doesNotMatch(html, /data-canonical-lesson-quiz=/u);
  }
  env.VERCEL_ENV = "production";
  env.VERCEL_GIT_COMMIT_REF = "main";
  assert.equal(build(site), normalDigest);
  await assert.rejects(readFile(join(site, "dist", route, "index.html")));
  console.log("PASS DEV draft render, no runtime markers, Production exclusion.");
} finally {
  await dispose();
}
