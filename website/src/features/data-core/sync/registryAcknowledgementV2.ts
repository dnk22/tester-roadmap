import type { Transaction } from "dexie";
import type { JsonObject } from "../dataContracts.ts";
import {
  assertTargetOwner,
  type TargetOwnerFence,
} from "../local/dataDatabaseV2.ts";
import { targetCacheEvictions, type TargetCacheRow } from "./cacheV2.ts";
import type { TargetDataResult } from "./errorsV2.ts";
import type { PackedTargetMutation } from "./pendingV2.ts";

const prefix = "registry-ack:v2:";
const ttl = 5 * 60_000;
const limit = 64;
const states = {
  pending: "REGISTRY_PENDING",
  unknown: "REGISTRY_UNVERIFIED",
  discarded: "REGISTRY_DISCARDED",
} as const;
type Unconfirmed = (typeof states)[keyof typeof states];
export type RegistryResult<T> =
  TargetDataResult<T> | { ok: false; reason: Unconfirmed };
export type RegistryMode = "start" | "resume";

export function unconfirmed(state: keyof typeof states) {
  return { ok: false as const, reason: states[state] };
}

export function registryFeedback(
  reason: unknown,
):
  | "registryMutationPending"
  | "registryMutationUnverified"
  | "registryMutationDiscarded"
  | undefined {
  switch (reason) {
    case "REGISTRY_PENDING":
      return "registryMutationPending";
    case "REGISTRY_UNVERIFIED":
      return "registryMutationUnverified";
    case "REGISTRY_DISCARDED":
      return "registryMutationDiscarded";
    default:
      return undefined;
  }
}

function canonical(value: JsonObject[string]): string {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object")
    return (
      "{" +
      Object.keys(value)
        .sort()
        .map((key) => JSON.stringify(key) + ":" + canonical(value[key]!))
        .join(",") +
      "}"
    );
  return JSON.stringify(value);
}

export function matchingRegistryRequest(
  a: PackedTargetMutation,
  b: PackedTargetMutation,
) {
  return (
    a.operationId === b.operationId &&
    a.operationType === b.operationType &&
    a.schemaVersion === b.schemaVersion &&
    canonical(a.payload) === canonical(b.payload)
  );
}

// Never persist an artifact body in acknowledgement records. Hash outside IDB transactions.
export async function registryRequestFingerprint(packed: PackedTargetMutation) {
  const { operationId, operationType, schemaVersion, payload } = packed;
  const bytes = new TextEncoder().encode(
    canonical({ operationId, operationType, schemaVersion, payload }),
  );
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

function identity(owner: TargetOwnerFence, operationId: string) {
  return [
    owner.ownerKey.slice("account:".length),
    prefix + owner.generation + ":" + operationId,
  ] as [string, string];
}

export async function readRegistryAcknowledgement(
  tx: Transaction,
  owner: TargetOwnerFence,
  operationId: string,
  fingerprint: string,
  now: number,
) {
  await assertTargetOwner(tx, owner);
  const [uid, key] = identity(owner, operationId);
  const row = await tx
    .table<TargetCacheRow, [string, string]>("accountCache")
    .get([uid, key]);
  if (
    !row ||
    row.userId !== uid ||
    row.cacheKey !== key ||
    row.schemaVersion !== 2 ||
    row.updatedAt > now ||
    row.expiresAt !== row.updatedAt + ttl ||
    row.expiresAt <= now
  )
    return undefined;
  if (row.data.state === "discarded") return "discarded";
  if (row.data.state === "confirmed")
    return row.data.fingerprint === fingerprint ? "confirmed" : "conflict";
  return undefined;
}

export async function storeRegistryAcknowledgement(
  tx: Transaction,
  owner: TargetOwnerFence,
  operationId: string,
  data: { state: "confirmed"; fingerprint: string } | { state: "discarded" },
  now: number,
) {
  await assertTargetOwner(tx, owner);
  const [uid, key] = identity(owner, operationId);
  const table = tx.table<TargetCacheRow, [string, string]>("accountCache");
  // Same existing cache envelope, actor namespace and cleanup; no new durable schema.
  await table.put({
    userId: uid,
    cacheKey: key,
    data,
    updatedAt: now,
    expiresAt: now + ttl,
    schemaVersion: 2,
  });
  const rows = await table.where("userId").equals(uid).toArray();
  const over = rows
    .filter(
      (row) =>
        row.cacheKey.startsWith(prefix) &&
        row.cacheKey !== key &&
        row.expiresAt > now,
    )
    .sort(
      (a, b) =>
        b.updatedAt - a.updatedAt || a.cacheKey.localeCompare(b.cacheKey),
    )
    .slice(limit - 1)
    .map(({ cacheKey }) => cacheKey);
  await table.bulkDelete(
    [...new Set([...targetCacheEvictions(rows, uid, now), ...over])].map(
      (k) => [uid, k],
    ),
  );
}
