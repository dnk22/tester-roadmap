import { z } from "astro/zod";
import {
  domainMetadataSchema,
  semanticVersionSchema,
} from "../contentSchemas.ts";
import { practiceDefinitionSchema } from "../../practice/core/practiceSchemas.ts";
import { designatedAssessmentSchema } from "../../quiz/core/quizSchemas.ts";

export const MANIFEST_SCHEMA_VERSION = 1;
export const sourceRevisionSchema = z
  .string()
  .regex(/^[a-f0-9]{40}$/u, "Expected a full lowercase Git SHA.");
const contentDigestSchema = z
  .string()
  .regex(/^[a-f0-9]{64}$/u, "Expected a lowercase SHA-256 digest.");
const { id, status } = domainMetadataSchema.shape;
const { componentKey, assessmentMethod, config } =
  practiceDefinitionSchema.shape;
const lessonAssessment = designatedAssessmentSchema.options[0];
const moduleAssessment = designatedAssessmentSchema.options[1];
const assessmentSchema = z.discriminatedUnion("purpose", [
  z.strictObject({
    purpose: lessonAssessment.shape.purpose,
    lessonId: id,
    questionCount: lessonAssessment.shape.count.unwrap(),
    version: semanticVersionSchema,
  }),
  z.strictObject({
    purpose: moduleAssessment.shape.purpose,
    moduleId: id,
    questionCount: moduleAssessment.shape.count.unwrap(),
    version: semanticVersionSchema,
  }),
]);

export const semanticManifestSchema = z.strictObject({
  schemaVersion: z.literal(MANIFEST_SCHEMA_VERSION),
  domains: z.array(z.strictObject({ id, status })),
  modules: z.array(z.strictObject({ id, domainId: id, status })),
  lessons: z.array(
    z.strictObject({
      id,
      moduleId: id,
      version: semanticVersionSchema,
      status,
    }),
  ),
  assessments: z.array(assessmentSchema),
  practices: z.array(
    z.strictObject({
      id,
      moduleId: id,
      lessonIds: z.array(id),
      componentKey,
      engineVersion: semanticVersionSchema,
      version: semanticVersionSchema,
      assessmentMethod,
      config,
      status,
    }),
  ),
});

export const contentManifestSchema = semanticManifestSchema.extend({
  sourceRevision: sourceRevisionSchema,
  contentDigest: contentDigestSchema,
});

export type SemanticManifest = z.infer<typeof semanticManifestSchema>;
export type ContentManifest = z.infer<typeof contentManifestSchema>;
export type ManifestAssessment = SemanticManifest["assessments"][number];
