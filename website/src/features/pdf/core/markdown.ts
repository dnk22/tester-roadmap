import type { Content, ContentText } from "pdfmake/interfaces.js";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { imagePath, linkUrl, validateSvg } from "./safeResources.ts";
import type { SummaryAssets } from "./summary.ts";

type MarkdownNode = {
  type: string;
  children?: readonly MarkdownNode[];
  value?: string;
  url?: string;
  alt?: string | null;
  ordered?: boolean | null;
  start?: number | null;
  checked?: boolean | null;
  depth?: number;
  identifier?: string;
};

type InlineStyle = Pick<
  ContentText,
  "bold" | "italics" | "decoration" | "font" | "color" | "link"
>;

const parser = unified().use(remarkParse).use(remarkGfm);
const unsupported = (node: MarkdownNode): never => {
  throw new Error(`Unsupported Summary Markdown: ${node.type}`);
};

function inline(
  nodes: readonly MarkdownNode[],
  references: ReadonlyMap<string, string>,
  style: InlineStyle = {},
): ContentText[] {
  return nodes.flatMap((node): ContentText[] => {
    const children = node.children ?? [];
    if (node.type === "text") return [{ text: node.value ?? "", ...style }];
    if (node.type === "break") return [{ text: "\n", ...style }];
    if (node.type === "strong")
      return inline(children, references, { ...style, bold: true });
    if (node.type === "emphasis")
      return inline(children, references, { ...style, italics: true });
    if (node.type === "delete")
      return inline(children, references, {
        ...style,
        decoration: "lineThrough",
      });
    if (node.type === "inlineCode")
      return [
        {
          text: node.value ?? "",
          ...style,
          font: "JetBrains",
          color: "#9B2F00",
        },
      ];
    if (node.type === "link" || node.type === "linkReference") {
      const url = node.url ?? references.get(node.identifier ?? "");
      if (!url) throw new Error("Missing Summary link definition");
      return inline(children, references, {
        ...style,
        link: linkUrl(url),
        color: "#9B2F00",
        decoration: "underline",
      });
    }
    return unsupported(node);
  });
}

function imageBlock(node: MarkdownNode, assets: SummaryAssets): Content {
  const key = imagePath(node.url ?? "");
  if ((node.alt?.length ?? 0) > 250)
    throw new Error("Summary image description exceeds 250 characters");
  const data = assets[key];
  if (!data) throw new Error(`Summary image missing: ${key}`);
  const isSvg = key.toLowerCase().endsWith(".svg");
  if (
    !isSvg &&
    !/^data:image\/(?:png|jpeg);base64,[a-z0-9+/]+={0,2}$/iu.test(data)
  )
    throw new Error(`Invalid or non-local Summary image: ${key}`);
  const content: Content = isSvg
    ? {
        svg: validateSvg(data),
        fit: [445, 260],
        alignment: "center",
        font: "BeVietnam",
      }
    : { image: data, fit: [445, 260], alignment: "center" };
  return {
    unbreakable: true,
    stack: [
      content,
      ...(node.alt
        ? [{ text: node.alt, alignment: "center" as const, style: "caption" }]
        : []),
    ],
    margin: [0, 4, 0, 10],
  };
}

export function parseMarkdown(
  markdown: string,
  assets: SummaryAssets,
): Content[] {
  const root: MarkdownNode = parser.parse(markdown);
  const references = new Map<string, string>();
  for (const node of root.children ?? []) {
    if (node.type === "definition" && node.identifier && node.url) {
      if (references.has(node.identifier))
        throw new Error("Duplicate Summary reference");
      references.set(node.identifier, linkUrl(node.url));
    }
  }

  function block(node: MarkdownNode, level = 0): Content[] {
    if (level > 16) throw new Error("Summary block nesting exceeds limit");
    const children = node.children ?? [];
    switch (node.type) {
      case "definition":
        return [];
      case "heading":
        return [
          {
            text: inline(children, references),
            style: "h" + node.depth,
            headlineLevel: node.depth,
          },
        ];
      case "paragraph": {
        const items: Content[] = [];
        let current: MarkdownNode[] = [];
        const flush = () => {
          if (current.length)
            items.push({
              text: inline(current, references),
              style: "paragraph",
            });
          current = [];
        };
        for (const item of children) {
          if (item.type !== "image") current.push(item);
          else {
            flush();
            items.push(imageBlock(item, assets));
          }
        }
        flush();
        return items;
      }
      case "list": {
        const items: Content[] = children.map((item) => {
          if (item.type !== "listItem") return unsupported(item);
          return {
            stack: [
              ...(typeof item.checked === "boolean"
                ? [{ text: item.checked ? "[x]" : "[ ]" }]
                : []),
              ...(item.children ?? []).flatMap((child) =>
                block(child, level + 1),
              ),
            ],
          };
        });
        return node.ordered
          ? [{ ol: items, start: node.start ?? 1, style: "list" }]
          : [{ ul: items, style: "list" }];
      }
      case "table": {
        const size = (n: MarkdownNode): number =>
          (n.value?.length ?? 0) +
          (n.children ?? []).reduce((count, child) => count + size(child), 0);
        const shortRows = children.every((row) =>
          row.children?.every((cell) => size(cell) <= 180),
        );
        const width = children[0]?.children?.length ?? 0;
        if (!width || width > 8)
          throw new Error("A Summary table must have one to eight columns");
        return [
          {
            layout: "summaryTable",
            table: {
              headerRows: 1,
              keepWithHeaderRows: 1,
              dontBreakRows: shortRows,
              widths: Array.from({ length: width }, () => "*"),
              body: children.map((row, index) =>
                Array.from({ length: width }, (_, column) => ({
                  text: inline(
                    row.children?.[column]?.children ?? [],
                    references,
                  ),
                  bold: index === 0,
                  fillColor: index === 0 ? "#F3F4F6" : undefined,
                })),
              ),
            },
            style: "table",
          },
        ];
      }
      case "code":
        return [
          {
            text: node.value ?? "",
            style: "code",
            preserveLeadingSpaces: true,
          },
        ];
      case "blockquote":
        return [
          {
            stack: children.flatMap((child) => block(child, level + 1)),
            style: "quote",
          },
        ];
      case "thematicBreak":
        return [
          {
            canvas: [
              {
                type: "line",
                x1: 0,
                y1: 0,
                x2: 445,
                y2: 0,
                lineWidth: 0.6,
                lineColor: "#E5E7EB",
              },
            ],
            margin: [0, 6, 0, 8],
          },
        ];
      default:
        return unsupported(node);
    }
  }

  return (root.children ?? []).flatMap((node) => block(node));
}

export function imageReferences(markdown: string): string[] {
  const root: MarkdownNode = parser.parse(markdown);
  const paths = new Set<string>();
  const visit = (node: MarkdownNode): void => {
    if (node.type === "image") paths.add(imagePath(node.url ?? ""));
    node.children?.forEach(visit);
  };
  visit(root);
  return Array.from(paths);
}
