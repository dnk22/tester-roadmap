// V1 store declaration is kept only to start/upgrade the same IndexedDB.
export const DATA_DATABASE_NAME = "testerlab-data";

export const DATA_DATABASE_STORES_V1 = Object.freeze({
  guestLessonProgress: "lessonId, status, lastAccessedAt",
  guestQuestionProgress: "questionId, lastResult",
  guestQuizAttempts: "id, [submittedAt+id], [scopeType+scopeId+submittedAt+id]",
  guestPracticeProgress: "practiceId, completionStatus",
  guestPracticeAttempts: "id, [submittedAt+id], [practiceId+submittedAt+id]",
  guestArtifacts: "id, practiceId, [updatedAt+id]",
  guestBookmarks: "[targetType+targetId], [createdAt+targetType+targetId]",
  guestActivityDaily: "activityDate",
  guestOperationReceipts: "operationId, processedAt",
  accountCache: "[userId+cacheKey], userId, expiresAt",
  pendingOperations:
    "operationId, [userId+createdAt], [userId+status], nextRetryAt",
  quizDrafts: "[ownerKey+draftKey], ownerKey, updatedAt",
  practiceDrafts: "[ownerKey+practiceId], ownerKey, updatedAt",
  metadata: "key",
  legacyMigrationEvidence: "eventId, kind, contentId",
});
