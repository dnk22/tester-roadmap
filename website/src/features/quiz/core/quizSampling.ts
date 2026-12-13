import type {
  AssignmentInputs,
  QuestionFacts,
  QuizCurriculum,
} from "./quizContracts.ts";
import { QuizCoreError } from "./quizErrors.ts";
import {
  LESSON_DEFAULT_COUNT,
  MAX_QUIZ_QUESTIONS,
  MODULE_DEFAULT_COUNT,
  designatedAssessmentSchema,
  questionPoolSchema,
  type CreateQuizRequest,
  type QuizQuestion,
  type QuizScope,
} from "./quizSchemas.ts";

function requirePublishedScope(registry: QuizCurriculum, scope: QuizScope) {
  const { scopeType, scopeId } = scope;
  if (
    (scopeType === "LESSON" && !registry.resolveLesson(scopeId)) ||
    (scopeType === "MODULE" && !registry.resolveModule(scopeId)) ||
    (scopeType === "DOMAIN" && !registry.resolveDomain(scopeId))
  ) {
    throw new QuizCoreError(
      "INVALID_SCOPE",
      "The quiz scope is not published: " + scopeId,
    );
  }
}

function publishedPool(
  registry: QuizCurriculum,
  scope: QuizScope,
  pool: readonly QuizQuestion[],
) {
  return pool.filter((question) => {
    if (question.status !== "published") return false;
    const lesson = registry.resolveLesson(question.lessonId);
    if (!lesson) return false;
    switch (scope.scopeType) {
      case "GLOBAL":
        return true;
      case "LESSON":
        return question.lessonId === scope.scopeId;
      case "MODULE":
        return lesson.entry.moduleId === scope.scopeId;
      case "DOMAIN":
        return (
          registry.resolveModule(lesson.entry.moduleId)?.entry.domainId ===
          scope.scopeId
        );
    }
  });
}

function sample<T>(pool: readonly T[], count: number, random: () => number) {
  if (pool.length < count) {
    throw new QuizCoreError(
      "INSUFFICIENT_QUESTIONS",
      "The eligible question pool cannot meet the requested count.",
    );
  }
  const remaining = [...pool];
  for (let index = 0; index < count; index++) {
    const draw = random();
    if (!Number.isFinite(draw) || draw < 0 || draw >= 1) {
      throw new QuizCoreError(
        "INVALID_RANDOM",
        "Random values must be in [0, 1).",
      );
    }
    const chosen = index + Math.floor(draw * (remaining.length - index));
    // Both indexes are bounded by the remaining pool.
    const from = remaining[index];
    const to = remaining[chosen];
    if (!from || !to)
      throw new QuizCoreError(
        "INVALID_QUESTION_POOL",
        "Missing question while sampling.",
      );
    remaining[index] = to;
    remaining[chosen] = from;
  }
  return remaining.slice(0, count);
}

function sampleModule<T extends { id: string; lessonId: string }>(
  pool: readonly T[],
  lessonIds: readonly string[],
  count: number,
  random: () => number,
) {
  const effectiveCount = Math.max(count, lessonIds.length);
  if (effectiveCount > MAX_QUIZ_QUESTIONS) {
    throw new QuizCoreError(
      "QUESTION_CAP_EXCEEDED",
      "Chapter coverage exceeds the assignment cap.",
    );
  }
  if (lessonIds.length === 0)
    throw new QuizCoreError(
      "MODULE_COVERAGE_MISSING",
      "Chapter quiz requires published lessons.",
    );

  const questionsByLesson = new Map<string, T[]>();
  for (const question of pool) {
    const bucket = questionsByLesson.get(question.lessonId);
    if (bucket) bucket.push(question);
    else questionsByLesson.set(question.lessonId, [question]);
  }

  const coverage = lessonIds.flatMap((lessonId) => {
    const bucket = questionsByLesson.get(lessonId);
    if (!bucket)
      throw new QuizCoreError(
        "MODULE_COVERAGE_MISSING",
        "No eligible question for published lesson: " + lessonId,
      );
    return sample(bucket, 1, random);
  });
  const selected = new Set(coverage.map(({ id }) => id));
  const extras = pool.filter(({ id }) => !selected.has(id));
  return [
    ...coverage,
    ...sample(extras, effectiveCount - coverage.length, random),
  ];
}

type CustomQuizRequest = Extract<CreateQuizRequest, { purpose: "CUSTOM_QUIZ" }>;
export function filterQuizMode<T extends { id: string }>(
  pool: readonly T[],
  mode: CustomQuizRequest["mode"],
  facts?: ReadonlyMap<string, QuestionFacts>,
) {
  if (mode === "ALL" || mode === "RANDOM") return pool;
  if (!facts)
    throw new QuizCoreError(
      "MISSING_FACTS",
      "This quiz mode requires supplied question facts.",
    );
  return pool.filter(({ id }) => {
    const fact = facts.get(id);
    if (mode === "UNANSWERED") return fact?.lastResult === undefined;
    if (mode === "INCORRECT") return fact?.lastResult === "INCORRECT";
    return fact?.bookmarked === true;
  });
}

/**
 * Target (QP06) parity: the caller supplies the complete eligible scope from
 * one bank revision. ALL over the cap is one disclosed attempt, not a batch or
 * a guarantee of coverage across attempts. The integrated Stage A fixtures
 * retain their pre-target cap error until their owning mode is replaced.
 */
export function selectTargetCustomQuizQuestions<T extends { id: string }>(
  request: Pick<CustomQuizRequest, "mode" | "count">,
  eligible: readonly T[],
  random: () => number,
  facts?: ReadonlyMap<string, QuestionFacts>,
) {
  if (new Set(eligible.map(({ id }) => id)).size !== eligible.length)
    throw new QuizCoreError(
      "INVALID_QUESTION_POOL",
      "Expected unique eligible question IDs.",
    );
  const matching = filterQuizMode(eligible, request.mode, facts);
  if (request.count !== "ALL") return sample(matching, request.count, random);
  if (matching.length === 0)
    throw new QuizCoreError(
      "INSUFFICIENT_QUESTIONS",
      "No questions match the requested scope and mode.",
    );
  return matching.length > MAX_QUIZ_QUESTIONS
    ? sample(matching, MAX_QUIZ_QUESTIONS, random)
    : matching;
}

export function selectTargetDesignatedQuizQuestions<
  T extends { id: string; lessonId: string },
>(
  eligible: readonly T[],
  definition: { purpose: "LESSON_QUIZ" | "MODULE_QUIZ"; count?: number },
  random: () => number,
  publishedLessonIds: readonly string[] = [],
) {
  if (definition.purpose === "LESSON_QUIZ")
    return sample(eligible, definition.count ?? LESSON_DEFAULT_COUNT, random);
  return sampleModule(
    eligible,
    publishedLessonIds,
    definition.count ?? MODULE_DEFAULT_COUNT,
    random,
  );
}

function selectCustom(
  request: CustomQuizRequest,
  pool: readonly QuizQuestion[],
  input: AssignmentInputs,
) {
  const matching = filterQuizMode(pool, request.mode, input.facts);
  if (request.count === "ALL") {
    if (matching.length > MAX_QUIZ_QUESTIONS)
      throw new QuizCoreError(
        "QUESTION_CAP_EXCEEDED",
        "All exceeds the assignment cap; batching is not implemented.",
      );
    if (matching.length === 0)
      throw new QuizCoreError(
        "INSUFFICIENT_QUESTIONS",
        "No questions match the requested scope and mode.",
      );
    return matching;
  }
  return sample(matching, request.count, input.random);
}

export function selectQuizQuestions(
  request: CreateQuizRequest,
  input: AssignmentInputs,
) {
  const { registry, random } = input;
  const scope: QuizScope =
    request.purpose === "CUSTOM_QUIZ"
      ? request.scope
      : request.purpose === "LESSON_QUIZ"
        ? { scopeType: "LESSON", scopeId: request.lessonId }
        : { scopeType: "MODULE", scopeId: request.moduleId };
  requirePublishedScope(registry, scope);
  const bank = questionPoolSchema.safeParse(input.questions);
  if (!bank.success)
    throw new QuizCoreError(
      "INVALID_QUESTION_POOL",
      "The question pool is invalid.",
      { cause: bank.error },
    );
  const pool = publishedPool(registry, scope, bank.data);
  if (request.purpose === "CUSTOM_QUIZ") {
    return {
      scope,
      mode: request.mode,
      assessmentVersion: null,
      questions: selectCustom(request, pool, input),
    };
  }

  const definition = designatedAssessmentSchema.safeParse(input.assessment);
  if (!definition.success)
    throw new QuizCoreError(
      "INVALID_ASSESSMENT",
      "A valid designated assessment is required.",
      { cause: definition.error },
    );
  const assessment = definition.data;
  if (
    assessment.purpose === "LESSON_QUIZ" &&
    request.purpose === "LESSON_QUIZ" &&
    assessment.lessonId === request.lessonId
  ) {
    return {
      scope,
      mode: "RANDOM" as const,
      assessmentVersion: assessment.version,
      questions: sample(pool, assessment.count ?? LESSON_DEFAULT_COUNT, random),
    };
  }
  if (
    assessment.purpose === "MODULE_QUIZ" &&
    request.purpose === "MODULE_QUIZ" &&
    assessment.moduleId === request.moduleId
  ) {
    const lessonIds = registry
      .listLessons(request.moduleId)
      .map(({ entry }) => entry.id);
    return {
      scope,
      mode: "RANDOM" as const,
      assessmentVersion: assessment.version,
      questions: sampleModule(
        pool,
        lessonIds,
        assessment.count ?? MODULE_DEFAULT_COUNT,
        random,
      ),
    };
  }
  throw new QuizCoreError(
    "INVALID_ASSESSMENT",
    "The designated assessment does not match this quiz scope.",
  );
}
