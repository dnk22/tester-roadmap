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

const fixture = await createStaticFixture("cp-quality-journey");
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

<InteractiveBlock locale="vi" definition={{id:"memory",engineKey:"range-simulator",engineVersion:1,config:{title:"Đối chiếu dung lượng",capacityGiB:8,maxDemandGiB:16,initialDemandGiB:4}}} />`,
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
  // A real canonical Summary exercises the existing lazy PDF download.
  for (const [unit, slug] of [
    [good, "reading"],
    [live, "interactive"],
  ]) {
    const summaryDir = join(
      site,
      "src/content/summaries/stable-topic-id/stable-chapter-id",
    );
    await mkdir(summaryDir, { recursive: true });
    const summary = `---
lessonId: ${unit.lesson.id}
domainId: stable-topic-id
moduleId: stable-chapter-id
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
  Object.assign(fixture.env, {
    VERCEL: "1",
    VERCEL_ENV: "preview",
    VERCEL_GIT_COMMIT_REF: "dev",
  });
  fixture.build(site);
  const dist = join(site, "dist");
  for (const [unit, route] of [
    [good, reading],
    [live, interactive],
    [bad, chapter + "unreleased/"],
    [concealed, chapter + "concealed/"],
    [hiddenAnswer, chapter + "occluded-answer/"],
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
  const [valid, allowedIslands, invalid, hidden, invisibleFeedback] =
    report.units;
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
    await capture(
      preview.url,
      { units: [valid, allowedIslands, hidden, invisibleFeedback] },
      output,
    );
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
