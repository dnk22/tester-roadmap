import { useEffect, useState } from "react";
import { PracticePlaceholder } from "../shared/PracticePlaceholder.tsx";
import type { AssessmentDefinition } from "../registry/assessPracticeV2.ts";
import {
  representativePracticeEngines,
  type LoadedPracticeExercise,
} from "../registry/representativePracticeEngines.ts";
import type { PracticeExerciseProps } from "../shared/practiceExercise.ts";

type Props = Pick<PracticeExerciseProps, "content" | "locale" | "metadata"> & {
  definition: AssessmentDefinition;
  pageLayout: NonNullable<PracticeExerciseProps["pageLayout"]>;
};

/** Standalone in-memory engine: no runtime host, lifecycle or save callback. */
export default function DraftPracticePreview({
  definition,
  content,
  locale,
  metadata,
  pageLayout,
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
      {Engine ? (
        <Engine
          config={definition.config}
          content={content}
          locale={locale}
          metadata={metadata}
          pageLayout={pageLayout}
        />
      ) : (
        <PracticePlaceholder
          pageLayout={pageLayout}
          content={content}
          locale={locale}
          state={failed ? "unavailable" : "loading"}
        />
      )}
    </div>
  );
}
