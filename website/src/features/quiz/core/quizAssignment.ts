import { quizTimestamp } from "./quizTime.ts";
import type { AssignmentInputs, QuizSnapshot } from "./quizContracts.ts";
import { QuizCoreError } from "./quizErrors.ts";
import { selectQuizQuestions } from "./quizSampling.ts";
import { createQuizRequestSchema, QUIZ_VALIDITY_MS } from "./quizSchemas.ts";

export function createQuizSnapshot(
  request: unknown,
  input: AssignmentInputs,
): QuizSnapshot {
  const parsed = createQuizRequestSchema.safeParse(request);
  if (!parsed.success)
    throw new QuizCoreError("INVALID_REQUEST", "The quiz request is invalid.", {
      cause: parsed.error,
    });
  const createdAt = quizTimestamp(input.now);
  const expiresAt = quizTimestamp(input.now + QUIZ_VALIDITY_MS);
  const { scope, mode, assessmentVersion, questions } = selectQuizQuestions(
    parsed.data,
    input,
  );
  return {
    assignment: {
      attemptId: parsed.data.attemptId,
      purpose: parsed.data.purpose,
      scope,
      mode,
      assessmentVersion,
      questions: questions.map(
        ({ id, version, lessonId, type, content, options }) => ({
          questionId: id,
          questionVersion: version,
          lessonId,
          type,
          content,
          options,
        }),
      ),
      createdAt,
      expiresAt,
    },
    grading: questions.map(
      ({ id, correctAnswers, explanation, references }) => ({
        questionId: id,
        correctAnswerIds: correctAnswers,
        explanation,
        references,
      }),
    ),
  };
}
