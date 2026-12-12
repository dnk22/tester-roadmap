import { useId } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import type { PracticePresentation } from "../core/practiceSchemas.ts";
import { practiceLabels } from "./practiceLabels.ts";

export function PracticeTaskPanel({
  content: { objectives, context, tasks },
  contentLocale,
  locale,
}: {
  content: PracticePresentation;
  contentLocale: Locale;
  locale: Locale;
}) {
  const titleId = useId();
  const labels = practiceLabels[locale];
  return (
    <section aria-labelledby={titleId} className="tl-card practice-task-panel">
      <h3 id={titleId}>{labels.tasks}</h3>
      {context && <p lang={contentLocale}>{context}</p>}
      {objectives.length > 0 && (
        <>
          <h4>{labels.objectives}</h4>
          <ul lang={contentLocale}>
            {objectives.map((objective, index) => (
              <li key={index}>{objective}</li>
            ))}
          </ul>
        </>
      )}
      {tasks.length > 0 && (
        <ol>
          {tasks.map((task) => (
            <li key={task.id}>
              <span lang={contentLocale}>{task.description}</span>
              {task.hint && (
                <details>
                  <summary>{labels.hint}</summary>
                  <p lang={contentLocale}>{task.hint}</p>
                </details>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
