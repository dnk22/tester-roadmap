import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Read the pinned Fontsource package declarations instead of duplicating
// subset ranges or downloading unpinned font files. Astro owns font metrics,
// generated faces, optimized fallbacks and asset URLs.
export function fontsourceVariants(specifiers) {
  return specifiers.flatMap((specifier) => {
    const stylesheet = new URL(import.meta.resolve(specifier));
    const { id, subsets } = JSON.parse(
      readFileSync(new URL("metadata.json", stylesheet), "utf8"),
    );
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
      const subset = source
        ?.slice("./files/".length + id.length + 1)
        .replace(/-(?:\d+|wght)-normal\.woff2$/u, "");
      if (
        !weight ||
        !unicodeRange?.length ||
        !source ||
        !subsets.includes(subset)
      )
        throw new Error("Unsupported Fontsource declaration: " + specifier);

      return {
        weight,
        style: "normal",
        display: "swap",
        unicodeRange,
        src: [{ url: fileURLToPath(new URL(source, stylesheet)) }],
        meta: { subset },
      };
    });
  });
}

// Astro's local provider drops subset names. Preserve them for native preload
// filtering and Latin fallback measurement while Astro still owns every asset.
export const pinnedFontsource = {
  name: "pinned-fontsource",
  resolveFont: ({ options }) => ({
    fonts: fontsourceVariants(options.stylesheets),
  }),
};
