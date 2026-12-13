import assert from "node:assert/strict";
import { test } from "node:test";
import {
  accountQuizAssignmentSchema,
  matchesAssignmentAnswers,
  originalQuestionView,
} from "../src/features/data-core/review/quizContractsV2.ts";
import {
  accountQuizHistorySchema,
  authenticatedQuizResultHistorySchema,
  assignmentFits,
  guestQuizRowSchema,
  jsonBytes,
  practicePrunePlan,
  quizPrunePlan,
  QUIZ_HISTORY_BYTES,
  type GuestQuizRowV2,
} from "../src/features/data-core/history/historyV2.ts";
import {
  planGuestImportV2,
  prepareGuestImportArgsV2,
  serverJsonbBytes,
  TARGET_IMPORT_LIMIT,
  type GuestCaptureV2,
} from "../src/features/data-core/identity/guestImportV2.ts";
import {
  activityMetrics,
  learningMetrics,
  domainCompletion,
  lessonCompletion,
  moduleCompletion,
  practiceMetrics,
  quizMetrics,
  ratio,
} from "../src/features/data-core/learning/progressV2.ts";
import {
  targetErrorCode,
  targetErrorIsRetryable,
} from "../src/features/data-core/sync/errorsV2.ts";
import {
  ACCOUNT_CACHE_TTL,
  cacheRevisionCurrent,
  shouldInvalidateTargetKey,
  targetCacheEvictions,
  targetCacheKey,
  validTargetCacheRead,
} from "../src/features/data-core/sync/cacheV2.ts";
import {
  packTargetMutation,
  unpackTargetMutation,
} from "../src/features/data-core/sync/pendingV2.ts";

const uid = "00000000-0000-4000-8000-000000000001";
const generation = "00000000-0000-4000-8000-000000000002";
const proof = "a".repeat(43);
const idAt = (i: number) =>
  "00000000-0000-4000-8000-" + String(i).padStart(12, "0");
const instant = "2026-12-13T00:00:00.000Z";
const epoch = Date.parse(instant);
const presentation = {
  questionId: "question-1",
  questionVersion: 1,
  lessonId: "lesson-1",
  type: "SINGLE_CHOICE" as const,
  content: "Một câu tiếng Việt",
  options: [
    { id: "a", content: "Đúng" },
    { id: "b", content: "Sai" },
  ],
};
const assignment = {
  attemptId: uid,
  purpose: "LESSON_QUIZ",
  scope: { scopeType: "LESSON", scopeId: "lesson-1" },
  mode: "RANDOM",
  assessmentVersion: 1,
  questions: [presentation],
  createdAt: instant,
  expiresAt: "2026-12-20T00:00:00.000Z",
};
const selected = [
  { questionId: presentation.questionId, selectedAnswerIds: ["a"] },
];
const fence = { ownerKey: `guest:${uid}` as const, generation };

function row(
  index: number,
  count = 1,
  content = "Ví dụ",
  stamp = epoch,
): GuestQuizRowV2 {
  return {
    id: idAt(index),
    purpose: "LESSON_QUIZ",
    scopeType: "LESSON",
    scopeId: "lesson-1",
    quizMode: "RANDOM",
    assessmentVersion: 1,
    totalQuestions: count,
    correctAnswers: count,
    incorrectAnswers: 0,
    startedAt: stamp,
    submittedAt: stamp + 1,
    answers: Array.from({ length: count }, (_, j) => ({
      questionId: "question-" + (j + 1),
      questionVersion: 1,
      position: j + 1,
      selectedAnswerIds: ["a"],
      isCorrect: true,
      questionSnapshot: {
        lessonId: "lesson-1",
        type: "SINGLE_CHOICE",
        locale: "vi",
        options: presentation.options,
        content,
        correctAnswerIds: ["a"],
        explanation: "Ví dụ",
      },
    })),
  };
}
function capture(quizAttempts: GuestQuizRowV2[] = []): GuestCaptureV2 {
  return {
    lessonProgress: [],
    questionProgress: [],
    quizAttempts,
    moduleQuizPasses: [
      {
        moduleId: "module-1",
        assessmentVersion: 1,
        passedAt: epoch,
        attemptId: uid,
      },
    ],
    practiceProgress: [],
    practiceAttempts: [],
    bookmarks: [],
    artifacts: [],
    dailyActivity: [],
  };
}

test("presentation-only assignment and whitelisted ordered Account submission", () => {
  assert.ok(accountQuizAssignmentSchema.safeParse(assignment).success);
  for (const key of ["correctAnswerIds", "explanation", "translations"]) {
    const questions = [{ ...presentation, [key]: ["hidden"] }];
    assert.equal(
      accountQuizAssignmentSchema.safeParse({ ...assignment, questions })
        .success,
      false,
    );
  }
  assert.equal(
    accountQuizAssignmentSchema.safeParse({
      ...assignment,
      assessmentVersion: null,
    }).success,
    false,
  );
  assert.equal(
    accountQuizAssignmentSchema.safeParse({ ...assignment, mode: "ALL" })
      .success,
    false,
  );
  assert.equal(
    accountQuizAssignmentSchema.safeParse({
      ...assignment,
      purpose: "MODULE_QUIZ",
    }).success,
    false,
  );
  assert.equal(
    accountQuizAssignmentSchema.safeParse({
      ...assignment,
      scope: { scopeType: "PHASE", scopeId: "old" },
    }).success,
    false,
  );
  assert.ok(matchesAssignmentAnswers([presentation], selected));
  assert.equal(matchesAssignmentAnswers([presentation], []), false);
  assert.equal(
    matchesAssignmentAnswers(
      [presentation],
      [{ questionId: "question-1", selectedAnswerIds: ["a", "b"] }],
    ),
    false,
  );
  const packed = packTargetMutation({
    kind: "SUBMIT_QUIZ",
    input: { attemptId: uid, answers: selected },
  });
  assert.ok(packed);
  assert.deepEqual(packed.payload, { answers: selected });
  assert.deepEqual(unpackTargetMutation(packed)?.input, {
    attemptId: uid,
    answers: selected,
  });
  assert.equal(
    packTargetMutation({
      kind: "SUBMIT_QUIZ",
      input: { attemptId: uid, answers: selected, score: 100 },
    }),
    undefined,
  );
  assert.equal(
    unpackTargetMutation({
      ...packed,
      payload: { ...packed.payload, owner: generation },
    }),
    undefined,
  );
  assert.equal(
    packTargetMutation({ kind: "GRADE_QUIZ", input: {} }),
    undefined,
  );
  assert.equal(
    packTargetMutation({ kind: "CREATE_ASSIGNMENT", input: {} }),
    undefined,
  );
});

test("all seven mutations use only allowed payloads and preserve numeric versions", () => {
  const note = {
    operationId: uid,
    artifactId: uid,
    practiceId: "practice-1",
    artifactType: "NOTE",
    title: "Ghi chú",
    content: { text: "Note" },
    schemaVersion: 1,
  };
  const requests = [
    { kind: "OPEN_LESSON", input: { operationId: uid, lessonId: "lesson-1" } },
    {
      kind: "OPEN_PRACTICE",
      input: { operationId: uid, practiceId: "practice-1" },
    },
    { kind: "SUBMIT_QUIZ", input: { attemptId: uid, answers: selected } },
    {
      kind: "SUBMIT_PRACTICE",
      input: {
        attemptId: uid,
        practiceId: "practice-1",
        practiceVersion: 1,
        engineVersion: 2,
        startedAt: instant,
        submission: { answer: 1 },
      },
    },
    {
      kind: "SET_BOOKMARK",
      input: {
        operationId: uid,
        targetType: "LESSON",
        targetId: "lesson-1",
        bookmarked: false,
      },
    },
    { kind: "SAVE_ARTIFACT", input: note },
    { kind: "DELETE_ARTIFACT", input: { operationId: uid, artifactId: uid } },
  ];
  for (const req of requests) {
    const packed = packTargetMutation(req);
    assert.ok(packed, req.kind);
    assert.equal(packed.schemaVersion, 2);
    assert.deepEqual(unpackTargetMutation(packed), req);
  }
  assert.equal(
    packTargetMutation({
      ...requests[3],
      input: { ...requests[3]!.input, engineVersion: 2_147_483_648 },
    }),
    undefined,
  );
  assert.equal(targetErrorIsRetryable(targetErrorCode("NETWORK_ERROR")), true);
  assert.equal(
    targetErrorIsRetryable(targetErrorCode("ASSIGNMENT_EXPIRED")),
    false,
  );
  assert.equal(
    targetErrorIsRetryable(targetErrorCode("CONTENT_VERSION_MISMATCH")),
    false,
  );
  assert.equal(targetErrorCode("raw database details"), "INTERNAL_ERROR");
});

test("Guest history requires full, ordered snapshots; compact Account history shows unavailable", () => {
  const attempt = row(13, 2);
  assert.ok(guestQuizRowSchema.safeParse(attempt).success);
  assert.equal(
    guestQuizRowSchema.safeParse({
      ...attempt,
      answers: attempt.answers.toReversed(),
    }).success,
    false,
  );
  const fullAtServer = { ...attempt, startedAt: instant, submittedAt: instant };
  assert.ok(
    authenticatedQuizResultHistorySchema.safeParse(fullAtServer).success,
  );
  const omitted = attempt.answers.map((answer) => ({
    ...answer,
    questionSnapshot: null,
  }));
  assert.equal(
    guestQuizRowSchema.safeParse({ ...attempt, answers: omitted }).success,
    false,
  );
  assert.ok(
    accountQuizHistorySchema.safeParse({
      ...attempt,
      startedAt: instant,
      submittedAt: instant,
      answers: omitted,
    }).success,
  );
  assert.equal(
    authenticatedQuizResultHistorySchema.safeParse({
      ...fullAtServer,
      answers: omitted,
    }).success,
    false,
  );
  assert.deepEqual(originalQuestionView(null, "en"), { status: "unavailable" });
  assert.equal(
    originalQuestionView(attempt.answers[0]!.questionSnapshot, "en").isFallback,
    true,
  );
  assert.equal(
    guestQuizRowSchema.safeParse(row(13, 1, "ă".repeat(9_000))).success,
    false,
  );
});

test("200-question byte cap rejects rather than reducing count and retention is deterministic", () => {
  const make = (content: string) =>
    Array.from({ length: 200 }, (_, index) => ({
      ...presentation,
      questionId: "question-" + index,
      content,
    }));
  assert.ok(assignmentFits(make("VI/EN fixture")));
  assert.equal(assignmentFits(make("ă".repeat(6_000))), false);
  const sameTime = Array.from({ length: 101 }, (_, i) => row(i + 1));
  assert.deepEqual(quizPrunePlan(sameTime.toReversed()).removeIds, [idAt(1)]);
  assert.deepEqual(practicePrunePlan(sameTime.slice(0, 51).toReversed()), [
    idAt(1),
  ]);
  const larger = Array.from({ length: 80 }, (_, i) =>
    row(i + 1, 20, "ă".repeat(7_200)),
  );
  const prune = quizPrunePlan(larger.toReversed());
  assert.ok(prune.removeIds.length > 0);
  assert.equal(prune.removeIds[0], idAt(1));
  assert.ok(prune.retainedBytes <= QUIZ_HISTORY_BYTES);
});

const importExpectation = { schemaVersion: 1, contentDigest: "a".repeat(64) };

test("compact import requires current snapshot consent, preserves positions, proof stays out of data", async () => {
  const snapshot = capture(
    Array.from({ length: 75 }, (_, idx) =>
      row(100 - idx, 4, "ă".repeat(7_500)),
    ),
  );
  const original = snapshot.quizAttempts.find((item) => item.id === idAt(26))!;
  const decision = await planGuestImportV2(snapshot, fence, importExpectation);
  assert.equal(decision.status, "compact");
  if (decision.status !== "compact") return;
  assert.ok(decision.removedSnapshots > 0 && decision.changedAttempts > 0);
  const auth = {
    importId: uid,
    registrationProof: proof,
    expectation: importExpectation,
  };
  assert.equal(
    await prepareGuestImportArgsV2(snapshot, fence, auth),
    undefined,
  );
  const allowed = { ...auth, compactConsentKey: decision.consentKey };
  const request = await prepareGuestImportArgsV2(snapshot, fence, allowed);
  assert.ok(request);
  assert.equal(request.p_schema_version, 2);
  assert.equal(request.p_registration_proof, proof);
  assert.equal(request.p_expected_schema_version, 1);
  assert.equal(
    request.p_expected_content_digest,
    importExpectation.contentDigest,
  );
  assert.equal(
    await prepareGuestImportArgsV2(snapshot, fence, {
      ...allowed,
      expectation: { ...importExpectation, contentDigest: "b".repeat(64) },
    }),
    undefined,
  );

  assert.equal(
    request.p_data.quizAttempts.length,
    snapshot.quizAttempts.length,
  );
  const compacted = request.p_data.quizAttempts.find(
    (item) => item.id === original.id,
  )!;
  assert.equal(compacted.answers[0]!.questionSnapshot, null);
  assert.equal(compacted.answers[0]!.position, 1);
  assert.equal(compacted.answers[0]!.questionVersion, 1);
  assert.equal(compacted.answers[0]!.isCorrect, true);
  assert.ok(original.answers[0]!.questionSnapshot);
  assert.equal(request.p_data.moduleQuizPasses[0]?.attemptId, uid);
  assert.ok(jsonBytes(request) <= TARGET_IMPORT_LIMIT);
  assert.ok(serverJsonbBytes(request.p_data) <= TARGET_IMPORT_LIMIT);
  assert.doesNotMatch(
    JSON.stringify(request.p_data),
    /registrationProof|dataGeneration|ownerKey|pendingOperations/u,
  );
  assert.equal(
    await prepareGuestImportArgsV2(
      snapshot,
      { ...fence, generation: uid },
      allowed,
    ),
    undefined,
  );
  const changed = {
    ...snapshot,
    bookmarks: [
      { targetType: "LESSON" as const, targetId: "lesson-1", createdAt: epoch },
    ],
  };
  assert.equal(
    await prepareGuestImportArgsV2(changed, fence, allowed),
    undefined,
  );
});

test("single old snapshot at the JSONB boundary requires explicit compact consent before signup", async () => {
  const candidate = row(88, 1, "x");
  const snapshot = candidate.answers[0]!.questionSnapshot;
  const limit = 16 * 1024;
  snapshot.content += "a".repeat(limit - jsonBytes(snapshot));
  assert.equal(jsonBytes(snapshot), limit);
  assert.ok(serverJsonbBytes(snapshot) > limit);
  const fixture = capture([candidate]);
  const plan = await planGuestImportV2(fixture, fence, importExpectation);
  assert.ok(plan.status === "compact" && plan.removedSnapshots === 1);
  const args = {
    importId: uid,
    registrationProof: proof,
    expectation: importExpectation,
  };
  assert.equal(await prepareGuestImportArgsV2(fixture, fence, args), undefined);
  const prepared = await prepareGuestImportArgsV2(fixture, fence, {
    ...args,
    compactConsentKey: plan.consentKey,
  });
  assert.equal(
    prepared?.p_data.quizAttempts[0]?.answers[0]?.questionSnapshot,
    null,
  );
  assert.equal(jsonBytes(snapshot), limit);
});
test("UTF-8/JSONB sizing uses byte-exact envelope, exponent expansion and separators", async () => {
  const small = capture([row(50)]);
  const plan = await planGuestImportV2(small, fence, importExpectation);
  const request = await prepareGuestImportArgsV2(small, fence, {
    importId: uid,
    registrationProof: proof,
    expectation: importExpectation,
  });
  assert.equal(plan.status, "full");
  assert.ok(request && plan.status === "full");
  assert.equal(plan.size.wireBytes, jsonBytes(request));
  assert.equal(plan.size.jsonbBytes, serverJsonbBytes(request.p_data));
  const near = "ấ".repeat(1_398_098);
  assert.equal(jsonBytes({ x: near }), 4_194_302);
  assert.equal(serverJsonbBytes({ x: near }), 4_194_303);
  assert.equal(
    serverJsonbBytes({ a: 1e-7, b: 1e21, c: 'Việt"\\\n' }),
    new TextEncoder().encode(
      '{"a": 0.0000001, "b": 1000000000000000000000, "c": "Việt\\"\\\\\\n"}',
    ).length,
  );
  const large = capture();
  large.bookmarks = Array.from({ length: 48_000 }, (_, i) => ({
    targetType: "PRACTICE",
    targetId: "placeholder-" + i + "-with-room",
    createdAt: epoch,
  }));
  assert.equal(
    (await planGuestImportV2(large, fence, importExpectation)).status,
    "too-large",
  );
  assert.equal(
    await prepareGuestImportArgsV2(large, fence, {
      importId: uid,
      registrationProof: proof,
      expectation: importExpectation,
    }),
    undefined,
  );
});

test("current module pass and stable lesson rules are separate, ratios use aggregate facts", () => {
  assert.equal(
    lessonCompletion("COMPLETED", {
      purpose: "LESSON_QUIZ",
      confirmed: true,
      correct: 0,
      total: 2,
    }),
    "COMPLETED",
  );
  assert.equal(
    lessonCompletion(undefined, {
      purpose: "LESSON_QUIZ",
      confirmed: true,
      correct: 1,
      total: 2,
    }),
    "COMPLETED",
  );
  assert.equal(
    lessonCompletion(undefined, {
      purpose: "MODULE_QUIZ",
      confirmed: true,
      correct: 20,
      total: 20,
    }),
    "NOT_STARTED",
  );
  assert.equal(
    lessonCompletion(undefined, {
      purpose: "LESSON_QUIZ",
      confirmed: false,
      correct: 20,
      total: 20,
    }),
    "NOT_STARTED",
  );
  const facts = {
    eligible: true,
    lessons: ["COMPLETED"] as const,
    assessmentVersion: 2,
    passedVersions: [1],
    startedDesignatedQuiz: true,
  };
  assert.equal(moduleCompletion(facts), "IN_PROGRESS");
  assert.equal(
    moduleCompletion({ ...facts, passedVersions: [1, 2] }),
    "COMPLETED",
  );
  assert.equal(moduleCompletion({ ...facts, lessons: [] }), "UNAVAILABLE");
  assert.equal(domainCompletion(["COMPLETED", "IN_PROGRESS"]), "IN_PROGRESS");
  assert.equal(domainCompletion([]), "UNAVAILABLE");
  assert.equal(ratio(0, 0), null);
  const lessonOnly = learningMetrics(
    { scopeType: "LESSON", scopeId: "lesson-1" },
    ["COMPLETED"],
    undefined,
  );
  assert.equal(lessonOnly?.lessonCompletionPercentage, 100);
  assert.equal(lessonOnly?.publishedModules, null);
  assert.equal(lessonOnly?.moduleCompletionPercentage, null);
  assert.equal(
    learningMetrics(
      { scopeType: "GLOBAL", scopeId: "global" },
      ["COMPLETED"],
      undefined,
    ),
    undefined,
  );
  assert.deepEqual(activityMetrics(undefined), {
    quizSubmissions: null,
    practiceSubmissions: null,
  });

  const analytics = quizMetrics(
    new Map([
      ["old", 2],
      ["current", 2],
      ["new", 1],
    ]),
    new Map([
      [
        "old",
        {
          lastQuestionVersion: 1,
          lastResult: "INCORRECT",
          attemptCount: 10,
          correctCount: 8,
          incorrectCount: 2,
        },
      ],
      [
        "current",
        {
          lastQuestionVersion: 2,
          lastResult: "CORRECT",
          attemptCount: 2,
          correctCount: 1,
          incorrectCount: 1,
        },
      ],
    ]),
  );
  assert.ok(analytics);
  assert.equal(analytics.needsReviewQuestions, 1);
  assert.equal(analytics.currentAccuracyPercentage, 100);
  assert.equal(analytics.attemptAccuracyPercentage, 75);
  assert.equal(analytics.coveragePercentage, 200 / 3);
  assert.equal(quizMetrics(undefined, new Map()), undefined);
  assert.equal(
    practiceMetrics(["same", "same", "other"], new Map([["same", "COMPLETED"]]))
      ?.completionPercentage,
    50,
  );
});

test("target Account cache is fenced and selective without persistent bank pages", () => {
  const args = {
    userId: uid,
    generation,
    family: "progress-summary" as const,
    scope: { scopeType: "MODULE", scopeId: "module-a" } as const,
    contentDigest: "a".repeat(64),
    bankRevision: "7",
  };
  const key = targetCacheKey(args)!;
  const changed = targetCacheKey({ ...args, bankRevision: "8" })!;
  assert.notEqual(key.cacheKey, changed.cacheKey);
  const practiceKey = targetCacheKey({ ...args, family: "practice-progress" })!;
  assert.equal(
    practiceKey.cacheKey,
    targetCacheKey({ ...args, family: "practice-progress", bankRevision: "9" })
      ?.cacheKey,
  );
  assert.equal(
    targetCacheKey({ ...args, family: "bank-pages" as never }),
    undefined,
  );
  const row = {
    userId: uid,
    cacheKey: key.cacheKey,
    data: { facts: 1 },
    schemaVersion: 2 as const,
    updatedAt: epoch,
    expiresAt: epoch + ACCOUNT_CACHE_TTL,
  };
  assert.equal(validTargetCacheRead(row, key, epoch + 1), true);
  assert.equal(validTargetCacheRead(row, key, row.expiresAt), false);
  assert.equal(validTargetCacheRead(row, changed, epoch + 1), false);
  assert.equal(
    validTargetCacheRead(
      row,
      targetCacheKey({ ...args, generation: uid })!,
      epoch + 1,
    ),
    false,
  );
  assert.deepEqual(targetCacheEvictions([row], uid, row.expiresAt), [
    key.cacheKey,
  ]);
  assert.deepEqual(targetCacheEvictions([row], generation, row.expiresAt), []);
  assert.equal(
    cacheRevisionCurrent(
      { ...key, readRevision: 1 },
      { ...key, readRevision: 2 },
    ),
    false,
  );
  assert.equal(shouldInvalidateTargetKey(practiceKey, "bank", []), false);
  assert.equal(
    shouldInvalidateTargetKey(key, "quiz", [
      { scopeType: "MODULE", scopeId: "module-b" },
    ]),
    false,
  );
  assert.equal(shouldInvalidateTargetKey(key, "quiz", [args.scope]), true);
});

test("real envelope accepts the exact import limit and refuses one more byte", async () => {
  const input = capture();
  input.artifacts = Array.from({ length: 17 }, (_, i) => ({
    id: idAt(i + 20),
    artifactType: "NOTE",
    practiceId: "practice-1",
    title: "Fixture note",
    schemaVersion: 1,
    content: { text: i < 16 ? "ă".repeat(127_000) : "x" },
    createdAt: epoch,
    updatedAt: epoch,
  }));
  const initial = await planGuestImportV2(input, fence, importExpectation);
  assert.equal(initial.status, "full");
  if (initial.status !== "full") return;
  const final = input.artifacts[16]!;
  const room =
    TARGET_IMPORT_LIMIT -
    Math.max(initial.size.wireBytes, initial.size.jsonbBytes);
  final.content.text = "x".repeat(room + 1);
  const exact = await planGuestImportV2(input, fence, importExpectation);
  assert.equal(exact.status, "full");
  if (exact.status !== "full") return;
  assert.equal(
    Math.max(exact.size.wireBytes, exact.size.jsonbBytes),
    TARGET_IMPORT_LIMIT,
  );
  final.content.text += "x";
  assert.equal(
    (await planGuestImportV2(input, fence, importExpectation)).status,
    "too-large",
  );
});
