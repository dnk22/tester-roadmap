/** Real, disposable PostgREST only. Never point this test at Hosted DEV/PROD. */
import assert from "node:assert/strict";
import { createLocalSdkClient } from "./localSdkClient.ts";
import { createTargetProgressRpc } from "../../../src/features/data-core/learning/progressRpcV2.ts";
import { createTargetRegistryMutationRpc } from "../../../src/features/data-core/registryMutationRpcV2.ts";
import { createTargetContentStateRpc } from "../../../src/features/data-core/contentRegistryStateV2.ts";
import { createTargetQuizRpc } from "../../../src/features/data-core/review/quizRpcV2.ts";
import { createTargetAccountQuizHistory } from "../../../src/features/data-core/review/quizHistoryListV2.ts";
import { accountQuizAssignmentSchema } from "../../../src/features/data-core/review/quizContractsV2.ts";
import { accountQuizHistorySchema } from "../../../src/features/data-core/history/historyV2.ts";
import { questionBankPageSchema } from "../../../src/features/quiz/provider/questionBankContract.ts";

const url = new URL(process.env.TESTERLAB_QUIZ_LOCAL_URL ?? "");
const jwtA = process.env.TESTERLAB_QUIZ_FIXTURE_JWT_A;
const jwtB = process.env.TESTERLAB_QUIZ_FIXTURE_JWT_B;
assert.equal(url.protocol, "http:");
assert.equal(url.hostname, "127.0.0.1");
assert.equal(url.pathname, "/");
assert.ok(jwtA && jwtB, "Require the two disposable actor tokens.");

async function api(path: string, params?: object, token?: string) {
  const response = await fetch(new URL(path, url), {
    method: params ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      "Content-Profile": "api",
      "Accept-Profile": "api",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: params ? JSON.stringify(params) : undefined,
  });
  return { status: response.status, json: (await response.json()) as unknown };
}
async function success(path: string, params?: object, token?: string) {
  const result = await api(path, params, token);
  assert.ok(
    result.status >= 200 && result.status < 300,
    `${path} returned HTTP ${result.status}`,
  );
  return result.json;
}
function record(value: unknown): Record<string, unknown> {
  assert.ok(value && typeof value === "object" && !Array.isArray(value));
  return Object.fromEntries(Object.entries(value));
}
function attemptId(sequence: number) {
  return `00000000-0000-4000-8000-${sequence.toString(16).padStart(12, "0")}`;
}
const expected = {
  p_expected_schema_version: 1,
  p_expected_content_digest: "d".repeat(64),
};
const firstId = attemptId(40360);
const create = {
  p_attempt_id: firstId,
  p_request: { purpose: "MODULE_QUIZ", moduleId: "wire-module" },
  ...expected,
};
const read = { p_attempt_id: firstId };
const createPath = "/rpc/create_quiz_assignment";
const gradePath = "/rpc/grade_quiz";
const getPath = "/rpc/get_quiz_assignment";
const submitPath = "/rpc/submit_quiz";
const detailPath = "/rpc/get_quiz_attempt_detail";
const scope = { scopeType: "GLOBAL", scopeId: "global" };

const publicBank = questionBankPageSchema.parse(
  await success("/rpc/get_published_questions", {
    p_scope: scope,
    ...expected,
  }),
);
assert.equal(publicBank.questions.length, 2);
assert.doesNotMatch(JSON.stringify(publicBank), /correctAnswerIds|explanation/);
assert.equal((await api(createPath, create)).status, 401);
assert.equal((await api(submitPath, { ...read, p_answers: [] })).status, 401);

const guestQuestions = [
  { questionId: "wire-q-a", questionVersion: 2, selectedAnswerIds: ["a"] },
  { questionId: "wire-q-b", questionVersion: 1, selectedAnswerIds: ["a"] },
];
const guestGrade = { p_questions: guestQuestions, ...expected };
const guestResult = record(await success(gradePath, guestGrade));
assert.equal(guestResult.score, 50);
assert.equal("attemptId" in guestResult, false);
assert.deepEqual(await success(gradePath, guestGrade, jwtA), guestResult);
assert.deepEqual(await success("/quiz_history", undefined, jwtA), []);
assert.equal(
  record(
    (
      await api(gradePath, {
        ...guestGrade,
        p_expected_content_digest: "f".repeat(64),
      })
    ).json,
  ).message,
  "CONTENT_NOT_READY",
);

const [createdFirst, createdRetry] = await Promise.all([
  success(createPath, create, jwtA),
  success(createPath, create, jwtA),
]);
assert.deepEqual(createdFirst, createdRetry);
const assignment = accountQuizAssignmentSchema.parse(createdFirst);
assert.equal(assignment.questions.length, 2);
assert.doesNotMatch(JSON.stringify(assignment), /correctAnswerIds|explanation/);
assert.deepEqual(await success(getPath, read, jwtA), assignment);
const foreign = await api(getPath, read, jwtB);
const unknown = await api(getPath, { p_attempt_id: attemptId(49999) }, jwtB);
assert.deepEqual(foreign, unknown);
assert.equal(record(foreign.json).message, "NOT_FOUND");

const answers = guestQuestions.map(({ questionId, selectedAnswerIds }) => ({
  questionId,
  selectedAnswerIds,
}));
const results = await Promise.all([
  success(submitPath, { ...read, p_answers: answers }, jwtA),
  success(submitPath, { ...read, p_answers: answers.toReversed() }, jwtA),
]);
assert.equal(
  results.filter((value) => record(value).status === "ALREADY_PROCESSED")
    .length,
  1,
);
const accepted = results
  .map(record)
  .find((value) => value.status !== "ALREADY_PROCESSED");
assert.equal(accepted?.score, 50);
assert.equal(accepted?.passed, true);
const history = accountQuizHistorySchema.parse(
  await success(detailPath, read, jwtA),
);
assert.deepEqual(
  history.answers.map((answer) => answer.questionId),
  assignment.questions.map((question) => question.questionId),
);
const original = history.answers.find(
  (answer) => answer.questionId === "wire-q-a",
)?.questionSnapshot;
assert.equal(original?.content, " **Original VI** \n");
assert.equal(original?.translations?.en.explanation, "Original EN feedback");
assert.equal(
  record((await api(detailPath, read, jwtB)).json).message,
  "NOT_FOUND",
);
assert.deepEqual(await success("/quiz_history", undefined, jwtB), []);

// Use the real SDK/target adapter with this fixture's native PostgREST root.
const guestClient = createLocalSdkClient(url);
const accountClient = createLocalSdkClient(url, jwtA);
const activeState = await createTargetContentStateRpc(guestClient)();
assert.deepEqual(activeState, {
  ok: true,
  value: {
    schemaVersion: 1,
    contentDigest: "d".repeat(64),
    questionBankRevision: "1",
  },
});
const targetGrade = await createTargetQuizRpc(guestClient).gradeGuest(
  guestQuestions,
  {
    schemaVersion: 1,
    contentDigest: "d".repeat(64),
  },
);
assert.ok(
  targetGrade.ok && targetGrade.value.score === 50,
  targetGrade.ok ? "Guest score" : targetGrade.reason,
);
const replayed = await createTargetQuizRpc(accountClient).submitAccount({
  attemptId: firstId,
  answers,
});
assert.ok(
  replayed.ok &&
    "status" in replayed.value &&
    replayed.value.status === "ALREADY_PROCESSED",
);
const summary = await createTargetAccountQuizHistory(accountClient, {
  userId: "00000000-0000-4000-8000-000000040350",
  generation: "00000000-0000-4000-8000-000000040352",
  isCurrent: () => true,
})();
assert.ok(summary.ok && summary.value.items[0]?.id === firstId);
const progress = createTargetProgressRpc(
  accountClient,
  { schemaVersion: 1, contentDigest: "d".repeat(64) },
  () => true,
);
const bootstrap = await progress.bootstrap();
assert.ok(
  bootstrap.ok &&
    bootstrap.value.summary.quiz.publishedQuestions === 2 &&
    bootstrap.value.summary.quiz.answeredQuestions === 2 &&
    bootstrap.value.summary.activity.quizSubmissions === 1,
);
const ownerBProgress = createTargetProgressRpc(
  createLocalSdkClient(url, jwtB),
  { schemaVersion: 1, contentDigest: "d".repeat(64) },
  () => true,
);
const otherProgress = await ownerBProgress.summary({
  scopeType: "GLOBAL",
  scopeId: "global",
});
assert.ok(otherProgress.ok && otherProgress.value.quiz.answeredQuestions === 0);
const mutation = createTargetRegistryMutationRpc(
  accountClient,
  { schemaVersion: 1, contentDigest: "d".repeat(64) },
  () => true,
);
const opened = await mutation({
  kind: "OPEN_LESSON",
  input: { operationId: attemptId(40560), lessonId: "wire-lesson-a" },
});
assert.ok(opened.ok);
const replayedOpen = await mutation({
  kind: "OPEN_LESSON",
  input: { operationId: attemptId(40560), lessonId: "wire-lesson-a" },
});
assert.ok(
  replayedOpen.ok &&
    "status" in replayedOpen.value &&
    replayedOpen.value.status === "ALREADY_PROCESSED",
);
const saved = await mutation({
  kind: "SET_BOOKMARK",
  input: {
    operationId: attemptId(40561),
    targetType: "LESSON",
    targetId: "wire-lesson-a",
    bookmarked: true,
  },
});
assert.ok(saved.ok && "bookmarked" in saved.value && saved.value.bookmarked);
const historical = createTargetRegistryMutationRpc(
  accountClient,
  null,
  () => true,
);
const removed = await historical({
  kind: "SET_BOOKMARK",
  input: {
    operationId: attemptId(40562),
    targetType: "LESSON",
    targetId: "wire-lesson-a",
    bookmarked: false,
  },
});
assert.ok(
  removed.ok && "bookmarked" in removed.value && !removed.value.bookmarked,
);
console.log(
  "PASS real PostgREST shared registry writes, exact replay and owner removal independent of compiled state.",
);
console.log(
  "PASS real PostgREST target bootstrap and fenced A/B progress projections.",
);
console.log(
  "PASS real PostgREST through target SDK adapter: Guest grade, exact Account replay, owner summary.",
);
const concurrent = await Promise.all(
  Array.from({ length: 22 }, (_, index) =>
    api(
      createPath,
      {
        ...create,
        p_attempt_id: attemptId(40400 + index),
      },
      jwtA,
    ),
  ),
);
assert.equal(concurrent.filter(({ status }) => status === 200).length, 20);
assert.equal(
  concurrent.filter(
    ({ status, json }) =>
      status === 400 && record(json).message === "ASSIGNMENT_LIMIT_REACHED",
  ).length,
  2,
);
console.log(
  "PASS real PostgREST: anonymous grade, Account A/B, fixed bilingual SQL-to-TS assignment/history, idempotent concurrent create/submit, and active cap 20.",
);
