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
import { manifestDigest, sortedManifest } from "./canonicalManifest.ts";
import {
  contentManifestSchema,
  MANIFEST_SCHEMA_VERSION,
  semanticManifestSchema,
  sourceRevisionSchema,
  type ContentManifest,
  type ManifestAssessment,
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

export function buildContentManifest(
  sources: ManifestSources,
  sourceRevisionInput: string,
  resolveEngine: ResolvePracticeEngine,
): ContentManifest {
  const sourceRevision = sourceRevisionSchema.parse(sourceRevisionInput);
  const { canonical } = validateContent(sources.content);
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
  const sorted = sortedManifest(semantic);
  return { ...sorted, sourceRevision, contentDigest: manifestDigest(sorted) };
}

export function verifyContentManifest(input: unknown): ContentManifest {
  const { contentDigest, sourceRevision, ...semantic } =
    contentManifestSchema.parse(input);
  validateManifestRelationships(semantic);
  const sorted = sortedManifest(semantic);
  if (manifestDigest(sorted) !== contentDigest)
    throw new ManifestValidationError([
      "Content digest does not match the semantic manifest.",
    ]);
  return { ...sorted, contentDigest, sourceRevision };
}
