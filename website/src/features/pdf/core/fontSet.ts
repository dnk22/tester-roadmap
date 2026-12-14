import type { TFontDictionary } from "pdfmake/interfaces.js";

export const pdfFontFiles = [
  "BeVietnamPro-Regular.ttf",
  "BeVietnamPro-Bold.ttf",
  "BeVietnamPro-Italic.ttf",
  "BeVietnamPro-BoldItalic.ttf",
  "BeVietnamPro-SemiBold.ttf",
  "JetBrainsMono-Regular.ttf",
] as const;

export function fontSet(
  resolve: (name: (typeof pdfFontFiles)[number]) => string,
): TFontDictionary {
  const [normal, bold, italics, bolditalics, semibold, mono] = pdfFontFiles.map(
    resolve,
  ) as [string, string, string, string, string, string];
  return {
    BeVietnam: { normal, bold, italics, bolditalics },
    BeVietnamSemibold: { normal: semibold, bold, italics, bolditalics },
    JetBrains: { normal: mono, bold: mono, italics: mono, bolditalics: mono },
  };
}
