import assert from "node:assert/strict";
import { test } from "node:test";
import {
  completeObservation,
  observationConfig,
  observationNote,
} from "../src/features/practice/exercises/editors/system-observation/model.ts";
import {
  boundaryChoices,
  boundaryConfig,
  boundaryTargets,
  gradeBoundary,
} from "../src/features/practice/exercises/simulators/boundary-values/model.ts";
import {
  bugReportDraft,
  completeReportReview,
  registrationFixtureConfig,
  runSyntheticRegistration,
} from "../src/features/practice/exercises/sandboxes/registration-report/model.ts";
import { createPracticeEngineRegistry } from "../src/features/practice/registry/practiceEngineRegistry.ts";
import {
  representativePracticeEngines,
  type LoadedPracticeExercise,
} from "../src/features/practice/registry/representativePracticeEngines.ts";

test("system observation requires explicit acknowledgement of exactly the configured topics", () => {
  const config = observationConfig.parse({
    topics: ["cpu", "ram", "storage", "os"],
    offerNotes: true,
  });
  assert.equal(
    completeObservation(config, {
      observed: ["cpu", "ram", "storage"],
      confirmed: true,
    }),
    undefined,
  );
  assert.equal(
    completeObservation(config, { observed: config.topics, confirmed: false }),
    undefined,
  );
  assert.equal(
    completeObservation(config, {
      observed: ["cpu", "ram", "storage", "cpu"],
      confirmed: true,
    }),
    undefined,
  );
  assert.deepEqual(
    completeObservation(config, {
      observed: [...config.topics].reverse(),
      confirmed: true,
    }),
    {
      assessmentMethod: "UNASSESSED",
      assessmentResult: "NOT_ASSESSED",
      completed: true,
    },
  );
  assert.equal(
    completeObservation(
      observationConfig.parse({ topics: ["ram"], offerNotes: false }),
      { observed: ["ram"], confirmed: true },
    )?.completed,
    true,
  );
  assert.equal(
    observationConfig.safeParse({ topics: ["ram", "ram"], offerNotes: true })
      .success,
    false,
  );
});

test("optional note draft is structurally bounded and is never persisted by the model", () => {
  assert.equal(observationNote("Fixture", " "), undefined);
  assert.equal(observationNote("Fixture", "x".repeat(2001)), undefined);
  assert.equal(
    observationNote("Fixture", "data:text/plain;base64,YQ=="),
    undefined,
  );
  assert.deepEqual(observationNote("Fixture note", " usage observed "), {
    artifactType: "NOTE",
    title: "Fixture note",
    content: { text: "usage observed" },
  });
});

const exampleRange = boundaryConfig.parse({
  minimum: 18,
  maximum: 60,
  technique: "three-value",
});

test("three-value boundary model generates exact inclusive examples and negative alternatives", () => {
  assert.deepEqual(boundaryTargets(exampleRange), [17, 18, 19, 59, 60, 61]);
  assert.deepEqual(
    boundaryTargets(
      boundaryConfig.parse({
        minimum: -4,
        maximum: 4,
        technique: "three-value",
      }),
    ),
    [-5, -4, -3, 3, 4, 5],
  );
  const narrow = boundaryConfig.parse({
    minimum: 4,
    maximum: 4,
    technique: "three-value",
  });
  assert.deepEqual(boundaryTargets(narrow), [3, 4, 5]);
  assert.equal(
    gradeBoundary(narrow, { values: [5, 3, 4] })?.outcome.assessmentResult,
    "PASSED",
  );
});

test("boundary config rejects incorrect versions of the technique and unsafe or reversed endpoints", () => {
  for (const input of [
    { technique: "two-value" },
    { minimum: 61 },
    { minimum: 18.1 },
    { maximum: Number.MAX_SAFE_INTEGER },
  ])
    assert.equal(
      boundaryConfig.safeParse({ ...exampleRange, ...input }).success,
      false,
    );
});

test("boundary outcomes compare the complete set, preserving assessment vs completion", () => {
  const expected = boundaryTargets(exampleRange);
  const result = gradeBoundary(exampleRange, {
    values: [...expected].reverse(),
  });
  assert.equal(result?.outcome.assessmentResult, "PASSED");
  assert.deepEqual(result?.missing, []);
  assert.deepEqual(result?.extra, []);
  const wrong = gradeBoundary(exampleRange, { values: [16, 17, 60] });
  assert.equal(wrong?.outcome.assessmentResult, "FAILED");
  assert.equal(wrong?.outcome.completed, true);
  assert.deepEqual(wrong?.missing, [18, 19, 59, 61]);
  assert.deepEqual(wrong?.extra, [16]);
});

test("boundary rejects empty, duplicate, non-integer and unknown-value payloads", () => {
  for (const values of [[], [17, 17], [18.5], [999]])
    assert.equal(gradeBoundary(exampleRange, { values }), undefined);
  assert.ok(boundaryChoices(exampleRange).includes(20));
});

const sandbox = registrationFixtureConfig.parse({
  minimumAliasLength: 3,
  maximumAliasLength: 12,
  minimumAge: 18,
  maximumAge: 60,
  defects: ["accept-short-alias", "reject-upper-age"],
});

test("synthetic registration has two repeatable functional defects and stable unaffected cases", () => {
  assert.deepEqual(
    runSyntheticRegistration(sandbox, { alias: "ab", age: 20 }),
    { expected: "alias-length", actual: "accepted" },
  );
  assert.deepEqual(
    runSyntheticRegistration(sandbox, { alias: "fixture", age: 60 }),
    { expected: "accepted", actual: "age-range" },
  );
  assert.deepEqual(
    runSyntheticRegistration(sandbox, { alias: "fixture", age: 18 }),
    { expected: "accepted", actual: "accepted" },
  );
  assert.deepEqual(
    runSyntheticRegistration(sandbox, { alias: "fixture", age: 61 }),
    { expected: "age-range", actual: "age-range" },
  );
  assert.equal(
    runSyntheticRegistration(sandbox, { alias: "", age: 22 }),
    undefined,
  );
  assert.equal(
    runSyntheticRegistration(sandbox, { alias: "synthetic", age: "22" }),
    undefined,
  );
});

test("sandbox model accepts a defect-free variant, rejects malformed seed and input", () => {
  assert.deepEqual(
    runSyntheticRegistration(
      { ...sandbox, defects: [] },
      { alias: "he", age: 60 },
    ),
    { expected: "alias-length", actual: "alias-length" },
  );
  assert.equal(
    registrationFixtureConfig.safeParse({ ...sandbox, minimumAge: 60 }).success,
    false,
  );
  assert.equal(
    registrationFixtureConfig.safeParse({
      ...sandbox,
      defects: ["reject-upper-age", "reject-upper-age"],
    }).success,
    false,
  );
  assert.equal(
    runSyntheticRegistration(sandbox, { alias: "not an alias", age: 20 }),
    undefined,
  );
});

test("bug report draft reuses BE-02 shape and refuses missing or unbounded evidence", () => {
  const input = {
    title: "Upper age unexpectedly rejected",
    steps: "Input fixture\nTry age 60",
    expected: "Accepted",
    actual: "Rejected",
  };
  assert.deepEqual(bugReportDraft(input), {
    artifactType: "BUG_REPORT",
    title: input.title,
    content: {
      steps: ["Input fixture", "Try age 60"],
      expected: "Accepted",
      actual: "Rejected",
    },
  });
  assert.equal(bugReportDraft({ ...input, expected: " " }), undefined);
  assert.equal(
    bugReportDraft({ ...input, steps: "x\n".repeat(65) }),
    undefined,
  );
});

test("report rubric requires a simulated attempt and explicit complete acknowledgement", () => {
  assert.equal(
    completeReportReview({
      ranScenario: false,
      acknowledged: ["actual", "expected", "steps"],
    }),
    undefined,
  );
  assert.equal(
    completeReportReview({
      ranScenario: true,
      acknowledged: ["steps", "steps", "actual"],
    }),
    undefined,
  );
  assert.deepEqual(
    completeReportReview({
      ranScenario: true,
      acknowledged: ["actual", "expected", "steps"],
    }),
    {
      assessmentMethod: "SELF_ASSESSMENT",
      assessmentResult: "SELF_ASSESSED",
      completed: true,
    },
  );
});

test("exactly three current engines use code-owned loaders and v1 Observation is historical only", () => {
  const registry = createPracticeEngineRegistry<LoadedPracticeExercise>(
    representativePracticeEngines,
  );
  assert.deepEqual(
    representativePracticeEngines
      .filter(({ load }) => load)
      .map(({ componentKey, engineVersion, assessmentMethod }) => [
        componentKey,
        engineVersion,
        assessmentMethod,
      ]),
    [
      ["system-observation", 2, "UNASSESSED"],
      ["boundary-values", 1, "AUTOMATIC"],
      ["registration-report", 1, "SELF_ASSESSMENT"],
    ],
  );
  assert.equal(registry.resolve("system-observation", 1)?.load, undefined);
  assert.equal(
    typeof registry.resolve("system-observation", 1)?.assess,
    "function",
  );
});
