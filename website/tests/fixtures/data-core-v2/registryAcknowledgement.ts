import type { SupabaseClient } from "@supabase/supabase-js";
import type Dexie from "dexie";
import type { PracticeArtifact } from "../../../src/features/data-core/dataContracts.ts";
import type { TargetOwnerFence } from "../../../src/features/data-core/local/dataDatabaseV2.ts";
import { createBrowserTargetQueue } from "../../../src/features/data-core/sync/browserTargetQueue.ts";
import type {
  QueuedRegistryMutation,
  RegistryDisposition,
} from "../../../src/features/data-core/sync/registryQueueV2.ts";
import { createTargetPracticeSession } from "../../../src/features/practice/integration/practiceSession.ts";
import type { AssessmentDefinition } from "../../../src/features/practice/registry/assessPracticeV2.ts";

type Reply = {
  data: unknown;
  error: { code: string; message: string } | null;
  status: number;
};
const definition = {
  id: "practice-1",
  version: 1,
  engineVersion: 1,
  type: "DOCUMENTATION_EDITOR",
  componentKey: "system-observation",
  assessmentMethod: "UNASSESSED",
  status: "published",
  config: { topics: ["cpu"], offerNotes: true },
} satisfies AssessmentDefinition;

export function registryAcknowledgementScenarios(
  target: () => Dexie,
  seed: (db: Dexie) => Promise<unknown>,
  fence: TargetOwnerFence,
) {
  let queue: ReturnType<typeof createBrowserTargetQueue> | undefined;
  let session: ReturnType<typeof createTargetPracticeSession> | undefined;
  let db: Dexie;
  let active = true;
  let details = new Map<string, PracticeArtifact>();
  let sent: {
    name: string;
    args: Record<string, unknown>;
    ack: (value: Reply) => void;
  }[] = [];
  let dispositions: RegistryDisposition[] = [];
  let originalDrain: ReturnType<typeof Promise.withResolvers<void>>;
  let parked = false;
  let signals = new Map<string, AbortController>();

  return {
    async seedRegistryAck() {
      const connection = target();
      try {
        await connection.open();
        await seed(connection);
      } finally {
        connection.close();
      }
    },
    async startRegistryAck(
      peer: boolean,
      generation = fence.generation,
      ownerKey = fence.ownerKey,
    ) {
      db = target();
      await db.open();
      originalDrain = Promise.withResolvers<void>();
      const owner = { ...fence, ownerKey, generation, isCurrent: () => active };
      const client = {
        schema: () => ({
          rpc(name: string, args: Record<string, unknown>) {
            if (name === "get_artifact_detail") {
              const artifact = details.get(String(args.p_artifact_id));
              const reply = Promise.resolve(
                artifact
                  ? { data: artifact, error: null, status: 200 }
                  : {
                      data: null,
                      error: { code: "P0001", message: "NOT_FOUND" },
                      status: 404,
                    },
              );
              return Object.assign(reply, { abortSignal: () => reply });
            }
            const { promise, resolve } = Promise.withResolvers<Reply>();
            sent.push({ name, args, ack: resolve });
            return Object.assign(promise, { abortSignal: () => promise });
          },
        }),
      } as unknown as SupabaseClient;
      queue = createBrowserTargetQueue({
        db,
        client,
        fence: owner,
        expectation: { schemaVersion: 1, contentDigest: "a".repeat(64) },
        shared: async (work) => {
          // Stop only the originating tab's first competing drain. Both
          // production queues still dispatch through real per-owner Web Locks.
          if (
            !peer &&
            !parked &&
            (await db.table("pendingOperations").count()) > 0
          ) {
            parked = true;
            await originalDrain.promise;
          }
          return work();
        },
        lessonScopes: () => [],
        practiceScopes: () => [],
        retryAfter: () => undefined,
        onAcknowledgement: () => {},
        // Intentionally drop all peer notifications: IDB must be sufficient.
        onRegistryDisposition: (value) => dispositions.push(value),
      });
      session = createTargetPracticeSession(
        {
          db,
          client,
          fence: owner,
          sessionOwner: () => fence.ownerKey.slice(8),
          contentCompatible: () => true,
          commitRegistry: queue.commit,
        },
        definition,
      );
    },
    registryAckCommit(request: QueuedRegistryMutation, resume = false) {
      const signal = new AbortController();
      signals.set(request.input.operationId, signal);
      return queue!.commit(request, signal.signal, resume ? "resume" : "start");
    },
    registryAckSave(
      input: Extract<
        QueuedRegistryMutation,
        { kind: "SAVE_ARTIFACT" }
      >["input"],
      resume = false,
    ) {
      const signal = new AbortController();
      signals.set(input.operationId, signal);
      return session!.saveArtifact(
        input,
        signal.signal,
        resume ? "resume" : "start",
      );
    },
    registryAckCancel(operationId: string) {
      signals.get(operationId)?.abort();
    },
    registryAckReleaseOrigin() {
      originalDrain.resolve();
    },
    registryAckOriginParked() {
      return parked;
    },
    registryAckSetDetail(detail: PracticeArtifact) {
      details.set(detail.id, detail);
    },
    registryAckRemoveDetail(id: string) {
      details.delete(id);
    },
    registryAckDelete(id: string, operationId: string, resume = false) {
      return session!.deleteArtifact(
        id,
        operationId,
        undefined,
        resume ? "resume" : "start",
      );
    },
    registryAckSignal(event: RegistryDisposition) {
      queue!.receiveRegistryDisposition(event);
    },
    registryAckCalls() {
      return sent.map(({ name, args }) => ({ name, args }));
    },
    registryAckReply(index: number, data: unknown, error?: string) {
      sent[index]?.ack({
        data,
        error: error ? { code: "P0001", message: error } : null,
        status: error ? 400 : 200,
      });
    },
    async registryAckDiscard(operationId: string) {
      return queue!.disposeRegistryFailure(operationId, "discard");
    },
    async registryAckState() {
      return {
        pending: await db.table("pendingOperations").count(),
        cache: await db.table("accountCache").toArray(),
        dispositions,
      };
    },
    registryAckClose() {
      active = false;
      queue?.dispose();
      originalDrain?.resolve();
      db?.close();
    },
  };
}
