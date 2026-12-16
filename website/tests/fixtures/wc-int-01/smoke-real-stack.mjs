import { fillObservationReport } from "../practice/fillObservationReport.mjs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { createClient } from "@supabase/supabase-js";
import { createStaticFixture } from "../staticBuildFixture.mjs";
import { paths, seedFullCatalog, sentinel } from "./full-catalog.mjs";
import { runGuestChapterJourney } from "./guest-chapter-journey.mjs";
import { runGuestImportBoundaries } from "./guest-import-journey.mjs";
import { runQuizDbRuntimeJourney } from "./quiz-db-runtime-journey.mjs";

assert.equal(process.env.TESTERLAB_DISPOSABLE_REAL_STACK, "1");
function isolatedUrl(name) {
  try {
    return new URL(process.env[name]);
  } catch {
    throw new Error("Invalid disposable stack endpoint.");
  }
}
const apiUrl = isolatedUrl("TESTERLAB_BROWSER_API_URL");
const dbUrl = isolatedUrl("TESTERLAB_BROWSER_DB_URL");
const key = process.env.TESTERLAB_BROWSER_PUBLISHABLE_KEY;
const container = process.env.TESTERLAB_BROWSER_DB_CONTAINER;
assert.equal(apiUrl.protocol, "http:");
assert.equal(apiUrl.hostname, "127.0.0.1");
assert.ok(
  apiUrl.port &&
    apiUrl.pathname === "/" &&
    !apiUrl.username &&
    !apiUrl.search &&
    !apiUrl.hash,
);
assert.equal(dbUrl.hostname, "127.0.0.1");
assert.equal(dbUrl.pathname, "/postgres");
assert.equal(dbUrl.username, "postgres");
assert.match(container, /^supabase_db_testerlab-browser-[a-z0-9]{8}$/u);
assert.match(key, /^sb_publishable_[A-Za-z0-9_-]+$/u);
const guardedFetch = (request, init) => {
  const url = new URL(request instanceof Request ? request.url : request);
  if (url.origin !== apiUrl.origin)
    throw new Error("Unexpected endpoint in disposable suite.");
  return fetch(request, { ...init, redirect: "error" });
};
function isolatedClient() {
  return createClient(apiUrl.origin, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: { fetch: guardedFetch },
  });
}
function sql(code) {
  return execFileSync(
    "docker",
    [
      "exec",
      "--user",
      "postgres",
      "-i",
      container,
      "psql",
      "-XAtq",
      "-v",
      "ON_ERROR_STOP=1",
      "-h",
      "/var/run/postgresql",
      "-U",
      "supabase_admin",
      "-d",
      "postgres",
    ],
    { input: code, encoding: "utf8", maxBuffer: 64 * 1024 },
  ).trim();
}
async function poll(read, predicate, reason) {
  for (let i = 0; i < 80; i++) {
    const value = await read();
    if (predicate(value)) return value;
    await new Promise((resolve) => setTimeout(resolve, 125));
  }
  assert.fail(reason);
}
async function browserRows(page, table) {
  return page.evaluate(
    (table) =>
      new Promise((resolve, reject) => {
        const request = indexedDB.open("testerlab-data");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          try {
            const query = db
              .transaction(table, "readonly")
              .objectStore(table)
              .getAll();
            query.onerror = () => {
              db.close();
              reject(query.error);
            };
            query.onsuccess = () => {
              db.close();
              resolve(query.result);
            };
          } catch (error) {
            db.close();
            reject(error);
          }
        };
      }),
    table,
  );
}

const fixture = await createStaticFixture("real-stack");
const root = await fixture.checkout("site", { authoredContent: false });
fixture.env.PUBLIC_SUPABASE_URL = apiUrl.origin;
fixture.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY = key;
let preview, browser;
try {
  const questions = await seedFullCatalog(root);
  const pack = join(root, "isolated-bank.json");
  await writeFile(pack, JSON.stringify(questions), { mode: 0o600 });
  const buildDigest = fixture.build(root);
  const manifest = execFileSync(
    process.execPath,
    [
      "scripts/content/generate-manifest.mjs",
      "--source-revision",
      fixture.sourceRevision,
    ],
    { cwd: root, encoding: "utf8" },
  ).trim();
  const authored = JSON.parse(await readFile(manifest, "utf8"));
  assert.equal(authored.contentDigest, buildDigest);
  assert.equal(
    authored.domains.filter(({ status }) => status === "published").length,
    1,
  );
  assert.equal(authored.assessments.length, 6);
  assert.equal(
    authored.modules.filter(({ status }) => status === "published").length,
    2,
  );
  assert.equal(
    authored.lessons.filter(({ status }) => status === "published").length,
    4,
  );
  assert.equal(
    authored.practices.filter(({ status }) => status === "published").length,
    3,
  );
  assert.equal(questions.length, 40);
  const target = `local:${dbUrl.port}/postgres`,
    plan = join(root, "isolated-plan.json");
  const registrySnapshot = () =>
    JSON.parse(
      sql(`select jsonb_build_object(
      'state', snapshot->'state', 'fingerprint', snapshot->'fingerprint',
      'questionCount', jsonb_array_length(snapshot->'questions'))
      from (select private.publication_snapshot_v2() as snapshot) current_state;`),
    );
  const baseline = registrySnapshot();
  assert.equal(baseline.state.questionBankRevision, "0");
  const emptyRevisionFile = process.env.TESTERLAB_BROWSER_EMPTY_REVISION_FILE;
  assert.match(
    emptyRevisionFile,
    /\/testerlab-browser-[A-Za-z0-9]{8}\/empty-revision\.txt$/u,
  );
  const baselineRevision = (await readFile(emptyRevisionFile, "utf8")).trim();
  assert.match(baselineRevision, /^[a-f0-9]{40}$/u);
  assert.equal(baseline.state.sourceRevision, baselineRevision);
  assert.equal(baseline.questionCount, 0);

  // The previous step committed an empty registry and rejected a stale
  // initialization. Exercise forward recovery with a fresh, reviewed plan.
  const publish = (op) =>
    JSON.parse(
      execFileSync(
        process.execPath,
        [
          "scripts/content/publication.mjs",
          "manifest",
          op,
          "--source-revision",
          fixture.sourceRevision,
          "--target",
          target,
          "--plan",
          plan,
          "--input",
          manifest,
          "--questions",
          pack,
        ],
        {
          cwd: root,
          encoding: "utf8",
          env: { ...process.env, TESTERLAB_PUBLISH_DB_URL: dbUrl.href },
          stdio: ["ignore", "pipe", "pipe"],
        },
      ),
    );
  const dry = publish("--dry-run");
  assert.equal(dry.status, "DRY_RUN");
  assert.equal(dry.kind, "COORDINATED");
  assert.deepEqual(registrySnapshot(), baseline);
  const applied = publish("--apply");
  assert.equal(applied.status, "PUBLISHED");
  assert.equal(applied.state.contentDigest, buildDigest);
  assert.equal(applied.state.questionBankRevision, "1");
  const published = registrySnapshot();
  assert.equal(published.questionCount, 40);
  assert.equal(publish("--apply").status, "UNCHANGED_VERIFIED");
  assert.deepEqual(registrySnapshot(), published);

  console.log(
    "PASS disposable fix-forward: fresh read-only plan, exact fixture release and harmless replay after stale initialization, without resetting the committed registry",
  );
  const api = isolatedClient();
  const anonymous = api.schema("api");
  const state = await poll(
    () => anonymous.rpc("get_content_registry_state", {}),
    (r) => r.data?.contentDigest === buildDigest,
    "real PostgREST did not confirm the fixture digest",
  );
  const expectation = {
    p_expected_schema_version: 1,
    p_expected_content_digest: buildDigest,
  };
  assert.equal(state.data.questionBankRevision, "1");
  const page1 = await anonymous.rpc("get_published_questions", {
    p_scope: { scopeType: "GLOBAL", scopeId: "global" },
    p_limit: 3,
  });
  assert.equal(page1.error, null);
  assert.equal(page1.data.questions.length, 3);
  assert.ok(page1.data.nextCursor);
  const page2 = await anonymous.rpc("get_published_questions", {
    p_scope: { scopeType: "GLOBAL", scopeId: "global" },
    p_limit: 3,
    p_cursor: page1.data.nextCursor,
  });
  assert.equal(page2.error, null);
  assert.equal(page2.data.questionBankRevision, "1");
  assert.equal(page2.data.questions.length, 3);
  assert.equal(
    new Set(
      [...page1.data.questions, ...page2.data.questions].map(({ id }) => id),
    ).size,
    6,
  );
  for (const result of [page1, page2]) {
    assert.doesNotMatch(
      JSON.stringify(result.data),
      /correctAnswers|correctAnswerIds|correct_answer_ids|explanation|historical-feedback-wc-only/u,
    );
  }
  const anonymousWrite = await anonymous.rpc("open_lesson", {
    p_lesson_id: "stable-first",
    p_operation_id: randomUUID(),
    ...expectation,
  });
  assert.ok(anonymousWrite.error);
  assert.ok(
    (
      await anonymous
        .from("question_bank")
        .select("correct_answer_ids")
        .limit(1)
    ).error,
  );

  console.log(
    "Real public Data API catalog and anonymous restrictions confirmed.",
  );
  preview = await fixture.openPreview(root);
  browser = await chromium.launch({
    executablePath: process.env.SMOKE_CHROMIUM || undefined,
    args: ["--no-sandbox"],
  });
  const errors = [];
  async function newContext(width, siteOrigin = preview.url) {
    const context = await browser.newContext({
      viewport: { width, height: 850 },
    });
    context.setDefaultTimeout(20_000);
    await context.route("**/*", (route) => {
      const origin = new URL(route.request().url()).origin;
      return origin === siteOrigin || origin === apiUrl.origin
        ? route.continue()
        : route.abort();
    });
    return context;
  }
  const context = await newContext(390);
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  const go = (path) => page.goto(preview.url + path);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = (name) => page.getByRole("textbox", { name, exact: true });
  async function answer(count, option = "first") {
    for (let i = 0; i < count; i++) {
      await page.locator(`.quiz-option input[value="${option}"]`).check();
      if (i < count - 1) await button("Câu tiếp").click();
    }
    await button("Nộp bài").click();
    await page
      .getByRole("heading", { name: "Kết quả bài kiểm tra", exact: true })
      .waitFor();
  }
  async function verifyExactDraftResume(purpose, scopeId) {
    const select = page.locator('.quiz-option input[value="first"]');
    await select.check();
    const read = async () =>
      (await browserRows(page, "quizDrafts")).find(
        (draft) =>
          draft.purpose === purpose && draft.scope?.scopeId === scopeId,
      );
    const saved = await poll(
      read,
      (draft) =>
        draft?.submissionState === "EDITING" &&
        draft.answers[draft.questions[0]?.questionId]?.[0] === "first",
      "First answer did not persist in the expected owner draft before reload.",
    );
    assert.equal(saved.currentQuestionIndex, 0);
    assert.doesNotMatch(
      JSON.stringify(saved.questions),
      /"correctAnswerIds"|"correctAnswers"|"explanation"|historical-feedback-wc-only/u,
      "The fixed pre-submit browser snapshot must not contain grading keys or feedback.",
    );
    await page.reload();
    if (purpose === "LESSON_QUIZ")
      await page
        .locator("[data-canonical-lesson-quiz]")
        .scrollIntoViewIfNeeded();
    await button("Tiếp tục lượt đã lưu").click();
    await page.locator('.quiz-option input[value="first"]:checked').waitFor();
    const restored = await read();
    assert.equal(restored?.attemptId, saved.attemptId);
    assert.equal(restored?.ownerKey, saved.ownerKey);
    assert.deepEqual(restored?.questions, saved.questions);
    assert.deepEqual(restored?.answers, saved.answers);
    assert.equal(restored?.currentQuestionIndex, saved.currentQuestionIndex);
    return saved.attemptId;
  }
  const fixtureCheck = await go(paths.fallback);
  assert.equal(fixtureCheck.status(), 200);
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  assert.equal(await page.locator(".lesson-body").getAttribute("lang"), "vi");
  await page.getByRole("img", { name: "Sơ đồ kỹ thuật cô lập" }).waitFor();
  assert.equal(await page.locator(".learning-interactive").count(), 2);
  await page
    .locator("[data-runtime-lesson-status]:visible")
    .filter({ hasText: /^In progress$/u })
    .waitFor();
  const beforeInteractions = await browserRows(page, "guestLessonProgress");
  assert.equal(
    beforeInteractions.find(({ lessonId }) => lessonId === "stable-second")
      ?.status,
    "IN_PROGRESS",
  );
  const steps = page
    .locator(".learning-interactive")
    .filter({ hasText: "Chuỗi bước kỹ thuật" });
  await steps.scrollIntoViewIfNeeded();
  await steps.getByRole("button", { name: "Bước sau", exact: true }).click();
  await steps.getByText("Đọc phản hồi", { exact: true }).waitFor();
  const range = page
    .locator(".learning-interactive")
    .filter({ hasText: "Mô phỏng ngưỡng kỹ thuật" });
  await range.scrollIntoViewIfNeeded();
  const demand = range.getByRole("slider");
  await demand.fill("12");
  assert.equal(await demand.getAttribute("aria-valuetext"), "12 GiB");
  await range.getByRole("status").getByText("4 GiB", { exact: true }).waitFor();
  await range.getByRole("button", { name: "Đặt lại", exact: true }).click();
  assert.equal(await demand.getAttribute("aria-valuetext"), "4 GiB");
  assert.deepEqual(
    await browserRows(page, "guestLessonProgress"),
    beforeInteractions,
    "Inline Step Flow and Range Simulator must not complete or modify lesson progress",
  );
  await go(paths.viLesson);
  await page.locator("[data-runtime-lesson]").waitFor();
  await button("Đánh dấu bài học").click();
  await page
    .getByRole("button", { name: "Đánh dấu bài học", pressed: true })
    .waitFor();
  await page.locator("[data-canonical-lesson-quiz]").scrollIntoViewIfNeeded();
  await button("Bắt đầu kiểm tra").click();
  const guestResumedId = await verifyExactDraftResume(
    "LESSON_QUIZ",
    "stable-first",
  );
  await answer(5);
  assert.equal(
    (await browserRows(page, "guestQuizAttempts")).filter(
      ({ id }) => id === guestResumedId,
    ).length,
    1,
    "The resumed Guest attempt must record exactly one result.",
  );
  const guestRow = await poll(
    () => browserRows(page, "guestLessonProgress"),
    (rows) =>
      rows.some(
        (row) => row.lessonId === "stable-first" && row.status === "COMPLETED",
      ),
    "Guest grade did not commit to the real IndexedDB owner",
  );
  assert.ok(guestRow.length);
  const stableIdentity = async () =>
    (await browserRows(page, "metadata")).filter(({ key }) =>
      ["activeOwner", "dataGeneration", "guestId"].includes(key),
    );
  const identity = await stableIdentity();
  assert.equal(identity.length, 3);
  for (const [locale, home, resume] of [
    ["vi", "/", paths.viLesson],
    ["en", "/en/", paths.enLesson],
  ]) {
    assert.equal((await go(home))?.status(), 200);
    assert.equal(await page.locator("html").getAttribute("lang"), locale);
    await page
      .locator(
        '[data-runtime-resume] [data-canonical-resume][href="' + resume + '"]',
      )
      .waitFor();
    assert.deepEqual(
      await stableIdentity(),
      identity,
      "Changing routed locale must not rotate Guest ownership",
    );
  }
  console.log(
    "PASS Learning inline interactions do not complete the lesson; actual eligible resume and Guest identity persist across VI/EN",
  );
  assert.equal(
    sql("select count(*) from platform.quiz_attempts;"),
    "0",
    "Guest grading created server history",
  );

  const priorAnswers = new Set(
    (await browserRows(page, "guestQuestionProgress")).map(
      ({ questionId }) => questionId,
    ),
  );
  assert.equal(
    priorAnswers.size,
    5,
    "Guest lesson grade did not persist exactly five answered facts",
  );
  await go("/quizzes/");
  const mode = (value) => page.locator(`input[name="mode"][value="${value}"]`);
  const count = page.locator('input[name="count"][value="5"]');
  // Wait until the connected catalog has read the current owner and bank
  // before selecting. After the mode change wait for the evaluated facts,
  // not merely the native radio value or a stale enabled button.
  await page
    .locator(".quiz-catalog [role=status]")
    .getByText("40", { exact: true })
    .waitFor();
  await mode("UNANSWERED").check();
  await page
    .locator(".quiz-catalog [role=status]")
    .getByText(String(40 - priorAnswers.size), { exact: true })
    .waitFor();
  await count.check();
  assert.equal(
    await page.locator('input[name="mode"]:checked').inputValue(),
    "UNANSWERED",
    "Catalog lost the selected mode before start",
  );
  assert.ok(await count.isChecked());
  await button("Bắt đầu ôn tập").click();
  await page.locator(".quiz-question-header").waitFor();
  const drafts = (await browserRows(page, "quizDrafts")).filter(
    ({ purpose }) => purpose === "CUSTOM_QUIZ",
  );
  assert.equal(drafts.length, 1);
  const [custom] = drafts;
  assert.equal(
    custom.mode,
    "UNANSWERED",
    "Browser created a different mode than the evaluated catalog",
  );
  assert.equal(custom.questions.length, 5);
  assert.deepEqual(
    custom.questions
      .map(({ questionId }) => questionId)
      .filter((id) => priorAnswers.has(id)),
    [],
    "UNANSWERED included prior answered question IDs",
  );
  await button("Về bộ lọc ôn tập").click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Có", exact: true })
    .click();
  await page.locator(".quiz-catalog").waitFor();
  await runGuestChapterJourney({ page, go, answer, button, browserRows });
  assert.equal(sql("select count(*) from platform.quiz_attempts;"), "0");
  assert.equal(sql("select count(*) from platform.module_quiz_passes;"), "0");
  assert.equal(sql("select count(*) from private.operation_receipts;"), "0");
  const workspace = page.locator(".practice-workspace");
  async function observePractice(note) {
    await go(paths.observation);
    await workspace.waitFor();
    await fillObservationReport(page, note);
    await button("Lưu ghi chú và hoàn thành").click();
    await page.getByText("Đã lưu tư liệu.", { exact: true }).waitFor();
    await page
      .locator(".practice-result")
      .getByText("Không chấm điểm", { exact: true })
      .waitFor();
  }
  async function reportPractice(title) {
    await go(paths.report);
    await workspace.waitFor();
    await field("Bí danh giả lập").fill("fixture-only");
    await field("Tuổi giả lập").fill("60");
    await button("Chạy dữ liệu thử").click();
    for (const [label, value] of [
      ["Tiêu đề lỗi", title],
      ["Các bước tái hiện (mỗi bước một dòng)", "Nhập bí danh\nNhập tuổi 60"],
      ["Kết quả mong đợi", "Chấp nhận tuổi tối đa"],
      ["Kết quả thực tế", "Từ chối trong fixture"],
    ])
      await field(label).fill(value);
    await button("Lưu báo cáo").click();
    await page.getByText("Đã lưu tư liệu.", { exact: true }).waitFor();
    for (const choice of await workspace.getByRole("checkbox").all())
      await choice.check();
    await button("Xác nhận tự đánh giá").click();
    await page
      .locator(".practice-result")
      .getByText("Đã tự đánh giá", { exact: true })
      .waitFor();
  }
  await observePractice("Ghi chú cô lập WC");
  await go(paths.boundaries);
  await workspace.waitFor();
  await workspace.getByRole("checkbox", { name: "18", exact: true }).check();
  await workspace.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await page
    .locator(".practice-result")
    .getByText("Chưa đạt yêu cầu", { exact: true })
    .waitFor();
  await page
    .locator(".practice-result")
    .getByText("Đã hoàn thành lượt này.", { exact: true })
    .waitFor();

  await reportPractice("Đầu mút bị từ chối");
  assert.equal((await browserRows(page, "guestPracticeAttempts")).length, 3);
  assert.equal(
    sql("select count(*) from platform.practice_attempts;"),
    "0",
    "Guest practice wrote server history",
  );

  console.log(
    "Native bilingual fixture, Guest quiz and three Practice journeys completed.",
  );
  const suffix = randomUUID().slice(0, 8);
  const accountA = `tester-a-${suffix}@example.test`,
    accountB = `tester-b-${suffix}@example.test`;
  const password = "ci-fixture-" + randomUUID();
  const fromRegister = async (target, email, returnTo) => {
    await target.goto(
      preview.url + "/en/register/?returnTo=" + encodeURIComponent(returnTo),
    );
    await target.locator("#auth-name").fill("Isolated Tester");
    await target.locator("#auth-email").fill(email);
    await target.locator("#auth-password").fill(password);
    await target.locator("#auth-confirmation").fill(password);
    await target.locator("[data-auth-submit]").click();
    await target.waitForURL(preview.url + returnTo);
  };
  await fromRegister(page, accountA, paths.enLesson);
  assert.equal(
    sql(
      "select count(*) from private.user_import_state where status='IMPORTED';",
    ),
    "1",
  );
  assert.equal(sql("select count(*) from platform.practice_attempts;"), "3");
  assert.equal(sql("select count(*) from platform.practice_artifacts;"), "2");
  assert.equal(
    sql(
      "select count(*) from platform.module_quiz_passes where module_id='wc-second-chapter' and assessment_version=1;",
    ),
    "1",
    "The real Auth registration exchange did not import the Guest Chapter pass",
  );
  assert.equal((await browserRows(page, "guestPracticeAttempts")).length, 0);
  await page.getByText("Completed", { exact: true }).first().waitFor();

  // Same signed-in browser origin, separate tab. A confirmed submission in
  // one tab must invalidate the peer's view without a reload.
  const peer = await context.newPage();
  await peer.goto(preview.url + "/en/progress/");
  const questionsMetric = peer.locator(
    '[data-runtime-metric="metricQuestions"] [data-runtime-value]',
  );
  const priorQuestionCount = await poll(
    () => questionsMetric.textContent(),
    (value) => /^\d+\/40$/u.test(value ?? ""),
    "Initial Account progress was never confirmed in the second tab.",
  );
  // The static preview stays reachable here; the Data API is unavailable.
  // A new document may show only a validated snapshot for this exact owner.
  const offlinePeer = await context.newPage();
  await offlinePeer.addInitScript(() => {
    Object.defineProperty(navigator, "onLine", { get: () => false });
  });
  await offlinePeer.route(apiUrl.origin + "/**", (route) => route.abort());
  await offlinePeer.goto(preview.url + "/en/progress/");
  await offlinePeer
    .getByText("Last confirmed progress.", { exact: true })
    .waitFor();
  assert.equal(
    await offlinePeer
      .locator('[data-runtime-metric="metricQuestions"] [data-runtime-value]')
      .textContent(),
    priorQuestionCount,
  );
  await offlinePeer.close();
  const priorPracticeCount = Number(
    sql("select count(*) from platform.practice_attempts;"),
  );
  const displayedPractice = peer.locator(
    '[data-runtime-activity-value="practiceSubmissions"]',
  );
  await poll(
    () => displayedPractice.textContent(),
    (value) => value === String(priorPracticeCount),
    "Initial Account activity did not show confirmed Practice count.",
  );

  await go(paths.boundaries);
  await workspace.waitFor();
  for (const value of [17, 18, 19, 59, 60, 61])
    await workspace
      .getByRole("checkbox", { name: String(value), exact: true })
      .check();
  await workspace.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await page
    .locator(".practice-result")
    .getByText("Đã hoàn thành lượt này.", { exact: true })
    .waitFor();
  assert.equal(
    Number(sql("select count(*) from platform.practice_attempts;")),
    priorPracticeCount + 1,
  );
  await poll(
    () => displayedPractice.textContent(),
    (value) => value === String(priorPracticeCount + 1),
    "Confirmed Practice did not update the open Account peer.",
  );

  assert.equal(
    sql(
      "select count(*) from private.operation_receipts where operation_type='SUBMIT_PRACTICE' and operation_stage='MUTATION';",
    ),
    "1",
  );

  await observePractice("Account practice note fixture");
  await reportPractice("Account fixture defect");
  assert.equal(
    Number(sql("select count(*) from platform.practice_attempts;")),
    priorPracticeCount + 3,
  );
  assert.equal(
    sql(
      "select string_agg(a.assessment_result, ',' order by a.assessment_result) " +
        "from platform.practice_attempts a join private.operation_receipts r " +
        "on r.result_reference=a.id and r.user_id=a.user_id " +
        "where r.operation_type='SUBMIT_PRACTICE' and r.operation_stage='MUTATION' " +
        "and a.completion_status='COMPLETED';",
    ),
    "NOT_ASSESSED,PASSED,SELF_ASSESSED",
  );
  const expectedAccountNote = [
    "Nguồn: tình huống minh họa (dữ liệu giả định)",
    "",
    "Hệ điều hành: Windows 11",
    "CPU: 18% (Khi mở ảnh mẫu)",
    "RAM: 6/8 GB",
    "Dung lượng trống: 72 GB",
    "",
    "Thao tác: Mở tệp ảnh mẫu",
    "Mong đợi: Ảnh hiển thị",
    "Thực tế: Account practice note fixture",
    "Giả thuyết: Chưa đủ bằng chứng",
    "Bằng chứng cần thêm: Quan sát lại với cùng ảnh mẫu",
  ].join("\n");
  const newAccountArtifacts =
    "((a.artifact_type='NOTE' and a.title='Phiếu quan sát hệ thống' " +
    `and a.practice_id='stable-practice-a' and a.content->>'text'='${expectedAccountNote.replaceAll("'", "''")}') ` +
    "or (a.artifact_type='BUG_REPORT' and a.title='Account fixture defect'))";
  assert.equal(
    sql(
      "select count(*) from platform.practice_artifacts a where " +
        newAccountArtifacts +
        ";",
    ),
    "2",
    "New Account artifacts must be confirmed in PostgreSQL, not just in the workspace.",
  );
  assert.equal(
    sql(
      "select count(*) || ':' || count(distinct r.result_reference) " +
        "from private.operation_receipts r join platform.practice_artifacts a " +
        "on r.result_reference=a.id and r.user_id=a.user_id " +
        "where r.operation_type='SAVE_ARTIFACT' and r.operation_stage='MUTATION' " +
        "and " +
        newAccountArtifacts +
        ";",
    ),
    "2:2",
    "Exactly one owner-bound receipt must acknowledge each new Account artifact.",
  );
  await poll(
    () => displayedPractice.textContent(),
    (value) => value === String(priorPracticeCount + 3),
    "Both newly confirmed Account methods should refresh the open peer.",
  );
  console.log(
    "PASS Practice all three methods use real Guest persistence and Account RPCs, with server grading, durable artifacts and peer refresh",
  );

  // The second real browser account starts empty and cannot see A's history
  // or note even though the exact same published content is available to both.
  const otherContext = await newContext(1280);
  const other = await otherContext.newPage();
  await fromRegister(other, accountB, "/en/progress/");
  const separate = isolatedClient();
  const signed = await separate.auth.signInWithPassword({
    email: accountB,
    password,
  });
  assert.equal(signed.error, null);
  const readB = await separate.schema("api").rpc("get_bootstrap", expectation);
  assert.equal(readB.error, null);
  assert.equal(readB.data.summary.activity.practiceSubmissions, 0);
  const publishedHistory = await separate
    .schema("api")
    .from("practice_history")
    .select("id");
  assert.equal(publishedHistory.error, null);
  assert.deepEqual(publishedHistory.data, []);
  const actualA = sql(
    "select id from platform.practice_artifacts order by id limit 1;",
  );
  assert.match(actualA, /^[a-f0-9-]{36}$/u);
  const crossOwner = await separate
    .schema("api")
    .rpc("get_artifact_detail", { p_artifact_id: actualA });
  assert.equal(crossOwner.error?.code, "P0001");
  assert.equal(crossOwner.error?.message, "NOT_FOUND");
  assert.equal((await separate.auth.refreshSession()).error, null);

  console.log(
    "Live registrations, import, refresh and account isolation confirmed.",
  );
  await go(paths.chapter);
  await button("Bắt đầu kiểm tra").click();
  const accountResumedId = await verifyExactDraftResume(
    "MODULE_QUIZ",
    "stable-chapter-id",
  );
  console.log(
    "PASS Quiz Guest and Account reload restore the identical owner, fixed question order and saved choices without pre-submit answers",
  );
  const quizBefore = Number(
    sql("select count(*) from platform.quiz_attempts;"),
  );
  for (let i = 0; i < 10; i++) {
    await page.locator('.quiz-option input[value="first"]').check();
    if (i < 9) await button("Câu tiếp").click();
  }
  await context.setOffline(true);
  await button("Nộp bài").click();
  const durable = await poll(
    () => browserRows(page, "pendingOperations"),
    (rows) => rows.some((row) => row.operationType === "SUBMIT_QUIZ"),
    "Account did not durably queue the offline submission",
  );
  assert.equal(
    Number(sql("select count(*) from platform.quiz_attempts;")),
    quizBefore,
  );
  const queuedId = durable.find(
    ({ operationType }) => operationType === "SUBMIT_QUIZ",
  )?.operationId;
  assert.match(queuedId, /^[a-f0-9-]{36}$/u);
  assert.equal(
    queuedId,
    accountResumedId,
    "Offline submission must reuse the restored Account attempt ID.",
  );
  await context.setOffline(false);
  await page
    .getByRole("heading", { name: "Kết quả bài kiểm tra", exact: true })
    .waitFor();
  assert.equal(
    Number(sql("select count(*) from platform.quiz_attempts;")),
    quizBefore + 1,
  );
  assert.equal(
    sql(
      "select count(*) from platform.module_quiz_passes where module_id='stable-chapter-id';",
    ),
    "1",
  );
  assert.equal(sql("select count(*) from platform.module_quiz_passes;"), "2");
  const refreshedQuestionCount = await poll(
    () => questionsMetric.textContent(),
    (value) => /^\d+\/40$/u.test(value ?? "") && value !== priorQuestionCount,
    "Committed Quiz did not invalidate the open Account peer.",
  );
  assert.ok(
    Number(refreshedQuestionCount.split("/")[0]) >
      Number(priorQuestionCount.split("/")[0]),
  );

  assert.equal(
    sql(
      "select count(*) from private.operation_receipts where operation_id='" +
        queuedId +
        "' and operation_stage='MUTATION' and operation_type='SUBMIT_QUIZ' and result_reference='" +
        queuedId +
        "';",
    ),
    "1",
  );
  await poll(
    () => browserRows(page, "pendingOperations"),
    (rows) => !rows.some(({ operationId }) => operationId === queuedId),
    "confirmed receipt failed to settle the matching local operation",
  );
  assert.ok(
    !(await page.evaluate(() => JSON.stringify(localStorage))).includes(
      sentinel,
    ),
  );

  // A second real Auth session must see the same authoritative module
  // state. A chapter pass on its own does not complete the other lessons.
  const accountReadback = isolatedClient();
  const signedA = await accountReadback.auth.signInWithPassword({
    email: accountA,
    password,
  });
  assert.equal(signedA.error, null);
  const readChapter = () =>
    accountReadback.schema("api").rpc("get_progress_summary", {
      ...expectation,
      p_scope_type: "MODULE",
      p_scope_id: "stable-chapter-id",
    });
  const chapterBefore = await readChapter();
  assert.equal(chapterBefore.error, null);
  assert.equal(chapterBefore.data.learning.passedModuleQuizzes, 1);
  assert.equal(chapterBefore.data.learning.completedModules, 0);
  assert.equal(chapterBefore.data.learning.completedLessons, 1);
  assert.equal((await go(paths.secondLesson))?.status(), 200);
  await page.locator("[data-canonical-lesson-quiz]").scrollIntoViewIfNeeded();
  await button("Bắt đầu kiểm tra").click();
  await answer(5);
  const chapterAfter = await poll(
    readChapter,
    (result) => result.data?.learning.completedModules === 1,
    "A second real Account session did not see the authoritative Chapter completion.",
  );
  assert.equal(chapterAfter.data.learning.completedLessons, 2);
  assert.equal(chapterAfter.data.learning.passedModuleQuizzes, 1);
  console.log(
    "PASS exact Account Chapter pass is insufficient until all eligible lessons complete; a second real Auth session sees completion",
  );

  // QW-14: an exact link recovers the fixed, current owner's assignment and
  // confirmed snapshot, never another account's or a fresh sampled quiz.
  await go("/quizzes/workspace/?lesson=stable-first&mode=RANDOM");
  await count.check();
  await button("Bắt đầu ôn tập").click();
  await page.locator(".quiz-question-header").waitFor();
  const customUrl = new URL(page.url());
  const customAttempt = customUrl.searchParams.get("attempt");
  assert.match(customAttempt, /^[a-f0-9-]{36}$/u);
  assert.equal(customUrl.pathname, "/quizzes/workspace/");
  const assignment = async () =>
    (await browserRows(page, "quizDrafts")).find(
      (d) => d.attemptId === customAttempt,
    );
  const before = await assignment();
  assert.equal(before.questions.length, 5);
  await page.reload();
  await page.locator(".quiz-question-header").waitFor();
  assert.deepEqual(await assignment(), before);
  await answer(5);
  await page.reload();
  await page.locator(".quiz-feedback").waitFor();
  assert.equal(page.url(), customUrl.href);
  assert.equal(await page.locator(".quiz-option input:enabled").count(), 0);
  await other.goto(customUrl.href);
  await other.getByText(/Không thể mở lượt ôn tập này/).waitFor();
  assert.equal(await other.locator(".quiz-question-header").count(), 0);
  assert.equal((await browserRows(other, "quizDrafts")).length, 0);
  assert.equal(
    sql(
      "select count(*) from platform.quiz_attempts where id='" +
        customAttempt +
        "';",
    ),
    "1",
  );
  console.log(
    "PASS QW exact account reload, submit, confirmed review and cross-account denial.",
  );
  await go(paths.secondLesson);
  // A deleted UID's previously valid local test session cannot keep reading
  // or apply a write. Never print a session or a key from the test stack.
  const removed = signed.data.user.id;
  assert.match(removed, /^[a-f0-9-]{36}$/u);
  sql("delete from auth.users where id='" + removed + "';");
  const signedRoutes = separate.schema("api");
  for (const result of [
    await signedRoutes.rpc("get_bootstrap", expectation),
    await signedRoutes.rpc("open_lesson", {
      ...expectation,
      p_lesson_id: "stable-first",
      p_operation_id: randomUUID(),
    }),
  ]) {
    assert.equal(result.error?.code, "P0001");
    assert.equal(result.error?.message, "UNAUTHENTICATED");
  }

  await button("Tài khoản").click();
  await button("Đăng xuất").click();
  await page.waitForURL(preview.url + "/");
  // Signed-out links live inside the account popup, not the page header.
  for (const [view, label] of [
    [page, "Đăng nhập"],
    [peer, "Sign in"],
  ]) {
    const account = view.locator("#site-account");
    if (!(await account.isVisible()))
      await view.locator(".account-dropdown > [data-dropdown-trigger]").click();
    await account.getByRole("link", { name: label, exact: true }).waitFor();
  }
  assert.equal((await browserRows(page, "accountCache")).length, 0);
  assert.equal((await browserRows(page, "pendingOperations")).length, 0);

  const grantsBefore = sql("select count(*) from private.user_import_state;");
  await go("/en/login/?returnTo=" + encodeURIComponent(paths.enLesson));
  await page.locator("#auth-email").fill(accountA);
  await page.locator("#auth-password").fill(password);
  await page.locator("[data-auth-submit]").click();
  await page.waitForURL(preview.url + paths.enLesson);
  await page.getByText("Completed", { exact: true }).first().waitFor();
  assert.equal(
    sql("select count(*) from private.user_import_state;"),
    grantsBefore,
  );
  assert.deepEqual(errors, []);
  await otherContext.close();
  await context.close();
  await runGuestImportBoundaries({
    newContext,
    origin: preview.url,
    browserRows,
    sql,
    emailSuffix: suffix,
    password,
  });
  await runQuizDbRuntimeJourney({
    fixture,
    newContext,
    currentDbDigest: published.state.contentDigest,
    currentDbCount: published.questionCount,
    email: accountA,
    password,
  });
  console.log(
    "PASS exact native fixture: browser → real local Supabase Auth and PostgREST → PostgreSQL; Guest grading and Practice, registration import, isolated Accounts, offline queued Quiz, receipt protection and deleted UID denial.",
  );
} finally {
  await browser?.close();
  preview?.server.kill();
  await fixture.dispose();
}
