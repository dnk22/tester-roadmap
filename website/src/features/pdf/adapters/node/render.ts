import pdfmake from "pdfmake";
import { fileURLToPath } from "node:url";
import { fontSet, pdfFontFiles } from "../../core/fontSet.ts";
import type { SummaryDocument } from "../../core/summary.ts";
import { lessonSummary, summaryTable } from "../../templates/lessonSummary.ts";

const resolveFont = (name: string) =>
  fileURLToPath(new URL("../../fonts/" + name, import.meta.url));
const fonts = new Set(pdfFontFiles.map(resolveFont));
pdfmake.setFonts(fontSet(resolveFont));
pdfmake.setLocalAccessPolicy((file) => fonts.has(file));
pdfmake.setUrlAccessPolicy(() => false);
pdfmake.addTableLayouts({ summaryTable });

export function renderNodePdf(document: SummaryDocument): Promise<Buffer> {
  return pdfmake.createPdf(lessonSummary(document)).getBuffer();
}
