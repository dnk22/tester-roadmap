import assert from "node:assert/strict";
import test from "node:test";
import {
  findSelectMatch,
  selectPlacement,
} from "../src/components/ui/selectBehavior.ts";

const options = [
  { value: "", label: "Tất cả" },
  { value: "disabled", label: "Điều kiện", disabled: true },
  { value: "one", label: "Định nghĩa" },
  { value: "two", label: "Dấu hiệu" },
];

test("Select typeahead resolves Vietnamese accents, disabled choices, empty string and wrapping", () => {
  assert.equal(findSelectMatch(options, "di", "", true, "vi"), "one");
  assert.equal(findSelectMatch(options, "d", "one", true, "vi"), "two");
  assert.equal(findSelectMatch(options, "d", "two", true, "vi"), "one");
  assert.equal(findSelectMatch(options, "t", "two", true, "vi"), "");
  assert.equal(
    findSelectMatch(options, "unknown", "one", true, "vi"),
    undefined,
  );
});

test("Select geometry opens down, flips up, and clamps if narrow or short", () => {
  const view = { left: 8, right: 312, top: 8, bottom: 600 };
  const trigger = { left: 16, right: 290, top: 100, bottom: 144 };
  assert.deepEqual(selectPlacement(trigger, view, 170, 352), {
    left: 16,
    width: 274,
    top: 150,
    height: 170,
  });
  assert.deepEqual(
    selectPlacement({ ...trigger, top: 500, bottom: 544 }, view, 400, 352),
    { left: 16, width: 274, top: 142, height: 352 },
  );
  assert.deepEqual(
    selectPlacement(
      { left: -6, right: 400, top: 275, bottom: 319 },
      view,
      500,
      352,
    ),
    { left: 8, width: 304, top: 325, height: 275 },
  );
});
