import type { SupabaseClient } from "@supabase/supabase-js";
import type { DataResult } from "../../../../../src/features/data-core/dataErrors.ts";
import { createRemoteLearningRepository } from "../learning/remoteLearning.ts";
import { createRemoteReviewRepository } from "../review/remoteReview.ts";
import { createRemotePracticeRepository } from "../practice/remotePractice.ts";
import {
  createRemoteArtifactsRepository,
  createRemoteBookmarksRepository,
} from "../practice/remoteCollections.ts";
import type { PendingRequest } from "./pendingContract.ts";

export type RetryDeadlineReader = {
  take(operationId: string): number | undefined;
};

export function createPendingDispatch(
  client: SupabaseClient,
  isCurrent: () => boolean,
  retryAfter: RetryDeadlineReader,
) {
  const learning = createRemoteLearningRepository(client, isCurrent);
  const review = createRemoteReviewRepository(client, isCurrent);
  const practice = createRemotePracticeRepository(client, isCurrent);
  const bookmarks = createRemoteBookmarksRepository(client, isCurrent);
  const artifacts = createRemoteArtifactsRepository(client, isCurrent);

  return async (request: PendingRequest, signal: AbortSignal) => {
    const input = { signal };
    let response: DataResult<unknown>;
    switch (request.kind) {
      case "OPEN_LESSON":
        response = await learning.openLesson(request.input, input);
        break;
      case "SUBMIT_QUIZ":
        response = await review.submitQuiz(request.input, input);
        break;
      case "OPEN_PRACTICE":
        response = await practice.openPractice(request.input, input);
        break;
      case "SUBMIT_PRACTICE":
        response = await practice.submitPractice(request.input, input);
        break;
      case "SET_BOOKMARK":
        response = await bookmarks.setBookmark(request.input, input);
        break;
      case "SAVE_ARTIFACT":
        response = await artifacts.saveArtifact(request.input, input);
        break;
      case "DELETE_ARTIFACT":
        response = await artifacts.deleteArtifact(request.input, input);
        break;
    }
    // A replay acknowledgement is success but must not overwrite newer data.
    if (response.ok) return { ok: true as const };
    const id =
      "operationId" in request.input
        ? request.input.operationId
        : request.input.attemptId;
    return {
      ...response,
      retryAfterAt:
        response.reason === "RATE_LIMITED" ? retryAfter.take(id) : undefined,
    };
  };
}
