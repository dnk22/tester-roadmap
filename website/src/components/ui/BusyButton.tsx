import type { ComponentProps } from "react";
import "./busyButton.css";

// The label stays in the layout and accessible name, even when busy.
export function BusyButton({
  busy,
  children,
  disabled,
  type = "button",
  ...props
}: ComponentProps<"button"> & { busy?: boolean }) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      data-busy-button=""
    >
      <span data-button-label="">{children}</span>
      {busy && <span aria-hidden="true" data-button-spinner="" />}
    </button>
  );
}
