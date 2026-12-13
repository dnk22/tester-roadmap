import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "astro/zod";
import { validateContent } from "../src/features/content/validateContent.ts";
import {
  createPracticeEngineRegistry,
  type PracticeEngineRegistration,
} from "../src/features/practice/registry/practiceEngineRegistry.ts";
import { createPracticeRegistry } from "../src/features/practice/registry/practiceRegistry.ts";

const common = {
  title: "Fixture",
  description: "Test metadata only",
  order: 1,
  status: "published",
};
const curriculum = validateContent([
  {
    source: "domain",
    data: {
      ...common,
      kind: "domain",
      group: "foundational-knowledge",
      id: "test-domain",
      slug: "test-domain",
    },
  },
  {
    source: "module",
    data: {
      ...common,
      kind: "module",
      domainId: "test-domain",
      id: "test-module",
      slug: "test-module",
    },
  },
  {
    source: "other-module",
    data: {
      ...common,
      kind: "module",
      domainId: "test-domain",
      id: "other-module",
      slug: "other-module",
      order: 2,
    },
  },
  {
    source: "lesson",
    data: {
      ...common,
      kind: "lesson",
      moduleId: "test-module",
      id: "test-lesson",
      slug: "test-lesson",
      version: 1,
    },
  },
  {
    source: "other-lesson",
    data: {
      ...common,
      kind: "lesson",
      moduleId: "other-module",
      id: "other-lesson",
      slug: "other-lesson",
      version: 1,
    },
  },
]).canonical;

const model = z.strictObject({ seed: z.number().int().min(0) });
const registration = {
  componentKey: "registry-fixture",
  engineVersion: 1,
  type: "SIMULATOR",
  assessmentMethod: "AUTOMATIC",
  configSchema: model,
} satisfies PracticeEngineRegistration;

const definition = {
  id: "fixture-primary",
  slug: "z-practice",
  moduleId: "test-module",
  lessonIds: ["test-lesson"],
  title: "Bài thử",
  description: "Chỉ để kiểm thử",
  context: "Kiểm thử registry",
  objectives: ["Thử ánh xạ"],
  tasks: [{ id: "try", description: "Thực hiện bước thử" }],
  type: "SIMULATOR",
  componentKey: "registry-fixture",
  engineVersion: 1,
  config: { seed: 2 },
  assessmentMethod: "AUTOMATIC",
  status: "published",
  version: 2,
};

function source(data: unknown) {
  return { source: "isolated-practice-fixture.json", data };
}

test("allowlist resolves exact component and version, never interpolated paths", () => {
  const registry = createPracticeEngineRegistry([
    registration,
    { ...registration, engineVersion: 2 },
  ]);
  assert.equal(registry.resolve("registry-fixture", 1)?.configSchema, model);
  assert.equal(registry.resolve("registry-fixture", 2)?.engineVersion, 2);
  assert.equal(registry.resolve("registry-fixture", 3), undefined);
  assert.equal(registry.resolve("../registry-fixture", 1), undefined);
  assert.equal(registry.resolve("constructor", 1), undefined);
  assert.equal(registry.resolve("registry-fixture@1", 1), undefined);
});

test("allowlist rejects duplicate and invalid registrations", () => {
  assert.throws(
    () => createPracticeEngineRegistry([registration, registration]),
    /Duplicate practice engine registration/,
  );
  for (const invalid of [
    { componentKey: "untrusted/path" },
    { engineVersion: 0 },
  ])
    assert.throws(
      () => createPracticeEngineRegistry([{ ...registration, ...invalid }]),
      /Invalid practice engine registration/,
    );
});

test("registry validates without loading UI; only explicit calls run the registered loader", async () => {
  let calls = 0;
  const registry = createPracticeRegistry([source(definition)], curriculum, [
    {
      ...registration,
      async load() {
        calls++;
        return "synthetic module";
      },
    },
  ]);
  assert.equal(
    registry.resolveBySlug(definition.slug)?.definition.id,
    definition.id,
  );
  assert.equal(registry.listForLesson("test-lesson").length, 1);
  assert.equal(registry.resolveEngine("missing"), undefined);
  assert.equal(calls, 0);
  assert.equal(
    await registry.resolveEngine(definition.id)?.load?.(),
    "synthetic module",
  );
  assert.equal(calls, 1);
});

test("published lookups expose the normalized JSON config", () => {
  const config = { label: "  fixture " };
  const registry = createPracticeRegistry(
    [source({ ...definition, config })],
    curriculum,
    [
      {
        ...registration,
        configSchema: z.strictObject({
          label: z.string().trim(),
          seed: z.number().int().default(2),
        }),
      },
    ],
  );
  const normalized = { label: "fixture", seed: 2 };
  assert.deepEqual(
    registry.resolveById(definition.id)?.definition.config,
    normalized,
  );
  assert.deepEqual(
    registry.resolveBySlug(definition.slug)?.definition.config,
    normalized,
  );
  assert.deepEqual(config, { label: "  fixture " });
});

test("published lookups derive domain, module and related lessons in stable slug order", () => {
  const other = {
    ...definition,
    id: "fixture-other",
    slug: "a-practice",
    moduleId: "other-module",
    lessonIds: [],
  };
  for (const definitions of [
    [definition, other],
    [other, definition],
  ]) {
    const registry = createPracticeRegistry(
      definitions.map(source),
      curriculum,
      [registration],
    );
    assert.deepEqual(
      registry.listForDomain("test-domain").map((entry) => entry.definition.id),
      [other.id, definition.id],
    );
    assert.equal(registry.resolveById(definition.id)?.domainId, "test-domain");
    assert.equal(
      registry.listForModule("other-module")[0]?.definition.id,
      other.id,
    );
    assert.equal(
      registry.listForLesson("test-lesson")[0]?.definition.id,
      definition.id,
    );
    assert.deepEqual(registry.listForLesson("other-lesson"), []);
    assert.deepEqual(registry.listForDomain("unknown"), []);
  }
});

test("draft and archived definitions never appear in lookup or engine selection", () => {
  const registry = createPracticeRegistry(
    [
      source({
        ...definition,
        id: "draft-fixture",
        slug: "draft-fixture",
        status: "draft",
      }),
      source({
        ...definition,
        id: "archived-fixture",
        slug: "archived-fixture",
        status: "archived",
      }),
    ],
    curriculum,
    [registration],
  );
  assert.equal(registry.resolveById("draft-fixture"), undefined);
  assert.equal(registry.resolveBySlug("archived-fixture"), undefined);
  assert.equal(registry.resolveEngine("draft-fixture"), undefined);
  assert.deepEqual(registry.listForDomain("test-domain"), []);
  assert.deepEqual(registry.listForLesson("test-lesson"), []);
});

test("registry preserves identity while resolving applicable translations and Vietnamese fallback", () => {
  const translation = {
    translatedFromVersion: 2,
    title: "English fixture",
    description: "Test only",
    context: "Test registry",
    objectives: ["Exercise lookup"],
    tasks: [{ id: "try", description: "Try the step" }],
  };
  for (const translatedFromVersion of [1, 2]) {
    const registry = createPracticeRegistry(
      [
        source({
          ...definition,
          english: { ...translation, translatedFromVersion },
        }),
      ],
      curriculum,
      [registration],
    );
    const localized = registry.resolveById(definition.id, "en");
    assert.equal(localized?.definition.id, definition.id);
    assert.equal(
      localized?.presentation.title,
      translatedFromVersion === 2 ? translation.title : definition.title,
    );
    assert.equal(localized?.isFallback, translatedFromVersion === 1);
  }
});

test("registry rejects unsupported versions, malformed config, incompatible method, broken relationships and duplicates", () => {
  for (const [invalid, expected] of [
    [{ engineVersion: 2 }, /Unsupported component\/engine version/],
    [{ config: { seed: -1 } }, /config\.seed/],
    [{ assessmentMethod: "UNASSESSED" }, /Assessment method does not match/],
    [{ lessonIds: ["other-lesson"] }, /lesson in the primary module/],
  ] as const) {
    assert.throws(
      () =>
        createPracticeRegistry(
          [source({ ...definition, ...invalid })],
          curriculum,
          [registration],
        ),
      expected,
    );
  }
  assert.throws(
    () =>
      createPracticeRegistry(
        [source(definition), source(definition)],
        curriculum,
        [registration],
      ),
    /Duplicate practice ID/,
  );
});
