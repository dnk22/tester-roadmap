import {
  createMarkdownProcessor,
  type RehypePlugin,
} from "@astrojs/markdown-remark";
import {
  markdownTags,
  quizLinkUrl,
  quizLocalUrl,
  type MarkdownTag,
  type QuizMarkdownNode,
} from "./quizPresentation.ts";

const allowedTags = new Set<string>(markdownTags);
type MarkdownTreeNode = {
  type: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: readonly MarkdownTreeNode[];
};

function project(node: MarkdownTreeNode): QuizMarkdownNode[] {
  if (node.type === "text") return [node.value ?? ""];
  if (node.type !== "element") return [];
  const children = (node.children ?? []).flatMap(project);
  if (!node.tagName || !allowedTags.has(node.tagName)) return children;

  const tag = node.tagName as MarkdownTag;
  const props = node.properties ?? {};
  if (tag === "a") {
    const href = quizLinkUrl(props.href);
    return href ? [{ tag, href, children }] : children;
  }
  if (tag === "img") {
    const src = quizLocalUrl(props.src);
    const alt = typeof props.alt === "string" ? props.alt : "";
    return src ? [{ tag, src, alt, children: [] }] : [alt];
  }
  if (
    tag === "ol" &&
    typeof props.start === "number" &&
    Number.isSafeInteger(props.start)
  )
    return [{ tag, start: props.start, children }];
  return [{ tag, children }];
}

const captureNodes: RehypePlugin = () => (tree, file) => {
  const frontmatter = file.data.astro?.frontmatter;
  if (frontmatter) frontmatter.quizNodes = tree.children.flatMap(project);
};

// The same safe structural projection serves build fixtures and lazy runtime Quiz content.
// Never use the generated HTML as input to the UI.
let renderer: ReturnType<typeof createMarkdownProcessor> | undefined;

export async function prepareQuizMarkdown(
  markdown: string,
): Promise<QuizMarkdownNode[]> {
  renderer ??= createMarkdownProcessor({
    gfm: true,
    smartypants: false,
    syntaxHighlight: false,
    remarkRehype: { allowDangerousHtml: false },
    rehypePlugins: [captureNodes],
  });
  const rendered = await (await renderer).render(markdown);
  const nodes: unknown = rendered.metadata.frontmatter.quizNodes;
  if (!Array.isArray(nodes))
    throw new Error("Quiz Markdown projection was not produced.");
  return nodes;
}
