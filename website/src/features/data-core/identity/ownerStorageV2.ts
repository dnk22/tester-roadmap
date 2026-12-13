import type { Dexie, Transaction } from "dexie";
import { isOperationId } from "../learning/lessonContract.ts";
import {
  isTargetOwnerKey,
  TARGET_DATABASE_VERSION,
  targetGuestBusinessStores,
  targetOwnerScopedStores,
  type TargetOwnerKey,
} from "../local/dataDatabaseV2.ts";

type Metadata = { key: string; value: unknown };
export type ResolvedTargetIdentity =
  { mode: "guest" } | { mode: "account"; userId: string };
export type TargetOwnerState = {
  activeOwner: TargetOwnerKey | null;
  guestId: string | null;
  generation: string | null;
};
type TransitionToken = { before: TargetOwnerState; barrier: string };

export class TargetOwnerStorageError extends Error {
  constructor(readonly reason: "STORAGE_ERROR" | "STALE_OWNER") {
    super(reason);
  }
}

export class TargetPendingWorkRemains extends Error {}

const identifiers = [
  "schemaVersion",
  "activeOwner",
  "guestId",
  "dataGeneration",
] as const;

function sameState(left: TargetOwnerState, right: TargetOwnerState) {
  return (
    left.activeOwner === right.activeOwner &&
    left.generation === right.generation &&
    left.guestId === right.guestId
  );
}

function table(tx: Transaction) {
  return tx.table<Metadata, string>("metadata");
}

async function read(tx: Transaction): Promise<TargetOwnerState> {
  const [schema, active, guest, epoch] = await table(tx).bulkGet([
    ...identifiers,
  ]);
  const activeOwner = active?.value ?? null;
  const guestId = guest?.value ?? null;
  const generation = epoch?.value ?? null;
  if (schema?.value !== TARGET_DATABASE_VERSION)
    throw new TargetOwnerStorageError("STALE_OWNER");
  if (
    (activeOwner !== null && !isTargetOwnerKey(activeOwner)) ||
    (guestId !== null && !isOperationId(guestId)) ||
    (generation !== null && !isOperationId(generation)) ||
    (generation === null && (activeOwner !== null || guestId !== null)) ||
    (activeOwner?.startsWith("guest:") && activeOwner !== `guest:${guestId}`) ||
    (activeOwner?.startsWith("account:") && guestId !== null)
  )
    throw new TargetOwnerStorageError("STORAGE_ERROR");
  return { activeOwner, guestId, generation };
}

async function write(tx: Transaction, state: TargetOwnerState) {
  await table(tx).bulkPut([
    { key: "activeOwner", value: state.activeOwner },
    { key: "guestId", value: state.guestId },
    { key: "dataGeneration", value: state.generation },
  ]);
  return state;
}

/** The caller holds the existing cross-tab Auth lock. A persisted CAS also
 * fences UI callbacks and previously served tabs outside that lock. */
export function createTargetOwnerStorage(
  db: Dexie,
  newId: () => string = () => crypto.randomUUID(),
) {
  function rotate(previous: string | null) {
    const value = newId();
    if (!isOperationId(value) || value === previous)
      throw new TargetOwnerStorageError("STORAGE_ERROR");
    return value;
  }

  function assign(
    target: ResolvedTargetIdentity,
    generation: string,
    previousGuest?: string,
  ): TargetOwnerState {
    if (target.mode === "account") {
      if (!isOperationId(target.userId))
        throw new TargetOwnerStorageError("STORAGE_ERROR");
      return {
        activeOwner: `account:${target.userId}`,
        guestId: null,
        generation,
      };
    }
    const guestId = previousGuest ?? rotate(generation);
    return { activeOwner: `guest:${guestId}`, guestId, generation };
  }

  async function claim(tx: Transaction, before: TargetOwnerState) {
    if (!sameState(await read(tx), before))
      throw new TargetOwnerStorageError("STALE_OWNER");
  }

  async function checkBarrier(tx: Transaction, token: TransitionToken) {
    await claim(tx, {
      activeOwner: null,
      guestId: token.before.guestId,
      generation: token.barrier,
    });
  }

  async function clearOwnerTables(tx: Transaction) {
    for (const name of targetOwnerScopedStores) await tx.table(name).clear();
  }

  const ownerTables = ["metadata", ...targetOwnerScopedStores];
  return {
    read: () => db.transaction("r", "metadata", read),
    async begin<T>(
      before: TargetOwnerState,
      capture?: (tx: Transaction) => Promise<T>,
      requireEmptyPending = false,
    ) {
      const barrier = rotate(before.generation);
      const tables = [
        "metadata",
        ...(capture ? targetGuestBusinessStores : []),
        ...(requireEmptyPending ? ["pendingOperations"] : []),
      ];
      return db.transaction("rw", tables, async (tx) => {
        await claim(tx, before);
        if (
          requireEmptyPending &&
          (await tx.table("pendingOperations").count()) !== 0
        )
          throw new TargetPendingWorkRemains();
        if (capture && !before.activeOwner?.startsWith("guest:"))
          throw new TargetOwnerStorageError("STALE_OWNER");
        const snapshot = capture ? await capture(tx) : undefined;
        await write(tx, { ...before, activeOwner: null, generation: barrier });
        return { before, barrier, snapshot };
      });
    },
    async restore(token: TransitionToken) {
      return db.transaction("rw", "metadata", async (tx) => {
        await checkBarrier(tx, token);
        return write(tx, {
          ...token.before,
          generation: rotate(token.barrier),
        });
      });
    },
    async finish(token: TransitionToken, target: ResolvedTargetIdentity) {
      return db.transaction("rw", ownerTables, async (tx) => {
        await checkBarrier(tx, token);
        const next = assign(target, rotate(token.barrier));
        await clearOwnerTables(tx);
        return write(tx, next);
      });
    },
    async reconcile(target: ResolvedTargetIdentity) {
      return db.transaction("rw", ownerTables, async (tx) => {
        const current = await read(tx);
        if (
          (target.mode === "account" &&
            current.activeOwner === `account:${target.userId}`) ||
          (target.mode === "guest" && current.activeOwner?.startsWith("guest:"))
        )
          return current;

        const generation = rotate(current.generation);
        // Restore an interrupted Guest only after the same SDK confirms
        // Guest. An Account barrier without a guestId must never reown data.
        if (
          target.mode === "guest" &&
          current.activeOwner === null &&
          current.guestId
        )
          return write(tx, assign(target, generation, current.guestId));

        const next = assign(target, generation);
        if (current.activeOwner === null && current.generation === null) {
          const counts = await Promise.all(
            targetOwnerScopedStores.map((name) => tx.table(name).count()),
          );
          if (counts.some((n) => n !== 0))
            throw new TargetOwnerStorageError("STORAGE_ERROR");
        } else await clearOwnerTables(tx);
        return write(tx, next);
      });
    },
  };
}
