import { observationConfig } from "../exercises/editors/system-observation/model.ts";
import { registrationFixtureConfig } from "../exercises/sandboxes/registration-report/model.ts";
import { boundaryConfig } from "../exercises/simulators/boundary-values/model.ts";
import type { PracticeEngineRegistration } from "./practiceEngineRegistry.ts";

/** Code-owned feature allowlist. The standard website does not consume it yet. */
export const representativePracticeEngines = [
  {
    componentKey: "system-observation",
    engineVersion: 1,
    type: "DOCUMENTATION_EDITOR",
    assessmentMethod: "UNASSESSED",
    configSchema: observationConfig,
    load: () =>
      import("../exercises/editors/system-observation/SystemObservation.tsx"),
  },
  {
    componentKey: "boundary-values",
    engineVersion: 1,
    type: "SIMULATOR",
    assessmentMethod: "AUTOMATIC",
    configSchema: boundaryConfig,
    load: () =>
      import("../exercises/simulators/boundary-values/BoundaryValueSimulator.tsx"),
  },
  {
    componentKey: "registration-report",
    engineVersion: 1,
    type: "TESTING_SANDBOX",
    assessmentMethod: "SELF_ASSESSMENT",
    configSchema: registrationFixtureConfig,
    load: () =>
      import("../exercises/sandboxes/registration-report/RegistrationSandbox.tsx"),
  },
] as const satisfies readonly PracticeEngineRegistration[];

export type LoadedPracticeExercise = Awaited<
  ReturnType<(typeof representativePracticeEngines)[number]["load"]>
>;
