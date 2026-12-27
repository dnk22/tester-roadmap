export const statementIds = ["S1", "S2", "S3"] as const;
export const edgeIds = ["E1", "E2", "E3", "E4", "E5"] as const;
export type StatementId = (typeof statementIds)[number];
export type EdgeId = (typeof edgeIds)[number];
export type NodeId = StatementId | "D" | "exit";
export type DecisionEdge = "E2" | "E3";
export type Membership = "T" | "F";
export type Prediction = "yes" | "no";
export type CoverageMode = "single" | "compare";

export const endpoints = {
  E1: ["S1", "D"],
  E2: ["D", "S2"],
  E3: ["D", "S3"],
  E4: ["S2", "S3"],
  E5: ["S3", "exit"],
} as const satisfies Record<EdgeId, readonly [NodeId, NodeId]>;

interface Route {
  edges: readonly EdgeId[];
  fee: 0 | 30;
}

// These are predeclared traces of the displayed teaching fragment, not executed code.
const routes = {
  T: { edges: ["E1", "E2", "E4", "E5"], fee: 0 },
  F: { edges: ["E1", "E3", "E5"], fee: 30 },
} as const satisfies Record<Membership, Route>;

export interface Draft {
  membership: Membership | null;
  predictedEdge: DecisionEdge | null;
  predictedS2: Prediction | null;
}

interface CompleteDraft {
  membership: Membership;
  predictedEdge: DecisionEdge;
  predictedS2: Prediction;
}

export interface Trace {
  membership: Membership;
  nodes: readonly NodeId[];
  edges: readonly EdgeId[];
  statements: readonly StatementId[];
  missing: readonly EdgeId[];
  fee: 0 | 30;
  decision: DecisionEdge;
  executesS2: Prediction;
}

export interface Commit {
  draft: CompleteDraft;
  trace: Trace;
  predictionsMatch: boolean;
  repeated: boolean;
}

type Notice =
  | null
  | "pending"
  | "incomplete"
  | "committed"
  | "mode-blocked"
  | "current-cleared"
  | "all-cleared";

export interface CoverageState {
  mode: CoverageMode;
  draft: Draft;
  current: Commit | null;
  seen: readonly Membership[];
  notice: Notice;
}

export type CoverageAction =
  | { type: "mode"; value: CoverageMode }
  | { type: "membership"; value: Membership }
  | { type: "predicted-edge"; value: DecisionEdge }
  | { type: "predicted-s2"; value: Prediction }
  | { type: "commit" }
  | { type: "clear-current" }
  | { type: "clear-all" };

const draftEmpty = (): Draft => ({
  membership: null,
  predictedEdge: null,
  predictedS2: null,
});

export function createCoverageState(): CoverageState {
  return {
    mode: "single",
    draft: draftEmpty(),
    current: null,
    seen: [],
    notice: null,
  };
}

export function isComplete(draft: Draft): draft is CompleteDraft {
  return (
    (draft.membership === "T" || draft.membership === "F") &&
    (draft.predictedEdge === "E2" || draft.predictedEdge === "E3") &&
    (draft.predictedS2 === "yes" || draft.predictedS2 === "no")
  );
}

const isStatement = (node: NodeId): node is StatementId =>
  statementIds.some((id) => id === node);

export function traceCoverage(membership: Membership): Trace {
  if (membership !== "T" && membership !== "F") {
    throw new Error("Unknown finite membership input.");
  }

  const route = routes[membership];
  const edges: EdgeId[] = Array.from(route.edges);
  const nodes: NodeId[] = ["S1"];
  const expectedDecision = membership === "T" ? "E2" : "E3";
  const expectedLength = membership === "T" ? 4 : 3;
  if (
    edges.length !== expectedLength ||
    edges[0] !== "E1" ||
    edges[1] !== expectedDecision ||
    edges[edges.length - 1] !== "E5" ||
    new Set(edges).size !== edges.length
  ) {
    throw new Error("Invalid finite coverage route.");
  }
  for (const edge of edges) {
    const [from, to] = endpoints[edge];
    if (from !== nodes[nodes.length - 1]) {
      throw new Error("Disconnected finite coverage route.");
    }
    nodes.push(to);
  }
  if (
    nodes[nodes.length - 1] !== "exit" ||
    new Set(nodes).size !== nodes.length
  ) {
    throw new Error("Invalid finite coverage endpoints.");
  }
  const statements = nodes.filter(isStatement);
  const executesS2 = statements.includes("S2") ? "yes" : "no";
  const fee = membership === "T" ? 0 : 30;
  if ((executesS2 === "yes") !== (membership === "T") || route.fee !== fee) {
    throw new Error("Finite route does not match membership.");
  }
  return {
    membership,
    nodes,
    edges,
    statements,
    missing: edgeIds.filter((edge) => !edges.includes(edge)),
    fee,
    decision: expectedDecision,
    executesS2,
  };
}

export function currentCoverage(current: Commit | null) {
  return {
    statements: current?.trace.statements ?? [],
    edges: current?.trace.edges ?? [],
  };
}

export function suiteCoverage(seen: readonly Membership[]) {
  const traces = seen.map(traceCoverage);
  return {
    statements: statementIds.filter((id) =>
      traces.some(({ statements }) => statements.includes(id)),
    ),
    edges: edgeIds.filter((id) =>
      traces.some(({ edges }) => edges.includes(id)),
    ),
  };
}

export function coverageReducer(
  state: CoverageState,
  action: CoverageAction,
): CoverageState {
  switch (action.type) {
    case "mode": {
      if (
        (action.value !== "single" && action.value !== "compare") ||
        action.value === state.mode
      )
        return state;
      if (state.current !== null || state.seen.length > 0) {
        return { ...state, notice: "mode-blocked" };
      }
      return { ...state, mode: action.value, notice: null };
    }
    case "membership":
      if (action.value !== "T" && action.value !== "F") return state;
      return {
        ...state,
        draft: { ...state.draft, membership: action.value },
        notice: "pending",
      };
    case "predicted-edge":
      if (action.value !== "E2" && action.value !== "E3") return state;
      return {
        ...state,
        draft: { ...state.draft, predictedEdge: action.value },
        notice: "pending",
      };
    case "predicted-s2":
      if (action.value !== "yes" && action.value !== "no") return state;
      return {
        ...state,
        draft: { ...state.draft, predictedS2: action.value },
        notice: "pending",
      };
    case "commit": {
      if (!isComplete(state.draft)) return { ...state, notice: "incomplete" };
      const draft = { ...state.draft };
      const trace = traceCoverage(draft.membership);
      const repeated =
        state.mode === "compare" && state.seen.includes(trace.membership);
      return {
        ...state,
        current: {
          draft,
          trace,
          predictionsMatch:
            draft.predictedEdge === trace.decision &&
            draft.predictedS2 === trace.executesS2,
          repeated,
        },
        seen:
          state.mode === "compare" && !repeated
            ? [...state.seen, trace.membership]
            : state.seen,
        notice: "committed",
      };
    }
    case "clear-current":
      return {
        ...state,
        draft: draftEmpty(),
        current: null,
        notice: "current-cleared",
      };
    case "clear-all":
      return { ...createCoverageState(), notice: "all-cleared" };
    default:
      return state;
  }
}
