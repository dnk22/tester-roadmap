import { z } from "astro/zod";
import {
  lessonMetadataSchema,
  moduleMetadataSchema,
} from "../../content/contentSchemas.ts";
import { referenceSchema } from "../../content/referenceSchema.ts";
import {
  isOperationId,
  isUtcTimestamp,
} from "../../data-core/learning/lessonContract.ts";
import type { Locale } from "../../../i18n/locales.ts";

const { id, slug, title, description, status, difficulty } =
  moduleMetadataSchema.shape;
const { version, estimatedMinutes } = lessonMetadataSchema.shape;

const practiceTypeSchema = z.enum([
  "SIMULATOR",
  "TESTING_SANDBOX",
  "DOCUMENTATION_EDITOR",
  "PROJECT_LAB",
]);
const assessmentMethodSchema = z.enum([
  "AUTOMATIC",
  "SELF_ASSESSMENT",
  "UNASSESSED",
]);
export const practicePayloadSchema = z.record(z.string(), z.json());

const taskSchema = z.strictObject({
  id,
  description,
  hint: description.optional(),
});

const practicePresentation = {
  title,
  description,
  objectives: z.array(description).min(1),
  context: description,
  tasks: z
    .array(taskSchema)
    .min(1)
    .superRefine((tasks, ctx) => {
      const seen = new Set<string>();
      for (const [index, task] of tasks.entries()) {
        if (seen.has(task.id))
          ctx.addIssue({
            code: "custom",
            path: [index, "id"],
            message: "Duplicate task ID: " + task.id,
          });
        seen.add(task.id);
      }
    }),
  references: z.array(referenceSchema).default([]),
};

export const practiceDefinitionSchema = z
  .strictObject({
    id,
    slug,
    moduleId: id,
    lessonIds: z
      .array(id)
      .refine(
        (ids) => new Set(ids).size === ids.length,
        "Duplicate related lesson ID.",
      ),
    ...practicePresentation,
    type: practiceTypeSchema,
    difficulty,
    estimatedMinutes,
    componentKey: id,
    engineVersion: version,
    config: practicePayloadSchema,
    assessmentMethod: assessmentMethodSchema,
    version,
    status,
    english: z
      .strictObject({
        translatedFromVersion: version,
        ...practicePresentation,
      })
      .optional(),
  })
  .superRefine((definition, ctx) => {
    const { english, tasks, version } = definition;
    if (!english) return;
    if (english.translatedFromVersion > version) {
      ctx.addIssue({
        code: "custom",
        path: ["english", "translatedFromVersion"],
        message:
          "Translation version cannot be newer than the canonical version.",
      });
    }
    if (
      english.translatedFromVersion === version &&
      (english.tasks.length !== tasks.length ||
        tasks.some((task, index) => {
          const translated = english.tasks[index];
          return (
            task.id !== translated?.id ||
            (task.hint === undefined) !== (translated.hint === undefined)
          );
        }))
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["english", "tasks"],
        message:
          "Current translation must preserve canonical task IDs, order and hint availability.",
      });
    }
  });

export type PracticeDefinition = z.infer<typeof practiceDefinitionSchema>;
export type PracticeType = PracticeDefinition["type"];
export type PracticeAssessmentMethod = PracticeDefinition["assessmentMethod"];

export type PracticePresentation = Pick<
  PracticeDefinition,
  keyof typeof practicePresentation
>;

export function localizePractice(
  definition: PracticeDefinition,
  requestedLocale: Locale,
) {
  const english = definition.english;
  const translation =
    requestedLocale === "en" &&
    english?.translatedFromVersion === definition.version
      ? english
      : undefined;
  const contentLocale: Locale = translation ? "en" : "vi";
  const { title, description, objectives, context, tasks, references } =
    translation ?? definition;
  const presentation: PracticePresentation = {
    title,
    description,
    objectives,
    context,
    tasks,
    references,
  };
  return {
    presentation,
    requestedLocale,
    contentLocale,
    isFallback: contentLocale !== requestedLocale,
  };
}

/** Logical envelope only. Each approved feature validates its own submission payload. */
export const practiceSubmissionSchema = z.strictObject({
  attemptId: z.string().refine(isOperationId, "Expected an operation UUID."),
  practiceId: id,
  practiceVersion: version,
  engineVersion: version,
  startedAt: z
    .string()
    .refine(isUtcTimestamp, "Expected a valid UTC timestamp."),
  submission: practicePayloadSchema,
});

export type PracticeSubmission = z.infer<typeof practiceSubmissionSchema>;

/** Completion is feature-owned, independent of the latest assessment. */
export const practiceOutcomeSchema = z.discriminatedUnion("assessmentMethod", [
  z.strictObject({
    assessmentMethod: z.literal("AUTOMATIC"),
    assessmentResult: z.enum(["PASSED", "FAILED"]),
    completed: z.boolean(),
  }),
  z.strictObject({
    assessmentMethod: z.literal("SELF_ASSESSMENT"),
    assessmentResult: z.literal("SELF_ASSESSED"),
    completed: z.boolean(),
  }),
  z.strictObject({
    assessmentMethod: z.literal("UNASSESSED"),
    assessmentResult: z.literal("NOT_ASSESSED"),
    completed: z.boolean(),
  }),
]);

export type PracticeOutcome = z.infer<typeof practiceOutcomeSchema>;
