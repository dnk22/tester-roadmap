import { z } from "astro/zod";
import { parseArtifactContent } from "../../data-core/practice/practiceContract.ts";
import {
  observationConfig,
  observationSubmission,
} from "../exercises/editors/system-observation/model.ts";
import {
  registrationFixtureConfig,
  registrationReportSubmission,
  reportRubric,
  runSyntheticRegistration,
} from "../exercises/sandboxes/registration-report/model.ts";
import {
  boundaryChoices,
  boundaryConfig,
} from "../exercises/simulators/boundary-values/model.ts";
import {
  blankObservationReport,
  formatObservationNote,
  observationReportConfig,
  observationReportDraft,
  validateObservationFields,
} from "../exercises/editors/system-observation/report.ts";
import type { PracticeSubmission } from "./practiceSchemas.ts";

type DraftData = PracticeSubmission["submission"];
export type PracticeDraftCodec = Readonly<{
  version: number;
  blank: () => DraftData;
  normalize: (config: unknown, state: unknown) => DraftData | undefined;
  submission: (draft: DraftData) => DraftData | undefined;
}>;

function unique<T>(values: readonly T[]) {
  return values.length === new Set(values).size;
}

const permissibleDraftText = (limit: number, splitLines = false) =>
  z
    .string()
    .max(limit)
    .refine((value) =>
      (splitLines ? value.split(/\r?\n/) : [value]).every(
        (text) =>
          !text.trim() || Boolean(parseArtifactContent("NOTE", { text })),
      ),
    );

export const observationDraftSchema = z.strictObject({
  observed: z
    .array(observationSubmission.shape.observed.element)
    .max(4)
    .refine(unique),
  note: permissibleDraftText(2000),
});

export const observationDraftV1: PracticeDraftCodec = {
  version: 1,
  blank: () => ({ observed: [], note: "" }),
  normalize(config, state) {
    const def = observationConfig.safeParse(config);
    const parsed = observationDraftSchema.safeParse(state);
    if (
      !def.success ||
      !parsed.success ||
      parsed.data.observed.some((topic) => !def.data.topics.includes(topic)) ||
      (!def.data.offerNotes && parsed.data.note)
    )
      return undefined;
    return { ...parsed.data, observed: parsed.data.observed.toSorted() };
  },
  submission(draft) {
    const parsed = observationDraftSchema.safeParse(draft);
    return parsed.success
      ? { observed: parsed.data.observed, confirmed: true }
      : undefined;
  },
};

export const observationDraftV2: PracticeDraftCodec = {
  version: 2,
  blank: blankObservationReport,
  normalize(config, state) {
    if (!observationReportConfig.safeParse(config).success) return undefined;
    const result = observationReportDraft.safeParse(state);
    if (!result.success) return undefined;
    const { data } = result;
    const validation = validateObservationFields(data);
    if (data.confirmed && !validation.submission) return undefined;
    if (data.note) {
      const reviewed = validateObservationFields({
        ...data,
        confirmed: true,
      }).submission;
      if (!reviewed || (data.note.state === "pending" && !data.confirmed))
        return undefined;
      const locale =
        data.note.request.title === "Phiếu quan sát hệ thống" ? "vi" : "en";
      const expected = formatObservationNote(reviewed, locale);
      if (!expected || expected.content.text !== data.note.request.content.text)
        return undefined;
    }
    return data;
  },
  submission(draft) {
    const parsed = observationReportDraft.safeParse(draft);
    return parsed.success && parsed.data.note?.state !== "pending"
      ? validateObservationFields(parsed.data).submission
      : undefined;
  },
};

export const boundaryDraftSchema = z.strictObject({
  values: z.array(z.int()).max(10).refine(unique),
});

export const boundaryDraftV1: PracticeDraftCodec = {
  version: 1,
  blank: () => ({ values: [] }),
  normalize(config, state) {
    const def = boundaryConfig.safeParse(config);
    const parsed = boundaryDraftSchema.safeParse(state);
    if (!def.success || !parsed.success) return undefined;
    const available = new Set(boundaryChoices(def.data));
    if (parsed.data.values.some((value) => !available.has(value)))
      return undefined;
    return { values: parsed.data.values.toSorted((a, b) => a - b) };
  },
  submission(draft) {
    const parsed = boundaryDraftSchema.safeParse(draft);
    return parsed.success ? parsed.data : undefined;
  },
};

const blankReport = () => ({ title: "", steps: "", expected: "", actual: "" });
export const registrationDraftSchema = z.strictObject({
  alias: z
    .string()
    .max(32)
    .refine((value) => /^[a-z0-9_-]*$/i.test(value.trim())),
  age: z
    .string()
    .max(3)
    .refine((value) => /^\d*$/u.test(value.trim())),
  lastRun: registrationReportSubmission.shape.scenario.nullable(),
  report: z.strictObject({
    title: permissibleDraftText(120),
    steps: permissibleDraftText(2000, true),
    expected: permissibleDraftText(1000),
    actual: permissibleDraftText(1000),
  }),
  acknowledged: z
    .array(z.enum(reportRubric))
    .max(reportRubric.length)
    .refine(unique),
});

export type RegistrationDraftState = z.infer<typeof registrationDraftSchema>;
export function blankRegistrationDraft(): RegistrationDraftState {
  return {
    alias: "",
    age: "",
    lastRun: null,
    report: blankReport(),
    acknowledged: [],
  };
}

export const registrationDraftV1: PracticeDraftCodec = {
  version: 1,
  blank: blankRegistrationDraft,
  normalize(config, state) {
    const def = registrationFixtureConfig.safeParse(config);
    const parsed = registrationDraftSchema.safeParse(state);
    if (!def.success || !parsed.success) return undefined;
    const { alias, age, lastRun, acknowledged } = parsed.data;
    if (
      (lastRun &&
        (!age.trim() ||
          lastRun.alias !== alias.trim() ||
          lastRun.age !== Number(age) ||
          !runSyntheticRegistration(def.data, lastRun))) ||
      (!lastRun && acknowledged.length > 0)
    )
      return undefined;
    return { ...parsed.data, acknowledged: acknowledged.toSorted() };
  },
  submission(draft) {
    const parsed = registrationDraftSchema.safeParse(draft);
    if (!parsed.success || !parsed.data.lastRun) return undefined;
    const { lastRun, report, acknowledged } = parsed.data;
    return { scenario: lastRun, report, acknowledged };
  },
};
