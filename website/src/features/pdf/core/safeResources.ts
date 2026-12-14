const localImagePattern =
  /^(?:\.?\/)?(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:png|jpe?g|svg)$/iu;

export function imagePath(value: string): string {
  if (value.startsWith("/") || !localImagePattern.test(value))
    throw new Error(
      `Use a local PNG, JPEG or SVG beside the Summary: ${value}`,
    );
  return value.replace(/^\.\//u, "");
}

export function linkUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Use an absolute HTTP(S) reference: ${value}`);
  }
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password
  )
    throw new Error(`Unsupported Summary reference: ${value}`);
  return url.href;
}

const svgTags = new Set([
  "svg",
  "g",
  "title",
  "desc",
  "defs",
  "rect",
  "circle",
  "ellipse",
  "line",
  "polyline",
  "polygon",
  "path",
  "text",
  "tspan",
  "marker",
  "linearGradient",
  "radialGradient",
  "stop",
  "clipPath",
  "mask",
  "use",
  "symbol",
]);
const svgAttributes = new Set([
  "xmlns",
  "xmlns:xlink",
  "id",
  "viewBox",
  "width",
  "height",
  "x",
  "y",
  "x1",
  "x2",
  "y1",
  "y2",
  "dx",
  "dy",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "points",
  "d",
  "transform",
  "fill",
  "fill-rule",
  "fill-opacity",
  "stroke",
  "stroke-width",
  "stroke-opacity",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-dasharray",
  "stroke-miterlimit",
  "opacity",
  "font-family",
  "font-size",
  "font-weight",
  "text-anchor",
  "dominant-baseline",
  "alignment-baseline",
  "gradientUnits",
  "gradientTransform",
  "stop-color",
  "stop-opacity",
  "offset",
  "orient",
  "refX",
  "refY",
  "markerWidth",
  "markerHeight",
  "markerUnits",
  "marker-start",
  "marker-mid",
  "marker-end",
  "clip-path",
  "clipPathUnits",
  "mask",
  "href",
  "xlink:href",
  "preserveAspectRatio",
  "role",
  "aria-label",
]);

export function validateSvg(source: string): string {
  const svg = source.trim();
  const tags: string[] = [];
  const tokenPattern = /<\/?[A-Za-z][\w:-]*(?:\s+[^<>]*?)?\s*\/?>|[^<>]+/gu;
  let position = 0;
  let rootClosed = false;
  for (const tokenMatch of svg.matchAll(tokenPattern)) {
    const token = tokenMatch[0];
    if (tokenMatch.index !== position)
      throw new Error("Unsupported SVG markup");
    position += token.length;
    if (!token.startsWith("<")) {
      if (!tags.length && token.trim())
        throw new Error("Invalid SVG text outside root");
      continue;
    }
    const [, name, raw] = /^<\/?([\w:-]+)([\s\S]*?)\s*\/?>$/u.exec(token) ?? [];
    if (!name || !svgTags.has(name))
      throw new Error(`Unsupported SVG element: ${name}`);
    if (token.startsWith("</")) {
      if (raw || tags.pop() !== name)
        throw new Error("Mismatched SVG closing tag");
      if (!tags.length) rootClosed = true;
      continue;
    }
    if (
      rootClosed ||
      (!tags.length && name !== "svg") ||
      (tags.length && name === "svg")
    )
      throw new Error("SVG must contain one root");
    let attrs = raw ?? "";
    while (attrs.trim()) {
      const attr = /^\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/u.exec(attrs);
      if (!attr) throw new Error("Invalid SVG attribute");
      const [, key, double, single] = attr;
      const value = double ?? single ?? "";
      if (
        !key ||
        !svgAttributes.has(key) ||
        /[<>]/u.test(value) ||
        /&(?:#|[a-z])/iu.test(value)
      )
        throw new Error(`Unsupported SVG attribute: ${key}`);
      if (
        ((key === "href" || key === "xlink:href") &&
          !/^#[\w:.-]+$/u.test(value)) ||
        (/url\s*\(/iu.test(value) && !/^url\(#[\w:.-]+\)$/u.test(value))
      )
        throw new Error("SVG references must stay inside the same image");
      attrs = attrs.slice(attr[0].length);
    }
    if (token.endsWith("/>")) {
      if (!tags.length) rootClosed = true;
    } else {
      tags.push(name);
      if (tags.length > 40) throw new Error("SVG nesting exceeds limit");
    }
  }
  if (position !== svg.length || !rootClosed || tags.length)
    throw new Error("Invalid or unsupported SVG");
  return svg;
}
