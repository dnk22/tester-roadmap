import { z } from "astro/zod";
import type { PracticeOutcome } from "../../../core/practiceSchemas.ts";

const bound = z
  .int()
  .min(Number.MIN_SAFE_INTEGER + 2)
  .max(Number.MAX_SAFE_INTEGER - 2);
export const boundaryConfig = z
  .strictObject({
    minimum: bound,
    maximum: bound,
    technique: z.literal("three-value"),
  })
  .refine(({ minimum, maximum }) => minimum <= maximum, {
    path: ["maximum"],
    message: "The inclusive maximum must not precede the minimum.",
  });

export const boundarySubmission = z.strictObject({
  values: z
    .array(z.int())
    .min(1)
    .max(10)
    .refine((values) => new Set(values).size === values.length),
});

export type BoundaryConfig = z.infer<typeof boundaryConfig>;

function ordered(values: readonly number[]) {
  return [...new Set(values)].sort((a, b) => a - b);
}

export function boundaryTargets({
  minimum,
  maximum,
}: BoundaryConfig): number[] {
  return ordered([
    minimum - 1,
    minimum,
    minimum + 1,
    maximum - 1,
    maximum,
    maximum + 1,
  ]);
}

export function boundaryChoices(config: BoundaryConfig): number[] {
  const { minimum, maximum } = config;
  return ordered([
    ...boundaryTargets(config),
    minimum - 2,
    minimum + 2,
    maximum - 2,
    maximum + 2,
  ]);
}

export function gradeBoundary(config: BoundaryConfig, input: unknown) {
  const submission = boundarySubmission.safeParse(input);
  if (!submission.success) return undefined;
  const expected = boundaryTargets(config);
  const allChoices = new Set(boundaryChoices(config));
  const selected = new Set(submission.data.values);
  if (submission.data.values.some((value) => !allChoices.has(value)))
    return undefined;
  const expectedSet = new Set(expected);
  const missing = expected.filter((value) => !selected.has(value));
  const extra = ordered(
    submission.data.values.filter((value) => !expectedSet.has(value)),
  );
  const outcome: PracticeOutcome = {
    assessmentMethod: "AUTOMATIC",
    assessmentResult:
      missing.length === 0 && extra.length === 0 ? "PASSED" : "FAILED",
    // Finishing the exercise means submitting a valid selection, not necessarily passing it.
    completed: true,
  };
  return { outcome, expected, missing, extra };
}
