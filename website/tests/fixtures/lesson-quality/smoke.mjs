import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { verifyEvidenceFiles } from "../../../scripts/content/lesson-quality/artifact.mjs";
import { evaluateUnit } from "../../../scripts/content/lesson-quality/evaluate.mjs";
import { capture } from "../../../scripts/content/lesson-quality/browser.mjs";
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
import { readQuizPngAnchor } from "./quiz-preview-png.mjs";

const fixture = await createStaticFixture("cp-quality-journey");
const draftOverview = "/learn/sample-topic/draft-preview/";
const draftLesson = draftOverview + "timestamp/";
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
    '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100"><rect width="160" height="100" fill="#293972"/><circle cx="80" cy="50" r="24" fill="#facc15"/></svg>',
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
  const narrowPath = "src/content/docs/learn/_timestamp-fixture.md";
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
    `## Đối chiếu thời gian

<table><thead><tr><th>Ngữ cảnh</th><th>Việc thử</th></tr></thead><tbody><tr><td>Hai lượt riêng</td><td>Đối chiếu hạn giữ chỗ</td></tr></tbody></table>

<details><summary>Kiểm tra kết quả theo giờ</summary><div>
<p><strong>14:37 · Lượt độc lập</strong></p>
<p>Vẫn nhận được hàng.</p>
<p><strong>14:38 · Lượt độc lập</strong></p>
<p>Yêu cầu bị từ chối.</p>
</div></details>

<div aria-hidden="true" style="min-height:1000px"></div>

<details><summary>Xem cách đặt lại dữ liệu</summary><div style="min-height:1100px"><p>Tạo lượt khác với đúng một chỗ đã giữ trước khi thử.</p></div><div style="height:28px;background:#11df8c;margin:0">Dấu cuối của fixture</div></details>`,
  );
  // A real canonical Summary exercises the existing lazy PDF download.
  for (const [unit, slug] of [
    [good, "reading"],
    [live, "interactive"],
    [narrow, "timestamp"],
  ]) {
    const moduleId =
      unit === narrow ? "stable-draft-preview" : "stable-chapter-id";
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
    for (const route of [draftOverview, draftLesson])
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
  ] = report.units;
  assert.deepEqual(valid.issues, []);
  assert.deepEqual(allowedIslands.issues, []);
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
    for (const { preview320 } of narrowPreview.rendered) {
      assert.equal(preview320.outcome, "PASS", preview320.error);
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
      assert.equal(keyboard.siblingCount, 1);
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
        const tall = state.interactions[1].capture;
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
