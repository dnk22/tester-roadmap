import { parseFrontmatter } from "@astrojs/markdown-remark";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { posix } from "node:path";
import remarkParse from "remark-parse";
import ts from "typescript";
import { unified } from "unified";

const markdown = unified().use(remarkParse);
const lessonRoot = "website/src/content/docs/learn/";
const summaryRoot = "website/src/content/summaries/";
export const productPaths = [
  "website/src",
  "website/public",
  "website/astro.config.mjs",
  "website/.node-version",
  "website/pnpm-workspace.yaml",
  "website/tsconfig.json",
  "website/package.json",
  "website/pnpm-lock.yaml",
  "website/scripts",
  "website/tests",
  ".github/workflows/website-ci.yml",
  "question-bank",
];
const taskRoot = "docs/workflows/development/tasks/active";
export const sha256 = (text) => createHash("sha256").update(text).digest("hex");
export const unitKey = (id, locale) => `${id}:${locale}`;

export function gitReader(cwd) {
  const git = (...args) =>
    execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      maxBuffer: 8 * 1024 ** 2,
    });
  return {
    git,
    isAncestor: (base, ref) => {
      try {
        git("merge-base", "--is-ancestor", base, ref);
        return true;
      } catch {
        return false;
      }
    },
    commit: (ref) =>
      git(
        "rev-parse",
        "--verify",
        "--end-of-options",
        `${ref}^{commit}`,
      ).trim(),
    read: (ref, path) => git("show", `${ref}:${path}`),
    paths: (ref, ...paths) =>
      git("ls-tree", "-r", "--name-only", "-z", ref, "--", ...paths)
        .split("\0")
        .filter(Boolean),
    changed: (base, ref) =>
      git(
        "diff",
        "--no-renames",
        "--name-only",
        "-z",
        base,
        ref,
        "--",
        ...productPaths,
      )
        .split("\0")
        .filter(Boolean),
    product: (ref) =>
      sha256(git("ls-tree", "-r", "-z", ref, "--", ...productPaths)),
    records: (base, ref) => {
      const changed = new Set(
        git(
          "diff",
          "--no-renames",
          "--name-only",
          "-z",
          base,
          ref,
          "--",
          taskRoot,
        ).split("\0"),
      );
      return git("ls-tree", "-r", "--name-only", "-z", ref, "--", taskRoot)
        .split("\0")
        .filter((path) => path.endsWith(".md") && changed.has(path))
        .map((path) => ({ path, text: git("show", `${ref}:${path}`) }));
    },
  };
}

export function readLesson(path, source) {
  if (!path.startsWith(lessonRoot) || !/(?:^|\/)_.*\.mdx?$/u.test(path))
    return null;
  const { frontmatter, content } = parseFrontmatter(source);
  if (frontmatter.kind !== "lesson") return null;
  const { id, locale = "vi", version, status, ...rest } = frontmatter;
  if (typeof id !== "string" || !["vi", "en"].includes(locale))
    throw new Error(`Invalid lesson identity: ${path}`);
  return {
    id,
    locale,
    version,
    status,
    path,
    source,
    body: content,
    digest: sha256(source),
    // A publication/status or version-only update does not change the lesson experience.
    teaching: JSON.stringify([id, locale, rest, content]),
  };
}

function readSummary(path, source) {
  if (!path.startsWith(summaryRoot) || !/\.(vi|en)\.md$/u.test(path))
    return null;
  const { frontmatter, content } = parseFrontmatter(source);
  const { lessonId: id, locale, version } = frontmatter;
  if (typeof id !== "string" || !["vi", "en"].includes(locale))
    throw new Error(`Invalid Summary identity: ${path}`);
  return {
    id,
    locale,
    version,
    path,
    source,
    body: content,
    digest: sha256(source),
  };
}

function inventory(reader, ref) {
  const lessons = new Map();
  const summaries = new Map();
  for (const path of reader.paths(ref, lessonRoot, summaryRoot)) {
    if (!/\.mdx?$/u.test(path)) continue;
    const source = reader.read(ref, path);
    for (const [entry, target] of [
      [readLesson(path, source), lessons],
      [readSummary(path, source), summaries],
    ]) {
      if (!entry) continue;
      const key = unitKey(entry.id, entry.locale);
      if (target.has(key))
        throw new Error(`Ambiguous lesson-quality unit: ${key} (${path})`);
      target.set(key, entry);
    }
  }
  return { lessons, summaries };
}

function figureImageSources(markup) {
  if (!markup.includes("<Figure") || markup.trimStart().startsWith("<!--"))
    return [];
  // Parse supported JSX without evaluating author code. Quoted captions and
  // other components' src fields do not become Figure image references.
  const ast = ts.createSourceFile(
    "lesson-figure.tsx",
    `<>${markup}</>`,
    ts.ScriptTarget.Latest,
    false,
    ts.ScriptKind.TSX,
  );
  const sources = [];
  function visit(node) {
    if (
      (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) &&
      ts.isIdentifier(node.tagName) &&
      node.tagName.text === "Figure"
    ) {
      const image = node.attributes.properties.findLast(
        (prop) =>
          ts.isJsxAttribute(prop) &&
          ts.isIdentifier(prop.name) &&
          prop.name.text === "image",
      );
      const expression =
        image?.initializer &&
        ts.isJsxExpression(image.initializer) &&
        image.initializer.expression;
      if (expression && ts.isObjectLiteralExpression(expression)) {
        const src = expression.properties.findLast(
          (prop) =>
            ts.isPropertyAssignment(prop) &&
            (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name)) &&
            prop.name.text === "src",
        );
        if (src && ts.isStringLiteral(src.initializer))
          sources.push(src.initializer.text);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  return sources;
}

function authoredImages(body) {
  const urls = [];
  const definitions = new Map();
  const imageLabels = new Set();
  function visit(node) {
    if (node.type === "image") urls.push(node.url);
    if (node.type === "html") urls.push(...figureImageSources(node.value));
    if (node.type === "imageReference") imageLabels.add(node.identifier);
    if (node.type === "definition" && !definitions.has(node.identifier))
      definitions.set(node.identifier, node.url);
    node.children?.forEach(visit);
  }
  if (body.includes("![") || body.includes("<Figure"))
    visit(markdown.parse(body));
  for (const label of imageLabels)
    if (definitions.has(label)) urls.push(definitions.get(label));
  return urls;
}

function changedReferences(lesson, changedPaths) {
  if (!lesson) return false;
  // Resolve actual Markdown image nodes/definitions, plus authored MDX
  // asset imports and literal img/Figure sources. An unused/link-only reference
  // definition is not a teaching asset.
  const references = [
    ...authoredImages(lesson.body),
    ...Array.from(
      lesson.body.matchAll(
        /^\s*import[^\r\n]+?\sfrom\s*["']([^"'\r\n]+)["']/gmu,
      ),
      ([, path]) => path,
    ),
    ...Array.from(
      lesson.body.matchAll(/<img\b[^<>]*?\ssrc\s*=\s*["']([^"'<>]+)["']/giu),
      ([, path]) => path,
    ),
  ];
  return references.some((reference) => {
    const raw = reference.split(/[?#]/u, 1)[0];
    if (!raw || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/iu.test(raw)) return false;
    let target;
    try {
      target = decodeURIComponent(raw);
    } catch {
      target = raw;
    }
    const path = target.startsWith("/")
      ? `website/public${target}`
      : posix.normalize(posix.join(posix.dirname(lesson.path), target));
    return (
      changedPaths.has(path) && !/\.(?:[mc]?[jt]sx?|astro|css)$/u.test(path)
    );
  });
}

function chooseBoundSummary(summaries, key, lesson) {
  const own = summaries.get(key);
  const fallback = summaries.get(unitKey(lesson.id, "vi"));
  if (own?.version === lesson.version) return own;
  if (lesson.locale === "en" && fallback?.version === lesson.version)
    return fallback;
  return undefined;
}

export function selectUnits(
  reader,
  base,
  ref,
  { moduleId, routeChanges = new Set() } = {},
) {
  const changed = new Set(reader.changed(base, ref));
  if (
    !moduleId &&
    !routeChanges.size &&
    ![...changed].some(
      (path) =>
        path.startsWith("website/src/") || path.startsWith("website/public/"),
    )
  )
    return [];
  const previous = inventory(reader, base);
  const current = inventory(reader, ref);
  const selected = new Map();
  for (const [key, lesson] of current.lessons) {
    if (lesson.status === "archived") continue;
    const prior = previous.lessons.get(key);
    if (moduleId) {
      if (parseFrontmatter(lesson.source).frontmatter.moduleId === moduleId)
        selected.set(key, { lesson, mode: "lesson" });
    } else if (
      !prior ||
      prior.status === "archived" ||
      prior.path !== lesson.path ||
      prior.teaching !== lesson.teaching ||
      routeChanges.has(key) ||
      changedReferences(lesson, changed) ||
      (prior && changedReferences(prior, changed))
    ) {
      selected.set(key, { lesson, mode: "lesson" });
    }
  }
  if (!moduleId) {
    for (const [key, prior] of previous.lessons) {
      if (current.lessons.has(key)) continue;
      const canonical = current.lessons.get(unitKey(prior.id, "vi"));
      if (prior.locale === "en" && canonical)
        selected.set(unitKey(prior.id, "vi"), {
          lesson: canonical,
          mode: "lesson",
        });
      else
        throw new Error(
          `Lesson ${key} disappeared or changed identity (${prior.path}); reconcile the move/retirement before quality validation.`,
        );
    }
    for (const key of new Set([
      ...current.summaries.keys(),
      ...previous.summaries.keys(),
    ])) {
      if (selected.has(key)) continue;
      const summary = current.summaries.get(key);
      const prior = previous.summaries.get(key);
      if (
        prior?.path === summary?.path &&
        prior?.digest === summary?.digest &&
        !changedReferences(summary, changed) &&
        !changedReferences(prior, changed)
      )
        continue;
      const lesson = current.lessons.get(key);
      // The approved PDF pipeline supports source-first authoring. A source
      // with no web lesson is covered by PDF validation and CP-04; it is not
      // treated as an already rendered web lesson or exempted upon admission.
      if (!lesson && !previous.lessons.has(key)) continue;
      if (!lesson)
        throw new Error(`Summary ${key} has no matching reviewable lesson.`);
      if (lesson.status === "archived") continue;
      selected.set(key, { lesson, mode: "summary" });
    }
  }
  if (!moduleId) {
    for (const [key, lesson] of current.lessons) {
      if (
        lesson.locale !== "en" ||
        lesson.status === "archived" ||
        selected.has(key)
      )
        continue;
      const prior = previous.lessons.get(key);
      const before =
        prior && chooseBoundSummary(previous.summaries, key, prior);
      const after = chooseBoundSummary(current.summaries, key, lesson);
      if (
        before?.path !== after?.path ||
        before?.digest !== after?.digest ||
        changedReferences(before, changed) ||
        changedReferences(after, changed)
      )
        selected.set(key, { lesson, mode: "summary" });
    }
  }
  return [...selected]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, unit]) => ({
      key,
      ...unit,
      summary: chooseBoundSummary(current.summaries, key, unit.lesson),
    }));
}
