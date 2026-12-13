import type { TargetDataResult } from "../sync/errorsV2.ts";
import type { RegistryDisposition } from "../sync/registryQueueV2.ts";

export type LessonOpenState =
  | "idle"
  | "recording"
  | "not-admitted"
  | "pending"
  | "unverified"
  | "confirmed";
export function createLessonOpenAttempt(options: {
  operationId: string;
  initialState?: Exclude<LessonOpenState, "recording">;
  isCurrent(): boolean;
  record(
    operationId: string,
  ): Promise<TargetDataResult<"confirmed" | "pending">>;
  onState(state: LessonOpenState): void;
}) {
  let state: LessonOpenState = options.initialState ?? "idle";
  let version = 0;
  function update(next: LessonOpenState) {
    state = next;
    options.onState(next);
  }
  return {
    async run() {
      if (
        !options.isCurrent() ||
        (state !== "idle" && state !== "not-admitted" && state !== "unverified")
      )
        return;
      let next: LessonOpenState =
        state === "unverified" ? "unverified" : "not-admitted";
      const request = ++version;
      update("recording");
      try {
        const result = await options.record(options.operationId);
        if (result.ok) next = result.value;
      } catch {
        // A storage/lock rejection did not admit an operation.
      }
      if (!options.isCurrent() || request !== version) return;
      update(next);
    },
    async reconcile(readPending: (id: string) => Promise<boolean | undefined>) {
      if (!options.isCurrent() || state !== "pending") return;
      const request = version;
      const present = await readPending(options.operationId);
      if (
        present === false &&
        options.isCurrent() &&
        request === version &&
        state === "pending"
      )
        update("unverified");
    },
    observe(event: RegistryDisposition) {
      if (
        !options.isCurrent() ||
        event.operationId !== options.operationId ||
        (state !== "pending" && state !== "recording" && state !== "unverified")
      )
        return;
      // A peer may settle while the admission promise is still returning.
      // An older local return must not overwrite the exact observed outcome.
      version++;
      update(event.kind === "confirmed" ? "confirmed" : "unverified");
    },
  };
}
