import type { LessonProgress, MutationResult } from "../dataContracts.ts";
import type { DataResult } from "../dataErrors.ts";
import type { LearningRepository } from "../repositories.ts";
import { isContentId } from "./lessonContract.ts";

type OpenResult = DataResult<MutationResult<LessonProgress>>;

// One instance for a resolved owner in the current document. Only the actual
// lesson surface calls opened(); link rendering, lists and prefetch never do.
export function createLessonOpenLifecycle(
  repository: Pick<LearningRepository, "openLesson">,
  newId = () => crypto.randomUUID(),
) {
  const opened = new Map<string, Promise<OpenResult>>();
  return {
    opened(lessonId: string): Promise<OpenResult> {
      if (!isContentId(lessonId))
        return Promise.resolve({ ok: false, reason: "VALIDATION_ERROR" });
      let operation = opened.get(lessonId);
      if (!operation) {
        const operationId = newId();
        operation = repository.openLesson({ lessonId, operationId });
        opened.set(lessonId, operation);
      }
      return operation;
    },
  };
}
