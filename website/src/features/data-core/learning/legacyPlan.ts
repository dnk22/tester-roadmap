import { decodeGuest, type GuestEvent } from "../../../utils/guestProgress.ts";
import type { JsonObject } from "../dataContracts.ts";
import type {
  LegacyEvidenceRow,
  LessonRow,
  PracticeRow,
  QuestionRow,
} from "../local/dataDatabase.ts";
import {
  isContentId,
  isOperationId,
  isUtcTimestamp,
} from "./lessonContract.ts";

type DemoQuestion = {
  version: string;
  optionIds: readonly string[];
  correctAnswerIds: readonly string[];
};

export type LegacyContent = {
  isLesson(id: string): boolean;
  isPractice(id: string): boolean;
  getQuestion(id: string): DemoQuestion | undefined;
};

export class InvalidLegacyDataError extends Error {}

function sanitize(event: GuestEvent): GuestEvent {
  const { eventId, at, id, kind } = event;
  if (!isOperationId(eventId) || !isUtcTimestamp(at) || !isContentId(id))
    throw new InvalidLegacyDataError();
  switch (kind) {
    case "practice-executed":
      if (!["accepted", "rejected", "invalid"].includes(event.outcome))
        throw new InvalidLegacyDataError();
      return { eventId, at, id, kind, outcome: event.outcome };
    case "question-answered": {
      const answerIds = [...new Set(event.answerIds)].sort();
      if (
        !answerIds.length ||
        answerIds.length !== event.answerIds.length ||
        !answerIds.every(isContentId)
      )
        throw new InvalidLegacyDataError();
      return { eventId, at, id, kind, answerIds, correct: event.correct };
    }
    default:
      return { eventId, at, id, kind };
  }
}

export function planLegacyMigration(raw: string, catalog: LegacyContent) {
  let data;
  try {
    data = decodeGuest(raw);
  } catch {
    throw new InvalidLegacyDataError();
  }
  if (!data || !isOperationId(data.guestId)) throw new InvalidLegacyDataError();
  const unique = new Map<string, GuestEvent>();
  for (const candidate of data.events) {
    const event = sanitize(candidate);
    const old = unique.get(event.eventId);
    if (old && JSON.stringify(old) !== JSON.stringify(event))
      throw new InvalidLegacyDataError();
    unique.set(event.eventId, event);
  }
  const events = [...unique.values()].sort(
    (a, b) =>
      Date.parse(a.at) - Date.parse(b.at) || (a.eventId < b.eventId ? -1 : 1),
  );
  const lesson = new Map<string, LessonRow>();
  const question = new Map<string, QuestionRow>();
  const practice = new Map<string, PracticeRow>();
  const evidence: LegacyEvidenceRow[] = [];

  function saveEvidence(event: GuestEvent, reason: string) {
    // Only the fields selected by sanitize reach the structured record.
    const legacyPayload: JsonObject = { ...event };
    evidence.push({
      eventId: event.eventId,
      kind: event.kind,
      contentId: event.id,
      at: Date.parse(event.at),
      reason,
      legacyPayload,
    });
  }

  for (const event of events) {
    const { id, kind } = event;
    const at = Date.parse(event.at);
    if (kind === "lesson-opened" || kind === "lesson-completed") {
      if (!catalog.isLesson(id)) {
        saveEvidence(event, "UNKNOWN_LESSON");
        continue;
      }
      const current = lesson.get(id);
      // A historical manual completion never creates a completed status or a
      // fake later access time. It can establish the original start if absent.
      if (!current || kind === "lesson-opened")
        lesson.set(id, {
          lessonId: id,
          status: "IN_PROGRESS",
          startedAt: current?.startedAt ?? at,
          completedAt: null,
          lastAccessedAt: at,
          updatedAt: at,
        });
      if (kind === "lesson-completed")
        saveEvidence(event, "MANUAL_LESSON_COMPLETION");
    } else if (kind === "question-answered") {
      const definition = catalog.getQuestion(id);
      const correct =
        definition &&
        event.answerIds.length === definition.correctAnswerIds.length &&
        definition.correctAnswerIds.every((choice) =>
          event.answerIds.includes(choice),
        );
      if (
        !definition ||
        !event.answerIds.every((choice) =>
          definition.optionIds.includes(choice),
        ) ||
        event.correct !== correct
      ) {
        saveEvidence(event, "UNVERIFIABLE_QUESTION");
        continue;
      }
      const current = question.get(id);
      question.set(id, {
        questionId: id,
        lastQuestionVersion: definition.version,
        lastResult: correct ? "CORRECT" : "INCORRECT",
        attemptCount: (current?.attemptCount ?? 0) + 1,
        correctCount: (current?.correctCount ?? 0) + Number(correct),
        incorrectCount: (current?.incorrectCount ?? 0) + Number(!correct),
        firstAnsweredAt: current?.firstAnsweredAt ?? at,
        lastAnsweredAt: at,
        updatedAt: at,
      });
    } else if (kind === "practice-completed" && catalog.isPractice(id)) {
      if (!practice.has(id))
        practice.set(id, {
          practiceId: id,
          completionStatus: "COMPLETED",
          latestAssessmentResult: "NOT_ASSESSED",
          attemptCount: 0,
          passedCount: 0,
          failedCount: 0,
          startedAt: at,
          completedAt: at,
          lastAttemptedAt: null,
          updatedAt: at,
        });
    } else {
      saveEvidence(
        event,
        kind === "practice-executed"
          ? "NOT_SUBMITTED_ATTEMPT"
          : "UNKNOWN_PRACTICE",
      );
    }
  }

  return {
    guestId: data.guestId,
    lessons: [...lesson.values()],
    questions: [...question.values()],
    practices: [...practice.values()],
    evidence,
  };
}
