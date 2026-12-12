import assert from "node:assert/strict";
import test from "node:test";
import { checkQuantity } from "../src/labs/checkQuantity.ts";

test("models both inclusive endpoints and their immediate neighbors", () => {
  assert.deepEqual(["0", "1", "5", "6"].map(checkQuantity), [
    "rejected",
    "accepted",
    "accepted",
    "rejected",
  ]);
});
test("distinguishes malformed input from a valid out-of-range integer", () => {
  assert.equal(checkQuantity(" -1 "), "rejected");
  assert.equal(checkQuantity(" +3 "), "accepted");
  for (const value of [
    "",
    "2.5",
    "2e0",
    "1 2",
    "Infinity",
    "9007199254740993",
  ]) {
    assert.equal(checkQuantity(value), "invalid");
  }
});
