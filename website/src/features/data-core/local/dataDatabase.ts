import Dexie, { type EntityTable, type Table } from "dexie";
import type {
  Bookmark,
  DailyActivity,
  JsonObject,
  JsonValue,
  LessonProgress,
  OperationType,
  PracticeArtifact,
  PracticeAttemptDetail,
  PracticeProgress,
  QuestionProgress,
  QuizAttemptDetail,
  QuizMode,
  Scope,
} from "../dataContracts.ts";

export const DATA_DATABASE_NAME = "testerlab-data";
export const DATA_DATABASE_VERSION = 1;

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

// The physical keys below match the v1.2 contract. String DTO timestamps map
// to epoch milliseconds only in local records, not in remote page cursors.
type EpochFields<T, K extends keyof T> = Omit<T, K> & {
  [P in K]: null extends T[P] ? number | null : number;
};

export type LessonRow = EpochFields<
  LessonProgress,
  "startedAt" | "completedAt" | "lastAccessedAt" | "updatedAt"
>;
export type QuestionRow = EpochFields<
  QuestionProgress,
  "firstAnsweredAt" | "lastAnsweredAt" | "updatedAt"
>;
type QuizAttemptRow = EpochFields<
  QuizAttemptDetail,
  "startedAt" | "submittedAt"
>;
export type PracticeRow = EpochFields<
  PracticeProgress,
  "startedAt" | "completedAt" | "lastAttemptedAt" | "updatedAt"
>;
export type PracticeAttemptRow = EpochFields<
  PracticeAttemptDetail,
  "startedAt" | "submittedAt"
>;
export type ArtifactRow = EpochFields<
  PracticeArtifact,
  "createdAt" | "updatedAt"
>;
export type BookmarkRow = EpochFields<Bookmark, "createdAt">;
type OwnerKey = `guest:${string}` | `account:${string}`;

type ReceiptRow = {
  operationId: string;
  operationType: OperationType;
  payloadHash: string;
  resultReference: string | null;
  processedAt: number;
};
type AccountCacheRow = {
  userId: string;
  cacheKey: string;
  data: JsonObject;
  schemaVersion: number;
  updatedAt: number;
  expiresAt: number;
};
export type PendingOperationRow = {
  operationId: string;
  userId: string;
  operationType: OperationType;
  payload: JsonObject;
  schemaVersion: number;
  status: "PENDING" | "SYNCING" | "FAILED";
  retryCount: number;
  createdAt: number;
  updatedAt: number;
  nextRetryAt: number | null;
  lastErrorCode: string | null;
};
type QuizDraftRow = Scope & {
  ownerKey: OwnerKey;
  draftKey: string;
  attemptId: string;
  quizMode: QuizMode;
  assessmentVersion: string;
  questionIds: string[];
  answers: Record<string, string[]>;
  currentQuestionIndex: number;
  startedAt: number;
  updatedAt: number;
};
type PracticeDraftRow = {
  ownerKey: OwnerKey;
  practiceId: string;
  practiceVersion: string;
  engineKey: string;
  draftSchemaVersion: number;
  data: JsonObject;
  startedAt: number;
  updatedAt: number;
};
type MetadataRow = { key: string; value: JsonValue };
export type LegacyEvidenceRow = {
  eventId: string;
  kind: string;
  contentId: string;
  at: number;
  reason: string;
  legacyPayload: JsonObject;
};

export class UserDataDatabase extends Dexie {
  declare guestLessonProgress: EntityTable<LessonRow, "lessonId">;
  declare guestQuestionProgress: EntityTable<QuestionRow, "questionId">;
  declare guestQuizAttempts: EntityTable<QuizAttemptRow, "id">;
  declare guestPracticeProgress: EntityTable<PracticeRow, "practiceId">;
  declare guestPracticeAttempts: EntityTable<PracticeAttemptRow, "id">;
  declare guestArtifacts: EntityTable<ArtifactRow, "id">;
  declare guestBookmarks: Table<BookmarkRow, [Bookmark["targetType"], string]>;
  declare guestActivityDaily: EntityTable<DailyActivity, "activityDate">;
  declare guestOperationReceipts: EntityTable<ReceiptRow, "operationId">;
  declare accountCache: Table<AccountCacheRow, [string, string]>;
  declare pendingOperations: EntityTable<PendingOperationRow, "operationId">;
  declare quizDrafts: Table<QuizDraftRow, [OwnerKey, string]>;
  declare practiceDrafts: Table<PracticeDraftRow, [OwnerKey, string]>;
  declare metadata: EntityTable<MetadataRow, "key">;
  declare legacyMigrationEvidence: EntityTable<LegacyEvidenceRow, "eventId">;

  constructor() {
    super(DATA_DATABASE_NAME);
    this.version(DATA_DATABASE_VERSION).stores(DATA_DATABASE_STORES_V1);
    // Dexie can accept a newer physical IndexedDB schema after a reconnect.
    // Refuse it before v1 repositories can transact; no v2 is registered here.
    this.on(
      "ready",
      () => {
        if (this.backendDB().version !== DATA_DATABASE_VERSION * 10)
          throw new Error(
            "Unsupported testerlab-data version for the active v1 runtime.",
          );
      },
      true,
    );
  }
}

let browserDatabase: UserDataDatabase | undefined;

export function getUserDataDatabase(): UserDataDatabase | undefined {
  if (typeof window === "undefined") return undefined;
  if (browserDatabase) return browserDatabase;
  const db = new UserDataDatabase();
  db.on("versionchange", () => {
    db.close();
    if (browserDatabase === db) browserDatabase = undefined;
  });
  browserDatabase = db;
  return db;
}
