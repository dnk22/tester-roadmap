import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t, type MessageKey } from "../../../i18n/messages.ts";
import {
  createCatalogFilterResolver,
  catalogFilterHref,
  type CatalogTaxonomy,
} from "../../content/catalogFilters.ts";
import QuizCatalog, {
  type QuizCatalogResume,
  type QuizCatalogStart,
} from "../catalog/QuizCatalog.tsx";
import type { DesignatedAssessment } from "../core/quizSchemas.ts";
import QuizAttemptView from "./QuizAttemptView.tsx";
import { LessonQuizCard } from "./LessonQuizCard.tsx";
import { takeQuizLocaleResume } from "./quizLocaleResume.ts";
import { useTargetQuizHost, type TargetQuizHost } from "./quizHost.ts";

import {
  parseWorkspace,
  workspaceHref,
  workspaceScopeTitle,
} from "./workspaceRoute.ts";
import { areaPath } from "../../content/contentRoutes.ts";
function DesignatedConnected({
  host,
  assessment,
  locale,
  reviewHref,
  chapterTitle,
}: {
  host: TargetQuizHost;
  assessment: DesignatedAssessment;
  locale: Locale;
  reviewHref?: string;
  chapterTitle?: string;
}) {
  const [resumeAttemptId, setResumeAttemptId] = useState<string>();
  useEffect(() => {
    const hint = takeQuizLocaleResume(host.session.fence.generation);
    const matchingScope =
      assessment.purpose === "LESSON_QUIZ"
        ? hint?.identity.scope.scopeType === "LESSON" &&
          hint.identity.scope.scopeId === assessment.lessonId
        : hint?.identity.scope.scopeType === "MODULE" &&
          hint.identity.scope.scopeId === assessment.moduleId;
    if (
      matchingScope &&
      hint?.identity.purpose === assessment.purpose &&
      hint.identity.mode === "RANDOM"
    )
      setResumeAttemptId(hint.attemptId);
  }, [host, assessment]);
  return (
    <QuizAttemptView
      host={host}
      start={assessment}
      locale={locale}
      resumeAttemptId={resumeAttemptId}
      reviewHref={reviewHref}
      chapterTitle={chapterTitle}
    />
  );
}
export function DesignatedLessonQuizUnavailable({
  locale,
}: {
  locale: Locale;
}) {
  return (
    <div
      className="tl-quiz-integration lesson-quiz-integration not-content"
      lang={locale}
    >
      <LessonQuizCard locale={locale}>
        <p role="status">{t("canonicalQuizUnavailable", locale)}</p>
      </LessonQuizCard>
    </div>
  );
}

export function DesignatedQuizRoute({
  assessment,
  locale,
  reviewHref,
  chapterTitle,
}: {
  assessment: DesignatedAssessment;
  locale: Locale;
  reviewHref?: string;
  chapterTitle?: string;
}) {
  const host = useTargetQuizHost();
  return host ? (
    <DesignatedConnected
      key={host.session.fence.generation}
      host={host}
      assessment={assessment}
      locale={locale}
      reviewHref={reviewHref}
      chapterTitle={chapterTitle}
    />
  ) : assessment.purpose === "LESSON_QUIZ" ? (
    <DesignatedLessonQuizUnavailable locale={locale} />
  ) : (
    <p className="tl-muted">{t("canonicalQuizUnavailable", locale)}</p>
  );
}

type CatalogProps = { taxonomy: CatalogTaxonomy; locale: Locale };
function ConnectedQuizCatalog({
  host,
  taxonomy,
  locale,
  initialMode,
}: CatalogProps & {
  host: TargetQuizHost;
  initialMode?: QuizCatalogStart["mode"];
}) {
  const [start, setStart] = useState<QuizCatalogStart | QuizCatalogResume>();
  const [failure, setFailure] = useState<MessageKey>();
  const applied = useRef("");
  function launch(value: QuizCatalogStart | QuizCatalogResume) {
    if (!host.session.fence.isCurrent() || applied.current) return;
    applied.current = location.href;
    setFailure(undefined);
    setStart(value);
  }
  const attempts = useMemo(
    () => ({
      initialMode,
      saved: async (intent: QuizCatalogResume) => {
        const response = await host.session.read(intent);
        if (!response.ok) return response;
        const draft = response.value;
        return {
          ok: true as const,
          value: draft
            ? {
                attemptId: draft.attemptId,
                count: draft.questions.length,
                answered: draft.questions.filter(
                  (q) => draft.answers[q.questionId]?.length,
                ).length,
                pending: draft.submissionState === "SUBMIT_PENDING",
              }
            : null,
        };
      },
      resume: launch,
    }),
    [host.session, initialMode],
  );
  // Never re-run the open effect from a restored page or let an obsolete
  // completion navigate over a newer browser history selection.
  useEffect(() => {
    const cancel = () => {
      applied.current = "";
      setStart(undefined);
    };
    window.addEventListener("popstate", cancel);
    return () => window.removeEventListener("popstate", cancel);
  }, []);
  return (
    <>
      <QuizCatalog
        taxonomy={taxonomy}
        locale={locale}
        reader={host.session.catalog}
        ownerEpoch={host.session.fence.generation}
        attempts={attempts}
        workspaceEntry={!!initialMode}
        onStart={launch}
        opening={!!start}
        failure={failure}
        dismissFailure={() => setFailure(undefined)}
      />
      {start && (
        <QuizAttemptView
          host={host}
          start={start}
          locale={locale}
          immediate
          onSetupResult={(failure, id) => {
            if (
              !host.session.fence.isCurrent() ||
              applied.current !== location.href
            )
              return;
            const selection = createCatalogFilterResolver(taxonomy).parse(
              new URLSearchParams(location.search),
            );
            if (
              !failure &&
              id &&
              selection.ok &&
              selection.scope.scopeType === start.scope.scopeType &&
              selection.scope.scopeId === start.scope.scopeId
            ) {
              location.assign(
                workspaceHref(locale, selection.filters, start.mode, id),
              );
              return;
            }
            setFailure(failure ?? "workspaceUnavailable");
            setStart(undefined);
            applied.current = "";
          }}
        />
      )}
    </>
  );
}

export default function CustomQuizRoute({
  taxonomy,
  locale,
  workspace,
}: CatalogProps & { workspace?: boolean }) {
  const host = useTargetQuizHost();
  const [query, setQuery] = useState<string>();
  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    window.addEventListener("pageshow", restore);
    if (workspace) setQuery(location.search);
    return () => window.removeEventListener("pageshow", restore);
  }, [workspace]);
  const route = useMemo(
    () =>
      query === undefined
        ? undefined
        : parseWorkspace(new URLSearchParams(query), taxonomy),
    [query, taxonomy],
  );
  if (workspace) {
    if (query === undefined)
      return (
        <p id="_top" role="status">
          {t("catalogLoading", locale)}
        </p>
      );
    const back = route
      ? catalogFilterHref("quizzes", route.selection, locale)
      : areaPath("quizzes", locale);
    if (!route || !host)
      return (
        <div id="_top" className="not-content">
          <p role="status">
            {t(
              route ? "canonicalQuizUnavailable" : "workspaceUnavailable",
              locale,
            )}
          </p>
          <a href={back}>{t("quizBackToCatalog", locale)}</a>
        </div>
      );
    const { intent, selection } = route;
    if (intent.expectedAttemptId)
      return (
        <QuizAttemptView
          key={host.session.fence.generation + intent.expectedAttemptId}
          host={host}
          start={intent}
          locale={locale}
          immediate
          chapterTitle={workspaceScopeTitle(intent.scope, taxonomy)}
          onBack={() => location.assign(back)}
          freshCatalogFor={() =>
            location.assign(
              workspaceHref(locale, selection.filters, intent.mode),
            )
          }
        />
      );
  }
  return host ? (
    <ConnectedQuizCatalog
      key={host.session.fence.generation}
      host={host}
      taxonomy={taxonomy}
      locale={locale}
      initialMode={route?.intent.mode}
    />
  ) : (
    <QuizCatalog taxonomy={taxonomy} locale={locale} />
  );
}
