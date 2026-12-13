import {
  practiceSubmissionSchema,
  type PracticeDefinition,
} from "../core/practiceSchemas.ts";
import { createPracticeEngineRegistry } from "./practiceEngineRegistry.ts";
import {
  representativePracticeEngines,
  type LoadedPracticeExercise,
} from "./representativePracticeEngines.ts";

const engines = createPracticeEngineRegistry<LoadedPracticeExercise>(
  representativePracticeEngines,
);

export type AssessmentDefinition = Pick<
  PracticeDefinition,
  | "id"
  | "version"
  | "componentKey"
  | "engineVersion"
  | "type"
  | "assessmentMethod"
  | "config"
  | "status"
>;

export function resolvePracticePersistence(definition: AssessmentDefinition) {
  if (definition.status !== "published") return undefined;
  const engine = engines.resolve(
    definition.componentKey,
    definition.engineVersion,
  );
  return engine?.assess &&
    engine.draft &&
    engine.type === definition.type &&
    engine.assessmentMethod === definition.assessmentMethod &&
    engine.configSchema.safeParse(definition.config).success
    ? engine
    : undefined;
}

/** Resolve only the published, code-owned engine and version for this envelope. */
export function assessPracticeV2(
  definition: AssessmentDefinition,
  input: unknown,
) {
  const submission = practiceSubmissionSchema.safeParse(input);
  if (
    !submission.success ||
    definition.status !== "published" ||
    submission.data.practiceId !== definition.id ||
    submission.data.practiceVersion !== definition.version ||
    submission.data.engineVersion !== definition.engineVersion
  )
    return undefined;
  const engine = resolvePracticePersistence(definition);
  const assessed = engine?.assess?.(
    definition.config,
    submission.data.submission,
  );
  if (
    !assessed ||
    assessed.outcome.assessmentMethod !== definition.assessmentMethod
  )
    return undefined;
  return {
    ...assessed,
    submission: { ...submission.data, submission: assessed.submission },
  };
}
