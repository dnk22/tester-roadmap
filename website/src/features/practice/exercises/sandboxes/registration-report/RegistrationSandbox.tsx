import { useId, useState } from "react";
import { PracticeWorkspace } from "../../../shared/PracticeWorkspace.tsx";
import type { PracticeExerciseProps } from "../../../shared/practiceExercise.ts";
import {
  bugReportDraft,
  completeReportReview,
  registrationFixtureConfig,
  reportRubric,
  runSyntheticRegistration,
  type RegistrationDecision,
  type RegistrationFixtureConfig,
  type ReportRubricItem,
} from "./model.ts";
import "../../../shared/practiceExercises.css";

const reportFields = {
  title: ["Tiêu đề lỗi", "Bug title"],
  steps: [
    "Các bước tái hiện (mỗi bước một dòng)",
    "Reproduction steps (one per line)",
  ],
  expected: ["Kết quả mong đợi", "Expected result"],
  actual: ["Kết quả thực tế", "Actual result"],
} as const;
const reportFieldOrder = ["title", "steps", "expected", "actual"] as const;
const blank = { title: "", steps: "", expected: "", actual: "" };
const decisionLabels: Record<RegistrationDecision, readonly [string, string]> =
  {
    accepted: ["Chấp nhận", "Accepted"],
    "alias-length": [
      "Từ chối vì độ dài bí danh",
      "Rejected because of alias length",
    ],
    "age-range": [
      "Từ chối vì không đúng khoảng tuổi",
      "Rejected because of age range",
    ],
  };
const rubricLabels: Record<ReportRubricItem, readonly [string, string]> = {
  steps: [
    "Các bước rõ, người khác có thể làm lại.",
    "Another tester can repeat the steps.",
  ],
  expected: [
    "Kết quả mong đợi dựa trên yêu cầu hiển thị.",
    "The expected result follows the displayed requirements.",
  ],
  actual: [
    "Kết quả thực tế mô tả điều quan sát được.",
    "The actual result describes what was observed.",
  ],
};

export default function RegistrationSandbox({
  config,
  ...props
}: PracticeExerciseProps) {
  const valid = registrationFixtureConfig.safeParse(config);
  return valid.success ? (
    <Sandbox {...props} config={valid.data} />
  ) : (
    <PracticeWorkspace layout="split" {...props} />
  );
}

function Sandbox({
  config,
  onArtifactRequest,
  ...workspace
}: Omit<PracticeExerciseProps, "config"> & {
  config: RegistrationFixtureConfig;
}) {
  const prefix = useId();
  const [alias, setAlias] = useState("");
  const [age, setAge] = useState("");
  const [observation, setObservation] =
    useState<ReturnType<typeof runSyntheticRegistration>>();
  const [ran, setRan] = useState(false);
  const [report, setReport] = useState(blank);
  const [acknowledged, setAcknowledged] = useState<ReportRubricItem[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const vi = workspace.locale === "vi";
  const language = vi ? 0 : 1;
  const draft = bugReportDraft(report);
  const outcome = draft
    ? completeReportReview({
        ranScenario: observation !== undefined,
        acknowledged,
      })
    : undefined;

  function clearReview() {
    setAcknowledged([]);
    setConfirmed(false);
  }

  function run() {
    clearReview();
    setRan(true);
    setObservation(
      runSyntheticRegistration(config, {
        alias,
        age: /^\d{1,3}$/.test(age.trim()) ? Number(age) : undefined,
      }),
    );
  }

  function clearObservation() {
    setObservation(undefined);
    setRan(false);
    clearReview();
  }

  function reset() {
    setAlias("");
    setAge("");
    setReport(blank);
    clearObservation();
  }

  return (
    <PracticeWorkspace
      {...workspace}
      layout="split"
      feedback={confirmed && outcome ? { kind: "result", outcome } : undefined}
      submit={{
        label: vi ? "Xác nhận tự đánh giá" : "Confirm self-assessment",
        disabled: !outcome || confirmed,
        request: () => {
          if (outcome) setConfirmed(true);
        },
      }}
      reset={{ request: reset }}
      artifact={
        onArtifactRequest
          ? {
              label: vi ? "Gửi bản nháp báo cáo" : "Send report draft",
              disabled: !draft,
              request: () => {
                if (draft) onArtifactRequest(draft);
              },
            }
          : undefined
      }
    >
      <p>
        {vi
          ? `Chỉ dùng dữ liệu giả: bí danh ${config.minimumAliasLength}–${config.maximumAliasLength} ký tự, tuổi ${config.minimumAge}–${config.maximumAge} (gồm hai đầu mút). Không tạo tài khoản.`
          : `Synthetic data only: a ${config.minimumAliasLength}–${config.maximumAliasLength} character alias and age ${config.minimumAge}–${config.maximumAge} inclusive. No account is created.`}
      </p>
      <div className="tl-form-field">
        <label htmlFor={prefix + "-alias"}>
          {vi ? "Bí danh giả lập" : "Synthetic alias"}
        </label>
        <input
          id={prefix + "-alias"}
          className="tl-input"
          autoComplete="off"
          maxLength={32}
          value={alias}
          onChange={(event) => {
            setAlias(event.target.value);
            clearObservation();
          }}
        />
      </div>
      <div className="tl-form-field">
        <label htmlFor={prefix + "-age"}>
          {vi ? "Tuổi giả lập" : "Synthetic age"}
        </label>
        <input
          id={prefix + "-age"}
          className="tl-input"
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          value={age}
          onChange={(event) => {
            setAge(event.target.value);
            clearObservation();
          }}
        />
      </div>
      <div className="tl-actions">
        <button type="button" className="tl-button secondary" onClick={run}>
          {vi ? "Chạy dữ liệu thử" : "Run sample"}
        </button>
      </div>
      {ran && !observation && (
        <p role="alert" className="tl-alert tl-alert-error">
          {vi
            ? "Nhập bí danh giả bằng chữ, số, gạch ngang hoặc gạch dưới và tuổi nguyên từ 0 đến 150."
            : "Enter a synthetic alias using letters, numbers, hyphens or underscores and a whole age from 0 to 150."}
        </p>
      )}
      {observation && (
        <dl aria-live="polite" className="practice-registration-result">
          <div>
            <dt>{vi ? "Theo yêu cầu" : "Expected by requirements"}</dt>
            <dd>{decisionLabels[observation.expected][language]}</dd>
          </div>
          <div>
            <dt>{vi ? "Theo mô phỏng" : "Observed in simulation"}</dt>
            <dd>{decisionLabels[observation.actual][language]}</dd>
          </div>
        </dl>
      )}
      <div className="practice-report-fields">
        <h4>{vi ? "Bản nháp báo cáo lỗi" : "Bug report draft"}</h4>
        {reportFieldOrder.map((field) => (
          <div className="tl-form-field" key={field}>
            <label htmlFor={prefix + field}>
              {reportFields[field][language]}
            </label>
            <textarea
              id={prefix + field}
              className="tl-input"
              value={report[field]}
              rows={field === "steps" ? 3 : 2}
              maxLength={
                field === "title" ? 120 : field === "steps" ? 2000 : 1000
              }
              onChange={(event) => {
                const value = event.target.value;
                setReport((current) => ({ ...current, [field]: value }));
                clearReview();
              }}
            />
          </div>
        ))}
      </div>
      <fieldset className="practice-choice-set">
        <legend>{vi ? "Tự kiểm tra báo cáo" : "Review your report"}</legend>
        {reportRubric.map((key) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={acknowledged.includes(key)}
              onChange={() => {
                setConfirmed(false);
                setAcknowledged((items) =>
                  items.includes(key)
                    ? items.filter((item) => item !== key)
                    : [...items, key],
                );
              }}
            />
            {rubricLabels[key][language]}
          </label>
        ))}
      </fieldset>
    </PracticeWorkspace>
  );
}
