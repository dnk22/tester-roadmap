import pdfmake from "pdfmake/build/pdfmake.js";
import regular from "../../fonts/BeVietnamPro-Regular.ttf?url";
import bold from "../../fonts/BeVietnamPro-Bold.ttf?url";
import italic from "../../fonts/BeVietnamPro-Italic.ttf?url";
import boldItalic from "../../fonts/BeVietnamPro-BoldItalic.ttf?url";
import semibold from "../../fonts/BeVietnamPro-SemiBold.ttf?url";
import mono from "../../fonts/JetBrainsMono-Regular.ttf?url";
import { fontSet } from "../../core/fontSet.ts";
import { summaryResource, type SummaryDocument } from "../../core/summary.ts";
import { lessonSummary, summaryTable } from "../../templates/lessonSummary.ts";

const urls = {
  "BeVietnamPro-Regular.ttf": regular,
  "BeVietnamPro-Bold.ttf": bold,
  "BeVietnamPro-Italic.ttf": italic,
  "BeVietnamPro-BoldItalic.ttf": boldItalic,
  "BeVietnamPro-SemiBold.ttf": semibold,
  "JetBrainsMono-Regular.ttf": mono,
};
const absoluteFont = (url: string) => new URL(url, window.location.origin).href;
const allowed = new Set(Object.values(urls).map(absoluteFont));
pdfmake.setUrlAccessPolicy((url) => allowed.has(url));
pdfmake.setFonts(fontSet((name) => absoluteFont(urls[name])));
pdfmake.addTableLayouts({ summaryTable });

export function renderBrowserPdf(document: SummaryDocument): Promise<Blob> {
  return pdfmake.createPdf(lessonSummary(document)).getBlob();
}

export async function downloadLessonSummary(
  resource: string,
  filename: string,
): Promise<void> {
  const url = new URL(resource, window.location.origin);
  if (
    url.origin !== window.location.origin ||
    !url.pathname.startsWith("/lesson-summary-data/")
  )
    throw new Error("Lesson Summary URL is not local");
  const response = await fetch(url, { redirect: "error" });
  if (!response.ok) throw new Error("Lesson Summary request failed");
  const summary: SummaryDocument = await response.json();
  if (url.pathname !== summaryResource(summary))
    throw new Error("Lesson Summary identity changed");
  const blob = await renderBrowserPdf(summary);
  const href = URL.createObjectURL(blob);
  try {
    const link = window.document.createElement("a");
    link.href = href;
    link.download = filename;
    window.document.body.append(link);
    link.click();
    link.remove();
  } finally {
    // Safari may claim the object URL after the click handler has returned.
    window.setTimeout(() => URL.revokeObjectURL(href), 30_000);
  }
}
