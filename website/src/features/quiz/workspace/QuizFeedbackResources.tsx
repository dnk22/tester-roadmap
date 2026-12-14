import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import type { QuizResult } from "../core/quizContracts.ts";
import { quizLinkUrl, quizLocalUrl } from "./quizPresentation.ts";
import "../../../components/learning/lessonReferences.css";

type Reference = QuizResult["questionResults"][number]["references"][number];

function ReferenceIcon({ external = false }: { external?: boolean }) {
  return (
    <svg
      width={external ? 16 : 18}
      height={external ? 16 : 18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {external ? (
        <>
          <path d="M13 5h6v6M19 5l-9 9" />
          <path d="M19 13v6H5V5h6" />
        </>
      ) : (
        <>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h8" />
        </>
      )}
    </svg>
  );
}

export function QuizFeedbackResources({
  locale,
  lessonId,
  references,
  resolveInternalHref,
  resolveLessonHref,
  resolveLessonTitle,
}: {
  locale: Locale;
  lessonId: string;
  references: readonly Reference[];
  resolveInternalHref?: (path: string) => string | undefined;
  resolveLessonHref?: (id: string) => string | undefined;
  resolveLessonTitle?: (id: string) => string | undefined;
}) {
  const lessonHref = quizLocalUrl(resolveLessonHref?.(lessonId));
  const lessonTitle = resolveLessonTitle?.(lessonId);
  const visible = references.map((ref) => {
    const path = quizLocalUrl(ref.url);
    const href =
      ref.type === "internal"
        ? path && quizLocalUrl(resolveInternalHref?.(path))
        : /^https?:\/\//iu.test(ref.url) && quizLinkUrl(ref.url);
    return { ref, href };
  });

  return (
    <div className="quiz-feedback-resources" lang={locale}>
      {lessonHref && (
        <div className="quiz-review-lesson">
          <strong>{t("quizReviewLabel", locale)}</strong>
          <a href={lessonHref}>
            {lessonTitle ?? t("quizReviewLesson", locale)}
          </a>
        </div>
      )}
      {visible.length > 0 && (
        <div className="quiz-feedback-references">
          <strong>{t("learningReferences", locale)}</strong>
          <ul className="lesson-reference-list">
            {visible.map(({ ref, href }, index) => {
              const row = (
                <>
                  <ReferenceIcon />
                  <span className="lesson-reference-copy">
                    <span className="lesson-reference-title">{ref.title}</span>
                    {ref.description && (
                      <span className="lesson-reference-description">
                        {ref.description}
                      </span>
                    )}
                  </span>
                  <span className="lesson-reference-provider">
                    {ref.provider} · {ref.language}
                  </span>
                  {href && ref.type !== "internal" && <ReferenceIcon external />}
                </>
              );
              return (
                <li key={index}>
                  {href ? (
                    <a href={href} className="lesson-reference-row">
                      {row}
                    </a>
                  ) : (
                    <span className="lesson-reference-row">{row}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
