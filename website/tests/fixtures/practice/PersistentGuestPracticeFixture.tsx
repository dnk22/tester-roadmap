import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import Dexie from "dexie";
import type { Locale } from "../../../src/i18n/locales.ts";
import { DATA_DATABASE_NAME } from "../../../src/features/data-core/local/dataDatabaseSchema.ts";
import type { JsonObject } from "../../../src/features/data-core/dataContracts.ts";
import {
  registerTargetDataSchema,
  type TargetOwnerFence,
} from "../../../src/features/data-core/local/dataDatabaseV2.ts";
import type { TargetPracticeDraft } from "../../../src/features/data-core/local/draftsV2.ts";
import { submitTargetGuestPractice } from "../../../src/features/data-core/practice/guestPracticePersistenceV2.ts";
import {
  practiceDraftMatchesSubmission,
  restoreTargetPracticeDraft,
  writeTargetPracticeDraft,
} from "../../../src/features/data-core/practice/practiceDraftsTargetV2.ts";
import { resolvePracticePersistence } from "../../../src/features/practice/registry/assessPracticeV2.ts";
import type { PracticeExerciseProps } from "../../../src/features/practice/shared/practiceExercise.ts";
import type { PracticeWorkspaceFeedback } from "../../../src/features/practice/shared/PracticeWorkspace.tsx";
import type { RepresentativeFixtureData } from "./representativeFixtureData.ts";

const guestId = "50000000-0000-4000-8000-000000000001";
const generation = "50000000-0000-4000-8000-000000000002";
const ownerKey = `guest:${guestId}` as const;

function openFixtureDatabase() {
  const db = new Dexie(DATA_DATABASE_NAME);
  registerTargetDataSchema(db, { newGeneration: () => generation });
  return db;
}

type FixtureSession = {
  db: Dexie;
  fence: TargetOwnerFence;
  persisted: TargetPracticeDraft | null;
};

export default function PersistentGuestPracticeFixture({
  Feature,
  view,
  locale,
}: {
  Feature: ComponentType<PracticeExerciseProps>;
  view: RepresentativeFixtureData["views"]["vi"];
  locale: Locale;
}) {
  const definition = view.definition;
  const blank = () =>
    resolvePracticePersistence(definition)?.draft?.blank() ?? {};
  const [draft, setDraft] = useState<JsonObject>(blank);
  const [ready, setReady] = useState(false);
  const [feedback, setFeedback] = useState<PracticeWorkspaceFeedback>();
  const [saved, setSaved] = useState(false);
  const [confirmedCount, setConfirmedCount] = useState(0);
  const session = useRef<FixtureSession>(null);
  const changes = useRef<Promise<unknown>>(Promise.resolve());
  const formRevision = useRef(0);
  const durableRevision = useRef(0);
  const submitting = useRef(false);
  const error = () =>
    setFeedback({
      kind: "error",
      message:
        locale === "vi"
          ? "Chưa thể lưu bản nháp thử nghiệm."
          : "Could not save the fixture draft.",
    });

  useEffect(() => {
    let active = true;
    const db = openFixtureDatabase();
    const fence: TargetOwnerFence = {
      ownerKey,
      generation,
      isCurrent: () => active,
    };
    async function initialize() {
      await db.open();
      await db.transaction("rw", ["metadata"], async () => {
        const metadata = db.table("metadata");
        if (!(await metadata.get("activeOwner")))
          await metadata.bulkPut([
            { key: "schemaVersion", value: 2 },
            { key: "activeOwner", value: ownerKey },
            { key: "dataGeneration", value: generation },
            { key: "guestId", value: guestId },
          ]);
      });
      const local = await restoreTargetPracticeDraft(db, fence, definition);
      if (!active) return;
      if (
        !local.ok ||
        (local.value.kind !== "ABSENT" && local.value.kind !== "EDITING")
      ) {
        setFeedback({ kind: "error" });
        return;
      }
      const persisted =
        local.value.kind === "EDITING" ? local.value.draft : null;
      session.current = { db, fence, persisted };
      if (persisted) setDraft(persisted.data);
      setConfirmedCount(
        await db
          .table("guestPracticeAttempts")
          .filter((row) => row.practiceId === definition.id)
          .count(),
      );
      if (active) {
        setReady(true);
        setSaved(true);
      }
    }
    void initialize().catch(() => {
      if (active) setFeedback({ kind: "error" });
    });
    return () => {
      active = false;
      session.current = null;
      db.close();
    };
  }, [definition]);

  function edit(data: JsonObject) {
    const state = session.current;
    if (!state) return;
    const revision = ++formRevision.current;
    setDraft(data);
    setFeedback(undefined);
    setSaved(false);
    changes.current = changes.current
      .then(async () => {
        if (!state.fence.isCurrent()) return;
        const result = await writeTargetPracticeDraft({
          db: state.db,
          fence: state.fence,
          definition,
          change: {
            kind: "EDIT",
            expectedUpdatedAt: state.persisted?.updatedAt ?? null,
            data,
          },
          now: Date.now(),
        });
        if (!state.fence.isCurrent()) return;
        if (!result.ok) {
          if (revision === formRevision.current) error();
          return;
        }
        state.persisted = result.value;
        durableRevision.current = revision;
        if (revision === formRevision.current) setSaved(true);
      })
      .catch(error);
  }

  function submit() {
    const state = session.current;
    if (
      !state ||
      !saved ||
      formRevision.current !== durableRevision.current ||
      submitting.current
    )
      return;
    const revision = formRevision.current;
    submitting.current = true;
    setFeedback({ kind: "pending" });
    changes.current = changes.current
      .then(async () => {
        const persisted = state.persisted;
        if (
          !persisted ||
          !state.fence.isCurrent() ||
          revision !== durableRevision.current ||
          revision !== formRevision.current
        ) {
          error();
          return;
        }
        const assessed = practiceDraftMatchesSubmission(
          definition,
          persisted,
          crypto.randomUUID(),
        );
        if (!assessed) {
          error();
          return;
        }
        const response = await submitTargetGuestPractice({
          db: state.db,
          fence: state.fence,
          definition,
          submission: assessed.submission,
          expectedUpdatedAt: persisted.updatedAt,
        });
        if (!state.fence.isCurrent()) return;
        if (!response.ok || response.value.kind !== "COMMITTED") {
          error();
          return;
        }
        state.persisted = null;
        const attempt = response.value.attempt;
        const outcome = assessed.outcome;
        if (attempt.assessmentResult !== outcome.assessmentResult) {
          error();
          return;
        }
        setFeedback({
          kind: "result",
          outcome: {
            ...outcome,
            completed: attempt.completionStatus === "COMPLETED",
          },
        });
        setConfirmedCount(
          await state.db
            .table("guestPracticeAttempts")
            .filter((row) => row.practiceId === definition.id)
            .count(),
        );
      })
      .catch(error)
      .finally(() => {
        submitting.current = false;
      });
  }

  function reset() {
    const state = session.current;
    if (!state || submitting.current) return;
    const revision = ++formRevision.current;
    setFeedback(undefined);
    setSaved(false);
    changes.current = changes.current
      .then(async () => {
        if (!state.fence.isCurrent()) return;
        if (state.persisted) {
          const reset = await writeTargetPracticeDraft({
            db: state.db,
            fence: state.fence,
            definition,
            change: {
              kind: "RESET",
              expectedUpdatedAt: state.persisted.updatedAt,
            },
            now: Date.now(),
          });
          if (!reset.ok) {
            error();
            return;
          }
          state.persisted = reset.value;
        }
        if (!state.fence.isCurrent()) return;
        if (revision !== formRevision.current) return;
        durableRevision.current = revision;
        setDraft(blank());
        setSaved(true);
      })
      .catch(error);
  }

  return (
    <section
      data-fixture-draft-saved={String(saved)}
      data-fixture-attempts={confirmedCount}
    >
      <Suspense fallback={<p role="status">…</p>}>
        <Feature
          locale={locale}
          content={view}
          metadata={definition}
          config={definition.config}
          lifecycle={{
            draft,
            locked: !ready || feedback?.kind === "pending",
            canSubmit: saved,
            feedback,
            edit,
            submit,
            reset,
          }}
        />
      </Suspense>
    </section>
  );
}
