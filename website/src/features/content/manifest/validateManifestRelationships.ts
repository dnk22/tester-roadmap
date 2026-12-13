import { MAX_QUIZ_QUESTIONS } from "../../quiz/core/quizSchemas.ts";
import { assessmentScope } from "./canonicalManifest.ts";
import type { SemanticManifest } from "./contentManifestSchema.ts";

export class ManifestValidationError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super("Invalid content manifest:\n- " + issues.join("\n- "));
    this.name = "ManifestValidationError";
    this.issues = issues;
  }
}

function indexById<T extends { id: string }>(
  rows: readonly T[],
  kind: string,
  issues: string[],
) {
  const index = new Map<string, T>();
  for (const row of rows) {
    if (index.has(row.id)) issues.push("Duplicate " + kind + " ID: " + row.id);
    else index.set(row.id, row);
  }
  return index;
}

export function validateManifestRelationships(manifest: SemanticManifest) {
  const issues: string[] = [];
  const domains = indexById(manifest.domains, "domain", issues);
  const modules = indexById(manifest.modules, "module", issues);
  const lessons = indexById(manifest.lessons, "lesson", issues);
  indexById(manifest.practices, "practice", issues);

  for (const module of modules.values()) {
    const parent = domains.get(module.domainId);
    if (
      !parent ||
      (module.status === "published" && parent.status !== "published")
    )
      issues.push("Invalid domain ancestry for module " + module.id);
  }

  const publishedLessonsByModule = new Map<string, number>();
  for (const lesson of lessons.values()) {
    const parent = modules.get(lesson.moduleId);
    if (
      !parent ||
      (lesson.status === "published" && parent.status !== "published")
    )
      issues.push("Invalid module ancestry for lesson " + lesson.id);
    if (lesson.status === "published")
      publishedLessonsByModule.set(
        lesson.moduleId,
        (publishedLessonsByModule.get(lesson.moduleId) ?? 0) + 1,
      );
  }

  const lessonScopes = new Set<string>();
  const moduleScopes = new Set<string>();
  for (const assessment of manifest.assessments) {
    const lesson = assessment.purpose === "LESSON_QUIZ";
    const owners = lesson ? lessons : modules;
    const scopes = lesson ? lessonScopes : moduleScopes;
    const id = assessmentScope(assessment);
    if (!owners.has(id))
      issues.push("Unknown assessment scope: " + assessment.purpose + " " + id);
    if (scopes.has(id))
      issues.push(
        "Duplicate assessment scope: " + assessment.purpose + " " + id,
      );
    scopes.add(id);
    if (
      !lesson &&
      Math.max(
        assessment.questionCount,
        publishedLessonsByModule.get(id) ?? 0,
      ) > MAX_QUIZ_QUESTIONS
    )
      issues.push(
        "Module assessment effective count exceeds " +
          MAX_QUIZ_QUESTIONS +
          ": " +
          id,
      );
  }

  for (const lesson of lessons.values()) {
    if (lesson.status === "published" && !lessonScopes.has(lesson.id))
      issues.push("Missing published lesson assessment: " + lesson.id);
  }
  for (const module of modules.values()) {
    if (module.status !== "published") continue;
    if (!moduleScopes.has(module.id))
      issues.push("Missing published module assessment: " + module.id);
    if (!publishedLessonsByModule.has(module.id))
      issues.push("Published module requires a published lesson: " + module.id);
  }

  for (const practice of manifest.practices) {
    const parent = modules.get(practice.moduleId);
    if (
      !parent ||
      (practice.status === "published" && parent.status !== "published")
    )
      issues.push("Invalid module ancestry for practice " + practice.id);
    if (new Set(practice.lessonIds).size !== practice.lessonIds.length)
      issues.push("Duplicate related lesson in practice " + practice.id);
    for (const id of practice.lessonIds) {
      const lesson = lessons.get(id);
      if (
        !lesson ||
        lesson.moduleId !== practice.moduleId ||
        (practice.status === "published" && lesson.status !== "published")
      )
        issues.push(
          "Invalid related lesson " + id + " in practice " + practice.id,
        );
    }
  }

  if (issues.length) throw new ManifestValidationError(issues);
}
