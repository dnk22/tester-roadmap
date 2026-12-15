import { useEffect, useState } from "react";
import { t } from "../../../i18n/messages.ts";
import type { AssessmentDefinition } from "../registry/assessPracticeV2.ts";
import {
  representativePracticeEngines,
  type LoadedPracticeExercise,
} from "../registry/representativePracticeEngines.ts";
import type { PracticeExerciseProps } from "../shared/practiceExercise.ts";

type Props = Pick<PracticeExerciseProps, "content" | "locale" | "metadata"> & {
  definition: AssessmentDefinition;
};

/** Standalone in-memory engine: no runtime host, lifecycle or save callback. */
export default function DraftPracticePreview({
  definition,
  content,
  locale,
  metadata,
}: Props) {
  const [loaded, setLoaded] = useState<LoadedPracticeExercise>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    const engine = representativePracticeEngines.find(
      (entry) =>
        entry.componentKey === definition.componentKey &&
        entry.engineVersion === definition.engineVersion,
    );
    if (engine?.load)
      void engine.load().then(
        (value) => {
          if (active) setLoaded(value);
        },
        () => {
          if (active) setFailed(true);
        },
      );
    else setFailed(true);
    return () => {
      active = false;
    };
  }, [definition.componentKey, definition.engineVersion]);

  const Engine = loaded?.default;
  return (
    <div data-content-draft>
      <p className="tl-alert tl-alert-warning" role="status">
        {locale === "vi"
          ? "Bản nháp — thao tác thử không được lưu."
          : "Draft — review interactions are not saved."}
      </p>
      {failed ? (
        <p role="alert">{t("practiceCatalogWorkspaceUnavailable", locale)}</p>
      ) : Engine ? (
        <Engine
          config={definition.config}
          content={content}
          locale={locale}
          metadata={metadata}
        />
      ) : (
        <p role="status">{t("catalogLoading", locale)}</p>
      )}
    </div>
  );
}
