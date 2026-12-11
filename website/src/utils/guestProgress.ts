export const GUEST_KEY = "testerlab.guest.v1";
export const GUEST_CHANGED = "testerlab:guest-changed";

type Action =
  | {
      kind: "lesson-opened" | "lesson-completed" | "practice-completed";
      id: string;
    }
  | {
      kind: "question-answered";
      id: string;
      answerIds: string[];
      correct: boolean;
    }
  | { kind: "practice-executed"; id: string; outcome: string };

export type GuestEvent = Action & { eventId: string; at: string };
export type GuestData = {
  schemaVersion: 1;
  guestId: string;
  events: GuestEvent[];
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isEvent(value: unknown): value is GuestEvent {
  if (!isObject(value)) return false;
  if (
    typeof value.id !== "string" ||
    typeof value.eventId !== "string" ||
    typeof value.at !== "string" ||
    !Number.isFinite(Date.parse(value.at))
  )
    return false;
  switch (value.kind) {
    case "lesson-opened":
    case "lesson-completed":
    case "practice-completed":
      return true;
    case "question-answered":
      return (
        Array.isArray(value.answerIds) &&
        value.answerIds.every((id: unknown) => typeof id === "string") &&
        typeof value.correct === "boolean"
      );
    case "practice-executed":
      return typeof value.outcome === "string";
    default:
      return false;
  }
}

// Invalid or newer data is never silently overwritten.
export function decodeGuest(raw: string | null): GuestData | null {
  if (raw === null) return null;
  const data: unknown = JSON.parse(raw);
  if (
    !isObject(data) ||
    data.schemaVersion !== 1 ||
    typeof data.guestId !== "string" ||
    !Array.isArray(data.events) ||
    !data.events.every(isEvent)
  )
    throw new Error("Unsupported guest data");
  return {
    schemaVersion: 1,
    guestId: data.guestId,
    events: data.events,
  };
}

export function summarizeGuest(events: readonly GuestEvent[]) {
  return {
    lessons: new Set(
      events.filter((e) => e.kind === "lesson-completed").map((e) => e.id),
    ),
    questions: new Set(
      events.filter((e) => e.kind === "question-answered").map((e) => e.id),
    ),
    practices: new Set(
      events.filter((e) => e.kind === "practice-completed").map((e) => e.id),
    ),
    lastLesson: events.findLast((e) => e.kind === "lesson-opened")?.id,
  };
}

export function readGuest() {
  try {
    return {
      data: decodeGuest(localStorage.getItem(GUEST_KEY)),
      available: true,
    };
  } catch {
    return { data: null, available: false };
  }
}

export function recordGuest(action: Action): boolean {
  try {
    const data = decodeGuest(localStorage.getItem(GUEST_KEY)) ?? {
      schemaVersion: 1 as const,
      guestId: crypto.randomUUID(),
      events: [],
    };
    if (
      action.kind === "lesson-completed" ||
      action.kind === "practice-completed"
    ) {
      if (
        data.events.some(
          (event) => event.kind === action.kind && event.id === action.id,
        )
      )
        return true;
    }
    data.events.push({
      ...action,
      at: new Date().toISOString(),
      eventId: crypto.randomUUID(),
    });
    localStorage.setItem(GUEST_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event(GUEST_CHANGED));
    return true;
  } catch {
    return false;
  }
}
