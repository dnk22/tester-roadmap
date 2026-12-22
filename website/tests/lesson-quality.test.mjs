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
