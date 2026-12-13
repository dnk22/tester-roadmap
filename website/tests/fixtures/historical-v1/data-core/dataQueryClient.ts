import { QueryClient } from "@tanstack/react-query";
import type { ResolvedDataScope } from "./dataContext.ts";

let browserClient: QueryClient | undefined;

export function getBrowserQueryClient(): QueryClient | undefined {
  if (typeof window === "undefined") return undefined;
  return (browserClient ??= new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  }));
}

export function dataQueryKey(
  scope: ResolvedDataScope,
  resource:
    "learning" | "review" | "practice" | "bookmarks" | "artifacts" | "progress",
  ...keys: ReadonlyArray<string | number>
) {
  // This is an in-memory cache key revision, not a storage schema version.
  return [
    "testerlab-data",
    1,
    scope.mode,
    scope.id,
    scope.generation,
    resource,
    ...keys,
  ] as const;
}
