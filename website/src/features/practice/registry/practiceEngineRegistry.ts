import type { PracticeDraftCodec } from "../core/practiceDraftModelV2.ts";
import type { PracticeEngineAssessment } from "../core/practiceAssessmentV2.ts";
import { practiceDefinitionSchema } from "../core/practiceSchemas.ts";
import type { PracticeEngineContract } from "../core/validatePractices.ts";

export type PracticeLayout = Readonly<{
  layout: "standard" | "split";
  inlineGuidance?: boolean;
}>;

export type PracticeEngineRegistration<TLoaded = unknown> = Readonly<
  PracticeEngineContract & {
    presentation?: PracticeLayout;
    componentKey: string;
    engineVersion: number;
    // Only code supplies module loaders. Content supplies no path or executable.
    load?: () => Promise<TLoaded>;
    assess?: PracticeEngineAssessment;
    draft?: PracticeDraftCodec;
  }
>;

const { componentKey, engineVersion, type, assessmentMethod } =
  practiceDefinitionSchema.shape;

function versionKey(key: string, version: number) {
  return key + "@" + version;
}

export function createPracticeEngineRegistry<TLoaded>(
  entries: readonly PracticeEngineRegistration<TLoaded>[],
) {
  const byVersion = new Map<string, PracticeEngineRegistration<TLoaded>>();
  for (const entry of entries) {
    if (
      !componentKey.safeParse(entry.componentKey).success ||
      !engineVersion.safeParse(entry.engineVersion).success ||
      !type.safeParse(entry.type).success ||
      !assessmentMethod.safeParse(entry.assessmentMethod).success
    )
      throw new Error(
        "Invalid practice engine registration: " +
          versionKey(entry.componentKey, entry.engineVersion),
      );
    const key = versionKey(entry.componentKey, entry.engineVersion);
    if (byVersion.has(key))
      throw new Error("Duplicate practice engine registration: " + key);
    byVersion.set(key, { ...entry });
  }

  return {
    resolve: (componentKey: string, engineVersion: number) =>
      byVersion.get(versionKey(componentKey, engineVersion)),
  };
}
