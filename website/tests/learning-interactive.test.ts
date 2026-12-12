import assert from "node:assert/strict";
import { test } from "node:test";
import { admitInteractiveBlock } from "../src/features/learning/interactive/interactiveRegistry.ts";
import { moveStep } from "../src/features/learning/interactive/step-flow/stepFlow.ts";
import {
  isSupportedDemand,
  memoryBalance,
} from "../src/features/learning/interactive/range-simulator/rangeSimulator.ts";
import {
  englishFlow,
  memoryA,
  memoryB,
  vietnameseFlow,
} from "./fixtures/learning/interactiveExamples.ts";

const pathname = "/learn/fixture/";
const admit = (item: unknown) =>
  admitInteractiveBlock(item, new Set(), pathname);

test("the two v1 definitions dispatch with strictly typed configuration", () => {
  const flow = admit(vietnameseFlow);
  assert.equal(flow.engineKey, "step-flow");
  assert.equal(flow.config.steps.length, 3);
  assert.equal(flow.config.steps[0]?.title, "Chuẩn bị dữ liệu");

  const memory = admit(memoryA);
  assert.equal(memory.engineKey, "range-simulator");
  assert.equal(memory.config.capacityGiB, 8);
  assert.equal(memory.config.initialDemandGiB, 6);
});

test("rejects unsupported engine keys, versions, IDs and unexpected fields", () => {
  for (const [raw, field] of [
    [{ ...vietnameseFlow, engineKey: "third-engine" }, /engineKey/],
    [{ ...vietnameseFlow, engineVersion: 2 }, /engineVersion/],
    [{ ...memoryA, engineVersion: "1" }, /engineVersion/],
    [{ ...vietnameseFlow, id: "not/a-block" }, /id/],
    [{ ...memoryA, source: "external" }, /Unrecognized key/],
    [{ ...memoryA, config: { ...memoryA.config, unknown: true } }, /config/],
  ] as const)
    assert.throws(() => admit(raw), field);
});

test("rejects flows with too few, too many or invalid steps", () => {
  for (const steps of [
    [],
    [vietnameseFlow.config.steps[0]],
    Array(13).fill(vietnameseFlow.config.steps[0]),
    [{ title: " ", description: "Visible" }, vietnameseFlow.config.steps[1]],
    [
      { title: "Step", description: "x".repeat(641) },
      vietnameseFlow.config.steps[1],
    ],
  ]) {
    assert.throws(
      () =>
        admit({
          ...vietnameseFlow,
          config: { ...vietnameseFlow.config, steps },
        }),
      /config\.steps/,
    );
  }
});

test("simulator config permits both boundaries and rejects invalid or unteachable ranges", () => {
  for (const value of [0, memoryA.config.maxDemandGiB]) {
    assert.doesNotThrow(() =>
      admit({
        ...memoryA,
        config: { ...memoryA.config, initialDemandGiB: value },
      }),
    );
  }
  for (const patch of [
    { capacityGiB: 0 },
    { capacityGiB: 65 },
    { capacityGiB: 8.5 },
    { maxDemandGiB: 8 },
    { maxDemandGiB: 65 },
    { initialDemandGiB: -1 },
    { initialDemandGiB: 17 },
    { initialDemandGiB: 3.5 },
  ]) {
    assert.throws(
      () => admit({ ...memoryA, config: { ...memoryA.config, ...patch } }),
      /config\./,
    );
  }
});

test("block IDs are unique per lesson even across engines, not across routes", () => {
  const lessonIds = new Set<string>();
  assert.throws(() =>
    admitInteractiveBlock(
      { ...memoryA, engineVersion: 2 },
      lessonIds,
      pathname,
    ),
  );
  assert.equal(lessonIds.size, 0);
  admitInteractiveBlock(vietnameseFlow, lessonIds, pathname);
  admitInteractiveBlock(memoryA, lessonIds, pathname);
  admitInteractiveBlock(memoryB, lessonIds, pathname);
  assert.throws(
    () =>
      admitInteractiveBlock(
        { ...memoryB, id: vietnameseFlow.id },
        lessonIds,
        pathname,
      ),
    /\/learn\/fixture\/ · Duplicate interactive block ID: observation-flow/,
  );
  assert.doesNotThrow(() =>
    admitInteractiveBlock(englishFlow, new Set(), "/en/learn/fixture/"),
  );
});

test("step navigation remains ordered and bounded", () => {
  assert.deepEqual(
    [
      moveStep(0, 3, -1),
      moveStep(0, 3, 1),
      moveStep(1, 3, 1),
      moveStep(2, 3, 1),
      moveStep(2, 3, -1),
    ],
    [0, 1, 2, 2, 1],
  );
});

test("memory model gives remaining or shortage around exact capacity", () => {
  assert.deepEqual(memoryBalance(8, 0), { kind: "remaining", giB: 8 });
  assert.deepEqual(memoryBalance(8, 7), { kind: "remaining", giB: 1 });
  assert.deepEqual(memoryBalance(8, 8), { kind: "remaining", giB: 0 });
  assert.deepEqual(memoryBalance(8, 9), { kind: "shortage", giB: 1 });
  assert.deepEqual(memoryBalance(8, 16), { kind: "shortage", giB: 8 });
  for (const value of [0, 8, 16])
    assert.equal(isSupportedDemand(value, 16), true);
  for (const value of [NaN, Infinity, -1, 16.5, 17])
    assert.equal(isSupportedDemand(value, 16), false);
});
