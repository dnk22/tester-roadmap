import type { z } from "astro/zod";
import type { validateContent } from "../../content/validateContent.ts";
import {
  practiceDefinitionSchema,
  practicePayloadSchema,
  type PracticeAssessmentMethod,
  type PracticeDefinition,
  type PracticeType,
} from "./practiceSchemas.ts";

export type PracticeCurriculum = ReturnType<
  typeof validateContent
>["canonical"];
export type PracticeSource = { source: string; data: unknown };
export type PracticeEngineContract = {
  type: PracticeType;
  assessmentMethod: PracticeAssessmentMethod;
  configSchema: z.ZodType;
};
export type ResolvePracticeEngine = (
  key: string,
  version: number,
) => PracticeEngineContract | undefined;

export class PracticeValidationError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super("Invalid practice definitions:\n- " + issues.join("\n- "));
    this.name = "PracticeValidationError";
    this.issues = issues;
  }
}

function validateRelationships(
  practice: PracticeDefinition,
  curriculum: PracticeCurriculum,
  report: (field: string, reason: string) => void,
) {
  const module = curriculum.module.get(practice.moduleId);
  const domain = module && curriculum.domain.get(module.domainId);
  if (!module || !domain)
    report(
      "moduleId",
      "Unknown module or domain for " + practice.moduleId + ".",
    );
  else if (
    practice.status === "published" &&
    (module.status !== "published" || domain.status !== "published")
  )
    report(
      "moduleId",
      "Published practice requires a published module and domain.",
    );

  for (const [i, id] of practice.lessonIds.entries()) {
    const lesson = curriculum.lesson.get(id);
    if (!lesson || lesson.moduleId !== practice.moduleId)
      report(
        "lessonIds." + i,
        "Expected a lesson in the primary module: " + id + ".",
      );
    else if (practice.status === "published" && lesson.status !== "published")
      report(
        "lessonIds." + i,
        "Published practice cannot reference an unpublished lesson: " +
          id +
          ".",
      );
  }
}

// Zod validates JSON values, but engine transforms can also emit containers
// with cycles, inherited properties or properties JSON would silently drop.
function hasJsonContainers(
  value: unknown,
  ancestors = new Set<object>(),
): boolean {
  if (value === null || typeof value !== "object") return true;
  if (ancestors.has(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  const array = Array.isArray(value);
  if (
    array
      ? prototype !== Array.prototype
      : prototype !== Object.prototype && prototype !== null
  )
    return false;
  const properties = Reflect.ownKeys(value).filter(
    (key) => !array || key !== "length",
  );
  if (array && properties.length !== value.length) return false;

  ancestors.add(value);
  const valid = properties.every((key, index) => {
    if (typeof key !== "string" || (array && key !== String(index)))
      return false;
    const property = Object.getOwnPropertyDescriptor(value, key);
    return Boolean(
      property?.enumerable &&
      "value" in property &&
      hasJsonContainers(property.value, ancestors),
    );
  });
  ancestors.delete(value);
  return valid;
}

function parseJsonConfig(value: unknown) {
  if (!hasJsonContainers(value)) return undefined;
  const result = practicePayloadSchema.safeParse(value);
  return result.success ? result.data : undefined;
}

function normalizeConfig(
  input: PracticeDefinition["config"],
  schema: PracticeEngineContract["configSchema"],
  report: (field: string, reason: string) => void,
) {
  const result = schema.safeParse(structuredClone(input));
  if (!result.success) {
    for (const issue of result.error.issues)
      report(["config", ...issue.path.map(String)].join("."), issue.message);
    return;
  }
  const config = parseJsonConfig(result.data);
  if (!config) {
    report("config", "Normalized engine config must be a JSON object.");
    return;
  }

  const serialized = JSON.stringify(config);
  function matches(candidate: PracticeDefinition["config"]) {
    const parsed = schema.safeParse(structuredClone(candidate));
    return (
      parsed.success &&
      JSON.stringify(parseJsonConfig(parsed.data)) === serialized
    );
  }
  if (!matches(input)) {
    report("config", "Engine config normalization must be deterministic.");
    return;
  }
  if (!matches(config)) {
    report("config", "Engine config normalization must be idempotent.");
    return;
  }
  return config;
}

function validateEngine(
  practice: PracticeDefinition,
  resolveEngine: ResolvePracticeEngine,
  report: (field: string, reason: string) => void,
) {
  const engine = resolveEngine(practice.componentKey, practice.engineVersion);
  if (!engine) {
    report(
      "componentKey",
      "Unsupported component/engine version: " +
        practice.componentKey +
        "@" +
        practice.engineVersion +
        ".",
    );
    return;
  }
  if (engine.type !== practice.type)
    report("type", "Practice type does not match the engine.");
  if (engine.assessmentMethod !== practice.assessmentMethod)
    report("assessmentMethod", "Assessment method does not match the engine.");
  return normalizeConfig(practice.config, engine.configSchema, report);
}

export function validatePractices(
  sources: readonly PracticeSource[],
  curriculum: PracticeCurriculum,
  resolveEngine: ResolvePracticeEngine,
): PracticeDefinition[] {
  const definitions: PracticeDefinition[] = [];
  const issues: string[] = [];
  const ids = new Map<string, string>();
  const slugs = new Map<string, string>();

  for (const { source, data } of sources) {
    const parsed = practiceDefinitionSchema.safeParse(data);
    const candidateId =
      typeof data === "object" &&
      data !== null &&
      "id" in data &&
      typeof data.id === "string"
        ? data.id
        : undefined;
    const label = candidateId ? source + " · " + candidateId : source;
    const report = (field: string, reason: string) =>
      issues.push(label + " · " + field + ": " + reason);

    if (!parsed.success) {
      for (const issue of parsed.error.issues)
        report(issue.path.join(".") || "definition", issue.message);
      continue;
    }

    const practice = parsed.data;
    const firstId = ids.get(practice.id);
    const firstSlug = slugs.get(practice.slug);
    if (firstId !== undefined)
      report("id", "Duplicate practice ID (first: " + firstId + ").");
    else ids.set(practice.id, source);
    if (firstSlug !== undefined)
      report(
        "slug",
        "Duplicate practice route slug (first: " + firstSlug + ").",
      );
    else slugs.set(practice.slug, source);

    validateRelationships(practice, curriculum, report);
    const config = validateEngine(practice, resolveEngine, report);
    if (config) definitions.push({ ...practice, config });
  }

  if (issues.length) throw new PracticeValidationError(issues);
  return definitions;
}
