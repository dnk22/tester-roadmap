import { useEffect, useState, useSyncExternalStore } from "react";
import { auth } from "../../features/auth/authRuntime.ts";
import { useLocale } from "../../i18n/useLocale.ts";
import { t, type MessageKey } from "../../i18n/messages.ts";
import {
  DEMO_LESSON_ID,
  DEMO_PRACTICE_ID,
} from "../../features/demo-data/demoCatalog.ts";
import { createLessonOpenLifecycle } from "../../features/data-core/learning/lessonLifecycle.ts";
import type { PendingRequest } from "../../features/data-core/sync/pendingContract.ts";
import { isIsolatedLearningOrigin } from "../../features/demo-data/originGate.ts";
import { DemoActivity, DemoArtifacts } from "./DemoActivity.tsx";
import { DemoPractice, DemoQuiz } from "./DemoExercise.tsx";

type Page = "learn" | "review" | "practice" | "progress";
type Props = { page: Page; lessonId?: string };
const loadModule = () => import("../../features/demo-data/demoData.ts");
const loadRuntime = () =>
  import("../../features/demo-data/previewRuntime.ts").then(
    ({ getIsolatedDemoRuntime }) => getIsolatedDemoRuntime(),
  );
type Snapshot = import("../../features/demo-data/demoData.ts").DemoSnapshot;

function ownerTag() {
  const state = auth.store.getState();
  return state.status === "authenticated" ? state.user.id : state.status;
}

const serverOwner = () => "initializing";
export default function PreviewDemo(props: Props) {
  const identity = useSyncExternalStore(
    auth.store.subscribe,
    ownerTag,
    serverOwner,
  );
  const [active, setActive] = useState(false);
  useEffect(() => setActive(isIsolatedLearningOrigin()), []);
  return active ? (
    <DemoSurface key={identity} {...props} identity={identity} />
  ) : null;
}

function DemoSurface({
  page,
  lessonId = DEMO_LESSON_ID,
  identity,
}: Props & { identity: string }) {
  const locale = useLocale();
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [feedback, setFeedback] = useState<MessageKey>();
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const current = () => ownerTag() === identity;

  const [opened] = useState(() =>
    createLessonOpenLifecycle({
      async openLesson(input) {
        const [runtime, { recordDemoAction }] = await Promise.all([
          loadRuntime(),
          loadModule(),
        ]);
        return runtime && current()
          ? recordDemoAction(runtime, { kind: "OPEN_LESSON", input })
          : { ok: false as const, reason: "CANCELLED" as const };
      },
    }),
  );

  async function refresh(actualOpen = false) {
    const runtime = await loadRuntime();
    const resolved = await runtime?.host.reconcile();
    if (!current()) return;
    if (!runtime || resolved?.status !== "READY") {
      setSnapshot(undefined);
      setFeedback("previewDataBlocked");
      return;
    }
    if (
      actualOpen &&
      page === "learn" &&
      document.visibilityState === "visible"
    ) {
      const result = await opened.opened(lessonId);
      if (!current()) return;
      if (!result.ok) setFeedback("previewDataWriteError");
    }
    const { loadDemoSnapshot } = await loadModule();
    const result = await loadDemoSnapshot(runtime);
    if (!current()) return;
    if (result.ok) setSnapshot(result.value);
    else {
      setSnapshot(undefined);
      setFeedback("previewDataBlocked");
    }
  }

  useEffect(() => {
    if (identity === "initializing") return;
    if (identity === "error") {
      setFeedback("previewDataBlocked");
      setLoaded(true);
      return;
    }
    let alive = true;
    void (async () => {
      try {
        await refresh(true);
      } catch {
        if (alive && current()) setFeedback("previewDataBlocked");
      } finally {
        if (alive) setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [identity]);

  async function record(request: PendingRequest) {
    if (busy || !current()) return;
    setBusy(true);
    setFeedback(undefined);
    try {
      const runtime = await loadRuntime();
      if (!runtime || !current()) return;
      const { recordDemoAction } = await loadModule();
      const result = await recordDemoAction(runtime, request);
      if (!current()) return;
      if (result.ok && result.value === "saved") {
        setFeedback("saved");
        await refresh();
      } else {
        setFeedback(
          result.ok ? "previewAttemptPending" : "previewDataWriteError",
        );
      }
    } catch {
      if (current()) setFeedback("previewDataWriteError");
    } finally {
      if (current()) setBusy(false);
    }
  }

  async function reload() {
    setBusy(true);
    setFeedback(undefined);
    try {
      await refresh();
    } catch {
      if (current()) setFeedback("previewDataBlocked");
    } finally {
      if (current()) setBusy(false);
    }
  }

  const targetType = page === "practice" ? "PRACTICE" : "LESSON";
  const targetId = page === "practice" ? DEMO_PRACTICE_ID : lessonId;
  const latestQuiz = snapshot?.quizzes.find((attempt) =>
    page === "learn"
      ? attempt.scopeType === "LESSON" && attempt.scopeId === lessonId
      : attempt.scopeType === "PHASE" && attempt.scopeId === "phase-01",
  );
  const latestPractice = snapshot?.practices.find(
    (attempt) => attempt.practiceId === DEMO_PRACTICE_ID,
  );
  const bookmarked = snapshot?.bookmarks.some(
    (item) => item.targetType === targetType && item.targetId === targetId,
  );
  return (
    <section
      className="demo-controls"
      data-be02-preview={page}
      aria-busy={busy || !loaded}
    >
      <h2>{t("previewDemoData", locale)}</h2>
      <p role="status">
        {t(
          feedback ?? (!loaded ? "authInitializing" : "demoCountNote"),
          locale,
        )}
      </p>
      <button
        className="tl-button secondary"
        type="button"
        disabled={busy || !loaded}
        onClick={() => void reload()}
      >
        {t("previewLoadData", locale)}
      </button>
      {snapshot && (
        <>
          {page === "learn" && (
            <>
              <p>{t("previewLessonRule", locale)}</p>
              <p data-demo-lesson-status>
                {snapshot.lessons[lessonId] ?? "NOT_STARTED"}
              </p>
              {lessonId === DEMO_LESSON_ID && (
                <DemoQuiz
                  lesson
                  locale={locale}
                  busy={busy}
                  record={(request) => void record(request)}
                />
              )}
            </>
          )}
          {page === "review" && (
            <DemoQuiz
              lesson={false}
              locale={locale}
              busy={busy}
              record={(request) => void record(request)}
            />
          )}
          {page === "practice" && (
            <>
              <button
                className="tl-button secondary"
                type="button"
                disabled={busy}
                onClick={() =>
                  void record({
                    kind: "OPEN_PRACTICE",
                    input: {
                      practiceId: DEMO_PRACTICE_ID,
                      operationId: crypto.randomUUID(),
                    },
                  })
                }
              >
                {t("previewRecordOpen", locale)}
              </button>
              <DemoPractice
                locale={locale}
                busy={busy}
                record={(request) => void record(request)}
              />
              <DemoArtifacts
                snapshot={snapshot}
                locale={locale}
                busy={busy}
                record={(request) => void record(request)}
              />
            </>
          )}
          {(page === "learn" || page === "review") && latestQuiz && (
            <p data-demo-latest-quiz>
              {latestQuiz.correctAnswers}/{latestQuiz.totalQuestions}
            </p>
          )}
          {page === "practice" && latestPractice && (
            <p data-demo-latest-practice>
              {latestPractice.assessmentResult === "PASSED"
                ? t("accepted", locale)
                : latestPractice.assessmentResult === "FAILED"
                  ? t("rejected", locale)
                  : latestPractice.assessmentResult}
            </p>
          )}
          {(page === "learn" || page === "practice") && (
            <button
              className="tl-button secondary"
              data-demo-bookmark
              aria-pressed={bookmarked}
              type="button"
              disabled={busy}
              onClick={() =>
                void record({
                  kind: "SET_BOOKMARK",
                  input: {
                    targetType,
                    targetId,
                    bookmarked: !bookmarked,
                    operationId: crypto.randomUUID(),
                  },
                })
              }
            >
              {t(
                bookmarked ? "previewRemoveBookmark" : "previewSaveBookmark",
                locale,
              )}
            </button>
          )}
          {page === "progress" && (
            <>
              <DemoActivity snapshot={snapshot} locale={locale} />
              <DemoArtifacts
                snapshot={snapshot}
                locale={locale}
                busy={busy}
                record={(request) => void record(request)}
              />
            </>
          )}
          {page !== "progress" && (
            <a href="/progress/">{t("progress", locale)}</a>
          )}
        </>
      )}
    </section>
  );
}
