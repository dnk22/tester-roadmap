import { createElement, type ReactNode } from "react";
import type { Locale } from "../../../i18n/locales.ts";
import { t } from "../../../i18n/messages.ts";
import {
  localizedMarkdown,
  markdownTags,
  quizLinkUrl,
  quizLocalUrl,
  type LocalizedMarkdown,
  type QuizMarkdownNode,
} from "./quizPresentation.ts";

function render(
  node: QuizMarkdownNode,
  key: number,
  inline: boolean,
  resolveInternalHref?: (path: string) => string | undefined,
): ReactNode {
  if (typeof node === "string") return node;
  const { tag } = node;
  if (!markdownTags.includes(tag)) return null;
  const block = ["table", "thead", "tbody", "tr"].includes(tag);
  const children = node.children
    .filter((child) => !block || typeof child !== "string" || child.trim())
    .map((child, index) => render(child, index, inline, resolveInternalHref));

  if (tag === "a") {
    const local = quizLocalUrl(node.href);
    const href =
      local && resolveInternalHref
        ? quizLocalUrl(resolveInternalHref(local))
        : quizLinkUrl(node.href);
    return !inline && href ? (
      <a key={key} href={href}>
        {children}
      </a>
    ) : (
      <span key={key}>{children}</span>
    );
  }
  if (tag === "img") {
    const src = quizLocalUrl(node.src);
    return src ? (
      <img key={key} src={src} alt={node.alt ?? ""} loading="lazy" />
    ) : (
      node.alt
    );
  }
  if (tag === "br" || tag === "hr")
    return createElement(inline ? "br" : tag, { key });
  if (inline && !["strong", "em", "code", "del"].includes(tag))
    return (
      <span
        key={key}
        className={tag === "p" ? "quiz-option-paragraph" : undefined}
      >
        {children}
      </span>
    );
  if (tag === "table")
    return (
      <div key={key} className="quiz-markdown-table">
        <table>{children}</table>
      </div>
    );
  return createElement(
    tag,
    tag === "ol" ? { key, start: node.start } : { key },
    children,
  );
}

export function QuizMarkdown({
  content,
  locale,
  inline = false,
  resolveInternalHref,
}: {
  content: LocalizedMarkdown;
  locale: Locale;
  inline?: boolean;
  resolveInternalHref?: (path: string) => string | undefined;
}) {
  const resolved = localizedMarkdown(content, locale);
  const Tag = inline ? "span" : "div";
  return (
    <Tag className="quiz-markdown" lang={resolved.locale}>
      {resolved.fallback && (
        <span className="tl-badge" lang="en">
          {t("learningInVietnamese", "en")}
        </span>
      )}
      {resolved.nodes.map((node, index) =>
        render(node, index, inline, resolveInternalHref),
      )}
    </Tag>
  );
}
