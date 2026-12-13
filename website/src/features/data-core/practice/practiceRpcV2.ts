import type { SupabaseClient } from "@supabase/supabase-js";
import { isExactSelection } from "../../../utils/exactSelection.ts";
import type { PracticeResultSummary } from "../../practice/core/practiceAssessmentV2.ts";
import {
  practiceSubmissionSchema,
  type PracticeSubmission,
} from "../../practice/core/practiceSchemas.ts";
import {
  contentExpectationArgs,
  type ContentExpectation,
} from "../contentExpectationV2.ts";
import { jsonBytes, PRACTICE_RESULT_BYTES } from "../history/historyV2.ts";
import { mapRemoteError } from "../remoteErrors.ts";
import { operationIdSchema } from "../review/quizContractsV2.ts";
import { targetErrorCode, type TargetDataResult } from "../sync/errorsV2.ts";
import {
  canonicalPracticeUtc,
  practiceRpcResultSchema,
  targetPracticeDetailSchema,
} from "./practiceRpcContractsV2.ts";

const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const cancelled = { ok: false, reason: "CANCELLED" } as const;
const responseError = { ok: false, reason: "INTERNAL_ERROR" } as const;

function submittedSummaryMatches(
  submission: PracticeSubmission["submission"],
  summary: PracticeResultSummary,
) {
  switch (summary.componentKey) {
    case "system-observation":
      return (
        Array.isArray(submission.observed) &&
        submission.observed.every((value) => typeof value === "string") &&
        isExactSelection(submission.observed, summary.observed)
      );
    case "boundary-values": {
      const selected = submission.values;
      return (
        Array.isArray(selected) &&
        selected.length === summary.selected.length &&
        new Set(selected).size === summary.selected.length &&
        summary.selected.every((value) => selected.includes(value))
      );
    }
    case "registration-report":
      return (
        "scenario" in submission &&
        "report" in submission &&
        "acknowledged" in submission
      );
  }
}

/** Inactive target API client. Server authority is independent of Guest assessment. */
export function createTargetPracticeRpc(
  client: Pick<SupabaseClient, "schema">,
) {
  const api = client.schema("api");
  async function request(
    name: string,
    params: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<TargetDataResult<unknown>> {
    if (signal?.aborted) return cancelled;
    const call = api.rpc(name, params);
    if (signal) call.abortSignal(signal);
    const { data, error, status } = await call;
    if (signal?.aborted) return cancelled;
    if (!error) return { ok: true, value: data };
    return {
      ok: false,
      reason:
        error.code === "22023"
          ? "VALIDATION_ERROR"
          : error.code === "P0001"
            ? targetErrorCode(error.message)
            : mapRemoteError(error, status),
    };
  }

  return {
    async submit(
      input: unknown,
      expected: ContentExpectation,
      signal?: AbortSignal,
    ) {
      const body = practiceSubmissionSchema.safeParse(input);
      const args = contentExpectationArgs(expected);
      if (
        !args ||
        !body.success ||
        jsonBytes(body.data.submission) > PRACTICE_RESULT_BYTES
      )
        return invalid;
      const submission = body.data;
      const response = await request(
        "submit_practice",
        {
          p_attempt_id: submission.attemptId,
          p_practice_id: submission.practiceId,
          p_practice_version: submission.practiceVersion,
          p_engine_version: submission.engineVersion,
          p_started_at: submission.startedAt,
          p_submission: submission.submission,
          ...args,
        },
        signal,
      );
      if (!response.ok) return response;
      const parsed = practiceRpcResultSchema.safeParse(response.value);
      if (!parsed.success) return responseError;
      const result = parsed.data;
      const matches =
        "status" in result
          ? result.operationId === submission.attemptId &&
            result.resultReference === submission.attemptId
          : result.attemptId === submission.attemptId &&
            result.practiceId === submission.practiceId &&
            result.resultSummary.engineVersion === submission.engineVersion &&
            canonicalPracticeUtc(result.submittedAt) >=
              canonicalPracticeUtc(submission.startedAt) &&
            submittedSummaryMatches(
              submission.submission,
              result.resultSummary,
            );
      return matches ? ({ ok: true, value: result } as const) : responseError;
    },

    async detail(attemptId: string, signal?: AbortSignal) {
      if (!operationIdSchema.safeParse(attemptId).success) return invalid;
      const response = await request(
        "get_practice_attempt_detail",
        { p_attempt_id: attemptId },
        signal,
      );
      if (!response.ok) return response;
      const parsed = targetPracticeDetailSchema.safeParse(response.value);
      return parsed.success && parsed.data.id === attemptId
        ? ({ ok: true, value: parsed.data } as const)
        : responseError;
    },
  };
}
