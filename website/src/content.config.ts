import { docsLoader, i18nLoader } from "@astrojs/starlight/loaders";
import { docsSchema, i18nSchema } from "@astrojs/starlight/schema";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import {
  lessonExtension,
  practiceSchema,
  questionSetSchema,
} from "./utils/contentSchemas.ts";

export const collections = {
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({ extend: lessonExtension }),
  }),
  questions: defineCollection({
    loader: glob({ base: "./src/content/questions", pattern: "**/*.json" }),
    schema: questionSetSchema,
  }),
  practices: defineCollection({
    loader: glob({ base: "./src/content/practices", pattern: "**/*.json" }),
    schema: practiceSchema,
  }),
};
