import { GUEST_KEY } from "../../../utils/guestProgress.ts";
import type { UserDataDatabase } from "../local/dataDatabase.ts";
import { assertGuestOwner, type GuestDataOwner } from "../local/localOwner.ts";
import { isJsonRecord } from "./lessonContract.ts";
import {
  InvalidLegacyDataError,
  type LegacyContent,
  planLegacyMigration,
} from "./legacyPlan.ts";

export type LegacyMigrationOutcome =
  "NONE" | "MIGRATED" | "SOURCE_CHANGED" | "INVALID" | "STORAGE_FAILED";

type LegacySource = Pick<Storage, "getItem" | "removeItem">;

export async function migrateLegacyGuest(
  db: UserDataDatabase,
  owner: GuestDataOwner,
  catalog: LegacyContent,
  source: LegacySource,
  // The cutover caller must coordinate writes to the old storage key across
  // tabs. This routine never removes data for a stale or unknown owner.
  underLegacyWriteBarrier: (
    work: () => Promise<LegacyMigrationOutcome>,
  ) => Promise<LegacyMigrationOutcome>,
): Promise<LegacyMigrationOutcome> {
  try {
    return await underLegacyWriteBarrier(async () => {
      if (!owner.isCurrent()) return "SOURCE_CHANGED";
      const raw = source.getItem(GUEST_KEY);
      if (raw === null) return "NONE";

      const plan = planLegacyMigration(raw, catalog);
      if (owner.ownerKey !== `guest:${plan.guestId}`) return "SOURCE_CHANGED";
      const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(raw),
      );
      const fingerprint = [...new Uint8Array(digest)]
        .map((n) => n.toString(16).padStart(2, "0"))
        .join("");
      if (source.getItem(GUEST_KEY) !== raw) return "SOURCE_CHANGED";
      const outcome = await db.transaction(
        "rw",
        [
          db.guestLessonProgress,
          db.guestQuestionProgress,
          db.guestPracticeProgress,
          db.legacyMigrationEvidence,
          db.metadata,
        ],
        async () => {
          await assertGuestOwner(db, owner);
          const marker = await db.metadata.get("legacyMigration");
          if (marker) {
            return isJsonRecord(marker.value) &&
              marker.value.fingerprint === fingerprint &&
              marker.value.committed === true
              ? "MIGRATED"
              : "SOURCE_CHANGED";
          }
          const counts = await Promise.all([
            db.guestLessonProgress.count(),
            db.guestQuestionProgress.count(),
            db.guestPracticeProgress.count(),
            db.legacyMigrationEvidence.count(),
          ]);
          if (counts.some(Boolean)) return "SOURCE_CHANGED";
          await db.guestLessonProgress.bulkAdd(plan.lessons);
          await db.guestQuestionProgress.bulkAdd(plan.questions);
          await db.guestPracticeProgress.bulkAdd(plan.practices);
          await db.legacyMigrationEvidence.bulkAdd(plan.evidence);
          await assertGuestOwner(db, owner);
          await db.metadata.add({
            key: "legacyMigration",
            value: { fingerprint, outcome: "MIGRATED", committed: true },
          });
          return "MIGRATED";
        },
      );
      if (outcome !== "MIGRATED") return outcome;
      // Keep the read/compare/delete inside a metadata transaction holding the
      // owner fence. Source mutations outside the barrier are not overwritten.
      return await db.transaction("r", db.metadata, async () => {
        await assertGuestOwner(db, owner);
        if (source.getItem(GUEST_KEY) !== raw) return "SOURCE_CHANGED";
        source.removeItem(GUEST_KEY);
        return source.getItem(GUEST_KEY) === null
          ? "MIGRATED"
          : "SOURCE_CHANGED";
      });
    });
  } catch (error) {
    return error instanceof InvalidLegacyDataError
      ? "INVALID"
      : "STORAGE_FAILED";
  }
}
