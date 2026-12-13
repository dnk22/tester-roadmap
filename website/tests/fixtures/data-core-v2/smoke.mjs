import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.DATA_CORE_V2_SMOKE_URL ?? "http://127.0.0.1:4391";
const browser = await chromium.launch({
  executablePath: process.env.SMOKE_CHROMIUM,
});
try {
  const open = async (context) => {
    const page = await context.newPage();
    const response = await page.goto(origin + "/__fixtures/data-core-v2/");
    assert.equal(response?.status(), 200);
    await page.waitForFunction(() => window.testerlabV2);
    return page;
  };
  for (const scenario of [
    "safeUpgrade",
    "refusesIncompatible",
    "freshAndQueue",
  ]) {
    const context = await browser.newContext();
    const page = await open(context);
    let unexpected = [];
    page.on("request", (request) => {
      if (!request.url().startsWith(origin + "/") || request.method() !== "GET")
        unexpected.push(request.url());
    });
    const result = await page.evaluate(
      (name) => window.testerlabV2[name](),
      scenario,
    );
    assert.deepEqual(unexpected, []);
    console.log("PASS " + result);
    await context.close();
  }
  const context = await browser.newContext();
  const first = await open(context),
    second = await open(context);
  await first.evaluate(() => window.testerlabV2.openBlocker());
  const blocked = second.evaluate(() => window.testerlabV2.runBlockedUpgrade());
  await first.waitForFunction(() => window.testerlabV2.sawVersionChange());
  await second.waitForFunction(() => window.testerlabV2.sawBlocked());
  await first.evaluate(() => window.testerlabV2.closeBlocker());
  assert.equal(await blocked, true);
  console.log(
    "PASS blocked two-tab upgrade waits, then preserves owner after old connection closes",
  );
  await context.close();
} finally {
  await browser.close();
}
