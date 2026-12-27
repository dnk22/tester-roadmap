import { parseFrontmatter } from "@astrojs/markdown-remark";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { posix } from "node:path";
import { pathToFileURL } from "node:url";
import { parseFragment } from "parse5";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

const markdown = unified().use(remarkParse).use(remarkGfm);
// Resolve the locked compiler through the Astro remark renderer that owns
// it, not through a hoisted package name. Only parse; never run author MDX.
const astroRemark = createRequire(
  import.meta.resolve("@astrojs/markdown-remark"),
);
const { createProcessor } = await import(
  pathToFileURL(astroRemark.resolve("@mdx-js/mdx")).href
);
const mdx = createProcessor({ format: "mdx", remarkPlugins: [remarkGfm] });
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
const taskRoot = "execution/tasks/active";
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

function addPictureSource(urls, value) {
  const src = value?.trim();
  if (src && !/[\s,]/u.test(src)) urls.add(src);
}

function htmlImageSources(value, urls) {
  function visit(node) {
    if (node.tagName === "img") {
      const src = node.attrs?.find(({ name }) => name === "src")?.value;
      if (src) urls.add(src);
    } else if (
      node.tagName === "source" &&
      node.parentNode?.tagName === "picture"
    ) {
      addPictureSource(
        urls,
        node.attrs?.find(({ name }) => name === "srcset")?.value,
      );
    }
    node.childNodes?.forEach(visit);
  }
  visit(parseFragment(value));
}

function literal(node) {
  if (node?.type === "Literal" && typeof node.value === "string")
    return node.value;
  if (node?.type === "TemplateLiteral" && !node.expressions.length)
    return node.quasis[0]?.value.cooked;
}

function jsxAttribute(element, name) {
  for (const attribute of [...element.attributes].reverse()) {
    if (attribute.type === "mdxJsxExpressionAttribute") return;
    if (attribute.name !== name) continue;
    if (typeof attribute.value === "string")
      return { type: "Literal", value: attribute.value };
    return attribute.value?.data?.estree?.body?.[0]?.expression;
  }
}

function objectProperty(object, name) {
  if (object?.type !== "ObjectExpression") return;
  for (const property of [...object.properties].reverse()) {
    if (property.type !== "Property") return;
    const key = property.computed
      ? literal(property.key)
      : (property.key.name ?? literal(property.key));
    if (key === name) return property.value;
    if (key === undefined) return;
  }
}

function assetSource(expression, imports) {
  const value = literal(expression);
  if (value !== undefined && value !== null) return value;
  if (expression?.type === "Identifier") return imports.get(expression.name);
  if (
    expression?.type === "MemberExpression" &&
    expression.object.type === "Identifier" &&
    (expression.computed
      ? literal(expression.property)
      : expression.property.name) === "src"
  )
    return imports.get(expression.object.name);
}

// F04.07 renders its approved finite CFG asset once in the React island.
// Bind its two literal, trusted model assets to the actual MDX consumer; do
// not follow arbitrary TS imports or credit unused MDX imports.
function coverageModelSources(lesson, element, imports) {
  const lessonPath =
    "website/src/content/docs/learn/foundation/test-analysis-design-fundamentals/_white-box-test-techniques.mdx";
  if (
    lesson.id !== "foundation-f04-white-box-test-techniques" ||
    lesson.path !== lessonPath ||
    element.name !== "F04InteractiveBlock"
  )
    return [];
  const component = imports.get(element.name);
  if (
    typeof component !== "string" ||
    posix.normalize(posix.join(posix.dirname(lesson.path), component)) !==
      "website/src/features/learning/interactive/F04InteractiveBlock.astro"
  )
    return [];
  const definition = jsxAttribute(element, "definition");
  const config = objectProperty(definition, "config");
  const version = objectProperty(definition, "engineVersion");
  if (
    literal(objectProperty(definition, "id")) !==
      "f04-07-shipping-fee-coverage" ||
    literal(objectProperty(definition, "engineKey")) !==
      "code-coverage-visualizer" ||
    version?.type !== "Literal" ||
    version.value !== 1 ||
    literal(objectProperty(config, "fixture")) !== "shipping-fee-fragment-v1"
  )
    return [];
  return ["compact", "wide"].map((tier) =>
    posix.relative(
      posix.dirname(lesson.path),
      "website/src/assets/learning/foundation/f04/f04-07-cfg-" +
        tier +
        ".vi.svg",
    ),
  );
}

function authoredAssetSources(lesson) {
  const urls = new Set();
  const definitions = new Map();
  const imports = new Map();
  const imageLabels = new Set();
  const elements = [];
  function visit(node, parent) {
    if (node.type === "image") urls.add(node.url);
    if (node.type === "imageReference") imageLabels.add(node.identifier);
    if (node.type === "definition" && !definitions.has(node.identifier))
      definitions.set(node.identifier, node.url);
    if (node.type === "html") htmlImageSources(node.value, urls);
    if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement")
      elements.push({ element: node, parent });
    if (node.type === "mdxjsEsm") {
      for (const declaration of node.data.estree.body) {
        if (declaration.type !== "ImportDeclaration") continue;
        for (const specifier of declaration.specifiers)
          imports.set(specifier.local.name, declaration.source.value);
      }
    }
    // Comments and fenced/inline examples are not rendered children.
    node.children?.forEach((child) => visit(child, node));
  }
  const parser = lesson.path.endsWith(".mdx") ? mdx : markdown;
  try {
    visit(parser.parse(lesson.body));
  } catch (cause) {
    throw new Error(
      `Cannot parse authored asset dependencies in ${lesson.path}.`,
      { cause },
    );
  }
  for (const label of imageLabels)
    if (definitions.has(label)) urls.add(definitions.get(label));
  for (const { element, parent } of elements) {
    for (const src of coverageModelSources(lesson, element, imports))
      urls.add(src);
    if (element.name === "source" && parent?.name === "picture") {
      const srcSet =
        jsxAttribute(element, "srcSet") ?? jsxAttribute(element, "srcset");
      addPictureSource(urls, assetSource(srcSet, imports));
      continue;
    }
    let expression;
    if (element.name === "Figure")
      expression = objectProperty(jsxAttribute(element, "image"), "src");
    else if (element.name === "img") expression = jsxAttribute(element, "src");
    else continue;
    const src = assetSource(expression, imports);
    if (src) urls.add(src);
  }
  return urls;
}

function changedReferences(lesson, assets) {
  if (!lesson || !assets.size) return false;
  // Unused imports, definitions and links are not emitted teaching images.
  for (const reference of authoredAssetSources(lesson)) {
    const raw = reference.split(/[?#]/u, 1)[0];
    if (!raw || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/iu.test(raw)) continue;
    let target;
    try {
      target = decodeURIComponent(raw);
    } catch {
      target = raw;
    }
    const path = target.startsWith("/")
      ? `website/public${target}`
      : posix.normalize(posix.join(posix.dirname(lesson.path), target));
    if (assets.has(path)) return true;
  }
  return false;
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
  const assets = new Set(
    [...changed].filter(
      (path) =>
        (path.startsWith("website/src/") ||
          path.startsWith("website/public/")) &&
        !/\.(?:[mc]?[jt]sx?|astro|css|mdx?)$/u.test(path),
    ),
  );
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
      changedReferences(lesson, assets) ||
      (prior && changedReferences(prior, assets))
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
        !changedReferences(summary, assets) &&
        !changedReferences(prior, assets)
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
        changedReferences(before, assets) ||
        changedReferences(after, assets)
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
