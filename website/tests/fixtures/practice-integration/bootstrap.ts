// Copied into an isolated Astro build only; never imported by ordinary builds.
import Dexie from "dexie";
import { createClient } from "@supabase/supabase-js";
import { DATA_DATABASE_NAME } from "../../../src/features/data-core/local/dataDatabaseSchema.ts";
import { registerTargetDataSchema } from "../../../src/features/data-core/local/dataDatabaseV2.ts";
import { dispatchOneTargetAccountPractice } from "../../../src/features/data-core/practice/accountPracticePersistenceV2.ts";
import { createTargetPracticeRpc } from "../../../src/features/data-core/practice/practiceRpcV2.ts";
import type { PracticeRpcResult } from "../../../src/features/data-core/practice/practiceRpcContractsV2.ts";
import { createTargetRegistryMutationRpc } from "../../../src/features/data-core/registryMutationRpcV2.ts";
import { publishTargetPracticeHost } from "../../../src/features/practice/integration/practiceHost.ts";
const ownerId = "00000000-0000-4000-8000-000000000397";
const generation = "00000000-0000-4000-8000-000000000398";
async function boot() {
  const db = new Dexie(DATA_DATABASE_NAME);
  registerTargetDataSchema(db);
  await db.open();
  const isAccount = localStorage.getItem("practice-fixture-account") === "1";
  const ownerKey = isAccount
    ? (`account:${ownerId}` as const)
    : (`guest:${ownerId}` as const);
  await db.table("metadata").bulkPut([
    { key: "activeOwner", value: ownerKey },
    { key: "dataGeneration", value: generation },
  ]);
  if (isAccount) await db.table("metadata").delete("guestId");
  else await db.table("metadata").put({ key: "guestId", value: ownerId });
  const client = createClient(location.origin, "isolated-test-public-key", {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const current = () => document.body.dataset.practiceFixtureObsolete !== "1";
  const fence = { ownerKey, generation, isCurrent: current };
  const expected = { schemaVersion: 1, contentDigest: "2".repeat(64) };
  const registry = createTargetRegistryMutationRpc(client, expected, current);
  const rpc = createTargetPracticeRpc(client);
  const listeners = new Set<(value: PracticeRpcResult) => void>();
  async function pump() {
    if (!isAccount) return;
    const sent = await dispatchOneTargetAccountPractice({
      db,
      fence,
      isOnline: () => localStorage.getItem("practice-fixture-offline") !== "1",
      send: (request, signal) => rpc.submit(request, expected, signal),
    });
    if (
      current() &&
      sent.ok &&
      typeof sent.value !== "string" &&
      localStorage.getItem("practice-fixture-silent-ack") !== "1"
    )
      for (const listener of listeners) listener(sent.value.result);
  }
  document.addEventListener("practice-fixture-online", () => void pump());
  publishTargetPracticeHost({
    db,
    client,
    fence,
    sessionOwner: () => (isAccount ? ownerId : null),
    contentCompatible: (definition) => definition.status === "published",
    // The fixture intercepts this Registry port on localhost. The normal
    // application supplies the common Account dispatcher at the cutover.
    commitRegistry: isAccount ? registry : undefined,
    accountQueued: () => void pump(),
    subscribeAccount: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  });
  document.body.dataset.practiceFixtureReady = "1";
}
void boot();
