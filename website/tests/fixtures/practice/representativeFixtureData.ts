import { validateContent } from "../../../src/features/content/validateContent.ts";
import { createPracticeRegistry } from "../../../src/features/practice/registry/practiceRegistry.ts";
import {
  representativePracticeEngines,
  type LoadedPracticeExercise,
} from "../../../src/features/practice/registry/representativePracticeEngines.ts";

const meta = {
  title: "Demo",
  description: "Isolated test data",
  status: "published",
  order: 1,
};
const curriculum = validateContent([
  {
    source: "feature fixture domain",
    data: {
      ...meta,
      kind: "domain",
      group: "foundational-knowledge",
      id: "fixture-domain",
      slug: "fixture-domain",
    },
  },
  {
    source: "feature fixture module",
    data: {
      ...meta,
      kind: "module",
      domainId: "fixture-domain",
      id: "fixture-module",
      slug: "fixture-module",
    },
  },
]).canonical;

const observation = {
  componentKey: "system-observation",
  config: { topics: ["cpu", "ram", "storage", "os"], offerNotes: true },
  title: ["Quan sát hệ thống", "System Observation"],
} as const;
const boundary = {
  componentKey: "boundary-values",
  config: { minimum: 18, maximum: 60, technique: "three-value" },
  title: ["Phân tích giá trị biên", "Boundary Value Simulator"],
} as const;

const registration = {
  componentKey: "registration-report",
  config: {
    minimumAliasLength: 3,
    maximumAliasLength: 12,
    minimumAge: 18,
    maximumAge: 60,
    defects: ["accept-short-alias", "reject-upper-age"],
  },
  title: [
    "Đăng ký mô phỏng và báo cáo lỗi",
    "Registration Sandbox and Bug Report",
  ],
} as const;

export const representativeScenarios = {
  observation,
  "observation-v2": observation,
  "persist-observation-v2": observation,
  "observation-no-notes": {
    ...observation,
    config: { topics: ["ram"], offerNotes: false },
  },
  boundary,
  "boundary-alt": {
    ...boundary,
    config: { minimum: -4, maximum: 4, technique: "three-value" },
  },
  registration,
  "persist-observation": observation,
  "persist-boundary": boundary,
  "persist-registration": registration,
  twins: boundary,
} as const;
export type RepresentativeScenario = keyof typeof representativeScenarios;

export function representativeFixture(scenario: RepresentativeScenario) {
  const { componentKey, config, title } = representativeScenarios[scenario];
  const version = scenario.endsWith("-v2") ? 2 : 1;
  const engine = representativePracticeEngines.find(
    (entry) =>
      entry.componentKey === componentKey && entry.engineVersion === version,
  );
  if (!engine) throw new Error("Unknown test feature.");
  const id = "demo-feature-" + scenario;
  const source = {
    id,
    slug: id,
    moduleId: "fixture-module",
    lessonIds: [],
    engineVersion: version,
    version,
    type: engine.type,
    componentKey,
    config,
    assessmentMethod: engine.assessmentMethod,
    status: "published",
    title: "Demo · " + title[0],
    description: "Fixture kỹ thuật, không phải nội dung chính thức.",
    objectives: ["Kiểm tra cách hoạt động của tính năng."],
    context: "Dữ liệu cục bộ mô phỏng. Không gửi thông tin thật.",
    tasks: [
      {
        id: "fixture-task",
        description: "Thử thao tác và xem kết quả mô phỏng.",
      },
    ],
    english: {
      translatedFromVersion: version,
      title: "Demo · " + title[1],
      description: "Technical fixture, not official learning content.",
      objectives: ["Verify the behavior of this feature."],
      context: "Local synthetic data. Do not submit real information.",
      tasks: [
        {
          id: "fixture-task",
          description: "Use the controls and observe the simulated result.",
        },
      ],
    },
  };
  const registry = createPracticeRegistry<LoadedPracticeExercise>(
    [{ source: "isolated representative feature definition", data: source }],
    curriculum,
    representativePracticeEngines,
  );
  const vi = registry.resolveById(id, "vi");
  const en = registry.resolveById(id, "en");
  if (!vi || !en || !registry.resolveEngine(id))
    throw new Error("Fixture feature was not admitted.");
  return { scenario, views: { vi, en }, componentKey };
}

export type RepresentativeFixtureData = ReturnType<
  typeof representativeFixture
>;
