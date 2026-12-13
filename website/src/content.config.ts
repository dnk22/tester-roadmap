import { i18nLoader } from "@astrojs/starlight/loaders";
import { docsSchema, i18nSchema } from "@astrojs/starlight/schema";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import {
  lessonExtension,
  practiceSchema,
  questionSetSchema,
} from "./utils/contentSchemas.ts";

const legacyFiles = [
  "getting-started.md",
  "learn/demo.mdx",
  "learn/demo-markdown.md",
];
const docs = docsSchema({
  extend: lessonExtension.safeExtend({
    kind: z
      .never({
        error:
          "Canonical learning docs must use an underscore-prefixed filename.",
      })
      .optional(),
  }),
});
const docsBase = "./src/content/docs";

export const collections = {
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
  docs: defineCollection({
    // Preserve Starlight's published-file convention. These named legacy
    // files keep explicit VI routes, so the framework doesn't emit EN demos.
    loader: glob({
      base: docsBase,
      pattern: [
        "**/[^_]*.{markdown,mdown,mkdn,mkd,mdwn,md,mdx}",
        ...legacyFiles.map((file) => "!" + file),
      ],
    }),
    schema: docs,
  }),
  legacyDocs: defineCollection({
    loader: glob({ base: docsBase, pattern: legacyFiles }),
    schema: docs,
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
