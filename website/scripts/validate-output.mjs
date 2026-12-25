import { glob, readFile } from "node:fs/promises";
import { posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "parse5";

const LOCAL_ORIGIN = "https://static-output.invalid";

function readHtml(html) {
  const anchors = new Set();
  const links = [];
  function visit(node) {
    const attributes = new Map(
      node.attrs?.map(({ name, value }) => [name, value]),
    );
    const id = attributes.get("id");
    if (id) anchors.add(id);
    const attribute =
      node.tagName === "a"
        ? "href"
        : node.tagName === "img"
          ? "src"
          : undefined;
    const url = attribute && attributes.get(attribute);
    if (url) links.push({ attribute, url });
    if (node.tagName === "source" && node.parentNode?.tagName === "picture") {
      const srcSet = attributes.get("srcset")?.trim();
      if (srcSet && !/[\s,]/u.test(srcSet))
        links.push({ attribute: "srcset", url: srcSet });
    }
    node.childNodes?.forEach(visit);
  }
  visit(parse(html));
  return { anchors, links };
}

/** Validate what actually shipped, including links authored in Markdown/MDX. */
export async function validateOutput(directory) {
  const root = fileURLToPath(directory);
  const files = new Set();
  const documents = new Map();
  for await (const entry of glob("**/*", { cwd: root, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = relative(root, resolve(entry.parentPath, entry.name))
      .split("\\")
      .join("/");
    files.add(path);
    if (path.endsWith(".html"))
      documents.set(
        path,
        readHtml(await readFile(resolve(root, path), "utf8")),
      );
  }
  const issues = [];
  let localLinks = 0;

  for (const [document, { links }] of documents) {
    const base = new URL(
      "/" + document.replace(/(^|\/)index\.html$/, "$1"),
      LOCAL_ORIGIN,
    );
    for (const { attribute, url } of links) {
      try {
        const target = new URL(url, base);
        if (target.origin !== LOCAL_ORIGIN) continue;
        localLinks++;
        const path = decodeURIComponent(target.pathname).replace(/^\/+/, "");
        const exactPath = path || "index.html";
        const file = [
          exactPath,
          posix.join(path, "index.html"),
          path + ".html",
        ].find((candidate) => files.has(candidate));
        const anchor = decodeURIComponent(target.hash.slice(1));
        if (
          !file ||
          (anchor &&
            documents.has(file) &&
            !documents.get(file).anchors.has(anchor))
        ) {
          issues.push(
            `${document} · ${attribute} "${url}": local ${file ? "anchor" : "target"} not found.`,
          );
        }
      } catch {
        issues.push(`${document} · ${attribute} "${url}": invalid URL.`);
      }
    }
  }
  if (documents.size === 0)
    issues.push("No HTML documents found in the static output.");
  if (issues.length)
    throw new Error(`Invalid built content:\n- ${issues.join("\n- ")}`);
  return { pages: documents.size, links: localLinks };
}

export function staticOutputValidation() {
  return {
    name: "tester-roadmap:static-output",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const { pages, links } = await validateOutput(dir);
        logger.info(
          `Validated ${links} local links and images across ${pages} HTML pages.`,
        );
      },
    },
  };
}
