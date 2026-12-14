import { useSyncExternalStore } from "react";
import type { TargetQuizSession } from "./quizSession.ts";

type QuizHost = Readonly<{
  session: TargetQuizSession;
  resolveInternalHref: (path: string) => string | undefined;
  resolveLessonHref: (lessonId: string) => string | undefined;
  resolveLessonTitle?: (lessonId: string) => string | undefined;
}>;

let host: QuizHost | undefined;
const listeners = new Set<() => void>();
const subscribe = (listen: () => void) => {
  listeners.add(listen);
  return () => {
    listeners.delete(listen);
  };
};

// The application owner lifecycle supplies the single current session in .06.4.
// Route mounts on this preparation branch read the empty, inactive port.
export function publishTargetQuizHost(next: QuizHost | undefined) {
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
