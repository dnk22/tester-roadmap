import { z } from "astro/zod";

export const codeCoverageVisualizerConfig = z.strictObject({
  title: z.string().trim().min(1).max(120),
  fixture: z.literal("shipping-fee-fragment-v1"),
});

export type CodeCoverageVisualizerConfig = z.infer<
  typeof codeCoverageVisualizerConfig
>;
