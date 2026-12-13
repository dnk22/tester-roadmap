import assert from "node:assert/strict";
import test from "node:test";
import { createQuizLinks } from "../src/features/quiz/integration/quizLinks.ts";
import {
  guestConfirmedPresentation,
  guestWorkspaceResult,
  historicalQuestion,
} from "../src/features/quiz/integration/quizSnapshots.ts";
import { selectQuestionPresentation } from "../src/features/quiz/workspace/quizPresentation.ts";
import type { GuestQuizRowV2 } from "../src/features/data-core/history/historyV2.ts";

const options = [
  { id: "a", content: "Original A" },
  { id: "b", content: "Original B" },
];
const guest: GuestQuizRowV2 = {
  id: "00000000-0000-4000-8000-000000000211",
  purpose: "LESSON_QUIZ",
  scopeType: "LESSON",
  scopeId: "fixed-lesson",
  quizMode: "RANDOM",
  assessmentVersion: 1,
  totalQuestions: 1,
  correctAnswers: 1,
  incorrectAnswers: 0,
  startedAt: 1,
  submittedAt: 2,
  answers: [
    {
      questionId: "fixed-question",
      questionVersion: 1,
      position: 1,
      selectedAnswerIds: ["a"],
      isCorrect: true,
      questionSnapshot: {
        locale: "en",
        lessonId: "fixed-lesson",
        type: "SINGLE_CHOICE",
        content: "Original English question",
        correctAnswerIds: ["a"],
        explanation: "Original English feedback",
        options,
      },
    },
  ],
};
const project = async (s: string) => [s];

test("historical links only resolve actual eligible routes, without guessing from stable IDs", () => {
  const links = createQuizLinks(
    [
      { id: "fixed-lesson", path: "/learn/sample/emitted/" },
      { id: "archived", path: "/learn/sample/archived/" },
    ],
    ["/learn/sample/emitted/"],
  );
  assert.equal(
    links.resolveLessonHref("fixed-lesson"),
    "/learn/sample/emitted/",
  );
  assert.equal(links.resolveLessonHref("archived"), undefined);
  assert.equal(
    links.resolveInternalHref("/learn/sample/emitted#return"),
    "/learn/sample/emitted/#return",
  );
  assert.equal(
    links.resolveInternalHref("https://external.example/learn/sample/emitted/"),
    undefined,
  );
  assert.equal(links.resolveInternalHref("/learn/sample/archived/"), undefined);
});

test("a Guest committed snapshot keeps only its actual original language", async () => {
  const answer = guest.answers[0]!;
  const snapshot = answer.questionSnapshot;
  assert.equal(historicalQuestion(answer, "vi")?.locale, "en");
  assert.equal(
    historicalQuestion({ ...answer, questionSnapshot: null }, "en"),
    null,
  );
  const projection = await guestConfirmedPresentation(guest, project);
  const original = selectQuestionPresentation(
    {
      questionId: answer.questionId,
      questionVersion: answer.questionVersion,
      lessonId: snapshot.lessonId,
      type: snapshot.type,
      content: snapshot.content,
      options,
    },
    projection[answer.questionId],
    "vi",
  );
  assert.equal(original.locale, "en");
  assert.equal(original.fallback, false);
  const committed = await guestWorkspaceResult(guest, project);
  assert.equal(committed.result.passed, true);
  assert.equal(
    committed.explanations?.[answer.questionId]?.originalLocale,
    "en",
  );
  assert.equal(
    (
      await guestWorkspaceResult(
        {
          ...guest,
          purpose: "CUSTOM_QUIZ",
          scopeType: "GLOBAL",
          scopeId: "global",
          assessmentVersion: null,
        },
        project,
      )
    ).result.passed,
    null,
  );
});
