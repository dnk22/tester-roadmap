import { useEffect, useRef, useState } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import type {
  Page,
  ArtifactSummary,
  PracticeArtifact,
} from "../../data-core/dataContracts.ts";
import { registryFeedback } from "../../data-core/sync/registryAcknowledgementV2.ts";
import { practiceLabels } from "../shared/practiceLabels.ts";
import {
  PracticeResultDetail,
  readConfirmedPractice,
} from "./PracticeResultDetail.tsx";
import type { TargetPracticeSession } from "./practiceSession.ts";

type Successful<T> = Extract<Awaited<T>, { ok: true; value: unknown }>["value"];
type Attempts = Successful<ReturnType<TargetPracticeSession["attempts"]>>;
type Attempt = Successful<ReturnType<TargetPracticeSession["attempt"]>>;
type Pane = "attempts" | "artifacts";

export function PracticeRecordsView({
  session,
  locale,
  refresh,
  saved,
}: {
  session: TargetPracticeSession;
  locale: Locale;
  refresh: number;
  saved: PracticeArtifact | undefined;
}) {
  const [tab, setTab] = useState<Pane>();
  const [attempts, setAttempts] = useState<Attempts>();
  const [artifacts, setArtifacts] = useState<Page<ArtifactSummary>>();
  const [attempt, setAttempt] = useState<Attempt>();
  const [artifact, setArtifact] = useState<PracticeArtifact>();
  const [feedback, setFeedback] = useState<"error" | "loading" | "deleted">();
  const [mutationStatus, setMutationStatus] =
    useState<ReturnType<typeof registryFeedback>>();
  const req = useRef<AbortController>(undefined);
  const deletion = useRef<{ id: string; operation: string; resume: boolean }>(
    undefined,
  );
  const details = useRef<HTMLHeadingElement>(null);
  const lastUpdate = useRef(refresh);
  useEffect(() => () => req.current?.abort(), []);
  useEffect(() => {
    if (attempt || artifact) details.current?.focus();
  }, [attempt, artifact]);
  function request() {
    req.current?.abort();
    const controller = new AbortController();
    req.current = controller;
    setFeedback("loading");
    setMutationStatus(undefined);
    return {
      signal: controller.signal,
      current: () => !controller.signal.aborted && session.fence.isCurrent(),
    };
  }
  async function list(next: Pane, cursor?: string, keepFeedback = false) {
    const { signal, current } = request();
    setTab(next);
    setAttempt(undefined);
    setArtifact(undefined);
    if (next === "attempts") {
      const result = await session.attempts({ limit: 12, cursor }, signal);
      if (!current()) return;
      if (!result.ok) {
        setFeedback("error");
        return;
      }
      setAttempts(result.value);
    } else {
      const result = await session.artifacts({ limit: 12, cursor }, signal);
      if (!current()) return;
      if (!result.ok) {
        setFeedback("error");
        return;
      }
      setArtifacts(result.value);
    }
    setFeedback(keepFeedback ? "deleted" : undefined);
  }
  useEffect(() => {
    if (refresh === lastUpdate.current) return;
    lastUpdate.current = refresh;
    if (tab === "attempts") void list(tab);
  }, [refresh, tab]);
  useEffect(() => {
    if (saved) {
      const { signal, current } = request();
      setTab("artifacts");
      setAttempt(undefined);
      setArtifact(saved);
      void session
        .artifacts({ limit: 12 }, signal)
        .then((page) => {
          if (!current()) return;
          if (page.ok) {
            setArtifacts(page.value);
            setFeedback(undefined);
          } else setFeedback("error");
        })
        .catch(() => {
          if (current()) setFeedback("error");
        });
    }
  }, [saved]);

  async function show(id: string) {
    const { signal, current } = request();
    setAttempt(undefined);
    setArtifact(undefined);
    if (tab === "attempts") {
      const result = await session.attempt(id, signal);
      if (!current()) return;
      if (!result.ok) {
        setFeedback("error");
        return;
      }
      setAttempt(result.value);
    } else {
      const result = await session.artifact(id, signal);
      if (!current()) return;
      if (!result.ok) {
        setFeedback("error");
        return;
      }
      setArtifact(result.value);
    }
    setFeedback(undefined);
  }
  async function remove() {
    if (!artifact) return;
    const { signal, current } = request();
    const id = artifact.id;
    if (deletion.current?.id !== id)
      deletion.current = { id, operation: session.newId(), resume: false };
    const sent = deletion.current;
    const result = await session.deleteArtifact(
      id,
      sent.operation,
      signal,
      sent.resume ? "resume" : "start",
    );
    if (!current()) return;
    if (!result.ok) {
      const message = registryFeedback(result.reason);
      setMutationStatus(message);
      setFeedback(
        message || result.reason === "CANCELLED" ? undefined : "error",
      );
      sent.resume =
        result.reason !== "STORAGE_QUOTA" &&
        !("retryAdmission" in result && result.retryAdmission);
      return;
    }
    deletion.current = undefined;
    await list("artifacts", undefined, true);
  }

  const cursor =
    tab === "attempts" ? attempts?.nextCursor : artifacts?.nextCursor;
  const result = attempt && readConfirmedPractice(attempt);
  return (
    <section
      className="practice-records"
      aria-label={t("practiceHistory", locale)}
    >
      <div className="tl-actions">
        <button
          type="button"
          className="tl-button secondary"
          onClick={() => void list("attempts")}
        >
          {t("practiceHistory", locale)}
        </button>
        <button
          type="button"
          className="tl-button secondary"
          onClick={() => void list("artifacts")}
        >
          {t("practiceEvidence", locale)}
        </button>
      </div>
      {mutationStatus && <p role="status">{t(mutationStatus, locale)}</p>}
      {feedback === "loading" && (
        <p role="status">{t("catalogLoading", locale)}</p>
      )}
      {feedback === "error" && (
        <p role="alert">{t("practiceRecordError", locale)}</p>
      )}
      {feedback === "deleted" && (
        <p role="status">{t("practiceDeleted", locale)}</p>
      )}
      {tab === "attempts" &&
        attempts &&
        (attempts.items.length ? (
          <ul>
            {attempts.items.map((row) => (
              <li key={row.id}>
                <time dateTime={row.submittedAt}>
                  {new Intl.DateTimeFormat(locale, {
                    dateStyle: "short",
                    timeStyle: "short",
                  }).format(Date.parse(row.submittedAt))}
                </time>
                {" · "}
                <span>{practiceLabels[locale][row.assessmentResult]}</span>
                {" · "}
                <button
                  type="button"
                  className="tl-button secondary"
                  onClick={() => void show(row.id)}
                >
                  {t("quizHistoryDetails", locale)}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>{t("practiceNoHistory", locale)}</p>
        ))}
      {tab === "artifacts" &&
        artifacts &&
        (artifacts.items.length ? (
          <ul>
            {artifacts.items.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  className="tl-button secondary"
                  onClick={() => void show(row.id)}
                >
                  {row.title}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>{t("practiceNoHistory", locale)}</p>
        ))}
      {tab && cursor && (
        <button
          type="button"
          className="tl-button secondary"
          onClick={() => void list(tab, cursor)}
        >
          {t("quizHistoryMore", locale)}
        </button>
      )}
      {result && (
        <div>
          <h3 tabIndex={-1} ref={details}>
            {t("quizHistoryDetails", locale)}
          </h3>
          <p>
            {t("practiceProgressComplete", locale)} ·{" "}
            {practiceLabels[locale][result.assessmentResult]}
          </p>
          <PracticeResultDetail
            locale={locale}
            summary={result.resultSummary}
          />
        </div>
      )}
      {artifact && (
        <div>
          <h3 tabIndex={-1} ref={details}>
            {artifact.title}
          </h3>
          <dl>
            {Object.entries(artifact.content).map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>
                  {Array.isArray(value) ? value.join("\n") : String(value)}
                </dd>
              </div>
            ))}
          </dl>
          {session.canWriteCollections && (
            <button
              type="button"
              className="tl-button secondary"
              disabled={feedback === "loading"}
              onClick={() => void remove()}
            >
              {t("practiceDeleteEvidence", locale)}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
