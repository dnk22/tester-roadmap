import { z } from "astro/zod";
import { parseArtifactContent } from "../../../../data-core/practice/practiceContract.ts";
import type { PracticeOutcome } from "../../../core/practiceSchemas.ts";
import type { PracticeArtifactDraft } from "../../../shared/practiceExercise.ts";

const variant = z.enum(["accept-short-alias", "reject-upper-age"]);
export const registrationFixtureConfig = z
  .strictObject({
    minimumAliasLength: z.int().min(2).max(20),
    maximumAliasLength: z.int().min(2).max(24),
    minimumAge: z.int().min(1).max(119),
    maximumAge: z.int().min(2).max(120),
    defects: z
      .array(variant)
      .max(2)
      .refine((items) => new Set(items).size === items.length),
  })
  .refine(
    (values) =>
      values.minimumAliasLength <= values.maximumAliasLength &&
      values.minimumAge < values.maximumAge,
    { message: "Invalid synthetic registration requirements." },
  );

const inputSchema = z.strictObject({
  alias: z
    .string()
    .trim()
    .min(1)
    .max(32)
    .regex(/^[a-z0-9_-]+$/i),
  age: z.int().min(0).max(150),
});

export type RegistrationFixtureConfig = z.infer<
  typeof registrationFixtureConfig
>;
export const registrationDecision = z.enum([
  "accepted",
  "alias-length",
  "age-range",
]);
export type RegistrationDecision = z.infer<typeof registrationDecision>;

export function runSyntheticRegistration(
  config: RegistrationFixtureConfig,
  values: unknown,
) {
  const parsed = inputSchema.safeParse(values);
  if (!parsed.success) return undefined;
  const { alias, age } = parsed.data;

  function decide(simulated: boolean): RegistrationDecision {
    const minAlias =
      simulated && config.defects.includes("accept-short-alias")
        ? 1
        : config.minimumAliasLength;
    if (alias.length < minAlias || alias.length > config.maximumAliasLength)
      return "alias-length";
    if (
      age < config.minimumAge ||
      age > config.maximumAge ||
      (simulated &&
        config.defects.includes("reject-upper-age") &&
        age === config.maximumAge)
    )
      return "age-range";
    return "accepted";
  }
  return { expected: decide(false), actual: decide(true) };
}

export const reportRubric = ["steps", "expected", "actual"] as const;
export type ReportRubricItem = (typeof reportRubric)[number];

const review = z.strictObject({
  ranScenario: z.literal(true),
  acknowledged: z
    .array(z.enum(reportRubric))
    .length(reportRubric.length)
    .refine((ids) => new Set(ids).size === ids.length),
});

export function completeReportReview(
  input: unknown,
): PracticeOutcome | undefined {
  if (!review.safeParse(input).success) return undefined;
  return {
    assessmentMethod: "SELF_ASSESSMENT",
    assessmentResult: "SELF_ASSESSED",
    completed: true,
  };
}

const report = z.strictObject({
  title: z.string().trim().min(1).max(120),
  steps: z.string().trim().min(1).max(2000),
  expected: z.string().trim().min(1).max(1000),
  actual: z.string().trim().min(1).max(1000),
});

export function bugReportDraft(
  input: unknown,
): PracticeArtifactDraft | undefined {
  const parsed = report.safeParse(input);
  if (!parsed.success) return undefined;
  const { title, steps, expected, actual } = parsed.data;
  if (!parseArtifactContent("NOTE", { text: title })) return undefined;
  const content = parseArtifactContent("BUG_REPORT", {
    steps: steps
      .split(/\r?\n/)
      .map((step) => step.trim())
      .filter(Boolean),
    expected,
    actual,
  });
  return content && { artifactType: "BUG_REPORT", title, content };
}

/** Submitted evidence is structured; the UI's ranScenario flag is not an authority. */
export const registrationReportSubmission = z.strictObject({
  scenario: inputSchema,
  report,
  acknowledged: review.shape.acknowledged,
});
