import assert from "node:assert/strict";
import test from "node:test";
import { catalogCountChoices as choices } from "../src/features/quiz/catalog/catalogOptions.ts";

test("quiz setup never treats unknown or zero availability as a valid ALL", () => {
  for (const eligible of [undefined, 0, -1, NaN, 1.5])
    assert.deepEqual(choices(eligible, "RANDOM"), {
      marks: [],
      selected: undefined,
      total: undefined,
    });
});

test("quiz setup defaults, retains, falls back without reviving a hidden count and caps ALL", () => {
  assert.equal(choices(10, "RANDOM").selected, 10);
  assert.deepEqual(choices(8, "RANDOM"), {
    marks: [5, "ALL"],
    selected: "ALL",
    total: 8,
  });
  assert.equal(choices(24, "INCORRECT", 20).total, 20);
  const next = choices(48, "BOOKMARKED", 50);
  assert.equal(next.selected, "ALL");
  assert.equal(choices(80, "UNANSWERED", next.selected).total, 80);
  assert.deepEqual(choices(201, "ALL", 5), {
    marks: ["ALL"],
    selected: "ALL",
    total: 200,
  });
});
