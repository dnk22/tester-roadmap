import type { Transaction } from "dexie";
import { assertTargetOwner, type TargetOwnerFence } from "./dataDatabaseV2.ts";
import {
  moduleQuizPassRowSchema,
  type GuestModuleQuizPass,
} from "./recordsV2.ts";

export async function recordFirstTargetModulePass(
  tx: Transaction,
  fence: TargetOwnerFence,
  candidate: GuestModuleQuizPass,
) {
  if (!fence.ownerKey.startsWith("guest:"))
    throw new Error("Guest module pass requires a Guest owner.");
  const row = moduleQuizPassRowSchema.parse(candidate);
  await assertTargetOwner(tx, fence);
  const table = tx.table<GuestModuleQuizPass, [string, number]>(
    "guestModuleQuizPasses",
  );
  const existing = await table.get([row.moduleId, row.assessmentVersion]);
  if (existing) return existing;
  try {
    await assertTargetOwner(tx, fence);
    await table.add(row);
    await assertTargetOwner(tx, fence);
    return row;
  } catch (error) {
    tx.abort();
    throw error;
  }
}
