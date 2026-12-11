import { useId, useState, type SubmitEvent } from "react";
import {
  readGuest,
  recordGuest,
  summarizeGuest,
} from "../utils/guestProgress.ts";
import { checkQuantity } from "./checkQuantity.ts";

const MESSAGES = {
  accepted: "Chấp nhận: số lượng nằm trong khoảng cho phép.",
  rejected: "Từ chối: số lượng nằm ngoài khoảng cho phép.",
  invalid: "Hãy nhập một số nguyên hợp lệ.",
} as const;

const FEEDBACK = {
  accepted: "success",
  rejected: "error",
  invalid: "warning",
} as const;

export default function RangeCheck({ practiceId }: { practiceId: string }) {
  const inputId = useId();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<keyof typeof MESSAGES>();
  const [storageError, setStorageError] = useState(false);
  const [completed, setCompleted] = useState(false);
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const outcome = checkQuantity(value);
    setResult(outcome);
    setStorageError(
      !recordGuest({ kind: "practice-executed", id: practiceId, outcome }),
    );
  }
  function reset() {
    setValue("");
    setResult(undefined);
    setStorageError(false);
  }
  function complete() {
    const alreadyCompleted = summarizeGuest(
      readGuest().data?.events ?? [],
    ).practices.has(practiceId);
    const saved =
      alreadyCompleted ||
      recordGuest({ kind: "practice-completed", id: practiceId });
    setCompleted(saved);
    setStorageError(!saved);
  }

  return (
    <form className="demo-controls" onSubmit={submit}>
      <label htmlFor={inputId}>Số lượng mô phỏng</label>
      <input
        id={inputId}
        inputMode="numeric"
        autoComplete="off"
        value={value}
        aria-invalid={result === "invalid" ? true : undefined}
        onChange={(event) => {
          setValue(event.target.value);
          setResult(undefined);
        }}
      />
      <div className="demo-actions">
        <button type="submit">Kiểm tra</button>
        <button type="button" className="secondary" onClick={reset}>
          Đặt lại
        </button>
      </div>
      <p role="status" data-feedback={result && FEEDBACK[result]}>
        {result ? MESSAGES[result] : "Chưa chạy mô phỏng."}
      </p>
      <button
        type="button"
        className="secondary"
        disabled={!result || result === "invalid" || completed}
        onClick={complete}
      >
        {completed ? "Đã lưu hoàn thành Demo" : "Đánh dấu hoàn thành Demo"}
      </button>
      {storageError && (
        <p role="status">Không thể lưu lịch sử trên trình duyệt này.</p>
      )}
    </form>
  );
}
