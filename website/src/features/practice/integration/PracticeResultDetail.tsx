import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import {
  practiceResultSummarySchema,
  type PracticeResultSummary,
} from "../core/practiceAssessmentV2.ts";
import type { PracticeOutcome } from "../core/practiceSchemas.ts";
import type { PracticeWorkspaceFeedback } from "../shared/PracticeWorkspace.tsx";

export type ConfirmedPractice = {
  assessmentResult: PracticeOutcome["assessmentResult"];
  completionStatus: string;
  resultSummary: PracticeResultSummary;
};
export function readConfirmedPractice(value: {
  assessmentResult: PracticeOutcome["assessmentResult"];
  completionStatus: string;
  resultSummary: unknown;
}): ConfirmedPractice | undefined {
  const summary = practiceResultSummarySchema.safeParse(value.resultSummary);
  return summary.success && value.completionStatus === "COMPLETED"
    ? { ...value, resultSummary: summary.data }
    : undefined;
}
export function practiceResultFeedback(
  value: ConfirmedPractice,
  locale: Locale,
): PracticeWorkspaceFeedback {
  const summary = value.resultSummary;
  const completed = value.completionStatus === "COMPLETED";
  const outcome: PracticeOutcome | undefined =
    summary.componentKey === "boundary-values" &&
    (value.assessmentResult === "PASSED" || value.assessmentResult === "FAILED")
      ? {
          assessmentMethod: "AUTOMATIC",
          assessmentResult: value.assessmentResult,
          completed,
        }
      : summary.componentKey === "registration-report" &&
          value.assessmentResult === "SELF_ASSESSED"
        ? {
            assessmentMethod: "SELF_ASSESSMENT",
            assessmentResult: "SELF_ASSESSED",
            completed,
          }
        : summary.componentKey === "system-observation" &&
            value.assessmentResult === "NOT_ASSESSED"
          ? {
              assessmentMethod: "UNASSESSED",
              assessmentResult: "NOT_ASSESSED",
              completed,
            }
          : undefined;
  return outcome
    ? {
        kind: "result",
        outcome,
        detail: <PracticeResultDetail summary={summary} locale={locale} />,
      }
    : { kind: "error" };
}
export function PracticeResultDetail({
  summary,
  locale,
}: {
  summary: PracticeResultSummary;
  locale: Locale;
}) {
  if (summary.componentKey === "boundary-values") {
    return (
      <>
        <p>
          {t("practiceBoundaryExpected", locale)}: {summary.expected.join(", ")}
          .
        </p>
        <p>{t("practiceBoundaryRule", locale)}</p>
        {summary.missing.length > 0 && (
          <p>
            {t("practiceBoundaryMissing", locale)}: {summary.missing.join(", ")}
            .
          </p>
        )}
        {summary.extra.length > 0 && (
          <p>
            {t("practiceBoundaryExtra", locale)}: {summary.extra.join(", ")}.
          </p>
        )}
      </>
    );
  }
  if (summary.componentKey === "system-observation")
    return (
      <p>
        {summary.engineVersion === 1
          ? `${t("practiceObservedTotal", locale)}: ${summary.observed.length}.`
          : `${t(summary.source === "sample" ? "practiceObservationSample" : "practiceObservationDevice", locale)} · ${t("practiceObservationFields", locale)}: ${summary.completedFields}/9.`}
      </p>
    );
  return <p>{t("practiceReportRetained", locale)}</p>;
}
