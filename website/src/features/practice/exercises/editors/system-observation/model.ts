import { z } from "astro/zod";
import { parseArtifactContent } from "../../../../data-core/practice/practiceContract.ts";
import type { PracticeOutcome } from "../../../core/practiceSchemas.ts";
import type { PracticeArtifactDraft } from "../../../shared/practiceExercise.ts";

const topic = z.enum(["cpu", "ram", "storage", "os"]);
const topics = z
  .array(topic)
  .min(1)
  .max(4)
  .refine((items) => new Set(items).size === items.length);

export const observationConfig = z.strictObject({
  topics,
  offerNotes: z.boolean(),
});

export const observationSubmission = z.strictObject({
  observed: topics,
  confirmed: z.literal(true),
});

export type ObservationConfig = z.infer<typeof observationConfig>;
export type ObservationTopic = z.infer<typeof topic>;

export function completeObservation(
  config: ObservationConfig,
  data: unknown,
): PracticeOutcome | undefined {
  const submission = observationSubmission.safeParse(data);
  if (
    !submission.success ||
    submission.data.observed.length !== config.topics.length ||
    !config.topics.every((item) => submission.data.observed.includes(item))
  )
    return undefined;

  return {
    assessmentMethod: "UNASSESSED",
    assessmentResult: "NOT_ASSESSED",
    completed: true,
  };
}

export function observationNote(
  title: string,
  text: string,
): PracticeArtifactDraft | undefined {
  if (text.length > 2000) return undefined;
  const content = parseArtifactContent("NOTE", { text: text.trim() });
  return content && { artifactType: "NOTE", title, content };
}
