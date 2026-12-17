import { publishTargetQuizHost } from "../features/quiz/integration/quizHost.ts";
import { currentLocale } from "../i18n/client.ts";
import type { RegistryPendingNotice } from "../features/data-core/sync/registryQueueV2.ts";
import { registryFeedback } from "../features/data-core/sync/registryAcknowledgementV2.ts";
import { t } from "../i18n/messages.ts";
import { pathForLocale } from "../i18n/routing.ts";
import { confirmedProgressRows } from "../components/dashboard/confirmedProgress.ts";
import {
  createLessonOpenAttempt,
  type LessonOpenState,
} from "../features/data-core/learning/lessonOpenAttempt.ts";
import { createTargetGuestLesson } from "../features/data-core/learning/guestLessonV2.ts";
import {
  createOwnerProgress,
  type OwnerProgressView,
} from "../features/data-core/learning/progressOwnerV2.ts";
import { createTargetProgressRpc } from "../features/data-core/learning/progressRpcV2.ts";
import {
  getTargetRuntime,
  getTargetStorageIssue,
  TARGET_CONFIRMED_CHANGED,
  TARGET_OWNER_CHANGED,
  TARGET_STORAGE_CHANGED,
} from "../features/data-core/startTargetRuntimeV2.ts";

type Trigger = "bootstrap" | "focus" | "reconnect";
type LessonState = {
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  bookmarked: boolean;
};
const statusText = {
  NOT_STARTED: "runtimeLessonNotStarted",
  IN_PROGRESS: "runtimeLessonInProgress",
  COMPLETED: "runtimeLessonCompleted",
} as const;

export async function initializeTargetRuntimeUi() {
  const storageNotice = document.querySelector<HTMLElement>(
    "[data-runtime-blocked]",
  );
  const storageMessages = storageNotice?.querySelectorAll<HTMLElement>(
    "[data-runtime-storage-issue]",
  );
  function showStorageIssue() {
    const issue = getTargetStorageIssue();
    for (const message of storageMessages ?? [])
      message.hidden = message.dataset.runtimeStorageIssue !== issue;
    if (storageNotice) storageNotice.hidden = !issue;
  }
  showStorageIssue();
  window.addEventListener(TARGET_STORAGE_CHANGED, showStorageIssue);
  const initialized = await getTargetRuntime();
  if (!initialized) {
    publishTargetQuizHost(null);
    return;
  }
  const runtime = initialized;
  const locale = currentLocale();
  const progressNodes = [
    ...document.querySelectorAll<HTMLElement>("[data-runtime-progress]"),
  ];
  const activity = document.querySelector<HTMLElement>(
    "[data-runtime-activity]",
  );
  const activityStatus = document.querySelector<HTMLElement>(
    "[data-runtime-activity-status]",
  );
  const activityFields = ["quizSubmissions", "practiceSubmissions"] as const;
  const resume = document.querySelector<HTMLElement>("[data-runtime-resume]");
  const lesson = document.querySelector<HTMLElement>("[data-runtime-lesson]");
  const lessonId = lesson?.dataset.runtimeLesson;
  const lessonStatus = lesson?.querySelector<HTMLElement>(
    "[data-runtime-lesson-status]",
  );
  const marked = lesson?.querySelector<HTMLButtonElement>(
    "[data-runtime-lesson-bookmark]",
  );
  const bookmarkStatus = lesson?.querySelector<HTMLElement>(
    "[data-runtime-lesson-bookmark-status]",
  );
  function showBookmarkStatus(
    message?:
      ReturnType<typeof registryFeedback> | "runtimeBookmarkMutationFailed",
  ) {
    if (bookmarkStatus) {
      bookmarkStatus.textContent = message ? t(message, locale) : "";
      bookmarkStatus.hidden = !message;
    }
  }
  const openNotice = document.querySelector<HTMLElement>(
    "[data-runtime-lesson-open-notice]",
  );
  const openMessages = openNotice?.querySelectorAll<HTMLElement>(
    "[data-runtime-lesson-open-state]",
  );
  const openRetry = openNotice?.querySelector<HTMLButtonElement>(
    "[data-runtime-lesson-open-retry]",
  );
  function showLessonOpen(state: LessonOpenState) {
    const retryable = state === "not-admitted" || state === "unverified";
    if (openNotice) openNotice.hidden = state !== "pending" && !retryable;
    for (const message of openMessages ?? [])
      message.hidden = message.dataset.runtimeLessonOpenState !== state;
    if (openRetry) openRetry.hidden = !retryable;
  }
  const notice = document.querySelector<HTMLElement>(
    "[data-runtime-queue-notice]",
  );
  const retry = notice?.querySelector<HTMLButtonElement>(
    "[data-runtime-queue-retry]",
  );
  const discard = notice?.querySelector<HTMLButtonElement>(
    "[data-runtime-queue-discard]",
  );
  let latestFailure: RegistryPendingNotice | undefined;
  let unwatchQueue: (() => void) | undefined;
  function showFailure(value?: RegistryPendingNotice) {
    latestFailure = value;
    if (notice) notice.hidden = !value;
    if (retry) retry.hidden = !value?.retryable;
  }
  const publicTotals = {
    lessons: runtime.content.lessons.length,
    practices: runtime.content.practices.length,
  };

  function displayProgress(view?: OwnerProgressView) {
    for (const root of progressNodes) {
      const note = root.querySelector<HTMLElement>(
        "[data-runtime-progress-note]",
      );
      if (note) {
        note.hidden = !!view && !view.cached;
        note.textContent = t(
          view?.cached
            ? "runtimeProgressCached"
            : "canonicalProgressUnavailable",
          locale,
        );
      }
      for (const row of confirmedProgressRows(publicTotals, view?.summary)) {
        const metric = root.querySelector(
          `[data-runtime-metric="${row.message}"]`,
        );
        const label = metric?.querySelector("[data-runtime-value]");
        if (label) label.textContent = row.label;
        const progress = metric?.querySelector("progress");
        if (progress) {
          progress.hidden = row.current === null || row.total === null;
          progress.max = Math.max(row.total ?? 1, 1);
          progress.value = row.current ?? 0;
          progress.setAttribute("aria-valuetext", row.label);
        }
      }
    }
    const counts = view?.summary.activity;
    if (activity) {
      activity.hidden = !counts;
      for (const key of activityFields) {
        const field = activity.querySelector(
          '[data-runtime-activity-value="' + key + '"]',
        );
        if (field) field.textContent = String(counts?.[key] ?? "—");
      }
    }
    if (activityStatus) activityStatus.hidden = !!counts;
    if (!resume) return;
    const current = view?.lastAccessedLessonId
      ? runtime.index.lessons.get(view.lastAccessedLessonId)
      : undefined;
    const title = resume.querySelector<HTMLElement>(
      "[data-runtime-resume-title]",
    );
    if (title) {
      title.textContent = current?.title ?? t("canonicalDiscover", locale);
      title.lang = current?.contentLocale ?? locale;
    }
    const description = resume.querySelector<HTMLElement>(
      "[data-runtime-resume-description]",
    );
    if (description) description.hidden = !!current;
    const link = resume.querySelector<HTMLAnchorElement>(
      "[data-canonical-resume]",
    );
    if (!link) return;
    link.href = current?.href ?? pathForLocale("/learn/", locale);
    const text = link.querySelector("[data-ui-text]");
    if (text)
      text.textContent = t(
        current ? "continueLearn" : "canonicalDiscover",
        locale,
      );
  }
  let lessonModel: LessonState | undefined;
  let lessonBusy = false;
  function displayLesson(model?: LessonState) {
    lessonModel = model;
    if (lesson) lesson.hidden = !model;
    if (lessonStatus) {
      lessonStatus.textContent = model
        ? t(statusText[model.status], locale)
        : "";
      lessonStatus.dataset.lessonStatus = model?.status ?? "";
    }
    if (marked) {
      marked.disabled = !model || lessonBusy;
      marked.setAttribute("aria-pressed", String(model?.bookmarked ?? false));
    }
  }

  let generation = 0;
  let selected: ReturnType<typeof runtime.owner>;
  let bookmarkRequest:
    { next: boolean; operationId: string; resume: boolean } | undefined;
  let progress: ReturnType<typeof createOwnerProgress> | undefined;
  let guestLesson: ReturnType<typeof createTargetGuestLesson> | undefined;
  let lessonOpen: ReturnType<typeof createLessonOpenAttempt> | undefined;
  let unwatchLessonOpen: (() => void) | undefined;
  let lastVisit:
    | {
        ownerKey: string;
        generation: string;
        operationId: string;
        state: LessonOpenState;
      }
    | undefined;
  async function queryLesson(): Promise<LessonState | undefined> {
    if (guestLesson) return guestLesson.read();
    const owner = selected?.fence;
    if (!owner?.isCurrent() || !lessonId || !runtime.client) return undefined;
    const rpc = createTargetProgressRpc(
      runtime.client,
      runtime.content.expectation,
      owner.isCurrent,
    );
    const [result, bookmark] = await Promise.all([
      rpc.lessonStatus([lessonId]),
      runtime.client
        .schema("api")
        .from("bookmarks")
        .select("target_id")
        .eq("target_type", "LESSON")
        .eq("target_id", lessonId)
        .maybeSingle(),
    ]);
    if (!owner.isCurrent() || !result.ok || bookmark.error) return undefined;
    return {
      status: result.value[lessonId] ?? "NOT_STARTED",
      bookmarked: bookmark.data?.target_id === lessonId,
    };
  }

  async function refresh(trigger: Trigger = "bootstrap") {
    const current = ++generation,
      owner = runtime.owner();
    if (selected !== owner) {
      bookmarkRequest = undefined;
      showBookmarkStatus();
      progress?.dispose();
      unwatchQueue?.();
      showFailure();
      selected = owner;
      unwatchQueue = owner?.queue?.observeRegistryFailure(showFailure);
      unwatchLessonOpen?.();
      unwatchLessonOpen = undefined;
      lessonOpen = undefined;
      showLessonOpen("idle");
      guestLesson = undefined;
      lessonBusy = false;
      displayLesson();
      displayProgress();
      progress =
        owner && (resume || progressNodes.length || activity)
          ? createOwnerProgress({
              db: runtime.db,
              client: runtime.client,
              fence: owner.fence,
              content: runtime.content,
            })
          : undefined;
    }
    if (!owner?.fence.isCurrent()) return;

    if (lessonId && runtime.index.lessons.has(lessonId) && !lessonOpen) {
      guestLesson = owner.fence.ownerKey.startsWith("guest:")
        ? createTargetGuestLesson(runtime.db, owner.fence, lessonId)
        : undefined;
      const direct = guestLesson;
      const { ownerKey, generation } = owner.fence;
      const visit: NonNullable<typeof lastVisit> =
        lastVisit?.ownerKey === ownerKey && lastVisit.generation === generation
          ? lastVisit
          : {
              ownerKey,
              generation,
              operationId: crypto.randomUUID(),
              state: "idle",
            };
      lastVisit = visit;
      // Re-resolving the same persisted owner must not generate another ID.
      // A request interrupted by this transition is not proof of admission.
      if (visit.state === "recording") visit.state = "unverified";
      const initialState = visit.state;
      const attempt = createLessonOpenAttempt({
        operationId: visit.operationId,
        initialState,
        isCurrent: () => selected === owner && owner.fence.isCurrent(),
        async record(operationId) {
          if (direct) {
            const result = await runtime.share(() => direct.open(operationId));
            return result.ok ? { ok: true, value: "confirmed" } : result;
          }
          return (
            owner.queue?.enqueueLessonOpen(lessonId, operationId) ?? {
              ok: false,
              reason: "STORAGE_UNAVAILABLE",
            }
          );
        },
        onState(state) {
          visit.state = state;
          showLessonOpen(state);
          if (state !== "recording") update();
        },
      });
      lessonOpen = attempt;
      unwatchLessonOpen = owner.queue?.observeRegistryDisposition(
        attempt.observe,
      );
      showLessonOpen(initialState);
      if (initialState === "idle") void attempt.run();
    }
    if (owner.queue && lessonOpen)
      void lessonOpen.reconcile(owner.queue.isLessonOpenPending);
    if (current !== generation || !owner.fence.isCurrent()) return;
    const [latest, latestProgress] = await Promise.all([
      lessonId ? queryLesson() : undefined,
      progress?.load(trigger),
    ]);
    if (current !== generation || !owner.fence.isCurrent()) return;
    if (lessonId) displayLesson(latest);
    if (progress) displayProgress(latestProgress);
  }

  marked?.addEventListener("click", async () => {
    const current = selected;
    if (!lessonModel || lessonBusy || !lessonId || !current?.fence.isCurrent())
      return;
    const sent = (bookmarkRequest ??= {
      next: !lessonModel.bookmarked,
      operationId: crypto.randomUUID(),
      resume: false,
    });
    lessonBusy = true;
    marked.disabled = true;
    showBookmarkStatus();
    const guest = guestLesson;
    try {
      const result = guest
        ? await runtime.share(() => guest.bookmark(sent.operationId, sent.next))
        : await current.queue?.commit(
            {
              kind: "SET_BOOKMARK",
              input: {
                operationId: sent.operationId,
                targetType: "LESSON",
                targetId: lessonId,
                bookmarked: sent.next,
              },
            },
            undefined,
            sent.resume ? "resume" : "start",
          );
      if (selected !== current || !current.fence.isCurrent()) return;
      if (result?.ok) bookmarkRequest = undefined;
      else if (result?.reason !== "CANCELLED") {
        showBookmarkStatus(
          registryFeedback(result?.reason) ?? "runtimeBookmarkMutationFailed",
        );
        sent.resume = result?.reason !== "STORAGE_QUOTA";
      }
    } finally {
      lessonBusy = false;
      void refresh();
    }
  });

  openRetry?.addEventListener("click", () => void lessonOpen?.run());
  retry?.addEventListener("click", () => {
    if (latestFailure)
      void selected?.queue?.disposeRegistryFailure(latestFailure.id, "retry");
  });
  discard?.addEventListener("click", () => {
    if (
      latestFailure &&
      window.confirm(t("runtimeDiscardChangeConfirm", locale))
    )
      void selected?.queue?.disposeRegistryFailure(latestFailure.id, "discard");
  });

  function update() {
    void refresh().catch(() => {});
  }
  window.addEventListener(TARGET_OWNER_CHANGED, update);
  window.addEventListener(TARGET_CONFIRMED_CHANGED, update);
  window.addEventListener("focus", () => void refresh("focus").catch(() => {}));
  window.addEventListener(
    "online",
    () => void refresh("reconnect").catch(() => {}),
  );
  update();
}
