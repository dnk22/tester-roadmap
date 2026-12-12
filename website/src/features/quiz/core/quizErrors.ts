type QuizCoreErrorCode =
  | "INVALID_REQUEST"
  | "INVALID_QUESTION_POOL"
  | "INVALID_SCOPE"
  | "INVALID_ASSESSMENT"
  | "MISSING_FACTS"
  | "INSUFFICIENT_QUESTIONS"
  | "MODULE_COVERAGE_MISSING"
  | "QUESTION_CAP_EXCEEDED"
  | "INVALID_RANDOM"
  | "INVALID_TIME"
  | "INVALID_SNAPSHOT"
  | "ASSIGNMENT_EXPIRED"
  | "INVALID_ANSWERS";

export class QuizCoreError extends Error {
  readonly code: QuizCoreErrorCode;

  constructor(
    code: QuizCoreErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "QuizCoreError";
    this.code = code;
  }
}
