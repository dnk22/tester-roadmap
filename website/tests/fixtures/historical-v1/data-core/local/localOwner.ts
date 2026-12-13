import { ObsoleteDataOwnerError } from "../../../../../src/features/data-core/local/obsoleteDataOwner.ts";
export { ObsoleteDataOwnerError } from "../../../../../src/features/data-core/local/obsoleteDataOwner.ts";
import { type UserDataDatabase } from "./dataDatabase.ts";

export type GuestDataOwner = Readonly<{
  ownerKey: `guest:${string}`;
  generation: string;
  isCurrent: () => boolean;
}>;

export async function assertGuestOwner(
  db: UserDataDatabase,
  owner: GuestDataOwner,
) {
  const [activeOwner, generation] = await db.metadata.bulkGet([
    "activeOwner",
    "dataGeneration",
  ]);
  if (
    !owner.isCurrent() ||
    activeOwner?.value !== owner.ownerKey ||
    generation?.value !== owner.generation
  )
    throw new ObsoleteDataOwnerError();
}
