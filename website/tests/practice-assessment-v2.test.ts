import assert from "node:assert/strict";
import { test } from "node:test";
import { practiceResultSummarySchema } from "../src/features/practice/core/practiceAssessmentV2.ts";
import type { PracticeDefinition } from "../src/features/practice/core/practiceSchemas.ts";
import { assessPracticeV2 } from "../src/features/practice/registry/assessPracticeV2.ts";

const meta = {
  id: "practice-fixture",
  version: 2,
  engineVersion: 1,
  status: "published",
} as const;
const common = {
  attemptId: "40000000-0000-4000-8000-000000000121",
  practiceId: meta.id,
  practiceVersion: meta.version,
  engineVersion: meta.engineVersion,
  startedAt: "2026-01-02T03:04:05.000Z",
};

function submitted(submission: unknown) {
  return { ...common, submission };
}

test("observation assessment requires the exact configured set and explicit completion", () => {
  const definition = {
    ...meta,
    componentKey: "system-observation",
    type: "DOCUMENTATION_EDITOR",
    assessmentMethod: "UNASSESSED",
    config: { topics: ["ram", "cpu"], offerNotes: true },
  } as const;
  const submit = (body: unknown) =>
    assessPracticeV2(
      {
        ...definition,
        config: { ...definition.config, topics: [...definition.config.topics] },
      },
      submitted(body),
    );
  const result = submit({ observed: ["ram", "cpu"], confirmed: true });
  assert.deepEqual(result?.outcome, {
    assessmentMethod: "UNASSESSED",
    assessmentResult: "NOT_ASSESSED",
    completed: true,
  });
  assert.deepEqual(result?.resultSummary, {
    componentKey: "system-observation",
    engineVersion: 1,
    observed: ["cpu", "ram"],
  });
  for (const invalid of [
    { observed: ["cpu", "os"], confirmed: true },
    { observed: ["cpu", "cpu"], confirmed: true },
    { observed: ["cpu", "ram"], confirmed: false },
    { observed: ["cpu", "ram"], confirmed: true, score: 100 },
  ])
    assert.equal(submit(invalid), undefined);
});

const boundary = {
  ...meta,
  componentKey: "boundary-values",
  type: "SIMULATOR",
  assessmentMethod: "AUTOMATIC",
  config: {
    minimum: Number.MIN_SAFE_INTEGER + 2,
    maximum: Number.MAX_SAFE_INTEGER - 2,
    technique: "three-value",
  },
} as const;

test("boundary v1 preserves JS-safe extremes, overlap and failure-independent completion", () => {
  const { minimum: min, maximum: max } = boundary.config;
  const exact = [min - 1, min, min + 1, max - 1, max, max + 1];
  const outcome = assessPracticeV2(
    boundary,
    submitted({ values: exact.toReversed() }),
  );
  assert.equal(outcome?.outcome.assessmentResult, "PASSED");
  assert.ok(
    practiceResultSummarySchema.safeParse(outcome?.resultSummary).success,
  );
  const wrong = assessPracticeV2(
    boundary,
    submitted({ values: [min - 2, max] }),
  );
  assert.equal(wrong?.outcome.assessmentResult, "FAILED");
  assert.equal(wrong?.outcome.completed, true);
  assert.equal(
    assessPracticeV2(boundary, submitted({ values: [min - 3] })),
    undefined,
  );
  const overlap = {
    ...boundary,
    config: { minimum: 42, maximum: 42, technique: "three-value" },
  };
  assert.equal(
    assessPracticeV2(overlap, submitted({ values: [43, 42, 41] }))?.outcome
      .assessmentResult,
    "PASSED",
  );
});

const registration = {
  ...meta,
  componentKey: "registration-report",
  type: "TESTING_SANDBOX",
  assessmentMethod: "SELF_ASSESSMENT",
  config: {
    minimumAliasLength: 3,
    maximumAliasLength: 12,
    minimumAge: 18,
    maximumAge: 60,
    defects: ["accept-short-alias", "reject-upper-age"],
  },
} satisfies Pick<
  PracticeDefinition,
  | "id"
  | "version"
  | "engineVersion"
  | "componentKey"
  | "type"
  | "assessmentMethod"
  | "config"
  | "status"
>;
const report = {
  title: "Synthetic finding",
  steps: "Enter the sample alias\nSubmit the form",
  expected: "Rejection",
  actual: "Acceptance",
};

test("report assessment recomputes synthetic decisions and keeps raw evidence out of history", () => {
  const input = {
    scenario: { alias: "ab", age: 20 },
    report,
    acknowledged: ["steps", "expected", "actual"],
  };
  const outcome = assessPracticeV2(registration, submitted(input));
  assert.equal(outcome?.outcome.assessmentResult, "SELF_ASSESSED");
  assert.deepEqual(outcome?.resultSummary, {
    componentKey: "registration-report",
    engineVersion: 1,
    expectedDecision: "alias-length",
    actualDecision: "accepted",
  });
  assert.equal(
    assessPracticeV2(
      registration,
      submitted({ ranScenario: true, acknowledged: input.acknowledged }),
    ),
    undefined,
  );
  assert.equal(
    assessPracticeV2(
      registration,
      submitted({ ...input, acknowledged: ["steps", "steps", "actual"] }),
    ),
    undefined,
  );
  assert.equal(
    assessPracticeV2(
      registration,
      submitted({ ...input, report: { ...report, steps: "  " } }),
    ),
    undefined,
  );
  assert.equal(
    assessPracticeV2(
      registration,
      submitted({ ...input, scenario: { alias: "not valid", age: 20 } }),
    ),
    undefined,
  );
});

test("assessment refuses stale, unsupported, hidden or forged definitions and wire values", () => {
  const request = submitted({ values: [boundary.config.minimum] });
  assert.ok(assessPracticeV2(boundary, request));
  assert.equal(
    assessPracticeV2({ ...boundary, version: 3 }, request),
    undefined,
  );
  assert.equal(
    assessPracticeV2({ ...boundary, engineVersion: 2 }, request),
    undefined,
  );
  assert.equal(
    assessPracticeV2({ ...boundary, type: "PROJECT_LAB" }, request),
    undefined,
  );
  assert.equal(
    assessPracticeV2({ ...boundary, status: "archived" }, request),
    undefined,
  );
  assert.equal(
    assessPracticeV2(boundary, { ...request, score: 100 }),
    undefined,
  );
  assert.equal(
    practiceResultSummarySchema.safeParse({
      componentKey: "registration-report",
      engineVersion: 2,
      expectedDecision: "accepted",
      actualDecision: "accepted",
    }).success,
    false,
  );
});
