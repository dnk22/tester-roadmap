import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "astro/zod";
import {
  contentExpectationArgs,
  type ContentExpectation,
} from "./contentExpectationV2.ts";
import type {
  LessonProgress,
  PracticeArtifact,
  PracticeProgress,
} from "./dataContracts.ts";
import { parseLessonMutation } from "./learning/lessonContract.ts";
import {
  parseArtifact,
  parsePracticeProgress,
} from "./practice/practiceContract.ts";
import { mapRemoteError } from "./remoteErrors.ts";
import {
  operationIdSchema,
  targetContentId,
  utcTimestampSchema,
} from "./review/quizContractsV2.ts";
import { targetErrorCode, type TargetDataResult } from "./sync/errorsV2.ts";
import { targetMutationSchema, type TargetMutation } from "./sync/pendingV2.ts";

type RegistryMutation = Exclude<
  TargetMutation,
  { kind: "SUBMIT_QUIZ" | "SUBMIT_PRACTICE" }
>;
const receiptSchema = z.strictObject({
  status: z.literal("ALREADY_PROCESSED"),
  operationId: operationIdSchema,
  processedAt: utcTimestampSchema,
  resultReference: operationIdSchema.nullable(),
});
const bookmarkSchema = z
  .strictObject({
    targetType: z.enum(["LESSON", "QUESTION", "PRACTICE"]),
    targetId: targetContentId,
    bookmarked: z.boolean(),
    createdAt: utcTimestampSchema.nullable(),
  })
  .refine((value) => value.bookmarked === (value.createdAt !== null));
const removedArtifactSchema = z.strictObject({
  artifactId: operationIdSchema,
  deleted: z.boolean(),
});
type RegistryReply =
  | z.infer<typeof receiptSchema>
  | LessonProgress
  | PracticeProgress
  | PracticeArtifact
  | z.infer<typeof bookmarkSchema>
  | z.infer<typeof removedArtifactSchema>;

const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const inconsistent = { ok: false, reason: "INTERNAL_ERROR" } as const;

function targetCall(mutation: RegistryMutation) {
  switch (mutation.kind) {
    case "OPEN_LESSON":
      return {
        name: "open_lesson",
        current: true,
        args: {
          p_lesson_id: mutation.input.lessonId,
          p_operation_id: mutation.input.operationId,
        },
      };
    case "OPEN_PRACTICE":
      return {
        name: "open_practice",
        current: true,
        args: {
          p_practice_id: mutation.input.practiceId,
          p_operation_id: mutation.input.operationId,
        },
      };
    case "SET_BOOKMARK":
      return {
        name: "set_bookmark",
        current: mutation.input.bookmarked,
        args: {
          p_target_type: mutation.input.targetType,
          p_target_id: mutation.input.targetId,
          p_bookmarked: mutation.input.bookmarked,
          p_operation_id: mutation.input.operationId,
        },
      };
    case "SAVE_ARTIFACT":
      return {
        name: "save_artifact",
        current: true,
        args: {
          p_operation_id: mutation.input.operationId,
          p_artifact_id: mutation.input.artifactId,
          p_practice_id: mutation.input.practiceId,
          p_artifact_type: mutation.input.artifactType,
          p_title: mutation.input.title,
          p_content: mutation.input.content,
          p_schema_version: mutation.input.schemaVersion,
        },
      };
    case "DELETE_ARTIFACT":
      return {
        name: "delete_artifact",
        current: false,
        args: {
          p_operation_id: mutation.input.operationId,
          p_artifact_id: mutation.input.artifactId,
        },
      };
  }
}

function validatedReply(
  mutation: RegistryMutation,
  raw: unknown,
): RegistryReply | undefined {
  const receipt = receiptSchema.safeParse(raw);
  if (receipt.success) {
    const reference =
      mutation.kind === "SAVE_ARTIFACT" || mutation.kind === "DELETE_ARTIFACT"
        ? mutation.input.artifactId
        : null;
    return receipt.data.operationId === mutation.input.operationId &&
      receipt.data.resultReference === reference
      ? receipt.data
      : undefined;
  }
  switch (mutation.kind) {
    case "OPEN_LESSON": {
      const result = parseLessonMutation(raw);
      return result &&
        result.status !== "ALREADY_PROCESSED" &&
        result.lessonId === mutation.input.lessonId
        ? result
        : undefined;
    }
    case "OPEN_PRACTICE": {
      const result = parsePracticeProgress(raw);
      return result?.practiceId === mutation.input.practiceId
        ? result
        : undefined;
    }
    case "SET_BOOKMARK": {
      const result = bookmarkSchema.safeParse(raw);
      return result.success &&
        result.data.targetId === mutation.input.targetId &&
        result.data.targetType === mutation.input.targetType &&
        result.data.bookmarked === mutation.input.bookmarked
        ? result.data
        : undefined;
    }
    case "SAVE_ARTIFACT": {
      const result = parseArtifact(raw);
      return result &&
        result.id === mutation.input.artifactId &&
        result.practiceId === mutation.input.practiceId &&
        result.artifactType === mutation.input.artifactType
        ? result
        : undefined;
    }
    case "DELETE_ARTIFACT": {
      const result = removedArtifactSchema.safeParse(raw);
      return result.success &&
        result.data.artifactId === mutation.input.artifactId
        ? result.data
        : undefined;
    }
  }
}

/** Reuse the existing queue envelope. Quiz/Practice submit own their separate confirmed-result adapters. */
export function createTargetRegistryMutationRpc(
  client: Pick<SupabaseClient, "schema">,
  expectation: ContentExpectation | null,
  isCurrent: () => boolean,
) {
  const api = client.schema("api");
  const expected = expectation
    ? contentExpectationArgs(expectation)
    : undefined;
  return async (
    input: unknown,
    signal?: AbortSignal,
  ): Promise<TargetDataResult<RegistryReply>> => {
    if (!isCurrent() || signal?.aborted) return cancelled;
    const parsed = targetMutationSchema.safeParse(input);
    if (
      !parsed.success ||
      parsed.data.kind === "SUBMIT_QUIZ" ||
      parsed.data.kind === "SUBMIT_PRACTICE"
    )
      return invalid;
    const mutation = parsed.data,
      route = targetCall(mutation);
    if (!expected && route.current)
      return { ok: false, reason: "CONTENT_NOT_READY" };
    const expectedArgs =
      mutation.kind === "DELETE_ARTIFACT"
        ? {}
        : (expected ?? {
            p_expected_schema_version: null,
            p_expected_content_digest: null,
          });
    const call = api.rpc(route.name, { ...route.args, ...expectedArgs });
    if (signal) call.abortSignal(signal);
    const { error, data, status } = await call;
    if (!isCurrent() || signal?.aborted) return cancelled;
    if (error)
      return {
        ok: false,
        reason:
          error.code === "P0001"
            ? targetErrorCode(error.message)
            : error.code === "22023"
              ? "VALIDATION_ERROR"
              : mapRemoteError(error, status),
      };
    const result = validatedReply(mutation, data);
    return result ? { ok: true, value: result } : inconsistent;
  };
}
