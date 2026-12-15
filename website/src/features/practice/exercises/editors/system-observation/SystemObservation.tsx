import { useId, useRef, useState } from "react";
import { PracticeWorkspace } from "../../../shared/PracticeWorkspace.tsx";
import type { PracticeExerciseProps } from "../../../shared/practiceExercise.ts";
import { ObservationReportForm } from "./ObservationReportForm.tsx";
import {
  blankObservationReport,
  editObservationReport,
  formatObservationNote,
  hasObservationInput,
  observationNotePlan,
  observationReportConfig,
  observationReportDraft,
  observationSample,
  validateObservationFields,
  type ObservationReportDraft,
} from "./report.ts";
import "../../../shared/practiceExercises.css";

export default function SystemObservation(props: PracticeExerciseProps) {
  const valid = observationReportConfig.safeParse(props.config);
  if (!valid.success) return <PracticeWorkspace layout="standard" {...props} />;
  return <ObservationReport {...props} />;
}

function ObservationReport({
  lifecycle,
  observationNote,
  pageLayout,
  ...workspace
}: PracticeExerciseProps) {
  const vi = workspace.locale === "vi";
  const label = (v: string, e: string) => (vi ? v : e);
  const labelId = useId();
  const [local, setLocal] = useState(blankObservationReport);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [message, setMessage] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const savedDraft = observationReportDraft.safeParse(lifecycle?.draft);
  const draft = lifecycle
    ? (savedDraft.data ?? blankObservationReport())
    : local;
  const { items, complete, submission } = validateObservationFields(draft);
  const note =
    submission && formatObservationNote(submission, workspace.locale);
  const pending = draft.note?.state === "pending";
  const saved = draft.note?.state === "saved";
  const locked = lifecycle?.locked || saving;
  const canConfirm = complete === 9;
  const canComplete =
    !!submission &&
    !locked &&
    !pending &&
    (lifecycle ? lifecycle.canSubmit : !done);
  const edit = (next: ObservationReportDraft) => {
    setMessage("");
    setCopyMessage("");
    if (lifecycle) lifecycle.edit(next);
    else {
      setLocal(next);
      setDone(false);
    }
  };
  const switchSource = (source: ObservationReportDraft["source"]) => {
    if (source === draft.source || pending) return;
    if (
      hasObservationInput(draft) &&
      !window.confirm(
        label(
          "Đổi nguồn sẽ xóa mục đã nhập và xác nhận. Ghi chú đã lưu không bị xóa. Tiếp tục?",
          "Changing source clears your inputs and confirmation, not saved notes. Continue?",
        ),
      )
    )
      return;
    edit(blankObservationReport(source));
  };
  const reset = () => {
    if (
      pending ||
      (hasObservationInput(draft) &&
        !window.confirm(
          label(
            "Xóa bản nháp hiện tại? Lịch sử và ghi chú đã lưu vẫn còn.",
            "Clear this draft? History and saved notes are kept.",
          ),
        ))
    )
      return;
    if (lifecycle) lifecycle.reset();
    else edit(blankObservationReport());
  };
  async function saveAndComplete() {
    if (!lifecycle?.flush || !observationNote || !note || savingRef.current)
      return;
    savingRef.current = true;
    setSaving(true);
    setMessage("");
    try {
      const plan =
        draft.note ??
        observationNotePlan.parse({
          state: "pending",
          request: observationNote.prepare(note),
        });
      if (!pending) lifecycle.edit({ ...draft, note: plan });
      if (!(await lifecycle.flush())) {
        setMessage(
          label(
            "Chưa lưu được bản nháp. Hãy sao chép bản ghi trước khi rời trang.",
            "Draft not saved. Copy the report before leaving.",
          ),
        );
        return;
      }
      const result = await observationNote.save(plan.request, pending);
      if (result !== "saved") {
        if (result === "rejected") {
          const { note: _note, ...withoutPlan } = draft;
          lifecycle.edit(withoutPlan);
        }
        setMessage(
          result === "retry"
            ? label(
                "Chưa xác nhận lưu. Hãy thử lại cùng yêu cầu hoặc sao chép bản ghi.",
                "Save is unconfirmed. Retry the same request or copy your report.",
              )
            : label(
                "Không lưu được. Giữ bản nháp; bạn có thể thử lại hoặc chọn hoàn thành không lưu.",
                "Save failed. The draft is kept; retry or complete without saving.",
              ),
        );
        return;
      }
      lifecycle.edit({ ...draft, note: { ...plan, state: "saved" } });
      if (!(await lifecycle.flush())) {
        setMessage(
          label(
            "Ghi chú đã lưu nhưng chưa hoàn thành. Tải lại bản nháp rồi thử tiếp.",
            "Note saved, but completion did not finish. Reload the draft to continue.",
          ),
        );
        return;
      }
      lifecycle.submit();
    } catch {
      setMessage(
        label(
          "Chưa xác nhận hoàn thành. Bản ghi vẫn có thể sao chép.",
          "Completion is unconfirmed. You can still copy the report.",
        ),
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }
  const finish = () => {
    if (!canComplete) return;
    if (lifecycle) lifecycle.submit();
    else setDone(true);
  };

  return (
    <PracticeWorkspace
      {...workspace}
      layout="standard"
      pageLayout={pageLayout}
      inlineGuidance
      feedback={
        lifecycle
          ? lifecycle.feedback
          : done
            ? {
                kind: "result",
                outcome: {
                  assessmentMethod: "UNASSESSED",
                  assessmentResult: "NOT_ASSESSED",
                  completed: true,
                },
                detail: (
                  <p>
                    {label(
                      "Chỉ xác nhận thử, không lưu kết quả.",
                      "Preview only; this does not save a result.",
                    )}
                  </p>
                ),
              }
            : undefined
      }
    >
      <fieldset disabled={locked || pending} className="practice-choice-set">
        <legend>{label("Nguồn quan sát", "Observation source")}</legend>
        {(["sample", "device"] as const).map((source) => (
          <label key={source}>
            <input
              type="radio"
              name={labelId}
              value={source}
              checked={draft.source === source}
              onChange={() => switchSource(source)}
            />
            <span>
              {source === "sample"
                ? label(
                    "Tình huống minh họa (dữ liệu giả định)",
                    "Synthetic sample (not live telemetry)",
                  )
                : label(
                    "Quan sát thủ công trên thiết bị",
                    "Observe manually on a device",
                  )}
            </span>
          </label>
        ))}
      </fieldset>
      {draft.source === "sample" ? (
        <section className="practice-form-section">
          <h4>{label("Dữ liệu minh họa", "Sample observations")}</h4>
          <dl className="practice-observation-metrics">
            <div>
              <dt>OS</dt>
              <dd>{observationSample.os}</dd>
            </div>
            <div>
              <dt>CPU</dt>
              <dd>{observationSample.cpuPercent}%</dd>
            </div>
            <div>
              <dt>RAM</dt>
              <dd>
                {observationSample.ramUsed}/{observationSample.ramTotal}{" "}
                {observationSample.ramUnit}
              </dd>
            </div>
            <div>
              <dt>{label("Ổ còn trống", "Free storage")}</dt>
              <dd>
                {observationSample.storageFree} {observationSample.storageUnit}
              </dd>
            </div>
          </dl>
          <p>
            {label(
              `Ứng dụng mở ảnh không phản hồi khoảng ${observationSample.delaySeconds} giây rồi hiển thị ảnh. CPU được ghi tại thời điểm quan sát. Đây không phải số đo thiết bị của bạn.`,
              `The image viewer stopped responding for about ${observationSample.delaySeconds} seconds, then displayed the image. CPU was recorded at the time of observation. These are not your device measurements.`,
            )}
          </p>
        </section>
      ) : (
        <p>
          {label(
            "Dùng một tệp mẫu an toàn và công cụ có sẵn. Ghi đúng điều bạn thấy, dù không có lỗi; nếu không lấy được số liệu, hãy dùng nguồn minh họa.",
            "Use a safe sample file and built-in tools. Record what you actually see, even if nothing goes wrong. Use the sample if you cannot get measurements.",
          )}
        </p>
      )}
      <p className="tl-muted">
        {label(
          "Không nhập tên máy, số sê-ri, đường dẫn riêng tư, thông tin tài khoản hoặc thông tin xác thực.",
          "Do not enter device names, serial numbers, private paths, account details or credentials.",
        )}
      </p>
      <fieldset className="practice-report-fields" disabled={locked || pending}>
        <legend className="tl-sr-only">
          {label("Phiếu quan sát", "Observation report")}
        </legend>
        <ObservationReportForm
          locale={workspace.locale}
          report={draft.report}
          validity={items}
          edit={(key, value) => edit(editObservationReport(draft, key, value))}
        />
      </fieldset>
      <p role="status">
        <strong>{complete}/9</strong>{" "}
        {label("mục hợp lệ · Không chấm điểm", "valid items · Not graded")}
      </p>
      <label className="practice-report-confirm">
        <input
          type="checkbox"
          checked={draft.confirmed}
          disabled={!canConfirm || locked || pending}
          onChange={(event) =>
            edit({ ...draft, confirmed: event.target.checked })
          }
        />
        {label(
          "Tôi đã phân biệt quan sát với giả thuyết.",
          "I separated observation from hypothesis.",
        )}
      </label>
      {!submission && (
        <p className="tl-muted">
          {label(
            "Điền đủ 9 mục hợp lệ và xác nhận trước khi hoàn thành.",
            "Complete all 9 valid items and confirm before finishing.",
          )}
        </p>
      )}
      {note && (
        <details className="practice-report-preview">
          <summary>{label("Xem trước ghi chú", "Preview note")}</summary>
          <pre>{String(note.content.text)}</pre>
        </details>
      )}
      <div className="tl-actions practice-report-actions">
        <button
          type="button"
          className="tl-button secondary"
          disabled={locked || pending}
          onClick={reset}
        >
          {label("Đặt lại", "Reset")}
        </button>
        <button
          type="button"
          className="tl-button secondary"
          disabled={!note}
          onClick={async () => {
            if (!note) return;
            try {
              await navigator.clipboard.writeText(String(note.content.text));
              setCopyMessage(label("Đã sao chép.", "Copied."));
            } catch {
              setCopyMessage(
                label(
                  "Không sao chép được. Hãy chọn văn bản trong bản xem trước.",
                  "Could not copy. Select the text in the preview.",
                ),
              );
            }
          }}
        >
          {label("Sao chép ghi chú", "Copy note")}
        </button>
        {observationNote && !saved && (
          <button
            type="button"
            className="tl-button"
            disabled={!!locked || !note || (!pending && !canComplete)}
            onClick={() => void saveAndComplete()}
          >
            {pending
              ? label("Thử lưu lại và hoàn thành", "Retry save and complete")
              : label("Lưu ghi chú và hoàn thành", "Save note and complete")}
          </button>
        )}
        <button
          type="button"
          className="tl-button secondary"
          disabled={!canComplete}
          onClick={finish}
        >
          {saved || !lifecycle
            ? label("Hoàn thành", "Complete")
            : label("Hoàn thành không lưu", "Complete without saving")}
        </button>
      </div>
      {lifecycle && !saved && (
        <small>
          {label(
            "Nếu hoàn thành không lưu, bản nháp sẽ bị xóa sau khi có xác nhận; phiếu không xuất hiện trong ghi chú đã lưu.",
            "Completing without saving clears the draft after confirmation; the report will not appear in saved notes.",
          )}
        </small>
      )}
      {saving && (
        <p role="status">
          {label("Đang xác nhận lưu ghi chú…", "Confirming the note save…")}
        </p>
      )}
      {saved && (
        <p role="status">
          {label(
            "Ghi chú của bản hiện tại đã lưu; bạn có thể tiếp tục hoàn thành.",
            "The current report note is saved. You can continue to completion.",
          )}
        </p>
      )}
      {copyMessage && <p role="status">{copyMessage}</p>}
      {message && (
        <p role="alert" className="tl-alert tl-alert-error">
          {message}
        </p>
      )}
    </PracticeWorkspace>
  );
}
