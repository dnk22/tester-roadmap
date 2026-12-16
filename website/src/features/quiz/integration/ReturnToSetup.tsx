import { useRef, useState, useEffect } from "react";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog.tsx";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";

type Props = {
  locale: Locale;
  busy: boolean;
  failed: boolean;
  flush: () => Promise<boolean>;
  onBack: () => void;
  status: "editing" | "complete" | "unconfirmed" | "unavailable";
};
export function ReturnToSetup({
  locale,
  busy,
  failed,
  flush,
  onBack,
  status,
}: Props) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  async function leave() {
    setSaving(true);
    setError(false);
    const safe = await flush().catch(() => false);
    if (!alive.current) return;
    if (safe) {
      onBack();
      return;
    }
    setError(true);
    setSaving(false);
  }
  return (
    <>
      <button
        type="button"
        className="tl-button secondary"
        data-toast-avoid-top=""
        aria-haspopup={status === "unavailable" ? undefined : "dialog"}
        disabled={busy || saving}
        onClick={() => {
          if (status === "unavailable") onBack();
          else {
            setError(false);
            setOpen(true);
          }
        }}
      >
        {t("quizBackToCatalog", locale)}
      </button>
      <ConfirmDialog
        open={open}
        title={t("workspaceLeave", locale)}
        description={t(
          status === "complete"
            ? "workspaceComplete"
            : failed
              ? "workspaceFailed"
              : status === "editing"
                ? "workspaceEditing"
                : "workspaceUnconfirmed",
          locale,
        )}
        cancel={t("workspaceNo", locale)}
        confirm={t("workspaceYes", locale)}
        busy={saving}
        disabled={busy}
        error={error ? t("workspaceFailed", locale) : undefined}
        onCancel={() => setOpen(false)}
        onConfirm={() => void leave()}
      />
    </>
  );
}
