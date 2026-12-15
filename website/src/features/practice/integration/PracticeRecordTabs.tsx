import { useId, useState, type ReactNode } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import "./practiceIntegration.css";

const panes = ["attempts", "artifacts"] as const;
export type RecordPane = (typeof panes)[number];

/** Manual activation: arrows move focus; only Enter, Space or click starts a read. */
export function PracticeRecordTabs({
  locale,
  tab,
  select,
  children,
}: {
  locale: Locale;
  tab?: RecordPane;
  select: (next: RecordPane) => void;
  children?: ReactNode;
}) {
  const id = useId();
  const [focused, setFocused] = useState<RecordPane>();
  const target = focused ?? tab ?? panes[0];
  return (
    <section className="practice-records" aria-labelledby={id}>
      <h2 id={id}>{t("practiceRecords", locale)}</h2>
      <div
        role="tablist"
        aria-labelledby={id}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setFocused(undefined);
        }}
      >
        {panes.map((pane, index) => (
          <button
            key={pane}
            type="button"
            role="tab"
            id={id + "-" + pane}
            aria-selected={tab === pane}
            aria-controls={id + "-panel-" + pane}
            tabIndex={target === pane ? 0 : -1}
            onFocus={() => setFocused(pane)}
            onClick={() => select(pane)}
            onKeyDown={(event) => {
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? panes.length - 1
                    : event.key === "ArrowRight"
                      ? (index + 1) % panes.length
                      : event.key === "ArrowLeft"
                        ? (index + panes.length - 1) % panes.length
                        : undefined;
              if (next === undefined) return;
              event.preventDefault();
              document.getElementById(id + "-" + panes[next])?.focus();
            }}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {pane === "attempts" ? (
                <path d="M3 4v5h5M3.5 9A9 9 0 1 1 3 15M12 7v5l3 2" />
              ) : (
                <path d="M3 6h7l2 2h9v12H3zM4 6V4h7l2 2h6v2" />
              )}
            </svg>
            {t(
              pane === "attempts" ? "practiceHistory" : "practiceEvidence",
              locale,
            )}
          </button>
        ))}
      </div>
      {panes.map((pane) => (
        <div
          key={pane}
          role="tabpanel"
          id={id + "-panel-" + pane}
          aria-labelledby={id + "-" + pane}
          hidden={tab !== pane}
          tabIndex={0}
        >
          {tab === pane && children}
        </div>
      ))}
    </section>
  );
}
