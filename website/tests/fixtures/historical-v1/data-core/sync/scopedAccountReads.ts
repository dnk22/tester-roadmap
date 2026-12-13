import type { QueryClient } from "@tanstack/react-query";
import type { JsonObject } from "../../../../../src/features/data-core/dataContracts.ts";
import type {
  DataError,
  DataResult,
} from "../../../../../src/features/data-core/dataErrors.ts";
import type { UserDataDatabase } from "../local/dataDatabase.ts";
import {
  cachePolicy,
  createAccountCache,
  projectAccountCache,
  type CacheResource,
} from "./accountCache.ts";
import type { AccountDataFence } from "./pendingStore.ts";
import type { CacheFamily } from "./syncInvalidation.ts";

export type ReadFamily =
  | CacheFamily
  | "bookmarks"
  | "artifacts"
  | "quiz-history"
  | "practice-history"
  | "activity";
class ScopedReadError extends Error {
  constructor(readonly reason: DataError) {
    super(reason);
  }
}

export function createScopedAccountReads(
  db: UserDataDatabase,
  owner: AccountDataFence,
  queryClient: QueryClient,
  clock = Date.now,
) {
  const cache = createAccountCache(db, owner, clock);
  const revision = new Map<ReadFamily, number>();
  let closed = false;
  const live = () => !closed && owner.isCurrent();
  const prefix = [
    "testerlab-data",
    1,
    "account",
    owner.userId,
    owner.generation,
  ] as const;
  const keyFor = (family: ReadFamily, key: string) =>
    [...prefix, family, key] as const;

  function candidates(families: readonly ReadFamily[]) {
    return {
      predicate: ({ queryKey }: { queryKey: readonly unknown[] }) =>
        prefix.every((value, index) => queryKey[index] === value) &&
        families.some((family) => queryKey[prefix.length] === family),
    };
  }

  return {
    async load(
      resource: CacheResource,
      fetcher: (signal: AbortSignal) => Promise<DataResult<unknown>>,
    ): Promise<DataResult<JsonObject>> {
      if (!live()) return { ok: false, reason: "CANCELLED" };
      const policy = cachePolicy(resource);
      if (!policy) return { ok: false, reason: "VALIDATION_ERROR" };
      const queryKey = keyFor(resource.family, policy.cacheKey);
      const version = revision.get(resource.family) ?? 0;
      const current = () =>
        live() && (revision.get(resource.family) ?? 0) === version;
      try {
        if (queryClient.getQueryData(queryKey) === undefined) {
          const saved = await cache.read(resource);
          if (!current()) throw new ScopedReadError("CANCELLED");
          if (
            saved.ok &&
            saved.value &&
            queryClient.getQueryData(queryKey) === undefined
          )
            queryClient.setQueryData(queryKey, saved.value.value, {
              updatedAt: saved.value.updatedAt,
            });
        }
        const value = await queryClient.query({
          queryKey,
          staleTime: policy.staleAfterMs,
          queryFn: async ({ signal }) => {
            if (!current() || signal.aborted)
              throw new ScopedReadError("CANCELLED");
            const response = await fetcher(signal);
            if (!current() || signal.aborted)
              throw new ScopedReadError("CANCELLED");
            if (!response.ok) throw new ScopedReadError(response.reason);
            const projected = projectAccountCache(resource, response.value);
            if (!projected) throw new ScopedReadError("INTERNAL_ERROR");
            // Local cache is optional. Do not turn a good remote read into a
            // failure due to quota, but do drop results from an invalidated read.
            await cache.save(
              resource,
              projected,
              clock(),
              () => current() && !signal.aborted,
            );
            if (!current() || signal.aborted)
              throw new ScopedReadError("CANCELLED");
            return projected;
          },
        });
        return current()
          ? { ok: true, value }
          : { ok: false, reason: "CANCELLED" };
      } catch (error) {
        return {
          ok: false,
          reason: !current()
            ? "CANCELLED"
            : error instanceof ScopedReadError
              ? error.reason
              : "INTERNAL_ERROR",
        };
      }
    },

    async invalidate(
      families: readonly ReadFamily[],
      removePersisted: readonly CacheFamily[] = [],
    ) {
      if (!live()) return;
      for (const name of families)
        revision.set(name, (revision.get(name) ?? 0) + 1);
      // Capture invalidation before awaiting IndexedDB so late reads don't
      // repopulate this generation's L1 or L2 after a peer signal.
      await queryClient.cancelQueries(candidates(families));
      if (removePersisted.length) await cache.invalidate(removePersisted);
      if (live())
        await queryClient.invalidateQueries({
          ...candidates(families),
          refetchType: "none",
        });
    },

    dispose() {
      closed = true;
      queryClient.removeQueries({
        predicate: ({ queryKey }) =>
          prefix.every((value, index) => queryKey[index] === value),
      });
    },
  };
}
