import test from "node:test";
import assert from "node:assert/strict";
import {
  workspaceHref,
  parseWorkspace,
  matchesHistory,
  workspaceScopeTitle,
} from "../src/features/quiz/integration/workspaceRoute.ts";
import { localeSwitchTarget } from "../src/i18n/localeSwitch.ts";
import type { QuizHistoryDetail } from "../src/features/quiz/integration/quizSnapshots.ts";
const taxonomy = {
  domains: [
    { id: "d", label: "Domain" },
    { id: "d2", label: "Other" },
  ],
  modules: [{ id: "m", domainId: "d", label: "Module" }],
  lessons: [{ id: "l", moduleId: "m", label: "Lesson" }],
};
const id = "00000000-0000-4000-8000-000000000101";
const parse = (query: string) =>
  parseWorkspace(new URLSearchParams(query), taxonomy);

test("Workspace intent is scoped, canonical and explicit; switching locale carries only a verified exact locator", () => {
  const entry = parse("lesson=l");
  assert.equal(entry?.intent.mode, "RANDOM");
  assert.equal(entry?.intent.expectedAttemptId, undefined);
  assert.equal(workspaceScopeTitle(entry!.selection.scope, taxonomy), "Lesson");
  const active = parse("lesson=l&mode=ALL&attempt=" + id)!;
  const path = workspaceHref(
    "vi",
    active.selection.filters,
    active.intent.mode,
    id,
  );
  assert.equal(
    path,
    "/quizzes/workspace/?domain=d&module=m&lesson=l&mode=ALL&attempt=" + id,
  );
  const target = localeSwitchTarget(
    new URL(path, "https://example.test"),
    "/en/quizzes/workspace/",
    "en",
    { headings: [], taxonomy },
  );
  assert.equal(target?.pathname + String(target?.search), "/en" + path);
});
test("Workspace rejects invalid or ambiguous attempts and scope, never broadens to Global", () => {
  for (const query of [
    "lesson=missing",
    "domain=d2&lesson=l",
    "module=m&module=m",
    "mode=BOGUS",
    "attempt=" + id,
    "mode=ALL&attempt=",
    "mode=ALL&attempt=x",
    "mode=ALL&mode=ALL",
    "mode=ALL&attempt=" + id + "&attempt=" + id,
    "count=5",
    "scope=unknown",
    "answers=a",
    "token=x",
  ])
    assert.equal(parse(query), undefined, query);
});
test("Only matching complete ordered Custom history can recover into Standard review", () => {
  const { intent } = parse("lesson=l&mode=ALL&attempt=" + id)!;
  const row = {
    id,
    purpose: "CUSTOM_QUIZ",
    scopeId: "l",
    scopeType: "LESSON",
    quizMode: "ALL",
    assessmentVersion: null,
    totalQuestions: 1,
    answers: [{ position: 1, questionSnapshot: {} }],
  } as QuizHistoryDetail;
  assert.equal(matchesHistory(row, intent, id), true);
  for (const patch of [
    { id: "different" },
    { purpose: "LESSON_QUIZ" },
    { scopeId: "other" },
    { scopeType: "MODULE" },
    { quizMode: "RANDOM" },
    { answers: [] },
    { answers: [{ position: 2, questionSnapshot: {} }] },
    { answers: [{ position: 1, questionSnapshot: null }] },
  ])
    assert.equal(
      matchesHistory({ ...row, ...patch } as QuizHistoryDetail, intent, id),
      false,
    );
});
