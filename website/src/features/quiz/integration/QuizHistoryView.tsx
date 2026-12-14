import { useEffect, useRef, useState } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import { QuizMarkdown } from "../workspace/QuizMarkdown.tsx";
import {
  quizLinkUrl,
  type QuizMarkdownNode,
} from "../workspace/quizPresentation.ts";
import { useTargetQuizHost, type TargetQuizHost } from "./quizHost.ts";
import {
  QuizPresentationFailure,
  reportPresentationFailure,
  type PresentationFailure,
} from "./QuizPresentationFailure.tsx";
import { historicalQuestion, type QuizHistoryDetail } from "./quizSnapshots.ts";
import "./quizIntegration.css";

type HistoryResponse = Extract<
  Awaited<ReturnType<TargetQuizHost["session"]["history"]>>,
  { ok: true }
>["value"];
type HistoryQuestion = NonNullable<ReturnType<typeof historicalQuestion>>;

function HistoryQuestionView({
  host,
  item,
  locale,
}: {
  host: TargetQuizHost;
  item: HistoryQuestion;
  locale: Locale;
}) {
  const [rendered, setRendered] = useState<{
    input: HistoryQuestion;
    stem: readonly QuizMarkdownNode[];
    options: readonly (readonly QuizMarkdownNode[])[];
    feedback: readonly QuizMarkdownNode[];
  }>();
  const [failed, setFailed] = useState<{
    input: HistoryQuestion;
    stage: PresentationFailure;
  }>();
  const [revision, retry] = useState(0);
  useEffect(() => {
    let active = true;
    let stage: PresentationFailure = "import";
    void import("../workspace/prepareQuizMarkdown.ts")
      .then(async ({ prepareQuizMarkdown }) => {
        stage = "projection";
        const [stem, options, feedback] = await Promise.all([
          prepareQuizMarkdown(item.str),
          Promise.all(
            item.options.map(({ content }) => prepareQuizMarkdown(content)),
          ),
          prepareQuizMarkdown(item.explanation),
        ]);
        if (active && host.session.fence.isCurrent())
          setRendered({ input: item, stem, options, feedback });
      })
      .catch((error: unknown) => {
        if (active && host.session.fence.isCurrent()) {
          reportPresentationFailure(stage, error);
          setFailed({ input: item, stage });
        }
      });
    return () => {
      active = false;
    };
  }, [host, item, revision]);
  const lesson = host.resolveLessonHref(item.lessonId);
  if (failed?.input === item)
    return (
      <QuizPresentationFailure
        locale={locale}
        stage={failed.stage}
        onRetry={() => {
          setFailed(undefined);
          retry((previous) => previous + 1);
        }}
      />
    );
  if (!rendered || rendered.input !== item)
    return <p role="status">{t("quizPreparingPresentation", locale)}</p>;
  const mark = (nodes: readonly QuizMarkdownNode[], inline = false) => (
    <QuizMarkdown
      locale={item.locale}
      content={item.locale === "vi" ? { vi: nodes } : { vi: [], en: nodes }}
      resolveInternalHref={host.resolveInternalHref}
      inline={inline}
    />
  );
  return (
    <div lang={item.locale}>
      {item.locale !== locale && item.locale === "vi" && (
        <p className="tl-badge" lang={locale}>
          {t("learningInVietnamese", locale)}
        </p>
      )}
      {mark(rendered.stem)}
      <ul>
        {item.options.map(({ id }, i) => (
          <li key={id}>
            {mark(rendered.options[i] ?? [], true)}
            {item.selectedIds.includes(id) && (
              <span className="tl-badge" lang={locale}>
                {t("quizSelectedOption", locale)}
              </span>
            )}
            {item.correctIds.includes(id) && (
              <span className="tl-badge" lang={locale}>
                {t("quizCorrectOption", locale)}
              </span>
            )}
          </li>
        ))}
      </ul>
      {mark(rendered.feedback)}
      <p lang={locale}>
        {lesson ? (
          <a href={lesson}>{t("quizReviewLesson", locale)}</a>
        ) : (
          t("quizHistoricalLessonUnavailable", locale)
        )}
      </p>
      {!!item.references.length && (
        <ul aria-label={t("learningReferences", locale)}>
          {item.references.map((ref, i) => {
            const href =
              ref.type === "internal"
                ? host.resolveInternalHref(ref.url)
                : quizLinkUrl(ref.url);
            return (
              <li key={i}>
                {href ? (
                  <a href={href}>{ref.title}</a>
                ) : (
                  <span>{ref.title}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function QuizHistoryDetailView({
  host,
  detail,
  locale,
}: {
  host: TargetQuizHost;
  detail: QuizHistoryDetail;
  locale: Locale;
}) {
  const [selected, select] = useState(0);
  const answer = detail.answers[selected];
  // The keyed question component keeps only the chosen historical payload
  // rendered; a null compact import never falls through to a live bank read.
  const item = answer ? historicalQuestion(answer, locale) : null;
  return (
    <div className="quiz-history-detail">
      <p>
        {t("correct", locale)}: {detail.correctAnswers} /{" "}
        {detail.totalQuestions}
      </p>
      <label>
        {t("quizGoToQuestion", locale)}
        <select
          value={selected}
          onChange={({ currentTarget }) => select(Number(currentTarget.value))}
        >
          {detail.answers.map(({ questionId, position }) => (
            <option key={questionId} value={position - 1}>
              {position}
            </option>
          ))}
        </select>
      </label>
      {answer && <p>{t(answer.isCorrect ? "correct" : "incorrect", locale)}</p>}
      {item ? (
        <HistoryQuestionView
          key={answer?.questionId}
          host={host}
          item={item}
          locale={locale}
        />
      ) : (
        <p>{t("quizHistoricalQuestionUnavailable", locale)}</p>
      )}
    </div>
  );
}

function ConnectedHistory({
  host,
  locale,
}: {
  host: TargetQuizHost;
  locale: Locale;
}) {
  const [page, setPage] = useState<HistoryResponse>();
  const [detail, setDetail] = useState<QuizHistoryDetail>();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const request = useRef<AbortController>(undefined);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (detail) heading.current?.focus();
  }, [detail]);

  async function query(cursor?: string, id?: string) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setFailed(false);
    if (!id) setDetail(undefined);
    const current = () =>
      !controller.signal.aborted && host.session.fence.isCurrent();
    try {
      if (id) {
        const result = await host.session.historyDetail(id, controller.signal);
        if (!current()) return;
        if (result.ok) setDetail(result.value);
        else setFailed(true);
      } else {
        const result = await host.session.history(
          { cursor, limit: 10 },
          controller.signal,
        );
        if (!current()) return;
        if (result.ok) setPage(result.value);
        else setFailed(true);
      }
    } catch {
      if (current()) setFailed(true);
    } finally {
      if (current()) setLoading(false);
    }
  }

  return (
    <section
      lang={locale}
      className="tl-quiz-integration not-content"
      aria-label={t("quizHistoryTitle", locale)}
    >
      <button
        type="button"
        className="tl-button secondary"
        disabled={loading}
        onClick={() => void query()}
      >
        {t("quizHistoryTitle", locale)}
      </button>
      {loading && <p role="status">{t("catalogLoading", locale)}</p>}
      {failed && <p role="alert">{t("quizAttemptUnverified", locale)}</p>}
      {page &&
        (page.items.length > 0 ? (
          <ol className="quiz-history-attempts">
            {page.items.map((result) => (
              <li key={result.id}>
                <time dateTime={result.submittedAt}>
                  {new Intl.DateTimeFormat(locale, {
                    dateStyle: "short",
                    timeStyle: "short",
                  }).format(Date.parse(result.submittedAt))}
                </time>
                {" · "}
                {result.correctAnswers} / {result.totalQuestions}
                <button
                  type="button"
                  className="tl-button secondary"
                  disabled={loading}
                  onClick={() => void query(undefined, result.id)}
                >
                  {t("quizHistoryDetails", locale)}
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <p>{t("quizHistoryEmpty", locale)}</p>
        ))}
      {page?.nextCursor && (
        <button
          type="button"
          className="tl-button secondary"
          disabled={loading}
          onClick={() => void query(page.nextCursor ?? undefined)}
        >
          {t("quizHistoryMore", locale)}
        </button>
      )}
      {detail && (
        <>
          <h3 tabIndex={-1} ref={heading}>
            {t("quizResults", locale)}
          </h3>
          <QuizHistoryDetailView
            host={host}
            detail={detail}
            locale={locale}
            key={detail.id}
          />
        </>
      )}
    </section>
  );
}

export default function QuizHistoryView({ locale }: { locale: Locale }) {
  const host = useTargetQuizHost();
  return host ? (
    <ConnectedHistory
      host={host}
      locale={locale}
      key={host.session.fence.generation}
    />
  ) : (
    <p className="tl-muted">{t("canonicalProgressUnavailable", locale)}</p>
  );
}
