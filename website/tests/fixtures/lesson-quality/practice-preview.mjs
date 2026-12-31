import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import { chromium } from "playwright";
import {
  captureTopPage,
  viewports,
} from "../../../scripts/content/lesson-quality/preview.mjs";
import { sha256 } from "../../../scripts/content/lesson-quality/scope.mjs";
import { practicePath } from "../../../src/features/content/contentRoutes.ts";
import { practiceDefinitionSchema } from "../../../src/features/practice/core/practiceSchemas.ts";
import { registrationFixtureConfig } from "../../../src/features/practice/exercises/sandboxes/registration-report/model.ts";
import { practiceLabels } from "../../../src/features/practice/shared/practiceLabels.ts";
import { t } from "../../../src/i18n/messages.ts";

export const practiceId = "f05-registration-defect-report";
export const practiceSourcePath = `website/src/content/practices/${practiceId}.json`;
const moduleId = "foundation-f05";
const lessonId = "foundation-f05-defect-management";

export function selectPracticePreview(reader, base, candidate, units) {
  if (
    !units.some(({ lesson }) => {
      const { frontmatter } = parseFrontmatter(lesson.source);
      return (
        frontmatter.moduleId === moduleId && frontmatter.status === "draft"
      );
    })
  )
    return null;

  const source = reader.read(candidate, practiceSourcePath);
  if (
    reader.paths(base, practiceSourcePath).includes(practiceSourcePath) &&
    reader.read(base, practiceSourcePath) === source
  )
    return null;
  const definition = practiceDefinitionSchema.parse(JSON.parse(source));
  assert.deepEqual(
    {
      id: definition.id,
      slug: definition.slug,
      moduleId: definition.moduleId,
      lessonIds: definition.lessonIds,
      status: definition.status,
      version: definition.version,
      type: definition.type,
      componentKey: definition.componentKey,
      engineVersion: definition.engineVersion,
      assessmentMethod: definition.assessmentMethod,
    },
    {
      id: practiceId,
      slug: practiceId,
      moduleId,
      lessonIds: [lessonId],
      status: "draft",
      version: 1,
      type: "TESTING_SANDBOX",
      componentKey: "registration-report",
      engineVersion: 1,
      assessmentMethod: "SELF_ASSESSMENT",
    },
    "Only the selected canonical F05 Draft Practice can be captured.",
  );
  // Assert that these synthetic demonstration inputs follow the approved model.
  const config = registrationFixtureConfig.parse(definition.config);
  assert.deepEqual(config, {
    minimumAliasLength: 4,
    maximumAliasLength: 12,
    minimumAge: 21,
    maximumAge: 67,
    defects: ["reject-upper-age"],
  });
  return {
    id: practiceId,
    sources: [{ path: practiceSourcePath, sha256: sha256(source) }],
    routes: Object.fromEntries(
      ["vi", "en"].map((locale) => [
        locale,
        practicePath(definition.slug, locale),
      ]),
    ),
  };
}

export function allowPracticePreviewRequest(url, method, origin) {
  try {
    const target = new URL(url);
    return (
      ["GET", "HEAD"].includes(method) &&
      target.origin === origin &&
      !target.username &&
      !target.password
    );
  } catch {
    return false;
  }
}

export async function assertPracticeNormalIsolation(normalDist, routes) {
  for (const route of Object.values(routes)) {
    await assert.rejects(access(join(normalDist, route, "index.html")), {
      code: "ENOENT",
    });
    const catalog = await readFile(
      join(normalDist, route, "../index.html"),
      "utf8",
    );
    assert.ok(
      !catalog.includes(practiceId),
      "Normal Practice catalog leaked the Draft activity.",
    );
  }
}

async function journey(browser, url, output, state) {
  const { locale, width, height, theme, route } = state;
  const vi = locale === "vi";
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: theme,
    locale: vi ? "vi-VN" : "en-US",
    isMobile: width < 500,
    hasTouch: width < 500,
    serviceWorkers: "block",
  });
  state.blockedRequests = 0;
  try {
    await context.route("**/*", async (intercepted) => {
      const request = intercepted.request();
      if (allowPracticePreviewRequest(request.url(), request.method(), url)) {
        // Playwright only routes the first URL of ordinary redirect chains.
        // Serve the exact local response ourselves and never follow redirects.
        const response = await intercepted.fetch({ maxRedirects: 0 });
        try {
          if (response.status() < 300 || response.status() >= 400)
            return await intercepted.fulfill({ response });
        } finally {
          await response.dispose();
        }
      }
      state.blockedRequests++;
      await intercepted.abort();
    });
    await context.routeWebSocket("**/*", (socket) => {
      state.blockedRequests++;
      return socket.close();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8_000);
    const response = await page.goto(url + route, { waitUntil: "load" });
    assert.equal(response?.status(), 200);
    assert.equal(response.url(), url + route);
    const html = page.locator("html");
    assert.equal(await html.getAttribute("lang"), locale);
    assert.equal(await html.getAttribute("data-theme"), theme);
    assert.match(
      (await page.locator('meta[name="robots"]').getAttribute("content")) ?? "",
      /\bnoindex\b/u,
    );
    const draft = page.locator("div[data-content-draft]");
    await draft
      .getByText(
        vi
          ? "Bản nháp — thao tác thử không được lưu."
          : "Draft — review interactions are not saved.",
        { exact: true },
      )
      .waitFor();
    const alias = draft.getByRole("textbox", {
      name: vi ? "Bí danh giả lập" : "Synthetic alias",
      exact: true,
    });
    const age = draft.getByRole("textbox", {
      name: vi ? "Tuổi giả lập" : "Synthetic age",
      exact: true,
    });
    const run = draft.getByRole("button", {
      name: vi ? "Chạy dữ liệu thử" : "Run sample",
      exact: true,
    });
    const submit = draft.getByRole("button", {
      name: vi ? "Xác nhận tự đánh giá" : "Confirm self-assessment",
      exact: true,
    });
    const reset = draft.getByRole("button", {
      name: t("reset", locale),
      exact: true,
    });
    const fields = [
      vi ? "Tiêu đề lỗi" : "Bug title",
      vi
        ? "Các bước tái hiện (mỗi bước một dòng)"
        : "Reproduction steps (one per line)",
      vi ? "Kết quả mong đợi" : "Expected result",
      vi ? "Kết quả thực tế" : "Actual result",
    ].map((name) => draft.getByRole("textbox", { name, exact: true }));
    const observed = draft.locator(".practice-registration-result");
    const result = draft.locator(".practice-result");
    const checklist = draft
      .locator(".practice-choice-set")
      .getByRole("checkbox");

    async function capture(stage) {
      assert.equal(
        state.blockedRequests,
        0,
        "Practice capture must remain isolated.",
      );
      const file = `f05-practice-${locale}-${width}-${theme}-${stage}.png`;
      state.phases.push({
        stage,
        ...(await captureTopPage(page, join(output, file))),
      });
    }

    async function emptyWorkspace() {
      await alias.waitFor();
      for (const field of [alias, age, ...fields])
        assert.equal(await field.inputValue(), "");
      assert.equal(await observed.count(), 0);
      assert.equal(await result.count(), 0);
      assert.equal(await checklist.count(), 3);
      for (const checkbox of await checklist.all())
        assert.equal(await checkbox.isChecked(), false);
      assert.ok(await submit.isDisabled());
      assert.equal(
        await draft
          .getByRole("button", {
            name: /Lưu báo cáo|Save report|Gửi bản nháp báo cáo|Send report draft/u,
          })
          .count(),
        0,
      );
    }

    state.phase = "initial";
    await emptyWorkspace();
    await capture("initial");

    state.phase = "observation";
    // Use a neutral control then repeat the synthetic boundary discrepancy.
    await alias.fill("runner");
    await age.fill("35");
    await run.click();
    const decisions = observed.locator("dd");
    await decisions.last().waitFor();
    const accepted = vi ? "Chấp nhận" : "Accepted";
    assert.deepEqual(await decisions.allTextContents(), [accepted, accepted]);
    await age.fill("67");
    for (let attempt = 0; attempt < 2; attempt++) {
      await run.click();
      await decisions.last().waitFor();
      assert.deepEqual(await decisions.allTextContents(), [
        accepted,
        vi
          ? "Từ chối vì không đúng khoảng tuổi"
          : "Rejected because of age range",
      ]);
    }
    assert.ok(await submit.isDisabled());
    await capture("observation");

    state.phase = "completed";
    const report = vi
      ? [
          "Biểu mẫu giả lập từ chối người 67 tuổi",
          "Nhập bí danh runner và tuổi 67.\nChọn Chạy dữ liệu thử; lặp lại với cùng dữ liệu.",
          "Chấp nhận vì 67 là đầu mút được phép.",
          "Theo mô phỏng: Từ chối vì không đúng khoảng tuổi.",
        ]
      : [
          "Synthetic form rejects age 67",
          "Enter alias runner and age 67.\nClick Run sample and repeat with the same data.",
          "Accept age 67 because it is within the inclusive range.",
          "Observed: Rejected because of age range.",
        ];
    for (const [index, field] of fields.entries())
      await field.fill(report[index]);
    assert.ok(await submit.isDisabled());
    for (const checkbox of await checklist.all()) await checkbox.check();
    assert.ok(await submit.isEnabled());
    await submit.click();
    const labels = practiceLabels[locale];
    await result.getByText(labels.SELF_ASSESSED, { exact: true }).waitFor();
    assert.equal(
      await result.getByText(labels.completed, { exact: true }).count(),
      1,
    );
    assert.equal(
      await result.getByText(labels.PASSED, { exact: true }).count(),
      0,
    );
    assert.ok(await submit.isDisabled());
    await capture("completed");

    state.phase = "reset";
    await reset.click();
    await result.waitFor({ state: "detached" });
    await emptyWorkspace();
    await capture("reset");
    await page.reload({ waitUntil: "load" });
    await emptyWorkspace();
  } finally {
    await context.close();
  }
  assert.equal(state.blockedRequests, 0);
}

export async function capturePracticePreview({
  reader,
  base,
  candidate,
  units,
  normalDist,
  url,
  output,
  report,
}) {
  // Don't emit an attempted capture for unrelated or unchanged Practice.
  const state = {
    result: "FAIL",
    mode: "isolated-draft-local",
    phase: "source",
    captures: [],
  };
  report.practicePreview = state;
  const target = selectPracticePreview(reader, base, candidate, units);
  if (!target) {
    delete report.practicePreview;
    return;
  }
  const { routes, ...identity } = target;
  Object.assign(state, identity, { phase: "build" });
  await assertPracticeNormalIsolation(normalDist, routes);
  assert.match(url, /^http:\/\/127\.0\.0\.1:[1-9]\d{0,4}$/u);
  state.phase = "browser";
  const browser = await chromium.launch({
    executablePath: process.env.SMOKE_CHROMIUM || undefined,
  });
  try {
    for (const [width, height, theme] of viewports) {
      for (const locale of ["vi", "en"]) {
        const context = {
          locale,
          width,
          height,
          theme,
          route: routes[locale],
          phases: [],
          result: "FAIL",
        };
        state.captures.push(context);
        try {
          await journey(browser, url, output, context);
          context.result = "PASS";
        } catch {
          // Public evidence records the failing phase, never raw DOM/requests.
        }
      }
    }
  } finally {
    await browser.close();
  }
  if (
    state.captures.length === 4 &&
    state.captures.every(
      ({ result, phases }) =>
        result === "PASS" &&
        phases.map(({ stage }) => stage).join(",") ===
          "initial,observation,completed,reset",
    )
  ) {
    state.phase = "complete";
    state.result = "PASS";
  }
}
