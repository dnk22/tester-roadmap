import { useState } from "react";
import { boundaryDraftSchema } from "../../../core/practiceDraftModelV2.ts";
import { PracticeWorkspace } from "../../../shared/PracticeWorkspace.tsx";
import type { PracticeExerciseProps } from "../../../shared/practiceExercise.ts";
import {
  boundaryChoices,
  boundaryConfig,
  gradeBoundary,
  type BoundaryConfig,
} from "./model.ts";
import "../../../shared/practiceExercises.css";

export default function BoundaryValueSimulator({
  config,
  ...props
}: PracticeExerciseProps) {
  const valid = boundaryConfig.safeParse(config);
  return valid.success ? (
    <Simulator {...props} config={valid.data} />
  ) : (
    <PracticeWorkspace layout="standard" {...props} />
  );
}

function Simulator({
  config,
  content,
  locale,
  metadata,
  pageLayout,
  lifecycle,
}: Omit<PracticeExerciseProps, "config"> & { config: BoundaryConfig }) {
  const [localValues, setValues] = useState<number[]>([]);
  const parsed = boundaryDraftSchema.safeParse(lifecycle?.draft);
  const values = lifecycle ? (parsed.data?.values ?? []) : localValues;
  const locked = lifecycle?.locked === true;
  const [submitted, setSubmitted] = useState(false);
  const vi = locale === "vi";
  const result =
    !lifecycle && submitted ? gradeBoundary(config, { values }) : undefined;

  return (
    <PracticeWorkspace
      layout="standard"
      content={content}
      locale={locale}
      metadata={metadata}
      pageLayout={pageLayout}
      submit={{
        request: () => (lifecycle ? lifecycle.submit() : setSubmitted(true)),
        disabled:
          locked ||
          lifecycle?.canSubmit === false ||
          values.length === 0 ||
          (!lifecycle && submitted),
      }}
      reset={{
        disabled: locked,
        request: () => {
          if (lifecycle) {
            lifecycle.reset();
            return;
          }
          setValues([]);
          setSubmitted(false);
        },
      }}
      feedback={
        lifecycle
          ? lifecycle.feedback
          : result
            ? {
                kind: "result",
                outcome: result.outcome,
                detail: (
                  <>
                    <p>
                      {vi ? "Bộ giá trị cần chọn:" : "Expected values:"}{" "}
                      {result.expected.join(", ")}.
                    </p>
                    <p>
                      {vi
                        ? "Với mỗi đầu mút, chọn chính đầu mút, số liền trước và số liền sau. Giá trị trùng chỉ chọn một lần."
                        : "For each boundary, select the boundary and the integers immediately below and above it. Select overlapping values once."}
                    </p>
                    {result.missing.length > 0 && (
                      <p>
                        {vi ? "Còn thiếu:" : "Missing:"}{" "}
                        {result.missing.join(", ")}.
                      </p>
                    )}
                    {result.extra.length > 0 && (
                      <p>
                        {vi ? "Chọn thừa:" : "Extra:"} {result.extra.join(", ")}
                        .
                      </p>
                    )}
                  </>
                ),
              }
            : undefined
      }
    >
      <p>
        {vi
          ? `Khoảng hợp lệ từ ${config.minimum} đến ${config.maximum}, gồm cả hai đầu mút.`
          : `The valid range is ${config.minimum} to ${config.maximum}, inclusive.`}
      </p>
      <fieldset
        className="practice-choice-set practice-boundary-options"
        disabled={locked}
      >
        <legend>
          {vi
            ? "Chọn bộ phân tích giá trị biên 3 điểm"
            : "Select the three-value boundary set"}
        </legend>
        {boundaryChoices(config).map((value) => (
          <label key={value}>
            <input
              type="checkbox"
              checked={values.includes(value)}
              onChange={() => {
                const next = values.includes(value)
                  ? values.filter((item) => item !== value)
                  : [...values, value];
                if (lifecycle) lifecycle.edit({ values: next });
                else {
                  setSubmitted(false);
                  setValues(next);
                }
              }}
            />
            {value}
          </label>
        ))}
      </fieldset>
    </PracticeWorkspace>
  );
}
