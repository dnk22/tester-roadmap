import assert from "node:assert/strict";
import { prepareGuestImportArgsV2 } from "../../../src/features/data-core/identity/guestImportV2.ts";
import { createOneShotGuestImportV2 } from "../../../src/features/data-core/identity/remoteGuestImportV2.ts";
import { createTargetQuizRpc } from "../../../src/features/data-core/review/quizRpcV2.ts";
import { createLocalSdkClient } from "./localSdkClient.ts";

const url = new URL(process.env.TESTERLAB_QUIZ_LOCAL_URL ?? "");
const token = process.env.TESTERLAB_IMPORT_FIXTURE_JWT;
assert.ok(token);
const client = createLocalSdkClient(url, token);
const id = "00000000-0000-4000-8000-000000060490";
const attemptId = "00000000-0000-4000-8000-000000060491";
const at = Date.UTC(2026, 0, 1, 0, 0, 1);
const prepared = await prepareGuestImportArgsV2(
  {
    lessonProgress: [],
    questionProgress: [
      {
        questionId: "archived-wire-q",
        lastQuestionVersion: 1,
        lastResult: "CORRECT",
        attemptCount: 1,
        correctCount: 1,
        incorrectCount: 0,
        firstAnsweredAt: at,
        lastAnsweredAt: at,
        updatedAt: at,
      },
      {
        questionId: "archived-wire-q-b",
        lastQuestionVersion: 1,
        lastResult: "INCORRECT",
        attemptCount: 1,
        correctCount: 0,
        incorrectCount: 1,
        firstAnsweredAt: at,
        lastAnsweredAt: at,
        updatedAt: at,
      },
    ],
    quizAttempts: [
      {
        id: attemptId,
        purpose: "CUSTOM_QUIZ",
        scopeType: "LESSON",
        scopeId: "archived-wire-lesson",
        quizMode: "ALL",
        assessmentVersion: null,
        totalQuestions: 2,
        correctAnswers: 1,
        incorrectAnswers: 1,
        startedAt: at - 1000,
        submittedAt: at,
        answers: [
          {
            questionId: "archived-wire-q",
            questionVersion: 1,
            position: 1,
            selectedAnswerIds: ["yes"],
            isCorrect: true,
            questionSnapshot: {
              lessonId: "archived-wire-lesson",
              type: "SINGLE_CHOICE",
              locale: "en",
              content: "Original historical question",
              options: [
                { id: "yes", content: "Yes" },
                { id: "no", content: "No" },
              ],
              correctAnswerIds: ["yes"],
              explanation: "Original historical feedback",
            },
          },
          {
            questionId: "archived-wire-q-b",
            questionVersion: 1,
            position: 2,
            selectedAnswerIds: ["yes"],
            isCorrect: false,
            questionSnapshot: {
              lessonId: "archived-wire-lesson",
              type: "SINGLE_CHOICE",
              locale: "vi",
              content: "Original secondary question",
              options: [
                { id: "yes", content: "Yes" },
                { id: "no", content: "No" },
              ],
              correctAnswerIds: ["no"],
              explanation: "Original historical feedback",
            },
          },
        ],
      },
    ],
    moduleQuizPasses: [],
    practiceProgress: [],
    practiceAttempts: [],
    bookmarks: [],
    artifacts: [],
    dailyActivity: [
      {
        activityDate: "2026-01-01",
        lessonsCompleted: 0,
        quizSubmissions: 1,
        questionsAnswered: 2,
        practiceSubmissions: 0,
      },
    ],
  },
  { ownerKey: `guest:${id}`, generation: id },
  {
    importId: id,
    registrationProof: "p".repeat(43),
    expectation: { schemaVersion: 1, contentDigest: "d".repeat(64) },
  },
);
assert.ok(prepared);
// Exercise the exact wire shape for explicitly compact history. Consent and
// deterministic removal are independently covered by planner regression tests.
const archivedSecond = prepared.p_data.quizAttempts[0]?.answers[1];
assert.ok(archivedSecond);
archivedSecond.questionSnapshot = null;
const submit = createOneShotGuestImportV2(client);
const outcome = await submit(prepared, () => true);
assert.ok(outcome.status === "IMPORTED");
assert.deepEqual(await submit(prepared, () => true), { status: "UNKNOWN" });
const detail = await createTargetQuizRpc(client).getAccountDetail(attemptId);
assert.ok(
  detail.ok &&
    detail.value.answers[0]?.questionSnapshot?.content ===
      "Original historical question",
);
assert.ok(
  detail.value.answers[0]?.isCorrect &&
    detail.value.answers[0]?.questionSnapshot?.locale === "en",
);
assert.equal(detail.value.answers[1]?.questionSnapshot, null);
console.log(
  "PASS real PostgREST exact v2 import SDK envelope and historical owner detail, with synthetic Auth enrollment.",
);
