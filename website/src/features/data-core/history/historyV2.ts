import { z } from "astro/zod";
import { isExactSelection } from "../../../utils/exactSelection.ts";
import { semanticVersionSchema } from "../../content/contentSchemas.ts";
import {
  MAX_QUIZ_QUESTIONS,
  quizModeSchema,
  quizScopeSchema,
} from "../../quiz/core/quizSchemas.ts";
import type { JsonValue } from "../dataContracts.ts";
import {
  accountQuestionSnapshotSchema,
  epochSchema,
  nonnegativeCount,
  operationIdSchema,
  questionSnapshotSchema,
  quizPurposeSchema,
  targetContentId,
  utcTimestampSchema,
  validQuizIdentity,
} from "../review/quizContractsV2.ts";

export const QUIZ_HISTORY_COUNT = 100;
export const QUIZ_HISTORY_BYTES = 16 * 1024 * 1024;
export const QUESTION_SNAPSHOT_BYTES = 16 * 1024;
export const ASSIGNMENT_BYTES = 2 * 1024 * 1024;
export const PRACTICE_HISTORY_COUNT = 50;
export const PRACTICE_RESULT_BYTES = 64 * 1024;
export const ARTIFACT_BYTES = 256 * 1024;

const textEncoder = new TextEncoder();
export function jsonBytes(value: JsonValue | object) {
  return textEncoder.encode(JSON.stringify(value)).length;
}

export function assignmentFits(value: object) {
  return jsonBytes(value) <= ASSIGNMENT_BYTES;
}

const answerShape = {
  questionId: targetContentId,
  questionVersion: semanticVersionSchema,
  position: z.number().int().min(1).max(MAX_QUIZ_QUESTIONS),
  selectedAnswerIds: z
    .array(targetContentId)
    .min(1)
    .refine((ids) => new Set(ids).size === ids.length),
  isCorrect: z.boolean(),
};

const boundedSnapshot = questionSnapshotSchema.refine(
  (snapshot) => jsonBytes(snapshot) <= QUESTION_SNAPSHOT_BYTES,
  "Question snapshot exceeds 16 KiB.",
);
const completeAnswer = z.strictObject({
  ...answerShape,
  questionSnapshot: boundedSnapshot,
});
const compactAnswer = z.strictObject({
  ...answerShape,
  questionSnapshot: boundedSnapshot.nullable(),
});
const boundedAccountSnapshot = accountQuestionSnapshotSchema.refine(
  (snapshot) => jsonBytes(snapshot) <= QUESTION_SNAPSHOT_BYTES,
  "Question snapshot exceeds 16 KiB.",
);
const completeAccountAnswer = z.strictObject({
  ...answerShape,
  questionSnapshot: boundedAccountSnapshot,
});
const compactAccountAnswer = z.strictObject({
  ...answerShape,
  questionSnapshot: boundedAccountSnapshot.nullable(),
});
function originalsMatchVersion(row: {
  answers: {
    questionVersion: number;
    questionSnapshot: z.infer<typeof boundedAccountSnapshot> | null;
  }[];
}) {
  return row.answers.every(
    ({ questionVersion, questionSnapshot }) =>
      !questionSnapshot?.translations ||
      questionSnapshot.translations.en.translatedFromVersion ===
        questionVersion,
  );
}

const attemptShape = {
  id: operationIdSchema,
  purpose: quizPurposeSchema,
  scopeType: z.enum(["GLOBAL", "DOMAIN", "MODULE", "LESSON"]),
  scopeId: targetContentId,
  quizMode: quizModeSchema,
  assessmentVersion: semanticVersionSchema.nullable(),
  totalQuestions: z.number().int().min(1).max(MAX_QUIZ_QUESTIONS),
  correctAnswers: nonnegativeCount,
  incorrectAnswers: nonnegativeCount,
};

type AttemptFacts = z.infer<z.ZodObject<typeof attemptShape>> & {
  answers: z.infer<typeof compactAnswer>[];
};

function validAttempt(row: AttemptFacts) {
  const scope = quizScopeSchema.safeParse({
    scopeType: row.scopeType,
    scopeId: row.scopeId,
  });
  return (
    scope.success &&
    validQuizIdentity({
      purpose: row.purpose,
      scope: scope.data,
      mode: row.quizMode,
      assessmentVersion: row.assessmentVersion,
    }) &&
    row.answers.length === row.totalQuestions &&
    row.correctAnswers + row.incorrectAnswers === row.totalQuestions &&
    row.answers.filter((answer) => answer.isCorrect).length ===
      row.correctAnswers &&
    new Set(row.answers.map((answer) => answer.questionId)).size ===
      row.answers.length &&
    row.answers.every((answer, index) => {
      if (answer.position !== index + 1) return false;
      const snapshot = answer.questionSnapshot;
      if (!snapshot) return true;
      const known = new Set(snapshot.options.map((option) => option.id));
      return (
        (snapshot.type !== "SINGLE_CHOICE" ||
          answer.selectedAnswerIds.length === 1) &&
        answer.selectedAnswerIds.every((id) => known.has(id)) &&
        answer.isCorrect ===
          isExactSelection(snapshot.correctAnswerIds, answer.selectedAnswerIds)
      );
    })
  );
}

export const guestQuizRowSchema = z
  .strictObject({
    ...attemptShape,
    startedAt: epochSchema,
    submittedAt: epochSchema,
    answers: z.array(completeAnswer).min(1).max(MAX_QUIZ_QUESTIONS),
  })
  .refine(validAttempt, "Invalid order, scope or assessment counts.")
  .refine(
    (row) => row.startedAt <= row.submittedAt,
    "Submission precedes attempt.",
  );
export type GuestQuizRowV2 = z.infer<typeof guestQuizRowSchema>;

export const authenticatedQuizResultHistorySchema = z
  .strictObject({
    ...attemptShape,
    startedAt: utcTimestampSchema,
    submittedAt: utcTimestampSchema,
    answers: z.array(completeAccountAnswer).min(1).max(MAX_QUIZ_QUESTIONS),
  })
  .refine(validAttempt, "Invalid order, scope or assessment counts.")
  .refine(
    originalsMatchVersion,
    "Original EN must match the saved question version.",
  )
  .refine(
    (row) => Date.parse(row.startedAt) <= Date.parse(row.submittedAt),
    "Submission precedes attempt.",
  );

export const accountQuizHistorySchema = z
  .strictObject({
    ...attemptShape,
    startedAt: utcTimestampSchema,
    submittedAt: utcTimestampSchema,
    answers: z.array(compactAccountAnswer).min(1).max(MAX_QUIZ_QUESTIONS),
  })
  .refine(validAttempt, "Invalid order, scope or assessment counts.")
  .refine(
    originalsMatchVersion,
    "Original EN must match the saved question version.",
  )
  .refine(
    (row) => Date.parse(row.startedAt) <= Date.parse(row.submittedAt),
    "Submission precedes attempt.",
  );
export type AccountQuizHistoryV2 = z.infer<typeof accountQuizHistorySchema>;

type Retained = { id: string; submittedAt: number };
export function byOldestAttempt(a: Retained, b: Retained) {
  return (
    a.submittedAt - b.submittedAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );
}
export function quizPrunePlan(attempts: readonly GuestQuizRowV2[]) {
  const ordered = attempts.toSorted(byOldestAttempt);
  const sizes = ordered.map(jsonBytes);
  // Count the serialized array delimiters as well as the retained row payloads.
  let used =
    sizes.reduce((sum, size) => sum + size, 2) +
    Math.max(ordered.length - 1, 0);
  let remove = 0;
  while (
    ordered.length - remove > QUIZ_HISTORY_COUNT ||
    used > QUIZ_HISTORY_BYTES
  ) {
    used -= sizes[remove]! + (remove + 1 < ordered.length ? 1 : 0);
    remove++;
  }
  return {
    removeIds: ordered.slice(0, remove).map(({ id }) => id),
    retainedBytes: used,
  };
}
export function practicePrunePlan(attempts: readonly Retained[]) {
  return attempts
    .toSorted(byOldestAttempt)
    .slice(0, Math.max(attempts.length - PRACTICE_HISTORY_COUNT, 0))
    .map(({ id }) => id);
}
