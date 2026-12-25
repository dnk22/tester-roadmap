import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.LEARNING_SMOKE_URL ?? "http://127.0.0.1:4384";
const path = (scenario) => "/__fixtures/learning/" + scenario + "/";
const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM,
});

async function open(page, scenario) {
  const response = await page.goto(origin + path(scenario));
  assert.equal(response?.status(), 200);
  assert.equal(
    await page.locator('meta[name="robots"]').getAttribute("content"),
    "noindex",
  );
  assert.equal(await page.locator("[data-pagefind-body]").count(), 0);
  assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1);
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
    scenario + " must not overflow",
  );
}

async function assertDecisionGallery(page, theme, touch) {
  const response = await page.goto(origin + path("gallery/" + theme));
  assert.equal(response?.status(), 200);
  const first = page.getByRole("region", {
    name: "Đối chiếu cách đọc thông báo",
  });
  const second = page.getByRole("region", { name: "Read an office notice" });
  const inspector = page.getByRole("region", {
    name: "So sánh hai ghi chú lịch mở cửa",
  });
  const radio = first.getByRole("radio", { name: "Hỏi giờ mở cửa" });
  const other = second.getByRole("radio", { name: "Ask for the closing time" });
  async function hydrate(region) {
    await region.scrollIntoViewIfNeeded();
    await region.locator("[data-decision-active]").waitFor();
    assert.equal(
      await region.locator("[data-decision-fallback][hidden][inert]").count(),
      1,
    );
  }
  async function activate(locator, key = "Space") {
    if (touch) await locator.tap();
    else await locator.press(key);
  }
  await hydrate(first);
  assert.equal(await first.getAttribute("lang"), "vi");
  assert.ok((await radio.locator("..").boundingBox()).height >= 44);
  await activate(radio);
  assert.equal(await radio.isChecked(), true);
  assert.equal(await first.getByRole("status").innerText(), "");
  await activate(
    first.getByRole("button", { name: "Xác nhận", exact: true }),
    "Enter",
  );
  assert.match(await first.getByRole("status").innerText(), /Giờ mở cụ thể/u);
  await hydrate(second);
  assert.equal(await second.getAttribute("lang"), "en");
  assert.notEqual(
    await radio.getAttribute("name"),
    await other.getAttribute("name"),
  );
  const confirm = second.getByRole("button", { name: "Confirm", exact: true });
  const clear = second.getByRole("button", {
    name: "Clear selection",
    exact: true,
  });
  const retry = second.getByRole("button", { name: "Try again", exact: true });
  const checked = second.getByRole("radio", { checked: true });
  const status = second.getByRole("status");
  assert.equal(await second.getByRole("button").count(), 2);
  assert.equal(await confirm.isDisabled(), true);
  assert.equal(await clear.isDisabled(), true);
  assert.equal(await other.isChecked(), false);
  await activate(other);
  assert.equal(await confirm.isEnabled(), true);
  assert.equal(await clear.isEnabled(), true);
  await activate(clear, "Enter");
  await second.locator("legend [data-decision-prompt]:focus").waitFor();
  assert.equal(await checked.count(), 0);
  assert.equal(await status.innerText(), "");

  await activate(other);
  await activate(confirm, "Enter");
  assert.match(await status.innerText(), /A stated time/u);
  assert.equal(await radio.isChecked(), true);
  assert.equal(await clear.count(), 0);
  await activate(retry, "Enter");
  await second.getByRole("radio").first().and(page.locator(":focus")).waitFor();
  assert.equal(await checked.count(), 0);
  assert.equal(await status.innerText(), "");
  assert.match(await first.getByRole("status").innerText(), /Giờ mở cụ thể/u);
  await hydrate(inspector);
  const [a, b, c] = await inspector.getByRole("checkbox").all();
  const marks = [a, b, c];
  const names = await Promise.all(
    marks.map((mark) => mark.locator("..").innerText()),
  );
  async function assertMarks(expected) {
    for (const [index, mark] of marks.entries()) {
      const active = expected.includes(index);
      const indicator = mark.locator("..").locator("[data-decision-selected]");
      assert.equal(await indicator.count(), active ? 1 : 0);
      assert.equal(await mark.isChecked(), active);
      // Native checked semantics convey the state once; the literal accessible
      // name stays unchanged as sighted learners gain the textual cue.
      assert.equal(
        await inspector
          .getByRole("checkbox", { name: names[index], exact: true })
          .isChecked(),
        active,
      );
      if (active) {
        assert.ok(await indicator.isVisible());
        assert.match(await indicator.innerText(), /Đang chọn/u);
        assert.equal(await indicator.getAttribute("aria-hidden"), "true");
      }
    }
  }
  await assertMarks([]);
  await activate(c);
  await assertMarks([2]);
  await activate(a);
  await assertMarks([0, 2]);
  await activate(b); // A third mark is denied, not substituted for either existing one.
  assert.deepEqual(
    await Promise.all([a, b, c].map((mark) => mark.isChecked())),
    [true, false, true],
  );
  await assertMarks([0, 2]);
  await activate(c);
  await assertMarks([0]);
  await activate(c);
  await assertMarks([0, 2]);
  await activate(
    inspector.getByRole("button", { name: "Xem nhận xét cho đoạn đã chọn" }),
    "Enter",
  );
  assert.match(
    await inspector.locator("[data-decision-feedback]").innerText(),
    /Phạm vi nói về căn phòng/u,
  );
  assert.doesNotMatch(
    await inspector.locator("[data-decision-feedback]").innerText(),
    /trạng thái không thể cùng đúng/u,
  );
  await assertMarks([0, 2]);
  await activate(inspector.locator('[data-decision-action="retry"]'), "Enter");
  await assertMarks([]);
  await activate(a);
  await assertMarks([0]);
  await activate(inspector.locator('[data-decision-action="reset"]'), "Enter");
  await assertMarks([]);
  await activate(a);
  await activate(
    inspector.locator('[data-decision-action="confirm"]'),
    "Enter",
  );
  await activate(inspector.locator('[data-decision-action="next"]'), "Enter");
  const statusMarks = inspector.getByRole("checkbox");
  await statusMarks.first().waitFor();
  assert.equal(await inspector.locator("[data-decision-selected]").count(), 0);
  await activate(statusMarks.first());
  assert.match(
    await statusMarks.first().locator("..").innerText(),
    /Đang chọn/u,
  );
  const evidence = await inspector
    .locator("[data-decision-active] .decision-evidence-columns")
    .evaluate((grid) => {
      const columns = [...grid.children].map((column) => {
        const rect = column.getBoundingClientRect();
        return {
          top: rect.top,
          bottom: rect.bottom,
          margin: getComputedStyle(column).marginBlockStart,
        };
      });
      return {
        columns,
        gap: parseFloat(getComputedStyle(grid).rowGap),
        wide: getComputedStyle(grid).gridAutoFlow === "column",
      };
    });
  assert.equal(evidence.columns.length, 3);
  assert.deepEqual(
    evidence.columns.map(({ margin }) => margin),
    ["0px", "0px", "0px"],
  );
  if (evidence.wide)
    assert.ok(
      evidence.columns.every(
        ({ top }) => Math.abs(top - evidence.columns[0].top) < 1,
      ),
    );
  else
    for (const [index, column] of evidence.columns.entries()) {
      if (index)
        assert.ok(
          Math.abs(
            column.top - evidence.columns[index - 1].bottom - evidence.gap,
          ) < 1,
        );
    }
  await activate(inspector.locator('[data-decision-action="reset"]'), "Enter");
  await assertMarks([]);
  const native = page
    .locator("summary")
    .filter({ hasText: "Đối chiếu biên bản riêng" });
  await activate(native, "Enter");
  assert.ok(
    await page
      .getByText("Biên bản xác định phòng và phiên bản bản tin cần rà soát.")
      .isVisible(),
  );
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
}

function luminance(channels) {
  const [r, g, b] = channels.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

async function assertVietnameseGloss(page) {
  const glossary = page.locator(".term-gloss");
  assert.equal(await glossary.textContent(), " (phân tích giá trị biên)");
  assert.equal(await glossary.getAttribute("lang"), "vi");
  const styles = await glossary.evaluate((element) => {
    const child = getComputedStyle(element);
    const parent = getComputedStyle(element.parentElement);
    return {
      ratio: parseFloat(child.fontSize) / parseFloat(parent.fontSize),
      color: child.color,
      parentColor: parent.color,
      backgroundToken: child.getPropertyValue("--tl-bg").trim(),
    };
  });
  assert.equal(styles.ratio, 0.875);
  assert.equal(styles.color, styles.parentColor);
  const foreground = luminance(
    styles.color.match(/\d+/g).slice(0, 3).map(Number),
  );
  const hex = styles.backgroundToken.slice(1);
  assert.match(hex, /^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i);
  const channels =
    hex.length === 3
      ? [...hex].map((digit) => digit + digit)
      : hex.match(/../g);
  const background = luminance(
    channels.map((channel) => parseInt(channel, 16)),
  );
  const [bright, dim] = [foreground, background].sort((a, b) => b - a);
  assert.ok(
    (bright + 0.05) / (dim + 0.05) >= 4.5,
    "inline gloss needs normal text contrast",
  );
}

async function assertLearningInteractions(page) {
  const flow = page.getByRole("region", {
    name: "Quan sát một ví dụ theo từng bước",
  });
  await flow.scrollIntoViewIfNeeded();
  const previous = flow.getByRole("button", { name: "Bước trước" });
  const next = flow.getByRole("button", { name: "Bước sau" });
  await next.waitFor();
  assert.equal(await previous.getAttribute("aria-disabled"), "true");
  assert.match(
    await flow.locator("[aria-live]").textContent(),
    /Bước 1\/3.*Chuẩn bị dữ liệu/s,
  );
  await next.press("Enter");
  assert.match(
    await flow.locator("[aria-live]").textContent(),
    /Bước 2\/3.*Quan sát kết quả/s,
  );
  await next.press("Enter");
  assert.equal(await next.getAttribute("aria-disabled"), "true");
  assert.equal(
    await next.evaluate((element) => element === document.activeElement),
    true,
  );
  assert.match(
    await flow.locator("[aria-live]").textContent(),
    /Bước 3\/3.*Đối chiếu/s,
  );
  await next.press("Enter");
  assert.match(await flow.locator("[aria-live]").textContent(), /Bước 3\/3/);
  await previous.press("Enter");
  assert.match(await flow.locator("[aria-live]").textContent(), /Bước 2\/3/);

  const memoryA = page.getByRole("region", { name: "Ví dụ bộ nhớ A" });
  const memoryB = page.getByRole("region", { name: "Ví dụ bộ nhớ B" });
  await memoryA.scrollIntoViewIfNeeded();
  const sliderA = memoryA.getByRole("slider", { name: "Nhu cầu bộ nhớ" });
  await sliderA.waitFor();
  assert.equal(await sliderA.inputValue(), "6");
  assert.equal(
    await memoryA.getByRole("status").textContent(),
    "Còn dư: 2 GiB",
  );
  await sliderA.press("ArrowRight");
  await sliderA.press("ArrowRight");
  assert.equal(
    await memoryA.getByRole("status").textContent(),
    "Còn dư: 0 GiB",
  );
  await sliderA.press("ArrowRight");
  assert.equal(await memoryA.getByRole("status").textContent(), "Thiếu: 1 GiB");
  await sliderA.press("End");
  assert.equal(await sliderA.inputValue(), "16");
  assert.equal(await sliderA.getAttribute("aria-valuetext"), "16 GiB");
  assert.equal(await memoryA.getByRole("status").textContent(), "Thiếu: 8 GiB");
  await sliderA.press("Home");
  assert.equal(await sliderA.inputValue(), "0");
  assert.equal(
    await memoryA.getByRole("status").textContent(),
    "Còn dư: 8 GiB",
  );
  await sliderA.press("End");

  await memoryB.scrollIntoViewIfNeeded();
  const sliderB = memoryB.getByRole("slider", { name: "Nhu cầu bộ nhớ" });
  await sliderB.waitFor();
  assert.notEqual(
    await sliderA.getAttribute("id"),
    await sliderB.getAttribute("id"),
  );
  assert.equal(await sliderB.inputValue(), "2");
  assert.equal(
    await memoryB.getByRole("status").textContent(),
    "Còn dư: 2 GiB",
  );
  await sliderB.press("End");
  assert.equal(await memoryB.getByRole("status").textContent(), "Thiếu: 4 GiB");
  await memoryA.getByRole("button", { name: "Đặt lại" }).press("Enter");
  assert.equal(await sliderA.inputValue(), "6");
  assert.equal(
    await memoryA.getByRole("status").textContent(),
    "Còn dư: 2 GiB",
  );
  assert.equal(await sliderB.inputValue(), "8");

  await page.reload();
  await flow.scrollIntoViewIfNeeded();
  await next.waitFor();
  assert.match(await flow.locator("[aria-live]").textContent(), /Bước 1\/3/);
  await memoryB.scrollIntoViewIfNeeded();
  await sliderB.waitFor();
  assert.equal(
    await sliderB.inputValue(),
    "2",
    "interaction state must not survive reload",
  );
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  );
}

const palettes = new Set();

try {
  for (const [width, scheme] of [
    [1440, "light"],
    [390, "dark"],
    [320, "light"],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      isMobile: width < 500,
      hasTouch: width < 500,
      colorScheme: scheme,
    });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("response", (response) => {
        if (
          response.status() >= 400 &&
          new URL(response.url()).origin === origin
        )
          errors.push(response.status() + " " + response.url());
      });

      await open(page, "zero");
      assert.equal(await page.locator(".learning-items").count(), 0);
      assert.equal(
        await page.getByText("Chưa có chương được xuất bản.").isVisible(),
        true,
      );

      await open(page, "single");
      assert.equal(await page.locator("ol.learning-items > li").count(), 1);
      assert.equal(await page.locator(".learning-items a").count(), 0);

      await open(page, "mixed");
      assert.equal(await page.locator(".lesson-fallback").isVisible(), true);
      assert.deepEqual(
        await page
          .locator(".learning-items a")
          .evaluateAll((links) => links.map((link) => link.lang)),
        ["en", "vi"],
      );
      assert.equal(
        await page.locator(".learning-items .item-metadata").count(),
        1,
      );
      assert.equal(await page.locator(".overview-quiz").count(), 0);

      await open(page, "topic");
      await page.locator(`html[data-theme="${scheme}"]`).waitFor();
      palettes.add(
        await page
          .locator(".learning-overview")
          .evaluate((element) =>
            getComputedStyle(element).getPropertyValue("--tl-bg").trim(),
          ),
      );
      const firstChapter = page.getByRole("link", {
        name: "Chương thử nghiệm",
        exact: true,
      });
      const emptyChapter = page.getByRole("link", {
        name: "Chương chưa có bài",
        exact: true,
      });
      assert.deepEqual(
        await Promise.all([
          firstChapter.getAttribute("href"),
          emptyChapter.getAttribute("href"),
        ]),
        [path("chapter"), path("empty")],
      );
      assert.equal(await page.getByText("Hidden chapter").count(), 0);

      await open(page, "chapter");
      assert.equal(
        await page.locator(".content-footer-nav .forward").getAttribute("href"),
        path("start"),
      );
      const chapterCrumbs = page.getByRole("navigation", { name: "Đường dẫn" });
      const disclosure = chapterCrumbs.locator("[data-dropdown-trigger]");
      if (await disclosure.isVisible()) await disclosure.click();
      assert.equal(
        await chapterCrumbs
          .getByRole("link", { name: "Chủ đề thử nghiệm" })
          .getAttribute("href"),
        path("topic"),
      );
      if (await disclosure.isVisible()) await page.keyboard.press("Escape");
      assert.equal(
        await page
          .getByRole("link", { name: "Bài thử thứ nhất" })
          .getAttribute("href"),
        path("start"),
      );
      assert.equal(
        await page
          .getByRole("link", { name: "Bài thử thứ hai" })
          .getAttribute("href"),
        path("finish"),
      );
      assert.equal(await page.getByText(/Hidden (draft|archive)/).count(), 0);

      await open(page, "empty");
      assert.equal(
        await page.getByText("Chưa có bài học được xuất bản.").isVisible(),
        true,
      );
      assert.equal(await page.locator(".learning-items").count(), 0);

      await open(page, "start");
      assert.equal(
        await page
          .getByRole("heading", { name: "Nội dung Markdown" })
          .isVisible(),
        true,
      );
      assert.equal(
        await page.getByText("8 phút", { exact: true }).isVisible(),
        true,
      );
      assert.equal(
        await page.getByText("Cơ bản", { exact: true }).isVisible(),
        true,
      );
      assert.equal(
        await page.locator('.lesson-nav a[rel="next"]').getAttribute("href"),
        path("finish"),
      );
      assert.equal(await page.locator('.lesson-nav a[rel="prev"]').count(), 0);
      await assertVietnameseGloss(page);
      const objectives = page.getByRole("region", { name: "Mục tiêu học tập" });
      assert.deepEqual(
        await objectives.getByRole("listitem").allTextContents(),
        ["Kiểm tra thuật ngữ trong nội dung mẫu."],
      );
      assert.equal(
        await page.getByRole("region", { name: "Ý chính cần nhớ" }).isVisible(),
        true,
      );
      assert.equal(
        await page
          .getByRole("region", { name: "Tài liệu tham khảo" })
          .getByRole("link", { name: "Hướng dẫn trang Starlight" })
          .count(),
        1,
      );
      const practice = page.getByRole("region", {
        name: "Thực hành liên quan",
      });
      assert.equal(
        await practice
          .getByRole("link", { name: "Danh mục thực hành (fixture)" })
          .getAttribute("href"),
        "/practice/",
      );
      assert.equal(await practice.getByRole("link").count(), 1);

      await assertLearningInteractions(page);

      await open(page, "english");
      const englishFlow = page.getByRole("region", {
        name: "Observe an example step by step",
      });
      await englishFlow.scrollIntoViewIfNeeded();
      const englishNext = englishFlow.getByRole("button", {
        name: "Next step",
      });
      await englishNext.waitFor();
      await englishNext.press("Enter");
      assert.match(
        await englishFlow.locator("[aria-live]").textContent(),
        /Step 2\/3.*Observe the result/s,
      );
      assert.equal(
        await page.locator(".lesson-layout").getAttribute("lang"),
        "en",
      );
      assert.equal(
        await page
          .getByRole("complementary", { name: "MDX fixture aside" })
          .isVisible(),
        true,
      );
      const references = page.getByRole("region", { name: "References" });
      const reference = references.getByRole("link", {
        name: "Starlight page guide",
      });
      assert.match(
        (await reference.getAttribute("href")) ?? "",
        /^https:\/\/starlight\.astro\.build\//,
      );
      assert.equal(
        await page
          .locator(".lesson-body")
          .getByRole("region", { name: "References" })
          .count(),
        0,
      );
      assert.equal(await references.getByRole("link").count(), 1);
      assert.equal(
        await page
          .getByRole("region", { name: "Learning objectives" })
          .isVisible(),
        true,
      );
      assert.equal(
        await page.getByRole("region", { name: "Key takeaways" }).count(),
        0,
      );
      assert.equal(
        await page.getByRole("region", { name: "Related practice" }).count(),
        0,
      );
      assert.equal(await page.locator(".term-gloss").count(), 0);

      const navigation = page.getByRole("navigation", {
        name: "Lesson navigation",
      });
      const next = navigation.getByRole("link", {
        name: "Next: Bài thử thứ hai",
      });
      await reference.focus();
      await page.keyboard.press("Tab");
      assert.equal(
        await next.evaluate((element) => element.matches(":focus-visible")),
        true,
      );
      await page.keyboard.press("Enter");
      await page.waitForURL(origin + path("fallback"));
      assert.equal(
        await page
          .getByText("This content is currently available in Vietnamese.")
          .isVisible(),
        true,
      );
      assert.equal(
        await page.locator(".lesson-body").getAttribute("lang"),
        "vi",
      );
      assert.equal(
        await page
          .getByRole("heading", { name: "Nội dung tiếng Việt" })
          .isVisible(),
        true,
      );
      assert.equal(await page.getByText("Outdated English title").count(), 0);
      assert.equal(await page.locator(".lesson-metadata").count(), 0);
      assert.equal(await page.locator(".lesson-layout section").count(), 0);
      assert.equal(
        await page.locator('.lesson-nav a[rel="prev"]').getAttribute("href"),
        path("english"),
      );
      assert.equal(await page.locator('.lesson-nav a[rel="next"]').count(), 0);
      await assertDecisionGallery(page, scheme, width < 500);
      assert.deepEqual(errors, []);
      console.log(
        `${width}px/${scheme}: overview, MD/MDX, objectives, glossary, resources, Step Flow, simulator/decision controls, isolation, keyboard/touch and disclosure passed`,
      );
    } finally {
      await context.close();
    }
  }
  assert.equal(palettes.size, 2, "light and dark must use different surfaces");

  const noJs = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await noJs.newPage();
    await open(page, "start");
    assert.equal(
      await page
        .getByRole("heading", { name: "Nội dung Markdown" })
        .isVisible(),
      true,
    );
    assert.equal(await page.locator(".term-gloss").isVisible(), true);
    const flow = page.getByRole("region", {
      name: "Quan sát một ví dụ theo từng bước",
    });
    assert.equal(await flow.getByRole("listitem").count(), 3);
    assert.equal(
      await flow.getByText("Đối chiếu", { exact: true }).isVisible(),
      true,
    );
    assert.equal(await flow.getByRole("button").count(), 0);
    const memory = page.getByRole("region", { name: "Ví dụ bộ nhớ A" });
    assert.equal(await memory.getByText("Còn dư: 2 GiB").isVisible(), true);
    assert.equal(
      await memory.getByText(/không đo bộ nhớ của thiết bị/).isVisible(),
      true,
    );
    assert.equal(await memory.getByRole("slider").count(), 0);
    assert.equal(await memory.getByRole("button").count(), 0);

    assert.equal(
      await page
        .getByRole("region", { name: "Tài liệu tham khảo" })
        .isVisible(),
      true,
    );
    await page.locator('.lesson-nav a[rel="next"]').click();
    await page.waitForURL(origin + path("finish"));
    await open(page, "english");
    assert.equal(
      await page
        .getByRole("complementary", { name: "MDX fixture aside" })
        .isVisible(),
      true,
    );
    await page.locator('.lesson-nav a[rel="next"]').click();
    await page.waitForURL(origin + path("fallback"));
    assert.equal(
      await page
        .getByRole("heading", { name: "Nội dung tiếng Việt" })
        .isVisible(),
      true,
    );
    const noScriptPalettes = new Set();
    for (const theme of ["light", "dark"]) {
      await page.goto(origin + path("gallery/" + theme));
      const html = page.locator("html");
      assert.equal(await html.getAttribute("data-theme"), theme);
      noScriptPalettes.add(
        await html.evaluate((node) =>
          getComputedStyle(node).getPropertyValue("--tl-bg").trim(),
        ),
      );
      const nativeInspector = page.getByRole("region", {
        name: "So sánh hai ghi chú lịch mở cửa",
      });
      assert.equal(
        await nativeInspector.locator("[data-decision-selected]").count(),
        0,
      );
      const card = page.getByRole("region", {
        name: "Đối chiếu cách đọc thông báo",
      });
      assert.equal(await card.getByRole("button").count(), 0);
      const check = card.locator("details").first();
      assert.equal(await check.getAttribute("open"), null);
      await check.locator("summary").press("Enter");
      assert.ok(
        await check.locator("[data-decision-reason]").first().isVisible(),
      );
    }
    assert.equal(noScriptPalettes.size, 2);
    console.log(
      "No JavaScript: Markdown/MDX, native self-checks in both explicit Gallery themes, memory example and navigation passed",
    );
  } finally {
    await noJs.close();
  }
} finally {
  await browser.close();
}
