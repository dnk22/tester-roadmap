import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  glob,
  mkdir,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { parse } from "parse5";
import { createStaticFixture } from "../staticBuildFixture.mjs";
import { f04Examples } from "../learning/interactiveExamples.ts";

const { checkout, build, openPreview, env, dispose } =
  await createStaticFixture("content-visibility");
const route = "learn/visibility-topic/visibility-module/visibility-lesson";

/**
 * @param {import("parse5").DefaultTreeAdapterTypes.Node} node
 * @param {string} name
 * @returns {boolean}
 */
function hasAttribute(node, name) {
  if (
    "attrs" in node &&
    node.attrs.some((attribute) => attribute.name === name)
  )
    return true;
  return (
    "childNodes" in node &&
    node.childNodes.some((child) => hasAttribute(child, name))
  );
}
try {
  const site = await checkout("site");
  // This is synthetic test data only: remove official canonical inputs in the
  // disposable copy so their IDs and orders cannot affect the regression.
  for await (const path of glob("src/content/docs/learn/**/_*.{md,mdx}", {
    cwd: site,
  }))
    await rm(join(site, path));
  for (const path of [
    "src/content/assessments",
    "src/content/practices",
    "src/content/summaries",
  ])
    await rm(join(site, path), { recursive: true, force: true });
  await mkdir(join(site, "src/content/summaries"), { recursive: true });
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

  // Keep a published consumer of the generic wrapper in the very same
  // fixture. Before the F04 render boundary was split, this alone emitted
  // all four hidden family chunks and their four bundled SVGs.
  const frontmatter = (row) =>
    "---\n" +
    Object.entries({ ...common, ...row })
      .map(([key, value]) => key + ": " + JSON.stringify(value))
      .join("\n") +
    "\n---\n\n";
  const controlRows = [
    {
      kind: "domain",
      id: "visible-control-topic",
      slug: "visible-control-topic",
      group: "foundational-knowledge",
      order: 2,
    },
    {
      kind: "module",
      id: "visible-control-module",
      slug: "visible-control-module",
      domainId: "visible-control-topic",
    },
    {
      kind: "lesson",
      id: "visible-control-lesson",
      slug: "visible-control-lesson",
      moduleId: "visible-control-module",
      version: 1,
    },
  ];
  for (const row of controlRows)
    await writeFile(
      join(dir, "_" + row.id + ".mdx"),
      frontmatter({ ...row, status: "published" }) +
        (row.kind === "lesson"
          ? 'import InteractiveBlock from "../../../features/learning/interactive/InteractiveBlock.astro";\n\n<InteractiveBlock locale="vi" definition={{ id: "ordinary-flow", engineKey: "step-flow", engineVersion: 1, config: { title: "Published flow", steps: [{ title: "One", description: "First step" }, { title: "Two", description: "Second step" }] } }} />\n'
          : "Published control.\n"),
    );
  const familyRows = [
    ["foundation-f04-equivalence-partitioning", f04Examples.slice(0, 2)],
    ["foundation-f04-boundary-value-analysis", [f04Examples[2]]],
    ["foundation-f04-decision-table-testing", [f04Examples[3]]],
    ["foundation-f04-state-transition-testing", [f04Examples[4]]],
    ["foundation-f04-white-box-test-techniques", [f04Examples[5]]],
  ];
  const familyRoute = (id) => "learn/visibility-topic/visibility-module/" + id;
  const writeFamilies = async (status) => {
    for (const [i, [id, definitions]] of familyRows.entries())
      await writeFile(
        join(dir, "_" + id + ".mdx"),
        frontmatter({
          kind: "lesson",
          id,
          slug: id,
          moduleId: "visibility-module",
          order: i + 2,
          version: 1,
          status,
        }) +
          'import F04InteractiveBlock from "../../../features/learning/interactive/F04InteractiveBlock.astro";\n\n' +
          definitions
            .map(
              (definition) =>
                '<F04InteractiveBlock locale="vi" definition={' +
                JSON.stringify(definition) +
                "} />",
            )
            .join("\n\n") +
          "\n",
      );
  };
  await writeFamilies("draft");
  const assessments = join(site, "src/content/assessments");
  await mkdir(assessments, { recursive: true });
  // Preserve the real publication validator: every visible lesson and its
  // module require their ordinary assessment configuration, even in fixtures.
  for (const id of ["visible-control-lesson", ...familyRows.map(([id]) => id)])
    await writeFile(
      join(assessments, id + ".json"),
      JSON.stringify({
        purpose: "LESSON_QUIZ",
        lessonId: id,
        version: 1,
        count: 5,
      }),
    );
  for (const id of ["visible-control-module", "visibility-module"])
    await writeFile(
      join(assessments, id + "-quiz.json"),
      JSON.stringify({
        purpose: "MODULE_QUIZ",
        moduleId: id,
        version: 1,
        count: 10,
      }),
    );
  const ownAssetPrefixes = [
    "PartitionBoundaryExplorer.",
    "DecisionTableBuilder.",
    "StateTransitionSimulator.",
    "CodeCoverageVisualizer.",
    "b03-order-compact.",
    "b03-order-wide.",
    "f04-07-cfg-compact.vi.",
    "f04-07-cfg-wide.vi.",
  ];
  const ownAssets = async () =>
    (await readdir(join(site, "dist", "_astro"))).filter((name) =>
      ownAssetPrefixes.some((prefix) => name.startsWith(prefix)),
    );
  function normalGuard(expectFailure) {
    const result = spawnSync(
      process.execPath,
      [join(site, "scripts/verify-target-artifact.mjs")],
      { cwd: site, env, encoding: "utf8" },
    );
    const logs = result.stdout + "\n" + result.stderr;
    if (expectFailure) {
      assert.notEqual(result.status, 0, logs);
      assert.match(logs, expectFailure);
    } else {
      assert.equal(result.status, 0, logs);
    }
  }
  async function assertFamilyRoutes(draft) {
    for (const [id, definitions] of familyRows)
      for (const prefix of ["", "en"]) {
        const html = await readFile(
          join(site, "dist", prefix, familyRoute(id), "index.html"),
          "utf8",
        );
        const document = parse(html);
        assert.equal(hasAttribute(document, "data-content-draft"), draft);
        if (draft) {
          assert.match(html, /noindex,nofollow/u);
          assert.equal(hasAttribute(document, "data-runtime-lesson"), false);
          assert.equal(
            hasAttribute(document, "data-canonical-lesson-quiz"),
            false,
          );
        }
        const find = (node, name, value) => [
          ...("attrs" in node &&
          node.attrs.some(
            (attribute) => attribute.name === name && attribute.value === value,
          )
            ? [node]
            : []),
          ...("childNodes" in node
            ? node.childNodes.flatMap((child) => find(child, name, value))
            : []),
        ];
        for (const definition of definitions) {
          const owners = find(document, "data-interactive-id", definition.id);
          assert.equal(
            owners.length,
            1,
            "Missing or duplicated rendered family owner",
          );
          const [owner] = owners;
          assert.equal(
            find(owner, "data-interactive-engine", definition.engineKey).length,
            1,
          );
          const islands = find(owner, "client", "visible").filter(
            (node) => node.tagName === "astro-island",
          );
          assert.equal(
            islands.length,
            1,
            "Expected one real island in each owner",
          );
          const roots = find(islands[0], "data-f04-family-id", definition.id);
          assert.equal(roots.length, 1);
          assert.equal(find(roots[0], "data-f04-part", "paper").length, 1);
        }
      }
  }
  async function assertDirectAssets(names, status) {
    const { url, server } = await openPreview(site);
    try {
      for (const name of names) {
        const response = await fetch(url + "/_astro/" + name);
        assert.equal(response.status, status, name);
        if (status === 200)
          assert.deepEqual(
            Buffer.from(await response.arrayBuffer()),
            await readFile(join(site, "dist", "_astro", name)),
          );
      }
    } finally {
      server.kill();
    }
  }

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
  assert.match(normalDigest ?? "", /^[a-f0-9]{64}$/u);
  await assert.rejects(
    readFile(join(site, "dist", practiceRoute, "index.html")),
  );
  await assert.rejects(readFile(join(site, "dist", route, "index.html")));
  assert.match(
    await readFile(
      join(
        site,
        "dist",
        "learn/visible-control-topic/visible-control-module/visible-control-lesson/index.html",
      ),
      "utf8",
    ),
    /ordinary-flow/u,
  );
  assert.deepEqual(await ownAssets(), []);
  normalGuard();
  Object.assign(env, {
    VERCEL: "1",
    VERCEL_ENV: "preview",
    VERCEL_GIT_COMMIT_REF: "dev",
  });
  const devDigest = build(site);
  assert.equal(devDigest, normalDigest);
  await assertFamilyRoutes(true);
  const draftAssets = await ownAssets();
  assert.equal(draftAssets.length, ownAssetPrefixes.length);
  for (const prefix of ownAssetPrefixes)
    assert.equal(
      draftAssets.filter((name) => name.startsWith(prefix)).length,
      1,
    );
  await assertDirectAssets(draftAssets, 200);
  const draftArtwork = await Promise.all(
    draftAssets
      .filter((name) => name.endsWith(".svg"))
      .map((name) => readFile(join(site, "dist", "_astro", name))),
  );
  assert.equal(draftArtwork.length, 4);
  for (const prefix of ["", "en"]) {
    const html = await readFile(
      join(site, "dist", prefix, route, "index.html"),
      "utf8",
    );
    assert.match(html, /visibilityfixturebody/u);
    const document = parse(html);
    assert.ok(hasAttribute(document, "data-content-draft"));
    assert.match(html, /noindex,nofollow/u);
    assert.equal(hasAttribute(document, "data-runtime-lesson"), false);
    assert.equal(hasAttribute(document, "data-canonical-lesson-quiz"), false);
  }
  const practice = await readFile(
    join(site, "dist", practiceRoute, "index.html"),
    "utf8",
  );
  const practiceDocument = parse(practice);
  assert.ok(hasAttribute(practiceDocument, "data-content-draft"));
  assert.match(practice, /noindex,nofollow/u);
  // The shared CSS can mention this selector, but draft markup must not mount it.
  assert.equal(
    hasAttribute(practiceDocument, "data-practice-connected"),
    false,
  );
  Object.assign(env, {
    VERCEL_ENV: "production",
    VERCEL_GIT_COMMIT_REF: "main",
  });
  assert.equal(build(site), normalDigest);
  await assert.rejects(readFile(join(site, "dist", route, "index.html")));
  await assert.rejects(
    readFile(join(site, "dist", practiceRoute, "index.html")),
  );
  assert.deepEqual(await ownAssets(), []);
  normalGuard();
  await assertDirectAssets(draftAssets, 404);
  // Deliberately inject exact Draft artwork bytes under unrelated names in
  // this disposable normal output; removing only the injected test files
  // afterwards leaves the real build output unchanged.
  for (const [i, bytes] of draftArtwork.entries()) {
    const path = join(
      site,
      "dist",
      "_astro",
      "renamed-negative-art-" + i + ".svg",
    );
    await writeFile(path, bytes);
    try {
      normalGuard(
        /Draft learning artwork bytes emitted: _astro\/renamed-negative-art-/u,
      );
    } finally {
      await rm(path);
    }
  }
  normalGuard();
  // Use the same disposable fixture only. Promote all family lessons and
  // their ancestors as one eligible teaching slice; ordinary draft content
  // and draft practices stay excluded. The normal guard cannot simply ban
  // F04 chunk names forever.
  for (const ancestor of rows.slice(0, 2))
    await writeFile(
      join(dir, "_" + ancestor.id + ".md"),
      frontmatter({ ...ancestor, status: "published" }) +
        "Published ancestor.\n",
    );
  await writeFamilies("published");
  assert.notEqual(build(site), normalDigest);
  await assertFamilyRoutes(false);
  const publishedAssets = await ownAssets();
  assert.equal(publishedAssets.length, ownAssetPrefixes.length);
  await assertDirectAssets(publishedAssets, 200);
  normalGuard();
  await assert.rejects(readFile(join(site, "dist", route, "index.html")));
  await assert.rejects(
    readFile(join(site, "dist", practiceRoute, "index.html")),
  );
  console.log(
    "PASS Draft family mounts and asset isolation in normal/Production, eligible Published family mounts, no runtime markers on Draft.",
  );
} finally {
  await dispose();
}
