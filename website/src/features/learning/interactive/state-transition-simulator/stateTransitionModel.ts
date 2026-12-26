export const STATE_IDS = ["P", "D", "C", "X"] as const;
export const EVENT_IDS = ["pay", "cancel", "receive"] as const;
export const EDGE_IDS = [
  "edge-P-pay",
  "edge-P-cancel",
  "edge-D-receive",
] as const;

export type StateId = (typeof STATE_IDS)[number];
export type EventId = (typeof EVENT_IDS)[number];
export type EdgeId = (typeof EDGE_IDS)[number];
export type CellId = `${StateId}:${EventId}`;
export type Mode = "single" | "suite";
export type Acceptance = "yes" | "no";

type TransitionRule =
  | { readonly kind: "accepted"; readonly to: StateId; readonly edge: EdgeId }
  | { readonly kind: "rejected" };

const REJECTED = { kind: "rejected" } as const;

export const B03_MATRIX = {
  P: {
    pay: { kind: "accepted", to: "D", edge: "edge-P-pay" },
    cancel: { kind: "accepted", to: "X", edge: "edge-P-cancel" },
    receive: REJECTED,
  },
  D: {
    pay: REJECTED,
    cancel: REJECTED,
    receive: { kind: "accepted", to: "C", edge: "edge-D-receive" },
  },
  C: { pay: REJECTED, cancel: REJECTED, receive: REJECTED },
  X: { pay: REJECTED, cancel: REJECTED, receive: REJECTED },
} as const satisfies Record<StateId, Record<EventId, TransitionRule>>;

export function cellId(from: StateId, event: EventId): CellId {
  return `${from}:${event}`;
}

export const CELL_IDS = STATE_IDS.flatMap((from) =>
  EVENT_IDS.map((event) => cellId(from, event)),
);

export interface Coverage {
  readonly states: readonly StateId[];
  readonly edges: readonly EdgeId[];
  readonly cells: readonly CellId[];
}

export interface Draft {
  readonly event: EventId | null;
  readonly destination: StateId | null;
  readonly acceptance: Acceptance | null;
}

export interface TraceRow {
  readonly from: StateId;
  readonly event: EventId;
  readonly to: StateId;
  readonly outcome: "accepted" | "rejected";
  readonly cell: CellId;
  readonly edge: EdgeId | null;
  readonly predictedDestination: StateId;
  readonly predictedAcceptance: Acceptance;
}

export interface Latest {
  readonly row: TraceRow;
  readonly repeatedInSuite: boolean;
  readonly firstNewInvalid: boolean;
}

export type Notice =
  | "initial"
  | "committed"
  | "new-case"
  | "clear-single"
  | "clear-suite";

export interface Simulation {
  readonly mode: Mode;
  readonly locked: boolean;
  readonly current: StateId;
  readonly draft: Draft;
  readonly nonce: number;
  readonly trace: readonly TraceRow[];
  readonly caseCoverage: Coverage;
  readonly suiteCoverage: Coverage | null;
  readonly latest: Latest | null;
  readonly notice: Notice;
}

export type Action =
  | { type: "mode"; mode: Mode }
  | { type: "event"; event: EventId }
  | { type: "destination"; destination: StateId }
  | { type: "acceptance"; acceptance: Acceptance }
  | { type: "commit"; nonce: number }
  | { type: "new-case" }
  | { type: "clear-all" };

function emptyCoverage(): Coverage {
  return { states: [], edges: [], cells: [] };
}

function emptyDraft(): Draft {
  return { event: null, destination: null, acceptance: null };
}

function fresh(nonce: number, notice: Notice): Simulation {
  return {
    mode: "single",
    locked: false,
    current: "P",
    draft: emptyDraft(),
    nonce,
    trace: [],
    caseCoverage: emptyCoverage(),
    suiteCoverage: null,
    latest: null,
    notice,
  };
}

export function createSimulation(): Simulation {
  return fresh(0, "initial");
}

export function canCommit(draft: Draft): boolean {
  return (
    draft.event !== null &&
    draft.destination !== null &&
    draft.acceptance !== null
  );
}

export function predictionMatches(row: TraceRow): boolean {
  return (
    row.predictedDestination === row.to &&
    row.predictedAcceptance === (row.outcome === "accepted" ? "yes" : "no")
  );
}

function addCoverage(scope: Coverage, row: TraceRow): Coverage {
  const states = new Set([...scope.states, row.from, row.to]);
  const edges = new Set(scope.edges);
  if (row.edge !== null) edges.add(row.edge);
  const cells = new Set([...scope.cells, row.cell]);
  return {
    states: STATE_IDS.filter((id) => states.has(id)),
    edges: EDGE_IDS.filter((id) => edges.has(id)),
    cells: CELL_IDS.filter((id) => cells.has(id)),
  };
}

function tried(
  from: StateId,
  event: EventId,
  destination: StateId,
  acceptance: Acceptance,
): TraceRow {
  const rule = B03_MATRIX[from][event];
  return {
    from,
    event,
    to: rule.kind === "accepted" ? rule.to : from,
    outcome: rule.kind,
    cell: cellId(from, event),
    edge: rule.kind === "accepted" ? rule.edge : null,
    predictedDestination: destination,
    predictedAcceptance: acceptance,
  };
}

export function simulationReducer(
  state: Simulation,
  action: Action,
): Simulation {
  switch (action.type) {
    case "mode":
      if (state.locked || action.mode === state.mode) return state;
      return {
        ...state,
        mode: action.mode,
        suiteCoverage: action.mode === "suite" ? emptyCoverage() : null,
        nonce: state.nonce + 1,
      };
    case "event":
      return {
        ...state,
        draft: { ...state.draft, event: action.event },
        nonce: state.nonce + 1,
      };
    case "destination":
      return {
        ...state,
        draft: { ...state.draft, destination: action.destination },
        nonce: state.nonce + 1,
      };
    case "acceptance":
      return {
        ...state,
        draft: { ...state.draft, acceptance: action.acceptance },
        nonce: state.nonce + 1,
      };
    case "new-case":
      return {
        ...state,
        current: "P",
        draft: emptyDraft(),
        nonce: state.nonce + 1,
        trace: [],
        caseCoverage: emptyCoverage(),
        latest: null,
        notice: "new-case",
      };
    case "clear-all":
      return fresh(
        state.nonce + 1,
        state.mode === "suite" ? "clear-suite" : "clear-single",
      );
    case "commit": {
      const { event, destination, acceptance } = state.draft;
      if (
        action.nonce !== state.nonce ||
        event === null ||
        destination === null ||
        acceptance === null
      )
        return state;
      const row = tried(state.current, event, destination, acceptance);
      const oldSuite = state.suiteCoverage;
      const repeatedInSuite = oldSuite?.cells.includes(row.cell) ?? false;
      const firstNewInvalid =
        row.outcome === "rejected" &&
        !repeatedInSuite &&
        oldSuite !== null &&
        oldSuite.states.length === STATE_IDS.length &&
        oldSuite.edges.length === EDGE_IDS.length &&
        oldSuite.cells.length === EDGE_IDS.length;
      return {
        ...state,
        current: row.to,
        locked: true,
        draft: emptyDraft(),
        nonce: state.nonce + 1,
        trace: [...state.trace, row],
        caseCoverage: addCoverage(state.caseCoverage, row),
        suiteCoverage: oldSuite === null ? null : addCoverage(oldSuite, row),
        latest: { row, repeatedInSuite, firstNewInvalid },
        notice: "committed",
      };
    }
  }
}
