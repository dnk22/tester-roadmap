import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import {
  quizLinkUrl,
  quizLocalUrl,
  type MarkdownTag,
  type QuizMarkdownNode,
} from "./quizPresentation.ts";

// Structural MDAST subset produced by the browser-safe remark pipeline.
// Project directly into our allowlist; never serialize or interpret raw HTML.
type MarkdownNode = {
  type: string;
  children?: readonly MarkdownNode[];
  value?: string;
  url?: string;
  identifier?: string;
  alt?: string | null;
  depth?: number;
  ordered?: boolean | null;
  start?: number | null;
  spread?: boolean | null;
};

const parser = unified().use(remarkParse).use(remarkGfm);
const headings = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;

function element(
  tag: MarkdownTag,
  children: readonly QuizMarkdownNode[] = [],
): QuizMarkdownNode {
  return { tag, children };
}

function definitions(root: MarkdownNode) {
  const links = new Map<string, string>();
  function visit(node: MarkdownNode) {
    if (
      node.type === "definition" &&
      node.identifier !== undefined &&
      node.url !== undefined &&
      !links.has(node.identifier)
    )
      links.set(node.identifier, node.url);
    node.children?.forEach(visit);
  }
  visit(root);
  return links;
}

function projectMarkdown(root: MarkdownNode): QuizMarkdownNode[] {
  const links = definitions(root);

  function project(node: MarkdownNode): QuizMarkdownNode[] {
    const children = node.children ?? [];
    const nested = () => children.flatMap(project);
    const url = () => node.url ?? links.get(node.identifier ?? "");

    switch (node.type) {
      case "root":
        return nested();
      case "text":
        return [node.value ?? ""];
      case "html":
      case "definition":
        return [];
      case "paragraph":
        return [element("p", nested())];
      case "heading": {
        const tag = headings[(node.depth ?? 0) - 1];
        return tag ? [element(tag, nested())] : nested();
      }
      case "strong":
        return [element("strong", nested())];
      case "emphasis":
        return [element("em", nested())];
      case "delete":
        return [element("del", nested())];
      case "inlineCode":
        return [element("code", [node.value ?? ""])];
      case "code":
        return [
          element("pre", [
            element("code", [node.value ? node.value + "\n" : ""]),
          ]),
        ];
      case "break":
        return [element("br")];
      case "thematicBreak":
        return [element("hr")];
      case "blockquote":
        return [element("blockquote", nested())];
      case "link":
      case "linkReference": {
        const href = quizLinkUrl(url());
        return href ? [{ tag: "a", href, children: nested() }] : nested();
      }
      case "image":
      case "imageReference": {
        const src = quizLocalUrl(url());
        const alt = node.alt ?? "";
        return src ? [{ tag: "img", src, alt, children: [] }] : [alt];
      }
      case "list": {
        const items = children.map((item) =>
          element(
            "li",
            (item.children ?? []).flatMap((child) =>
              child.type === "paragraph" && !node.spread && !item.spread
                ? (child.children ?? []).flatMap(project)
                : project(child),
            ),
          ),
        );
        return node.ordered
          ? [
              {
                tag: "ol",
                ...(typeof node.start === "number" && node.start !== 1
                  ? { start: node.start }
                  : {}),
                children: items,
              },
            ]
          : [element("ul", items)];
      }
      case "table": {
        const [header, ...body] = children;
        const width = header?.children?.length ?? 0;
        if (!header || !width) return [];
        const row = (item: MarkdownNode, tag: "th" | "td") =>
          element(
            "tr",
            Array.from({ length: width }, (_, index) =>
              element(
                tag,
                (item.children?.[index]?.children ?? []).flatMap(project),
              ),
            ),
          );
        return [
          element("table", [
            element("thead", [row(header, "th")]),
            ...(body.length
              ? [
                  element(
                    "tbody",
                    body.map((item) => row(item, "td")),
                  ),
                ]
              : []),
          ]),
        ];
      }
      default:
        return nested();
    }
  }

  return project(root);
}

// No Astro toolchain import in browser code. Keep the async public contract
// used by the lazy Quiz workspace, feedback and historical snapshots.
export async function prepareQuizMarkdown(
  markdown: string,
): Promise<QuizMarkdownNode[]> {
  return projectMarkdown(parser.parse(markdown));
}
