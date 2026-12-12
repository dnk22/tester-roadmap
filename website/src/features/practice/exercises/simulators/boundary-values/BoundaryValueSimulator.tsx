import { useState } from "react";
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
}: Omit<PracticeExerciseProps, "config"> & { config: BoundaryConfig }) {
  const [values, setValues] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const vi = locale === "vi";
  const result = submitted ? gradeBoundary(config, { values }) : undefined;

  return (
    <PracticeWorkspace
      layout="standard"
      content={content}
      locale={locale}
      metadata={metadata}
      submit={{
        request: () => setSubmitted(true),
        disabled: values.length === 0 || submitted,
      }}
      reset={{
        request: () => {
          setValues([]);
          setSubmitted(false);
        },
      }}
      feedback={
        result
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
                      {vi ? "Chọn thừa:" : "Extra:"} {result.extra.join(", ")}.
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
      <fieldset className="practice-choice-set practice-boundary-options">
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
                setSubmitted(false);
                setValues((selected) =>
                  selected.includes(value)
                    ? selected.filter((item) => item !== value)
                    : [...selected, value],
                );
              }}
            />
            {value}
          </label>
        ))}
      </fieldset>
    </PracticeWorkspace>
  );
}
