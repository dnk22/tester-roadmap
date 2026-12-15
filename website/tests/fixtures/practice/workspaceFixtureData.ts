import { z } from "astro/zod";
import { validateContent } from "../../../src/features/content/validateContent.ts";
import { practiceDefinitionSchema } from "../../../src/features/practice/core/practiceSchemas.ts";
import { createPracticeRegistry } from "../../../src/features/practice/registry/practiceRegistry.ts";

const common = {
  title: "Demo",
  description: "Technical fixture only",
  order: 1,
  status: "published",
};
const curriculum = validateContent([
  {
    source: "fixture domain",
    data: {
      ...common,
      kind: "domain",
      group: "foundational-knowledge",
      id: "fixture-domain",
      slug: "fixture-domain",
    },
  },
  {
    source: "fixture module",
    data: {
      ...common,
      kind: "module",
      domainId: "fixture-domain",
      id: "fixture-module",
      slug: "fixture-module",
    },
  },
]).canonical;

export const practiceScenarios = [
  "standard",
  "split",
  "unassessed",
  "empty",
  "twins",
] as const;
export type PracticeScenario = (typeof practiceScenarios)[number];

export function fixtureData(scenario: PracticeScenario) {
  const assessmentMethod =
    scenario === "split"
      ? "SELF_ASSESSMENT"
      : scenario === "unassessed"
        ? "UNASSESSED"
        : "AUTOMATIC";
  const reference = {
    title: "Bài thực hành Demo có sẵn",
    url: "/__fixtures/practice/standard/",
    type: "internal",
    provider: "TesterLab",
    language: "vi",
    access: "free",
    importance: "optional",
  };
  const definition = practiceDefinitionSchema.parse({
    id: "layout-fixture",
    slug: "layout-fixture",
    moduleId: "fixture-module",
    lessonIds: [],
    title: "Demo · Bố cục thực hành",
    description: "Chỉ dùng kiểm thử bố cục. Không lưu dữ liệu.",
    objectives: ["Kiểm tra thứ tự và cách hiển thị."],
    context: "Dữ liệu mô phỏng, không phải bài học chính thức.",
    tasks: [
      {
        id: "layout-task",
        description: "Thử thao tác trên bố cục kiểm thử.",
        hint: "Có thể dùng bàn phím.",
      },
    ],
    references: scenario === "empty" ? [] : [reference],
    type: "SIMULATOR",
    difficulty: "beginner",
    estimatedMinutes: 5,
    assessmentMethod,
    componentKey: "layout-fixture",
    engineVersion: 1,
    version: 1,
    config: {},
    status: "published",
    english:
      scenario === "unassessed"
        ? undefined
        : {
            translatedFromVersion: 1,
            title: "Demo · Practice layout",
            description: "Layout fixture only. Nothing is stored.",
            objectives: ["Check ordering and presentation."],
            context: "Synthetic fixture, not official learning content.",
            tasks: [
              {
                id: "layout-task",
                description: "Try the workspace controls.",
                hint: "Use the keyboard if you prefer.",
              },
            ],
            references:
              scenario === "empty"
                ? []
                : [
                    {
                      ...reference,
                      title: "Existing Vietnamese practice demo",
                    },
                  ],
          },
  });
  const registry = createPracticeRegistry(
    [{ source: "isolated layout fixture", data: definition }],
    curriculum,
    [
      {
        componentKey: "layout-fixture",
        engineVersion: 1,
        assessmentMethod,
        type: "SIMULATOR",
        configSchema: z.strictObject({}),
      },
    ],
  );
  const vi = registry.resolveById(definition.id, "vi");
  const en = registry.resolveById(definition.id, "en");
  if (!vi || !en) throw new Error("Practice fixture was not admitted.");
  return {
    scenario,
    views: { vi, en },
    assessmentMethod: vi.definition.assessmentMethod,
  };
}

export type WorkspaceFixtureData = ReturnType<typeof fixtureData>;
