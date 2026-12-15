import type { MarkdownHeading } from "astro";
import { parseFragment, type DefaultTreeAdapterMap } from "parse5";

type Node = DefaultTreeAdapterMap["node"];

function text(node: Node): string {
  if ("value" in node) return node.value;
  if ("childNodes" in node) return node.childNodes.map(text).join("");
  return "";
}

// Native getHeadings() omits H2s inside Astro components (e.g. LearningBlock).
// Use the static article's order and preserve native labels for Markdown links.
export function overviewHeadings(
  html: string,
  native: readonly MarkdownHeading[],
): MarkdownHeading[] {
  const markdown = new Map(native.map((heading) => [heading.slug, heading]));
  const headings: MarkdownHeading[] = [];
  const seen = new Set<string>();

  function visit(node: Node) {
    if ("tagName" in node && /^h[1-6]$/u.test(node.tagName)) {
      const slug = node.attrs.find(({ name }) => name === "id")?.value;
      if (!slug) return;
      if (seen.has(slug))
        throw new Error("Duplicate overview heading: " + slug);
      seen.add(slug);
      if (slug === "_top") return;
      const heading = markdown.get(slug) ?? {
        slug,
        depth: Number(node.tagName[1]),
        text: text(node).trim(),
      };
      if (heading.text) headings.push(heading);
    } else if ("childNodes" in node) node.childNodes.forEach(visit);
  }
  visit(parseFragment(html));
  return headings.length > 1 ? headings : [];
}
