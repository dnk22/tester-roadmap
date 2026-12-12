import { useId, useState } from "react";
import { PracticeWorkspace } from "../../../shared/PracticeWorkspace.tsx";
import type { PracticeExerciseProps } from "../../../shared/practiceExercise.ts";
import {
  completeObservation,
  observationConfig,
  observationNote,
  type ObservationConfig,
  type ObservationTopic,
} from "./model.ts";
import "../../../shared/practiceExercises.css";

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
  ...workspace
}: Omit<PracticeExerciseProps, "config"> & { config: ObservationConfig }) {
  const [observed, setObserved] = useState<ObservationTopic[]>([]);
  const [complete, setComplete] = useState(false);
  const [note, setNote] = useState("");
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
        complete && result ? { kind: "result", outcome: result } : undefined
      }
      submit={{
        label: vi ? "Xác nhận đã quan sát" : "Confirm observations",
        disabled: !result || complete,
        request: () => {
          if (result) setComplete(true);
        },
      }}
      reset={{
        request: () => {
          setObserved([]);
          setNote("");
          setComplete(false);
        },
      }}
      artifact={
        showNote
          ? {
              label: vi ? "Gửi bản nháp ghi chú" : "Send note draft",
              disabled: !draft,
              request: () => {
                if (draft) onArtifactRequest(draft);
              },
            }
          : undefined
      }
    >
      <fieldset className="practice-choice-set">
        <legend>{vi ? "Các mục đã tự quan sát" : "Items you observed"}</legend>
        {config.topics.map((topic) => (
          <label key={topic}>
            <input
              type="checkbox"
              checked={observed.includes(topic)}
              onChange={() => {
                setComplete(false);
                setObserved((items) =>
                  items.includes(topic)
                    ? items.filter((item) => item !== topic)
                    : [...items, topic],
                );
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
            onChange={(event) => setNote(event.target.value)}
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
