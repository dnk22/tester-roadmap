import type {
  LessonProgress,
  MutationResult,
} from "../../../../../src/features/data-core/dataContracts.ts";
import type { DataResult } from "../../../../../src/features/data-core/dataErrors.ts";
import type { LearningRepository } from "../repositories.ts";
import { isContentId } from "../../../../../src/features/data-core/learning/lessonContract.ts";

type LessonOpenRequest = Parameters<LearningRepository["openLesson"]>[0];

// One instance for a resolved owner in the current document. Only the actual
// lesson surface calls opened(); link rendering, lists and prefetch never do.
export function createLessonOpenLifecycle<T = MutationResult<LessonProgress>>(
  repository: {
    openLesson(request: LessonOpenRequest): Promise<DataResult<T>>;
  },
  newId = () => crypto.randomUUID(),
) {
  const opened = new Map<string, Promise<DataResult<T>>>();
  return {
    opened(lessonId: string): Promise<DataResult<T>> {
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
