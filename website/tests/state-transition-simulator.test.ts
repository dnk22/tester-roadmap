import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { stateTransitionSimulatorConfig } from "../src/features/learning/interactive/state-transition-simulator/stateTransitionConfig.ts";
import {
  B03_MATRIX,
  CELL_IDS,
  EDGE_IDS,
  EVENT_IDS,
  STATE_IDS,
  canCommit,
  cellId,
  createSimulation,
  predictionMatches,
  simulationReducer as reduce,
  type Acceptance,
  type Coverage,
  type EventId,
  type Simulation,
  type StateId,
} from "../src/features/learning/interactive/state-transition-simulator/stateTransitionModel.ts";

function draft(
  state: Simulation,
  event: EventId,
  destination: StateId,
  acceptance: Acceptance = "yes",
): Simulation {
  return reduce(
    reduce(reduce(state, { type: "event", event }), {
      type: "destination",
      destination,
    }),
    { type: "acceptance", acceptance },
  );
}

function attempt(
  state: Simulation,
  event: EventId,
  destination: StateId,
  acceptance: Acceptance = "yes",
): Simulation {
  const selected = draft(state, event, destination, acceptance);
  assert.equal(canCommit(selected.draft), true);
  return reduce(selected, { type: "commit", nonce: selected.nonce });
}

function count(scope: Coverage | null) {
  assert.ok(scope);
  return [scope.states.length, scope.edges.length, scope.cells.length];
}

function startSuite() {
  return reduce(createSimulation(), { type: "mode", mode: "suite" });
}

function freshCase(state: Simulation) {
  return reduce(state, { type: "new-case" });
}

function cleanAandB() {
  const a = attempt(attempt(startSuite(), "pay", "D"), "receive", "C");
  assert.deepEqual(count(a.caseCoverage), [3, 2, 2]);
  const b = attempt(freshCase(a), "cancel", "X");
  assert.deepEqual(count(b.caseCoverage), [2, 1, 1]);
  assert.deepEqual(count(b.suiteCoverage), [4, 3, 3]);
  return b;
}

const REACH: Record<StateId, readonly [EventId, StateId][]> = {
  P: [],
  D: [["pay", "D"]],
  C: [
    ["pay", "D"],
    ["receive", "C"],
  ],
  X: [["cancel", "X"]],
};

function setup(state: Simulation, from: StateId) {
  return REACH[from].reduce(
    (current, [event, to]) => attempt(current, event, to),
    freshCase(state),
  );
}

test("only the strict bounded B03 model config is admitted", () => {
  assert.deepEqual(
    stateTransitionSimulatorConfig.parse({
      title: "  Mô phỏng đơn hàng  ",
      model: "b03-order",
    }),
    { title: "Mô phỏng đơn hàng", model: "b03-order" },
  );
  for (const invalid of [
    null,
    {},
    { title: "Mô phỏng", model: "other" },
    { title: "Mô phỏng", model: "b03-order", guard: true },
    { title: "Mô phỏng", model: "b03-order", initial: "D" },
    { title: "", model: "b03-order" },
    { title: " ".repeat(8), model: "b03-order" },
    { title: "x".repeat(121), model: "b03-order" },
  ])
    assert.equal(
      stateTransitionSimulatorConfig.safeParse(invalid).success,
      false,
    );
});

test("the canonical matrix has exactly four states, three valid edges and twelve distinct cells", () => {
  assert.deepEqual([...STATE_IDS], ["P", "D", "C", "X"]);
  assert.deepEqual([...EVENT_IDS], ["pay", "cancel", "receive"]);
  const expected = {
    "P:pay": ["D", "edge-P-pay"],
    "P:cancel": ["X", "edge-P-cancel"],
    "D:receive": ["C", "edge-D-receive"],
  };
  const accepted: Record<string, string[]> = {};
  const rejected: string[] = [];
  for (const from of STATE_IDS) {
    assert.deepEqual(Object.keys(B03_MATRIX[from]), [...EVENT_IDS]);
    for (const event of EVENT_IDS) {
      const rule = B03_MATRIX[from][event];
      if (rule.kind === "accepted") {
        accepted[cellId(from, event)] = [rule.to, rule.edge];
      } else {
        assert.deepEqual(Object.keys(rule), ["kind"]);
        rejected.push(cellId(from, event));
      }
    }
  }
  assert.deepEqual(accepted, expected);
  assert.deepEqual(
    Object.values(accepted).map(([, edge]) => edge),
    EDGE_IDS,
  );
  assert.equal(rejected.length, 9);
  assert.equal(new Set(CELL_IDS).size, 12);
});

test("cold load, incomplete choices and draft edits do not observe an attempt", () => {
  const initial = createSimulation();
  assert.equal(initial.current, "P");
  assert.equal(initial.mode, "single");
  assert.equal(initial.locked, false);
  assert.deepEqual(initial.draft, {
    event: null,
    destination: null,
    acceptance: null,
  });
  assert.deepEqual(count(initial.caseCoverage), [0, 0, 0]);
  assert.equal(initial.suiteCoverage, null);
  assert.equal(initial.latest, null);
  assert.deepEqual(initial.trace, []);
  assert.equal(canCommit(initial.draft), false);
  assert.strictEqual(reduce(initial, { type: "commit", nonce: 0 }), initial);
  const partial = reduce(reduce(initial, { type: "event", event: "cancel" }), {
    type: "destination",
    destination: "C",
  });
  assert.strictEqual(
    reduce(partial, { type: "commit", nonce: partial.nonce }),
    partial,
  );
  const complete = reduce(partial, { type: "acceptance", acceptance: "no" });
  const switched = reduce(complete, { type: "mode", mode: "suite" });
  assert.deepEqual(switched.draft, complete.draft);
  assert.equal(switched.current, "P");
  assert.deepEqual(switched.trace, []);
  assert.equal(switched.latest, null);
  assert.deepEqual(count(switched.caseCoverage), [0, 0, 0]);
  assert.deepEqual(count(switched.suiteCoverage), [0, 0, 0]);
});

test("a wrong prediction does not alter a real valid transition or its coverage", () => {
  const initial = createSimulation();
  const good = attempt(initial, "pay", "D");
  const wrong = attempt(initial, "pay", "X", "no");
  const row = wrong.latest?.row;
  const normalRow = good.latest?.row;
  assert.ok(row && normalRow);
  assert.equal(row.from, "P");
  assert.equal(row.to, "D");
  assert.equal(row.event, "pay");
  assert.equal(row.edge, "edge-P-pay");
  assert.equal(row.outcome, "accepted");
  assert.equal(row.cell, "P:pay");
  assert.equal(predictionMatches(normalRow), true);
  assert.equal(predictionMatches(row), false);
  assert.deepEqual(wrong.caseCoverage, good.caseCoverage);
  assert.deepEqual(count(wrong.caseCoverage), [2, 1, 1]);
  assert.deepEqual(wrong.draft, initial.draft);
  assert.equal(wrong.locked, true);
  assert.equal(wrong.trace.length, 1);
  assert.equal(initial.current, "P");
  assert.deepEqual(count(initial.caseCoverage), [0, 0, 0]);
});

test("commit nonce cannot authorize a repeated, stale, pre-new or pre-clear action", () => {
  const pending = draft(createSimulation(), "pay", "D");
  const stale = { type: "commit", nonce: pending.nonce } as const;
  const changed = draft(pending, "cancel", "X");
  assert.strictEqual(reduce(changed, stale), changed);
  const committed = reduce(pending, stale);
  assert.strictEqual(reduce(committed, stale), committed);
  const nextCase = draft(freshCase(pending), "pay", "D");
  assert.ok(nextCase.nonce > pending.nonce);
  assert.strictEqual(reduce(nextCase, stale), nextCase);
  const cleared = draft(reduce(pending, { type: "clear-all" }), "pay", "D");
  assert.ok(cleared.nonce > pending.nonce);
  assert.strictEqual(reduce(cleared, stale), cleared);
  const realCommit = reduce(cleared, {
    type: "commit",
    nonce: cleared.nonce,
  });
  assert.equal(realCommit.trace.length, 1);
  assert.equal(realCommit.current, "D");
});

test("mode lock preserves real results and Single cannot carry a hidden aggregate", () => {
  const tried = attempt(createSimulation(), "receive", "P", "no");
  assert.equal(tried.current, "P");
  assert.equal(tried.latest?.row.edge, null);
  assert.deepEqual(count(tried.caseCoverage), [1, 0, 1]);
  assert.equal(tried.suiteCoverage, null);
  assert.strictEqual(reduce(tried, { type: "mode", mode: "suite" }), tried);
  const newCase = freshCase(tried);
  assert.equal(newCase.locked, true);
  assert.equal(newCase.mode, "single");
  assert.deepEqual(count(newCase.caseCoverage), [0, 0, 0]);
  assert.equal(newCase.suiteCoverage, null);
  assert.equal(newCase.latest, null);
  assert.deepEqual(newCase.trace, []);
  assert.strictEqual(reduce(newCase, { type: "mode", mode: "suite" }), newCase);
  const cleared = reduce(newCase, { type: "clear-all" });
  assert.equal(cleared.notice, "clear-single");
  assert.equal(cleared.locked, false);
  assert.equal(cleared.suiteCoverage, null);
  assert.deepEqual(
    count(reduce(cleared, { type: "mode", mode: "suite" }).suiteCoverage),
    [0, 0, 0],
  );
});

test("new case versus suite clear distinguishes setup from an observed state", () => {
  const a = attempt(attempt(startSuite(), "pay", "D"), "receive", "C");
  const wrongSameCase = attempt(a, "cancel", "X");
  assert.equal(wrongSameCase.current, "C");
  assert.equal(wrongSameCase.latest?.row.outcome, "rejected");
  assert.deepEqual(count(wrongSameCase.suiteCoverage), [3, 2, 3]);
  const newA = freshCase(a);
  assert.equal(newA.current, "P");
  assert.equal(newA.locked, true);
  assert.deepEqual(count(newA.caseCoverage), [0, 0, 0]);
  assert.deepEqual(count(newA.suiteCoverage), [3, 2, 2]);
  const b = attempt(newA, "cancel", "X");
  assert.deepEqual(count(b.caseCoverage), [2, 1, 1]);
  assert.deepEqual(count(b.suiteCoverage), [4, 3, 3]);
  assert.strictEqual(reduce(b, { type: "mode", mode: "single" }), b);
  const clean = reduce(b, { type: "clear-all" });
  assert.deepEqual(count(clean.caseCoverage), [0, 0, 0]);
  assert.equal(clean.suiteCoverage, null);
  assert.equal(clean.mode, "single");
  assert.equal(clean.locked, false);
  assert.equal(clean.notice, "clear-suite");
});

test("any first new invalid pair after independent A/B increases only all-cell coverage", () => {
  const b = cleanAandB();
  let tried = 0;
  for (const from of STATE_IDS) {
    for (const event of EVENT_IDS) {
      if (B03_MATRIX[from][event].kind === "accepted") continue;
      const ready = setup(b, from);
      assert.equal(ready.current, from);
      assert.deepEqual(count(ready.suiteCoverage), [4, 3, 3]);
      const rejected = attempt(ready, event, from, "no");
      assert.equal(rejected.current, from);
      assert.equal(rejected.latest?.row.cell, cellId(from, event));
      assert.equal(rejected.latest?.row.edge, null);
      assert.equal(rejected.latest?.row.outcome, "rejected");
      assert.equal(rejected.latest?.firstNewInvalid, true);
      assert.equal(rejected.latest?.repeatedInSuite, false);
      assert.deepEqual(count(rejected.suiteCoverage), [4, 3, 4]);
      const repeated = attempt(rejected, event, from, "no");
      assert.equal(repeated.latest?.repeatedInSuite, true);
      assert.equal(repeated.latest?.firstNewInvalid, false);
      assert.equal(repeated.trace.length, rejected.trace.length + 1);
      assert.deepEqual(repeated.suiteCoverage, rejected.suiteCoverage);
      tried++;
    }
  }
  assert.equal(tried, 9);
  assert.deepEqual(count(b.suiteCoverage), [4, 3, 3]);
});

test("terminal events reject without new edge; complete independent suite has the 12-cell ceiling", () => {
  let suite = cleanAandB();
  for (const from of STATE_IDS) {
    for (const event of EVENT_IDS) {
      if (B03_MATRIX[from][event].kind !== "rejected") continue;
      suite = attempt(setup(suite, from), event, from, "no");
      if (from === "C" || from === "X") {
        assert.equal(suite.current, from);
        assert.equal(suite.latest?.row.edge, null);
      }
    }
  }
  assert.deepEqual(count(suite.suiteCoverage), [4, 3, 12]);
  assert.deepEqual(suite.suiteCoverage?.states, STATE_IDS);
  assert.deepEqual(suite.suiteCoverage?.edges, EDGE_IDS);
  assert.deepEqual(suite.suiteCoverage?.cells, CELL_IDS);
  const repeat = attempt(suite, "receive", suite.current, "no");
  assert.deepEqual(repeat.suiteCoverage, suite.suiteCoverage);
});

test("simulation instances have independent coverage, trace and draft identity", () => {
  const a = startSuite();
  const before = structuredClone(a);
  const b = cleanAandB();
  assert.notStrictEqual(a.caseCoverage, b.caseCoverage);
  assert.notStrictEqual(a.trace, b.trace);
  assert.notStrictEqual(a.draft, b.draft);
  attempt(a, "pay", "D");
  assert.deepEqual(a, before);
  assert.deepEqual(count(createSimulation().caseCoverage), [0, 0, 0]);
  assert.equal(createSimulation().suiteCoverage, null);
});

test("reviewed originals are exact, with only true B03 edge IDs and separate editor loop", () => {
  const expected = {
    "b03-order-wide.svg":
      "80c4534e73d7d61430a175c84b1a7f4a7ccb717b6e9982c8b1ecfebfdea2ffe5",
    "b03-order-compact.svg":
      "f7ac96cc272996826f41cfb58c213223b7967d35efc31cdfb733dbf4320fbeb2",
    "draft-preview-wide.svg":
      "88b5cdab92df2530586ad5011a5b4af646cf1da9dea26c382b74d4b8fa893e72",
    "draft-preview-compact.svg":
      "0b6318cd20e6dc2ff1cdee7225871e4b4a5f88c56cedcb0846d9c118c7669cdf",
  };
  const lesson = readFileSync(
    new URL(
      "../src/content/docs/learn/foundation/test-analysis-design-fundamentals/_state-transition-testing.mdx",
      import.meta.url,
    ),
    "utf8",
  );
  for (const [name, digest] of Object.entries(expected)) {
    const bytes = readFileSync(
      new URL("../src/assets/learning/foundation/f04/" + name, import.meta.url),
    );
    assert.equal(createHash("sha256").update(bytes).digest("hex"), digest);
    assert.ok(bytes.length < 4096);
    const source = bytes.toString("utf8");
    const edges = Array.from(
      source.matchAll(/id="(edge-[^"]+)"/gu),
      ([, edge]) => edge,
    );
    assert.deepEqual(
      edges.sort(),
      name.startsWith("b03") ? [...EDGE_IDS].sort() : ["edge-draft-preview"],
    );
    assert.ok(lesson.includes(name + "?url&no-inline"));
  }
  for (const from of STATE_IDS) {
    for (const event of EVENT_IDS) {
      const rule = B03_MATRIX[from][event];
      const id = cellId(from, event);
      const value = rule.kind === "accepted" ? rule.to : "Từ chối, vẫn " + from;
      const cell = new RegExp(
        `data-b03-cell="${id}">\\s*${value}\\s*</td>`,
        "u",
      );
      assert.match(lesson, cell);
    }
  }
  assert.deepEqual(
    [...lesson.matchAll(/<details data-f04-disclosure="([^"]+)">/gu)].map(
      ([, key]) => key,
    ),
    ["GUARD-REASON", "CASE-WORKED", "COVERAGE-WORKED", "GUARD-COVERAGE"],
  );
});
