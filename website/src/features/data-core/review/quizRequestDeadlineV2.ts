export const DEFAULT_QUIZ_REQUEST_TIMEOUT_MS = 8_000;

type StoppedQuizRequest = {
  ok: false;
  reason: "CANCELLED" | "NETWORK_ERROR";
  retryAfterAt?: never;
};

/** Unknown server outcome on timeout, explicit cancellation on caller abort. */
export async function withQuizRequestDeadline<T>(
  send: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  outer?: AbortSignal,
): Promise<T | StoppedQuizRequest> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  outer?.addEventListener("abort", abort, { once: true });
  if (outer?.aborted) controller.abort();
  const timer = setTimeout(abort, timeoutMs);
  try {
    if (controller.signal.aborted) return { ok: false, reason: "CANCELLED" };
    const stopped = new Promise<StoppedQuizRequest>((resolve) => {
      controller.signal.addEventListener(
        "abort",
        () =>
          resolve({
            ok: false,
            reason: outer?.aborted ? "CANCELLED" : "NETWORK_ERROR",
          }),
        { once: true },
      );
    });
    return await Promise.race([
      Promise.resolve()
        .then<T | StoppedQuizRequest>(() => {
          if (controller.signal.aborted)
            return {
              ok: false,
              reason: outer?.aborted ? "CANCELLED" : "NETWORK_ERROR",
            } as const;
          return send(controller.signal);
        })
        .catch(() => ({ ok: false, reason: "NETWORK_ERROR" }) as const),
      stopped,
    ]);
  } finally {
    clearTimeout(timer);
    outer?.removeEventListener("abort", abort);
  }
}
