import type { ArtifactInspectorConfig } from "../decision/decisionSchemas.ts";

type Step = ArtifactInspectorConfig["steps"][number];
type Inspection = Extract<Step, { mode: "inspect" }>;
type Status = Extract<Step, { mode: "status" }>;

export function inspectionFeedback(
  step: Inspection,
  selections: readonly string[],
) {
  const ids = new Set(selections);
  const selected = step.columns.flatMap(({ clauses }) =>
    clauses.flatMap(({ regions }) =>
      (regions ?? []).filter(({ id }) => ids.has(id)),
    ),
  );
  const pair =
    selected.length === 2
      ? step.pairs?.find(({ selections }) =>
          selections.every((id) => ids.has(id)),
        )
      : undefined;
  return {
    pair,
    selected,
    unrelated:
      !pair && selected.length === 2 ? step.unrelatedFeedback : undefined,
  };
}

export function statusFeedback(
  step: Status,
  choiceId: string,
  selections: readonly string[],
) {
  const choice = step.choices.find(({ id }) => id === choiceId);
  if (!choice) return undefined;
  const complete = step.completeEvidence?.every((id) =>
    selections.includes(id),
  );
  return {
    label: choice.label,
    text: (complete && choice.completeFeedback) || choice.feedback,
  };
}
