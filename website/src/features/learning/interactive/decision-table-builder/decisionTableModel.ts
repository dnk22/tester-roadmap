export type Bit = "T" | "F";
export type Tuple = "TT" | "TF" | "FT" | "FF";
export type FullRule = "R1" | "R2" | "R3" | "R4";
export type ReducedRule = "M" | "H" | "L";
export type Fee = 0 | 30;
export type SlotId = 0 | 1 | 2 | 3;
export type ConditionChoice = "member" | "threshold" | "output";
export type MergeChoice = "merge" | "keep" | "exclude";
export type ChangeChoice = "same" | "different";
export type CaseId = "case-1" | "case-2" | "case-3" | "case-4";
export const SLOT_IDS = [0, 1, 2, 3] as const;
export const TUPLES = ["TT", "TF", "FT", "FF"] as const;
export const FULL_RULES = ["R1", "R2", "R3", "R4"] as const;
export const REDUCED_RULES = ["M", "H", "L"] as const;
export const CASE_IDS = ["case-1", "case-2", "case-3", "case-4"] as const;
export const CLASS_CHOICES = ["member", "threshold", "output"] as const;
export const FEE_CHOICES = [0, 30] as const;
const full: Record<Tuple, FullRule> = {
  TT: "R1",
  TF: "R2",
  FT: "R3",
  FF: "R4",
};
const reduced: Record<FullRule, ReducedRule> = {
  R1: "M",
  R2: "M",
  R3: "H",
  R4: "L",
};
export const DATA: Readonly<
  Record<CaseId, { member: boolean; subtotal: 499 | 500 }>
> = {
  "case-1": { member: true, subtotal: 500 },
  "case-2": { member: false, subtotal: 500 },
  "case-3": { member: false, subtotal: 499 },
  "case-4": { member: true, subtotal: 499 },
};

export function tupleOf(
  member: Bit | null,
  threshold: Bit | null,
): Tuple | null {
  if (member === null || threshold === null) return null;
  return member === "T"
    ? threshold === "T"
      ? "TT"
      : "TF"
    : threshold === "T"
      ? "FT"
      : "FF";
}
export function ruleFor(tuple: Tuple) {
  const fullRule = full[tuple];
  const fee: Fee = tuple === "FF" ? 30 : 0;
  return { tuple, full: fullRule, reduced: reduced[fullRule], fee };
}
export function resultFor(id: CaseId) {
  const { member, subtotal } = DATA[id];
  return ruleFor(
    member ? (subtotal >= 500 ? "TT" : "TF") : subtotal >= 500 ? "FT" : "FF",
  );
}
export type Snapshot = { tuple: Tuple; prediction: Fee };
export type Slot = {
  member: Bit | null;
  threshold: Bit | null;
  prediction: Fee | null;
  checked: Snapshot | null;
  needed: "conditions" | "prediction" | null;
};
export type CaseDraft = {
  data: CaseId | null;
  rule: FullRule | null;
  fee: Fee | null;
};
export type CaseRecord = { data: CaseId; rule: FullRule; fee: Fee };
export type SuiteAttempt = {
  record: CaseRecord;
  duplicate: boolean;
  coveredFull: boolean;
  coveredReduced: boolean;
};
export type BuilderState = {
  classification: ConditionChoice[];
  classificationResult: "count" | "correct" | "output" | null;
  scaffold: boolean;
  slots: readonly Slot[];
  editor: SlotId;
  targets: SlotId[];
  reveal: boolean;
  first: MergeChoice | null;
  firstChecked: MergeChoice | null;
  second: ChangeChoice | null;
  secondChecked: ChangeChoice | null;
  cases: CaseRecord[];
  draft: CaseDraft;
  attempt: SuiteAttempt | null;
  missingCaseInput: boolean;
  c2: boolean;
};
const emptyDraft = (): CaseDraft => ({ data: null, rule: null, fee: null });
export const emptySlot = (): Slot => ({
  member: null,
  threshold: null,
  prediction: null,
  checked: null,
  needed: null,
});
export function initialState(): BuilderState {
  return {
    classification: [],
    classificationResult: null,
    scaffold: false,
    slots: SLOT_IDS.map(emptySlot),
    editor: 0,
    targets: [],
    reveal: false,
    first: null,
    firstChecked: null,
    second: null,
    secondChecked: null,
    cases: [],
    draft: emptyDraft(),
    attempt: null,
    missingCaseInput: false,
    c2: false,
  };
}
export function checkedTuples(state: BuilderState) {
  return TUPLES.filter((t) => state.slots.some((s) => s.checked?.tuple === t));
}
export function fullVisible(state: BuilderState) {
  return state.reveal || checkedTuples(state).length === TUPLES.length;
}
export function reducedVisible(state: BuilderState) {
  return (
    fullVisible(state) &&
    state.firstChecked !== null &&
    state.secondChecked !== null
  );
}
export function duplicates(state: BuilderState) {
  return TUPLES.flatMap((tuple) => {
    const slots = SLOT_IDS.filter((i) => {
      const s = state.slots[i];
      return s && tupleOf(s.member, s.threshold) === tuple;
    });
    return slots.length > 1
      ? [
          {
            tuple,
            slots,
            conflict:
              new Set(
                slots
                  .map((i) => state.slots[i]?.prediction)
                  .filter((v) => v !== null && v !== undefined),
              ).size > 1,
          },
        ]
      : [];
  });
}
export function missingTuples(state: BuilderState) {
  return TUPLES.filter(
    (t) => !state.slots.some((s) => tupleOf(s.member, s.threshold) === t),
  );
}
export function coverage(records: readonly CaseRecord[]) {
  const results = records.map((x) => resultFor(x.data));
  return {
    full: FULL_RULES.filter((r) => results.some((x) => x.full === r)),
    reduced: REDUCED_RULES.filter((r) => results.some((x) => x.reduced === r)),
  };
}
export function starterSuite(records: readonly CaseRecord[]) {
  const ids = new Set(records.map((r) => r.data));
  return (
    ids.size === 3 &&
    ids.has("case-1") &&
    ids.has("case-2") &&
    ids.has("case-3")
  );
}
export type BuilderAction =
  | { type: "class-toggle"; choice: ConditionChoice }
  | { type: "class-check" }
  | { type: "select-slot"; slot: SlotId }
  | {
      type: "slot-bit";
      slot: SlotId;
      condition: "member" | "threshold";
      value: Bit;
    }
  | { type: "slot-prediction"; slot: SlotId; value: Fee }
  | { type: "target-toggle"; slot: SlotId }
  | { type: "check-slots" }
  | { type: "reveal" }
  | { type: "first-select"; choice: MergeChoice }
  | { type: "first-check" }
  | { type: "second-select"; choice: ChangeChoice }
  | { type: "second-check" }
  | { type: "case-data"; data: CaseId }
  | { type: "case-rule"; rule: FullRule }
  | { type: "case-fee"; fee: Fee }
  | { type: "case-add" }
  | { type: "case-remove"; data: CaseId }
  | { type: "case-clear" }
  | { type: "c2-toggle" }
  | { type: "reset" };

function toggle<T>(items: readonly T[], value: T): T[] {
  return items.includes(value)
    ? items.filter((x) => x !== value)
    : [...items, value];
}
function updateSlot(
  state: BuilderState,
  id: SlotId,
  update: (slot: Slot) => Slot,
): BuilderState {
  return {
    ...state,
    slots: state.slots.map((s, i) => (i === id ? update(s) : s)),
  };
}
function updateCase(state: BuilderState, draft: CaseDraft) {
  return reducedVisible(state)
    ? { ...state, draft, missingCaseInput: false, attempt: null }
    : state;
}

export function reduceBuilder(
  state: BuilderState,
  action: BuilderAction,
): BuilderState {
  switch (action.type) {
    case "class-toggle":
      return {
        ...state,
        classification: toggle(state.classification, action.choice),
        classificationResult: null,
      };
    case "class-check": {
      const classificationResult =
        state.classification.length !== 2
          ? "count"
          : state.classification.includes("output")
            ? "output"
            : "correct";
      return {
        ...state,
        classificationResult,
        scaffold: state.scaffold || state.classification.length === 2,
      };
    }
    case "select-slot":
      return { ...state, editor: action.slot };
    case "slot-bit":
      return updateSlot(state, action.slot, (s) =>
        s[action.condition] === action.value
          ? s
          : {
              ...s,
              [action.condition]: action.value,
              checked: null,
              needed: null,
            },
      );
    case "slot-prediction":
      return updateSlot(state, action.slot, (s) =>
        s.prediction === action.value
          ? s
          : { ...s, prediction: action.value, checked: null, needed: null },
      );
    case "target-toggle":
      return { ...state, targets: toggle(state.targets, action.slot) };
    case "check-slots":
      return {
        ...state,
        slots: state.slots.map((s, i) => {
          if (!SLOT_IDS.some((id) => id === i && state.targets.includes(id)))
            return s;
          const tuple = tupleOf(s.member, s.threshold);
          if (tuple === null)
            return { ...s, checked: null, needed: "conditions" };
          if (s.prediction === null)
            return { ...s, checked: null, needed: "prediction" };
          return {
            ...s,
            checked: { tuple, prediction: s.prediction },
            needed: null,
          };
        }),
      };
    case "reveal":
      return { ...state, reveal: true, scaffold: true };
    case "first-select":
      return fullVisible(state) && state.first !== action.choice
        ? { ...state, first: action.choice, firstChecked: null }
        : state;
    case "first-check":
      return fullVisible(state) && state.first !== null
        ? { ...state, firstChecked: state.first }
        : state;
    case "second-select":
      return fullVisible(state) &&
        state.firstChecked !== null &&
        state.second !== action.choice
        ? { ...state, second: action.choice, secondChecked: null }
        : state;
    case "second-check":
      return fullVisible(state) &&
        state.firstChecked !== null &&
        state.second !== null
        ? { ...state, secondChecked: state.second }
        : state;
    case "case-data":
      return updateCase(state, { ...state.draft, data: action.data });
    case "case-rule":
      return updateCase(state, { ...state.draft, rule: action.rule });
    case "case-fee":
      return updateCase(state, { ...state.draft, fee: action.fee });
    case "case-add": {
      if (!reducedVisible(state)) return state;
      const { data, rule, fee } = state.draft;
      if (data === null || rule === null || fee === null)
        return { ...state, missingCaseInput: true, attempt: null };
      const record = { data, rule, fee };
      const duplicate = state.cases.some((r) => r.data === data);
      const prior = coverage(state.cases);
      const result = resultFor(data);
      const coveredFull = prior.full.includes(result.full);
      const coveredReduced = prior.reduced.includes(result.reduced);
      return {
        ...state,
        cases: duplicate ? state.cases : [...state.cases, record],
        attempt: { record, duplicate, coveredFull, coveredReduced },
        missingCaseInput: false,
        c2: duplicate ? state.c2 : false,
      };
    }
    case "case-remove":
      return reducedVisible(state) &&
        state.cases.some((r) => r.data === action.data)
        ? {
            ...state,
            cases: state.cases.filter((r) => r.data !== action.data),
            attempt: null,
            c2: false,
          }
        : state;
    case "case-clear":
      return reducedVisible(state)
        ? {
            ...state,
            cases: [],
            draft: emptyDraft(),
            attempt: null,
            missingCaseInput: false,
            c2: false,
          }
        : state;
    case "c2-toggle":
      return reducedVisible(state) && starterSuite(state.cases)
        ? { ...state, c2: !state.c2 }
        : state;
    case "reset":
      return initialState();
  }
}
