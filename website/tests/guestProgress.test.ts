import assert from "node:assert/strict";
import test from "node:test";
import {
  decodeGuest,
  summarizeGuest,
  type GuestEvent,
} from "../src/utils/guestProgress.ts";

const at = "2026-12-11T00:00:00.000Z";
const events: GuestEvent[] = [
  { kind: "lesson-opened", id: "01-01", eventId: "1", at },
  { kind: "lesson-completed", id: "01-01", eventId: "2", at },
  { kind: "lesson-completed", id: "01-01", eventId: "3", at },
  { kind: "lesson-opened", id: "01-02", eventId: "4", at },
  {
    kind: "question-answered",
    id: "01-Q001",
    eventId: "5",
    at,
    answerIds: ["a"],
    correct: false,
  },
  {
    kind: "question-answered",
    id: "01-Q001",
    eventId: "6",
    at,
    answerIds: ["b"],
    correct: true,
  },
  {
    kind: "practice-executed",
    id: "01-01-P001",
    eventId: "7",
    at,
    outcome: "accepted",
  },
];

test("opening and executing are not completion; repeated answers are counted once", () => {
  const summary = summarizeGuest(events);
  assert.deepEqual([...summary.lessons], ["01-01"]);
  assert.deepEqual([...summary.questions], ["01-Q001"]);
  assert.equal(summary.practices.size, 0);
  assert.equal(summary.lastLesson, "01-02");
});

test("guest storage parses versioned data and rejects invalid input", () => {
  assert.equal(decodeGuest(null), null);
  assert.deepEqual(
    decodeGuest(JSON.stringify({ schemaVersion: 1, guestId: "guest", events })),
    { schemaVersion: 1, guestId: "guest", events },
  );
  assert.throws(() => decodeGuest("{"));
  assert.throws(() =>
    decodeGuest(
      JSON.stringify({ schemaVersion: 2, guestId: "guest", events: [] }),
    ),
  );
  assert.throws(() =>
    decodeGuest(
      JSON.stringify({
        schemaVersion: 1,
        guestId: "guest",
        events: [{ kind: "question-answered", id: "q" }],
      }),
    ),
  );
});
