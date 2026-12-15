import {
  boundaryDraftV1,
  observationDraftV1,
  observationDraftV2,
  registrationDraftV1,
} from "../core/practiceDraftModelV2.ts";
import {
  assessBoundaryV1,
  assessObservationV1,
  assessObservationV2,
  assessRegistrationReportV1,
} from "../core/practiceAssessmentV2.ts";
import { observationReportConfig } from "../exercises/editors/system-observation/report.ts";
import { observationConfig } from "../exercises/editors/system-observation/model.ts";
import { registrationFixtureConfig } from "../exercises/sandboxes/registration-report/model.ts";
import { boundaryConfig } from "../exercises/simulators/boundary-values/model.ts";
import type { PracticeEngineRegistration } from "./practiceEngineRegistry.ts";

/** Code-owned feature allowlist. v1 recognises historical content but has no current executable UI. */
export const representativePracticeEngines = [
  {
    componentKey: "system-observation",
    engineVersion: 1,
    type: "DOCUMENTATION_EDITOR",
    assessmentMethod: "UNASSESSED",
    configSchema: observationConfig,
    assess: assessObservationV1,
    draft: observationDraftV1,
    load: undefined,
  },
  {
    componentKey: "system-observation",
    engineVersion: 2,
    type: "DOCUMENTATION_EDITOR",
    assessmentMethod: "UNASSESSED",
    presentation: { layout: "standard", inlineGuidance: true },
    configSchema: observationReportConfig,
    assess: assessObservationV2,
    draft: observationDraftV2,
    load: () =>
      import("../exercises/editors/system-observation/SystemObservation.tsx"),
  },
  {
    componentKey: "boundary-values",
    engineVersion: 1,
    type: "SIMULATOR",
    assessmentMethod: "AUTOMATIC",
    presentation: { layout: "standard" },
    configSchema: boundaryConfig,
    assess: assessBoundaryV1,
    draft: boundaryDraftV1,
    load: () =>
      import("../exercises/simulators/boundary-values/BoundaryValueSimulator.tsx"),
  },
  {
    componentKey: "registration-report",
    engineVersion: 1,
    type: "TESTING_SANDBOX",
    assessmentMethod: "SELF_ASSESSMENT",
    presentation: { layout: "split" },
    configSchema: registrationFixtureConfig,
    assess: assessRegistrationReportV1,
    draft: registrationDraftV1,
    load: () =>
      import("../exercises/sandboxes/registration-report/RegistrationSandbox.tsx"),
  },
] as const satisfies readonly PracticeEngineRegistration[];

export type LoadedPracticeExercise = Awaited<
  ReturnType<
    NonNullable<(typeof representativePracticeEngines)[number]["load"]>
  >
>;
