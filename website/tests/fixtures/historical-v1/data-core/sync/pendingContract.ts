import type {
  DeleteArtifactRequest,
  JsonObject,
  OpenPracticeRequest,
  OperationType,
  SaveArtifactRequest,
  SetBookmarkRequest,
  SubmitPracticeRequest,
  SubmitQuizRequest,
} from "../../../../../src/features/data-core/dataContracts.ts";
import {
  isContentId,
  isJsonRecord,
  isOperationId,
} from "../../../../../src/features/data-core/learning/lessonContract.ts";
import {
  isArtifactType,
  isTargetType,
  normalizeArtifact,
  normalizePracticeSubmit,
  parseArtifactContent,
  parseDemoSubmission,
} from "../practice/demoPracticeContract.ts";
import { normalizeQuiz } from "../review/quizContract.ts";

export type PendingRequest =
  | { kind: "OPEN_LESSON"; input: { operationId: string; lessonId: string } }
  | { kind: "SUBMIT_QUIZ"; input: SubmitQuizRequest }
  | { kind: "OPEN_PRACTICE"; input: OpenPracticeRequest }
  | { kind: "SUBMIT_PRACTICE"; input: SubmitPracticeRequest }
  | { kind: "SET_BOOKMARK"; input: SetBookmarkRequest }
  | { kind: "SAVE_ARTIFACT"; input: SaveArtifactRequest }
  | { kind: "DELETE_ARTIFACT"; input: DeleteArtifactRequest };

export type PendingPayload = {
  id: string;
  kind: OperationType;
  payload: JsonObject;
};

// Scope and implicit credentials are not part of an operation payload. The
// switch only emits the operation's approved fields after domain validation.
export function packPendingRequest(
  request: PendingRequest,
): PendingPayload | undefined {
  const kind = request.kind;
  switch (kind) {
    case "OPEN_LESSON": {
      const { operationId: id, lessonId } = request.input;
      return isOperationId(id) && isContentId(lessonId)
        ? { id, kind, payload: { lessonId } }
        : undefined;
    }
    case "OPEN_PRACTICE": {
      const { operationId: id, practiceId } = request.input;
      return isOperationId(id) && isContentId(practiceId)
        ? { id, kind, payload: { practiceId } }
        : undefined;
    }
    case "SET_BOOKMARK": {
      const {
        operationId: id,
        targetType,
        targetId,
        bookmarked,
      } = request.input;
      return isOperationId(id) &&
        isTargetType(targetType) &&
        isContentId(targetId) &&
        typeof bookmarked === "boolean"
        ? { id, kind, payload: { targetType, targetId, bookmarked } }
        : undefined;
    }
    case "DELETE_ARTIFACT": {
      const { operationId: id, artifactId } = request.input;
      return isOperationId(id) && isOperationId(artifactId)
        ? { id, kind, payload: { artifactId } }
        : undefined;
    }
    case "SUBMIT_QUIZ": {
      const quiz = normalizeQuiz(request.input);
      if (!quiz) return undefined;
      const {
        attemptId: id,
        scopeType,
        scopeId,
        quizMode,
        assessmentVersion,
        startedAt,
        answers,
      } = quiz;
      return {
        id,
        kind,
        payload: {
          scopeType,
          scopeId,
          quizMode,
          assessmentVersion,
          startedAt,
          answers,
        },
      };
    }
    case "SUBMIT_PRACTICE": {
      const practice = normalizePracticeSubmit(request.input);
      if (!practice) return undefined;
      const {
        attemptId: id,
        practiceId,
        practiceVersion,
        startedAt,
        submission,
      } = practice;
      return {
        id,
        kind,
        payload: { practiceId, practiceVersion, startedAt, submission },
      };
    }
    case "SAVE_ARTIFACT": {
      const artifact = normalizeArtifact(request.input);
      if (!artifact) return undefined;
      const {
        operationId: id,
        artifactId,
        practiceId,
        artifactType,
        title,
        content,
        schemaVersion,
      } = artifact;
      return {
        id,
        kind,
        payload: {
          artifactId,
          practiceId,
          artifactType,
          title,
          content,
          schemaVersion,
        },
      };
    }
  }
}

function exact(value: Record<string, unknown>, fields: readonly string[]) {
  return (
    Object.keys(value).length === fields.length &&
    fields.every((field) => Object.hasOwn(value, field))
  );
}

export function unpackPendingRequest(
  id: string,
  kind: OperationType,
  raw: unknown,
): PendingRequest | undefined {
  if (!isOperationId(id) || !isJsonRecord(raw)) return undefined;
  switch (kind) {
    case "OPEN_LESSON":
      return exact(raw, ["lessonId"]) && isContentId(raw.lessonId)
        ? { kind, input: { operationId: id, lessonId: raw.lessonId } }
        : undefined;
    case "OPEN_PRACTICE":
      return exact(raw, ["practiceId"]) && isContentId(raw.practiceId)
        ? { kind, input: { operationId: id, practiceId: raw.practiceId } }
        : undefined;
    case "SET_BOOKMARK":
      return exact(raw, ["targetType", "targetId", "bookmarked"]) &&
        isTargetType(raw.targetType) &&
        isContentId(raw.targetId) &&
        typeof raw.bookmarked === "boolean"
        ? {
            kind,
            input: {
              operationId: id,
              targetType: raw.targetType,
              targetId: raw.targetId,
              bookmarked: raw.bookmarked,
            },
          }
        : undefined;
    case "DELETE_ARTIFACT":
      return exact(raw, ["artifactId"]) && isOperationId(raw.artifactId)
        ? { kind, input: { operationId: id, artifactId: raw.artifactId } }
        : undefined;
    case "SAVE_ARTIFACT": {
      if (
        !exact(raw, [
          "artifactId",
          "practiceId",
          "artifactType",
          "title",
          "content",
          "schemaVersion",
        ]) ||
        !isOperationId(raw.artifactId) ||
        !isContentId(raw.practiceId) ||
        !isArtifactType(raw.artifactType) ||
        typeof raw.title !== "string" ||
        raw.schemaVersion !== 1
      )
        return undefined;
      const content = parseArtifactContent(raw.artifactType, raw.content);
      if (!content) return undefined;
      const input = normalizeArtifact({
        operationId: id,
        artifactId: raw.artifactId,
        practiceId: raw.practiceId,
        artifactType: raw.artifactType,
        title: raw.title,
        schemaVersion: 1,
        content,
      });
      return input ? { kind, input } : undefined;
    }
    case "SUBMIT_PRACTICE": {
      if (
        !exact(raw, [
          "practiceId",
          "practiceVersion",
          "startedAt",
          "submission",
        ]) ||
        !isContentId(raw.practiceId) ||
        !isContentId(raw.practiceVersion) ||
        typeof raw.startedAt !== "string"
      )
        return undefined;
      const submission = parseDemoSubmission(raw.submission);
      if (!submission) return undefined;
      const input = normalizePracticeSubmit({
        attemptId: id,
        practiceId: raw.practiceId,
        practiceVersion: raw.practiceVersion,
        startedAt: raw.startedAt,
        submission,
      });
      return input ? { kind, input } : undefined;
    }
    case "SUBMIT_QUIZ": {
      if (
        !exact(raw, [
          "scopeType",
          "scopeId",
          "quizMode",
          "assessmentVersion",
          "startedAt",
          "answers",
        ]) ||
        (raw.scopeType !== "LESSON" && raw.scopeType !== "PHASE") ||
        !isContentId(raw.scopeId) ||
        raw.quizMode !== "ALL" ||
        !isContentId(raw.assessmentVersion) ||
        typeof raw.startedAt !== "string" ||
        !Array.isArray(raw.answers) ||
        raw.answers.length > 200
      )
        return undefined;
      const answers: SubmitQuizRequest["answers"] = [];
      for (const value of raw.answers) {
        if (
          !isJsonRecord(value) ||
          !exact(value, ["questionId", "selectedAnswerIds"]) ||
          !isContentId(value.questionId) ||
          !Array.isArray(value.selectedAnswerIds) ||
          !value.selectedAnswerIds.every(isContentId)
        )
          return undefined;
        answers.push({
          questionId: value.questionId,
          selectedAnswerIds: [...value.selectedAnswerIds],
        });
      }
      const input = normalizeQuiz({
        attemptId: id,
        scopeType: raw.scopeType,
        scopeId: raw.scopeId,
        quizMode: raw.quizMode,
        assessmentVersion: raw.assessmentVersion,
        startedAt: raw.startedAt,
        answers,
      });
      return input ? { kind, input } : undefined;
    }
  }
}
