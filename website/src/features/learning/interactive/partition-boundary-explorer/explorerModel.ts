import type {
  BandId,
  BvaConfig,
  EpConfig,
  MemberId,
  MethodId,
  PairConfig,
  PairId,
  QuantityModel,
} from "./explorerSchemas.ts";

export type Scope = "upper" | "both";
export type Mode = "two" | "three";
export type TupleId = `${Scope}/${Mode}`;
export type BvaState = {
  scope: Scope;
  mode: Mode;
  selection: ReadonlySet<number>;
  confirmed: ReadonlySet<TupleId>;
};

export function ordered(values: Iterable<number>) {
  return [...new Set(values)].sort((a, b) => a - b);
}

export function toggleValue<T>(values: ReadonlySet<T>, value: T) {
  const next = new Set(values);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

export function bandFor(model: QuantityModel, value: number) {
  if (!Number.isSafeInteger(value)) return undefined;
  return model.partitions.find(
    ({ min, max }) =>
      (min === null || value >= min) && (max === null || value <= max),
  );
}

export function toggleSample(
  config: EpConfig | BvaConfig,
  selection: ReadonlySet<number>,
  value: number,
) {
  return config.candidates.includes(value)
    ? toggleValue(selection, value)
    : selection;
}

export function epProjection(config: EpConfig, selection: ReadonlySet<number>) {
  const selected = config.candidates.filter((value) => selection.has(value));
  const groups = config.model.partitions.map((band) => ({
    band,
    values: selected.filter(
      (value) => bandFor(config.model, value)?.id === band.id,
    ),
  }));
  const represented = groups
    .filter(({ values }) => values.length > 0)
    .map(({ band }) => band.id);
  return {
    selection: selected,
    groups,
    represented,
    missing: groups
      .filter(({ values }) => values.length === 0)
      .map(({ band }) => band.id),
  };
}

export function pairId(method: MethodId, member: MemberId): PairId {
  return `${method}-${member}`;
}

export function pairProjection(
  config: PairConfig,
  selected: ReadonlySet<PairId>,
) {
  const all = config.methods.flatMap(({ id: method }) =>
    config.memberships.map(({ id: member }) => ({
      method,
      member,
      id: pairId(method, member),
    })),
  );
  const chosen = all.filter(({ id }) => selected.has(id));
  const methods = config.methods
    .map(({ id }) => id)
    .filter((method) => chosen.some((cell) => cell.method === method));
  const members = config.memberships
    .map(({ id }) => id)
    .filter((member) => chosen.some((cell) => cell.member === member));
  return {
    chosen: chosen.map(({ id }) => id),
    methods,
    members,
    missingMethods: config.methods
      .map(({ id }) => id)
      .filter((id) => !methods.includes(id)),
    missingMembers: config.memberships
      .map(({ id }) => id)
      .filter((id) => !members.includes(id)),
    missingPairs: all.filter(({ id }) => !selected.has(id)).map(({ id }) => id),
  };
}

export function togglePair(
  config: PairConfig,
  selected: ReadonlySet<PairId>,
  id: PairId,
) {
  return config.pairs.some((cell) => pairId(cell.method, cell.member) === id)
    ? toggleValue(selected, id)
    : selected;
}

export function newBvaState(): BvaState {
  return {
    scope: "upper",
    mode: "two",
    selection: new Set(),
    confirmed: new Set(),
  };
}

export function tupleId(scope: Scope, mode: Mode): TupleId {
  return `${scope}/${mode}`;
}

export function confirmBva(state: BvaState): BvaState {
  if (state.selection.size === 0) return state;
  const confirmed = new Set(state.confirmed);
  confirmed.add(tupleId(state.scope, state.mode));
  return { ...state, confirmed };
}

export function switchBva(state: BvaState, scope: Scope, mode: Mode): BvaState {
  return { ...state, scope, mode };
}

type Layer = { anchor: number; values: number[]; edge: "lower" | "upper" };

export function boundaryLayers(
  model: QuantityModel,
  scope: Scope | "lower",
  mode: Mode,
): Layer[] {
  const before = model.partitions[0].max;
  const min = model.partitions[1].min;
  const max = model.partitions[1].max;
  const after = model.partitions[2].min;
  const edges = [
    { edge: "lower" as const, values: [before, min] },
    { edge: "upper" as const, values: [max, after] },
  ].filter(({ edge }) => scope === "both" || scope === edge);
  return edges.flatMap(({ edge, values }) =>
    values.map((anchor) => ({
      anchor,
      edge,
      values:
        mode === "two"
          ? values
          : [anchor - model.step, anchor, anchor + model.step],
    })),
  );
}

export function bvaProjection(config: BvaConfig, state: BvaState) {
  if (!state.confirmed.has(tupleId(state.scope, state.mode))) return null;
  const layers = boundaryLayers(config.model, state.scope, state.mode);
  const required = ordered(layers.flatMap(({ values }) => values));
  const selected = config.candidates.filter((value) =>
    state.selection.has(value),
  );
  const chosen = required.filter((value) => state.selection.has(value));
  return {
    layers,
    required,
    selected,
    chosen,
    missing: required.filter((value) => !state.selection.has(value)),
    extra: selected.filter((value) => !required.includes(value)),
  };
}

export function sameBand(model: QuantityModel, x: number, id: BandId) {
  return bandFor(model, x)?.id === id;
}
