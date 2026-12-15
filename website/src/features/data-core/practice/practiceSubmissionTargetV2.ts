import { observationReportSubmission } from "../../practice/exercises/editors/system-observation/report.ts";
import { isExactSelection } from "../../../utils/exactSelection.ts";
import type { PracticeResultSummary } from "../../practice/core/practiceAssessmentV2.ts";
import type { PracticeSubmission } from "../../practice/core/practiceSchemas.ts";
import { practiceSubmissionSchema } from "../../practice/core/practiceSchemas.ts";
import { jsonBytes, PRACTICE_RESULT_BYTES } from "../history/historyV2.ts";
import { canonicalPracticeUtc } from "./practiceRpcContractsV2.ts";

export const targetPracticeSubmissionSchema = practiceSubmissionSchema.refine(
  ({ submission }) => jsonBytes(submission) <= PRACTICE_RESULT_BYTES,
);

type Submission = ReturnType<typeof targetPracticeSubmissionSchema.parse>;

export function frozenPracticeInput(request: Submission) {
  return JSON.stringify(
    [
      "SUBMIT_PRACTICE",
      request.practiceId,
      request.practiceVersion,
      request.engineVersion,
      canonicalPracticeUtc(request.startedAt),
      request.submission,
    ],
    (_key, field: unknown) =>
      field && typeof field === "object" && !Array.isArray(field)
        ? Object.fromEntries(
            Object.entries(field).sort(([first], [second]) =>
              first < second ? -1 : first > second ? 1 : 0,
            ),
          )
        : field,
  );
}

export function sameFrozenPracticeInput(left: Submission, right: Submission) {
  return (
    left.attemptId === right.attemptId &&
    frozenPracticeInput(left) === frozenPracticeInput(right)
  );
}

export function submittedSummaryMatches(
  submission: PracticeSubmission["submission"],
  summary: PracticeResultSummary,
) {
  switch (summary.componentKey) {
    case "system-observation":
      if (summary.engineVersion === 2) {
        const input = observationReportSubmission.safeParse(submission);
        return input.success && input.data.source === summary.source;
      }
      return (
        Array.isArray(submission.observed) &&
        submission.observed.every((value) => typeof value === "string") &&
        isExactSelection(submission.observed, summary.observed)
      );
    case "boundary-values": {
      const selected = submission.values;
      return (
        Array.isArray(selected) &&
        selected.length === summary.selected.length &&
        new Set(selected).size === summary.selected.length &&
        summary.selected.every((value) => selected.includes(value))
      );
    }
    case "registration-report":
      return (
        "scenario" in submission &&
        "report" in submission &&
        "acknowledged" in submission
      );
  }
}
