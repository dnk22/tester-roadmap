import { z } from "astro/zod";
import type { JsonValue } from "../dataContracts.ts";
import {
  guestQuizRowSchema,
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
    practiceProgressRowV2Schema,
    (row) => row.practiceId,
  ),
  practiceAttempts: unique(practiceAttemptRowV2Schema, (row) => row.id).refine(
    (rows) => rows.length <= PRACTICE_HISTORY_COUNT,
  ),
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
) {
  return {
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
export function measureGuestImport(data: ExportData): Size {
  return {
    wireBytes: jsonBytes(rpcArgs(data, exampleImportId, exampleProof)),
    jsonbBytes: serverJsonbBytes(data),
  };
}
function fits(size: Size) {
  return (
    size.wireBytes <= TARGET_IMPORT_LIMIT &&
    size.jsonbBytes <= TARGET_IMPORT_LIMIT
  );
}
type GuestFence = {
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
  | { status: "too-large"; size: Size }
  | { status: "invalid" };

function validFence(fence: GuestFence) {
  return (
    fence.ownerKey.startsWith("guest:") &&
    isOperationId(fence.ownerKey.slice(6)) &&
    isOperationId(fence.generation)
  );
}
async function snapshotConsentKey(fence: GuestFence, data: ExportData) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(JSON.stringify([fence.ownerKey, fence.generation, data])),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

async function prepare(
  input: unknown,
  fence: GuestFence,
): Promise<{
  plan: ImportDecision;
  data?: ExportData;
}> {
  try {
    const parsed = guestCaptureV2Schema.safeParse(input);
    if (!parsed.success || !validFence(fence))
      return { plan: { status: "invalid" } };
    const data = exportData(parsed.data);
    const size = measureGuestImport(data);
    if (fits(size)) return { plan: { status: "full", size }, data };
    const consentKey = await snapshotConsentKey(fence, data);
    const byId = new Map(data.quizAttempts.map((row) => [row.id, row]));
    const reduced = { ...size };
    let removedSnapshots = 0,
      changedAttempts = 0;
    for (const row of parsed.data.quizAttempts.toSorted(byOldestAttempt)) {
      const attempt = byId.get(row.id)!;
      let changed = false;
      for (const answer of attempt.answers) {
        const snapshot = answer.questionSnapshot;
        if (!snapshot) continue;
        reduced.wireBytes -= jsonBytes(snapshot) - 4;
        reduced.jsonbBytes -= serverJsonbBytes(snapshot) - 4;
        answer.questionSnapshot = null;
        removedSnapshots++;
        changed = true;
        if (fits(reduced)) break;
      }
      if (changed) changedAttempts++;
      if (fits(reduced)) break;
    }
    const final = measureGuestImport(data);
    if (!fits(final)) return { plan: { status: "too-large", size: final } };
    return {
      plan: {
        status: "compact",
        size: final,
        removedSnapshots,
        changedAttempts,
        consentKey,
      },
      data,
    };
  } catch {
    return { plan: { status: "invalid" } };
  }
}

export async function planGuestImportV2(input: unknown, fence: GuestFence) {
  return (await prepare(input, fence)).plan;
}

/** Run again against the current captured business data; no proof or consent is persisted. */
export async function prepareGuestImportArgsV2(
  input: unknown,
  fence: GuestFence,
  request: {
    importId: string;
    registrationProof: string;
    compactConsentKey?: string;
  },
) {
  if (
    !isOperationId(request.importId) ||
    !/^[a-zA-Z0-9_-]{43}$/u.test(request.registrationProof)
  )
    return undefined;
  const { plan, data } = await prepare(input, fence);
  if (
    !data ||
    (plan.status !== "full" &&
      (plan.status !== "compact" ||
        plan.consentKey !== request.compactConsentKey))
  )
    return undefined;
  return rpcArgs(data, request.importId, request.registrationProof);
}
