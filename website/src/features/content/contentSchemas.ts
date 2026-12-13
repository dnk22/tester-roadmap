import { z } from "astro/zod";
import { LOCALES } from "../../i18n/locales.ts";
import { referenceSchema } from "./referenceSchema.ts";

const kebabCase = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const contentId = z.string().max(128).regex(kebabCase);
const label = z.string().trim().min(1);
const positiveInteger = z.number().int().positive();
export const semanticVersionSchema = positiveInteger.max(2_147_483_647);
const difficulty = z.enum(["beginner", "intermediate", "advanced"]);
const careerStage = z.enum(["fresher", "junior", "middle", "senior", "lead"]);

function uniqueList<T extends z.ZodType<string>>(item: T) {
  return z.array(item).superRefine((values, context) => {
    const seen = new Set<string>();
    for (const [index, value] of values.entries()) {
      if (seen.has(value))
        context.addIssue({
          code: "custom",
          path: [index],
          message: "Duplicate value: " + value,
        });
      seen.add(value);
    }
  });
}

const common = {
  id: contentId,
  slug: z.string().regex(kebabCase),
  title: label,
  description: label,
  order: positiveInteger,
  status: z.enum(["draft", "published", "archived"]),
  locale: z.enum(LOCALES).default("vi"),
};

const learningTags = {
  difficulty: difficulty.optional(),
  careerStages: uniqueList(careerStage).optional(),
};

export const domainMetadataSchema = z.object({
  ...common,
  kind: z.literal("domain"),
  group: z.enum([
    "foundational-knowledge",
    "core-testing-skills",
    "technical-testing",
    "specialist-testing",
    "professional-testing",
  ]),
  subtitle: label.optional(),
  icon: label.optional(),
});

export const moduleMetadataSchema = z.object({
  ...common,
  ...learningTags,
  kind: z.literal("module"),
  domainId: contentId,
});

export const CHAPTER_QUIZ_SEGMENT = "quiz";
export const lessonMetadataSchema = z
  .object({
    ...common,
    ...learningTags,
    kind: z.literal("lesson"),
    moduleId: contentId,
    version: semanticVersionSchema,
    translatedFromVersion: semanticVersionSchema.optional(),
    estimatedMinutes: positiveInteger.optional(),
    prerequisites: uniqueList(contentId).default([]),
    references: z.array(referenceSchema).default([]),
  })
  .superRefine((lesson, context) => {
    if (lesson.slug === CHAPTER_QUIZ_SEGMENT)
      context.addIssue({
        code: "custom",
        path: ["slug"],
        message: "Reserved route for the chapter quiz.",
      });
    const translated = lesson.translatedFromVersion;
    if (
      (lesson.locale === "vi" && translated !== undefined) ||
      (lesson.locale === "en" &&
        (translated === undefined || translated > lesson.version))
    )
      context.addIssue({
        code: "custom",
        path: ["translatedFromVersion"],
        message:
          "Provide an applicable version for English only, never newer than the lesson version.",
      });
  });

export const contentMetadataSchema = z.discriminatedUnion("kind", [
  domainMetadataSchema,
  moduleMetadataSchema,
  lessonMetadataSchema,
]);

export type ContentMetadata = z.infer<typeof contentMetadataSchema>;
export type ContentKind = ContentMetadata["kind"];
export type DomainMetadata = z.infer<typeof domainMetadataSchema>;
export type ModuleMetadata = z.infer<typeof moduleMetadataSchema>;
export type LessonMetadata = z.infer<typeof lessonMetadataSchema>;
