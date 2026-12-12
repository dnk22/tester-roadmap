import { z } from "astro/zod";

const label = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const phaseId = z.string().regex(/^phase-\d{2}$/);
const lessonId = z.string().regex(/^(?:\d{2}-\d{2}|demo-[a-z0-9-]+)$/);
const questionId = z
  .string()
  .regex(/^(?:(?:\d{2}-)?\d{2}-Q\d{3,}|demo-[a-z0-9-]+)$/);
const practiceId = z
  .string()
  .regex(/^(?:\d{2}-\d{2}-P\d{3,}|demo-[a-z0-9-]+)$/);
const order = z.number().int().positive();
const status = z.enum(["planned", "published", "demo"]);

const reference = z
  .object({
    title: label,
    url: label,
    type: z.enum([
      "documentation",
      "article",
      "video",
      "course",
      "book",
      "practice-resource",
      "internal",
    ]),
    provider: label,
    language: z.string().regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/),
    access: z.enum(["free", "paid", "mixed", "unknown"]),
    importance: z.enum(["required", "recommended", "optional"]),
    description: label.optional(),
    durationMinutes: z.number().positive().optional(),
    author: label.optional(),
    publishedAt: z.iso.date().optional(),
    verifiedAt: z.iso.date().optional(),
  })
  .superRefine(({ type, url }, ctx) => {
    const isValid =
      type === "internal"
        ? /^\/(?!\/)[^\\]*$/.test(url)
        : z.url({ protocol: /^https?$/ }).safeParse(url).success;
    if (!isValid)
      ctx.addIssue({
        code: "custom",
        path: ["url"],
        message:
          "Expected a local route or an HTTP(S) reference matching its type.",
      });
  });

const lessonFields = { lessonId, phaseId, order, status, description: label };

export const lessonExtension = z
  .object({
    lessonId: lessonId.optional(),
    phaseId: phaseId.optional(),
    order: order.optional(),
    status: status.optional(),
    references: z.array(reference).default([]),
  })
  .superRefine((data, ctx) => {
    if (
      data.lessonId === undefined &&
      data.phaseId === undefined &&
      data.order === undefined &&
      data.status === undefined
    )
      return;
    for (const field of ["lessonId", "phaseId", "order", "status"] as const) {
      if (data[field] === undefined)
        ctx.addIssue({
          code: "custom",
          path: [field],
          message: "Required for lesson metadata.",
        });
    }
  });

export const lessonData = z.object({
  ...lessonFields,
  title: label,
  draft: z.boolean(),
  references: z.array(reference),
});

export const questionSchema = z
  .strictObject({
    id: questionId,
    type: z.enum(["single-choice", "multiple-choice", "true-false"]),
    question: label,
    options: z.array(z.strictObject({ id: slug, text: label })).min(2),
    correctAnswers: z.array(slug).min(1),
    explanation: label,
  })
  .superRefine(({ type, options, correctAnswers }, ctx) => {
    const optionsSeen = new Set<string>();
    options.forEach(({ id }, i) => {
      if (optionsSeen.has(id))
        ctx.addIssue({
          code: "custom",
          path: ["options", i, "id"],
          message: `Duplicate option ID "${id}".`,
        });
      optionsSeen.add(id);
    });
    const answersSeen = new Set<string>();
    correctAnswers.forEach((answer, i) => {
      if (!optionsSeen.has(answer) || answersSeen.has(answer))
        ctx.addIssue({
          code: "custom",
          path: ["correctAnswers", i],
          message: `Unknown or duplicate answer "${answer}".`,
        });
      answersSeen.add(answer);
    });
    if (
      (type === "single-choice" || type === "true-false") &&
      correctAnswers.length !== 1
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["correctAnswers"],
        message: "Exactly one correct answer is required.",
      });
    }
    if (
      type === "true-false" &&
      (options.length !== 2 ||
        !optionsSeen.has("true") ||
        !optionsSeen.has("false"))
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["options"],
        message: 'True/false requires precisely the IDs "true" and "false".',
      });
    }
  });

export const questionSetSchema = z
  .strictObject({
    id: slug,
    slug,
    title: label,
    lessonId: lessonId.optional(),
    phaseId: phaseId.optional(),
    status,
    questions: z.array(questionSchema).min(1),
  })
  .refine(({ lessonId, phaseId }) => Boolean(lessonId) !== Boolean(phaseId), {
    path: ["lessonId"],
    message: "Provide exactly one of lessonId and phaseId.",
  });

export const practiceSchema = z.strictObject({
  id: practiceId,
  slug,
  title: label,
  description: label,
  phaseId,
  lessonIds: z.array(lessonId),
  type: z.enum([
    "simulator",
    "testing-sandbox",
    "documentation-editor",
    "project-lab",
  ]),
  componentKey: slug,
  status,
  requirement: label,
  task: label,
});

export type LessonData = z.infer<typeof lessonData>;
export type Question = z.infer<typeof questionSchema>;
export type QuestionSet = z.infer<typeof questionSetSchema>;
export type Practice = z.infer<typeof practiceSchema>;
