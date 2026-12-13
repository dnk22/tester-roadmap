import {
  practiceSubmissionSchema,
  type PracticeDefinition,
} from "../core/practiceSchemas.ts";
import { createPracticeEngineRegistry } from "./practiceEngineRegistry.ts";
import { representativePracticeEngines } from "./representativePracticeEngines.ts";

const engines = createPracticeEngineRegistry<unknown>(
  representativePracticeEngines,
);

type AssessmentDefinition = Pick<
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
  const engine = engines.resolve(
    definition.componentKey,
    definition.engineVersion,
  );
  if (
    !engine?.assess ||
    engine.type !== definition.type ||
    engine.assessmentMethod !== definition.assessmentMethod
  )
    return undefined;
  const assessed = engine.assess(definition.config, submission.data.submission);
  if (
    !assessed ||
    assessed.outcome.assessmentMethod !== engine.assessmentMethod
  )
    return undefined;
  return {
    ...assessed,
    submission: { ...submission.data, submission: assessed.submission },
  };
}
