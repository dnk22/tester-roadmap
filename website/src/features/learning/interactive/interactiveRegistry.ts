import { z } from "astro/zod";
import {
  artifactInspector,
  decisionId,
  scenarioChoice,
} from "./decision/decisionSchemas.ts";
import { MAX_SIMULATED_GIB } from "./range-simulator/rangeSimulator.ts";
import { partitionBoundaryExplorerConfig } from "./partition-boundary-explorer/explorerSchemas.ts";
import { decisionTableBuilderConfig } from "./decision-table-builder/decisionTableConfig.ts";
import { stateTransitionSimulatorConfig } from "./state-transition-simulator/stateTransitionConfig.ts";
import { codeCoverageVisualizerConfig } from "./code-coverage-visualizer/coverageConfig.ts";

const title = z.string().trim().min(1).max(120);
const description = z.string().trim().min(1).max(640);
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

const blockSchema = z.discriminatedUnion("engineKey", [
  z.strictObject({
    id: decisionId,
    engineKey: z.literal("step-flow"),
    engineVersion: z.literal(1),
    config: stepFlow,
  }),
  z.strictObject({
    id: decisionId,
    engineKey: z.literal("range-simulator"),
    engineVersion: z.literal(1),
    config: rangeSimulator,
  }),
  z.strictObject({
    id: decisionId,
    engineKey: z.literal("scenario-choice"),
    engineVersion: z.literal(1),
    config: scenarioChoice,
  }),
  z.strictObject({
    id: decisionId,
    engineKey: z.literal("artifact-inspector"),
    engineVersion: z.literal(1),
    config: artifactInspector,
  }),
  z.strictObject({
    id: decisionId,
    engineKey: z.literal("partition-boundary-explorer"),
    engineVersion: z.literal(1),
    config: partitionBoundaryExplorerConfig,
  }),
  z.strictObject({
    id: decisionId,
    engineKey: z.literal("decision-table-builder"),
    engineVersion: z.literal(1),
    config: decisionTableBuilderConfig,
  }),
  z.strictObject({
    id: decisionId,
    engineKey: z.literal("state-transition-simulator"),
    engineVersion: z.literal(1),
    config: stateTransitionSimulatorConfig,
  }),
  z.strictObject({
    id: decisionId,
    engineKey: z.literal("code-coverage-visualizer"),
    engineVersion: z.literal(1),
    config: codeCoverageVisualizerConfig,
  }),
]);

export type StepFlowConfig = z.infer<typeof stepFlow>;
export type RangeSimulatorConfig = z.infer<typeof rangeSimulator>;
export type PartitionBoundaryExplorerConfig = z.infer<
  typeof partitionBoundaryExplorerConfig
>;
export type DecisionTableBuilderConfig = z.infer<
  typeof decisionTableBuilderConfig
>;
export type StateTransitionSimulatorConfig = z.infer<
  typeof stateTransitionSimulatorConfig
>;
export type CodeCoverageVisualizerConfig = z.infer<
  typeof codeCoverageVisualizerConfig
>;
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
