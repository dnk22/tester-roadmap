import { useSyncExternalStore } from "react";
import type { TargetQuizSession } from "./quizSession.ts";

type QuizHost = Readonly<{
  session: TargetQuizSession;
  resolveInternalHref: (path: string) => string | undefined;
  resolveLessonHref: (lessonId: string) => string | undefined;
  resolveLessonTitle?: (lessonId: string) => string | undefined;
}>;

// undefined is the deterministic server snapshot and owner reconciliation;
// null is a *confirmed* initialization failure or missing provider.
let host: QuizHost | null | undefined;
const listeners = new Set<() => void>();
const subscribe = (listen: () => void) => {
  listeners.add(listen);
  return () => {
    listeners.delete(listen);
  };
};

export function publishTargetQuizHost(next: QuizHost | null | undefined) {
  if (host === next) return;
  host = next;
  for (const listen of listeners) listen();
}

export function useTargetQuizHost() {
  return useSyncExternalStore(
    subscribe,
    () => host,
    () => undefined,
  );
}

export type TargetQuizHost = QuizHost;
