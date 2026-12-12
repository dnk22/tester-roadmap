import { z } from "astro/zod";
import { MAX_SIMULATED_GIB } from "./range-simulator/rangeSimulator.ts";

const title = z.string().trim().min(1).max(120);
const description = z.string().trim().min(1).max(640);
const blockId = z
  .string()
  .max(128)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);

const stepFlow = z.strictObject({
  title,
  steps: z.array(z.strictObject({ title, description })).min(2).max(12),
});

const rangeSimulator = z
  .strictObject({
    title,
    capacityGiB: z.number().int().min(1).max(MAX_SIMULATED_GIB),
    maxDemandGiB: z.number().int().min(2).max(MAX_SIMULATED_GIB),
    initialDemandGiB: z.number().int().min(0).max(MAX_SIMULATED_GIB),
  })
  .refine(({ capacityGiB, maxDemandGiB }) => capacityGiB < maxDemandGiB, {
    path: ["maxDemandGiB"],
    message: "The range must include demand above capacity.",
  })
  .refine(
    ({ initialDemandGiB, maxDemandGiB }) => initialDemandGiB <= maxDemandGiB,
    {
      path: ["initialDemandGiB"],
      message: "The initial demand must be inside the configured range.",
    },
  );

// The renderer matches these same two known dispatch cases with static imports.
const blockSchema = z.discriminatedUnion("engineKey", [
  z.strictObject({
    id: blockId,
    engineKey: z.literal("step-flow"),
    engineVersion: z.literal(1),
    config: stepFlow,
  }),
  z.strictObject({
    id: blockId,
    engineKey: z.literal("range-simulator"),
    engineVersion: z.literal(1),
    config: rangeSimulator,
  }),
]);

export type StepFlowConfig = z.infer<typeof stepFlow>;
export type RangeSimulatorConfig = z.infer<typeof rangeSimulator>;
export type InteractiveDefinition = z.input<typeof blockSchema>;

export function admitInteractiveBlock(
  definition: unknown,
  registeredIds: Set<string>,
  lesson: string,
) {
  const parsed = blockSchema.safeParse(definition);
  if (!parsed.success) {
    const issues = parsed.error.issues.map(
      ({ path, message }) => (path.join(".") || "block") + ": " + message,
    );
    throw new Error(
      lesson + " · Invalid interactive block: " + issues.join("; "),
    );
  }
  const block = parsed.data;
  if (registeredIds.has(block.id)) {
    throw new Error(lesson + " · Duplicate interactive block ID: " + block.id);
  }
  registeredIds.add(block.id);
  return block;
}
