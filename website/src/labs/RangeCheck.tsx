import { useId, useState, type SubmitEvent } from "react";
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

export default function RangeCheck() {
  const inputId = useId();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<keyof typeof MESSAGES>();
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(checkQuantity(value));
  }
  function reset() {
    setValue("");
    setResult(undefined);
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
    </form>
  );
}
