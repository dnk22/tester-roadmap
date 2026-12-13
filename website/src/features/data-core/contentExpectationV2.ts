import { z } from "astro/zod";
import { semanticVersionSchema } from "../content/contentSchemas.ts";

const contentExpectationSchema = z.strictObject({
  schemaVersion: semanticVersionSchema,
  contentDigest: z.string().regex(/^[a-f0-9]{64}$/u),
});

export type ContentExpectation = z.infer<typeof contentExpectationSchema>;

export function contentExpectationArgs(expectation: ContentExpectation) {
  const parsed = contentExpectationSchema.safeParse(expectation);
  if (!parsed.success) return undefined;
  return {
    p_expected_schema_version: parsed.data.schemaVersion,
    p_expected_content_digest: parsed.data.contentDigest,
  };
}
