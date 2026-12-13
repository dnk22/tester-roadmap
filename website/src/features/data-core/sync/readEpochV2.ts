import type { Transaction } from "dexie";

const key = "target-confirmed-read-epoch";
type Row = { key: string; value: unknown };

/** Shared, payload-free fence for late reads after a peer writes. */
export async function targetReadEpoch(tx: Transaction) {
  const row = await tx.table<Row, string>("metadata").get(key);
  const value = row?.value ?? 0;
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)
    throw new Error("Invalid confirmed-read epoch.");
  return value;
}

export async function bumpTargetReadEpoch(tx: Transaction) {
  const previous = await targetReadEpoch(tx);
  if (previous >= Number.MAX_SAFE_INTEGER)
    throw new Error("Confirmed-read epoch exhausted.");
  await tx.table<Row, string>("metadata").put({ key, value: previous + 1 });
}
