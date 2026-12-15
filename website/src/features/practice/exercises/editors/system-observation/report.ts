import { z } from "astro/zod";
import type { Locale } from "../../../../../i18n/locales.ts";
import { parseArtifactContent } from "../../../../data-core/practice/practiceContract.ts";
import type { PracticeArtifactDraft } from "../../../shared/practiceExercise.ts";
import { observationConfig } from "./model.ts";

export const observationSource = z.enum(["sample", "device"]);
const unit = z.enum(["MB", "GB"]);
const validUnicode = (value: string) => !/[\u0000\p{Surrogate}]/u.test(value);
const safeField = (value: string) =>
  validUnicode(value) && Boolean(parseArtifactContent("NOTE", { text: value }));

export const observationReportConfig = observationConfig.refine(
  ({ topics, offerNotes }) => topics.length === 4 && offerNotes,
);

const field = (limit: number) =>
  z
    .string()
    .trim()
    .refine(
      (value) => value.length >= 1 && value.length <= limit && safeField(value),
    );

const decimal = (max: number) =>
  z
    .number()
    .min(0)
    .max(max)
    .refine((n) => Number(n.toFixed(2)) === n);
const cpu = decimal(100);
const capacity = decimal(1_000_000);

const reportShape = {
  os: field(80),
  cpuPercent: cpu,
  cpuContext: field(120),
  ramUsed: capacity,
  ramTotal: capacity,
  ramUnit: unit,
  storageFree: capacity,
  storageUnit: unit,
  action: field(240),
  expected: field(240),
  actual: field(320),
  hypothesis: field(240),
  evidenceNeeded: field(240),
};
const ramFits = (used: number, total: number) => total > 0 && used <= total;

export const observationReportSubmission = z.strictObject({
  source: observationSource,
  report: z
    .strictObject(reportShape)
    .refine(({ ramUsed, ramTotal }) => ramFits(ramUsed, ramTotal), {
      path: ["ramTotal"],
    }),
  confirmed: z.literal(true),
});

export type ObservationReportSubmission = z.infer<
  typeof observationReportSubmission
>;

const draftText = (max: number) =>
  z.string().refine((value) => value.length <= max && validUnicode(value));
const numericDraft = draftText(16);
const operationId = z.uuidv4();
export const observationNotePlan = z.strictObject({
  state: z.enum(["pending", "saved"]),
  request: z.strictObject({
    artifactId: operationId,
    operationId,
    practiceId: z
      .string()
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/u)
      .refine((id) => id.length <= 128),
    schemaVersion: z.literal(1),
    artifactType: z.literal("NOTE"),
    title: z
      .string()
      .refine(
        (title) =>
          title === "Phiếu quan sát hệ thống" ||
          title === "System observation report",
      ),
    content: z.strictObject({ text: draftText(2400).refine(safeField) }),
  }),
});

export const observationReportDraft = z.strictObject({
  note: observationNotePlan.optional(),
  source: observationSource,
  confirmed: z.boolean(),
  report: z.strictObject({
    os: draftText(80),
    cpuPercent: numericDraft,
    cpuContext: draftText(120),
    ramUsed: numericDraft,
    ramTotal: numericDraft,
    ramUnit: unit,
    storageFree: numericDraft,
    storageUnit: unit,
    action: draftText(240),
    expected: draftText(240),
    actual: draftText(320),
    hypothesis: draftText(240),
    evidenceNeeded: draftText(240),
  }),
});

export type ObservationReportDraft = z.infer<typeof observationReportDraft>;
export type ObservationReportFields = ObservationReportDraft["report"];

export function blankObservationReport(
  source: ObservationReportDraft["source"] = "sample",
): ObservationReportDraft {
  return {
    source,
    confirmed: false,
    report: {
      os: "",
      cpuPercent: "",
      cpuContext: "",
      ramUsed: "",
      ramTotal: "",
      ramUnit: "GB",
      storageFree: "",
      storageUnit: "GB",
      action: "",
      expected: "",
      actual: "",
      hypothesis: "",
      evidenceNeeded: "",
    },
  };
}

export function editObservationReport<K extends keyof ObservationReportFields>(
  draft: ObservationReportDraft,
  key: K,
  value: ObservationReportFields[K],
): ObservationReportDraft {
  return {
    source: draft.source,
    confirmed: false,
    report: { ...draft.report, [key]: value },
  };
}

export function hasObservationInput({ report }: ObservationReportDraft) {
  const { ramUnit, storageUnit, ...fields } = report;
  return (
    ramUnit !== "GB" ||
    storageUnit !== "GB" ||
    Object.values(fields).some((field) => field.trim().length > 0)
  );
}

export function observationDecimal(raw: string): number | undefined {
  const value = raw.trim();
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(value)) return undefined;
  return Number(value.replace(",", "."));
}

export function validateObservationFields(draft: ObservationReportDraft) {
  const raw = draft.report;
  const report = {
    ...raw,
    cpuPercent: observationDecimal(raw.cpuPercent),
    ramUsed: observationDecimal(raw.ramUsed),
    ramTotal: observationDecimal(raw.ramTotal),
    storageFree: observationDecimal(raw.storageFree),
  };
  const ram =
    typeof report.ramUsed === "number" &&
    typeof report.ramTotal === "number" &&
    capacity.safeParse(report.ramUsed).success &&
    capacity.safeParse(report.ramTotal).success &&
    ramFits(report.ramUsed, report.ramTotal);
  const items = {
    os: reportShape.os.safeParse(report.os).success,
    cpu:
      cpu.safeParse(report.cpuPercent).success &&
      reportShape.cpuContext.safeParse(report.cpuContext).success,
    ram,
    storage: capacity.safeParse(report.storageFree).success,
    action: reportShape.action.safeParse(report.action).success,
    expected: reportShape.expected.safeParse(report.expected).success,
    actual: reportShape.actual.safeParse(report.actual).success,
    hypothesis: reportShape.hypothesis.safeParse(report.hypothesis).success,
    evidenceNeeded: reportShape.evidenceNeeded.safeParse(report.evidenceNeeded)
      .success,
  };
  const parsed = observationReportSubmission.safeParse({
    source: draft.source,
    report,
    confirmed: draft.confirmed,
  });
  return {
    items,
    complete: Object.values(items).filter(Boolean).length,
    submission: parsed.success ? parsed.data : undefined,
  };
}

export const observationSample = {
  os: "Windows 11",
  cpuPercent: 18,
  ramUsed: 6,
  ramTotal: 8,
  ramUnit: "GB",
  storageFree: 72,
  storageUnit: "GB",
  delaySeconds: 3,
} as const;

export function formatObservationNote(
  input: ObservationReportSubmission,
  locale: Locale,
): PracticeArtifactDraft | undefined {
  const valid = observationReportSubmission.safeParse(input);
  if (!valid.success) return undefined;
  const { source, report: r } = valid.data;
  const vi = locale === "vi";
  const title = vi ? "Phiếu quan sát hệ thống" : "System observation report";
  const headline =
    source === "sample"
      ? vi
        ? "Nguồn: tình huống minh họa (dữ liệu giả định)"
        : "Source: synthetic sample (not device telemetry)"
      : vi
        ? "Nguồn: quan sát thủ công trên thiết bị"
        : "Source: manual device observation";
  const lines = [
    headline,
    "",
    `${vi ? "Hệ điều hành" : "Operating system"}: ${r.os}`,
    `CPU: ${r.cpuPercent}% (${r.cpuContext})`,
    `RAM: ${r.ramUsed}/${r.ramTotal} ${r.ramUnit}`,
    `${vi ? "Dung lượng trống" : "Free storage"}: ${r.storageFree} ${r.storageUnit}`,
    "",
    `${vi ? "Thao tác" : "Action"}: ${r.action}`,
    `${vi ? "Mong đợi" : "Expected"}: ${r.expected}`,
    `${vi ? "Thực tế" : "Actual"}: ${r.actual}`,
    `${vi ? "Giả thuyết" : "Hypothesis"}: ${r.hypothesis}`,
    `${vi ? "Bằng chứng cần thêm" : "Additional evidence needed"}: ${r.evidenceNeeded}`,
  ];
  const content = parseArtifactContent("NOTE", { text: lines.join("\n") });
  return content && { artifactType: "NOTE", title, content };
}
