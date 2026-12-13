import assert from "node:assert/strict";
import { glob, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createStaticFixture } from "../staticBuildFixture.mjs";

const { checkout, build, env, dispose } =
  await createStaticFixture("content-visibility");
const route = "learn/visibility-topic/visibility-module/visibility-lesson";
try {
  const site = await checkout("site");
  // This is synthetic test data only: remove official canonical inputs in the
  // disposable copy so their IDs and orders cannot affect the regression.
  for await (const path of glob("src/content/docs/learn/**/_*.{md,mdx}", {
    cwd: site,
  }))
    await rm(join(site, path));
  for (const path of ["src/content/assessments", "src/content/practices"])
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

  const practiceDir = join(site, "src/content/practices");
  await mkdir(practiceDir, { recursive: true });
  const practiceRoute = "practice/visibility-practice";
  await writeFile(
    join(practiceDir, "visibility-practice.json"),
    JSON.stringify({
      id: "visibility-practice",
      slug: "visibility-practice",
      moduleId: "visibility-module",
      lessonIds: ["visibility-lesson"],
      title: "Visibility practice",
      description: "Review only",
      objectives: ["Observe RAM"],
      context: "Review",
      tasks: [{ id: "observe", description: "Observe" }],
      componentKey: "system-observation",
      engineVersion: 1,
      version: 1,
      type: "DOCUMENTATION_EDITOR",
      assessmentMethod: "UNASSESSED",
      status: "draft",
      config: { topics: ["ram"], offerNotes: false },
    }),
  );

  const normalDigest = build(site);
  await assert.rejects(
    readFile(join(site, "dist", practiceRoute, "index.html")),
  );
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
  const practice = await readFile(
    join(site, "dist", practiceRoute, "index.html"),
    "utf8",
  );
  assert.match(practice, /data-content-draft/u);
  assert.match(practice, /noindex,nofollow/u);
  assert.doesNotMatch(practice, /data-practice-connected=/u);
  Object.assign(env, {
    VERCEL_ENV: "production",
    VERCEL_GIT_COMMIT_REF: "main",
  });
  assert.equal(build(site), normalDigest);
  await assert.rejects(readFile(join(site, "dist", route, "index.html")));
  await assert.rejects(
    readFile(join(site, "dist", practiceRoute, "index.html")),
  );
  console.log(
    "PASS DEV draft render, no runtime markers, Production exclusion.",
  );
} finally {
  await dispose();
}
