import { docsLoader, i18nLoader } from "@astrojs/starlight/loaders";
import { docsSchema, i18nSchema } from "@astrojs/starlight/schema";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import {
  lessonExtension,
  practiceSchema,
  questionSetSchema,
} from "./utils/contentSchemas.ts";

export const collections = {
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: lessonExtension.safeExtend({
        kind: z
          .never({
            error:
              "Canonical learning docs must use an underscore-prefixed filename.",
          })
          .optional(),
      }),
    }),
  }),
  questions: defineCollection({
    loader: glob({ base: "./src/content/questions", pattern: "**/*.json" }),
    schema: questionSetSchema,
  }),
  practices: defineCollection({
    // Existing V1 routes use just this known representative definition.
    // Canonical definitions join the target loader, never this legacy catalog.
    loader: glob({
      base: "./src/content/practices",
      pattern: "demo-range.json",
    }),
    schema: practiceSchema,
  }),
};
