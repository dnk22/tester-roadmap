import { z } from "astro/zod";

export const stateTransitionSimulatorConfig = z.strictObject({
  title: z.string().trim().min(1).max(120),
  model: z.literal("b03-order"),
});

export type StateTransitionSimulatorConfig = z.infer<
  typeof stateTransitionSimulatorConfig
>;
