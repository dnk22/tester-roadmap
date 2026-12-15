import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";

export type PresentationFailure = "import" | "projection";

export function reportPresentationFailure(
  stage: PresentationFailure,
  error: unknown,
) {
  // Do not emit question text, snapshots, identifiers or auth data.
  if (import.meta.env.DEV)
    console.warn("[TesterLab] Quiz presentation failed", {
      stage,
      name: error instanceof Error ? error.name : "UnknownError",
    });
}

export function QuizPresentationFailure({
  locale,
  stage,
  onRetry,
}: {
  locale: Locale;
  stage: PresentationFailure;
  onRetry: () => void;
}) {
  return (
    <div className="quiz-presentation-failure">
      <p role="alert">{t("quizPresentationFailed", locale)}</p>
      <p className="tl-muted">{t("quizPresentationPreserved", locale)}</p>
      <button
        type="button"
        className="tl-button secondary"
        onClick={stage === "import" ? () => location.reload() : onRetry}
      >
        {t(
          stage === "import"
            ? "quizPresentationReload"
            : "quizPresentationRetry",
          locale,
        )}
      </button>
    </div>
  );
}
