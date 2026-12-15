import { useId } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import type { PracticePresentation } from "../core/practiceSchemas.ts";
import { practiceLabels } from "./practiceLabels.ts";

export function PracticeTaskPanel({
  content: { tasks },
  contentLocale,
  locale,
}: {
  content: PracticePresentation;
  contentLocale: Locale;
  locale: Locale;
}) {
  const titleId = useId();
  const labels = practiceLabels[locale];
  if (!tasks.length) return null;
  return (
    <section aria-labelledby={titleId} className="tl-card practice-task-panel">
      <h3 id={titleId}>{labels.tasks}</h3>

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
    </section>
  );
}
