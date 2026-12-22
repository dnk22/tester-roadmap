import assert from "node:assert/strict";
import test from "node:test";
import {
  checkReceipt,
  readReceipts,
} from "../scripts/content/lesson-quality/evidence.mjs";
import { inspectLesson } from "../scripts/content/lesson-quality/inspect.mjs";
import { changedRouteUnits } from "../scripts/content/lesson-quality/routes.mjs";
import {
  readLesson,
  selectUnits,
} from "../scripts/content/lesson-quality/scope.mjs";

const lessonPath = "website/src/content/docs/learn/_stable.mdx";
const source = (body = "Production control observation.", metadata = "") =>
  `---\nkind: lesson\nid: stable\nversion: 1\nstatus: published\nmoduleId: foundation-f01\n${metadata}---\n\n${body}\n`;
const lesson = readLesson(lessonPath, source());
const table =
  "<table><thead><tr><th>Order state</th><th>Expected button</th></tr></thead><tbody><tr><td>Confirmed</td><td>Cancel order</td></tr></tbody></table>";
const details =
  "<details><summary>Predict the action for a confirmed order</summary><p>Cancel is available because the shipment has not been created.</p></details>";
const wrap = (body) =>
  `<header>${table}${details}</header><article class="lesson-body learning-content" lang="vi">${body}</article><footer>${table}${details}</footer>`;
const inspect = (body) => inspectLesson(wrap(body), lesson, "/learn/example/");
const readFrom = (a, b) => ({
  changed: () =>
    [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(
      (p) => a[p] !== b[p],
    ),
  paths: (ref) => Object.keys(ref === "old" ? a : b),
  read: (ref, key) => (ref === "old" ? a : b)[key],
});

test("real lesson body accepts a minimal useful native table and closed disclosure; no React quota", () => {
  const result = inspect(table + details);
  assert.deepEqual(result.issues, []);
  assert.deepEqual(
    result.representations.map(({ kind }) => kind),
    ["table"],
  );
  assert.deepEqual(
    result.interactions.map(({ kind }) => kind),
    ["details"],
  );
});

test("shell, objective/takeaway, icon, blank table, code and concealed fake evidence cannot count", () => {
  const result = inspect(
    `<div class="lc-block-objectives">${table}</div><div class="lc-block-takeaways">${details}</div>
     <svg role="img"><title>Order icon</title></svg><img src="/icon.svg" alt="">
     <pre>&lt;details&gt;not a rendered control&lt;/details&gt;</pre>
     <table><tr><td>Todo</td><td>Placeholder</td></tr></table>
     <!-- ${table}${details} --><div hidden>${table}${details}</div>
     <div aria-hidden="true">${table}${details}</div>`,
  );
  assert.equal(result.representations.length, 0);
  assert.equal(result.interactions.length, 0);
  assert.ok(result.issues.some((item) => item.includes("CP-QG03")));
  assert.ok(result.issues.some((item) => item.includes("CP-QG04")));
});

test("dead button, dummy/doubled feedback, pre-open or untabbable disclosure are rejected", () => {
  for (const control of [
    "<button disabled>Check order</button>",
    "<details><summary>Check order</summary><p>Correct!</p></details>",
    "<details><summary>Check order</summary><p>Check order</p></details>",
    details.replace("<details>", "<details open>"),
    details.replace("<summary>", '<summary tabindex="-1">'),
  ])
    assert.ok(
      inspect(table + control).issues.some((issue) =>
        issue.startsWith("CP-QG04"),
      ),
    );
});

test("identified transport can be called an island only with readable registered static alternative", () => {
  const island =
    '<section class="learning-interactive"><astro-island component-url="/_astro/StepFlow.hash.js"><ol><li>Check order state</li><li>Compare shipment state</li></ol></astro-island></section>';
  assert.deepEqual(inspect(island).issues, []);
  assert.ok(
    inspect(island.replace("StepFlow", "Fake")).issues.some((issue) =>
      issue.startsWith("CP-QG04"),
    ),
  );
  assert.ok(
    inspect(island.replace(/<ol>.*<\/ol>/u, "")).issues.some((issue) =>
      issue.startsWith("CP-QG04"),
    ),
  );
});

test("changed canonical lesson identity/body/path, same-identity rename and route changes cannot escape; old content is out of scope", () => {
  const old = { [lessonPath]: source() };
  assert.deepEqual(selectUnits(readFrom(old, old), "old", "new"), []);
  const renamed = { [lessonPath.replace("stable", "moved")]: source() };
  assert.equal(
    selectUnits(readFrom(old, renamed), "old", "new")[0].mode,
    "lesson",
  );
  const identity = {
    [lessonPath]: source().replace("id: stable", "id: replaced"),
  };
  assert.throws(
    () => selectUnits(readFrom(old, identity), "old", "new"),
    /disappeared or changed identity/u,
  );
  const prev = new Map([["stable:vi", [{ path: "/learn/old/" }]]]);
  const cur = new Map([["stable:vi", [{ path: "/learn/new/" }]]]);
  assert.equal(
    selectUnits(readFrom(old, old), "old", "new", {
      routeChanges: changedRouteUnits(prev, cur),
    }).length,
    1,
  );
});

test("Draft gets selected; publishing identical accepted content and unrelated files do not reopen it; Summary is separate", () => {
  const published = { [lessonPath]: source() };
  const draft = { [lessonPath]: source().replace("published", "draft") };
  assert.equal(
    selectUnits(readFrom({}, draft), "old", "new")[0].lesson.status,
    "draft",
  );
  assert.deepEqual(selectUnits(readFrom(draft, published), "old", "new"), []);
  const summaryPath = "website/src/content/summaries/test/stable.vi.md";
  const summary = "---\nlessonId: stable\nlocale: vi\nversion: 1\n---\n";
  assert.equal(
    selectUnits(
      readFrom(published, { ...published, [summaryPath]: summary }),
      "old",
      "new",
    )[0].mode,
    "summary",
  );
  assert.deepEqual(
    selectUnits(
      readFrom(published, {
        ...published,
        "website/src/features/other.ts": "const x = 1",
      }),
      "old",
      "new",
    ),
    [],
  );
});

test("density flags exact occurrence and never substitutes a numerical pedagogy score", () => {
  const text = "repeat meaningful teaching paragraph phrase ".repeat(28);
  const taught = readLesson(lessonPath, source("## Process\n\n" + text));
  const html =
    "<h2 id='process'>Process</h2><p>" +
    text +
    "</p><p>" +
    text +
    "</p>" +
    table +
    details;
  const { diagnostics, issues } = inspectLesson(
    wrap(html),
    taught,
    "/learn/example/",
  );
  assert.deepEqual(issues, []);
  assert.deepEqual(
    new Set(diagnostics.map(({ type }) => type)),
    new Set(["paragraph", "prose-run", "repeated-paragraph"]),
  );
  assert.ok(
    diagnostics.every(
      ({ line, route, section }) =>
        line > 0 && route === "/learn/example/" && section === "process",
    ),
  );
  assert.equal(
    new Set(diagnostics.map(({ id }) => id)).size,
    diagnostics.length,
  );
});

test("missing, stale, wrong-locale, skipped or self-review evidence and unclosed density fail", () => {
  const unit = { mode: "lesson", lesson };
  const rev = "a".repeat(40);
  const product = "b".repeat(64);
  const result = inspect(table + details);
  const routes = [{ ...result, diagnostics: [{ id: "section-density" }] }];
  const git = {
    commit: () => rev,
    product: () => product,
    isAncestor: () => true,
  };
  const receipt = {
    unit: "stable:vi",
    mode: unit.mode,
    summary: null,
    source: lesson.digest,
    candidate: rev,
    product,
    artifact:
      "https://github.com/dnk22/tester-roadmap/actions/runs/1/artifacts/2",
    rendered: { [result.route]: result.sha256 },
    producers: ["producer"],
    density: {
      "section-density": {
        reviewer: "reviewer",
        result: "PASS",
        observation: "Read observed section",
        rationale: "Breaking the input chain would obscure the comparison.",
      },
    },
    reviews: Object.fromEntries(
      ["CP-03", "CP-04", "CP-05", "CP-06", "CP-08", "CP-09"].map((stage) => [
        stage,
        {
          reviewer: "reviewer",
          result: "PASS",
          observation: "Checked actual evidence in artifact.",
        },
      ]),
    ),
  };
  const check = (data, config) =>
    checkReceipt(unit, product, routes, data, git, rev, config);
  assert.deepEqual(check(receipt), []);
  for (const changed of [
    null,
    { ...receipt, source: "obsolete" },
    { ...receipt, product: "obsolete" },
    { ...receipt, rendered: { "/en/learn/example/": result.sha256 } },
    { ...receipt, density: {} },
    {
      ...receipt,
      reviews: { ...receipt.reviews, "CP-08": { result: "NOT_RUN" } },
    },
    { ...receipt, producers: ["reviewer"] },
  ])
    assert.ok(check(changed).length);
  assert.ok(check(receipt, { restricted: true }).length);
  const encoded = "```lesson-quality\n" + JSON.stringify(receipt) + "\n```";
  assert.equal(
    readReceipts([{ path: "task.md", text: encoded }]).get("stable:vi").path,
    "task.md",
  );
  assert.throws(
    () =>
      readReceipts([{ path: "task.md", text: [encoded, encoded].join("\n") }]),
    /duplicate/u,
  );
});

test("Website CI evidence reads a verified bounded archive without forwarding the bearer", async () => {
  const { artifactIdentity, artifactReader } =
    await import("../scripts/content/lesson-quality/artifact.mjs");
  const { createHash } = await import("node:crypto");
  const fixture = Buffer.from(
    "UEsDBBQAAAAIAFxfll1txPLLIQAAAEQAAAATAAAAbGVzc29uLXF1YWxpdHkuanNvbqtWKs4vLUpO9UhNTFGyUkokEijpKJXmZZYUK1lFx9YCAFBLAQIUAxQAAAAIAFxfll1txPLLIQAAAEQAAAATAAAAAAAAAAAAAACAAQAAAABsZXNzb24tcXVhbGl0eS5qc29uUEsFBgAAAAABAAEAQQAAAFIAAAAAAA==",
    "base64",
  );
  const candidate = "a".repeat(40);
  const good =
    "https://github.com/dnk22/tester-roadmap/actions/runs/1/artifacts/2";
  const identity = artifactIdentity(good, false);
  assert.equal(artifactIdentity(good, true), null);
  assert.equal(
    artifactIdentity(good.replace("github.com", "example.test"), false),
    null,
  );
  assert.equal(artifactIdentity(good + "?token=insecure", false), null);
  assert.equal(
    artifactIdentity(good.replace("tester-roadmap", "another-repo"), false),
    null,
  );
  let requestCount = 0;
  const makeReader = (patch) =>
    artifactReader("example-bearer", async (reference, options) => {
      const url = new URL(reference);
      requestCount++;
      if (url.hostname === "artifacts.example.test") {
        assert.equal(options.headers, undefined);
        return new Response(fixture);
      }
      assert.equal(url.hostname, "api.github.com");
      assert.equal(options.headers.authorization, "Bearer example-bearer");
      if (url.pathname.endsWith("/zip"))
        return new Response(null, {
          status: 302,
          headers: { location: "https://artifacts.example.test/receipt" },
        });
      if (url.pathname.includes("/runs/"))
        return Response.json({
          id: 1,
          path: ".github/workflows/website-ci.yml",
          status: "completed",
          head_sha: candidate,
        });
      return Response.json({
        id: 2,
        name: "lesson-quality-1",
        expired: false,
        workflow_run: { id: 1, head_sha: candidate },
        size_in_bytes: fixture.length,
        digest: "sha256:" + createHash("sha256").update(fixture).digest("hex"),
        ...patch,
      });
    });
  const read = makeReader({});
  assert.equal((await read(identity)).sourceHead, candidate);
  assert.deepEqual((await read(identity)).units, []);
  assert.equal(
    requestCount,
    4,
    "One download serves all units using the same artifact.",
  );
  await assert.rejects(makeReader({ expired: true })(identity));
  await assert.rejects(
    makeReader({ digest: "sha256:" + "c".repeat(64) })(identity),
    /digest mismatch/u,
  );
});

test("published artifacts need actual route browser observations, PDF identity and exact matching source", async () => {
  const { matchesArtifact } =
    await import("../scripts/content/lesson-quality/artifact.mjs");
  const candidate = "a".repeat(40);
  const pdf = { result: "DOWNLOADED", sha256: "c".repeat(64) };
  const lessonUnit = {
    key: "stable:vi",
    mode: "lesson",
    lesson,
    summary: { digest: "summary" },
  };
  const route = {
    route: "/learn/example/",
    sha256: "render",
    browser: [
      { width: 1440, theme: "light", outcome: "PASS" },
      { width: 390, theme: "dark", outcome: "PASS" },
    ],
  };
  const artifactUnit = {
    key: lessonUnit.key,
    source: lesson.digest,
    summary: lessonUnit.summary.digest,
    mode: lessonUnit.mode,
    pdf,
    rendered: [route],
  };
  const receipt = { candidate, pdf };
  const check = (unit, product = "product") =>
    matchesArtifact(
      { sourceHead: candidate, product, units: [unit] },
      lessonUnit,
      "product",
      [route],
      receipt,
    );
  assert.equal(check(artifactUnit), true);
  assert.equal(check(artifactUnit, "old"), false);
  assert.equal(
    check({ ...artifactUnit, pdf: { ...pdf, sha256: "other PDF" } }),
    false,
  );
  assert.equal(
    check({ ...artifactUnit, rendered: [{ ...route, browser: [] }] }),
    false,
  );
  assert.equal(
    check({
      ...artifactUnit,
      rendered: [
        {
          ...route,
          browser: route.browser.map((observation) => ({
            ...observation,
            outcome: "FAIL",
          })),
        },
      ],
    }),
    false,
  );
});

test("restoring an archived lesson admits it; approved source-first Summary is not an already rendered lesson", () => {
  const dropped = { [lessonPath]: source().replace("published", "archived") };
  const published = { [lessonPath]: source() };
  const summaryPath = "website/src/content/summaries/test/stable.vi.md";
  const summary = "---\nlessonId: stable\nlocale: vi\nversion: 1\n---\n";
  assert.equal(
    selectUnits(readFrom(dropped, published), "old", "new")[0].mode,
    "lesson",
  );
  assert.deepEqual(
    selectUnits(readFrom({}, { [summaryPath]: summary }), "old", "new"),
    [],
  );
  assert.equal(
    selectUnits(
      readFrom(
        { [summaryPath]: summary },
        { [summaryPath]: summary, ...published },
      ),
      "old",
      "new",
    )[0].mode,
    "lesson",
  );
});

test("an asset-only edit cannot bypass Summary or lesson selection for bare, percent-escaped, relative or Public URLs", () => {
  const summaryPath = "website/src/content/summaries/test/stable.vi.md";
  const attached = (href) =>
    "---\nlessonId: stable\nlocale: vi\nversion: 1\n---\n\n![Dependency map](" +
    href +
    ")\n";
  for (const [href, asset] of [
    ["diagram.svg", "website/src/content/summaries/test/diagram.svg"],
    [
      "<diagram with label.svg>",
      "website/src/content/summaries/test/diagram with label.svg",
    ],
    [
      "diagram%20with%20label.svg",
      "website/src/content/summaries/test/diagram with label.svg",
    ],
    ["./diagram.svg", "website/src/content/summaries/test/diagram.svg"],
  ]) {
    const prev = {
      [lessonPath]: source(),
      [summaryPath]: attached(href),
      [asset]: "old",
    };
    assert.equal(
      selectUnits(readFrom(prev, { ...prev, [asset]: "new" }), "old", "new")[0]
        .mode,
      "summary",
    );
  }
  const asset = "website/public/diagrams/actual.svg";
  const prev = {
    [lessonPath]: source("![Actual map](/diagrams/actual.svg)"),
    [asset]: "old",
  };
  assert.equal(
    selectUnits(readFrom(prev, { ...prev, [asset]: "new" }), "old", "new")[0]
      .mode,
    "lesson",
  );
});

test("browser evidence ordinals preserve exact underlying DOM nodes across ignored shell-like lesson children", () => {
  const result = inspect(
    `<div class="lc-block-objectives">${table}${details}</div>${table}${details}`,
  );
  assert.equal(result.representations[0].ordinal, 1);
  assert.equal(result.interactions[0].ordinal, 1);
});
