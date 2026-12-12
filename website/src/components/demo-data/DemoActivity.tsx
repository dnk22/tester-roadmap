import { useId, useState, type SubmitEvent } from "react";
import { t } from "../../i18n/messages.ts";
import type { Locale } from "../../i18n/locales.ts";
import type { DemoSnapshot } from "../../features/demo-data/demoData.ts";
import { DEMO_PRACTICE_ID } from "../../features/demo-data/demoCatalog.ts";
import type { PendingRequest } from "../../features/data-core/sync/pendingContract.ts";

export function DemoActivity({
  snapshot,
  locale,
}: {
  snapshot: DemoSnapshot;
  locale: Locale;
}) {
  return (
    <>
      <dl>
        <dt>{t("previewOfficialCompleted", locale)}</dt>
        <dd data-demo-official>{snapshot.summary.completedLessons}</dd>
        <dt>{t("previewQuizAttempts", locale)}</dt>
        <dd data-demo-quiz-count>{snapshot.summary.quizSubmissions ?? 0}</dd>
        <dt>{t("previewPracticeAttempts", locale)}</dt>
        <dd data-demo-practice-count>
          {snapshot.summary.practiceSubmissions ?? 0}
        </dd>
        <dt>{t("previewBookmarks", locale)}</dt>
        <dd>
          <ul>
            {snapshot.bookmarks.map((item) => (
              <li key={`${item.targetType}:${item.targetId}`}>
                {item.targetId}
              </li>
            ))}
          </ul>
        </dd>
      </dl>
      <h3>{t("previewQuizAttempts", locale)}</h3>
      <ol data-demo-quizzes>
        {snapshot.quizzes.map((item) => (
          <li key={item.id}>
            {item.scopeId}: {item.correctAnswers}/{item.totalQuestions}
          </li>
        ))}
      </ol>
      <h3>{t("previewPracticeAttempts", locale)}</h3>
      <ol data-demo-practices>
        {snapshot.practices.map((item) => (
          <li key={item.id}>
            {item.practiceId}:{" "}
            {item.assessmentResult === "PASSED"
              ? t("accepted", locale)
              : item.assessmentResult === "FAILED"
                ? t("rejected", locale)
                : item.assessmentResult}
          </li>
        ))}
      </ol>
    </>
  );
}

export function DemoArtifacts({
  snapshot,
  locale,
  busy,
  record,
}: {
  snapshot: DemoSnapshot;
  locale: Locale;
  busy: boolean;
  record: (action: PendingRequest) => void;
}) {
  const label = useId();
  const [note, setNote] = useState("");
  function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!note.trim() || busy) return;
    record({
      kind: "SAVE_ARTIFACT",
      input: {
        operationId: crypto.randomUUID(),
        artifactId: crypto.randomUUID(),
        practiceId: DEMO_PRACTICE_ID,
        artifactType: "NOTE",
        title: t("previewNotesTitle", locale),
        content: { text: note.trim() },
        schemaVersion: 1,
      },
    });
    setNote("");
  }
  return (
    <>
      <form className="demo-controls" onSubmit={save}>
        <label htmlFor={label}>{t("previewNotesLabel", locale)}</label>
        <textarea
          className="tl-input"
          id={label}
          value={note}
          maxLength={500}
          onChange={(event) => setNote(event.target.value)}
          disabled={busy}
        />
        <button
          className="tl-button secondary"
          type="submit"
          disabled={busy || !note.trim()}
        >
          {t("previewSaveNote", locale)}
        </button>
      </form>
      <ul data-demo-artifacts>
        {snapshot.artifacts.map((item) => (
          <li key={item.id}>
            {item.title}{" "}
            <button
              className="tl-button secondary"
              type="button"
              disabled={busy}
              onClick={() =>
                record({
                  kind: "DELETE_ARTIFACT",
                  input: {
                    artifactId: item.id,
                    operationId: crypto.randomUUID(),
                  },
                })
              }
            >
              {t("previewRemoveNote", locale)}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
