import { z } from "astro/zod";

const label = z.string().trim().min(1);

export const referenceSchema = z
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
