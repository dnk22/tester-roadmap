import type { Locale } from "../../../i18n/locales.ts";
import type {
  AssignedQuestion,
  QuizAssignment,
  QuizResult,
} from "../core/quizContracts.ts";

export const markdownTags = [
  "a",
  "blockquote",
  "br",
  "code",
  "del",
  "em",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "img",
  "li",
  "ol",
  "p",
  "pre",
  "strong",
  "table",
  "tbody",
  "td",
  "th",
  "thead",
  "tr",
  "ul",
] as const;

export type MarkdownTag = (typeof markdownTags)[number];
export type QuizMarkdownNode =
  | string
  | Readonly<{
      tag: MarkdownTag;
      children: readonly QuizMarkdownNode[];
      href?: string;
      src?: string;
      alt?: string;
      start?: number;
    }>;

export type LocalizedMarkdown = Readonly<{
  vi: readonly QuizMarkdownNode[];
  en?: readonly QuizMarkdownNode[];
  /** Guest history can only retain the actual rendered language. */
  originalLocale?: "en";
}>;

export type QuestionPresentation = Readonly<{
  questionVersion: number;
  prompt: LocalizedMarkdown;
  options: Readonly<Record<string, LocalizedMarkdown>>;
}>;

export type QuizDraft = Readonly<{
  attemptId: string;
  activeQuestionId?: string;
  answers: Readonly<Record<string, readonly string[]>>;
}>;

export type QuizWorkspaceResult = Readonly<{
  result: QuizResult;
  explanations?: Readonly<Record<string, LocalizedMarkdown>>;
}>;

export type QuizBookmarkControls = {
  questionIds: readonly string[];
  busy?: boolean;
  onChange: (questionId: string, bookmarked: boolean) => void;
};

export type QuizWorkspaceProps = {
  assignment: Pick<QuizAssignment, "questions" | "attemptId" | "purpose">;
  variant?: "compact" | "standard";
  scopeTitle?: string;
  content: Readonly<Record<string, QuestionPresentation>>;
  locale: Locale;
  draft: QuizDraft;
  onDraftChange: (draft: QuizDraft) => void;
  onSubmit: (request: {
    attemptId: string;
    answers: { questionId: string; selectedAnswerIds: string[] }[];
  }) => Promise<QuizWorkspaceResult | undefined>;
  locked?: boolean;
  submitting?: boolean;
  submissionPending?: boolean;
  preparingResult?: boolean;
  reviewHref?: string;
  focusOnOpen?: boolean;
  confirmed?: QuizWorkspaceResult;
  // Caller owns generation and supplies a new assignment ID; no silent resampling.
  onRetry?: () => Promise<void>;
  bookmarks?: QuizBookmarkControls;
  resolveInternalHref?: (path: string) => string | undefined;
  resolveLessonHref?: (lessonId: string) => string | undefined;
  resolveLessonTitle?: (lessonId: string) => string | undefined;
};

export function localizedMarkdown(content: LocalizedMarkdown, locale: Locale) {
  if (content.originalLocale === "en" && content.en)
    return { nodes: content.en, locale: "en", fallback: false } as const;
  return locale === "en" && content.en
    ? ({ nodes: content.en, locale: "en", fallback: false } as const)
    : ({ nodes: content.vi, locale: "vi", fallback: locale === "en" } as const);
}

export function selectQuestionPresentation(
  question: AssignedQuestion,
  projection: QuestionPresentation | undefined,
  locale: Locale,
) {
  const current =
    projection?.questionVersion === question.questionVersion
      ? projection
      : undefined;
  const prompt = current?.prompt ?? { vi: [question.content] };
  const options = Object.fromEntries(
    question.options.map(({ id, content }) => [
      id,
      current && Object.hasOwn(current.options, id)
        ? (current.options[id] ?? { vi: [content] })
        : { vi: [content] },
    ]),
  );
  const inEnglish =
    (locale === "en" || prompt.originalLocale === "en") &&
    !!prompt.en &&
    Object.values(options).every((option) => !!option.en);
  return {
    prompt,
    options,
    locale: inEnglish ? "en" : "vi",
    fallback: locale === "en" && !inEnglish,
  } as const;
}

const unsafeCharacters = /[\u0000-\u0020\u007f\s\\]/u;

export function quizLocalUrl(value: unknown) {
  return typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !unsafeCharacters.test(value)
    ? value
    : undefined;
}

export function quizLinkUrl(value: unknown) {
  const local = quizLocalUrl(value);
  if (local) return local;
  if (typeof value !== "string" || unsafeCharacters.test(value))
    return undefined;
  if (/^#[\p{L}\p{N}_-]+$/u.test(value)) return value;
  if (!/^https?:\/\//iu.test(value)) return undefined;
  const url = URL.parse(value);
  return url && !url.username && !url.password ? url.href : undefined;
}
