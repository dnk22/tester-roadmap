import { useLayoutEffect, useRef, useId } from "react";
import "./confirmDialog.css";

type Props = {
  open: boolean;
  title: string;
  description: string;
  cancel: string;
  confirm: string;
  busy?: boolean;
  disabled?: boolean;
  error?: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog({
  open,
  title,
  description,
  cancel,
  confirm,
  busy,
  disabled,
  error,
  onCancel,
  onConfirm,
}: Props) {
  const modal = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const el = modal.current;
    if (!el || !open) return;
    el.showModal();
    return () => el.close();
  }, [open]);
  return (
    <dialog
      className="tl-confirm"
      ref={modal}
      aria-labelledby={id}
      aria-describedby={id + "-note"}
      aria-busy={busy}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <h2 id={id}>{title}</h2>
      {error ? (
        <p id={id + "-note"} role="alert">
          {error}
        </p>
      ) : (
        <p id={id + "-note"}>{description}</p>
      )}
      <div className="tl-actions">
        <button
          type="button"
          className="tl-button secondary"
          disabled={busy}
          onClick={onCancel}
        >
          {cancel}
        </button>
        <button
          type="button"
          className="tl-button"
          disabled={busy || disabled}
          onClick={() => {
            if (open && !busy && !disabled) onConfirm();
          }}
        >
          {confirm}
        </button>
      </div>
    </dialog>
  );
}
