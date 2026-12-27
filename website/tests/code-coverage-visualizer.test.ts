import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { codeCoverageVisualizerConfig } from "../src/features/learning/interactive/code-coverage-visualizer/coverageConfig.ts";
import {
  coverageReducer,
  createCoverageState,
  currentCoverage,
  edgeIds,
  endpoints,
  isComplete,
  statementIds,
  suiteCoverage,
  traceCoverage,
  type CoverageAction,
  type CoverageState,
  type DecisionEdge,
  type Membership,
  type Prediction,
} from "../src/features/learning/interactive/code-coverage-visualizer/coverageModel.ts";

function choose(
  start: CoverageState,
  membership: Membership,
  predictedEdge: DecisionEdge,
  predictedS2: Prediction,
) {
  let state = coverageReducer(start, { type: "membership", value: membership });
  state = coverageReducer(state, {
    type: "predicted-edge",
    value: predictedEdge,
  });
  return coverageReducer(state, { type: "predicted-s2", value: predictedS2 });
}

function run(
  start: CoverageState,
  membership: Membership,
  predictedEdge = (membership === "T" ? "E2" : "E3") as DecisionEdge,
  predictedS2 = (membership === "T" ? "yes" : "no") as Prediction,
) {
  return coverageReducer(
    choose(start, membership, predictedEdge, predictedS2),
    { type: "commit" },
  );
}

const counts = (sets: ReturnType<typeof currentCoverage>) => [
  sets.statements.length,
  sets.edges.length,
];

test("config admits a single literal fixture, bounded title and no unsupported state or data", () => {
  const base = {
    title: "  Lần theo mô hình  ",
    fixture: "shipping-fee-fragment-v1",
  };
  assert.deepEqual(codeCoverageVisualizerConfig.parse(base), {
    title: "Lần theo mô hình",
    fixture: "shipping-fee-fragment-v1",
  });
  for (const invalid of [
    { ...base, fixture: "other" },
    { ...base, fixture: true },
    { ...base, title: "" },
    { ...base, title: " " },
    { ...base, title: "x".repeat(121) },
    { ...base, subtotal: 500 },
    { ...base, traces: [] },
    { ...base, initialMode: "compare" },
    { ...base, model: "shipping-fee-fragment-v1" },
    { title: base.title },
    null,
  ])
    assert.equal(
      codeCoverageVisualizerConfig.safeParse(invalid).success,
      false,
    );
});

test("fixed traces reach exit over five defined edges with no entry or extra statement", () => {
  assert.deepEqual(statementIds, ["S1", "S2", "S3"]);
  assert.deepEqual(edgeIds, ["E1", "E2", "E3", "E4", "E5"]);
  assert.deepEqual(traceCoverage("T"), {
    membership: "T",
    nodes: ["S1", "D", "S2", "S3", "exit"],
    edges: ["E1", "E2", "E4", "E5"],
    statements: ["S1", "S2", "S3"],
    missing: ["E3"],
    fee: 0,
    decision: "E2",
    executesS2: "yes",
  });
  assert.deepEqual(traceCoverage("F"), {
    membership: "F",
    nodes: ["S1", "D", "S3", "exit"],
    edges: ["E1", "E3", "E5"],
    statements: ["S1", "S3"],
    missing: ["E2", "E4"],
    fee: 30,
    decision: "E3",
    executesS2: "no",
  });
  for (const membership of ["T", "F"] as const) {
    const trace = traceCoverage(membership);
    assert.equal(new Set(trace.edges).size, trace.edges.length);
    assert.equal(trace.nodes[0], "S1");
    assert.equal(trace.nodes.at(-1), "exit");
    assert.equal(trace.edges.at(-1), "E5");
    assert.deepEqual(
      trace.edges.map((edge) => endpoints[edge]),
      trace.nodes.slice(1).map((to, i) => [trace.nodes[i], to]),
    );
  }
  for (const input of ["true", false, 0, "", null, "E2"] as const) {
    assert.throws(
      () => traceCoverage(input as unknown as Membership),
      /Unknown/,
    );
  }
});

test("all eight prediction combinations commit only the selected actual trace", () => {
  for (const membership of ["T", "F"] as const) {
    const expected = traceCoverage(membership);
    for (const predictedEdge of ["E2", "E3"] as const) {
      for (const predictedS2 of ["yes", "no"] as const) {
        const state = run(
          createCoverageState(),
          membership,
          predictedEdge,
          predictedS2,
        );
        assert.deepEqual(state.current?.trace, expected);
        assert.equal(
          state.current?.predictionsMatch,
          predictedEdge === expected.decision &&
            predictedS2 === expected.executesS2,
        );
        assert.deepEqual(state.seen, []);
        assert.deepEqual(
          counts(currentCoverage(state.current)),
          membership === "T" ? [3, 4] : [2, 3],
        );
      }
    }
  }
});

test("cold/incomplete/pending selections cannot produce, erase or relabel covered items", () => {
  const cold = createCoverageState();
  assert.equal(cold.mode, "single");
  assert.deepEqual(cold.draft, {
    membership: null,
    predictedEdge: null,
    predictedS2: null,
  });
  assert.equal(cold.current, null);
  assert.deepEqual(counts(currentCoverage(cold.current)), [0, 0]);
  assert.equal(isComplete(cold.draft), false);
  const pending = coverageReducer(cold, { type: "membership", value: "F" });
  assert.equal(pending.current, null);
  assert.equal(isComplete(pending.draft), false);
  assert.equal(coverageReducer(pending, { type: "commit" }).current, null);

  const t = run(coverageReducer(cold, { type: "mode", value: "compare" }), "T");
  const next = choose(t, "F", "E2", "yes");
  assert.equal(next.current, t.current);
  assert.equal(next.current?.draft.membership, "T");
  assert.deepEqual(counts(suiteCoverage(next.seen)), [3, 4]);
  assert.deepEqual(next.current?.trace.missing, ["E3"]);
  assert.equal(next.draft.membership, "F");

  for (const action of [
    { type: "membership", value: "maybe" },
    { type: "predicted-edge", value: "E5" },
    { type: "predicted-s2", value: "unknown" },
    { type: "mode", value: "third" },
  ])
    assert.equal(
      coverageReducer(next, action as unknown as CoverageAction),
      next,
    );
});

test("compare accumulates distinct coverage in either order, never a third path; repeats preserve union", () => {
  for (const first of ["T", "F"] as const) {
    const second = first === "T" ? "F" : "T";
    let state = coverageReducer(createCoverageState(), {
      type: "mode",
      value: "compare",
    });
    state = run(state, first);
    const firstOnly = first === "T" ? [3, 4] : [2, 3];
    assert.deepEqual(counts(suiteCoverage(state.seen)), firstOnly);
    state = run(state, first);
    assert.equal(state.current?.repeated, true);
    assert.deepEqual(counts(suiteCoverage(state.seen)), firstOnly);
    state = run(state, second);
    assert.equal(state.current?.repeated, false);
    assert.deepEqual(counts(suiteCoverage(state.seen)), [3, 5]);
    assert.deepEqual(state.current?.trace, traceCoverage(second));
    state = run(state, "T");
    assert.equal(state.current?.repeated, true);
    assert.deepEqual(counts(currentCoverage(state.current)), [3, 4]);
    assert.deepEqual(state.current?.trace.missing, ["E3"]);
    assert.deepEqual(counts(suiteCoverage(state.seen)), [3, 5]);
    assert.equal(new Set(state.seen).size, 2);
  }
});

test("mode guard retains suite after Clear Current for either input; Clear All makes switching safe", () => {
  for (const membership of ["T", "F"] as const) {
    const initial = coverageReducer(createCoverageState(), {
      type: "mode",
      value: "compare",
    });
    const committed = run(initial, membership);
    const blocked = coverageReducer(committed, {
      type: "mode",
      value: "single",
    });
    assert.equal(blocked.mode, "compare");
    assert.equal(blocked.notice, "mode-blocked");
    assert.equal(blocked.current, committed.current);

    const cleared = coverageReducer(blocked, { type: "clear-current" });
    const retained = suiteCoverage(cleared.seen);
    assert.equal(cleared.current, null);
    assert.deepEqual(cleared.draft, initial.draft);
    assert.deepEqual(counts(currentCoverage(cleared.current)), [0, 0]);
    assert.deepEqual(counts(retained), membership === "T" ? [3, 4] : [2, 3]);
    const stillBlocked = coverageReducer(cleared, {
      type: "mode",
      value: "single",
    });
    assert.equal(stillBlocked.mode, "compare");
    assert.equal(stillBlocked.notice, "mode-blocked");
    assert.equal(stillBlocked.current, null);
    assert.deepEqual(suiteCoverage(stillBlocked.seen), retained);
    const reset = coverageReducer(stillBlocked, { type: "clear-all" });
    assert.deepEqual({ ...reset, notice: null }, createCoverageState());
    assert.equal(
      coverageReducer(reset, { type: "mode", value: "compare" }).mode,
      "compare",
    );
  }
  const single = run(createCoverageState(), "F");
  assert.equal(
    coverageReducer(single, { type: "mode", value: "compare" }).mode,
    "single",
  );
  assert.equal(
    coverageReducer(coverageReducer(single, { type: "clear-current" }), {
      type: "mode",
      value: "compare",
    }).mode,
    "compare",
  );
});

test("two lesson instances and fresh reload state do not share mutable traces or suite", () => {
  const one = coverageReducer(createCoverageState(), {
    type: "mode",
    value: "compare",
  });
  const other = createCoverageState();
  const progressed = run(one, "T");
  assert.deepEqual(one.seen, []);
  assert.deepEqual(other, createCoverageState());
  assert.deepEqual(counts(suiteCoverage(progressed.seen)), [3, 4]);
  assert.deepEqual(counts(suiteCoverage(other.seen)), [0, 0]);
  assert.notEqual(traceCoverage("T").edges, traceCoverage("T").edges);
});

test("approved graph references are exact, contain five directed edges and no extra entry", () => {
  const expected = {
    compact: "75d3383d70a029867155045a33b81002be94cc1d4117f2228838781d139168f7",
    wide: "24ce119dd8d5262968b5ea0e92881b27595bd731d2c4a112136f058cebe9c591",
  };
  for (const variant of ["compact", "wide"] as const) {
    const raw = readFileSync(
      new URL(
        `../src/assets/learning/foundation/f04/f04-07-cfg-${variant}.vi.svg`,
        import.meta.url,
      ),
    );
    assert.equal(
      createHash("sha256").update(raw).digest("hex"),
      expected[variant],
    );
    const source = raw.toString("utf8");
    const records = [
      ...source.matchAll(
        /<path id="(?:compact|wide)-(E[1-5])" data-from="([^"]+)" data-to="([^"]+)"/g,
      ),
    ];
    assert.equal(records.length, 5);
    assert.deepEqual(
      records.map((record) => record.slice(1)),
      edgeIds.map((edge) => [edge, ...endpoints[edge]]),
    );
  }
});
