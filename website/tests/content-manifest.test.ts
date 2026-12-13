import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { z } from "astro/zod";
import {
  lessonMetadataSchema,
  semanticVersionSchema,
} from "../src/features/content/contentSchemas.ts";
import {
  buildContentManifest,
  manifestSourcesSchema,
  verifyContentManifest,
} from "../src/features/content/manifest/contentManifest.ts";
import {
  serializeContentManifest,
  serializeSemanticManifest,
} from "../src/features/content/manifest/canonicalManifest.ts";
import { practiceDefinitionSchema } from "../src/features/practice/core/practiceSchemas.ts";
import {
  designatedAssessmentSchema,
  questionPoolSchema,
} from "../src/features/quiz/core/quizSchemas.ts";

function seed() {
  return manifestSourcesSchema.parse(
    JSON.parse(
      readFileSync(
        new URL("./fixtures/content-manifest/bundle.json", import.meta.url),
        "utf8",
      ),
    ),
  );
}
function edit(
  source: { source: string; data: unknown },
  fields: Record<string, unknown>,
) {
  return { ...source, data: { ...(source.data as object), ...fields } };
}

const revision = "a".repeat(40);
const versionLimit = 2_147_483_647;
const engineSchema = z.strictObject({
  label: z.string().trim(),
  seed: z.number().int().default(17),
  options: z.record(z.string(), z.array(z.number().int())),
});
const resolve = (key: string, version: number) =>
  key === "testing-simulator" && version === 1
    ? {
        type: "SIMULATOR" as const,
        assessmentMethod: "AUTOMATIC" as const,
        configSchema: engineSchema,
      }
    : undefined;

const practice = {
  id: "fixture-practice",
  slug: "fixture-practice",
  moduleId: "fixture-module",
  lessonIds: ["fixture-lesson"],
  title: "Ví dụ cô lập",
  description: "Nội dung không công khai",
  objectives: ["Xem mô phỏng"],
  context: "Fixture",
  tasks: [{ id: "fixture-step", description: "Bước thử" }],
  type: "SIMULATOR",
  componentKey: "testing-simulator",
  engineVersion: 1,
  config: { label: " input  ", options: { 2: [3, 5], 10: [7, 11] } },
  assessmentMethod: "AUTOMATIC",
  version: 1,
  status: "published",
};

test("fixture manifest is schema version 1 with explicit defaults and an independently fixed SHA-256 vector", () => {
  const manifest = buildContentManifest(seed(), revision, resolve);
  assert.equal(manifest.schemaVersion, 1);
  assert.equal(manifest.sourceRevision, revision);
  assert.deepEqual(
    manifest.assessments.map((entry) => entry.questionCount),
    [5, 10],
  );
  assert.equal(
    manifest.contentDigest,
    "43a89497876ae3f691d320e3e76f53f837051044b5cb659245f576676342c099",
  );
  assert.deepEqual(
    verifyContentManifest(JSON.parse(serializeContentManifest(manifest))),
    manifest,
  );
});

test("canonical JSON sorts even integer-shaped keys and leaves config array order intact", () => {
  const s = seed();
  s.practices.push({ source: "fixture-practice", data: practice });
  s.content.push(
    edit(s.content[2]!, {
      id: "archived-lesson",
      slug: "archived-lesson",
      status: "archived",
      order: 2,
    }),
  );
  const original = buildContentManifest(s, revision, resolve);
  const repeated = buildContentManifest(
    {
      content: s.content.toReversed(),
      assessments: s.assessments.toReversed(),
      practices: [
        {
          source: "fixture-practice",
          data: {
            ...practice,
            config: {
              options: { 10: [7, 11], 2: [3, 5] },
              label: "input",
              seed: 17,
            },
          },
        },
      ],
    },
    revision,
    resolve,
  );
  assert.equal(original.contentDigest, repeated.contentDigest);
  assert.equal(
    serializeContentManifest(original),
    serializeContentManifest(repeated),
  );
  assert.match(
    serializeSemanticManifest(original),
    /"10":\[7,11\],"2":\[3,5\]/u,
  );
  assert.deepEqual(original.practices[0]?.config, {
    label: "input",
    seed: 17,
    options: { 2: [3, 5], 10: [7, 11] },
  });
  assert.equal(practice.config.label, " input  ");
  assert.equal(original.lessons[0]?.status, "archived");

  const altered = buildContentManifest(
    {
      ...s,
      practices: [
        {
          source: "fixture-practice",
          data: {
            ...practice,
            config: { label: "input", options: { 10: [11, 7], 2: [3, 5] } },
          },
        },
      ],
    },
    revision,
    resolve,
  );
  assert.notEqual(altered.contentDigest, original.contentDigest);
});

test("provenance and cosmetic or translated presentation never enter semantic data", () => {
  const s = seed();
  const base = buildContentManifest(s, revision, resolve);
  const cosmetic = s.content.map((entry, index) =>
    edit(entry, {
      title: "Cosmetic " + index,
      description: "New wording",
      body: "Never export body text",
      order: 100 + index,
      slug: "cosmetic-" + index,
    }),
  );
  cosmetic.push(
    edit(cosmetic[2]!, {
      locale: "en",
      translatedFromVersion: 1,
      title: "English lesson",
    }),
  );
  const changed = buildContentManifest(
    { ...s, content: cosmetic },
    "b".repeat(40),
    resolve,
  );
  assert.equal(changed.contentDigest, base.contentDigest);
  assert.notEqual(changed.sourceRevision, base.sourceRevision);
  assert.doesNotMatch(
    serializeContentManifest(changed),
    /Never export|Cosmetic|English lesson|cosmetic-|questionBank|answers|syncedAt/u,
  );
});

test("canonical digest includes semantic statuses, memberships, counts, and versions", () => {
  const s = seed();
  const base = buildContentManifest(s, revision, resolve).contentDigest;
  const draft = edit(s.content[0]!, {
    id: "draft-domain",
    slug: "draft-domain",
    status: "draft",
    order: 2,
  });
  const semanticChanges = [
    { ...s, content: [...s.content, draft] },
    {
      ...s,
      content: [...s.content.slice(0, 2), edit(s.content[2]!, { version: 2 })],
    },
    {
      ...s,
      assessments: [edit(s.assessments[0]!, { count: 6 }), s.assessments[1]!],
    },
    { ...s, practices: [{ source: "practice", data: practice }] },
  ];
  for (const variant of semanticChanges)
    assert.notEqual(
      buildContentManifest(variant, revision, resolve).contentDigest,
      base,
    );

  const draftModule = edit(s.content[1]!, {
    id: "draft-module",
    slug: "draft-module",
    order: 2,
    status: "draft",
  });
  const archived = edit(s.content[2]!, {
    id: "archived-lesson",
    slug: "archived-lesson",
    order: 2,
    status: "archived",
  });
  const contents = [...s.content, draftModule, archived];
  const before = buildContentManifest(
    { ...s, content: contents },
    revision,
    resolve,
  );
  const after = buildContentManifest(
    {
      ...s,
      content: contents.map((entry) =>
        entry === archived ? edit(entry, { moduleId: "draft-module" }) : entry,
      ),
    },
    revision,
    resolve,
  );
  assert.notEqual(after.contentDigest, before.contentDigest);
  assert.equal(
    after.modules.find(({ id }) => id === "draft-module")?.status,
    "draft",
  );
});

test("set-like practice relationships and definition lists sort deterministically", () => {
  const s = seed();
  const other = edit(s.content[2]!, {
    id: "another-lesson",
    slug: "another-lesson",
    order: 2,
  });
  const another = edit(s.assessments[0]!, { lessonId: "another-lesson" });
  s.content.push(other);
  s.assessments.push(another);
  const make = (lessonIds: string[]) =>
    buildContentManifest(
      {
        ...s,
        practices: [{ source: "related", data: { ...practice, lessonIds } }],
      },
      revision,
      resolve,
    );
  const first = make(["fixture-lesson", "another-lesson"]);
  const second = make(["another-lesson", "fixture-lesson"]);
  assert.equal(first.contentDigest, second.contentDigest);
  assert.deepEqual(first.practices[0]?.lessonIds, [
    "another-lesson",
    "fixture-lesson",
  ]);
});

test("manifest rejects invalid provenance, duplicates, orphan definitions, and incomplete published coverage", () => {
  const s = seed();
  const make = (fields = {}) =>
    buildContentManifest({ ...s, ...fields }, revision, resolve);
  assert.throws(
    () => buildContentManifest(s, "short-sha", resolve),
    /full lowercase Git SHA/u,
  );
  assert.throws(
    () => make({ content: [...s.content, s.content[0]] }),
    /duplicate vi entry/u,
  );
  assert.throws(
    () =>
      make({
        content: [
          ...s.content.slice(0, 2),
          edit(s.content[2]!, { moduleId: "missing" }),
        ],
      }),
    /moduleId/u,
  );
  assert.throws(
    () =>
      make({
        content: s.content.slice(0, 2),
        assessments: [s.assessments[1]],
      }),
    /Published module requires a published lesson/u,
  );
  assert.throws(
    () => make({ assessments: [s.assessments[0]] }),
    /Missing published module assessment/u,
  );
  assert.throws(
    () => make({ assessments: [s.assessments[1]] }),
    /Missing published lesson assessment/u,
  );
  assert.throws(
    () => make({ assessments: [...s.assessments, s.assessments[0]] }),
    /Duplicate assessment scope/u,
  );
  assert.throws(
    () =>
      make({
        assessments: [
          ...s.assessments,
          edit(s.assessments[0]!, { lessonId: "orphan" }),
        ],
      }),
    /Unknown assessment scope/u,
  );
  assert.throws(
    () =>
      make({
        assessments: [
          edit(s.assessments[0]!, { count: 201 }),
          s.assessments[1],
        ],
      }),
    /fixture-lesson-quiz · count/u,
  );
  assert.throws(
    () =>
      make({
        practices: [
          {
            source: "unknown engine",
            data: { ...practice, componentKey: "missing" },
          },
        ],
      }),
    /Unsupported component/u,
  );
});

test("module effective count cannot exceed 200 even when the configured count is ten", () => {
  const s = seed();
  for (let i = 2; i <= 201; i++) {
    const id = "generated-lesson-" + i;
    s.content.push(edit(s.content[2]!, { id, slug: id, order: i }));
    s.assessments.push(edit(s.assessments[0]!, { lessonId: id }));
  }
  assert.throws(
    () => buildContentManifest(s, revision, resolve),
    /effective count exceeds 200/u,
  );
});

test("parser validates payload shape, relationship integrity and exact digest", () => {
  const valid = buildContentManifest(seed(), revision, resolve);
  assert.throws(
    () => verifyContentManifest({ ...valid, schemaVersion: 2 }),
    /Invalid/u,
  );
  assert.throws(
    () => verifyContentManifest({ ...valid, answerKeys: [] }),
    /Unrecognized key/u,
  );
  assert.throws(
    () => verifyContentManifest({ ...valid, contentDigest: "f".repeat(64) }),
    /digest does not match/u,
  );
  assert.throws(
    () => verifyContentManifest({ ...valid, modules: [] }),
    /Invalid module ancestry/u,
  );
});

test("F06 semantic versions match int4 at every canonical boundary; order and duration do not change", () => {
  const s = seed();
  const lesson = s.content[2]!.data as Record<string, unknown>;
  const assessment = s.assessments[0]!.data as Record<string, unknown>;
  const question = {
    id: "fixture-question",
    lessonId: "fixture-lesson",
    type: "SINGLE_CHOICE",
    content: "Fixture",
    options: [
      { id: "a", content: "A" },
      { id: "b", content: "B" },
    ],
    correctAnswers: ["a"],
    explanation: "Fixture explanation",
    difficulty: "beginner",
    status: "draft",
  };
  for (const [version, accepted] of [
    [1, true],
    [versionLimit, true],
    [versionLimit + 1, false],
    [0, false],
    [1.25, false],
  ] as const) {
    assert.equal(semanticVersionSchema.safeParse(version).success, accepted);
    assert.equal(
      lessonMetadataSchema.safeParse({ ...lesson, version }).success,
      accepted,
    );
    assert.equal(
      designatedAssessmentSchema.safeParse({ ...assessment, version }).success,
      accepted,
    );
    assert.equal(
      questionPoolSchema.safeParse([{ ...question, version }]).success,
      accepted,
    );
    assert.equal(
      practiceDefinitionSchema.safeParse({ ...practice, version }).success,
      accepted,
    );
    assert.equal(
      practiceDefinitionSchema.safeParse({
        ...practice,
        engineVersion: version,
      }).success,
      accepted,
    );
  }
  assert.equal(
    lessonMetadataSchema.safeParse({
      ...lesson,
      order: versionLimit + 1,
      estimatedMinutes: versionLimit + 1,
    }).success,
    true,
  );
});
