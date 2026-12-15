import { t } from "../../../src/i18n/messages.ts";
import { useId, useState } from "react";
import { observationDraftSchema } from "../../../src/features/practice/core/practiceDraftModelV2.ts";
import { PracticeWorkspace } from "../../../src/features/practice/shared/PracticeWorkspace.tsx";
import type { PracticeExerciseProps } from "../../../src/features/practice/shared/practiceExercise.ts";
import {
  completeObservation,
  observationConfig,
  observationNote,
  type ObservationConfig,
  type ObservationTopic,
} from "../../../src/features/practice/exercises/editors/system-observation/model.ts";
import "../../../src/features/practice/shared/practiceExercises.css";

const prompts: Record<ObservationTopic, readonly [string, string]> = {
  cpu: ["CPU: xem mức sử dụng bộ xử lý.", "CPU: observe processor usage."],
  ram: ["RAM: xem bộ nhớ đang dùng.", "RAM: observe memory in use."],
  storage: [
    "Lưu trữ: xem dung lượng còn trống.",
    "Storage: observe available space.",
  ],
  os: [
    "Hệ điều hành: xác định loại hệ điều hành.",
    "OS: identify the operating-system family.",
  ],
};

export default function SystemObservation({
  config,
  ...props
}: PracticeExerciseProps) {
  const valid = observationConfig.safeParse(config);
  return valid.success ? (
    <Observation {...props} config={valid.data} />
  ) : (
    <PracticeWorkspace layout="standard" {...props} />
  );
}

function Observation({
  config,
  onArtifactRequest,
  lifecycle,
  ...workspace
}: Omit<PracticeExerciseProps, "config"> & { config: ObservationConfig }) {
  const [localObserved, setObserved] = useState<ObservationTopic[]>([]);
  const [complete, setComplete] = useState(false);
  const [localNote, setNote] = useState("");
  const persisted = observationDraftSchema.safeParse(lifecycle?.draft);
  const observed = lifecycle ? (persisted.data?.observed ?? []) : localObserved;
  const note = lifecycle ? (persisted.data?.note ?? "") : localNote;
  const locked = lifecycle?.locked === true;
  const noteId = useId();
  const vi = workspace.locale === "vi";
  const result = completeObservation(config, { observed, confirmed: true });
  const showNote = config.offerNotes && onArtifactRequest !== undefined;
  const draft = showNote
    ? observationNote(
        vi ? "Ghi chú quan sát hệ thống" : "System observation note",
        note,
      )
    : undefined;

  return (
    <PracticeWorkspace
      {...workspace}
      layout="standard"
      feedback={
        lifecycle
          ? lifecycle.feedback
          : complete && result
            ? { kind: "result", outcome: result }
            : undefined
      }
      submit={{
        label: vi ? "Xác nhận đã quan sát" : "Confirm observations",
        disabled:
          locked ||
          lifecycle?.canSubmit === false ||
          !result ||
          (!lifecycle && complete),
        request: () => {
          if (result && lifecycle) lifecycle.submit();
          else if (result) setComplete(true);
        },
      }}
      reset={{
        disabled: locked,
        request: () => {
          if (lifecycle) {
            lifecycle.reset();
            return;
          }
          setObserved([]);
          setNote("");
          setComplete(false);
        },
      }}
      artifact={
        showNote
          ? {
              label: lifecycle
                ? t("practiceSaveNote", workspace.locale)
                : vi
                  ? "Gửi bản nháp ghi chú"
                  : "Send note draft",
              disabled: locked || !draft,
              request: () => {
                if (draft) onArtifactRequest(draft);
              },
            }
          : undefined
      }
    >
      <fieldset className="practice-choice-set" disabled={locked}>
        <legend>{vi ? "Các mục đã tự quan sát" : "Items you observed"}</legend>
        {config.topics.map((topic) => (
          <label key={topic}>
            <input
              type="checkbox"
              checked={observed.includes(topic)}
              onChange={() => {
                const next = observed.includes(topic)
                  ? observed.filter((item) => item !== topic)
                  : [...observed, topic];
                if (lifecycle) lifecycle.edit({ observed: next, note });
                else {
                  setComplete(false);
                  setObserved(next);
                }
              }}
            />
            <span>{prompts[topic][vi ? 0 : 1]}</span>
          </label>
        ))}
      </fieldset>
      {showNote && (
        <div className="tl-form-field">
          <label htmlFor={noteId}>
            {vi ? "Ghi chú (không bắt buộc)" : "Optional note"}
          </label>
          <textarea
            id={noteId}
            className="tl-input"
            rows={3}
            maxLength={2000}
            value={note}
            disabled={locked}
            onChange={(event) => {
              if (lifecycle)
                lifecycle.edit({ observed, note: event.target.value });
              else setNote(event.target.value);
            }}
          />
          <small>
            {vi
              ? "Không ghi tên máy, số sê-ri hay thông tin tài khoản."
              : "Do not include device names, serial numbers, or account details."}
          </small>
        </div>
      )}
    </PracticeWorkspace>
  );
}
