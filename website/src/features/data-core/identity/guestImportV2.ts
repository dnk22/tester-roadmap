import { z } from "astro/zod";
import { practiceResultSummarySchema } from "../../practice/core/practiceAssessmentV2.ts";
import {
  contentExpectationArgs,
  type ContentExpectation,
} from "../contentExpectationV2.ts";
import type { JsonValue } from "../dataContracts.ts";
import {
  ARTIFACT_BYTES,
  ASSIGNMENT_BYTES,
  guestQuizRowSchema,
  PRACTICE_RESULT_BYTES,
  QUESTION_SNAPSHOT_BYTES,
  jsonBytes,
  PRACTICE_HISTORY_COUNT,
  QUIZ_HISTORY_COUNT,
  byOldestAttempt,
} from "../history/historyV2.ts";
import { isOperationId } from "../learning/lessonContract.ts";
import type { TargetOwnerKey } from "../local/dataDatabaseV2.ts";
import {
  artifactRowV2Schema,
  bookmarkRowV2Schema,
  dailyActivityRowV2Schema,
  lessonRowV2Schema,
  moduleQuizPassRowSchema,
  practiceAttemptRowV2Schema,
  practiceProgressRowV2Schema,
  questionRowV2Schema,
} from "../local/recordsV2.ts";

export const TARGET_IMPORT_LIMIT = 4 * 1024 * 1024;
const exampleImportId = "00000000-0000-0000-0000-000000000000";
const exampleProof = "a".repeat(43);
const encoder = new TextEncoder();
const iso = (epoch: number) => new Date(epoch).toISOString();
const isoOrNull = (epoch: number | null) =>
  epoch === null ? null : iso(epoch);

function unique<T>(rows: z.ZodType<T>, id: (row: T) => string) {
  return z
    .array(rows)
    .refine((values) => new Set(values.map(id)).size === values.length);
}
export const guestCaptureV2Schema = z.strictObject({
  lessonProgress: unique(lessonRowV2Schema, (row) => row.lessonId),
  questionProgress: unique(questionRowV2Schema, (row) => row.questionId),
  quizAttempts: unique(guestQuizRowSchema, (row) => row.id).refine(
    (rows) => rows.length <= QUIZ_HISTORY_COUNT,
  ),
  moduleQuizPasses: unique(moduleQuizPassRowSchema, (row) =>
    JSON.stringify([row.moduleId, row.assessmentVersion]),
  ),
  practiceProgress: unique(
    practiceProgressRowV2Schema.refine(
      (row) =>
        (row.completionStatus !== "COMPLETED" || row.attemptCount > 0) &&
        (row.latestAssessmentResult !== "PASSED" || row.passedCount > 0) &&
        (row.latestAssessmentResult !== "FAILED" || row.failedCount > 0),
    ),
    (row) => row.practiceId,
  ),
  practiceAttempts: unique(
    practiceAttemptRowV2Schema.refine((row) => {
      if (
        row.engineVersion === 1 &&
        row.resultSummary.componentKey !== "system-observation"
      )
        return true;
      const summary = practiceResultSummarySchema.safeParse(row.resultSummary);
      return (
        summary.success &&
        summary.data.componentKey === "system-observation" &&
        summary.data.engineVersion === row.engineVersion &&
        row.practiceVersion === row.engineVersion &&
        row.assessmentResult === "NOT_ASSESSED" &&
        row.completionStatus === "COMPLETED" &&
        row.score === null
      );
    }),
    (row) => row.id,
  ).refine((rows) => rows.length <= PRACTICE_HISTORY_COUNT),
  bookmarks: unique(bookmarkRowV2Schema, (row) =>
    JSON.stringify([row.targetType, row.targetId]),
  ),
  artifacts: unique(artifactRowV2Schema, (row) => row.id),
  dailyActivity: unique(dailyActivityRowV2Schema, (row) => row.activityDate),
});
export type GuestCaptureV2 = z.infer<typeof guestCaptureV2Schema>;

function exportData(capture: GuestCaptureV2) {
  return {
    lessonProgress: capture.lessonProgress.map((row) => ({
      ...row,
      startedAt: iso(row.startedAt),
      completedAt: isoOrNull(row.completedAt),
      lastAccessedAt: iso(row.lastAccessedAt),
      updatedAt: iso(row.updatedAt),
    })),
    questionProgress: capture.questionProgress.map((row) => ({
      ...row,
      firstAnsweredAt: iso(row.firstAnsweredAt),
      lastAnsweredAt: iso(row.lastAnsweredAt),
      updatedAt: iso(row.updatedAt),
    })),
    quizAttempts: capture.quizAttempts.map((row) => ({
      ...row,
      startedAt: iso(row.startedAt),
      submittedAt: iso(row.submittedAt),
      answers: row.answers.map((answer) => ({
        ...answer,
        questionSnapshot: answer.questionSnapshot as
          typeof answer.questionSnapshot | null,
      })),
    })),
    moduleQuizPasses: capture.moduleQuizPasses.map((row) => ({
      ...row,
      passedAt: iso(row.passedAt),
    })),
    practiceProgress: capture.practiceProgress.map((row) => ({
      ...row,
      startedAt: iso(row.startedAt),
      completedAt: isoOrNull(row.completedAt),
      lastAttemptedAt: isoOrNull(row.lastAttemptedAt),
      updatedAt: iso(row.updatedAt),
    })),
    practiceAttempts: capture.practiceAttempts.map((row) => ({
      ...row,
      startedAt: iso(row.startedAt),
      submittedAt: iso(row.submittedAt),
    })),
    bookmarks: capture.bookmarks.map((row) => ({
      ...row,
      createdAt: iso(row.createdAt),
    })),
    artifacts: capture.artifacts.map((row) => ({
      ...row,
      createdAt: iso(row.createdAt),
      updatedAt: iso(row.updatedAt),
    })),
    dailyActivity: capture.dailyActivity,
  };
}
type ExportData = ReturnType<typeof exportData>;

function rpcArgs(
  data: ExportData,
  importId: string,
  registrationProof: string,
  expected: NonNullable<ReturnType<typeof contentExpectationArgs>>,
) {
  return {
    ...expected,
    p_import_id: importId,
    p_registration_proof: registrationProof,
    p_schema_version: 2,
    p_data: data,
  } as const;
}

function jsonbDecimalLength(number: number) {
  const spelling = JSON.stringify(number);
  const [mantissa, exponent] = spelling.split("e");
  if (!exponent || !mantissa) return spelling.length;
  const negative = mantissa.startsWith("-");
  const [integer = "", fraction = ""] = (
    negative ? mantissa.slice(1) : mantissa
  ).split(".");
  const point = integer.length + Number(exponent);
  const digits = integer.length + fraction.length;
  const sign = Number(negative);
  return (
    sign +
    (point <= 0 ? 2 - point + digits : point < digits ? digits + 1 : point)
  );
}

/** Conservative preview of the existing PostgreSQL p_data::text check. */
export function serverJsonbBytes(value: JsonValue): number {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Unsupported JSONB number.");
    return jsonbDecimalLength(value);
  }
  if (typeof value === "string") {
    if (value.includes("\u0000") || /[\uD800-\uDFFF]/u.test(value))
      throw new Error("Unsupported JSONB text.");
    return encoder.encode(JSON.stringify(value)).length;
  }
  if (value === null || typeof value === "boolean") return String(value).length;
  if (Array.isArray(value))
    return (
      2 +
      Math.max(0, value.length - 1) * 2 +
      value.reduce<number>((sum, row) => sum + serverJsonbBytes(row), 0)
    );
  const entries = Object.entries(value);
  return (
    2 +
    Math.max(0, entries.length - 1) * 2 +
    entries.reduce(
      (sum, [key, row]) =>
        sum + serverJsonbBytes(key) + 2 + serverJsonbBytes(row),
      0,
    )
  );
}

type Size = { wireBytes: number; jsonbBytes: number };
function measureGuestImport(
  data: ExportData,
  expected: NonNullable<ReturnType<typeof contentExpectationArgs>>,
): Size {
  return {
    wireBytes: jsonBytes(
      rpcArgs(data, exampleImportId, exampleProof, expected),
    ),
    jsonbBytes: serverJsonbBytes(data),
  };
}
function fits(size: Size) {
  return (
    size.wireBytes <= TARGET_IMPORT_LIMIT &&
    size.jsonbBytes <= TARGET_IMPORT_LIMIT
  );
}
export type GuestImportFence = {
  ownerKey: Extract<TargetOwnerKey, `guest:${string}`>;
  generation: string;
};
type FullImportPlan = { status: "full"; size: Size };
type CompactImportPlan = {
  status: "compact";
  size: Size;
  removedSnapshots: number;
  changedAttempts: number;
  consentKey: string;
};
type ImportDecision =
  | FullImportPlan
  | CompactImportPlan
  | { status: "too-large"; size: Size; consentKey: string }
  | { status: "invalid" };

function validFence(fence: GuestImportFence) {
  return (
    fence.ownerKey.startsWith("guest:") &&
    isOperationId(fence.ownerKey.slice(6)) &&
    isOperationId(fence.generation)
  );
}
async function snapshotConsentKey(
  fence: GuestImportFence,
  data: ExportData,
  expected: NonNullable<ReturnType<typeof contentExpectationArgs>>,
) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(
      JSON.stringify([fence.ownerKey, fence.generation, expected, data]),
    ),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

async function prepare(
  input: unknown,
  fence: GuestImportFence,
  expected: NonNullable<ReturnType<typeof contentExpectationArgs>>,
): Promise<{
  plan: ImportDecision;
  data?: ExportData;
}> {
  try {
    const parsed = guestCaptureV2Schema.safeParse(input);
    if (!parsed.success || !validFence(fence))
      return { plan: { status: "invalid" } };
    const data = exportData(parsed.data);
    const size = measureGuestImport(data, expected);
    if (
      data.practiceAttempts.some(
        (row) => serverJsonbBytes(row.resultSummary) > PRACTICE_RESULT_BYTES,
      ) ||
      data.artifacts.some(
        (row) => serverJsonbBytes(row.content) > ARTIFACT_BYTES,
      )
    )
      return {
        plan: {
          status: "too-large",
          size,
          consentKey: await snapshotConsentKey(fence, data, expected),
        },
      };
    const byId = new Map(data.quizAttempts.map((row) => [row.id, row]));
    const ordered = parsed.data.quizAttempts
      .toSorted(byOldestAttempt)
      .map(({ id }) => byId.get(id)!);
    const itemSizes = new Map(
      ordered.map((attempt) => [attempt.id, serverJsonbBytes(attempt)]),
    );
    const mustCompact = ordered.some(
      (attempt) =>
        itemSizes.get(attempt.id)! > ASSIGNMENT_BYTES ||
        attempt.answers.some(
          ({ questionSnapshot }) =>
            questionSnapshot &&
            serverJsonbBytes(questionSnapshot) > QUESTION_SNAPSHOT_BYTES,
        ),
    );
    if (fits(size) && !mustCompact)
      return { plan: { status: "full", size }, data };
    const consentKey = await snapshotConsentKey(fence, data, expected);
    const reduced = { ...size };
    const changed = new Set<string>();
    let removedSnapshots = 0;
    function dropSnapshot(
      attempt: ExportData["quizAttempts"][number],
      answer: (typeof attempt.answers)[number],
    ) {
      const snapshot = answer.questionSnapshot;
      if (!snapshot) return;
      const difference = serverJsonbBytes(snapshot) - 4;
      reduced.wireBytes -= jsonBytes(snapshot) - 4;
      reduced.jsonbBytes -= difference;
      itemSizes.set(attempt.id, itemSizes.get(attempt.id)! - difference);
      answer.questionSnapshot = null;
      removedSnapshots++;
      changed.add(attempt.id);
    }
    // Hard per-item PostgreSQL caps come before the aggregate wire limit.
    for (const attempt of ordered) {
      for (const answer of attempt.answers) {
        if (
          answer.questionSnapshot &&
          serverJsonbBytes(answer.questionSnapshot) > QUESTION_SNAPSHOT_BYTES
        )
          dropSnapshot(attempt, answer);
      }
      for (const answer of attempt.answers) {
        if (itemSizes.get(attempt.id)! <= ASSIGNMENT_BYTES) break;
        dropSnapshot(attempt, answer);
      }
      if (itemSizes.get(attempt.id)! > ASSIGNMENT_BYTES)
        return {
          plan: {
            status: "too-large",
            size: measureGuestImport(data, expected),
            consentKey,
          },
        };
    }
    // When only the aggregate cap is exceeded, compact oldest retained feedback first.
    for (const attempt of ordered) {
      for (const answer of attempt.answers) {
        if (fits(reduced)) break;
        dropSnapshot(attempt, answer);
      }
      if (fits(reduced)) break;
    }
    const final = measureGuestImport(data, expected);
    if (!fits(final))
      return { plan: { status: "too-large", size: final, consentKey } };
    return {
      plan: {
        status: "compact",
        size: final,
        removedSnapshots,
        changedAttempts: changed.size,
        consentKey,
      },
      data,
    };
  } catch {
    return { plan: { status: "invalid" } };
  }
}

export async function planGuestImportV2(
  input: unknown,
  fence: GuestImportFence,
  expectation: ContentExpectation,
): Promise<ImportDecision> {
  const expected = contentExpectationArgs(expectation);
  return expected
    ? (await prepare(input, fence, expected)).plan
    : { status: "invalid" };
}

/** Run again against the current captured business data; no proof or consent is persisted. */
export async function prepareGuestImportArgsV2(
  input: unknown,
  fence: GuestImportFence,
  request: {
    importId: string;
    registrationProof: string;
    expectation: ContentExpectation;
    compactConsentKey?: string;
  },
) {
  if (
    !isOperationId(request.importId) ||
    !/^[a-zA-Z0-9_-]{43}$/u.test(request.registrationProof)
  )
    return undefined;
  const expected = contentExpectationArgs(request.expectation);
  if (!expected) return undefined;
  const { plan, data } = await prepare(input, fence, expected);
  if (
    !data ||
    (plan.status !== "full" &&
      (plan.status !== "compact" ||
        plan.consentKey !== request.compactConsentKey))
  )
    return undefined;
  return rpcArgs(data, request.importId, request.registrationProof, expected);
}
