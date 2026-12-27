import assert from "node:assert/strict";
import { test } from "node:test";
import { decisionTableBuilderConfig } from "../src/features/learning/interactive/decision-table-builder/decisionTableConfig.ts";
import {
  CASE_IDS,
  FULL_RULES,
  REDUCED_RULES,
  SLOT_IDS,
  TUPLES,
  checkedTuples,
  coverage,
  duplicates,
  fullVisible,
  initialState,
  missingTuples,
  reducedVisible,
  reduceBuilder,
  resultFor,
  ruleFor,
  starterSuite,
  tupleOf,
  type BuilderAction,
  type BuilderState,
  type CaseId,
  type Fee,
  type SlotId,
  type Tuple,
} from "../src/features/learning/interactive/decision-table-builder/decisionTableModel.ts";

const apply = (s: BuilderState, ...actions: BuilderAction[]) =>
  actions.reduce(reduceBuilder, s);
const enterSlot = (state: BuilderState, slot: SlotId, tuple: Tuple, fee: Fee) =>
  apply(
    state,
    {
      type: "slot-bit",
      slot,
      condition: "member",
      value: tuple === "TT" || tuple === "TF" ? "T" : "F",
    },
    {
      type: "slot-bit",
      slot,
      condition: "threshold",
      value: tuple === "TT" || tuple === "FT" ? "T" : "F",
    },
    { type: "slot-prediction", slot, value: fee },
  );
const checkTarget = (state: BuilderState, slot: SlotId) =>
  apply(
    state.targets.includes(slot)
      ? state
      : apply(state, { type: "target-toggle", slot }),
    { type: "check-slots" },
  );
const bReady = (state: BuilderState) =>
  apply(
    state,
    { type: "first-select", choice: "keep" },
    { type: "first-check" },
    { type: "second-select", choice: "same" },
    { type: "second-check" },
  );
const cReady = () => bReady(apply(initialState(), { type: "reveal" }));
const add = (s: BuilderState, id: CaseId, wrong = false) => {
  const r = resultFor(id);
  return apply(
    s,
    { type: "case-data", data: id },
    {
      type: "case-rule",
      rule: wrong ? (r.full === "R4" ? "R1" : "R4") : r.full,
    },
    { type: "case-fee", fee: wrong ? (r.fee === 0 ? 30 : 0) : r.fee },
    { type: "case-add" },
  );
};

test("B02 admission is strictly bounded to one named fixture", () => {
  const good = { title: " Bảng quyết định ", model: "b02" };
  assert.deepEqual(decisionTableBuilderConfig.parse(good), {
    title: "Bảng quyết định",
    model: "b02",
  });
  for (const patch of [
    { title: " " },
    { title: "x".repeat(121) },
    { model: "other" },
    { model: undefined },
    { threshold: 500 },
    { rows: [] },
    { answers: ["R1"] },
    { evaluator: "true" },
    { script: "javascript:foo()" },
  ])
    assert.equal(
      decisionTableBuilderConfig.safeParse({ ...good, ...patch }).success,
      false,
    );
});

test("canonical rule identities, fee and reduced groups agree with the four fixed data records", () => {
  assert.deepEqual(
    TUPLES.map((t) => ruleFor(t)),
    [
      { tuple: "TT", full: "R1", reduced: "M", fee: 0 },
      { tuple: "TF", full: "R2", reduced: "M", fee: 0 },
      { tuple: "FT", full: "R3", reduced: "H", fee: 0 },
      { tuple: "FF", full: "R4", reduced: "L", fee: 30 },
    ],
  );
  assert.deepEqual(
    CASE_IDS.map((id) => resultFor(id)),
    (["TT", "FT", "FF", "TF"] as const).map(ruleFor),
  );
  assert.equal(tupleOf("T", null), null);
  assert.equal(tupleOf(null, "T"), null);
});

test("classification requires a committed pair but not a correct pair; edit clears only its feedback", () => {
  let s = apply(initialState(), { type: "class-check" });
  assert.equal(s.classificationResult, "count");
  assert.equal(s.scaffold, false);
  s = apply(
    s,
    { type: "class-toggle", choice: "output" },
    { type: "class-toggle", choice: "member" },
    { type: "class-check" },
  );
  assert.equal(s.classificationResult, "output");
  assert.equal(s.scaffold, true);
  s = enterSlot(s, 0, "TT", 0);
  s = apply(
    s,
    { type: "class-toggle", choice: "output" },
    { type: "class-toggle", choice: "threshold" },
    { type: "class-check" },
  );
  assert.equal(s.classificationResult, "correct");
  assert.equal(s.slots[0]?.prediction, 0);
  s = apply(s, { type: "class-toggle", choice: "threshold" });
  assert.equal(s.classificationResult, null);
  assert.equal(s.scaffold, true);
});

test("a check commits only selected complete slots; missing predictions and unchecked drafts stay different", () => {
  let s = enterSlot(initialState(), 0, "FF", 0);
  s = enterSlot(s, 1, "TF", 0);
  s = apply(
    s,
    { type: "slot-bit", slot: 2, condition: "member", value: "F" },
    { type: "slot-bit", slot: 2, condition: "threshold", value: "T" },
    { type: "target-toggle", slot: 0 },
    { type: "target-toggle", slot: 2 },
    { type: "target-toggle", slot: 3 },
    { type: "check-slots" },
  );
  assert.deepEqual(s.slots[0]?.checked, { tuple: "FF", prediction: 0 });
  assert.equal(s.slots[1]?.checked, null);
  assert.equal(s.slots[2]?.needed, "prediction");
  assert.equal(s.slots[3]?.needed, "conditions");
  assert.deepEqual(checkedTuples(s), ["FF"]);
  assert.equal(fullVisible(s), false);
  assert.deepEqual(missingTuples(s), ["TT"]);
});

test("duplicate checked tuples, repeated checks and contradictory predictions never inflate unique count", () => {
  let s = enterSlot(initialState(), 0, "FF", 0);
  s = enterSlot(s, 1, "FF", 30);
  s = apply(
    s,
    { type: "target-toggle", slot: 0 },
    { type: "target-toggle", slot: 1 },
    { type: "check-slots" },
    { type: "check-slots" },
  );
  assert.deepEqual(checkedTuples(s), ["FF"]);
  assert.deepEqual(duplicates(s), [
    { tuple: "FF", slots: [0, 1], conflict: true },
  ]);
  assert.equal(fullVisible(s), false);
});

test("all four wrong predictions still entitle a canonical view; edits invalidate only changed snapshots and suspend dependents", () => {
  let s = initialState();
  SLOT_IDS.forEach((slot) => {
    const tuple = TUPLES[slot];
    s = enterSlot(s, slot, tuple, ruleFor(tuple).fee === 0 ? 30 : 0);
    s = apply(s, { type: "target-toggle", slot });
  });
  assert.equal(fullVisible(s), false);
  s = apply(s, { type: "check-slots" });
  assert.equal(checkedTuples(s).length, 4);
  assert.equal(fullVisible(s), true);
  assert.ok(
    s.slots.every(
      (x) => x.checked && x.checked.prediction !== ruleFor(x.checked.tuple).fee,
    ),
  );
  s = bReady(s);
  s = add(s, "case-1");
  assert.equal(reducedVisible(s), true);
  s = apply(s, { type: "slot-prediction", slot: 0, value: 0 });
  assert.equal(s.slots[0]?.checked, null);
  assert.equal(checkedTuples(s).length, 3);
  assert.equal(fullVisible(s), false);
  assert.equal(reducedVisible(s), false);
  assert.equal(s.cases.length, 1);
  assert.equal(apply(s, { type: "case-clear" }), s);
  s = apply(s, { type: "check-slots" });
  assert.equal(reducedVisible(s), true);
  assert.equal(s.cases.length, 1);
});

test("explicit reveal grants view only, never marks even a filled slot checked", () => {
  let s = enterSlot(initialState(), 0, "TF", 30);
  s = apply(s, { type: "reveal" });
  assert.equal(fullVisible(s), true);
  assert.deepEqual(checkedTuples(s), []);
  s = checkTarget(s, 0);
  s = apply(s, { type: "slot-prediction", slot: 0, value: 0 });
  assert.deepEqual(checkedTuples(s), []);
  assert.equal(fullVisible(s), true);
});

test("B requires two separate current committed comparisons irrespective of correctness", () => {
  let s = apply(
    initialState(),
    { type: "first-select", choice: "merge" },
    { type: "first-check" },
  );
  assert.equal(s.first, null);
  s = apply(
    s,
    { type: "reveal" },
    { type: "second-select", choice: "same" },
    { type: "second-check" },
  );
  assert.equal(s.second, null);
  s = apply(
    s,
    { type: "first-select", choice: "exclude" },
    { type: "first-check" },
  );
  assert.equal(reducedVisible(s), false);
  s = apply(s, { type: "second-select", choice: "same" });
  assert.equal(reducedVisible(s), false);
  s = apply(s, { type: "second-check" });
  assert.equal(reducedVisible(s), true);
  s = apply(s, { type: "second-select", choice: "different" });
  assert.equal(reducedVisible(s), false);
  s = apply(s, { type: "second-check" });
  assert.equal(reducedVisible(s), true);
});

test("C requires a real complete commit, counts true model outcomes and preserves first record on duplicate", () => {
  let s = cReady();
  assert.deepEqual(coverage(s.cases), { full: [], reduced: [] });
  s = apply(s, { type: "case-data", data: "case-1" }, { type: "case-add" });
  assert.equal(s.missingCaseInput, true);
  assert.equal(s.cases.length, 0);
  s = add(s, "case-1", true);
  const prior = s.cases[0];
  assert.deepEqual(prior, { data: "case-1", rule: "R4", fee: 30 });
  assert.deepEqual(coverage(s.cases), { full: ["R1"], reduced: ["M"] });
  s = add(s, "case-1");
  assert.equal(s.cases.length, 1);
  assert.equal(s.cases[0], prior);
  assert.equal(s.attempt?.duplicate, true);
  assert.deepEqual(coverage(s.cases), { full: ["R1"], reduced: ["M"] });
});

test("the same three starter cases meet different criteria, C2 opens intentionally and expires after suite change", () => {
  let s = cReady();
  for (const id of ["case-1", "case-2", "case-3"] as const)
    s = add(s, id, true);
  assert.deepEqual(coverage(s.cases), {
    full: ["R1", "R3", "R4"],
    reduced: ["M", "H", "L"],
  });
  assert.equal(starterSuite(s.cases), true);
  assert.equal(s.c2, false);
  s = apply(s, { type: "c2-toggle" });
  assert.equal(s.c2, true);
  s = add(s, "case-3");
  assert.equal(s.c2, true);
  s = add(s, "case-4");
  assert.equal(s.attempt?.coveredReduced, true);
  assert.equal(s.attempt?.coveredFull, false);
  assert.equal(s.c2, false);
  assert.equal(starterSuite(s.cases), false);
  assert.deepEqual(coverage(s.cases), {
    full: [...FULL_RULES],
    reduced: [...REDUCED_RULES],
  });
  s = apply(s, { type: "case-remove", data: "case-1" });
  assert.deepEqual(coverage(s.cases), {
    full: ["R2", "R3", "R4"],
    reduced: ["M", "H", "L"],
  });
  assert.equal(apply(s, { type: "c2-toggle" }), s);
});

test("all sixteen suite subsets, repeated membership, removal, and one fixed worked supplement", () => {
  let count = 0;
  for (let mask = 0; mask < 16; mask++) {
    let s = cReady();
    const ids = CASE_IDS.filter((_, i) => Boolean(mask & (1 << i)));
    for (const id of ids) s = add(s, id);
    const before = coverage(s.cases);
    assert.equal(before.full.length, ids.length);
    assert.equal(
      before.reduced.length,
      new Set(ids.map((id) => resultFor(id).reduced)).size,
    );
    for (const id of ids)
      assert.deepEqual(coverage(add(s, id, true).cases), before);
    if (starterSuite(s.cases)) count++;
    for (const id of ids) s = apply(s, { type: "case-remove", data: id });
    assert.deepEqual(coverage(s.cases), { full: [], reduced: [] });
  }
  assert.equal(count, 1);
});

test("C clear preserves A and B, broad reset and independent model instances start blank", () => {
  let s = cReady();
  s = add(s, "case-2");
  s = apply(s, { type: "case-clear" });
  assert.equal(reducedVisible(s), true);
  assert.deepEqual(s.cases, []);
  assert.deepEqual(s.draft, { data: null, rule: null, fee: null });
  const second = initialState();
  s = apply(s, { type: "reset" });
  assert.deepEqual(s, second);
  assert.notEqual(s.slots, second.slots);
});
