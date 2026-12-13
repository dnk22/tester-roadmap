import { t } from "../../../../../i18n/messages.ts";
import { useId, useState } from "react";
import {
  blankRegistrationDraft,
  registrationDraftSchema,
  type RegistrationDraftState,
} from "../../../core/practiceDraftModelV2.ts";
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
  lifecycle,
  ...workspace
}: Omit<PracticeExerciseProps, "config"> & {
  config: RegistrationFixtureConfig;
}) {
  const prefix = useId();
  const [localDraft, setLocalDraft] = useState(blankRegistrationDraft);
  const parsed = registrationDraftSchema.safeParse(lifecycle?.draft);
  const form = lifecycle
    ? (parsed.data ?? blankRegistrationDraft())
    : localDraft;
  const { alias, age, report, acknowledged, lastRun } = form;
  const observation = lastRun
    ? runSyntheticRegistration(config, lastRun)
    : undefined;
  const [ran, setRan] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const locked = lifecycle?.locked === true;
  const vi = workspace.locale === "vi";
  const language = vi ? 0 : 1;
  const draft = bugReportDraft(report);
  const outcome = draft
    ? completeReportReview({
        ranScenario: observation !== undefined,
        acknowledged,
      })
    : undefined;

  function edit(next: RegistrationDraftState) {
    if (lifecycle) lifecycle.edit(next);
    else setLocalDraft(next);
    setConfirmed(false);
  }

  function run() {
    setRan(true);
    const scenario = { alias: alias.trim(), age: Number(age.trim()) };
    const valid =
      /^\d{1,3}$/.test(age.trim()) &&
      runSyntheticRegistration(config, scenario);
    edit({ ...form, lastRun: valid ? scenario : null, acknowledged: [] });
  }

  function editInput(key: "alias" | "age", value: string) {
    setRan(false);
    edit({ ...form, [key]: value, lastRun: null, acknowledged: [] });
  }

  function reset() {
    setRan(false);
    if (lifecycle) lifecycle.reset();
    else edit(blankRegistrationDraft());
  }

  return (
    <PracticeWorkspace
      {...workspace}
      layout="split"
      feedback={
        lifecycle
          ? lifecycle.feedback
          : confirmed && outcome
            ? { kind: "result", outcome }
            : undefined
      }
      submit={{
        label: vi ? "Xác nhận tự đánh giá" : "Confirm self-assessment",
        disabled:
          locked ||
          lifecycle?.canSubmit === false ||
          !outcome ||
          (!lifecycle && confirmed),
        request: () => {
          if (outcome && lifecycle) lifecycle.submit();
          else if (outcome) setConfirmed(true);
        },
      }}
      reset={{ request: reset, disabled: locked }}
      artifact={
        onArtifactRequest
          ? {
              label: lifecycle
                ? t("practiceSaveReport", workspace.locale)
                : vi
                  ? "Gửi bản nháp báo cáo"
                  : "Send report draft",
              disabled: locked || !draft,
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
          disabled={locked}
          onChange={(event) => editInput("alias", event.target.value)}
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
          disabled={locked}
          onChange={(event) => editInput("age", event.target.value)}
        />
      </div>
      <div className="tl-actions">
        <button
          type="button"
          className="tl-button secondary"
          onClick={run}
          disabled={locked}
        >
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
              disabled={locked}
              onChange={(event) =>
                edit({
                  ...form,
                  report: { ...report, [field]: event.target.value },
                  acknowledged: [],
                })
              }
            />
          </div>
        ))}
      </div>
      <fieldset
        className="practice-choice-set"
        disabled={locked || Boolean(lifecycle && !observation)}
      >
        <legend>{vi ? "Tự kiểm tra báo cáo" : "Review your report"}</legend>
        {reportRubric.map((key) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={acknowledged.includes(key)}
              onChange={() => {
                const next = acknowledged.includes(key)
                  ? acknowledged.filter((item) => item !== key)
                  : [...acknowledged, key];
                edit({ ...form, acknowledged: next });
              }}
            />
            {rubricLabels[key][language]}
          </label>
        ))}
      </fieldset>
    </PracticeWorkspace>
  );
}
