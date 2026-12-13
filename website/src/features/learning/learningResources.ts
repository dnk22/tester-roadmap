import type { Locale } from "../../i18n/locales.ts";
import { referenceSchema } from "../content/referenceSchema.ts";
import type { PublishedHref } from "./learningPage.ts";

type LinkKind = "internal" | "external";

const controlOrSpace = /[\u0000-\u0020\u007f\s\\]/u;

function isLocalHref(href: string) {
  return (
    href.startsWith("/") && !href.startsWith("//") && !controlOrSpace.test(href)
  );
}

export function resolveLearningHref(
  kind: LinkKind,
  href: string,
  resolveInternalHref: PublishedHref,
): string | undefined {
  if (kind === "internal") {
    if (!isLocalHref(href)) return undefined;
    const resolved = resolveInternalHref(href);
    return resolved && isLocalHref(resolved) ? resolved : undefined;
  }

  if (controlOrSpace.test(href) || !/^https?:\/\//iu.test(href))
    return undefined;
  const url = URL.parse(href);
  return url && !url.username && !url.password ? url.href : undefined;
}

export function selectLessonReferences(
  references: readonly unknown[],
  resolveInternalHref: PublishedHref,
) {
  return references.flatMap((item) => {
    const parsed = referenceSchema.safeParse(item);
    if (!parsed.success) return [];
    const reference = parsed.data;
    const url = resolveLearningHref(
      reference.type === "internal" ? "internal" : "external",
      reference.url,
      resolveInternalHref,
    );
    return url ? [{ ...reference, url }] : [];
  });
}

export type PracticeLink = {
  kind: LinkKind;
  title: string;
  url: string;
  description?: string;
  locale?: Locale;
};

export function selectRelatedPractice(
  practices: readonly PracticeLink[],
  resolveInternalHref: PublishedHref,
) {
  return practices.flatMap((practice) => {
    const title = practice.title.trim();
    const href = resolveLearningHref(
      practice.kind,
      practice.url,
      resolveInternalHref,
    );
    return title && href ? [{ ...practice, title, href }] : [];
  });
}
