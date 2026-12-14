import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import {
  createCatalogFilterResolver,
  type CatalogTaxonomy,
} from "../../content/catalogFilters.ts";
import QuizCatalog, {
  type QuizCatalogResume,
  type QuizCatalogStart,
} from "../catalog/QuizCatalog.tsx";
import type { DesignatedAssessment } from "../core/quizSchemas.ts";
import QuizAttemptView from "./QuizAttemptView.tsx";
import {
  LessonQuizCard,
  type LessonQuizReviewLinks,
} from "./LessonQuizCard.tsx";
import { takeQuizLocaleResume } from "./quizLocaleResume.ts";
import { useTargetQuizHost, type TargetQuizHost } from "./quizHost.ts";

function DesignatedConnected({
  host,
  assessment,
  locale,
  reviewLinks,
}: {
  host: TargetQuizHost;
  assessment: DesignatedAssessment;
  locale: Locale;
  reviewLinks?: LessonQuizReviewLinks;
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
      reviewLinks={reviewLinks}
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
  reviewLinks,
}: {
  assessment: DesignatedAssessment;
  locale: Locale;
  reviewLinks?: LessonQuizReviewLinks;
}) {
  const host = useTargetQuizHost();
  return host ? (
    <DesignatedConnected
      key={host.session.fence.generation}
      host={host}
      assessment={assessment}
      locale={locale}
      reviewLinks={reviewLinks}
    />
  ) : assessment.purpose === "LESSON_QUIZ" ? (
    <DesignatedLessonQuizUnavailable locale={locale} />
  ) : (
    <p className="tl-muted">{t("canonicalQuizUnavailable", locale)}</p>
  );
}

function ConnectedQuizCatalog({
  host,
  taxonomy,
  locale,
}: {
  host: TargetQuizHost;
  taxonomy: CatalogTaxonomy;
  locale: Locale;
}) {
  const [start, setStart] = useState<QuizCatalogStart | QuizCatalogResume>();
  const [replacement, setReplacement] = useState<{
    mode: QuizCatalogStart["mode"];
    attemptId?: string;
  }>();
  const attempts = useMemo(
    () => ({
      replacement,
      saved: async (intent: QuizCatalogResume) => {
        const response = await host.session.read(intent);
        if (!response.ok) return response;
        const draft = response.value;
        return {
          ok: true as const,
          value: draft
            ? { attemptId: draft.attemptId, count: draft.questions.length }
            : null,
        };
      },
      resume: (intent: QuizCatalogResume) => {
        used.current = true;
        setStart(intent);
      },
    }),
    [host.session, replacement],
  );
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hint = takeQuizLocaleResume(host.session.fence.generation);
    const selection = createCatalogFilterResolver(taxonomy).parse(
      new URL(location.href).searchParams,
    );
    if (
      hint?.identity.purpose === "CUSTOM_QUIZ" &&
      selection.ok &&
      hint.identity.scope.scopeId === selection.scope.scopeId &&
      hint.identity.scope.scopeType === selection.scope.scopeType
    )
      setStart({
        purpose: "CUSTOM_QUIZ",
        scope: hint.identity.scope,
        mode: hint.identity.mode,
        resumeOnly: true,
        expectedAttemptId: hint.attemptId,
      });
  }, [host, taxonomy]);
  const used = useRef(false);
  useEffect(() => {
    if (used.current) ref.current?.focus();
  }, [start]);
  return (
    <div ref={ref} tabIndex={-1}>
      {start ? (
        <>
          <QuizAttemptView
            host={host}
            start={start}
            locale={locale}
            immediate
            onBack={() => {
              setReplacement(undefined);
              setStart(undefined);
            }}
            freshCatalogFor={(attemptId) => {
              setReplacement({ mode: start.mode, attemptId });
              setStart(undefined);
            }}
          />
        </>
      ) : (
        <QuizCatalog
          taxonomy={taxonomy}
          locale={locale}
          reader={host.session.catalog}
          ownerEpoch={host.session.fence.generation}
          attempts={attempts}
          onStart={(value) => {
            used.current = true;
            setStart(value);
          }}
        />
      )}
    </div>
  );
}

export default function CustomQuizRoute({
  taxonomy,
  locale,
}: {
  taxonomy: CatalogTaxonomy;
  locale: Locale;
}) {
  const host = useTargetQuizHost();
  return host ? (
    <ConnectedQuizCatalog
      key={host.session.fence.generation}
      host={host}
      taxonomy={taxonomy}
      locale={locale}
    />
  ) : (
    <QuizCatalog taxonomy={taxonomy} locale={locale} />
  );
}
