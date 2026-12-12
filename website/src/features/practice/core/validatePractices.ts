import type { z } from "astro/zod";
import type { validateContent } from "../../content/validateContent.ts";
import {
  practiceDefinitionSchema,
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
  const config = engine.configSchema.safeParse(practice.config);
  if (!config.success)
    for (const issue of config.error.issues)
      report(["config", ...issue.path.map(String)].join("."), issue.message);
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
    validateEngine(practice, resolveEngine, report);
    definitions.push(practice);
  }

  if (issues.length) throw new PracticeValidationError(issues);
  return definitions;
}
