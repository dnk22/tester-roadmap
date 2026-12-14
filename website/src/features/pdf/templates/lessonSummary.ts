import type {
  CustomTableLayout,
  TDocumentDefinitions,
} from "pdfmake/interfaces.js";
import { parseMarkdown } from "../core/markdown.ts";
import type { SummaryDocument } from "../core/summary.ts";

export const summaryTable: CustomTableLayout = {
  hLineWidth: () => 0.5,
  vLineWidth: () => 0.5,
  hLineColor: () => "#E5E7EB",
  vLineColor: () => "#E5E7EB",
  paddingTop: () => 5,
  paddingBottom: () => 5,
  paddingLeft: () => 6,
  paddingRight: () => 6,
};
const margins = 18 * (72 / 25.4);

export function lessonSummary(document: SummaryDocument): TDocumentDefinitions {
  const { title, hierarchy = [], locale, version } = document;
  return {
    info: {
      title,
      author: "TesterLab",
      subject: `${locale.toUpperCase()} / v${version}`,
    },
    pageSize: "A4",
    pageOrientation: "portrait",
    pageMargins: [margins, margins, margins, margins],
    defaultStyle: {
      font: "BeVietnam",
      fontSize: 11,
      lineHeight: 1.5,
      color: "#111827",
    },
    header: {
      text: "TesterLab",
      bold: true,
      fontSize: 9,
      color: "#9B2F00",
      margin: [margins, 22, margins, 0],
    },
    footer: (page, total) => ({
      text: `TesterLab  ·  ${page} / ${total}`,
      alignment: "right",
      color: "#4B5563",
      fontSize: 8,
      margin: [margins, 14, margins, 0],
    }),
    content: [
      { text: title, style: "title" },
      {
        text: `${[hierarchy.join(" / "), locale.toUpperCase(), "v" + version].filter(Boolean).join("  ·  ")}`,
        style: "metadata",
      },
      ...parseMarkdown(document.markdown, document.assets),
    ],
    styles: {
      title: {
        bold: true,
        fontSize: 24,
        lineHeight: 1.2,
        color: "#9B2F00",
        margin: [0, 0, 0, 8],
      },
      metadata: { color: "#4B5563", fontSize: 9, margin: [0, 0, 0, 13] },
      h1: { bold: true, fontSize: 20, margin: [0, 11, 0, 5] },
      h2: { bold: true, fontSize: 16, margin: [0, 10, 0, 4] },
      h3: { font: "BeVietnamSemibold", fontSize: 13, margin: [0, 9, 0, 4] },
      h4: { bold: true, fontSize: 11, margin: [0, 8, 0, 4] },
      h5: { bold: true, fontSize: 10, margin: [0, 8, 0, 4] },
      h6: { bold: true, fontSize: 10, color: "#4B5563", margin: [0, 8, 0, 4] },
      paragraph: { margin: [0, 0, 0, 6] },
      caption: { fontSize: 9, color: "#4B5563", margin: [0, 3, 0, 0] },
      list: { margin: [0, 2, 0, 6] },
      table: { fontSize: 10, margin: [0, 3, 0, 8] },
      code: {
        font: "JetBrains",
        fontSize: 9,
        lineHeight: 1.35,
        margin: [5, 4, 5, 6],
        background: "#F3F4F6",
      },
      quote: { italics: true, color: "#4B5563", margin: [13, 4, 0, 6] },
    },
    pageBreakBefore: (node, context) =>
      !!node.headlineLevel && context.getFollowingNodesOnPage().length === 0,
  };
}
