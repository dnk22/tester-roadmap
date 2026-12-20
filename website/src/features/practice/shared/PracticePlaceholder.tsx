import { t } from "../../../i18n/messages.ts";
import type { PracticeExerciseProps } from "./practiceExercise.ts";
import { PracticeTaskPanel } from "./PracticeTaskPanel.tsx";
import "./practiceWorkspace.css";

/** Server and loading fallback: keep instructions available before an engine mounts. */
export function PracticePlaceholder({
  locale,
  content,
  pageLayout,
  state,
}: Pick<PracticeExerciseProps, "locale" | "content" | "pageLayout"> & {
  state: "loading" | "unavailable";
}) {
  return (
    <div className="practice-placeholder" data-layout={pageLayout?.layout}>
      <div className="practice-layout">
        {!pageLayout?.inlineGuidance && (
          <PracticeTaskPanel
            content={content.presentation}
            contentLocale={content.contentLocale}
            locale={locale}
          />
        )}
        <p className="tl-muted" role={state === "loading" ? "status" : "alert"}>
          {t(
            state === "loading"
              ? "practiceLoading"
              : "practiceCatalogWorkspaceUnavailable",
            locale,
          )}
        </p>
      </div>
    </div>
  );
}
