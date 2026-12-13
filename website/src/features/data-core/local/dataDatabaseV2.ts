import type Dexie from "dexie";
import type { Transaction } from "dexie";
import { z } from "astro/zod";
import {
  DATA_DATABASE_NAME,
  DATA_DATABASE_STORES_V1,
} from "./dataDatabaseSchema.ts";
import {
  artifactRowV2Schema,
  bookmarkRowV2Schema,
  dailyActivityRowV2Schema,
  lessonRowV2Schema,
  practiceAttemptRowV2Schema,
  practiceProgressRowV2Schema,
  questionRowV2Schema,
} from "./recordsV2.ts";
import { guestQuizRowSchema } from "../history/historyV2.ts";
import { isOperationId } from "../learning/lessonContract.ts";
import { ObsoleteDataOwnerError } from "./obsoleteDataOwner.ts";

export const TARGET_DATABASE_VERSION = 2;
export const V2_SCHEMA_DELTA = Object.freeze({
  guestModuleQuizPasses: "[moduleId+assessmentVersion], moduleId",
  legacyMigrationEvidence: null,
});
export const targetGuestBusinessStores = [
  "guestLessonProgress",
  "guestQuestionProgress",
  "guestQuizAttempts",
  "guestModuleQuizPasses",
  "guestPracticeProgress",
  "guestPracticeAttempts",
  "guestArtifacts",
  "guestBookmarks",
  "guestActivityDaily",
] as const;
export const targetOwnerScopedStores = [
  ...targetGuestBusinessStores,
  "guestOperationReceipts",
  "accountCache",
  "pendingOperations",
  "quizDrafts",
  "practiceDrafts",
] as const;

export type TargetOwnerKey = `guest:${string}` | `account:${string}`;
export function isTargetOwnerKey(value: unknown): value is TargetOwnerKey {
  return (
    typeof value === "string" &&
    ((value.startsWith("guest:") && isOperationId(value.slice(6))) ||
      (value.startsWith("account:") && isOperationId(value.slice(8))))
  );
}
export type TargetOwnerFence = Readonly<{
  ownerKey: TargetOwnerKey;
  generation: string;
  isCurrent: () => boolean;
}>;

type UpgradeCatalog = Readonly<{
  ids: Readonly<
    Record<
      "DOMAIN" | "MODULE" | "LESSON" | "QUESTION" | "PRACTICE",
      ReadonlySet<string>
    >
  >;
}>;
type Issue = { store: string; count: number };
export class TargetUpgradeBlocked extends Error {
  readonly issues: readonly Issue[];
  constructor(issues: readonly Issue[]) {
    super(
      "IndexedDB target preparation blocked: " +
        issues.map(({ store, count }) => store + "=" + count).join(", "),
    );
    this.name = "TargetUpgradeBlocked";
    this.issues = issues;
  }
}

const metadataSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    activeOwner: z.custom<TargetOwnerKey>(isTargetOwnerKey).nullable(),
    guestId: z.string().refine(isOperationId).nullable(),
    dataGeneration: z.string().refine(isOperationId).nullable(),
  })
  .refine(
    (row) =>
      (row.activeOwner === null &&
        row.dataGeneration === null &&
        row.guestId === null) ||
      (row.dataGeneration !== null &&
        (row.activeOwner?.startsWith("account:")
          ? row.guestId === null
          : row.activeOwner === "guest:" + row.guestId)),
  );

export async function assertTargetOwner(
  tx: Transaction,
  fence: TargetOwnerFence,
) {
  const [version, active, generation] = await tx
    .table("metadata")
    .bulkGet(["schemaVersion", "activeOwner", "dataGeneration"]);
  if (
    !fence.isCurrent() ||
    !isTargetOwnerKey(fence.ownerKey) ||
    !isOperationId(fence.generation) ||
    version?.value !== TARGET_DATABASE_VERSION ||
    active?.value !== fence.ownerKey ||
    generation?.value !== fence.generation
  )
    throw new ObsoleteDataOwnerError();
}

function rowMatches<T>(
  schema: z.ZodType<T>,
  value: unknown,
  predicate: (data: T) => boolean,
) {
  const parsed = schema.safeParse(value);
  return parsed.success && predicate(parsed.data);
}

export async function inspectV1ForTarget(
  tx: Transaction,
  catalog?: UpgradeCatalog,
) {
  const counts: Issue[] = [];
  const metadata = tx.table("metadata");
  const [version, active, guest, generation] = await metadata.bulkGet([
    "schemaVersion",
    "activeOwner",
    "guestId",
    "dataGeneration",
  ]);
  const original = metadataSchema.safeParse({
    schemaVersion:
      version?.value ?? ((await metadata.count()) === 0 ? 1 : null),
    activeOwner: active?.value ?? null,
    guestId: guest?.value ?? null,
    dataGeneration: generation?.value ?? null,
  });
  if (!original.success) counts.push({ store: "metadata", count: 1 });

  const canKeepGuest = !!original.data?.activeOwner?.startsWith("guest:");
  const known = (kind: keyof UpgradeCatalog["ids"], id: string) =>
    catalog?.ids[kind].has(id) === true;
  const compatible: Readonly<Record<string, (value: unknown) => boolean>> = {
    guestLessonProgress: (value) =>
      rowMatches(lessonRowV2Schema, value, (row) =>
        known("LESSON", row.lessonId),
      ),
    guestQuestionProgress: (value) =>
      rowMatches(questionRowV2Schema, value, (row) =>
        known("QUESTION", row.questionId),
      ),
    guestQuizAttempts: (value) =>
      rowMatches(
        guestQuizRowSchema,
        value,
        (row) =>
          (row.scopeType === "GLOBAL" || known(row.scopeType, row.scopeId)) &&
          row.answers.every(
            (answer) =>
              known("QUESTION", answer.questionId) &&
              known("LESSON", answer.questionSnapshot.lessonId),
          ),
      ),
    guestPracticeProgress: (value) =>
      rowMatches(practiceProgressRowV2Schema, value, (row) =>
        known("PRACTICE", row.practiceId),
      ),
    guestPracticeAttempts: (value) =>
      rowMatches(practiceAttemptRowV2Schema, value, (row) =>
        known("PRACTICE", row.practiceId),
      ),
    guestArtifacts: (value) =>
      rowMatches(artifactRowV2Schema, value, (row) =>
        known("PRACTICE", row.practiceId),
      ),
    guestBookmarks: (value) =>
      rowMatches(bookmarkRowV2Schema, value, (row) =>
        known(row.targetType, row.targetId),
      ),
    guestActivityDaily: (value) =>
      dailyActivityRowV2Schema.safeParse(value).success,
  };

  for (const [store, accepted] of Object.entries(compatible)) {
    let count = 0;
    await tx.table(store).each((row) => {
      if (!canKeepGuest || !accepted(row)) count++;
    });
    if (count) counts.push({ store, count });
  }
  // Do not convert an old draft/pending payload or replay its receipt as v2.
  for (const store of [
    "guestOperationReceipts",
    "pendingOperations",
    "quizDrafts",
    "practiceDrafts",
  ]) {
    const count = await tx.table(store).count();
    if (count) counts.push({ store, count });
  }
  return { issues: counts, owner: original.data };
}

// No singleton and no active caller. Call on a closed, isolated Dexie instance.
export function registerTargetDataSchema(
  db: Dexie,
  options?: {
    catalog?: UpgradeCatalog;
    newGeneration?: () => string;
  },
) {
  if (db.name !== DATA_DATABASE_NAME || db.isOpen())
    throw new Error(
      "Target schema requires a closed testerlab-data connection.",
    );
  db.version(1).stores(DATA_DATABASE_STORES_V1);
  db.version(TARGET_DATABASE_VERSION)
    .stores(V2_SCHEMA_DELTA)
    .upgrade(async (tx) => {
      const { issues, owner } = await inspectV1ForTarget(tx, options?.catalog);
      if (issues.length || !owner) throw new TargetUpgradeBlocked(issues);
      // An unowned v1 database must not look like an interrupted Account
      // transition. The schema-version fence alone invalidates old clients.
      const newGeneration = owner.activeOwner
        ? (options?.newGeneration ?? (() => crypto.randomUUID()))()
        : null;
      if (
        owner.activeOwner &&
        (!isOperationId(newGeneration) ||
          newGeneration === owner.dataGeneration)
      )
        throw new TargetUpgradeBlocked([{ store: "metadata", count: 1 }]);
      await tx.table("accountCache").clear();
      await tx.table("metadata").bulkPut([
        { key: "schemaVersion", value: TARGET_DATABASE_VERSION },
        { key: "activeOwner", value: owner.activeOwner },
        { key: "dataGeneration", value: newGeneration },
      ]);
    });
  db.on("populate", (tx) =>
    tx
      .table("metadata")
      .put({ key: "schemaVersion", value: TARGET_DATABASE_VERSION })
      .then(() => undefined),
  );
}
