import assert from "node:assert/strict";
import { test } from "node:test";
import {
  partitionBoundaryExplorerConfig,
  partitionBoundaryExplorerExamples,
  type PairId,
} from "../src/features/learning/interactive/partition-boundary-explorer/explorerSchemas.ts";
import {
  bandFor,
  boundaryLayers,
  bvaProjection,
  confirmBva,
  epProjection,
  newBvaState,
  pairProjection,
  switchBva,
  togglePair,
  toggleSample,
  type Mode,
  type Scope,
} from "../src/features/learning/interactive/partition-boundary-explorer/explorerModel.ts";

const { ep, pairs, bva } = partitionBoundaryExplorerExamples;
const invalid = (value: unknown) =>
  assert.equal(partitionBoundaryExplorerConfig.safeParse(value).success, false);

test("admits strict actual B01 and independent axes only", () => {
  for (const value of [ep, pairs, bva])
    assert.equal(
      partitionBoundaryExplorerConfig.safeParse(value).success,
      true,
    );
  for (const candidate of [
    { ...ep, view: "unsupported" },
    { ...ep, engineVersion: 2 },
    { ...ep, model: { ...ep.model, kind: "finite" } },
    { ...ep, model: { ...ep.model, step: 0.1 } },
    {
      ...ep,
      model: {
        ...ep.model,
        partitions: [
          { ...ep.model.partitions[0], max: 1 },
          ...ep.model.partitions.slice(1),
        ],
      },
    },
    {
      ...ep,
      model: {
        ...ep.model,
        partitions: [
          { ...ep.model.partitions[0], max: -1 },
          ...ep.model.partitions.slice(1),
        ],
      },
    },
    {
      ...ep,
      model: {
        ...ep.model,
        partitions: [
          ...ep.model.partitions.slice(0, 2),
          { ...ep.model.partitions[2], min: 10 },
        ],
      },
    },
    { ...ep, candidates: [...ep.candidates].reverse() },
    { ...ep, candidates: [...ep.candidates.slice(0, -1), 0] },
    { ...bva, candidates: bva.candidates.slice(1) },
    { ...bva, candidates: [...bva.candidates.slice(0, -1), "12"] },
    {
      ...bva,
      candidates: [...bva.candidates.slice(0, -1), Number.MAX_SAFE_INTEGER + 1],
    },
    { ...bva, candidates: [...bva.candidates.slice(0, -1), 1.5] },
    { ...bva, required: [10, 11] },
    { ...bva, scopeEdges: [] },
    { ...pairs, independentObservability: false },
    {
      ...pairs,
      methods: [
        ...pairs.methods.slice(0, 2),
        { ...pairs.methods[2], id: "unknown" },
      ],
    },
    { ...pairs, memberships: [pairs.memberships[0], pairs.memberships[0]] },
    { ...pairs, pairs: pairs.pairs.slice(0, -1) },
    { ...pairs, pairs: [...pairs.pairs.slice(1), pairs.pairs.at(-1)] },
    {
      ...pairs,
      pairs: [
        { method: "unknown", member: "yes", canSubmit: true },
        ...pairs.pairs.slice(1),
      ],
    },
    {
      ...pairs,
      pairs: [
        { method: "other", member: "maybe", canSubmit: true },
        ...pairs.pairs.slice(1),
      ],
    },
    {
      ...pairs,
      pairs: [{ ...pairs.pairs[0], canSubmit: false }, ...pairs.pairs.slice(1)],
    },
  ])
    invalid(candidate);
});

test("EP distinct witnesses and outside-domain value", () => {
  assert.equal(bandFor(ep.model, 0)?.id, "low");
  assert.equal(bandFor(ep.model, 0)?.treatment, "reject");
  assert.equal(bandFor(ep.model, 1.5), undefined);
  let selected: ReadonlySet<number> = new Set();
  const baseline = selected;
  for (const [value, count] of [
    [5, 1],
    [6, 1],
    [15, 2],
    [0, 3],
    [5, 3],
    [6, 2],
    [15, 1],
    [0, 0],
  ]) {
    selected = toggleSample(ep, selected, value);
    assert.equal(epProjection(ep, selected).represented.length, count);
  }
  const unchanged = toggleSample(ep, selected, 1.5);
  assert.equal(unchanged, selected);
  assert.equal(baseline.size, 0);
  assert.deepEqual(epProjection(ep, selected).missing, [
    "low",
    "allow",
    "high",
  ]);
});

test("Each Choice projections and all six feasible pair sets", () => {
  const ids: PairId[] = [
    "pickup-yes",
    "pickup-no",
    "courier-yes",
    "courier-no",
    "other-yes",
    "other-no",
  ];
  for (let mask = 0; mask < 64; mask++) {
    const chosen = new Set(ids.filter((_, index) => mask & (1 << index)));
    const p = pairProjection(pairs, chosen);
    assert.deepEqual(
      [p.methods.length, p.members.length, p.chosen.length],
      [
        Number(Boolean(mask & 3)) +
          Number(Boolean(mask & 12)) +
          Number(Boolean(mask & 48)),
        Number(Boolean(mask & 21)) + Number(Boolean(mask & 42)),
        chosen.size,
      ],
    );
    assert.equal(p.missingPairs.length + chosen.size, 6);
  }
  const worked = new Set<PairId>(["pickup-yes", "courier-no", "other-yes"]);
  assert.deepEqual(pairProjection(pairs, worked).missingPairs, [
    "pickup-no",
    "courier-yes",
    "other-no",
  ]);
  for (const next of ["pickup-no", "courier-yes", "other-no"] as const) {
    const p = pairProjection(pairs, togglePair(pairs, worked, next));
    assert.deepEqual(
      [p.methods.length, p.members.length, p.chosen.length],
      [3, 2, 4],
    );
  }
  const all = pairProjection(pairs, new Set(ids));
  assert.deepEqual(
    [all.methods.length, all.members.length, all.chosen.length],
    [3, 2, 6],
  );
  const cleared = pairProjection(pairs, new Set());
  assert.deepEqual(
    [cleared.methods.length, cleared.members.length, cleared.chosen.length],
    [0, 0, 0],
  );
  assert.equal(worked.size, 3);
});

const tuples: readonly {
  scope: Scope;
  mode: Mode;
  targets: number[];
  missing: number[];
  ratio: number[];
}[] = [
  {
    scope: "upper",
    mode: "two",
    targets: [10, 11],
    missing: [],
    ratio: [2, 2],
  },
  {
    scope: "upper",
    mode: "three",
    targets: [9, 10, 11, 12],
    missing: [9, 12],
    ratio: [2, 4],
  },
  {
    scope: "both",
    mode: "two",
    targets: [0, 1, 10, 11],
    missing: [0, 1],
    ratio: [2, 4],
  },
  {
    scope: "both",
    mode: "three",
    targets: [-1, 0, 1, 2, 9, 10, 11, 12],
    missing: [-1, 0, 1, 2, 9, 12],
    ratio: [2, 8],
  },
];

function* orderings<T>(items: readonly T[]): Generator<T[]> {
  if (!items.length) yield [];
  for (const item of items)
    for (const rest of orderings(items.filter((value) => value !== item)))
      yield [item, ...rest];
}

test("four separate BVA confirmations, all first-visit orders, reset and live revisit", () => {
  let visits = 0;
  for (const order of orderings(tuples)) {
    visits++;
    let state = newBvaState();
    for (const { scope, mode } of order) {
      state = switchBva(state, scope, mode);
      assert.equal(bvaProjection(bva, confirmBva(state)), null);
    }
    state = { ...state, selection: new Set([10, 11]) };
    for (const { scope, mode, targets, missing, ratio } of order) {
      state = switchBva(state, scope, mode);
      assert.equal(bvaProjection(bva, state), null);
      assert.deepEqual([...state.selection], [10, 11]);
      state = confirmBva(state);
      const result = bvaProjection(bva, state);
      assert.ok(result);
      assert.deepEqual(result.required, targets);
      assert.deepEqual(result.missing, missing);
      assert.deepEqual([result.chosen.length, result.required.length], ratio);
    }
    state = { ...state, selection: toggleSample(bva, state.selection, 5) };
    for (const { scope, mode, ratio } of order) {
      state = switchBva(state, scope, mode);
      const result = bvaProjection(bva, state);
      assert.ok(result);
      assert.deepEqual(result.extra, [5]);
      assert.deepEqual([result.chosen.length, result.required.length], ratio);
    }
    state = { ...state, selection: new Set() };
    const empty = bvaProjection(bva, state);
    assert.ok(empty);
    assert.equal(empty.chosen.length, 0);
    const restart = newBvaState();
    assert.equal(restart.scope, "upper");
    assert.equal(restart.mode, "two");
    assert.equal(restart.confirmed.size, 0);
    assert.equal(bvaProjection(bva, restart), null);
    assert.deepEqual([...restart.selection], []);
    assert.equal(state.confirmed.size, 4);
  }
  assert.equal(visits, 24);
});

test("each distinct required subset counted once, with real adjacent layers", () => {
  assert.deepEqual(
    boundaryLayers(bva.model, "upper", "three").map((layer) => layer.values),
    [
      [9, 10, 11],
      [10, 11, 12],
    ],
  );
  assert.deepEqual(
    boundaryLayers(bva.model, "both", "three").map((layer) => layer.values),
    [
      [-1, 0, 1],
      [0, 1, 2],
      [9, 10, 11],
      [10, 11, 12],
    ],
  );
  for (const { scope, mode, targets } of tuples) {
    for (let mask = 1; mask < 1 << bva.candidates.length; mask++) {
      const selection = new Set<number>(
        bva.candidates.filter((_, i) => mask & (1 << i)),
      );
      const result = bvaProjection(
        bva,
        confirmBva({ ...newBvaState(), scope, mode, selection }),
      );
      assert.ok(result);
      assert.equal(result.required.length, targets.length);
      assert.deepEqual(
        result.chosen,
        targets.filter((value) => selection.has(value)),
      );
      assert.equal(result.extra.length + result.chosen.length, selection.size);
      assert.equal(
        result.missing.length + result.chosen.length,
        targets.length,
      );
    }
  }
});
