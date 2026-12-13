import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "astro/zod";
import type { Dexie, Transaction } from "dexie";
import { jsonBytes } from "../history/historyV2.ts";
import { learningStorageError } from "../learning/localLearning.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import {
  operationIdSchema,
  utcTimestampSchema,
} from "../review/quizContractsV2.ts";
import type { TargetDataResult } from "../sync/errorsV2.ts";
import {
  DEFAULT_DATA_REQUEST_TIMEOUT_MS,
  withDataRequestDeadline,
} from "../sync/requestDeadlineV2.ts";
import {
  guestCaptureV2Schema,
  serverJsonbBytes,
  TARGET_IMPORT_LIMIT,
  type GuestCaptureV2,
  type prepareGuestImportArgsV2,
} from "./guestImportV2.ts";

type PreparedImport = NonNullable<
  Awaited<ReturnType<typeof prepareGuestImportArgsV2>>
>;
const stores = {
  lessonProgress: "guestLessonProgress",
  questionProgress: "guestQuestionProgress",
  quizAttempts: "guestQuizAttempts",
  moduleQuizPasses: "guestModuleQuizPasses",
  practiceProgress: "guestPracticeProgress",
  practiceAttempts: "guestPracticeAttempts",
  bookmarks: "guestBookmarks",
  artifacts: "guestArtifacts",
  dailyActivity: "guestActivityDaily",
} as const;

const cancelled = { ok: false, reason: "CANCELLED" } as const;

export async function readTargetGuestBusinessDataV2(
  tx: Transaction,
  fence: TargetOwnerFence,
): Promise<TargetDataResult<GuestCaptureV2>> {
  if (!fence.isCurrent()) return cancelled;
  if (!fence.ownerKey.startsWith("guest:"))
    return { ok: false, reason: "VALIDATION_ERROR" };
  await assertTargetOwner(tx, fence);
  const rows = await Promise.all(
    Object.entries(stores).map(async ([field, store]) => [
      field,
      await tx.table(store).toArray(),
    ]),
  );
  await assertTargetOwner(tx, fence);
  const captured = guestCaptureV2Schema.safeParse(Object.fromEntries(rows));
  return captured.success
    ? { ok: true, value: captured.data }
    : { ok: false, reason: "VALIDATION_ERROR" };
}

export async function captureGuestBusinessDataV2(
  db: Dexie,
  fence: TargetOwnerFence,
): Promise<TargetDataResult<GuestCaptureV2>> {
  try {
    const captured = await db.transaction(
      "r",
      ["metadata", ...Object.values(stores)],
      (tx) => readTargetGuestBusinessDataV2(tx, fence),
    );
    return fence.isCurrent() ? captured : cancelled;
  } catch (error) {
    return fence.isCurrent()
      ? { ok: false, reason: learningStorageError(error) }
      : cancelled;
  }
}

const replySchema = z.discriminatedUnion("status", [
  z.strictObject({
    status: z.literal("IMPORTED"),
    importId: operationIdSchema,
    importedAt: utcTimestampSchema,
  }),
  z.strictObject({
    status: z.literal("FAILED"),
    importId: operationIdSchema,
    errorCode: z.enum(["VALIDATION_ERROR", "IMPORT_NOT_ALLOWED"]),
  }),
]);

type ImportOutcome = z.infer<typeof replySchema> | { status: "UNKNOWN" };

/** Allocate one instance for one actual registration transition, never for the pending queue. */
export function createOneShotGuestImportV2(
  client: Pick<SupabaseClient, "schema">,
  timeout = DEFAULT_DATA_REQUEST_TIMEOUT_MS,
) {
  const api = client.schema("api");
  let sent = false;
  const unknown = { status: "UNKNOWN" } as const;
  return async (
    prepared: PreparedImport,
    isCurrent: () => boolean,
  ): Promise<ImportOutcome> => {
    if (sent || !isCurrent() || !Number.isSafeInteger(timeout) || timeout < 1)
      return unknown;
    try {
      if (
        jsonBytes(prepared) > TARGET_IMPORT_LIMIT ||
        serverJsonbBytes(prepared.p_data) > TARGET_IMPORT_LIMIT
      )
        return unknown;
      sent = true;
      const response = await withDataRequestDeadline(async (signal) => {
        const { data, error } = await api
          .rpc("import_guest_data", prepared)
          .abortSignal(signal);
        if (error) return null;
        const match = replySchema.safeParse(data);
        return match.success && match.data.importId === prepared.p_import_id
          ? match.data
          : null;
      }, timeout);
      return isCurrent() && response && "status" in response
        ? response
        : unknown;
    } catch {
      return unknown;
    }
  };
}
