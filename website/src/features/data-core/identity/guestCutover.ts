import { GUEST_KEY } from "../../../utils/guestProgress.ts";
import { migrateLegacyGuest } from "../learning/legacyMigration.ts";
import type { LegacyContent } from "../learning/legacyPlan.ts";
import { isOperationId } from "../learning/lessonContract.ts";
import type { UserDataDatabase } from "../local/dataDatabase.ts";
import {
  TransitionStorageError,
  type DataTransitionStorage,
} from "./dataTransitionStorage.ts";

// Caller must hold the exclusive transition lock AND have a separate proof
// that old documents cannot write. Their code does not acquire that lock.
export async function prepareGuestCutover(input: {
  db: UserDataDatabase;
  storage: Pick<DataTransitionStorage, "read" | "reconcile">;
  legacy: Pick<Storage, "getItem" | "removeItem">;
  catalog: LegacyContent;
  isGuestAndSafe: () => boolean;
}) {
  const { db, storage, legacy, catalog, isGuestAndSafe } = input;
  if (!isGuestAndSafe()) throw new TransitionStorageError("LEGACY_PENDING");
  if (legacy.getItem(GUEST_KEY) === null) return;
  const previous = await storage.read();
  if (
    previous.activeOwner?.startsWith("account:") ||
    (previous.generation !== null && previous.guestId === null)
  ) {
    // Do not attribute an old key to a fresh Guest after an account transition.
    throw new TransitionStorageError("LEGACY_PENDING");
  }
  if (!isGuestAndSafe()) throw new TransitionStorageError("LEGACY_PENDING");
  const { activeOwner, guestId, generation } = await storage.reconcile({
    mode: "guest",
  });
  if (
    !isOperationId(guestId) ||
    activeOwner !== `guest:${guestId}` ||
    !isOperationId(generation)
  )
    throw new TransitionStorageError("STALE_OWNER");
  const result = await migrateLegacyGuest(
    db,
    {
      ownerKey: `guest:${guestId}`,
      generation,
      isCurrent: isGuestAndSafe,
    },
    catalog,
    legacy,
    (migrate) => migrate(), // Already under the exclusive lock.
  );
  if (result === "STORAGE_FAILED")
    throw new TransitionStorageError("STORAGE_ERROR");
  if (
    (result !== "MIGRATED" && result !== "NONE") ||
    !isGuestAndSafe() ||
    legacy.getItem(GUEST_KEY) !== null
  )
    throw new TransitionStorageError("LEGACY_PENDING");
}
