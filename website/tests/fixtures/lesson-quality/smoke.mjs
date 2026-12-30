import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import {
  captureCentralP27,
  isolate,
  visibleLearnerText,
} from "../../../scripts/content/lesson-quality/preview.mjs";
import {
  matchesArtifact,
  verifyEvidenceFiles,
} from "../../../scripts/content/lesson-quality/artifact.mjs";
import { evaluateUnit } from "../../../scripts/content/lesson-quality/evaluate.mjs";
import { capture } from "../../../scripts/content/lesson-quality/browser.mjs";
import { verifyDecision } from "../../../scripts/content/lesson-quality/decision-proof.mjs";
import { verifyStateTransitionResize } from "../../../scripts/content/lesson-quality/state-transition-proof.mjs";
import { inspectUnit } from "../../../scripts/content/lesson-quality/candidate.mjs";
import {
  readLesson,
  sha256,
} from "../../../scripts/content/lesson-quality/scope.mjs";
import {
  chapter,
  interactive,
  reading,
  seedCanonicalFixture,
} from "../canonical-site/catalog.mjs";
import { createStaticFixture } from "../staticBuildFixture.mjs";
import {
  assertDecisionOptionSpacing,
  assertInteractiveActionSpacing,
  assertInspectorRegionSpacing,
} from "../learning/shared-interactive-spacing.mjs";
import { readQuizPngAnchor } from "./quiz-preview-png.mjs";
import {
  f04Examples,
  inspectorExample,
  scenarioExample,
} from "../learning/interactiveExamples.ts";

const fixture = await createStaticFixture("cp-quality-journey");
const draftOverview = "/learn/sample-topic/draft-preview/";
const draftLesson = draftOverview + "timestamp/";
const familyOverview = "/learn/sample-topic/family-preview/";
const familyLesson = familyOverview + "families/";
const statusFirstLesson = familyOverview + "status-first/";
const dir = new URL("../../../test-results/lesson-quality/", import.meta.url);
await mkdir(dir, { recursive: true });
const output = decodeURIComponent(dir.pathname);
const report = {
  sourceRevision: fixture.sourceRevision,
  scope: "isolated synthetic content only",
  result: "FAIL",
  units: [],
};
let server;
try {
  const site = await fixture.checkout("site", { authoredContent: false });
  seedCanonicalFixture(site);
  const native = "src/content/docs/learn/_renamed.md";
  const islands = "src/content/docs/learn/_expected.mdx";
  const blocked = "src/content/docs/learn/_unreleased.mdx";
  async function body(path, text, metadata = (value) => value) {
    const filename = join(site, path);
    const header = (await readFile(filename, "utf8"))
      .split("---\n")
      .slice(0, 2)
      .join("---\n");
    const source = metadata(header) + "---\n\n" + text.trim() + "\n";
    await writeFile(filename, source);
    const lesson = readLesson("website/" + path, source);
    return { key: `${lesson.id}:${lesson.locale}`, mode: "lesson", lesson };
  }
  const good = await body(
    native,
    `## Kiểm tra trạng thái của đơn hàng

Đơn A chưa bàn giao vận chuyển và nút Hủy còn hiện. Đơn B đã bàn giao và nút Hủy biến mất. So sánh điều kiện xử lý trước khi báo lỗi.

Một đơn đã bàn giao vừa đổi địa chỉ nhận. Hãy dự đoán nút Hủy vẫn bị ẩn hay xuất hiện trở lại.

<details><summary>Đối chiếu dự đoán về nút Hủy</summary><div><p><strong>Nút Hủy vẫn bị ẩn.</strong> Việc đổi địa chỉ không làm thay đổi trạng thái bàn giao của đơn hàng.</p></div><table><thead><tr><th>Trạng thái</th><th>Nút Hủy</th></tr></thead><tbody><tr><td>Đã bàn giao</td><td>Không khả dụng</td></tr></tbody></table></details>

<details open><summary>Ghi chú tra cứu</summary><p>Mã trạng thái đến từ hệ thống giao vận.</p></details>`,
  );
  await writeFile(
    join(site, "public/cp-quality-figure.svg"),
    '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100"><rect width="160" height="100" fill="#293972"/><circle cx="80" cy="50" r="24" fill="#facc15"/><text x="8" y="20" fill="#fff">LABEL_VI</text><text x="8" y="40" visibility="hidden">SVG_SECRET</text></svg>',
  );
  const live = await body(
    islands,
    `import InteractiveBlock from "../../../features/learning/interactive/InteractiveBlock.astro";

## Đi theo các bước kiểm tra

### Fixture anchor

So sánh bằng chứng ở từng lần thay đổi trạng thái trước khi kết luận.

<details>
  <summary>Dự đoán bằng chứng lần kiểm tra tiếp theo</summary>
  <p>Dùng mã đơn để đối chiếu với log giao vận.</p>
  <InteractiveBlock locale="vi" definition={{id:"proof",engineKey:"step-flow",engineVersion:1,config:{title:"Theo dõi bản ghi",steps:[{title:"Ghi mã đơn",description:"Đối chiếu mã đơn A17 trong log."},{title:"Ghi trạng thái",description:"Log xác nhận đơn A17 đã được bàn giao."}]}}} />
</details>

<InteractiveBlock locale="vi" definition={{id:"memory",engineKey:"range-simulator",engineVersion:1,config:{title:"Đối chiếu dung lượng",capacityGiB:8,maxDemandGiB:16,initialDemandGiB:4}}} />

<figure style={{marginTop:"1300px"}}><img src="/cp-quality-figure.svg" width="160" height="100" loading="lazy" alt="Điểm vàng biểu thị mẫu quan sát giao vận" /><figcaption>Mẫu quan sát của fixture</figcaption></figure>`,
  );
  const bad = await body(
    blocked,
    `## Nội dung kỹ thuật không đạt

<img alt="" src="/favicon.svg" />

<button disabled>Phát hiện kết quả</button>

<details><summary>Đáp án</summary><p>Chính xác!</p></details>`,
  );
  const concealed = await body(
    "src/content/docs/learn/_historical.md",
    `
<style>.cpqg-occluded-fixture { opacity: 0; }</style>

## Ẩn bảng bằng CSS

<table class="cpqg-occluded-fixture"><thead><tr><th>Trạng thái</th><th>Nút Hủy</th></tr></thead><tbody><tr><td>Đã bàn giao</td><td>Không khả dụng</td></tr></tbody></table>

<details><summary>Vì sao không thể hủy đơn?</summary><p>Đơn đã bàn giao cho đơn vị vận chuyển.</p></details>`,
    (header) =>
      header
        .replace('status: "archived"', 'status: "draft"')
        .replace('slug: "historical"', 'slug: "concealed"'),
  );
  const reply = "src/content/docs/learn/_reply-hidden.mdx";
  await writeFile(join(site, reply), bad.lesson.source);
  const hiddenAnswer = await body(
    reply,
    `
<style>{".cpqg-hidden-answer { opacity: 0; }"}</style>

## Không thể đọc phản hồi

<table><thead><tr><th>Bằng chứng</th><th>Dự đoán</th></tr></thead><tbody><tr><td>Biên bản bàn giao</td><td>Hủy không khả dụng</td></tr></tbody></table>

<details><summary>Đối chiếu hành động</summary><div><p><strong className="cpqg-hidden-answer">Không thể hủy sau khi bàn giao cho đơn vị vận chuyển.</strong></p></div></details>`,
    (header) =>
      header
        .replace('id: "stable-draft"', 'id: "stable-hidden-answer"')
        .replace('slug: "unreleased"', 'slug: "occluded-answer"')
        .replace("order: 3", "order: 5"),
  );
  await writeFile(
    join(site, "src/content/docs/learn/_preview-module.md"),
    `---
kind: module
id: stable-draft-preview
slug: draft-preview
title: Chương kiểm tra bản nháp
description: Tổng quan kỹ thuật trong bản dựng cô lập.
domainId: stable-topic-id
order: 2
status: draft
---

## Bằng chứng kỹ thuật

Mở bài học và đối chiếu hai mốc thời gian.
`,
  );
  const narrowPath = "src/content/docs/learn/_timestamp-fixture.mdx";
  await writeFile(
    join(site, narrowPath),
    `---
kind: lesson
id: stable-timestamp
slug: timestamp
title: Đối chiếu hai mốc thời gian
description: So sánh phản hồi của hệ thống tại hai thời điểm.
moduleId: stable-draft-preview
order: 1
version: 1
status: draft
---
`,
  );
  const narrow = await body(
    narrowPath,
    `import InteractiveBlock from "../../../features/learning/interactive/InteractiveBlock.astro";

## Đối chiếu thời gian

<InteractiveBlock locale="vi" definition={${JSON.stringify(scenarioExample)}} />

<InteractiveBlock locale="vi" definition={${JSON.stringify(inspectorExample)}} />

<table><thead><tr><th>Ngữ cảnh</th><th>Việc thử</th></tr></thead><tbody><tr><td>Hai lượt riêng</td><td>Đối chiếu hạn giữ chỗ</td></tr></tbody></table>

<details>
  <summary>Kiểm tra kết quả theo giờ</summary>
  <div>
    <p><strong>14:37 · Lượt độc lập</strong></p>
    <p>Vẫn nhận được hàng.</p>
    <p><strong>14:38 · Lượt độc lập</strong></p>
    <p>Yêu cầu bị từ chối.</p>
  </div>
</details>

<div aria-hidden="true" style={{minHeight:"1000px"}} />

<details><summary>Xem cách đặt lại dữ liệu</summary><div style={{minHeight:"1100px"}}><p>Tạo lượt khác với đúng một chỗ đã giữ trước khi thử.</p></div><div style={{height:"28px",background:"#11df8c",margin:"0"}}>Dấu cuối của fixture</div></details>`,
  );
  // An existing isolated journey exercises all six new actual family widgets
  // without any optional Overview passed to capture(). These are synthetic
  // model fixtures, not extra published F04 lessons.
  await writeFile(
    join(site, "src/content/docs/learn/_family-preview-module.md"),
    `---
kind: module
id: stable-family-preview
slug: family-preview
title: Mô hình kiểm tra thành phần
description: Ví dụ kỹ thuật trong bản dựng cô lập.
domainId: stable-topic-id
order: 3
status: draft
---
`,
  );
  const familyPath = "src/content/docs/learn/_family-fixture.mdx";
  await writeFile(
    join(site, familyPath),
    `---
kind: lesson
id: stable-family-journey
slug: families
title: Kiểm tra các mô hình tương tác
description: Dữ liệu minh họa để kiểm tra hành vi trong bản dựng cô lập.
moduleId: stable-family-preview
order: 1
version: 1
status: draft
---
`,
  );
  const sentinelTable =
    "<table><caption>Đối chiếu độc lập</caption><thead><tr><th>Tình trạng</th><th>Kết quả</th></tr></thead><tbody><tr><td>Đang xử lý</td><td>Giữ để đối chiếu</td></tr></tbody></table>";
  const sentinelGrid =
    '<div class="lc-concept-grid"><div class="lc-card-example">Dữ liệu đã xác định rõ</div><div class="lc-card-example">Điều cần kiểm tra thêm</div></div>';
  const family = await body(
    familyPath,
    'import F04InteractiveBlock from "../../../features/learning/interactive/F04InteractiveBlock.astro";\n\n## Trước mô hình\n\n' +
      sentinelTable +
      "\n\n" +
      sentinelGrid +
      "\n\n" +
      f04Examples
        .map(
          (definition) =>
            '<F04InteractiveBlock locale="vi" definition={' +
            JSON.stringify(definition) +
            "} />",
        )
        .join("\n\n") +
      "\n\n## Sau mô hình\n\n<details><summary>Đối chiếu kết quả ở ngoài mô hình</summary><p>Dùng mã bản ghi để đối chiếu với trạng thái trước đó.</p>" +
      sentinelTable +
      sentinelGrid +
      "</details>",
  );
  // Reuse the literal canonical Inspector steps in reverse order so
  // the initial status's selectable evidence precedes the required radio.
  const statusFirstPath = "src/content/docs/learn/_status-first-fixture.mdx";
  await writeFile(
    join(site, statusFirstPath),
    `---
kind: lesson
id: stable-status-first
slug: status-first
title: Kiểm tra chọn trạng thái trước khi xác nhận
description: Dữ liệu cô lập kiểm thử việc chọn lại trạng thái và trích đoạn.
moduleId: stable-family-preview
order: 2
version: 1
status: draft
---
`,
  );
  const statusFirstDefinition = {
    ...inspectorExample,
    id: "notice-status-first",
    config: {
      ...inspectorExample.config,
      steps: [...inspectorExample.config.steps].reverse(),
    },
  };
  const statusFirst = await body(
    statusFirstPath,
    `import InteractiveBlock from "../../../features/learning/interactive/InteractiveBlock.astro";

## Xác nhận trạng thái có căn cứ

<InteractiveBlock locale="vi" definition={${JSON.stringify(statusFirstDefinition)}} />`,
  );
  // A real canonical Summary exercises the existing lazy PDF download.
  for (const [unit, slug] of [
    [good, "reading"],
    [live, "interactive"],
    [narrow, "timestamp"],
    [family, "families"],
    [statusFirst, "status-first"],
  ]) {
    const moduleId =
      unit === narrow
        ? "stable-draft-preview"
        : unit === family || unit === statusFirst
          ? "stable-family-preview"
          : "stable-chapter-id";
    const summaryDir = join(
      site,
      "src/content/summaries/stable-topic-id",
      moduleId,
    );
    await mkdir(summaryDir, { recursive: true });
    const summary = `---
lessonId: ${unit.lesson.id}
domainId: stable-topic-id
moduleId: ${moduleId}
slug: ${slug}
title: Tài liệu lưu nội dung fixture
locale: vi
version: 1
---

## Ví dụ thử nghiệm

Đối chiếu mã đơn và trạng thái bàn giao trước khi kết luận về nút Hủy.
`;
    await writeFile(join(summaryDir, `${slug}.vi.md`), summary);
    unit.summary = { locale: "vi", version: 1, digest: sha256(summary) };
  }
  fixture.build(site);
  const release = await readFile(
    join(site, "dist", reading, "index.html"),
    "utf8",
  );
  assert.doesNotMatch(
    release,
    /\/learn\/sample-topic\/sample-chapter\/(?:unreleased|concealed)\//u,
  );
  for (const prefix of ["", "/en"])
    for (const route of [
      draftOverview,
      draftLesson,
      familyOverview,
      familyLesson,
      statusFirstLesson,
    ])
      await assert.rejects(
        readFile(join(site, "dist", prefix + route, "index.html")),
        { code: "ENOENT" },
      );
  Object.assign(fixture.env, {
    VERCEL: "1",
    VERCEL_ENV: "preview",
    VERCEL_GIT_COMMIT_REF: "dev",
  });
  fixture.build(site);
  const dist = join(site, "dist");
  for (const prefix of ["", "/en"]) {
    const overview = await readFile(
      join(dist, prefix + draftOverview, "index.html"),
      "utf8",
    );
    assert.match(overview, /<meta name="robots" content="noindex,nofollow"/u);
    assert.ok(overview.includes(`href="${prefix + draftLesson}"`));
    assert.match(overview, /Chương kiểm tra bản nháp/u);
  }
  for (const [unit, route] of [
    [good, reading],
    [live, interactive],
    [bad, chapter + "unreleased/"],
    [concealed, chapter + "concealed/"],
    [hiddenAnswer, chapter + "occluded-answer/"],
    [narrow, draftLesson],
    [family, familyLesson],
  ]) {
    report.units.push(
      await inspectUnit(
        dist,
        unit,
        ["vi", "en"].map((shellLocale) => ({
          source: unit.lesson.path,
          path: (shellLocale === "en" ? "/en" : "") + route,
          shellLocale,
        })),
      ),
    );
  }
  const [
    valid,
    allowedIslands,
    invalid,
    hidden,
    invisibleFeedback,
    narrowPreview,
    familyPreview,
  ] = report.units;
  const statusFirstPreview = await inspectUnit(
    dist,
    statusFirst,
    ["vi", "en"].map((shellLocale) => ({
      source: statusFirst.lesson.path,
      path: (shellLocale === "en" ? "/en" : "") + statusFirstLesson,
      shellLocale,
    })),
  );
  assert.deepEqual(statusFirstPreview.issues, []);
  assert.deepEqual(valid.issues, []);
  assert.deepEqual(allowedIslands.issues, []);
  assert.deepEqual(familyPreview.issues, []);
  for (const rendered of familyPreview.rendered)
    assert.deepEqual(
      rendered.interactions.filter((x) => x.family).map((x) => x.kind),
      [
        "PartitionBoundaryExplorer",
        "PartitionBoundaryExplorer",
        "PartitionBoundaryExplorer",
        "DecisionTableBuilder",
        "StateTransitionSimulator",
        "CodeCoverageVisualizer",
      ],
    );
  assert.ok(
    invalid.rendered.every(
      ({ issues }) =>
        issues.some((issue) => issue.startsWith("CP-QG03")) &&
        issues.some((issue) => issue.startsWith("CP-QG04")),
    ),
  );
  assert.ok(
    valid.rendered.every(
      ({ representations, interactions }) =>
        representations.length === 1 && interactions.length === 1,
    ),
  );
  assert.ok(
    allowedIslands.rendered.every(
      ({ interactions }) =>
        interactions.length === 3 &&
        interactions.some(
          ({ kind, revealBy }) => kind === "StepFlow" && revealBy.length === 1,
        ),
    ),
  );
  if (!process.argv.includes("--static-only")) {
    const preview = await fixture.openPreview(site);
    server = preview.server;
    const learnerBrowser = await chromium.launch();
    try {
      for (const [width, colorScheme, prefix] of [
        [1440, "light", ""],
        [320, "dark", "/en"],
      ]) {
        const context = await learnerBrowser.newContext({
          viewport: { width, height: 900 },
          colorScheme,
        });
        try {
          await isolate(context, preview.url);
          const page = await context.newPage();
          assert.equal(
            (await page.goto(preview.url + prefix + draftLesson))?.status(),
            200,
          );
          await page.evaluate(() => document.fonts.ready);
          let wrapped = false;
          for (const example of [scenarioExample, inspectorExample]) {
            const label = `${example.engineKey} fixture, ${width}px, ${colorScheme}`;
            const card = page
              .locator(`#learning-interaction-${example.id}`)
              .locator("..");
            await card.scrollIntoViewIfNeeded();
            const active = card.locator("[data-decision-active]");
            const row = active.locator(".interactive-actions");
            const layout = await assertInteractiveActionSpacing(row, label);
            assert.ok(layout.buttons.length >= 2, label);
            if (width === 1440) assert.equal(layout.rows, 1, label);
            wrapped ||= layout.rows > 1;
            if (example.engineKey === "scenario-choice")
              await assertDecisionOptionSpacing(
                active.locator(".decision-fieldset"),
                label,
              );
            else await assertInspectorRegionSpacing(active, label);
            if (width === 320 && example.engineKey === "artifact-inspector") {
              // Stress the actual Inspector label in a narrower component container.
              await row.evaluate(
                (element) => (element.style.inlineSize = "9rem"),
              );
              const narrow = await assertInteractiveActionSpacing(
                row,
                label + " (constrained)",
              );
              assert.ok(
                narrow.buttons.some(({ lines }) => lines > 1),
                label,
              );
              assert.ok(narrow.rows > 1, label);
              await active.getByRole("checkbox").first().press("Space");
              await row
                .locator('[data-decision-action="confirm"]')
                .press("Enter");
              await row.locator('[data-decision-action="next"]').press("Enter");
              await assertDecisionOptionSpacing(
                active.locator(".decision-fieldset"),
                label + " status",
              );
            }
          }
          if (width === 320)
            assert.ok(wrapped, "Mobile decisions wrap with gaps");
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
          );
        } finally {
          await context.close();
        }
      }
      // Real hydrated retry/submit regression in both input modes. The
      // original ScenarioChoice and evidence-first Inspector are untouched.
      report.decisionRetry = [];
      for (const [width, colorScheme, shell, mobile] of [
        [1440, "light", "vi", false],
        [390, "dark", "en", true],
      ]) {
        const context = await learnerBrowser.newContext({
          viewport: { width, height: 900 },
          colorScheme,
          hasTouch: mobile,
        });
        const noScripts = await learnerBrowser.newContext({
          viewport: { width, height: 900 },
          colorScheme,
          javaScriptEnabled: false,
        });
        try {
          await isolate(context, preview.url);
          await isolate(noScripts, preview.url);
          const page = await context.newPage();
          const noJs = await noScripts.newPage();
          for (const [previewUnit, kind, firstControl] of [
            [narrowPreview, "ScenarioChoice", "radio"],
            [narrowPreview, "ArtifactInspector", "checkbox"],
            [statusFirstPreview, "ArtifactInspector", "checkbox"],
          ]) {
            const rendered = previewUnit.rendered.find(
              ({ shellLocale }) => shellLocale === shell,
            );
            const item = rendered.interactions.find(
              (entry) => entry.kind === kind,
            );
            assert.ok(item);
            const statusFirstMode = previewUnit === statusFirstPreview;
            const url = preview.url + rendered.route;
            assert.equal((await page.goto(url))?.status(), 200);
            assert.equal((await noJs.goto(url))?.status(), 200);
            const card = page
              .locator(".learning-interactive")
              .nth(item.ordinal);
            const fallback = noJs
              .locator(".learning-interactive")
              .nth(item.ordinal);
            await card.scrollIntoViewIfNeeded();
            const proof = await verifyDecision(item, card, fallback, {
              mobile,
            });
            assert.deepEqual(
              proof.steps.map(({ id }) => id),
              item.stepIds,
            );
            const active = card.locator("[data-decision-active]");
            const submit = active.locator('[data-decision-action="confirm"]');
            // verifyDecision returns after Reset: no mark/status/feedback
            // survives, and Submit is disabled again.
            assert.equal(await active.locator("input:checked").count(), 0);
            assert.equal(await submit.getAttribute("aria-disabled"), "true");
            assert.equal(
              (
                await active.locator("[data-decision-feedback]").innerText()
              ).trim(),
              "",
            );
            assert.equal(
              await active
                .locator(
                  "[data-decision-inline-feedback],[data-inspection-highlight]",
                )
                .count(),
              0,
            );
            assert.equal(
              await active
                .getByRole("radio")
                .or(active.getByRole("checkbox"))
                .first()
                .getAttribute("type"),
              firstControl,
            );
            if (statusFirstMode) {
              assert.ok(await active.getByRole("radio").count());
              assert.ok(await active.getByRole("checkbox").count());
              assert.equal(
                await fallback
                  .locator("[data-decision-static-step]")
                  .first()
                  .getAttribute("data-decision-mode"),
                "status",
              );
            }
            report.decisionRetry.push({
              kind,
              firstStep: item.stepIds[0],
              width,
              shell,
              mobile,
              resetClean: true,
              submitDisabled: true,
            });
          }
        } finally {
          await context.close();
          await noScripts.close();
        }
      }
      assert.equal(report.decisionRetry.length, 6);
      const [observed] = narrowPreview.rendered;
      const item = observed.interactions.find(
        ({ kind }) => kind === "ScenarioChoice",
      );
      assert.ok(item);
      for (const [dummy, expected] of [
        ["Correct!", /rationale is empty or placeholder/u],
        [
          "The comparison does not settle the exact opening time.",
          /Options do not teach distinct reasons/u,
        ],
      ]) {
        const context = await learnerBrowser.newContext();
        const noScripts = await learnerBrowser.newContext({
          javaScriptEnabled: false,
        });
        try {
          await isolate(context, preview.url);
          await isolate(noScripts, preview.url);
          const url = preview.url + draftLesson;
          await context.route(url, async (route) => {
            const response = await route.fetch();
            let body = await response.text();
            for (const { feedback } of scenarioExample.config.steps[0]
              .options) {
              assert.ok(body.includes(feedback));
              body = body.replaceAll(feedback, dummy);
            }
            await route.fulfill({ response, body });
          });
          const page = await context.newPage();
          const noJs = await noScripts.newPage();
          await page.goto(url);
          await noJs.goto(url);
          const card = page.locator(".learning-interactive").nth(item.ordinal);
          await card.scrollIntoViewIfNeeded();
          const fallback = noJs
            .locator(".learning-interactive")
            .nth(item.ordinal);
          await assert.rejects(
            verifyDecision(item, card, fallback, { mobile: false }),
            expected,
          );
        } finally {
          await context.close();
          await noScripts.close();
        }
      }
      const context = await learnerBrowser.newContext({
        viewport: { width: 1440, height: 900 },
      });
      await isolate(context, preview.url);
      const page = await context.newPage();
      await page.goto(preview.url + "/");
      await page.setContent(
        `<article class="lesson-body learning-content" lang="vi">
        <h2>BEGIN_HEADING</h2><p>VISIBLE_FIRST <strong>VISIBLE_INLINE</strong></p>
        <ol start="3"><li>ORDER_A</li><li>ORDER_B</li></ol>
        <table><thead><tr><th>HEADER_A</th><th>HEADER_B</th></tr></thead><tbody><tr><td>ROW_KEY</td><td>ROW_VALUE</td></tr></tbody></table>
        <pre><code>CODE_FIRST
  CODE_INDENTED</code></pre>
        <figure><img width="160" height="100" alt="FIGURE_ALT" src="/cp-quality-figure.svg"><figcaption>FIGURE_CAPTION</figcaption></figure>
        <p hidden>HIDDEN_SECRET</p><p inert>INERT_SECRET</p><p aria-hidden="true">ARIA_SECRET</p>
        <p style="opacity:0">OPACITY_SECRET</p><p style="visibility:hidden">VISIBILITY_SECRET</p>
        <template>TEMPLATE_SECRET</template><script type="application/json">SCRIPT_SECRET</script>
        <details><summary>OUTER_PROMPT</summary><p>OUTER_FEEDBACK</p>
          <details><summary>INNER_PROMPT</summary><p>INNER_FEEDBACK</p></details>
        </details><details><summary>OTHER_PROMPT</summary><p>OTHER_FEEDBACK</p></details>
        <p>END_VISIBLE</p></article>`,
        { waitUntil: "load" },
      );
      const lesson = page.locator(".lesson-body");
      const initial = await visibleLearnerText(lesson);
      for (const text of [
        "BEGIN_HEADING",
        "VISIBLE_FIRST VISIBLE_INLINE",
        "3. ORDER_A",
        "4. ORDER_B",
        "HEADER_A | HEADER_B",
        "ROW_KEY | ROW_VALUE",
        "CODE_FIRST\n  CODE_INDENTED",
        "FIGURE_ALT",
        "LABEL_VI",
        "FIGURE_CAPTION",
        "[Prompt 1] OUTER_PROMPT",
        "[Prompt 3] OTHER_PROMPT",
        "END_VISIBLE",
      ])
        assert.ok(initial.includes(text), text);
      assert.ok(initial.indexOf("BEGIN_HEADING") < initial.indexOf("ROW_KEY"));
      assert.ok(
        initial.indexOf("FIGURE_ALT") < initial.indexOf("FIGURE_CAPTION"),
      );
      assert.doesNotMatch(
        initial,
        /SECRET|OUTER_FEEDBACK|INNER_PROMPT|INNER_FEEDBACK|OTHER_FEEDBACK/u,
      );
      const outer = lesson.locator("details").nth(0);
      const inner = lesson.locator("details").nth(1);
      await outer.locator(":scope > summary").click();
      const opened = await visibleLearnerText(outer, true);
      assert.ok(
        opened.includes("OUTER_FEEDBACK") &&
          opened.includes("[Prompt 2] INNER_PROMPT"),
      );
      assert.doesNotMatch(opened, /INNER_FEEDBACK|OTHER_PROMPT|OUTER_PROMPT/u);
      await inner.locator(":scope > summary").click();
      await assert.rejects(visibleLearnerText(inner, true), /ancestor order/u);
      assert.equal(
        await visibleLearnerText(inner, true, [0]),
        "INNER_FEEDBACK",
      );
      await inner.locator(":scope > summary").click();
      await outer.locator(":scope > summary").click();
      assert.equal(await visibleLearnerText(lesson), initial);
      await context.close();
      for (const shell of ["vi", "en"]) {
        const narrowContext = await learnerBrowser.newContext({
          viewport: { width: 320, height: 844 },
          colorScheme: "dark",
        });
        await isolate(narrowContext, preview.url);
        const narrowPage = await narrowContext.newPage();
        await narrowPage.goto(preview.url + "/");
        await narrowPage.setContent(
          `<html lang="${shell}"><body style="margin:0"><header class="shell-header" style="height:56px;position:sticky;top:0"></header><article class="lesson-body learning-content" lang="vi" style="margin:16px"><table style="width:100%;table-layout:fixed;font:14px sans-serif;border-collapse:collapse"><thead><tr><th>Câu hỏi cần trả lời</th><th>Căn cứ dùng để kết luận</th></tr></thead><tbody><tr><td>Lượt 1: Màn nhận hàng có hiển thị đúng phiếu, số lượng và số tiền không?</td><td>Đặc tả hiển thị của Shop và bản ghi thử đã biết</td></tr><tr><td>Lượt 2: Nhân viên có tìm và kiểm được phiếu khi làm việc tại quầy, không phải tra riêng hệ thống tài chính không?</td><td>Tiêu chí làm việc tại quầy đã thống nhất, thử trong điều kiện đại diện</td></tr></tbody></table><table><thead><tr><th>Mục đích</th><th>Ví dụ bằng chứng</th></tr></thead><tbody><tr><td>Other</td><td>Other evidence</td></tr></tbody></table></article></body></html>`,
          { waitUntil: "load" },
        );
        const narrowBody = narrowPage.locator(".lesson-body");
        const result = await captureCentralP27(
          narrowPage,
          narrowBody,
          join(output, `synthetic-p27-${shell}.png`),
        );
        assert.equal(result.rows.length, 3);
        assert.equal(result.capture.clip.width, 288);
        await narrowPage
          .getByRole("columnheader", {
            name: "Câu hỏi cần trả lời",
            exact: true,
          })
          .evaluate((el) => {
            el.style.width = "18px";
            el.style.wordBreak = "break-all";
          });
        await assert.rejects(
          captureCentralP27(
            narrowPage,
            narrowBody,
            join(output, `synthetic-p27-invalid-${shell}.png`),
          ),
          /not intact/u,
        );
        await narrowContext.close();
      }
      report.b03Resize = await verifyStateTransitionResize(
        learnerBrowser,
        preview.url,
        familyLesson,
      );
    } finally {
      await learnerBrowser.close();
    }
    report.overviews = [];
    await capture(
      preview.url,
      {
        units: [
          valid,
          allowedIslands,
          hidden,
          invisibleFeedback,
          narrowPreview,
          familyPreview,
        ],
        overviews: report.overviews,
      },
      output,
      ["vi", "en"].map((shellLocale) => {
        const prefix = shellLocale === "en" ? "/en" : "";
        return {
          id: "stable-draft-preview",
          status: "draft",
          path: prefix + draftOverview,
          title: "Chương kiểm tra bản nháp",
          locale: "vi",
          shellLocale,
          lessons: [
            {
              path: prefix + draftLesson,
              title: "Đối chiếu hai mốc thời gian",
            },
          ],
        };
      }),
      new Map([[narrow.key, narrow.lesson.body]]),
    );
    for (const { browser } of allowedIslands.rendered)
      for (const { top } of browser) {
        assert.ok(
          top.beforeY > 0,
          "Below-the-fold Figure must scroll before capture.",
        );
        assert.equal(top.y, 0);
        assert.ok(Math.abs(top.headerTop) < 1);
      }
    assert.deepEqual(narrowPreview.issues, []);
    assert.deepEqual(familyPreview.issues, []);
    for (const rendered of familyPreview.rendered) {
      assert.equal(rendered.previewScope, undefined);
      assert.deepEqual(
        rendered.f04Widths.map((state) => state.width),
        [320, 768, 1024],
      );
      assert.deepEqual(
        rendered.f04Widths.map((state) => state.interactions.length),
        [6, 1, 1],
      );
      for (const state of [...rendered.browser, ...rendered.f04Widths])
        assert.equal(state.outcome, "PASS", state.error);
    }
    for (const { preview320 } of narrowPreview.rendered) {
      assert.equal(preview320.outcome, "PASS", preview320.error);
      assert.deepEqual(
        preview320.decisions.map(({ kind, steps }) => [kind, steps.length]),
        [
          ["ScenarioChoice", 2],
          ["ArtifactInspector", 2],
        ],
      );
      assert.equal(preview320.reflow.viewport, 320);
      assert.equal(preview320.keyboard.revealedReflow.viewport, 320);
      assert.ok(
        preview320.keyboard.revealedReflow.card.scrollWidth <=
          preview320.keyboard.revealedReflow.card.clientWidth + 1,
      );
      assert.deepEqual(
        preview320.keyboard.timestampHeaders.map(({ label }) => label),
        ["14:37 · Lượt độc lập", "14:38 · Lượt độc lập"],
      );
      const { keyboard } = preview320;
      assert.equal(keyboard.name, "Kiểm tra kết quả theo giờ");
      assert.equal(keyboard.outline.focusVisible, true);
      assert.equal(keyboard.siblingCount, 10);
      assert.equal(keyboard.siblingsUnchanged, true);
      assert.equal(keyboard.shiftTabRestored, true);
      assert.deepEqual(
        Object.values(keyboard.ax).map(({ expanded }) => expanded),
        [false, true, false],
      );
      assert.deepEqual(
        keyboard.timestamps.map(({ token, intact }) => [token, intact]),
        [
          ["14:37", true],
          ["14:38", true],
        ],
      );
    }
    for (const { browser } of narrowPreview.rendered)
      for (const state of browser) {
        assert.equal(state.outcome, "PASS", state.error);
        assert.deepEqual(
          state.interactions.map(({ kind }) => kind),
          ["ScenarioChoice", "ArtifactInspector", "details", "details"],
        );
        const tall = state.interactions[3].capture;
        assert.ok(
          tall.clip.y > state.height && tall.clip.height > state.height,
        );
        const png = await readFile(join(output, tall.file));
        const { width, height, pixels } = readQuizPngAnchor(png, {
          x: Math.floor(tall.clip.width * 0.8),
          y: tall.clip.height - 100,
          width: 4,
          height: 100,
        });
        assert.equal(width, tall.clip.width);
        assert.equal(height, tall.clip.height);
        let markerPixels = 0;
        for (let index = 0; index < pixels.length; index += 4)
          if (pixels.readUInt32BE(index) === 0x11df8cff) markerPixels++;
        assert.ok(
          markerPixels >= 64,
          "The bottom marker must actually be painted in the captured disclosure.",
        );
      }
    assert.equal(report.overviews.length, 2);
    for (const { browser } of report.overviews) {
      assert.equal(browser.length, 2);
      for (const state of browser)
        assert.equal(state.outcome, "PASS", state.error);
    }
    assert.ok(
      hidden.rendered.every(
        ({ browser }) =>
          browser.length === 2 &&
          browser.every(
            ({ outcome, error }) =>
              outcome === "FAIL" && /not perceivable/u.test(error),
          ),
      ),
    );
    assert.ok(
      invisibleFeedback.rendered.every(
        ({ browser }) =>
          browser.length === 2 &&
          browser.every(
            ({ outcome, error }) =>
              outcome === "FAIL" &&
              /feedback is visually hidden.*with scripts=false, without scripts=false/u.test(
                error,
              ),
          ),
      ),
    );
    assert.deepEqual(valid.issues, []);
    assert.deepEqual(allowedIslands.issues, []);
    assert.ok(
      [valid, allowedIslands].every(({ rendered }) =>
        rendered.every(
          ({ browser }) =>
            browser.length === 2 &&
            browser.every(({ outcome }) => outcome === "PASS"),
        ),
      ),
    );
    const product = sha256("isolated fixture product");
    const candidate = fixture.sourceRevision;
    const manifest = verifyEvidenceFiles(
      { sourceHead: candidate, product, units: [valid] },
      (filename) => readFileSync(join(output, filename)),
    );
    const decisionManifest = verifyEvidenceFiles(
      {
        sourceHead: candidate,
        product,
        units: [narrowPreview],
        overviews: report.overviews,
      },
      (filename) => readFileSync(join(output, filename)),
    );
    const familyManifest = verifyEvidenceFiles(
      { sourceHead: candidate, product, units: [familyPreview] },
      (file) => readFileSync(join(output, file)),
    );
    const familyReceipt = { candidate, pdf: familyPreview.pdf };
    assert.ok(
      matchesArtifact(
        familyManifest,
        family,
        product,
        familyPreview.rendered,
        familyReceipt,
      ),
    );
    for (const change of [
      (rendered) => delete rendered.f04Widths,
      (rendered) => rendered.f04Widths[0].interactions.pop(),
      (rendered) => {
        rendered.f04Widths[1].interactions[0].f04Proof.identity.blockId =
          "foreign";
      },
      (rendered) => {
        rendered.f04Widths[0].interactions[0].f04Proof.captures[0].clip.width += 1;
      },
    ]) {
      const tampered = structuredClone(familyManifest);
      change(tampered.units[0].rendered[0]);
      assert.equal(
        matchesArtifact(
          tampered,
          family,
          product,
          familyPreview.rendered,
          familyReceipt,
        ),
        false,
      );
    }
    // Old B1 paper disclosure expanded to 660px at the real 320px viewport.
    // Even a consistent forged clip-enumeration alias cannot make that
    // out-of-viewport paper scene a valid family semantic receipt.
    const overwide = structuredClone(familyManifest);
    const paper = overwide.units[0].rendered[0].f04Widths[0].interactions
      .find(({ kind }) => kind === "DecisionTableBuilder")
      .f04Proof.captures.find(({ scene }) => scene === "paper");
    paper.clip.width = 660;
    overwide.verifiedFamilyClips[paper.file].clip.width = 660;
    assert.equal(
      matchesArtifact(
        overwide,
        family,
        product,
        familyPreview.rendered,
        familyReceipt,
      ),
      false,
    );
    const decisionReceipt = { candidate, pdf: narrowPreview.pdf };
    assert.ok(
      matchesArtifact(
        decisionManifest,
        narrow,
        product,
        narrowPreview.rendered,
        decisionReceipt,
      ),
    );
    const stale = structuredClone(decisionManifest);
    const captures =
      stale.units[0].rendered[0].browser[0].interactions[1].steps;
    // Existing valid bytes from a different state cannot impersonate this state.
    captures[0].before = captures[0].alternative;
    assert.equal(
      matchesArtifact(
        stale,
        narrow,
        product,
        narrowPreview.rendered,
        decisionReceipt,
      ),
      false,
    );
    const missing = structuredClone(decisionManifest);
    delete missing.units[0].rendered[0].preview320.decisions[1].steps[0]
      .alternative;
    assert.equal(
      matchesArtifact(
        missing,
        narrow,
        product,
        narrowPreview.rendered,
        decisionReceipt,
      ),
      false,
    );
    // The fixture intentionally supplies a trailing slash in output; receipt
    // names must still be exact archive basenames, not path-string offsets.
    assert.equal(valid.pdf.file, "stable-first-vi-0.pdf");
    assert.ok((await readFile(join(output, valid.pdf.file))).length > 0);
    const prior = {
      unit: good.key,
      mode: good.mode,
      source: good.lesson.digest,
      summary: good.summary.digest,
      candidate,
      product,
      rendered: Object.fromEntries(
        valid.rendered.map(({ route, sha256 }) => [route, sha256]),
      ),
      artifact:
        "https://github.com/dnk22/tester-roadmap/actions/runs/1/artifacts/2",
      producers: ["fixture-author"],
      pdf: {
        result: "PASS",
        pages: 1,
        sha256: valid.pdf.sha256,
        observation:
          "Fixture-only PDF receipt; no claim of educational review.",
      },
      reviews: Object.fromEntries(
        ["CP-03", "CP-04", "CP-05", "CP-06", "CP-08", "CP-09"].map((stage) => [
          stage,
          {
            result: "PASS",
            reviewer: "fixture-reviewer",
            observation: "Synthetic input tests receipt binding only.",
          },
        ]),
      ),
    };
    const decision = async (
      receipt,
      artifact = manifest,
      reader = { commit: () => candidate, product: () => product },
    ) => {
      const inspected = structuredClone(valid);
      const result = await evaluateUnit({
        unit: good,
        inspected,
        fingerprint: product,
        receipt,
        reader,
        candidate,
        getArtifact: async () => artifact,
      });
      return { result, issues: inspected.issues };
    };
    const accepted = await decision(prior);
    report.syntheticEvaluationIssues = accepted.issues;
    assert.equal(accepted.result, "MACHINE_PASS", accepted.issues.join("\n"));
    assert.equal((await decision(undefined)).result, "FAIL");
    assert.equal(
      (await decision({ ...prior, source: "stale" })).result,
      "FAIL",
    );
    assert.equal(
      (await decision(prior, { ...manifest, verifiedFiles: {} })).result,
      "FAIL",
    );
    const squashed = await decision(prior, manifest, {
      commit: () => {
        throw new Error("Equivalent squash commits do not retain PR ancestry.");
      },
    });
    assert.equal(squashed.result, "MACHINE_PASS", squashed.issues.join("\n"));
    report.result = "BROWSER_AND_MACHINE_PIPELINE_PASS";
    report.enforcement = {
      valid: "MACHINE_PASS",
      missing: "FAIL",
      stale: "FAIL",
      missingEvidenceBytes: "FAIL",
      squashEquivalent: "MACHINE_PASS",
    };
  } else {
    report.result = "STATIC_PASS_BROWSER_NOT_RUN";
  }
  console.log("CP-QG fixture " + report.result);
} catch (error) {
  report.error = error.message;
  throw error;
} finally {
  if (server) server.kill();
  await fixture.dispose();
  await writeFile(
    join(output, "synthetic-fixture.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
}

if (!process.argv.includes("--static-only")) {
  const { runF01Preview } = await import("./f01-preview.mjs");
  await runF01Preview(output);
}
