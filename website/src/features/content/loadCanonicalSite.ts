import { getCollection } from "astro:content";
import { createPracticeEngineRegistry } from "../practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../practice/registry/representativePracticeEngines.ts";
import { buildCanonicalSite } from "./canonicalSite.ts";
import {
  articles,
  pageFiles,
  publicHTML,
  sources,
  sourceRevision,
} from "virtual:testerlab/canonical-input";

const engineRegistry = createPracticeEngineRegistry(
  representativePracticeEngines,
);

function genericDocPath(id: string) {
  const slug = id
    .normalize()
    .replace(/(?:^|\/)index$/u, "")
    .replace(/^\/+|\/+$/gu, "");
  return slug ? "/" + slug + "/" : "/";
}
function toStaticPageOwner(file: string) {
  const segments = file.normalize().split("/");
  const path = segments
    .slice(1)
    .join("/")
    .replace(/\.[^.]+$/u, "");
  return path.includes("[") ||
    file.endsWith(".d.ts") ||
    segments.some(
      (segment) =>
        segment.startsWith("_") ||
        (segment.startsWith(".") && segment !== ".well-known"),
    ) ||
    path === "404"
    ? []
    : [{ path: genericDocPath(path), owner: file }];
}

async function assemble() {
  // Starlight's public docs loader ignores _-prefixed files. They only become
  // published pages through the canonical stable-ID route map below.
  const docs = await getCollection("docs");
  const otherRoutes = [
    ...docs
      .filter(({ data }) => !data.draft)
      .map(({ id, filePath }) => ({
        path: genericDocPath(id),
        owner: filePath ?? "Starlight docs " + id,
      })),
    ...pageFiles.flatMap(toStaticPageOwner),
    // Astro may prefer an already copied public/index.html over a generated
    // route; account for static HTML owners before the artifact is built.
    ...publicHTML.map((file) => ({
      path: genericDocPath(file.replace(/\.html?$/u, "")),
      owner: "public/" + file,
    })),
  ];
  const site = buildCanonicalSite({
    sources,
    sourceRevision,
    resolvePractice: engineRegistry.resolve,
    otherRoutes,
  });
  return {
    ...site,
    staticRouteOwners: otherRoutes,
    article(source: string) {
      const article = articles[source];
      if (!article) throw new Error("Missing native author source: " + source);
      return article();
    },
  };
}

let shared: ReturnType<typeof assemble> | undefined;
export function loadCanonicalSite() {
  return import.meta.env.PROD ? (shared ??= assemble()) : assemble();
}
