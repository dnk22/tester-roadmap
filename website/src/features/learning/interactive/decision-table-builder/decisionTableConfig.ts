import { z } from "astro/zod";

export const decisionTableBuilderConfig = z.strictObject({
  title: z.string().trim().min(1).max(120),
  model: z.literal("b02"),
});

export type DecisionTableBuilderConfig = z.infer<
  typeof decisionTableBuilderConfig
>;
