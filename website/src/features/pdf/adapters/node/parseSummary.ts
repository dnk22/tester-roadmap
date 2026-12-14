import { parseFrontmatter } from "@astrojs/markdown-remark";
import type { SummarySource } from "../../core/summary.ts";

const segment = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const keys = [
  "lessonId",
  "domainId",
  "moduleId",
  "slug",
  "title",
  "locale",
  "version",
];

export function parseSummary(input: string): SummarySource {
  const { frontmatter, content } = parseFrontmatter(input);
  if (Object.keys(frontmatter).some((key) => !keys.includes(key))) {
    throw new Error("Unexpected Summary metadata field");
  }
  const { lessonId, domainId, moduleId, slug, title, locale, version } =
    frontmatter;
  if (
    typeof lessonId !== "string" ||
    !segment.test(lessonId) ||
    typeof domainId !== "string" ||
    !segment.test(domainId) ||
    typeof moduleId !== "string" ||
    !segment.test(moduleId) ||
    typeof slug !== "string" ||
    !segment.test(slug) ||
    typeof title !== "string" ||
    !title.trim() ||
    title.length > 200 ||
    /[\n\r]/u.test(title) ||
    (locale !== "vi" && locale !== "en") ||
    typeof version !== "number" ||
    !Number.isSafeInteger(version) ||
    version < 1 ||
    version > 2147483647
  )
    throw new Error(
      "Invalid Summary identity: lessonId, domainId, moduleId, slug, title, locale, version are required",
    );
  if (!content.trim() || content.length > 256_000)
    throw new Error("Summary body is empty or exceeds 256 KB");
  return {
    lessonId,
    domainId,
    moduleId,
    slug,
    title: title.trim(),
    locale,
    version,
    markdown: content,
  };
}
