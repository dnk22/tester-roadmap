import assert from "node:assert/strict";
import { chromium } from "playwright";
import { exerciseRegistryAcknowledgement } from "./registryAcknowledgement.mjs";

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
  await exerciseRegistryAcknowledgement(browser, open);
  for (const scenario of [
    "safeUpgrade",
    "targetOwnerBoundary",
    "targetAuthRegistration",
    "commonRegistryPending",
    "refusesIncompatible",
    "freshAndQueue",
    "guestGradeFallback",
    "guestGradeAtomicFailure",
    "guestImportCapture",
    "guestQuizCatalogFacts",
    "guestGradeDeadline",
    "accountManualRetry",
    "accountQuizTimeoutReplay",
    "accountQuizInvalidReceipt",
    "accountQuizTerminal",
    "accountQuizRetryAfter",
    "guestAssignmentFromWholeBank",
    "guestPracticeRetention",
    "guestPracticeRollback",
    "accountPracticeRetry",
    "accountWrongPracticeSelection",
    "accountPracticeQueueCap",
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
  for (const sameOwner of [true, false]) {
    const context = await browser.newContext();
    const first = await open(context);
    const second = await open(context);
    const draft = await first.evaluate(() =>
      window.testerlabV2.seedGuestPracticeRace(),
    );
    if (sameOwner) {
      const results = await Promise.all([
        first.evaluate(
          (input) => window.testerlabV2.raceGuestPractice(input),
          draft,
        ),
        second.evaluate(
          (input) => window.testerlabV2.raceGuestPractice(input),
          draft,
        ),
      ]);
      assert.deepEqual(results.map((item) => item.value?.kind).sort(), [
        "ALREADY_PROCESSED",
        "COMMITTED",
      ]);
    } else {
      await second.evaluate(() => window.testerlabV2.moveGuestGeneration());
      const response = await first.evaluate(
        (input) => window.testerlabV2.raceGuestPractice(input),
        draft,
      );
      assert.deepEqual(response, { ok: false, reason: "CANCELLED" });
    }
    assert.equal(
      await first.evaluate(
        (committed) => window.testerlabV2.verifyGuestPracticeRace(committed),
        sameOwner,
      ),
      true,
    );
    console.log(
      sameOwner
        ? "PASS simultaneous Guest Practice in two tabs writes exactly once"
        : "PASS Guest Practice cannot write after owner generation changes",
    );
    await context.close();
  }
  for (const sameOwner of [true, false]) {
    const context = await browser.newContext();
    const first = await open(context);
    const second = await open(context);
    await first.evaluate(() => window.testerlabV2.seedPracticeRace());
    const pending = first.evaluate(() =>
      window.testerlabV2.holdPracticeAccountReply(),
    );
    await first.waitForFunction(() => window.testerlabV2.practiceReplyReady());
    const peer = await second.evaluate(() =>
      window.testerlabV2.holdPracticeAccountReply(),
    );
    assert.deepEqual(peer, { ok: true, value: "IDLE" });
    if (sameOwner)
      await second.evaluate(() =>
        window.testerlabV2.replaceDuringPracticeReply(),
      );
    else
      await second.evaluate(() => window.testerlabV2.moveAccountGeneration());
    await first.evaluate(() => window.testerlabV2.releasePracticeReply());
    const result = await pending;
    if (sameOwner) assert.ok(result.ok && result.value.kind === "CONFIRMED");
    else assert.deepEqual(result, { ok: false, reason: "CANCELLED" });
    assert.equal(
      await second.evaluate(
        (commit) => window.testerlabV2.verifyPracticeReply(commit),
        sameOwner,
      ),
      true,
    );
    console.log(
      sameOwner
        ? "PASS one Practice sender across tabs; preserves newer draft and unrelated cache"
        : "PASS previous Practice owner generation cannot clear newer queue/draft or cache",
    );
    await context.close();
  }
  {
    const context = await browser.newContext();
    const first = await open(context);
    const second = await open(context);
    await first.evaluate(() => window.testerlabV2.seedGuestQuizRace());
    const one = first.evaluate(() => window.testerlabV2.raceGuestGrade());
    const two = second.evaluate(() => window.testerlabV2.raceGuestGrade());
    await Promise.all(
      [first, second].map((page) =>
        page.waitForFunction(() => window.testerlabV2.quizGradeReady()),
      ),
    );
    await Promise.all(
      [first, second].map((page) =>
        page.evaluate(() => window.testerlabV2.releaseQuizGrade()),
      ),
    );
    const outcomes = await Promise.all([one, two]);
    assert.deepEqual(outcomes.map((x) => x.ok && x.value.kind).sort(), [
      "ALREADY_PROCESSED",
      "COMMITTED",
    ]);
    const accepted = outcomes.find((x) => x.ok && x.value.kind === "COMMITTED");
    assert.equal(
      accepted.value.history.answers[0].questionSnapshot.content,
      "  Original EN ",
    );
    const replay = await second.evaluate(() =>
      window.testerlabV2.guestReplayAfterPrune(),
    );
    assert.equal(replay.value.kind, "ALREADY_PROCESSED");
    console.log(
      "PASS simultaneous Guest grade across two tabs, exactly one write, replay after prune",
    );
    await context.close();
  }
  {
    const context = await browser.newContext();
    const first = await open(context);
    const second = await open(context);
    await first.evaluate(() => window.testerlabV2.seedGuestQuizRace(33));
    const late = first.evaluate(() => window.testerlabV2.raceGuestGrade(33));
    await first.waitForFunction(() => window.testerlabV2.quizGradeReady());
    await second.evaluate(() => window.testerlabV2.moveGuestGeneration());
    await first.evaluate(() => window.testerlabV2.releaseQuizGrade());
    assert.deepEqual(await late, { ok: false, reason: "CANCELLED" });
    assert.equal(
      await second.evaluate(() => window.testerlabV2.verifyNoLateGuestGrade()),
      true,
    );
    console.log(
      "PASS late Guest grade after owner generation change writes nothing",
    );
    await context.close();
  }
  {
    const context = await browser.newContext();
    const first = await open(context);
    const second = await open(context);
    await first.evaluate(() => window.testerlabV2.seedAccountQuizRace());
    const pending = first.evaluate(() =>
      window.testerlabV2.raceAccountConfirm(),
    );
    await first.waitForFunction(() => window.testerlabV2.accountConfirmReady());
    const skipped = await second.evaluate(() =>
      window.testerlabV2.raceAccountConfirm(),
    );
    assert.deepEqual(skipped, { ok: true, value: "IDLE" });
    await second.evaluate(() => window.testerlabV2.replaceAccountQuizDraft());
    await first.evaluate(() => window.testerlabV2.releaseAccountQuiz());
    const confirmed = await pending;
    assert.equal(confirmed.ok && confirmed.value.kind, "CONFIRMED");
    assert.equal(confirmed.value.result.status, "ALREADY_PROCESSED");
    assert.equal(
      await second.evaluate(() => window.testerlabV2.verifyAccountRace()),
      true,
    );
    console.log(
      "PASS one Account dispatcher across tabs; newer draft and unrelated caches survive",
    );
    await context.close();
  }
  {
    const context = await browser.newContext();
    const first = await open(context);
    const second = await open(context);
    await first.evaluate(() => window.testerlabV2.seedAccountQuizRace());
    const pending = first.evaluate(() =>
      window.testerlabV2.raceAccountConfirm(),
    );
    await first.waitForFunction(() => window.testerlabV2.accountConfirmReady());
    await second.evaluate(() => window.testerlabV2.moveAccountGeneration());
    await first.evaluate(() => window.testerlabV2.releaseAccountQuiz());
    assert.deepEqual(await pending, { ok: false, reason: "CANCELLED" });
    assert.equal(
      await second.evaluate(() => window.testerlabV2.verifyAccountGeneration()),
      true,
    );
    console.log(
      "PASS late Account confirmation after re-entering same UID cannot clear queue or cache",
    );
    await context.close();
  }
  {
    const context = await browser.newContext();
    const first = await open(context);
    const second = await open(context);
    await first.evaluate(() => window.testerlabV2.seedGuestQuizRace(51));
    const old = first.evaluate(() => window.testerlabV2.raceGuestGrade(51));
    await first.waitForFunction(() => window.testerlabV2.quizGradeReady());
    await second.evaluate(() =>
      window.testerlabV2.guestAssignmentFromWholeBank(51),
    );
    await first.evaluate(() => window.testerlabV2.releaseQuizGrade());
    assert.deepEqual(await old, { ok: false, reason: "OPERATION_CONFLICT" });
    assert.equal(
      await second.evaluate(() => window.testerlabV2.verifyGuestRestart()),
      true,
    );
    console.log(
      "PASS explicit Guest restart replaces only the expected draft; late original grade writes nothing",
    );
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
