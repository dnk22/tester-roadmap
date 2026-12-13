import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "astro/zod";
import { validateContent } from "../src/features/content/validateContent.ts";
import {
  localizePractice,
  practiceDefinitionSchema,
  practiceOutcomeSchema,
  practiceSubmissionSchema,
} from "../src/features/practice/core/practiceSchemas.ts";
import {
  validatePractices,
  type ResolvePracticeEngine,
} from "../src/features/practice/core/validatePractices.ts";

const metadata = {
  title: "Fixture",
  description: "Technical fixture",
  status: "published",
  order: 1,
};
const curriculum = validateContent([
  {
    source: "domain",
    data: {
      ...metadata,
      kind: "domain",
      id: "fixture-domain",
      slug: "fixture-domain",
      group: "foundational-knowledge",
    },
  },
  {
    source: "module-one",
    data: {
      ...metadata,
      kind: "module",
      id: "module-one",
      slug: "module-one",
      domainId: "fixture-domain",
    },
  },
  {
    source: "module-two",
    data: {
      ...metadata,
      kind: "module",
      id: "module-two",
      slug: "module-two",
      order: 2,
      domainId: "fixture-domain",
    },
  },
  {
    source: "draft-module",
    data: {
      ...metadata,
      kind: "module",
      id: "draft-module",
      slug: "draft-module",
      order: 3,
      domainId: "fixture-domain",
      status: "draft",
    },
  },
  {
    source: "lesson-one",
    data: {
      ...metadata,
      kind: "lesson",
      id: "lesson-one",
      slug: "lesson-one",
      moduleId: "module-one",
      version: 1,
    },
  },
  {
    source: "lesson-two",
    data: {
      ...metadata,
      kind: "lesson",
      id: "lesson-two",
      slug: "lesson-two",
      moduleId: "module-two",
      version: 1,
    },
  },
  {
    source: "draft-lesson",
    data: {
      ...metadata,
      kind: "lesson",
      id: "draft-lesson",
      slug: "draft-lesson",
      order: 2,
      moduleId: "module-one",
      version: 1,
      status: "draft",
    },
  },
]).canonical;

const fixture = {
  id: "practice-1",
  slug: "fixture-practice",
  moduleId: "module-one",
  lessonIds: ["lesson-one"],
  title: "Thực hành thử",
  description: "Dữ liệu kiểm thử",
  type: "SIMULATOR",
  objectives: ["Thử dữ liệu"],
  context: "Chỉ dùng khi kiểm thử",
  tasks: [{ id: "first-task", description: "Bước thử", hint: "Gợi ý thử" }],
  componentKey: "fixture-engine",
  engineVersion: 1,
  config: { seed: 2 },
  assessmentMethod: "AUTOMATIC",
  version: 2,
  status: "published",
};

const english = {
  translatedFromVersion: 2,
  title: "Test practice",
  description: "Fixture data",
  objectives: ["Try the fixture"],
  context: "For tests only",
  tasks: [{ id: "first-task", description: "Test step", hint: "Test hint" }],
};

const resolve: ResolvePracticeEngine = (key, version) =>
  key === "fixture-engine" && version === 1
    ? {
        type: "SIMULATOR",
        assessmentMethod: "AUTOMATIC",
        configSchema: z.strictObject({ seed: z.number().int() }),
      }
    : undefined;

function validate(data: unknown, resolveEngine = resolve) {
  return validatePractices(
    [{ source: "practice-fixture.json", data }],
    curriculum,
    resolveEngine,
  );
}

function withConfigSchema(configSchema: z.ZodType): ResolvePracticeEngine {
  return () => ({
    type: "SIMULATOR",
    assessmentMethod: "AUTOMATIC",
    configSchema,
  });
}

test("practice definition admits referenced and standalone exercises from a validated curriculum", () => {
  assert.equal(validate(fixture)[0]?.id, "practice-1");
  assert.deepEqual(validate({ ...fixture, lessonIds: [] })[0]?.lessonIds, []);
  assert.deepEqual(
    validate({
      ...fixture,
      status: "draft",
      moduleId: "draft-module",
      lessonIds: [],
    })[0]?.references,
    [],
  );
});

test("practice definition rejects invalid identifiers, versions, missing work, unknown fields and non-object config", () => {
  for (const invalid of [
    { id: "Bad ID" },
    { slug: "../outside" },
    { version: 0 },
    { engineVersion: 1.5 },
    { estimatedMinutes: -1 },
    { type: "UNSUPPORTED" },
    { status: "live" },
    { objectives: [] },
    { tasks: [] },
    { tasks: [{ id: "x", description: " " }] },
    { config: [] },
    { config: { seed: Infinity } },
    { config: { seed: new Date() } },
    { unexpected: true },
  ])
    assert.equal(
      practiceDefinitionSchema.safeParse({ ...fixture, ...invalid }).success,
      false,
      JSON.stringify(invalid),
    );
});

test("practice definition reuses validated resource URL shape", () => {
  const reference = {
    title: "Fixture guide",
    url: "https://example.com/guide",
    type: "documentation",
    provider: "Example",
    language: "en",
    access: "free",
    importance: "optional",
  };
  assert.equal(
    practiceDefinitionSchema.safeParse({ ...fixture, references: [reference] })
      .success,
    true,
  );
  assert.equal(
    practiceDefinitionSchema.safeParse({
      ...fixture,
      references: [{ ...reference, url: "javascript:void(0)" }],
    }).success,
    false,
  );
});

test("practice definition rejects duplicate task and related lesson IDs", () => {
  assert.throws(
    () => validate({ ...fixture, tasks: [...fixture.tasks, ...fixture.tasks] }),
    /practice-fixture\.json · practice-1 · tasks\.1\.id: Duplicate task ID/,
  );
  assert.throws(
    () => validate({ ...fixture, lessonIds: ["lesson-one", "lesson-one"] }),
    /Duplicate related lesson ID/,
  );
});

test("practice definitions require global IDs and independent route slugs", () => {
  const sources = (data: unknown) => [
    { source: "first.json", data: fixture },
    { source: "second.json", data },
  ];
  assert.throws(
    () => validatePractices(sources(fixture), curriculum, resolve),
    /Duplicate practice ID[\s\S]*Duplicate practice route slug/,
  );
  assert.throws(
    () =>
      validatePractices(
        sources({ ...fixture, id: "practice-2" }),
        curriculum,
        resolve,
      ),
    /Duplicate practice route slug/,
  );
  assert.equal(
    validatePractices(
      sources({
        ...fixture,
        id: "practice-2",
        slug: "second-practice",
        moduleId: "module-two",
        lessonIds: ["lesson-two"],
      }),
      curriculum,
      resolve,
    ).length,
    2,
  );
});

test("practice relationships reject unknown or cross-module lessons and missing parents", () => {
  assert.throws(
    () => validate({ ...fixture, moduleId: "unknown" }),
    /moduleId: Unknown module/,
  );
  assert.throws(
    () => validate({ ...fixture, lessonIds: ["missing", "lesson-two"] }),
    /lessonIds\.0:[\s\S]*lessonIds\.1:/,
  );
});

test("published practice cannot use a draft module or a draft related lesson", () => {
  assert.throws(
    () => validate({ ...fixture, moduleId: "draft-module", lessonIds: [] }),
    /published module and domain/,
  );
  assert.throws(
    () => validate({ ...fixture, lessonIds: ["draft-lesson"] }),
    /unpublished lesson/,
  );
  assert.equal(
    validate({ ...fixture, status: "draft", lessonIds: ["draft-lesson"] })
      .length,
    1,
  );
});

test("practice validates explicit component/version, type, assessment and model config", () => {
  assert.throws(
    () => validate({ ...fixture, componentKey: "unknown" }),
    /Unsupported component\/engine version/,
  );
  assert.throws(
    () => validate({ ...fixture, engineVersion: 2 }),
    /fixture-engine@2/,
  );
  assert.throws(
    () =>
      validate({
        ...fixture,
        type: "TESTING_SANDBOX",
        assessmentMethod: "UNASSESSED",
      }),
    /type: Practice type[\s\S]*assessmentMethod: Assessment/,
  );
  assert.throws(
    () => validate({ ...fixture, config: { seed: "2" } }),
    /config\.seed:/,
  );
  assert.throws(
    () => validate({ ...fixture, config: { seed: 2, extra: 3 } }),
    /config: Unrecognized key/,
  );
});

test("engine normalization returns defaults and trims without changing source input", () => {
  const resolver = withConfigSchema(
    z.strictObject({
      seed: z.number().int().default(2),
      labels: z.array(z.string().trim()),
    }),
  );
  const config = { labels: ["  first ", " second"] };
  const data = { ...fixture, config };
  const [normalized] = validate(data, resolver);
  assert.deepEqual(normalized?.config, {
    seed: 2,
    labels: ["first", "second"],
  });
  assert.deepEqual(validate(data, resolver), [normalized]);
  assert.deepEqual(validate(normalized, resolver), [normalized]);
  assert.deepEqual(config, { labels: ["  first ", " second"] });
});

test("engine normalization rejects non-JSON-object output with source and practice context", () => {
  const cycle: Record<string, unknown> = {};
  cycle.self = cycle;
  for (const output of [
    null,
    true,
    [1],
    new Date(),
    { nested: { score: Infinity } },
    { nested: { date: new Date() } },
    { seed: undefined },
    { seed: () => 1 },
    { nested: Object.create({ score: 5 }) },
    cycle,
  ]) {
    const resolver = withConfigSchema(z.unknown().transform(() => output));
    assert.throws(
      () => validate(fixture, resolver),
      /practice-fixture\.json · practice-1 · config:.*JSON object/,
    );
  }
});

test("engine normalization rejects output that changes or fails on revalidation", () => {
  const model = z.strictObject({ seed: z.number().int() });
  for (const schema of [
    model.transform(({ seed }) => ({ seed: seed + 1 })),
    model.transform(({ seed }) => ({ normalizedSeed: seed })),
  ]) {
    assert.throws(
      () => validate(fixture, withConfigSchema(schema)),
      /config:.*idempotent/,
    );
  }
});

test("engine normalization rejects unstable defaults for the same source", () => {
  let seed = 0;
  const schema = z.strictObject({ seed: z.number().default(() => ++seed) });
  assert.throws(
    () => validate({ ...fixture, config: {} }, withConfigSchema(schema)),
    /config:.*deterministic/,
  );
});

test("practice locale selects canon or a full matching translation", () => {
  const definition = practiceDefinitionSchema.parse({ ...fixture, english });
  const en = localizePractice(definition, "en");
  assert.deepEqual([en.contentLocale, en.isFallback], ["en", false]);
  assert.equal(en.presentation.tasks[0]?.hint, "Test hint");
  assert.equal(
    localizePractice(definition, "vi").presentation.title,
    fixture.title,
  );
});

test("missing or stale English falls back as a whole even if an old task was removed", () => {
  for (const translation of [
    undefined,
    {
      ...english,
      translatedFromVersion: 1,
      tasks: [{ id: "removed", description: "Old task" }],
    },
  ]) {
    const definition = practiceDefinitionSchema.parse({
      ...fixture,
      english: translation,
    });
    const chosen = localizePractice(definition, "en");
    assert.deepEqual([chosen.contentLocale, chosen.isFallback], ["vi", true]);
    assert.deepEqual(chosen.presentation.tasks, fixture.tasks);
    assert.equal(chosen.presentation.description, fixture.description);
  }
});

test("a current translation cannot redefine tasks or share a newer identity", () => {
  assert.throws(
    () =>
      validate({
        ...fixture,
        english: { ...english, translatedFromVersion: 3 },
      }),
    /cannot be newer/,
  );
  assert.throws(
    () =>
      validate({
        ...fixture,
        english: {
          ...english,
          tasks: [{ id: "other", description: "Wrong task" }],
        },
      }),
    /preserve canonical task IDs/,
  );
  assert.throws(
    () =>
      validate({
        ...fixture,
        english: {
          ...english,
          tasks: [{ id: "first-task", description: "Missing hint" }],
        },
      }),
    /hint availability/,
  );
  assert.throws(
    () =>
      validate({ ...fixture, english: { ...english, config: { seed: 4 } } }),
    /Unrecognized key/,
  );
});

test("practice submission validates logical identity and JSON without trusting client outcome", () => {
  const submission = {
    attemptId: "00000000-0000-4000-8000-000000000001",
    practiceId: fixture.id,
    practiceVersion: 2,
    engineVersion: 1,
    startedAt: "2026-12-12T00:00:00Z",
    submission: { values: [1, 2] },
  };
  assert.deepEqual(practiceSubmissionSchema.parse(submission), submission);
  for (const invalid of [
    { practiceVersion: "2" },
    { startedAt: "2026-02-30T00:00:00Z" },
    { attemptId: "invalid" },
    { submission: [1] },
    { completed: true },
  ])
    assert.equal(
      practiceSubmissionSchema.safeParse({ ...submission, ...invalid }).success,
      false,
    );
});

test("assessment outcomes and completion are independent, with no shared quiz threshold", () => {
  for (const completed of [true, false]) {
    for (const assessmentResult of ["PASSED", "FAILED"])
      assert.equal(
        practiceOutcomeSchema.safeParse({
          assessmentMethod: "AUTOMATIC",
          assessmentResult,
          completed,
        }).success,
        true,
      );
  }
  assert.equal(
    practiceOutcomeSchema.safeParse({
      assessmentMethod: "UNASSESSED",
      assessmentResult: "NOT_ASSESSED",
      completed: true,
    }).success,
    true,
  );
  assert.equal(
    practiceOutcomeSchema.safeParse({
      assessmentMethod: "SELF_ASSESSMENT",
      assessmentResult: "SELF_ASSESSED",
      completed: true,
    }).success,
    true,
  );
  assert.equal(
    practiceOutcomeSchema.safeParse({
      assessmentMethod: "SELF_ASSESSMENT",
      assessmentResult: "PASSED",
      completed: true,
    }).success,
    false,
  );
  assert.equal(
    practiceOutcomeSchema.safeParse({
      assessmentMethod: "AUTOMATIC",
      assessmentResult: "FAILED",
    }).success,
    false,
  );
});
