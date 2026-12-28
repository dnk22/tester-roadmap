import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import {
  checkReceipt,
  readReceipts,
} from "../scripts/content/lesson-quality/evidence.mjs";
import { inspectLesson } from "../scripts/content/lesson-quality/inspect.mjs";
import {
  captureExpandedDisclosure,
  expectedTimestampHeaders,
  resetPageTop,
} from "../scripts/content/lesson-quality/preview.mjs";
import {
  changedRouteUnits,
  newDraftOverviews,
  publishedF02Overviews,
  routesAt,
} from "../scripts/content/lesson-quality/routes.mjs";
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
  paths: (ref, ...paths) =>
    Object.keys(ref === "old" || ref === "a".repeat(40) ? a : b).filter(
      (path) => !paths.length || paths.some((dir) => path.startsWith(dir)),
    ),
  read: (ref, key) => (ref === "old" || ref === "a".repeat(40) ? a : b)[key],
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
    "<details><summary>So sánh kết quả</summary><p>Đáp án đúng là đáp án đúng.</p></details>",
    details.replace("<details>", "<details open>"),
    details.replace("<summary>", '<summary tabindex="-1">'),
  ])
    assert.ok(
      inspect(table + control).issues.some((issue) =>
        issue.startsWith("CP-QG04"),
      ),
    );
});

const unsupportedControls = (body) =>
  inspect(body).issues.filter((issue) =>
    issue.startsWith("Unsupported standalone control"),
  );

// Exact emitted Starlight HTML from the N04 HTTP response and product JSON
// fences (Expressive Code 0.44.4). DEL separators and the HTTP blank line matter.
const httpCopy =
  '<div class="expressive-code"><figure class="frame not-content"><figcaption class="header"></figcaption><pre data-language="http"><code><div class="ec-line"><div class="code"><span style="--0:#C792EA;--1:#8844AE">HTTP</span><span style="--0:#D6DEEB;--1:#403F53">/</span><span style="--0:#F78C6C;--1:#AA0982">1.1</span><span style="--0:#D6DEEB;--1:#403F53"> </span><span style="--0:#F78C6C;--1:#AA0982">200</span><span style="--0:#D6DEEB;--1:#403F53"> </span><span style="--0:#ECC48D;--1:#3B61B0">OK</span></div></div><div class="ec-line"><div class="code"><span style="--1:#8844AE"><span style="--0:#CAECE6">Content-Type</span><span style="--0:#C792EA">:</span></span><span style="--0:#D6DEEB;--1:#403F53"> </span><span style="--0:#ECC48D;--1:#3B61B0">application/json</span></div></div><div class="ec-line"><div class="code"><span style="--1:#8844AE"><span style="--0:#CAECE6">Content-Length</span><span style="--0:#C792EA">:</span></span><span style="--0:#D6DEEB;--1:#403F53"> </span><span style="--0:#ECC48D;--1:#3B61B0">32</span></div></div><div class="ec-line"><div class="code">\n</div></div><div class="ec-line"><div class="code"><span style="--0:#D6DEEB;--1:#403F53">{</span><span style="--0:#7FDBCA;--1:#096E72">"productId"</span><span style="--0:#D6DEEB;--1:#403F53">:</span><span style="--0:#D9F5DD;--1:#111111">"</span><span style="--0:#C789D6;--1:#7C5686">M07</span><span style="--0:#D9F5DD;--1:#111111">"</span><span style="--0:#D6DEEB;--1:#403F53">,</span><span style="--0:#7FDBCA;--1:#096E72">"quantity"</span><span style="--0:#D6DEEB;--1:#403F53">:</span><span style="--0:#F78C6C;--1:#AA0982">1</span><span style="--0:#D6DEEB;--1:#403F53">}</span></div></div></code></pre><div class="copy"><div aria-live="polite"></div><button title="Copy to clipboard" data-copied="Copied!" data-code="HTTP/1.1 200 OK\u007fContent-Type: application/json\u007fContent-Length: 32\u007f\u007f{&quot;productId&quot;:&quot;M07&quot;,&quot;quantity&quot;:1}"><div></div></button></div></figure></div>';
const jsonCopy =
  '<div class="expressive-code"><link rel="stylesheet" href="/_astro/ec.w36nc.css"><script type="module" src="/_astro/ec.0vx5m.js"></script><figure class="frame not-content"><figcaption class="header"></figcaption><pre data-language="json"><code><div class="ec-line"><div class="code"><span style="--0:#D6DEEB;--1:#403F53">{</span></div></div><div class="ec-line"><div class="code"><span class="indent">  </span><span style="--0:#7FDBCA;--1:#096E72">"productId"</span><span style="--0:#D6DEEB;--1:#403F53">: </span><span style="--0:#D9F5DD;--1:#111111">"</span><span style="--0:#C789D6;--1:#7C5686">M07</span><span style="--0:#D9F5DD;--1:#111111">"</span><span style="--0:#D6DEEB;--1:#403F53">,</span></div></div><div class="ec-line"><div class="code"><span class="indent">  </span><span style="--0:#7FDBCA;--1:#096E72">"name"</span><span style="--0:#D6DEEB;--1:#403F53">: </span><span style="--0:#D9F5DD;--1:#111111">"</span><span style="--0:#C789D6;--1:#7C5686">Bút xanh</span><span style="--0:#D9F5DD;--1:#111111">"</span><span style="--0:#D6DEEB;--1:#403F53">,</span></div></div><div class="ec-line"><div class="code"><span class="indent">  </span><span style="--0:#7FDBCA;--1:#096E72">"price"</span><span style="--0:#D6DEEB;--1:#403F53">: </span><span style="--0:#F78C6C;--1:#AA0982">40000</span><span style="--0:#D6DEEB;--1:#403F53">,</span></div></div><div class="ec-line"><div class="code"><span class="indent">  </span><span style="--0:#7FDBCA;--1:#096E72">"currency"</span><span style="--0:#D6DEEB;--1:#403F53">: </span><span style="--0:#D9F5DD;--1:#111111">"</span><span style="--0:#C789D6;--1:#7C5686">VND</span><span style="--0:#D9F5DD;--1:#111111">"</span><span style="--0:#D6DEEB;--1:#403F53">,</span></div></div><div class="ec-line"><div class="code"><span class="indent">  </span><span style="--0:#7FDBCA;--1:#096E72">"available"</span><span style="--0:#D6DEEB;--1:#403F53">: </span><span style="--0:#FF6A83;--1:#A24848">true</span></div></div><div class="ec-line"><div class="code"><span style="--0:#D6DEEB;--1:#403F53">}</span></div></div></code></pre><div class="copy"><div aria-live="polite"></div><button title="Copy to clipboard" data-copied="Copied!" data-code="{\u007f  &quot;productId&quot;: &quot;M07&quot;,\u007f  &quot;name&quot;: &quot;Bút xanh&quot;,\u007f  &quot;price&quot;: 40000,\u007f  &quot;currency&quot;: &quot;VND&quot;,\u007f  &quot;available&quot;: true\u007f}"><div></div></button></div></figure></div>';

test("framework-generated copy remains chrome, not a teaching representation or action", () => {
  for (const emitted of [httpCopy, jsonCopy]) {
    assert.deepEqual(inspect(table + details + emitted).issues, []);
    const copyOnly = inspect(emitted);
    assert.deepEqual(copyOnly.representations, []);
    assert.deepEqual(copyOnly.interactions, []);
    assert.deepEqual(
      copyOnly.issues.map((issue) => issue.split(":")[0]),
      ["CP-QG03", "CP-QG04"],
    );
  }
});

test("copy lookalikes fail closed unless paired with their own visible framework code", () => {
  const button = httpCopy.match(/<button[^>]*><div><\/div><\/button>/u)[0];
  const cases = {
    standalone: button,
    ordinaryButton: "<button>Copy to clipboard</button>",
    foreignWrapper: httpCopy.replace(
      'class="expressive-code"',
      'class="code-preview"',
    ),
    foreignFrame: httpCopy.replace(
      'class="frame not-content"',
      'class="frame"',
    ),
    unmanagedVariant: httpCopy.replace(
      'class="frame not-content"',
      'class="frame is-terminal not-content"',
    ),
    foreignHolder: httpCopy.replace('class="copy"', 'class="other"'),
    missingStatus: httpCopy.replace('<div aria-live="polite"></div>', ""),
    fakeStatus: httpCopy.replace('aria-live="polite"', 'aria-live="off"'),
    noPairedCode: httpCopy.replace(/<pre[^>]*>[\s\S]*?<\/pre>/u, ""),
    offFrameCode: httpCopy.replace(
      /(<pre[^>]*>[\s\S]*?<\/pre>)([\s\S]*?<\/figure>)/u,
      "$2$1",
    ),
    hiddenCode: httpCopy.replace("<pre ", "<pre hidden "),
    hiddenToken: httpCopy.replace(
      "<span style=",
      '<span aria-hidden="true" style=',
    ),
    unrecognizedLanguageMarker: httpCopy.replace(
      "data-language",
      "data-format",
    ),
    foreignButtonLabel: httpCopy.replace("Copy to clipboard", "Run request"),
    mismatchedPayload: httpCopy.replace(
      "Content-Length: 32",
      "Content-Length: 33",
    ),
    missingBlankLine: httpCopy.replace("\u007f\u007f", "\u007f"),
    disabledCopy: httpCopy.replace("<button ", "<button disabled "),
    inlineHandler: httpCopy.replace(
      "<button ",
      '<button onclick="doSomething()" ',
    ),
  };
  for (const [name, body] of Object.entries(cases)) {
    assert.notEqual(body, httpCopy, name);
    assert.equal(unsupportedControls(table + details + body).length, 1, name);
  }
});

test("an emitted Copy button that can also submit a form is not chrome", () => {
  assert.equal(
    unsupportedControls(table + details + "<form>" + httpCopy + "</form>")
      .length,
    1,
  );
  assert.equal(
    unsupportedControls(
      table +
        details +
        '<form id="order-form"></form>' +
        httpCopy.replace("<button ", '<button form="order-form" '),
    ).length,
    1,
  );
});

test("an emitted Copy button in a native link may navigate and is not chrome", () => {
  for (const href of ["#copy-target", ""]) {
    assert.equal(
      unsupportedControls(
        table +
          details +
          `<a href="${href}">${httpCopy}</a><p id="copy-target">Target</p>`,
      ).length,
      1,
      href,
    );
  }
  assert.equal(
    unsupportedControls(
      table +
        details +
        '<a href="#copy-target">Separate link</a>' +
        httpCopy +
        '<p id="copy-target">Target</p>',
    ).length,
    0,
  );
  assert.equal(
    unsupportedControls(table + details + `<a>${httpCopy}</a>`).length,
    0,
  );
});

test("parser-associated form ownership can exist without a form ancestor", () => {
  const unclosed = '<table><form id="parser-form"></table>';
  const body = table + details + httpCopy;
  const shell = wrap(body).replace("<article", unclosed + "<article");
  assert.equal(
    unsupportedControls(table + details + unclosed + httpCopy).length,
    1,
  );
  assert.equal(
    inspectLesson(shell, lesson, "/learn/example/").issues.filter((issue) =>
      issue.startsWith("Unsupported standalone control"),
    ).length,
    1,
  );

  // Even an apparent closing tag in malformed table context may not be
  // bound to the form element by the parser. Do not guess its ownership.
  const ambiguousClosed =
    '<table><form id="parser-form"></form></table>' + httpCopy;
  assert.equal(
    unsupportedControls(table + details + ambiguousClosed).length,
    1,
  );
  const wellFormed = '<form id="closed-form"></form>';
  for (const copy of [httpCopy, wellFormed + httpCopy, httpCopy + wellFormed]) {
    assert.equal(unsupportedControls(table + details + copy).length, 0);
  }
  const closedShell = wrap(body).replace("<article", wellFormed + "<article");
  const laterShell = wrap(body).replace("<footer>", "<footer>" + wellFormed);
  assert.deepEqual(
    inspectLesson(closedShell, lesson, "/learn/example/").issues,
    [],
  );
  assert.deepEqual(
    inspectLesson(laterShell, lesson, "/learn/example/").issues,
    [],
  );
});

test("a disabled or repurposed Copy-shaped button is not framework chrome", () => {
  const handler = 'onclick="recordAction()"';
  const cases = {
    disabledAncestor: `<fieldset disabled>${httpCopy}</fieldset>`,
    holderHandler: httpCopy.replace('class="copy"', `class="copy" ${handler}`),
    iconHandler: httpCopy.replace(
      "><div></div></button>",
      `><div ${handler}></div></button>`,
    ),
    ancestorHandler: `<section ${handler}>${httpCopy}</section>`,
  };
  for (const [name, body] of Object.entries(cases)) {
    assert.notEqual(body, httpCopy, name);
    assert.equal(unsupportedControls(table + details + body).length, 1, name);
  }
});

test("framework markup never exempts unrelated buttons or other standalone controls", () => {
  const ordinary = "<button>Run request</button>";
  const insideWrapper = httpCopy.replace(/<\/div>$/u, ordinary + "</div>");
  assert.equal(unsupportedControls(table + details + insideWrapper).length, 1);
  const others =
    '<input value="M07"><select><option>M07</option></select><textarea>M07</textarea>';
  assert.equal(
    unsupportedControls(table + details + jsonCopy + ordinary + others).length,
    4,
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
  assert.deepEqual(
    checkReceipt(
      { ...unit, lesson: { ...lesson, status: "draft" } },
      product,
      routes,
      receipt,
      git,
      rev,
    ),
    [],
  );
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

test("published and Draft evidence require intact PDF and screenshot entries and exact source", async () => {
  const { matchesArtifact, verifyEvidenceFiles } =
    await import("../scripts/content/lesson-quality/artifact.mjs");
  const { sha256 } =
    await import("../scripts/content/lesson-quality/scope.mjs");
  const candidate = "a".repeat(40);
  const bytes = Buffer.from("%PDF-1.7\nfixture\n%%EOF\n");
  const png = Buffer.from("89504e470d0a1a0a0000", "hex");
  const pdf = {
    result: "DOWNLOADED",
    file: "unit.pdf",
    sha256: sha256(bytes),
    resourceSha256: sha256("pdf_resource"),
  };
  const screen = { file: "unit.png", sha256: sha256(png) };
  const lessonUnit = {
    key: "stable:vi",
    mode: "lesson",
    lesson,
    summary: { digest: "summary" },
  };
  const interaction = { kind: "details", ordinal: 0, section: "Examples" };
  const state = {
    outcome: "PASS",
    fullPage: screen,
    interactions: [{ ...interaction, capture: screen, result: "PASS" }],
  };
  const route = {
    route: "/learn/example/",
    sha256: "render",
    pdf,
    interactions: [interaction],
    browser: [
      { ...state, width: 1440, height: 900, theme: "light" },
      { ...state, width: 390, height: 844, theme: "dark" },
    ],
  };
  const artifactUnit = {
    key: lessonUnit.key,
    status: "published",
    source: lesson.digest,
    summary: lessonUnit.summary.digest,
    mode: lessonUnit.mode,
    pdf,
    rendered: [route],
  };
  const receipt = { candidate, pdf };
  const read = (file) => (file.endsWith(".pdf") ? bytes : png);
  const check = (unit, product = "product", readFile = read) =>
    matchesArtifact(
      verifyEvidenceFiles(
        { sourceHead: candidate, product, units: [unit] },
        readFile,
      ),
      { ...lessonUnit, lesson: { ...lesson, status: unit.status } },
      "product",
      [route],
      receipt,
    );
  assert.equal(check(artifactUnit), true);
  const draftUnit = { ...artifactUnit, status: "draft" };
  assert.equal(check(draftUnit), true);
  const named = (file) => ({ ...screen, file });
  const prefix = "stable-vi-0";
  const focus = named(prefix + "-320-dark-focus.png");
  const reveal = named(prefix + "-320-dark-timestamp-feedback.png");
  const overviewShot = named("synthetic-overview-vi-1440-light.png");
  const top = { beforeY: 900, x: 0, y: 0, headerTop: 0, headerHeight: 64 };
  const box = {
    left: 16,
    right: 304,
    width: 288,
    clientWidth: 288,
    scrollWidth: 288,
  };
  const reflow = (viewport) => ({
    viewport,
    document: viewport,
    lesson: { ...box },
    figures: [],
  });
  const label = "Check the cutoff";
  const axis = (expanded) => ({
    name: label,
    role: "DisclosureTriangle",
    expanded,
    feedback: expanded ? ["Action after cutoff is refused."] : [],
  });
  const tokens = ["14:37", "14:38"];
  const timestampHeaders = tokens.map((token) => ({
    token,
    label: token + " · Separate attempt",
  }));
  const observation = (token) => ({
    token,
    intact: true,
    rects: 1,
    left: 16,
    right: 58,
    width: 42,
  });
  const preview320 = {
    width: 320,
    height: 844,
    theme: "dark",
    outcome: "PASS",
    reflow: reflow(320),
    keyboard: {
      ordinal: 0,
      name: label,
      tabs: 4,
      outline: {
        focusVisible: true,
        unobscured: true,
        outlineWidth: "2px",
        outlineStyle: "solid",
        outlineColor: "blue",
      },
      next: "summary",
      siblingCount: 1,
      focusCapture: focus,
      revealedCapture: reveal,
      timestamps: tokens.map(observation),
      timestampHeaders: timestampHeaders.map(({ token, label }) => ({
        ...observation(token),
        label,
      })),
      revealedReflow: { ...reflow(320), card: { ...box } },
      focusRetainedOnEnterAndSpace: true,
      shiftTabRestored: true,
      siblingsUnchanged: true,
      ax: { closed: axis(false), opened: axis(true), reclosed: axis(false) },
    },
  };
  const overview = {
    id: "synthetic",
    status: "draft",
    path: "/learn/",
    title: "Example Overview",
    shellLocale: "vi",
    locale: "vi",
    lessons: [
      { path: route.route, title: "Example" },
      { path: "/learn/example-next/", title: "Next lesson" },
    ],
  };
  const previewScope = { overview, timestampHeaders, fallbackLabel: null };
  const supplementalRoute = {
    ...route,
    preview320,
    previewScope,
    browser: route.browser.map((state) => {
      const stem = `${prefix}-${state.width}-${state.theme}`;
      return {
        ...state,
        top: { ...top },
        fullPage: named(stem + ".png"),
        interactions: state.interactions.map((interaction, index) => ({
          ...interaction,
          capture: named(`${stem}-interaction-${index}-revealed.png`),
        })),
      };
    }),
  };
  const overviews = [
    {
      ...overview,
      browser: route.browser.map((state) => ({
        ...state,
        title: overview.title,
        locale: "vi",
        shellLocale: "vi",
        status: 200,
        responsePath: overview.path,
        responseSha256: sha256("overview"),
        links: overview.lessons.map(({ path, title }) => ({
          path,
          title,
          status: 200,
          responsePath: path,
        })),
        robots: "noindex,nofollow",
        draftMarkers: 1,
        top: { ...top },
        fallbackLabel: null,
        reflow: reflow(state.width),
        fullPage: named(
          `synthetic-overview-vi-${state.width}-${state.theme}.png`,
        ),
      })),
    },
  ];
  const checkPreview = (
    manifest,
    readFile = read,
    expected = supplementalRoute,
  ) =>
    matchesArtifact(
      verifyEvidenceFiles(manifest, readFile),
      { ...lessonUnit, lesson: { ...lesson, status: "draft" } },
      "product",
      [expected],
      receipt,
    );
  const supplemental = {
    sourceHead: candidate,
    product: "product",
    overviews,
    units: [{ ...draftUnit, rendered: [supplementalRoute] }],
  };
  assert.equal(checkPreview(supplemental), true);
  assert.equal(checkPreview({ ...supplemental, overviews: [] }), false);
  assert.equal(
    checkPreview(supplemental, read, {
      ...supplementalRoute,
      preview320: undefined,
    }),
    false,
    "The live scope must not silently downgrade eligibility when the 320px witness is absent.",
  );
  for (const missing of [focus, reveal, overviewShot])
    assert.equal(
      checkPreview(supplemental, (file) =>
        file === missing.file ? Buffer.alloc(0) : read(file),
      ),
      false,
    );
  const mutations = [
    ["lesson top absent", (r) => delete r.browser[0].top],
    [
      "lesson desktop proof reused on mobile",
      (r) => (r.browser[1].fullPage = r.browser[0].fullPage),
    ],
    [
      "lesson mobile proof swapped onto desktop",
      (r) => (r.browser[0].fullPage = r.browser[1].fullPage),
    ],
    [
      "interaction desktop proof reused on mobile",
      (r) =>
        (r.browser[1].interactions[0].capture =
          r.browser[0].interactions[0].capture),
    ],
    [
      "interaction full-page proof reused",
      (r) => (r.browser[0].interactions[0].capture = r.browser[0].fullPage),
    ],
    [
      "overview desktop proof reused on mobile",
      (_, o) => (o.browser[1].fullPage = o.browser[0].fullPage),
    ],
    [
      "overview mobile proof swapped onto desktop",
      (_, o) => (o.browser[0].fullPage = o.browser[1].fullPage),
    ],
    [
      "320 focus and reveal paths reused",
      (r) =>
        (r.preview320.keyboard.revealedCapture =
          r.preview320.keyboard.focusCapture),
    ],
    ["lesson top displaced", (r) => (r.browser[0].top.y = 999)],
    ["scope absent", (r) => delete r.previewScope],
    ["320 absent", (r) => delete r.preview320],
    [
      "closed feedback exposed",
      (r) => (r.preview320.keyboard.ax.closed.feedback = ["Answer leaked"]),
    ],
    [
      "reclosed feedback exposed",
      (r) => (r.preview320.keyboard.ax.reclosed.feedback = ["Answer leaked"]),
    ],
    [
      "opened feedback absent",
      (r) => (r.preview320.keyboard.ax.opened.feedback = []),
    ],
    [
      "expanded absent",
      (r) => (r.preview320.keyboard.ax.opened.expanded = false),
    ],
    ["wrong AX role", (r) => (r.preview320.keyboard.ax.opened.role = "link")],
    [
      "wrong AX name",
      (r) => (r.preview320.keyboard.ax.opened.name = "Wrong control"),
    ],
    ["320 overflow", (r) => (r.preview320.reflow.document = 999)],
    [
      "320 body overflow",
      (r) => (r.preview320.reflow.lesson.scrollWidth = 999),
    ],
    [
      "post-reveal overflow",
      (r) => (r.preview320.keyboard.revealedReflow.document = 999),
    ],
    [
      "post-reveal card overflow",
      (r) => (r.preview320.keyboard.revealedReflow.card.scrollWidth = 999),
    ],
    ["zero Tab count", (r) => (r.preview320.keyboard.tabs = 0)],
    [
      "focus invisible",
      (r) => (r.preview320.keyboard.outline.focusVisible = false),
    ],
    [
      "timestamp headers vacuous",
      (r) => (r.preview320.keyboard.timestampHeaders = []),
    ],
    [
      "wrong timing label",
      (r) => (r.preview320.keyboard.timestampHeaders[0].label = "Wrong header"),
    ],
    [
      "split timestamp",
      (r) => (r.preview320.keyboard.timestampHeaders[0].rects = 2),
    ],
    ["Overview links absent", (_, o) => (o.browser[0].links = [])],
    ["Overview order wrong", (_, o) => o.browser[0].links.reverse()],
    ["Overview link wrong", (_, o) => (o.browser[0].links[0].path = "/wrong/")],
    [
      "Overview link response bad",
      (_, o) => (o.browser[0].links[0].status = 404),
    ],
    ["Overview title wrong", (_, o) => (o.browser[0].title = "Wrong Overview")],
    ["Overview overflow", (_, o) => (o.browser[0].reflow.document = 9999)],
    [
      "Overview wrong fallback",
      (_, o) => (o.browser[0].fallbackLabel = "Unexpected fallback"),
    ],
    ["Overview wrong robots", (_, o) => (o.browser[0].robots = "index")],
  ];
  for (const [name, mutate] of mutations) {
    const altered = structuredClone(supplemental);
    mutate(altered.units[0].rendered[0], altered.overviews[0]);
    assert.equal(checkPreview(altered), false, name);
  }
  assert.equal(
    check(draftUnit, "product", () => undefined),
    false,
  );
  assert.equal(
    check({ ...draftUnit, pdf: { resourceSha256: pdf.resourceSha256 } }),
    false,
  );
  assert.equal(
    check({
      ...draftUnit,
      rendered: [
        {
          ...route,
          browser: route.browser.map(({ width, height, theme, outcome }) => ({
            width,
            height,
            theme,
            outcome,
          })),
        },
      ],
    }),
    false,
  );
  const verified = verifyEvidenceFiles(
    { sourceHead: candidate, product: "product", units: [artifactUnit] },
    read,
  );
  const fromVerified = (unit, review = receipt) =>
    matchesArtifact(
      { ...verified, units: [unit] },
      lessonUnit,
      "product",
      [route],
      review,
    );
  // Both files really exist in the authenticated entry map. Their media
  // kind must also match the field, not just the known basename and hash.
  const substitute = (change) => ({
    ...artifactUnit,
    rendered: [
      {
        ...route,
        browser: route.browser.map(change),
      },
    ],
  });
  assert.equal(
    fromVerified(
      substitute((observation) => ({ ...observation, fullPage: pdf })),
    ),
    false,
  );
  assert.equal(
    fromVerified(
      substitute((observation) => ({
        ...observation,
        interactions: [{ ...interaction, capture: pdf, result: "PASS" }],
      })),
    ),
    false,
  );
  const wrongPdf = { ...pdf, ...screen };
  assert.equal(
    fromVerified(
      { ...artifactUnit, pdf: wrongPdf },
      { ...receipt, pdf: wrongPdf },
    ),
    false,
  );

  assert.equal(check(artifactUnit, "old"), false);
  assert.equal(
    check(artifactUnit, "product", () => undefined),
    false,
  );
  assert.equal(
    check(artifactUnit, "product", (file) =>
      file.endsWith(".pdf") ? Buffer.from("wrong PDF") : png,
    ),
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
            fullPage: { file: "nonexistent.png" },
            interactions: [{ ...interaction, capture: {}, result: "PASS" }],
          })),
        },
      ],
    }),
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

test("closed native reveal can contain the only useful representation; unrelated open reference does not block", () => {
  const combined =
    "<details open><summary>Reference notes</summary><p>Identities depend on the order system.</p></details>" +
    details.replace("</p>", "</p>" + table);
  const result = inspect(combined);
  assert.deepEqual(result.issues, []);
  assert.equal(result.interactions.length, 1);
  assert.deepEqual(result.representations[0].revealBy, [1]);
});

test("VI Summary change selects EN with active VI fallback but not EN with own compatible resource", () => {
  const viSummary = "website/src/content/summaries/test/stable.vi.md";
  const enSummary = viSummary.replace(".vi.", ".en.");
  const translation = lessonPath.replace("_stable", "_stable-en");
  const vi = "---\nlessonId: stable\nlocale: vi\nversion: 1\n---\n";
  const en = vi.replace("locale: vi", "locale: en");
  const inventory = {
    [lessonPath]: source(),
    [translation]: source("English lesson", "locale: en\n"),
    [viSummary]: vi,
  };
  for (const own of [undefined, en.replace("version: 1", "version: 2"), en]) {
    const previous = own ? { ...inventory, [enSummary]: own } : inventory;
    const units = selectUnits(
      readFrom(previous, { ...previous, [viSummary]: vi + " Updated." }),
      "old",
      "new",
    );
    assert.deepEqual(
      units.map(({ key }) => key),
      own === en ? ["stable:vi"] : ["stable:en", "stable:vi"],
    );
    assert.ok(units.every(({ summary }) => summary.locale === "vi"));
  }
});

test("Draft report retains exact reviewable evidence even on a failed gate", async () => {
  const { publicReport } =
    await import("../scripts/content/lesson-quality/report.mjs");
  const draft = {
    status: "draft",
    key: "stable:vi",
    rendered: [
      {
        route: "/learn/example/",
        browser: [
          {
            outcome: "FAIL",
            fullPage: { file: "stable-vi-0.png", sha256: "capture" },
          },
        ],
      },
    ],
    pdf: { file: "stable-vi-0.pdf", sha256: "pdf" },
  };
  const report = publicReport({ result: "FAIL", units: [draft] });
  assert.deepEqual(report.units[0], draft);
  assert.equal(report.result, "FAIL");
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

test("new authored EN translation takes over fallback without re-admitting untouched historical VI source", () => {
  const doc = (fields) =>
    "---\n" +
    Object.entries(fields)
      .map(([key, value]) => key + ": " + JSON.stringify(value))
      .join("\n") +
    "\n---\n\n";
  const base = "a".repeat(40);
  const candidate = "b".repeat(40);
  const common = {
    title: "Technical fixture",
    description: "Technical test data only.",
    status: "published",
    order: 1,
  };
  const dir = "website/src/content/docs/learn/";
  const original = {
    "website/src/content/assessments/fixture-lesson.json": JSON.stringify({
      purpose: "LESSON_QUIZ",
      lessonId: "stable",
      version: 1,
      count: 1,
    }),
    "website/src/content/assessments/fixture-module.json": JSON.stringify({
      purpose: "MODULE_QUIZ",
      moduleId: "fixture-module",
      version: 1,
      count: 1,
    }),
    [dir + "_domain.md"]: doc({
      ...common,
      kind: "domain",
      id: "fixture-domain",
      slug: "fixtures",
      group: "foundational-knowledge",
    }),
    [dir + "_module.md"]: doc({
      ...common,
      kind: "module",
      id: "fixture-module",
      slug: "example",
      domainId: "fixture-domain",
    }),
    [lessonPath]:
      doc({
        ...common,
        kind: "lesson",
        id: "stable",
        slug: "historical",
        moduleId: "fixture-module",
        version: 1,
      }) + "Legacy VI prose; not re-admitted.",
  };
  const translation = lessonPath.replace(".mdx", "-english.mdx");
  const updated = {
    ...original,
    [translation]:
      doc({
        ...common,
        kind: "lesson",
        locale: "en",
        translatedFromVersion: 1,
        id: "stable",
        slug: "historical",
        moduleId: "fixture-module",
        version: 1,
      }) + "New English source.",
  };
  const reader = readFrom(original, updated);
  const prior = routesAt(reader, base);
  const next = routesAt(reader, candidate);
  assert.equal(prior.get("stable:vi").length, 2);
  assert.deepEqual(
    next.get("stable:vi").map(({ path }) => path),
    ["/learn/fixtures/example/historical/"],
  );
  assert.deepEqual(
    next.get("stable:en").map(({ path }) => path),
    ["/en/learn/fixtures/example/historical/"],
  );
  const selected = selectUnits(reader, base, candidate, {
    routeChanges: changedRouteUnits(prior, next),
  });
  assert.deepEqual(
    selected.map(({ key }) => key),
    ["stable:en"],
  );
});

test("only referenced Markdown images admit their actual bare local definitions after an asset edit", () => {
  const target = "website/src/content/docs/learn/diagrams/handoff.svg";
  const asset = { [target]: "old" };
  const changed = (body) => {
    const old = { ...asset, [lessonPath]: source(body) };
    return selectUnits(
      readFrom(old, { ...old, [target]: "changed" }),
      "old",
      "new",
    );
  };
  for (const body of [
    "![Transfer flow][HANDOFF]\n\n[handoff]: diagrams/handoff.svg",
    "![handoff][]\n\n[handoff]: diagrams/handoff.svg",
    "![handoff]\n\n[handoff]: <diagrams/handoff.svg>",
  ])
    assert.deepEqual(
      changed(body).map(({ key }) => key),
      ["stable:vi"],
    );

  for (const body of [
    "[See a related link][handoff]\n\n[handoff]: diagrams/handoff.svg",
    "![Other figure][other]\n\n[other]: other.svg\n[handoff]: ./diagrams/handoff.svg",
    "```markdown\n![Example syntax][handoff]\n[handoff]: diagrams/handoff.svg\n```",
  ])
    assert.deepEqual(changed(body), []);
});

test("product proof hashes the actual tracked Node version and pnpm workspace configuration", async () => {
  const { execFileSync } = await import("node:child_process");
  const { mkdtemp, rm } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { gitReader } =
    await import("../scripts/content/lesson-quality/scope.mjs");
  const cwd = await mkdtemp(join(tmpdir(), "cp-quality-product-"));
  const git = (args, input) =>
    execFileSync("git", args, { cwd, input, encoding: "utf8" }).trim();
  try {
    git(["init", "--quiet"]);
    const input = (value) => git(["hash-object", "-w", "--stdin"], value);
    const tree = (node, pnpm) => {
      const contents = git(
        ["mktree"],
        `100644 blob ${input(node)}\t.node-version\n100644 blob ${input(pnpm)}\tpnpm-workspace.yaml\n`,
      );
      return git(["mktree"], `040000 tree ${contents}\twebsite\n`);
    };
    const reader = gitReader(cwd);
    const base = reader.product(tree("24.24.0", "minimumReleaseAge: 10"));
    assert.notEqual(
      reader.product(tree("24.25.0", "minimumReleaseAge: 10")),
      base,
    );
    assert.notEqual(
      reader.product(tree("24.24.0", "minimumReleaseAge: 20")),
      base,
    );
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});

test("changing a tracked public image used by the supported literal Figure prop admits its unchanged MDX lesson", () => {
  const asset = "website/public/diagrams/handoff.svg";
  const select = (body) => {
    const base = { [lessonPath]: source(body), [asset]: "old" };
    const candidate = { ...base, [asset]: "updated" };
    return selectUnits(readFrom(base, candidate), "old", "new");
  };
  const literal =
    '<Figure image={{src: "/diagrams/handoff.svg", width:640,height:320,alt:"Handoff"}} />';
  const multiline = `<Figure
    caption="Check handoff > before release"
    image={{ width: 640, 'src': '/diagrams/handoff.svg', height: 320, alt: "Handoff" }}
  />`;
  for (const body of [
    literal,
    multiline,
    "<section>\n" + literal + "\n</section>",
  ]) {
    assert.deepEqual(
      select(body).map(({ key, mode }) => [key, mode]),
      [["stable:vi", "lesson"]],
    );
  }
  for (const body of [
    literal.replace("Figure", "OtherFigure"),
    `<Figure caption='image={{src:"/diagrams/handoff.svg"}}' />`,
    "`" + literal + "`",
    "```mdx\n" + literal + "\n```",
    "{/* " + literal + " */}",
    "{/*\n" + literal + "\n*/}",
    "Before {/* " + literal + " */} after.",
    "[Non-image reference][handoff]\n\n[handoff]: /diagrams/handoff.svg",
  ])
    assert.deepEqual(select(body), []);
});

test("only actually used MDX image imports read tracked asset dependencies", () => {
  const asset = "website/src/content/docs/learn/diagrams/imported.svg";
  const esm = 'import actual from "./diagrams/imported.svg?url";';
  const figure =
    '<Figure image={{src: actual, width:640, height:320, alt:"Imported flow"}} />';
  const changed = (body) => {
    const base = { [lessonPath]: source(body), [asset]: "unchanged source" };
    return selectUnits(
      readFrom(base, { ...base, [asset]: "asset only" }),
      "old",
      "new",
    );
  };
  for (const use of [
    figure,
    figure.replace("src: actual", "src: actual.src"),
    '<img src={actual} alt="Imported flow" />',
    '<img src={actual["src"]} alt="Imported flow" />',
  ])
    assert.deepEqual(
      changed(esm + "\n\n" + use).map(({ key }) => key),
      ["stable:vi"],
    );

  for (const body of [
    esm + "\n\nAn unused import does not affect the learner.",
    esm + "\n\n{/* " + figure + " */}",
    esm + "\n\n{/*\n" + figure + "\n*/}",
    esm + "\n\n`" + figure + "`",
    esm + "\n\n```mdx\n" + figure + "\n```",
    "```mdx\n" + esm + "\n" + figure + "\n```",
  ])
    assert.deepEqual(changed(body), []);
});

test("native Markdown and MDX collect emitted image sources rather than comments, code or unlinked assets", () => {
  const asset = "website/public/diagrams/handoff.svg";
  const select = (path, body) => {
    const old = { [path]: source(body), [asset]: "old" };
    return selectUnits(
      readFrom(old, { ...old, [asset]: "new" }),
      "old",
      "new",
    ).map(({ key }) => key);
  };
  const html = '<img src="/diagrams/handoff.svg" alt="Handoff" />';
  const lessonMd = lessonPath.replace(".mdx", ".md");
  assert.deepEqual(select(lessonPath, html), ["stable:vi"]);
  assert.deepEqual(select(lessonMd, html), ["stable:vi"]);
  assert.deepEqual(
    select(lessonMd, "![Diagram][handoff]\n\n[handoff]: /diagrams/handoff.svg"),
    ["stable:vi"],
  );
  assert.deepEqual(select(lessonMd, "<!-- " + html + " -->"), []);
  assert.deepEqual(select(lessonMd, "`" + html + "`"), []);
  assert.deepEqual(select(lessonPath, "{/*\n" + html + "\n*/}"), []);
  assert.deepEqual(
    select(lessonPath, "![Another image](/diagrams/unrelated.svg)"),
    [],
  );
});

test("a native picture selects the lesson on compact-only and wide-only asset edits", () => {
  const directory = "website/src/content/docs/learn/diagrams/";
  const compact = directory + "compact.svg";
  const wide = directory + "wide.svg";
  const imported = [
    'import compact from "./diagrams/compact.svg?url&no-inline";',
    'import wide from "./diagrams/wide.svg?url&no-inline";',
  ].join("\n");
  const sourceElement = '<source media="(min-width: 1344px)" srcSet={wide} />';
  const picture = (element) =>
    "<picture>" + element + '<img src={compact} alt="Diagram" /></picture>';
  const select = (path, body, changed) => {
    const base = { [path]: source(body), [compact]: "old", [wide]: "old" };
    return selectUnits(
      readFrom(base, { ...base, [changed]: "updated" }),
      "old",
      "new",
    ).map(({ key, mode }) => [key, mode]);
  };
  const selected = [["stable:vi", "lesson"]];
  const actual =
    imported + "\n\n<Figure>\n" + picture(sourceElement) + "\n</Figure>";
  for (const changed of [compact, wide])
    assert.deepEqual(select(lessonPath, actual, changed), selected);

  const html = [
    "<picture>",
    '<source srcset="diagrams/wide.svg">',
    '<img src="diagrams/compact.svg" alt="Diagram">',
    "</picture>",
  ].join("\n");
  assert.deepEqual(
    select(lessonPath.replace(".mdx", ".md"), html, wide),
    selected,
  );
  assert.deepEqual(
    select(
      lessonPath,
      picture('<source srcset="./diagrams/wide.svg" />'),
      wide,
    ),
    selected,
  );

  const tick = String.fromCharCode(96);
  for (const body of [
    imported + "\n\n" + picture(""),
    imported + "\n\n{/* " + picture(sourceElement) + " */}",
    imported + "\n\n" + tick + picture(sourceElement) + tick,
    imported +
      "\n\n" +
      tick.repeat(3) +
      "mdx\n" +
      picture(sourceElement) +
      "\n" +
      tick.repeat(3),
    imported + "\n\n<video>" + sourceElement + "</video>",
    '<picture><source srcset="./diagrams/unrelated.svg" /><img src={compact} alt="Diagram" /></picture>',
  ])
    assert.deepEqual(select(lessonPath, body, wide), []);
  assert.deepEqual(
    select(lessonPath.replace(".mdx", ".md"), "<!-- " + html + " -->", wide),
    [],
  );
});

test("new Draft Overview supplement selects both shells without reopening older or published modules", () => {
  const selected = {
    key: "new:vi",
    mode: "lesson",
    lesson: { status: "draft" },
  };
  const overview = (id, shellLocale, status = "draft") => {
    const prefix = shellLocale === "en" ? "/en" : "";
    const path = prefix + "/learn/example/" + id + "/";
    return {
      id,
      status,
      path,
      shellLocale,
      lessons: [{ path: path + "lesson/" }],
    };
  };
  const vi = overview("new", "vi"),
    en = overview("new", "en");
  const old = overview("old", "vi"),
    publicModule = overview("public", "vi", "published");
  const previous = { overviews: new Map([["old:vi", old]]) };
  const candidate = {
    lessons: new Map([
      [
        selected.key,
        [...vi.lessons, ...en.lessons, ...old.lessons, ...publicModule.lessons],
      ],
    ]),
    overviews: new Map([
      ["new:vi", vi],
      ["new:en", en],
      ["old:vi", old],
      ["public:vi", publicModule],
    ]),
  };
  assert.deepEqual(newDraftOverviews(previous, candidate, [selected]), [
    vi,
    en,
  ]);
  assert.deepEqual(
    newDraftOverviews(previous, candidate, [{ ...selected, mode: "summary" }]),
    [],
  );
});

test("Published F02 supplement selects only an affected, already-released F02 lesson", () => {
  const id = "foundation-f02";
  const selected = {
    key: "stable:vi",
    mode: "lesson",
    lesson: {
      status: "published",
      source: source().replace("foundation-f01", id),
    },
  };
  const overview = (shellLocale) => {
    const path = (shellLocale === "en" ? "/en" : "") + "/learn/f02/";
    return {
      id,
      status: "published",
      path,
      locale: "vi",
      shellLocale,
      lessons: [{ path: path + "lesson/", title: "F02 lesson" }],
    };
  };
  const vi = overview("vi"),
    en = overview("en");
  const released = {
    lessons: new Map([
      [
        selected.key,
        [
          { ...vi.lessons[0], shellLocale: "vi" },
          { ...en.lessons[0], shellLocale: "en" },
        ],
      ],
    ]),
    overviews: new Map([
      [id + ":vi", vi],
      [id + ":en", en],
    ]),
  };
  assert.deepEqual(publishedF02Overviews(released, released, [selected]), [
    vi,
    en,
  ]);
  for (const unit of [
    { ...selected, mode: "summary" },
    { ...selected, lesson: { ...selected.lesson, status: "draft" } },
    { ...selected, lesson: { ...selected.lesson, source: source() } },
  ])
    assert.deepEqual(publishedF02Overviews(released, released, [unit]), []);
  assert.deepEqual(
    publishedF02Overviews({ overviews: new Map() }, released, [selected]),
    [],
  );
  assert.throws(
    () =>
      publishedF02Overviews(released, { ...released, overviews: new Map() }, [
        selected,
      ]),
    /Missing a Published F02 Overview/u,
  );
  assert.throws(
    () =>
      publishedF02Overviews(released, { ...released, lessons: new Map() }, [
        selected,
      ]),
    /not in its release Overview/u,
  );
});

test("Published intermediate widths require actual drawer and desktop-dock geometry", async () => {
  const { validIntermediateState, validOverviewIndexing } =
    await import("../scripts/content/lesson-quality/artifact.mjs");
  const viewport = (width) => ({
    width,
    height: 900,
    theme: "light",
    outcome: "PASS",
    reflow: {
      viewport: width,
      document: width,
      lesson: {
        left: 380,
        right: width,
        width: width - 380,
        scrollWidth: width - 380,
        clientWidth: width - 380,
      },
      figures: [],
    },
  });
  const mobile = {
    ...viewport(768),
    layout: {
      kind: "drawer",
      bounds: { x: 0, y: 0, width: 340, height: 900 },
      escapeRestoresFocus: true,
    },
  };
  const desktop = {
    ...viewport(1024),
    layout: {
      kind: "desktop-dock",
      bounds: { x: 0, y: 64, width: 300, height: 850 },
    },
  };
  assert.ok(validIntermediateState(mobile, 768));
  assert.ok(validIntermediateState(desktop, 1024));
  for (const [state, width, change] of [
    [mobile, 768, (s) => (s.layout.escapeRestoresFocus = false)],
    [mobile, 768, (s) => (s.layout.bounds.width = 900)],
    [mobile, 768, (s) => (s.layout.bounds.height = 950)],
    [desktop, 1024, (s) => (s.layout.bounds.width = 450)],
    [desktop, 1024, (s) => (s.reflow.document = 1200)],
    [desktop, 1024, (s) => (s.outcome = "FAIL")],
  ]) {
    const bad = structuredClone(state);
    change(bad);
    assert.equal(validIntermediateState(bad, width), false);
  }
  const route = { status: "published", locale: "vi", shellLocale: "vi" };
  const fallback = { ...route, shellLocale: "en" };
  const draft = { ...fallback, status: "draft" };
  assert.ok(validOverviewIndexing(route, { robots: null, draftMarkers: 0 }));
  assert.ok(
    validOverviewIndexing(fallback, {
      robots: "noindex,follow",
      draftMarkers: 0,
    }),
  );
  assert.ok(
    validOverviewIndexing(draft, {
      robots: "noindex,nofollow",
      draftMarkers: 1,
    }),
  );
  assert.equal(
    validOverviewIndexing(fallback, { robots: null, draftMarkers: 0 }),
    false,
  );
  assert.equal(
    validOverviewIndexing(draft, {
      robots: "noindex,nofollow",
      draftMarkers: 0,
    }),
    false,
  );
  assert.equal(
    validOverviewIndexing(route, { robots: null, draftMarkers: 1 }),
    false,
  );
});

test("full-page setup resets Figure scroll instantly and rejects displaced headers", async () => {
  const events = [];
  function pageAt(headerTop) {
    const window = {
      scrollX: 0,
      scrollY: 927,
      scrollTo({ left, top, behavior }) {
        events.push(behavior);
        window.scrollX = left;
        window.scrollY = top;
      },
    };
    const document = {
      fonts: { ready: Promise.resolve().then(() => events.push("fonts")) },
      querySelector(selector) {
        assert.equal(selector, ".shell-header");
        events.push("header");
        return {
          getBoundingClientRect: () => ({ top: headerTop, height: 64 }),
        };
      },
    };
    return {
      evaluate: (fn, argument) =>
        runInNewContext(`(${fn.toString()})(argument)`, {
          argument,
          window,
          document,
          requestAnimationFrame(callback) {
            events.push("frame");
            callback();
          },
        }),
    };
  }
  const top = await resetPageTop(pageAt(0));
  assert.deepEqual(
    { ...top },
    { beforeY: 927, x: 0, y: 0, headerTop: 0, headerHeight: 64 },
  );
  assert.deepEqual(events, ["fonts", "instant", "frame", "frame", "header"]);
  events.length = 0;
  assert.deepEqual({ ...(await resetPageTop(pageAt(0), false)) }, { ...top });
  assert.deepEqual(events, ["fonts", "instant", "header"]);
  await assert.rejects(resetPageTop(pageAt(512)), /header in place/u);
  await assert.rejects(resetPageTop(pageAt(512), false), /header in place/u);
});

test("exact native disclosure source declares both standalone timing headers; inline and later timestamps do not substitute", () => {
  const source = `Outside **14:06**
<details>
<summary>Check</summary>

**14:37 · Separate attempt**

Inline time **14:38** differs from the label below.

**14:38 · Separate attempt**

</details>
<details>
**11:22 · Different disclosure**
</details>`;
  assert.deepEqual(expectedTimestampHeaders(source), [
    { token: "14:37", label: "14:37 · Separate attempt" },
    { token: "14:38", label: "14:38 · Separate attempt" },
  ]);
  assert.deepEqual(
    expectedTimestampHeaders("<details>Inline **14:38**.</details>"),
    [],
  );
  assert.deepEqual(
    expectedTimestampHeaders(
      "<details>\n<p><strong>14:37 · Separate attempt</strong></p>\n</details>",
    ),
    [{ token: "14:37", label: "14:37 · Separate attempt" }],
  );
});

test("expanded disclosure capture rejects closed, clipped or wrong-dimension evidence", async () => {
  const rect = { x: 16, y: 1200, width: 358, height: 1024 };
  const actual = {
    rect,
    open: true,
    positive: true,
    documentWidth: 390,
    documentHeight: 2400,
  };
  let calls = 0;
  const page = {
    evaluate: async () => ({
      beforeY: 1500,
      x: 0,
      y: 0,
      headerTop: 0,
      headerHeight: 64,
    }),
    screenshot: async ({ fullPage, clip, scale }) => {
      calls++;
      assert.equal(fullPage, true);
      assert.deepEqual(clip, rect);
      assert.equal(scale, "css");
      const png = Buffer.alloc(24);
      Buffer.from("89504e470d0a1a0a", "hex").copy(png);
      png.write("IHDR", 12);
      png.writeUInt32BE(rect.width, 16);
      png.writeUInt32BE(rect.height - 1, 20);
      return png;
    },
  };
  const card = (data) => ({ evaluate: async () => data });
  await assert.rejects(
    captureExpandedDisclosure(
      page,
      card({ ...actual, open: false }),
      "unused.png",
    ),
    /actual open disclosure/u,
  );
  await assert.rejects(
    captureExpandedDisclosure(
      page,
      card({ ...actual, positive: false }),
      "unused.png",
    ),
    /bounds/u,
  );
  await assert.rejects(
    captureExpandedDisclosure(
      page,
      card({ ...actual, documentHeight: 2000 }),
      "unused.png",
    ),
    /bounds/u,
  );
  await assert.rejects(
    captureExpandedDisclosure(
      page,
      card({ ...actual, rect: { ...rect, x: -1 } }),
      "unused.png",
    ),
    /bounds/u,
  );
  assert.equal(calls, 0);
  await assert.rejects(
    captureExpandedDisclosure(page, card(actual), "unused.png"),
    /PNG dimensions/u,
  );
  assert.equal(calls, 1);
});

test("F02 published learner receipts require exact verified packet bytes and native ancestor states", async () => {
  const {
    learnerTextLimitation,
    matchesArtifact,
    requiresLearnerText,
    verifyEvidenceFiles,
  } = await import("../scripts/content/lesson-quality/artifact.mjs");
  const { sha256 } =
    await import("../scripts/content/lesson-quality/scope.mjs");
  const key = "foundation-f02-example:vi";
  const png = Buffer.from("89504e470d0a1a0a0000", "hex");
  const prefix = "foundation-f02-example-vi-0";
  const proof = (file) => ({ file, sha256: sha256(png) });
  const full = proof(prefix + "-1440-light.png");
  const reveal = (i) =>
    proof(prefix + "-1440-light-interaction-" + i + "-revealed.png");
  const interactions = [
    { kind: "details", ordinal: 0, section: "Outer" },
    { kind: "details", ordinal: 1, section: "Inner", revealBy: [0] },
  ];
  const states = [
    { id: "default", ancestors: [], screenshot: full },
    { id: "details:0", ancestors: [], screenshot: reveal(0) },
    { id: "details:1", ancestors: [0], screenshot: reveal(1) },
  ];
  const packet = {
    limitation: learnerTextLimitation,
    states: [
      { id: "default", text: "Bảng và câu hỏi" },
      { id: "details:0", text: "Phản hồi đã mở và câu hỏi nhỏ" },
      { id: "details:1", text: "Chỉ phản hồi câu hỏi nhỏ" },
    ],
  };
  const bytes = Buffer.from(JSON.stringify(packet));
  const file = prefix + "-learner.json";
  const desktop = {
    width: 1440,
    height: 900,
    theme: "light",
    outcome: "PASS",
    fullPage: full,
    interactions: interactions.map((item, i) => ({
      kind: item.kind,
      section: item.section,
      result: "PASS",
      capture: reveal(i),
    })),
  };
  const rendered = {
    route: "/learn/f02/example/",
    sha256: "b".repeat(64),
    locale: "vi",
    shellLocale: "vi",
    interactions,
    browser: [desktop, { ...desktop, width: 390, height: 844, theme: "dark" }],
    previewScope: { overview: { status: "published" } },
    learnerText: {
      file,
      sha256: sha256(bytes),
      bytes: bytes.length,
      route: "/learn/f02/example/",
      renderSha256: "b".repeat(64),
      locale: "vi",
      shellLocale: "vi",
      width: 1440,
      height: 900,
      theme: "light",
      states,
    },
  };
  const artifactUnit = {
    key,
    mode: "lesson",
    source: lesson.digest,
    summary: null,
    rendered: [rendered],
  };
  const scoped = {
    key,
    mode: "lesson",
    lesson: { ...lesson, status: "published" },
  };
  const manifest = {
    sourceHead: "a".repeat(40),
    product: "c".repeat(64),
    units: [artifactUnit],
  };
  const current = { ...rendered, previewScope: undefined };
  const reader = (name) => (name === file ? bytes : png);
  const checked = (candidate, read = reader, actual = current) =>
    matchesArtifact(
      verifyEvidenceFiles(candidate, read),
      scoped,
      manifest.product,
      [actual],
      { candidate: manifest.sourceHead },
    );
  assert.equal(requiresLearnerText(scoped, current), true);
  assert.equal(
    requiresLearnerText(
      { ...scoped, lesson: { ...scoped.lesson, status: "draft" } },
      current,
    ),
    false,
  );
  assert.equal(
    requiresLearnerText(scoped, { ...current, shellLocale: "en" }),
    false,
  );
  assert.equal(checked(manifest), true);
  assert.equal(
    checked(manifest, reader, { ...current, learnerText: {} }),
    false,
  );
  for (const change of [
    (m, r) => (r.learnerText = {}),
    (m, r) => delete r.learnerText,
    (m, r) => (r.learnerText.extra = "reviewer"),
    (m, r) => (r.learnerText.file = "other-learner.json"),
    (m, r) => (r.learnerText.sha256 = "d".repeat(64)),
    (m, r) => r.learnerText.bytes++,
    (m, r) => (r.learnerText.route = "/other/"),
    (m, r) => (r.learnerText.renderSha256 = "d".repeat(64)),
    (m, r) => (r.learnerText.states[2].ancestors = []),
    (m, r) => (r.learnerText.states[1].screenshot = full),
    (m, r) => r.learnerText.states.reverse(),
    (m, r) => (m.product = "d".repeat(64)),
    (m, r) => (m.sourceHead = "e".repeat(40)),
  ]) {
    const copy = structuredClone(manifest);
    change(copy, copy.units[0].rendered[0]);
    assert.equal(checked(copy), false);
  }
  assert.equal(
    checked(manifest, (name) =>
      name === file ? Buffer.from("wrong bytes") : png,
    ),
    false,
  );
  assert.equal(
    checked(manifest, (name) =>
      name === reveal(1).file ? Buffer.alloc(0) : reader(name),
    ),
    false,
  );
  for (const bad of [
    { ...packet, reviewer: "forbidden extra metadata" },
    {
      ...packet,
      states: [
        { ...packet.states[0], text: "Replaced but valid-shaped text" },
        ...packet.states.slice(1),
      ],
    },
    {
      ...packet,
      states: [packet.states[0], packet.states[2], packet.states[1]],
    },
    {
      ...packet,
      states: [{ ...packet.states[0], text: "" }, ...packet.states.slice(1)],
    },
  ]) {
    const copy = structuredClone(manifest),
      r = copy.units[0].rendered[0];
    const payload = Buffer.from(JSON.stringify(bad));
    r.learnerText.sha256 = sha256(payload);
    r.learnerText.bytes = payload.length;
    assert.equal(
      checked(copy, (name) => (name === file ? payload : png)),
      false,
    );
  }
});

test("central P27 witness rejects split header words, wrong rows, clipping and mismatched PNG dimensions", async () => {
  const { centralP27Headers, validCentralP27, verifyEvidenceFiles } =
    await import("../scripts/content/lesson-quality/artifact.mjs");
  const { sha256 } =
    await import("../scripts/content/lesson-quality/scope.mjs");
  const strings = [
    centralP27Headers,
    [
      "Lượt 1: Màn nhận hàng có hiển thị đúng phiếu, số lượng và số tiền không?",
      "Đặc tả hiển thị của Shop và bản ghi thử đã biết",
    ],
    [
      "Lượt 2: Nhân viên có tìm và kiểm được phiếu khi làm việc tại quầy, không phải tra riêng hệ thống tài chính không?",
      "Tiêu chí làm việc tại quầy đã thống nhất, thử trong điều kiện đại diện",
    ],
  ];
  const rows = strings.map((row, i) =>
    row.map((text) => ({
      type: i ? "td" : "th",
      text,
      clientWidth: 140,
      scrollWidth: 140,
      fontSize: 13,
      contained: true,
      words: text
        .split(" ")
        .map((text) => ({ text, fragments: 1, contained: true })),
    })),
  );
  const file = "foundation-f02-test-levels-vi-0-320-dark-central-p27.png";
  const clip = { x: 16, y: 1500, width: 288, height: 260 };
  const png = Buffer.alloc(24);
  Buffer.from("89504e470d0a1a0a", "hex").copy(png);
  png.write("IHDR", 12);
  png.writeUInt32BE(clip.width, 16);
  png.writeUInt32BE(clip.height, 20);
  const witness = {
    viewport: 320,
    left: 16,
    right: 304,
    documentWidth: 320,
    rows,
    capture: { file, sha256: sha256(png), clip },
  };
  assert.equal(validCentralP27(witness), true);
  const rendered = {
    locale: "vi",
    shellLocale: "en",
    previewScope: { overview: { status: "published" } },
    preview320: { centralP27: witness },
    browser: [],
  };
  const manifest = {
    units: [
      {
        key: "foundation-f02-test-levels:vi",
        mode: "lesson",
        rendered: [rendered],
      },
    ],
  };
  assert.equal(
    verifyEvidenceFiles(manifest, () => png).verifiedFiles[file],
    sha256(png),
  );
  for (const change of [
    (w) => (w.rows[0][0].words[0].fragments = 2),
    (w) => (w.rows[1][1].scrollWidth = 200),
    (w) => (w.rows[2][0].words[0].contained = false),
    (w) => (w.rows[2][0].text = "wrong row"),
    (w) => (w.right = 330),
    (w) => (w.capture.clip.width = 287),
    (w) => (w.capture.file = "wrong.png"),
  ]) {
    const copy = structuredClone(manifest);
    change(copy.units[0].rendered[0].preview320.centralP27);
    assert.equal(
      verifyEvidenceFiles(copy, () => png).verifiedFiles[file],
      undefined,
    );
  }
  const wrong = Buffer.from(png);
  wrong.writeUInt32BE(clip.height - 1, 20);
  const copy = structuredClone(manifest);
  copy.units[0].rendered[0].preview320.centralP27.capture.sha256 =
    sha256(wrong);
  assert.equal(
    verifyEvidenceFiles(copy, () => wrong).verifiedFiles[file],
    undefined,
  );
});

test("registered decision widgets require real distinct rationales and keep subsequent native ordinals", () => {
  const reasonA = "The order record disagrees with the shipping estimate.";
  const reasonB = "The receipt gives the actual delivery date.";
  const scenarioReasons = `<dl><div><dt>Compare the two sources</dt><dd><span data-decision-reason>${reasonA}</span></dd></div>
    <div><dt>Read the signed receipt</dt><dd><span data-decision-reason>${reasonB}</span></dd></div></dl>`;
  for (const kind of ["ScenarioChoice", "ArtifactInspector"]) {
    const mode =
      kind === "ArtifactInspector" ? ' data-decision-mode="status"' : "";
    const fallback = `<div data-decision-fallback>
      <section data-decision-static-step="one"${mode}><p data-decision-context>Compare this original order and the shipping record.</p><details data-decision-self-check>
        <summary>Check your observation</summary>${scenarioReasons}
      </details></section>
    </div>`;
    const island = `<section class="learning-interactive"><astro-island component-url="/_astro/${kind}.hash.js">${fallback}</astro-island></section>`;
    const result = inspect(island + details);
    assert.deepEqual(result.issues, []);
    assert.deepEqual(
      result.interactions.map(({ kind, ordinal }) => [kind, ordinal]),
      [
        [kind, 0],
        ["details", 1],
      ],
    );
    assert.deepEqual(result.interactions[0].stepIds, ["one"]);
    for (const broken of [
      island.replace("data-decision-fallback", "hidden data-decision-fallback"),
      island.replace(
        'data-decision-static-step="one"',
        'data-decision-static-step="TODO?"',
      ),
      island.replace(
        "<details data-decision-self-check>",
        "<details open data-decision-self-check>",
      ),
      island.replace(reasonA, "Correct!"),
      island.replace(reasonB, reasonA.toUpperCase().replace(".", "   !")),
      island.replaceAll("data-decision-reason", "data-fake"),
      island.replace("</summary>", "</summary><button disabled>Check</button>"),
    ]) {
      const rejected = inspect(broken);
      assert.equal(rejected.interactions.length, 0);
      assert.ok(rejected.issues.some((issue) => issue.startsWith("CP-QG04")));
    }
  }
});
