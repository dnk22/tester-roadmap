import { isJsonRecord, isOperationId } from "../learning/lessonContract.ts";
import { PENDING_LIMIT, retryAfterTime } from "./retryPolicy.ts";

const pendingRoutes = new Map<string, "p_operation_id" | "p_attempt_id">([
  ["/rest/v1/rpc/open_lesson", "p_operation_id"],
  ["/rest/v1/rpc/submit_quiz", "p_attempt_id"],
  ["/rest/v1/rpc/open_practice", "p_operation_id"],
  ["/rest/v1/rpc/submit_practice", "p_attempt_id"],
  ["/rest/v1/rpc/set_bookmark", "p_operation_id"],
  ["/rest/v1/rpc/save_artifact", "p_operation_id"],
  ["/rest/v1/rpc/delete_artifact", "p_operation_id"],
]);

function getOperationId(
  origin: string,
  input: RequestInfo | URL,
  init?: RequestInit,
) {
  if (init?.method !== "POST" || typeof init.body !== "string")
    return undefined;
  try {
    const target = new URL(input instanceof Request ? input.url : input);
    const idField = pendingRoutes.get(target.pathname);
    if (target.origin !== origin || !idField) return undefined;
    const payload: unknown = JSON.parse(init.body);
    if (!isJsonRecord(payload)) return undefined;
    const id = payload[idField];
    return isOperationId(id) ? id : undefined;
  } catch {
    return undefined;
  }
}

// A transport shim for the existing SDK, not an additional API client.
// The underlying response is returned untouched. No payload is kept and the
// import route is intentionally excluded from the queue's backoff handling.
export function createRetryAfterTracker(
  apiUrl: string,
  transport: typeof fetch = globalThis.fetch,
  clock = Date.now,
) {
  const origin = new URL(apiUrl).origin;
  const deadlines = new Map<string, number>();
  const fetchWithRateLimit: typeof fetch = async (input, init) => {
    const id = getOperationId(origin, input, init);
    if (id !== undefined) deadlines.delete(id);
    const result = await transport(input, init);
    if (id !== undefined && result.status === 429) {
      const at = retryAfterTime(result.headers.get("Retry-After"), clock());
      if (at !== undefined) {
        if (deadlines.size >= PENDING_LIMIT) {
          const oldest = deadlines.keys().next().value;
          if (oldest !== undefined) deadlines.delete(oldest);
        }
        deadlines.set(id, at);
      }
    }
    return result;
  };

  return {
    fetch: fetchWithRateLimit,
    take(operationId: string) {
      const at = deadlines.get(operationId);
      deadlines.delete(operationId);
      return at === undefined ? undefined : Math.max(clock(), at);
    },
    clear() {
      deadlines.clear();
    },
  };
}
