import type { TargetDataResult } from "../../data-core/sync/errorsV2.ts";
import type { QuizScope } from "../core/quizSchemas.ts";
import {
  questionBankPageSchema,
  type PublishedQuestion,
  type QuestionBankCursor,
} from "./questionBankContract.ts";
export type LoadQuestionBankPage = (
  scope: QuizScope,
  cursor: QuestionBankCursor | null,
  signal?: AbortSignal,
) => Promise<TargetDataResult<unknown>>;
const cancelled = { ok: false, reason: "CANCELLED" } as const;

export async function readCompleteQuestionBank<T>(
  scope: QuizScope,
  loadPage: LoadQuestionBankPage,
  project: (question: PublishedQuestion) => T,
  signal?: AbortSignal,
): Promise<TargetDataResult<T[]>> {
  const loaded: T[] = [];
  let cursor: QuestionBankCursor | null = null;
  let revision: string | undefined;
  let previous = "";
  do {
    if (signal?.aborted) return cancelled;
    const response = await loadPage(scope, cursor, signal);
    if (signal?.aborted) return cancelled;
    if (!response.ok) return response;
    const page = questionBankPageSchema.safeParse(response.value);
    if (!page.success) return { ok: false, reason: "INTERNAL_ERROR" };
    if (revision !== undefined && page.data.questionBankRevision !== revision)
      return { ok: false, reason: "CONTENT_VERSION_MISMATCH" };
    revision = page.data.questionBankRevision;
    for (const question of page.data.questions) {
      if (question.id <= previous)
        return { ok: false, reason: "INTERNAL_ERROR" };
      previous = question.id;
      loaded.push(project(question));
    }
    const next = page.data.nextCursor;
    if (
      next &&
      (page.data.questions.length === 0 ||
        next.afterId !== previous ||
        next.questionBankRevision !== revision ||
        next.scope.scopeId !== scope.scopeId ||
        next.scope.scopeType !== scope.scopeType)
    )
      return { ok: false, reason: "INTERNAL_ERROR" };
    cursor = next;
  } while (cursor);
  if (signal?.aborted) return cancelled;
  return { ok: true, value: loaded };
}
