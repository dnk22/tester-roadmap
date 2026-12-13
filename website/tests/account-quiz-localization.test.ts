import assert from "node:assert/strict";
import test from "node:test";
import {
  accountQuizHistorySchema,
  guestQuizRowSchema,
} from "../src/features/data-core/history/historyV2.ts";
import { accountQuizAssignmentSchema } from "../src/features/data-core/review/quizContractsV2.ts";

import { selectTargetCustomQuizQuestions } from "../src/features/quiz/core/quizSampling.ts";

test("target ALL caps one disclosed attempt after owner-fact filtering, without replacement", () => {
  const eligible = Array.from({ length: 205 }, (_, index) => ({
    id: `q-${index}`,
  }));
  const facts = new Map(
    eligible.slice(2).map(({ id }) => [id, { bookmarked: true }]),
  );
  const selected = selectTargetCustomQuizQuestions(
    { mode: "BOOKMARKED", count: "ALL" },
    eligible,
    () => 0.37,
    facts,
  );
  assert.equal(selected.length, 200);
  assert.equal(new Set(selected.map(({ id }) => id)).size, 200);
  assert.ok(selected.every(({ id }) => facts.has(id)));
  assert.deepEqual(
    selectTargetCustomQuizQuestions(
      { mode: "ALL", count: "ALL" },
      eligible.slice(0, 2),
      () => 0,
    ),
    eligible.slice(0, 2),
  );
  const first = eligible[0];
  assert.ok(first);
  assert.throws(() =>
    selectTargetCustomQuizQuestions(
      { mode: "ALL", count: "ALL" },
      [first, first],
      () => 0,
    ),
  );
});
const id = "00000000-0000-4000-8000-000000040301";
const createdAt = "2026-12-10T00:00:00.000Z";
const question = {
  questionId: "fixture-question",
  questionVersion: 2,
  lessonId: "fixture-lesson",
  type: "SINGLE_CHOICE",
  content: "  **VI**\n",
  options: [
    { id: "a", content: "Có" },
    { id: "b", content: "Không" },
  ],
  translations: {
    en: {
      translatedFromVersion: 2,
      content: "EN",
      options: [
        { id: "a", content: "Yes" },
        { id: "b", content: "No" },
      ],
    },
  },
};
const assignment = {
  attemptId: id,
  purpose: "LESSON_QUIZ",
  scope: { scopeType: "LESSON", scopeId: "fixture-lesson" },
  mode: "RANDOM",
  assessmentVersion: 1,
  questions: [question],
  createdAt,
  expiresAt: "2026-12-17T00:00:00.000Z",
};

test("fixed Account presentation keeps original Markdown and both presentation variants but no key", () => {
  assert.deepEqual(accountQuizAssignmentSchema.parse(assignment), assignment);
  const en = question.translations.en;
  for (const translated of [
    { ...en, translatedFromVersion: 1 },
    { ...en, options: [...en.options].reverse() },
    { ...en, options: [{ id: "other", content: "Other" }, en.options[1]] },
    { ...en, explanation: "not allowed in presentation" },
  ]) {
    assert.equal(
      accountQuizAssignmentSchema.safeParse({
        ...assignment,
        questions: [{ ...question, translations: { en: translated } }],
      }).success,
      false,
    );
  }
});

test("Account retains original bilingual detail; Guest and compact detail do not invent variants", () => {
  const { questionId, questionVersion, ...text } = question;
  const answer = {
    questionId,
    questionVersion,
    position: 1,
    selectedAnswerIds: ["a"],
    isCorrect: true,
    questionSnapshot: {
      ...text,
      locale: "vi",
      correctAnswerIds: ["a"],
      explanation: "VI feedback",
      translations: {
        en: { ...text.translations.en, explanation: "EN feedback" },
      },
    },
  };
  const attempt = {
    id,
    purpose: "LESSON_QUIZ",
    scopeType: "LESSON",
    scopeId: "fixture-lesson",
    quizMode: "RANDOM",
    assessmentVersion: 1,
    totalQuestions: 1,
    correctAnswers: 1,
    incorrectAnswers: 0,
    startedAt: createdAt,
    submittedAt: createdAt,
    answers: [answer],
  };
  assert.deepEqual(accountQuizHistorySchema.parse(attempt), attempt);
  assert.equal(
    accountQuizHistorySchema.safeParse({
      ...attempt,
      correctAnswers: 0,
      incorrectAnswers: 1,
      answers: [{ ...answer, isCorrect: false }],
    }).success,
    false,
  );
  assert.equal(
    accountQuizHistorySchema.safeParse({
      ...attempt,
      answers: [
        {
          ...answer,
          questionSnapshot: {
            ...answer.questionSnapshot,
            translations: {
              en: {
                ...answer.questionSnapshot.translations.en,
                options: [
                  ...answer.questionSnapshot.translations.en.options,
                ].reverse(),
              },
            },
          },
        },
      ],
    }).success,
    false,
  );
  assert.equal(
    accountQuizHistorySchema.safeParse({
      ...attempt,
      answers: [{ ...answer, questionVersion: 3 }],
    }).success,
    false,
  );
  assert.equal(
    accountQuizHistorySchema.safeParse({
      ...attempt,
      answers: [{ ...answer, questionSnapshot: null }],
    }).success,
    true,
  );
  assert.equal(
    guestQuizRowSchema.safeParse({
      ...attempt,
      startedAt: Date.parse(createdAt),
      submittedAt: Date.parse(createdAt),
    }).success,
    false,
  );
});
