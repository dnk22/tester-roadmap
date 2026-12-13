import { z } from "astro/zod";
import { validateContent } from "../validateContent.ts";
import {
  validatePractices,
  type ResolvePracticeEngine,
} from "../../practice/core/validatePractices.ts";
import {
  designatedAssessmentSchema,
  LESSON_DEFAULT_COUNT,
  MODULE_DEFAULT_COUNT,
} from "../../quiz/core/quizSchemas.ts";
import {
  assessmentScope,
  manifestDigest,
  sortedManifest,
} from "./canonicalManifest.ts";
import {
  contentManifestSchema,
  MANIFEST_SCHEMA_VERSION,
  semanticManifestSchema,
  sourceRevisionSchema,
  type ContentManifest,
  type ManifestAssessment,
  type SemanticManifest,
} from "./contentManifestSchema.ts";
import {
  ManifestValidationError,
  validateManifestRelationships,
} from "./validateManifestRelationships.ts";

const sourceSchema = z.strictObject({
  source: z.string().trim().min(1),
  data: z.unknown(),
});
export const manifestSourcesSchema = z.strictObject({
  content: z.array(sourceSchema),
  assessments: z.array(sourceSchema),
  practices: z.array(sourceSchema),
});
export type ManifestSources = z.infer<typeof manifestSourcesSchema>;

function validateAssessments(sources: ManifestSources["assessments"]) {
  const assessments: ManifestAssessment[] = [];
  const issues: string[] = [];

  for (const { source, data } of sources) {
    const result = designatedAssessmentSchema.safeParse(data);
    if (!result.success) {
      for (const issue of result.error.issues)
        issues.push(
          source +
            " · " +
            (issue.path.join(".") || "assessment") +
            ": " +
            issue.message,
        );
      continue;
    }

    const { count, ...definition } = result.data;
    const officialDefault =
      definition.purpose === "LESSON_QUIZ"
        ? LESSON_DEFAULT_COUNT
        : MODULE_DEFAULT_COUNT;
    assessments.push({
      ...definition,
      questionCount: count ?? officialDefault,
    });
  }

  if (issues.length) throw new ManifestValidationError(issues);
  return assessments;
}

function releaseProjection(authoring: SemanticManifest): SemanticManifest {
  const modules = authoring.modules.filter(({ status }) => status !== "draft");
  const lessons = authoring.lessons.filter(({ status }) => status !== "draft");
  const moduleIds = new Set(modules.map(({ id }) => id));
  const lessonIds = new Set(lessons.map(({ id }) => id));
  return {
    schemaVersion: authoring.schemaVersion,
    domains: authoring.domains.filter(({ status }) => status !== "draft"),
    modules,
    lessons,
    assessments: authoring.assessments.filter((assessment) =>
      (assessment.purpose === "LESSON_QUIZ" ? lessonIds : moduleIds).has(
        assessmentScope(assessment),
      ),
    ),
    practices: authoring.practices.filter(({ status }) => status !== "draft"),
  };
}

export function buildContentModel(
  sources: ManifestSources,
  sourceRevisionInput: string,
  resolveEngine: ResolvePracticeEngine,
) {
  const sourceRevision = sourceRevisionSchema.parse(sourceRevisionInput);
  const authoring = validateContent(sources.content);
  const { canonical } = authoring;
  const definitions = validatePractices(
    sources.practices,
    canonical,
    resolveEngine,
  );
  const semantic = semanticManifestSchema.parse({
    schemaVersion: MANIFEST_SCHEMA_VERSION,
    domains: Array.from(canonical.domain.values(), ({ id, status }) => ({
      id,
      status,
    })),
    modules: Array.from(
      canonical.module.values(),
      ({ id, domainId, status }) => ({ id, domainId, status }),
    ),
    lessons: Array.from(
      canonical.lesson.values(),
      ({ id, moduleId, version, status }) => ({
        id,
        moduleId,
        version,
        status,
      }),
    ),
    assessments: validateAssessments(sources.assessments),
    practices: definitions.map(
      ({
        id,
        moduleId,
        lessonIds,
        componentKey,
        engineVersion,
        version,
        assessmentMethod,
        config,
        status,
      }) => ({
        id,
        moduleId,
        lessonIds,
        componentKey,
        engineVersion,
        version,
        assessmentMethod,
        config,
        status,
      }),
    ),
  });
  validateManifestRelationships(semantic);
  const release = releaseProjection(semantic);
  validateManifestRelationships(release);
  const sorted = sortedManifest(release);
  const manifest: ContentManifest = {
    ...sorted,
    sourceRevision,
    contentDigest: manifestDigest(sorted),
  };
  return { authoring, manifest };
}

export function buildContentManifest(
  sources: ManifestSources,
  sourceRevision: string,
  resolveEngine: ResolvePracticeEngine,
): ContentManifest {
  return buildContentModel(sources, sourceRevision, resolveEngine).manifest;
}

export function verifyContentManifest(input: unknown): ContentManifest {
  const { contentDigest, sourceRevision, ...semantic } =
    contentManifestSchema.parse(input);
  if (
    [
      semantic.domains,
      semantic.modules,
      semantic.lessons,
      semantic.practices,
    ].some((rows) => rows.some(({ status }) => status === "draft"))
  )
    throw new ManifestValidationError([
      "Draft rows are excluded from the release manifest.",
    ]);
  validateManifestRelationships(semantic);
  const sorted = sortedManifest(semantic);
  if (manifestDigest(sorted) !== contentDigest)
    throw new ManifestValidationError([
      "Content digest does not match the semantic manifest.",
    ]);
  return { ...sorted, contentDigest, sourceRevision };
}
