import assert from "node:assert/strict";
import { captureDocumentRect } from "./preview.mjs";
import { decisionReasonKey } from "./inspect.mjs";

export const isDecisionKind = (kind) =>
  kind === "ScenarioChoice" || kind === "ArtifactInspector";

const button = (active, action) =>
  active.locator('button[data-decision-action="' + action + '"]');
const control = (active, type, value) =>
  active.locator('input[type="' + type + '"][value="' + value + '"]');
const focusedPrompt = (active) =>
  active.locator(
    ":is([data-decision-prompt], .interactive-caption [tabindex]):focus",
  );

async function use(locator, mobile, key = "Space") {
  if (mobile) await locator.tap();
  else {
    await locator.focus();
    assert.ok(
      await locator.evaluate((element) => element === document.activeElement),
    );
    await locator.press(key);
  }
}

async function noAnswer(root) {
  assert.equal(
    (await root.locator("[data-decision-feedback]").innerText()).trim(),
    "",
  );
  assert.equal(
    await root.locator("[data-decision-inline-feedback]").count(),
    0,
  );
  await checkExcerptLinks(root, "selected");
}

async function checkExcerptLinks(root, state) {
  assert.deepEqual(
    await root
      .evaluate((node, state) => {
        const checks = Array.from(
          node.querySelectorAll('input[type="checkbox"]'),
        );
        const linked = checks.flatMap((input) =>
          (input.getAttribute("aria-describedby") ?? "")
            .split(" ")
            .filter(Boolean)
            .map((id) => ({ id, checked: input.checked })),
        );
        const highlights = Array.from(
          node.querySelectorAll("[data-inspection-highlight]"),
        );
        return {
          linked: linked.map(({ id }) => id).sort(),
          highlighted: highlights.map(({ id }) => id).sort(),
          anyUnchecked: linked.some(({ checked }) => !checked),
          anyWrongState: highlights.some(
            (part) => part.dataset.inspectionHighlight !== state,
          ),
          anyOutsideOriginal: highlights.some(
            (part) => !part.closest("[data-inspection-original]"),
          ),
        };
      }, state)
      .then(({ linked, highlighted, ...mismatches }) => [
        linked.join(" ") === highlighted.join(" "),
        Object.values(mismatches).some(Boolean),
      ]),
    [true, false],
    "Evidence styles/links aren't limited to the exact selected, inline excerpts.",
  );
}

async function visibleReasons(container) {
  const reasons = await container.locator("[data-decision-reason]").all();
  assert.ok(reasons.length > 0, "No learner rationale was rendered.");
  return Promise.all(
    reasons.map(async (reason) => {
      assert.ok(
        await reason.isVisible(),
        "A listed rationale is not learner-visible.",
      );
      const text = decisionReasonKey(await reason.innerText());
      assert.ok(text, "Committed rationale is empty or placeholder text.");
      return text;
    }),
  );
}

async function feedback(root) {
  await checkExcerptLinks(root, "confirmed");
  const reasons = await visibleReasons(root);
  assert.ok(await root.getByRole("status").last().isVisible());
  return reasons.join("\n");
}

const take = (card, file, options) =>
  captureDocumentRect(card.page(), card, file, options);

export async function checkDecisionDefault(card, first) {
  const active = card.locator("[data-decision-active]");
  await active.waitFor();
  assert.equal(await active.getAttribute("data-decision-step"), first);
  assert.equal(await active.locator("input:checked").count(), 0);
  await noAnswer(active);
  assert.equal(
    await button(active, "confirm").getAttribute("aria-disabled"),
    "true",
  );
  return active;
}

async function openStaticStep(step) {
  for (const wrapper of await step.locator("xpath=ancestor::details").all()) {
    if ((await wrapper.getAttribute("open")) === null)
      await use(wrapper.locator(":scope > summary"), false, "Enter");
  }
  assert.ok(await step.isVisible(), "No-script evidence could not be opened.");
}

async function checkStatic(step, index, stem) {
  await openStaticStep(step);
  const checks = step.locator("details[data-decision-self-check]");
  assert.ok(await checks.count(), "Missing no-script self-check.");
  assert.equal(await step.locator("button,input").count(), 0);
  assert.ok(await step.locator("[data-decision-context]").isVisible());
  const expected = [];
  for (const choice of await checks.all()) {
    const inlineEvidence = choice.locator("[data-decision-evidence]");
    const selections =
      (await choice.getAttribute("data-decision-evidence")) ??
      ((await inlineEvidence.count())
        ? await inlineEvidence.getAttribute("data-decision-evidence")
        : null);
    if (selections) {
      const ids = selections.split(" ");
      assert.ok(ids.every((id) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(id)));
      expected.push(ids);
    }
  }
  const check = checks.first();
  assert.equal(await check.getAttribute("open"), null);
  const summary = check.locator(":scope > summary");
  const closedText = await check.innerText();
  await use(summary, false, "Enter");
  assert.notEqual(await check.getAttribute("open"), null);
  await visibleReasons(check);
  const expandedText = await check.innerText();
  assert.match(expandedText, /\p{L}/u);
  assert.notEqual(
    expandedText.trim(),
    closedText.trim(),
    "No-script feedback did not become visible.",
  );
  const fallbackTheme = await step.evaluate((node) =>
    node.ownerDocument.documentElement.dataset.theme === "light"
      ? "light"
      : "dark",
  );
  if ((await step.getAttribute("data-decision-mode")) === "inspect")
    assert.ok(
      await check.evaluate((node) => {
        const document = node
          .closest("[data-decision-static-step]")
          ?.querySelector("[data-decision-context]");
        return (
          document &&
          !document.contains(node) &&
          !!(
            document.compareDocumentPosition(node) &
            Node.DOCUMENT_POSITION_FOLLOWING
          )
        );
      }),
      "No-script self-check appeared before the intact evidence.",
    );
  const capture = stem
    ? await take(
        step,
        stem + "-step-" + index + "-self-check-no-js-" + fallbackTheme + ".png",
        {
          waitForFrames: false,
        },
      )
    : null;
  await use(summary, false);
  assert.equal(await check.getAttribute("open"), null);
  return { expected, capture, fallbackTheme };
}

export async function verifyDecision(item, card, fallback, { stem, mobile }) {
  const hydrated = card.locator("[data-decision-active]");
  const activation = card.locator("button[data-decision-activate]");
  await hydrated.or(activation).waitFor();
  if (await activation.isVisible()) {
    await use(activation, mobile, "Enter");
    await focusedPrompt(hydrated).waitFor();
  }
  await checkDecisionDefault(card, item.stepIds[0]);
  let active;
  const singleChoice =
    item.kind === "ScenarioChoice" && item.stepIds.length === 1;
  const staticSteps = fallback.locator("[data-decision-static-step]");
  const sameOrdinals =
    (await card.locator("details").count()) ===
    (await fallback.locator("details").count());
  assert.ok(sameOrdinals, "Hydration changed the native disclosure ordinals.");
  assert.equal(
    await card.locator("[data-decision-fallback][hidden][inert]").count(),
    1,
  );
  assert.equal(await staticSteps.count(), item.stepIds.length);
  const steps = [];

  for (const [index, id] of item.stepIds.entries()) {
    active = await checkDecisionDefault(card, id);
    const staticStep = staticSteps.nth(index);
    assert.equal(
      await staticStep.getAttribute("data-decision-static-step"),
      id,
    );
    const staticProof = await checkStatic(staticStep, index, stem);
    const before = stem
      ? await take(card, stem + "-step-" + index + "-before.png")
      : null;
    const radios = active.getByRole("radio");
    const checks = active.getByRole("checkbox");
    if (singleChoice) {
      assert.equal(await active.locator(".interactive-caption").count(), 0);
      assert.equal(
        await active
          .locator("legend [data-decision-prompt][tabindex='-1']")
          .count(),
        1,
      );
      assert.equal(
        await active.locator("button[data-decision-action]").count(),
        2,
      );
      const clear = button(active, "reset");
      assert.equal(await button(active, "retry").count(), 0);
      assert.equal(await clear.getAttribute("aria-disabled"), "true");
      const confirm = button(active, "confirm");
      await use(confirm, false, "Enter");
      await noAnswer(active);
      await use(clear, false, "Space");
      await checkDecisionDefault(card, id);
      await use(radios.first(), mobile);
      assert.equal(await clear.getAttribute("aria-disabled"), "false");
      assert.equal(await confirm.getAttribute("aria-disabled"), "false");
      await noAnswer(active);
      await use(clear, mobile, "Enter");
      active = await checkDecisionDefault(card, id);
      await focusedPrompt(active).waitFor();
    }
    let comparisonProof;
    let alternativeProof;
    let observations;
    if (await radios.count()) {
      const result = [];
      for (const choice of await radios.all()) {
        await use(choice, mobile);
        assert.equal(await choice.isChecked(), true);
        await noAnswer(active);
        await use(button(active, "confirm"), mobile, "Enter");
        result.push(await feedback(active));
        if (singleChoice) {
          assert.equal(await button(active, "reset").count(), 0);
          assert.equal(
            await button(active, "retry").getAttribute("aria-disabled"),
            "false",
          );
          assert.equal(
            await active.locator("button[data-decision-action]").count(),
            2,
          );
        }
      }
      assert.ok(
        new Set(result).size === result.length && result.length >= 2,
        "Options do not teach distinct reasons.",
      );
      observations = result.length;
      const [complete] = staticProof.expected;
      if (complete) {
        const partial = await feedback(active);
        if (stem)
          alternativeProof = await take(
            card,
            stem + "-step-" + index + "-alternative.png",
          );
        for (const value of complete) {
          const option = control(active, "checkbox", value);
          await use(option, mobile);
          assert.equal(await option.isChecked(), true);
          await noAnswer(active);
        }
        await use(button(active, "confirm"), mobile, "Enter");
        assert.notEqual(
          await feedback(active),
          partial,
          "Complete evidence did not affect feedback.",
        );
      }
    } else {
      assert.equal(item.kind, "ArtifactInspector");
      assert.ok((await checks.count()) >= 2);
      const marks = await checks.all();
      const [first, second] = marks;
      await use(first, mobile);
      assert.equal(await first.isChecked(), true);
      await noAnswer(active);
      await use(button(active, "confirm"), mobile, "Enter");
      const partial = await feedback(active);
      const adjacent = first
        .locator("xpath=ancestor::div[contains(@class, 'decision-region')][1]")
        .locator("[data-decision-inline-feedback]");
      assert.ok(
        await adjacent.isVisible(),
        "Committed excerpt rationale is not next to its literal evidence.",
      );
      assert.equal(
        await active.locator("[data-decision-inline-feedback]").count(),
        1,
      );
      await use(active.locator("[data-decision-jump]"), mobile, "Enter");
      await adjacent
        .and(active.locator("[data-decision-inline-feedback]:focus"))
        .waitFor();
      if (stem)
        alternativeProof = await take(
          card,
          stem + "-step-" + index + "-alternative.png",
        );
      const last = marks.at(-1);
      await use(button(active, "retry"), mobile, "Enter");
      active = await checkDecisionDefault(card, id);
      await first.and(active.locator("input:focus")).waitFor();
      assert.equal(await first.isChecked(), false);
      await use(last, mobile);
      await use(button(active, "confirm"), mobile, "Enter");
      await feedback(active);
      const lastReason = last
        .locator("xpath=ancestor::div[contains(@class, 'decision-region')][1]")
        .locator("[data-decision-inline-feedback]");
      assert.ok(await lastReason.isVisible());
      assert.equal(await adjacent.count(), 0);
      await use(active.locator("[data-decision-jump]"), mobile, "Enter");
      await lastReason
        .and(active.locator("[data-decision-inline-feedback]:focus"))
        .waitFor();
      for (const pair of staticProof.expected) {
        assert.equal(pair.length, 2);
        await use(button(active, "retry"), mobile, "Enter");
        active = await checkDecisionDefault(card, id);
        for (const value of [...pair].reverse()) {
          const option = control(active, "checkbox", value);
          await use(option, mobile);
          assert.equal(await option.isChecked(), true);
          await noAnswer(active);
        }
        await use(button(active, "confirm"), mobile, "Enter");
        assert.notEqual(
          await feedback(active),
          partial,
          "Selected pair did not yield scoped feedback.",
        );
      }
      if (!staticProof.expected.length) {
        await use(button(active, "retry"), mobile, "Enter");
        active = await checkDecisionDefault(card, id);
        await use(first, mobile);
        await use(second, mobile);
        assert.equal(await second.isChecked(), true);
        await noAnswer(active);
        await use(button(active, "confirm"), mobile, "Enter");
        assert.notEqual(await feedback(active), partial);
      }
      observations = staticProof.expected.length + 1;
    }

    if (stem)
      comparisonProof = await take(
        card,
        index === 0
          ? stem + "-decision-feedback.png"
          : stem + "-step-" + index + "-feedback.png",
      );
    assert.equal(
      await button(active, "retry").getAttribute("aria-disabled"),
      "false",
    );
    if (index === 0) {
      const selectedMarks = await active
        .locator('input[type="checkbox"]:checked')
        .evaluateAll((inputs) => inputs.map((input) => input.value));
      await use(button(active, "retry"), mobile, "Enter");
      active = await checkDecisionDefault(card, id);
      if (item.kind === "ScenarioChoice") {
        const first = active.getByRole("radio").first();
        await first.and(active.locator("input:focus")).waitFor();
        assert.equal(await first.isChecked(), false);
      } else if (
        selectedMarks.length &&
        !(await active.getByRole("radio").count())
      ) {
        const current = active.locator('input[type="checkbox"]:focus');
        await current.waitFor();
        assert.ok(selectedMarks.includes(await current.inputValue()));
        assert.equal(await current.isChecked(), false);
      }
      const choices = active.getByRole("radio");
      const evidence = active.getByRole("checkbox");
      const requiresChoice = (await choices.count()) > 0;
      const submit = button(active, "confirm");
      const retryEvidenceSnapshot = () =>
        active.evaluate((node) => ({
          marks: Array.from(
            node.querySelectorAll('input[type="checkbox"]:checked'),
            (mark) => ({
              value: mark.value,
              describedBy: mark.getAttribute("aria-describedby"),
            }),
          ),
          excerpts: Array.from(
            node.querySelectorAll("[data-inspection-highlight]"),
            (excerpt) => ({ id: excerpt.id, text: excerpt.textContent }),
          ),
        }));
      let retainedEvidence;
      const assertRetainedEvidence = async () => {
        if (retainedEvidence)
          assert.deepEqual(
            await retryEvidenceSnapshot(),
            retainedEvidence,
            "Retry must retain the same checked marker and literal linked excerpts.",
          );
      };
      // Status evidence is optional context, not a submitted status. Its
      // checkboxes can precede the radios in DOM order.
      if (requiresChoice && (await evidence.count()) > 0) {
        const mark = evidence.first();
        await use(mark, mobile);
        assert.equal(await mark.isChecked(), true);
        const describedBy = await mark.getAttribute("aria-describedby");
        assert.ok(describedBy);
        assert.equal(
          await active.locator('input[type="radio"]:checked').count(),
          0,
        );
        await noAnswer(active);
        retainedEvidence = await retryEvidenceSnapshot();
        assert.deepEqual(retainedEvidence.marks, [
          { value: await mark.inputValue(), describedBy },
        ]);
        assert.deepEqual(
          retainedEvidence.excerpts.map(({ id }) => id).sort(),
          describedBy.split(" ").sort(),
        );
        assert.ok(retainedEvidence.excerpts.every(({ text }) => text.trim()));
        assert.equal(await submit.getAttribute("aria-disabled"), "true");
        await use(submit, false, "Enter");
        await noAnswer(active);
        await assertRetainedEvidence();
        assert.equal(await submit.getAttribute("aria-disabled"), "true");
        assert.equal(
          await active.locator('input[type="radio"]:checked').count(),
          0,
        );
      }
      const retryControl = requiresChoice ? choices.first() : evidence.first();
      await use(retryControl, mobile);
      assert.equal(await retryControl.isChecked(), true);
      if (!requiresChoice)
        assert.ok(await retryControl.getAttribute("aria-describedby"));
      await noAnswer(active);
      await assertRetainedEvidence();
      assert.equal(await submit.getAttribute("aria-disabled"), "false");
      await use(submit, mobile, "Enter");
      await feedback(active);
      await assertRetainedEvidence();
      assert.equal(await submit.getAttribute("aria-disabled"), "true");
    }
    if (index < item.stepIds.length - 1) {
      await use(button(active, "next"), mobile, "Enter");
      await focusedPrompt(active).waitFor();
    }
    steps.push({
      id,
      observations,
      fallback: staticProof.capture,
      fallbackTheme: staticProof.fallbackTheme,
      before,
      feedback: comparisonProof ?? null,
      ...(alternativeProof ? { alternative: alternativeProof } : {}),
    });
  }
  if (singleChoice) {
    await use(button(active, "retry"), mobile, "Enter");
    active = await checkDecisionDefault(card, item.stepIds[0]);
    const first = active.getByRole("radio").first();
    await first.and(active.locator("input:focus")).waitFor();
    assert.equal(await first.isChecked(), false);
    assert.equal(
      await button(active, "reset").getAttribute("aria-disabled"),
      "true",
    );
  } else {
    await use(button(active, "reset"), mobile, "Enter");
    active = await checkDecisionDefault(card, item.stepIds[0]);
    await focusedPrompt(active).waitFor();
  }
  return { initial: item.stepIds[0], capture: steps[0]?.feedback, steps };
}
