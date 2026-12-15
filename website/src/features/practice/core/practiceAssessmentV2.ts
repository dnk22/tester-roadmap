import { z } from "astro/zod";
import {
  observationConfig,
  observationSubmission,
  completeObservation,
} from "../exercises/editors/system-observation/model.ts";
import {
  observationReportConfig,
  observationReportSubmission,
  observationSource,
} from "../exercises/editors/system-observation/report.ts";
import {
  boundaryConfig,
  boundarySubmission,
  gradeBoundary,
} from "../exercises/simulators/boundary-values/model.ts";
import {
  bugReportDraft,
  completeReportReview,
  registrationDecision,
  registrationFixtureConfig,
  registrationReportSubmission,
  runSyntheticRegistration,
} from "../exercises/sandboxes/registration-report/model.ts";
import type { PracticeOutcome, PracticeSubmission } from "./practiceSchemas.ts";

const orderedUnique = (values: readonly number[]) =>
  values.every(
    (value, index) => index === 0 || (values[index - 1] ?? value) < value,
  );
const exactDifference = (
  left: readonly number[],
  right: readonly number[],
  difference: readonly number[],
) => {
  const expected = left.filter((item) => !right.includes(item));
  return (
    expected.length === difference.length &&
    expected.every((item, index) => item === difference[index])
  );
};

const observationSummary = z.discriminatedUnion("engineVersion", [
  z.strictObject({
    componentKey: z.literal("system-observation"),
    engineVersion: z.literal(1),
    observed: observationSubmission.shape.observed,
  }),
  z.strictObject({
    componentKey: z.literal("system-observation"),
    engineVersion: z.literal(2),
    source: observationSource,
    completedFields: z.literal(9),
  }),
]);

export const practiceResultSummarySchema = z.discriminatedUnion(
  "componentKey",
  [
    observationSummary,
    z
      .strictObject({
        componentKey: z.literal("boundary-values"),
        engineVersion: z.literal(1),
        selected: boundarySubmission.shape.values,
        expected: boundarySubmission.shape.values,
        missing: z.array(z.int()).max(6),
        extra: z.array(z.int()).max(4),
      })
      .refine(
        ({ selected, expected, missing, extra }) =>
          orderedUnique(selected) &&
          orderedUnique(expected) &&
          expected.length >= 3 &&
          expected.length <= 6 &&
          exactDifference(expected, selected, missing) &&
          exactDifference(selected, expected, extra),
      ),
    z.strictObject({
      componentKey: z.literal("registration-report"),
      engineVersion: z.literal(1),
      expectedDecision: registrationDecision,
      actualDecision: registrationDecision,
    }),
  ],
);

export type PracticeResultSummary = z.infer<typeof practiceResultSummarySchema>;

export type PracticeEngineAssessment = (
  config: unknown,
  submission: unknown,
) =>
  | Readonly<{
      submission: PracticeSubmission["submission"];
      outcome: PracticeOutcome;
      resultSummary: PracticeResultSummary;
    }>
  | undefined;

export const assessObservationV1: PracticeEngineAssessment = (config, body) => {
  const def = observationConfig.safeParse(config);
  const input = observationSubmission.safeParse(body);
  if (!def.success || !input.success) return undefined;
  const outcome = completeObservation(def.data, input.data);
  if (!outcome) return undefined;
  return {
    submission: { ...input.data, observed: input.data.observed.toSorted() },
    outcome,
    resultSummary: {
      componentKey: "system-observation",
      engineVersion: 1,
      observed: input.data.observed.toSorted(),
    },
  };
};

export const assessObservationV2: PracticeEngineAssessment = (config, body) => {
  const input = observationReportSubmission.safeParse(body);
  if (!observationReportConfig.safeParse(config).success || !input.success)
    return undefined;
  return {
    submission: input.data,
    outcome: {
      assessmentMethod: "UNASSESSED",
      assessmentResult: "NOT_ASSESSED",
      completed: true,
    },
    resultSummary: {
      componentKey: "system-observation",
      engineVersion: 2,
      source: input.data.source,
      completedFields: 9,
    },
  };
};

export const assessBoundaryV1: PracticeEngineAssessment = (config, body) => {
  const def = boundaryConfig.safeParse(config);
  const input = boundarySubmission.safeParse(body);
  if (!def.success || !input.success) return undefined;
  const assessed = gradeBoundary(def.data, input.data);
  if (!assessed) return undefined;
  const selected = input.data.values.toSorted((a, b) => a - b);
  return {
    submission: { values: selected },
    outcome: assessed.outcome,
    resultSummary: {
      componentKey: "boundary-values",
      engineVersion: 1,
      selected,
      expected: assessed.expected,
      missing: assessed.missing,
      extra: assessed.extra,
    },
  };
};

export const assessRegistrationReportV1: PracticeEngineAssessment = (
  config,
  body,
) => {
  const def = registrationFixtureConfig.safeParse(config);
  const input = registrationReportSubmission.safeParse(body);
  if (!def.success || !input.success) return undefined;
  const { scenario, report, acknowledged } = input.data;
  const simulated = runSyntheticRegistration(def.data, scenario);
  const outcome = completeReportReview({ ranScenario: true, acknowledged });
  if (!simulated || !outcome || !bugReportDraft(report)) return undefined;
  return {
    submission: { scenario, report, acknowledged: acknowledged.toSorted() },
    outcome,
    resultSummary: {
      componentKey: "registration-report",
      engineVersion: 1,
      expectedDecision: simulated.expected,
      actualDecision: simulated.actual,
    },
  };
};
