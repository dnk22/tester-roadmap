import { readFileSync } from "node:fs";

// Read the pinned Fontsource package declarations instead of duplicating
// subset ranges or downloading unpinned font files. Astro owns font metrics,
// generated faces, optimized fallbacks and asset URLs.
export function fontsourceVariants(specifiers) {
  return specifiers.flatMap((specifier) => {
    const stylesheet = new URL(import.meta.resolve(specifier));
    const css = readFileSync(stylesheet, "utf8");
    const faces = [...css.matchAll(/@font-face\s*\{([^}]+)\}/gu)];
    if (!faces.length) throw new Error("Missing font faces: " + specifier);

    return faces.map(([, face]) => {
      const weight = face.match(/font-weight:\s*([\d ]+);/u)?.[1].trim();
      const unicodeRange = face
        .match(/unicode-range:\s*([^;]+);/u)?.[1]
        .split(",")
        .map((range) => range.trim());
      const source = face.match(
        /url\(['"]?(\.\/files\/[^)'"]+\.woff2)['"]?\)/u,
      )?.[1];
      if (!weight || !unicodeRange?.length || !source)
        throw new Error("Unsupported Fontsource declaration: " + specifier);

      return {
        weight,
        style: "normal",
        display: "swap",
        unicodeRange,
        src: [new URL(source, stylesheet)],
      };
    });
  });
}
