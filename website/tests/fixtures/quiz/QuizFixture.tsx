import { useRef, useState } from "react";
import { gradeQuiz } from "../../../src/features/quiz/core/quizGrading.ts";
import QuizWorkspace from "../../../src/features/quiz/workspace/QuizWorkspace.tsx";
import { useLocale } from "../../../src/i18n/useLocale.ts";
import type { QuizFixture as Fixture } from "./quizFixtures.ts";

export default function QuizFixture({
  fixture,
  now,
}: {
  fixture: Fixture;
  now: number;
}) {
  const locale = useLocale();
  const [assignment, setAssignment] = useState(fixture.snapshot.assignment);
  const [draft, setDraft] = useState(fixture.draft);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [instance, setInstance] = useState(0);
  const [submissions, setSubmissions] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const failNext = useRef(fixture.failFirst);
  const retryFails = useRef(fixture.failFirst);

  return (
    <>
      <div className="tl-actions">
        <button
          type="button"
          className="tl-button secondary"
          onClick={() => setInstance((n) => n + 1)}
          disabled={submitted}
        >
          Remount fixture
        </button>
        <output data-fixture-submissions>
          Fixture submissions: {submissions}
        </output>
      </div>
      <QuizWorkspace
        key={instance}
        assignment={assignment}
        content={fixture.content}
        locale={locale}
        draft={draft}
        onDraftChange={setDraft}
        bookmarks={{
          questionIds: bookmarks,
          onChange: (id, selected) =>
            setBookmarks((ids) =>
              selected
                ? [...new Set([...ids, id])]
                : ids.filter((item) => item !== id),
            ),
        }}
        resolveInternalHref={(url) =>
          url === "/review/demo/" ? url : undefined
        }
        onSubmit={async (request) => {
          setSubmitted(true);
          setSubmissions((n) => n + 1);
          await new Promise((resolve) => setTimeout(resolve, 500));
          if (failNext.current) {
            failNext.current = false;
            setSubmitted(false);
            throw new Error("Fixture submission rejected.");
          }
          const result = gradeQuiz(
            { assignment, grading: fixture.snapshot.grading },
            request,
            now,
          );
          return {
            result,
            explanations: Object.fromEntries(
              result.questionResults.map(({ questionId }) => [
                questionId,
                fixture.feedback,
              ]),
            ),
          };
        }}
        onRetry={async () => {
          if (retryFails.current) {
            retryFails.current = false;
            throw new Error("Fixture retry rejected.");
          }
          const attemptId = crypto.randomUUID();
          setAssignment({ ...fixture.snapshot.assignment, attemptId });
          setDraft({ attemptId, answers: {} });
          setSubmitted(false);
        }}
      />
    </>
  );
}
