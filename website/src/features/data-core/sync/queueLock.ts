export function tryBrowserQueueLock<T>(
  userId: string,
  work: () => Promise<T>,
  signal?: AbortSignal,
): Promise<T | undefined> {
  if (signal?.aborted || typeof navigator === "undefined" || !navigator.locks)
    return Promise.resolve(undefined);
  // ifAvailable makes background polling nonblocking. Abort is handled by
  // drain itself; Web Locks does not allow signal with ifAvailable.
  return navigator.locks.request(
    "testerlab:pending:" + userId,
    { mode: "exclusive", ifAvailable: true },
    (lock) => (lock ? work() : undefined),
  );
}
