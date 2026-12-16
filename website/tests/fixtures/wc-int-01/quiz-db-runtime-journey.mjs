import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { seedFullCatalog } from "./full-catalog.mjs";

/** Real Auth and Data API on the isolated fixture stack used by Database CI. */
export async function runQuizDbRuntimeJourney({
  fixture,
  newContext,
  currentDbDigest,
  currentDbCount,
  email,
  password,
}) {
  const site = await fixture.checkout("mismatched-quiz-site", {
    authoredContent: false,
  });
  await seedFullCatalog(site);
  const practice = join(site, "src/content/practices/stable-practice-a.json");
  const draft = JSON.parse(await readFile(practice, "utf8"));
  await writeFile(
    practice,
    JSON.stringify({ ...draft, version: draft.version + 1 }),
  );
  const websiteDigest = fixture.build(site);
  assert.match(websiteDigest, /^[a-f0-9]{64}$/u);
  assert.notEqual(websiteDigest, currentDbDigest);
  const preview = await fixture.openPreview(site);
  try {
    for (const account of [false, true]) {
      const context = await newContext(account ? 1440 : 390, preview.url);
      try {
        const page = await context.newPage();
        const errors = [];
        const contracts = [];
        const registerCall = (request) => {
          const name = new URL(request.url()).pathname.split("/").at(-1);
          if (
            [
              "get_question_bank_summary",
              "get_published_questions",
              "grade_quiz",
              "create_quiz_assignment",
              "submit_quiz",
            ].includes(name)
          ) {
            contracts.push({ name, body: request.postDataJSON() });
          }
        };
        page.on("pageerror", (error) => errors.push(String(error)));
        page.on("request", registerCall);
        const quizPath = "/quizzes/workspace/?mode=RANDOM";
        const quizUrl = preview.url + quizPath;
        if (account) {
          await page.goto(
            preview.url + "/login/?returnTo=" + encodeURIComponent(quizPath),
          );
          await page.locator("#auth-email").fill(email);
          await page.locator("#auth-password").fill(password);
          await page.locator("[data-auth-submit]").click();
          await page.waitForURL(quizUrl);
        } else {
          await page.goto(quizUrl);
        }
        await page
          .locator(".qs-eligible")
          .getByText(String(currentDbCount), { exact: true })
          .waitFor();
        await page.locator('input[name="count"][value="5"]').check();
        await page
          .getByRole("button", { name: "Bắt đầu ôn tập", exact: true })
          .click();
        for (let i = 0; i < 5; i++) {
          await page.locator('.quiz-option input[value="first"]').check();
          if (i < 4)
            await page
              .getByRole("button", { name: "Câu tiếp", exact: true })
              .click();
        }
        await page
          .getByRole("button", { name: "Nộp bài", exact: true })
          .click();
        await page
          .getByRole("heading", { name: "Kết quả bài kiểm tra", exact: true })
          .waitFor();
        const names = contracts.map(({ name }) => name);
        assert.ok(names.includes("get_question_bank_summary"));
        assert.ok(
          names.includes(
            account ? "create_quiz_assignment" : "get_published_questions",
          ),
        );
        assert.ok(names.includes(account ? "submit_quiz" : "grade_quiz"));
        assert.ok(
          contracts.every(
            ({ body }) =>
              !Object.keys(body).some((key) => key.startsWith("p_expected_")),
          ),
        );
        assert.deepEqual(errors, []);
      } finally {
        await context.close();
      }
    }
    console.log(
      "PASS DB-authoritative Guest and Account browser start and submit against a different Practice build digest.",
    );
  } finally {
    preview.server.kill();
  }
}
