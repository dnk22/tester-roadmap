import { z } from "astro/zod";
import { semanticVersionSchema } from "../content/contentSchemas.ts";

export const contentExpectationSchema = z.strictObject({
  schemaVersion: semanticVersionSchema,
  contentDigest: z.string().regex(/^[a-f0-9]{64}$/u),
});

export const bankRevisionSchema = z
  .string()
  .regex(/^(0|[1-9][0-9]{0,18})$/u)
  .refine((value) => value.length < 19 || value <= "9223372036854775807");

export type ContentExpectation = z.infer<typeof contentExpectationSchema>;

export function contentExpectationArgs(expectation: ContentExpectation) {
  const parsed = contentExpectationSchema.safeParse(expectation);
  if (!parsed.success) return undefined;
  return {
    p_expected_schema_version: parsed.data.schemaVersion,
    p_expected_content_digest: parsed.data.contentDigest,
  };
}
