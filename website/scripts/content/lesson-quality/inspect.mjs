import { html as parse5Html, parse, serializeOuter } from "parse5";
import { sha256 } from "./scope.mjs";
import {
  admittedPathIdentity,
  componentKind,
  familyDescriptors,
  validFamily,
} from "./f04-family-contract.mjs";

const PLACEHOLDER =
  /^(?:todo|tbd|lorem ipsum|placeholder|sample image|example image|test image|decorative|icon|figure|image|diagram|screenshot|hình minh họa|ảnh minh họa|biểu tượng|sơ đồ|xem(?: đáp án| lời giải)?|đáp án|phản hồi|mở|bấm vào đây|thử|test|correct|incorrect|đúng|sai|đúng rồi|chính xác|chưa đúng|thử lại|không đúng|ok|feedback|answer|click here|learn more|open|reveal|click|show answer)$/iu;
const IGNORE = [
  "lc-block-objectives",
  "lc-block-takeaways",
  "lc-kicker",
  "lc-tile",
  "sl-anchor-link",
  "sr-only",
  "visually-hidden",
];
export const attrs = (node) =>
  Object.fromEntries(node.attrs?.map(({ name, value }) => [name, value]) ?? []);
export const representationSelectors = {
  table: "table",
  image: "img",
  diagram: 'svg[role="img"]',
  flow: ".lc-flow",
  "comparison-cards": ".lc-concept-grid",
};
const representationMatches = {
  table: (node) => node.tagName === "table",
  image: (node) => node.tagName === "img",
  diagram: (node) => node.tagName === "svg" && attrs(node).role === "img",
  flow: (node) => hasClass(node, "lc-flow"),
  "comparison-cards": (node) => hasClass(node, "lc-concept-grid"),
};
const classes = (node) => (attrs(node).class ?? "").split(/\s+/u);
const hasClass = (node, name) => classes(node).includes(name);
const children = (node) => node.childNodes ?? [];
const normalize = (text) => text.normalize("NFC").replace(/\s+/gu, " ").trim();
const words = (text) => (text ? text.split(/\s+/u).length : 0);
const prose = (node) =>
  normalize(
    node.nodeName === "#text"
      ? node.value
      : skip(node)
        ? ""
        : children(node).map(prose).join(" "),
  );
const useful = (value) => {
  const text = normalize(value ?? "");
  return (
    /\p{L}|\p{N}/u.test(text) &&
    !PLACEHOLDER.test(text.replace(/[\s.!?:,…]+$/u, "")) &&
    !/^(?:todo\b|tbd\b|lorem ipsum\b|placeholder\b|coming soon\b)/iu.test(text)
  );
};
const skip = (node) => {
  const a = attrs(node);
  return (
    classes(node).some((name) => IGNORE.includes(name)) ||
    "hidden" in a ||
    "inert" in a ||
    a["aria-hidden"] === "true" ||
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test(
      a.style ?? "",
    ) ||
    ["script", "style", "template", "noscript"].includes(node.tagName)
  );
};
function find(node, predicate) {
  return children(node).flatMap((child) =>
    skip(child)
      ? []
      : [...(predicate(child) ? [child] : []), ...find(child, predicate)],
  );
}
const elements = (node, tag) => find(node, (child) => child.tagName === tag);

function possibleFormOwner(button, formLocations) {
  const start = button.sourceCodeLocation?.startTag?.startOffset;
  if (!Number.isInteger(start)) return true;
  // DOM ancestry alone cannot establish a native button's form owner.
  // Malformed table/form markup can leave the parser's form pointer active
  // after the form element has left the stack. Only exclude a preceding
  // form from consideration if the parser records its explicit closing tag.
  return formLocations.some((location) => {
    const formStart = location?.startTag?.startOffset;
    const formEnd = location?.endTag?.endOffset;
    return (
      !Number.isInteger(formStart) ||
      (formStart < start && (!Number.isInteger(formEnd) || formEnd > start))
    );
  });
}

function expressiveCodeCopy(button, formLocations) {
  const attributes = attrs(button);
  const { title, "data-copied": copied, "data-code": payload } = attributes;
  // This is rendering chrome, not a learner action. Match the emitted button
  // and its own code frame, rather than trusting a class or label on its own.
  // Terminal frames can transform their payload; they are not admitted here.
  if (
    title !== "Copy to clipboard" ||
    copied !== "Copied!" ||
    !payload?.trim() ||
    Object.keys(attributes).length !== 3 ||
    possibleFormOwner(button, formLocations)
  )
    return false;
  const hasInlineHandler = (node) =>
    node.attrs?.some(({ name }) => /^on[a-z]/u.test(name));
  // The emitted button has no type. It must not also submit a form, inherit
  // disabled state, navigate a link or run an authored inline handler.
  // An explicit form attribute is already rejected by the exact attribute set.
  for (let owner = button.parentNode; owner; owner = owner.parentNode) {
    if (
      owner.tagName === "form" ||
      (owner.tagName === "fieldset" && "disabled" in attrs(owner)) ||
      (["a", "area"].includes(owner.tagName) && "href" in attrs(owner)) ||
      hasInlineHandler(owner)
    )
      return false;
  }
  const significant = (node) =>
    children(node).filter(
      (child) =>
        child.nodeName !== "#comment" &&
        !(child.nodeName === "#text" && !child.value.trim()),
    );
  const is = (node, tag, name) =>
    node?.tagName === tag && (!name || hasClass(node, name));
  const emptyDiv = (node) => is(node, "div") && !significant(node).length;
  const copy = button.parentNode;
  const frame = copy?.parentNode;
  if (
    !is(copy, "div", "copy") ||
    !is(frame, "figure", "frame") ||
    !hasClass(frame, "not-content") ||
    hasClass(frame, "is-terminal") ||
    !is(frame.parentNode, "div", "expressive-code")
  )
    return false;
  const [header, pre, holder, ...extraFrame] = significant(frame);
  const [status, control, ...extraCopy] = significant(copy);
  const [icon, ...extraButton] = significant(button);
  if (
    !is(header, "figcaption", "header") ||
    !is(pre, "pre") ||
    skip(pre) ||
    !attrs(pre)["data-language"] ||
    holder !== copy ||
    extraFrame.length ||
    !emptyDiv(status) ||
    skip(status) ||
    attrs(status)["aria-live"] !== "polite" ||
    control !== button ||
    extraCopy.length ||
    !emptyDiv(icon) ||
    skip(icon) ||
    hasInlineHandler(icon) ||
    extraButton.length
  )
    return false;
  const [code, ...extraPre] = significant(pre);
  if (!is(code, "code") || skip(code) || extraPre.length) return false;

  function codeText(node) {
    if (node.nodeName === "#text") return node.value;
    if (!is(node, "span") || skip(node)) return null;
    const parts = children(node).map(codeText);
    return parts.includes(null) ? null : parts.join("");
  }

  const lines = [];
  for (const line of significant(code)) {
    if (!is(line, "div", "ec-line") || skip(line)) return false;
    const [content, ...extraLine] = significant(line);
    if (!is(content, "div", "code") || skip(content) || extraLine.length)
      return false;
    const parts = children(content).map(codeText);
    if (parts.includes(null)) return false;
    // Expressive Code renders an empty source line as a lone LF.
    const text = parts.join("");
    lines.push(text === "\n" ? "" : text);
  }
  const displayed = lines.join("\n");
  return Boolean(
    displayed.trim() && displayed.replace(/\n/gu, "\x7f") === payload,
  );
}

function meaningfulTable(node) {
  const rows = elements(node, "tr").map((row) =>
    children(row)
      .filter((cell) => ["th", "td"].includes(cell.tagName) && !skip(cell))
      .map(prose),
  );
  const [head, ...body] = rows;
  return (
    head?.length >= 2 &&
    head.every(useful) &&
    elements(node, "th").length >= 2 &&
    body.some(
      (row) =>
        row.length >= 2 &&
        row.filter(useful).length >= 2 &&
        row.join() !== head.join() &&
        new Set(row).size > 1,
    )
  );
}

function meaningfulImage(node) {
  const { src, alt, width, height, role } = attrs(node);
  return Boolean(
    src &&
    !/^(?:data|javascript):/iu.test(src) &&
    !/(?:^|[/_.-])(?:placeholder|spacer|logo|icon|blank|empty)(?:[/_.-]|$)/iu.test(
      src,
    ) &&
    !["presentation", "none"].includes(role) &&
    useful(alt) &&
    (!width || Number(width) >= 48) &&
    (!height || Number(height) >= 32),
  );
}

function meaningfulDetails(node) {
  const summary = children(node).find(
    (child) => child.tagName === "summary" && !skip(child),
  );
  const prompt = summary && prose(summary);
  if (
    !prompt ||
    "open" in attrs(node) ||
    attrs(summary)["aria-disabled"] === "true" ||
    Number(attrs(summary).tabindex) < 0 ||
    elements(summary, "button").length ||
    elements(summary, "a").length
  )
    return false;
  // A generic control label may be valid when its teaching prompt is adjacent.
  // Its placement, instructional decision, and explanation are independently reviewed.
  const feedback = normalize(
    children(node)
      .filter((item) => item !== summary)
      .map(prose)
      .join(" "),
  );
  return (
    useful(feedback) &&
    feedback !== prompt &&
    !/^(?:good job|well done|try again|chúc mừng|chính xác rồi|bạn đã trả lời đúng|đáp án đúng là đáp án đúng|the correct answer is the correct answer)[.!\s]*$/iu.test(
      feedback,
    )
  );
}

export function decisionReasonKey(value) {
  const text = normalize(value ?? "")
    .replace(/[\s.!?:,…]+$/u, "")
    .toLocaleLowerCase("vi");
  return useful(text) &&
    !/^(?:good job|well done|try again|chúc mừng|chính xác rồi|bạn đã trả lời đúng|đáp án đúng là đáp án đúng|the correct answer is the correct answer)$/iu.test(
      text,
    )
    ? text
    : "";
}

function meaningfulDecisionChecks(checks, individualReasons) {
  const read = (node) =>
    find(node, (child) => "data-decision-reason" in attrs(child));
  const alternatives = checks.flatMap(read);
  const primary = alternatives.filter(
    (reason) => attrs(reason)["data-decision-reason"] !== "complete",
  );
  const distinct = new Set(
    primary.map((reason) => decisionReasonKey(prose(reason))),
  );
  return (
    checks.length > 0 &&
    checks.every(
      (check) => meaningfulDetails(check) && read(check).length > 0,
    ) &&
    alternatives.every((reason) => decisionReasonKey(prose(reason))) &&
    distinct.size >= 2 &&
    (!individualReasons || distinct.size === primary.length)
  );
}

function registeredFamily(node, island, kind) {
  const card = attrs(node);
  const family = {
    engineKey: card["data-interactive-engine"],
    engineVersion: card["data-interactive-version"] === "1" ? 1 : null,
    blockId: card["data-interactive-id"],
    variant: card["data-interactive-variant"],
  };
  if (!validFamily(family, kind)) return null;
  const rootMarkers = find(
    island,
    (child) => "data-f04-family-root" in attrs(child),
  );
  if (rootMarkers.length !== 1) return null;
  const [root] = rootMarkers;
  const h3 = children(node).filter((child) => child.tagName === "h3");
  const heading = "learning-interaction-" + family.blockId;
  if (
    root.parentNode !== island ||
    island.parentNode !== node ||
    attrs(root)["data-f04-family-root"] !== family.engineKey ||
    attrs(root)["data-f04-family-id"] !== family.blockId ||
    card["aria-labelledby"] !== heading ||
    !["vi", "en"].includes(card.lang) ||
    h3.length !== 1 ||
    attrs(h3[0]).id !== heading ||
    !useful(prose(h3[0])) ||
    !useful(prose(root)) ||
    skip(root) ||
    find(root, (child) =>
      ["button", "input", "select", "textarea"].includes(child.tagName),
    ).length
  )
    return null;
  const part = (name) =>
    find(root, (child) => attrs(child)["data-f04-part"] === name);
  const papers = part("paper");
  if (papers.length !== 1 || skip(papers[0]) || !useful(prose(papers[0])))
    return null;
  const checks = elements(root, "details");
  if (!checks.every(meaningfulDetails)) return null;
  if (family.variant === "ep" || family.variant === "bva") {
    const expected = family.variant === "ep" ? 1 : 6;
    const values =
      family.variant === "ep"
        ? [-1, 0, 1, 5, 6, 10, 11, 15]
        : Array.from({ length: 14 }, (_, i) => i - 1);
    const lists = find(papers[0], (child) =>
      hasClass(child, "pbe-static-values"),
    );
    if (
      part("paper-check").length !== expected ||
      part("paper-check").some(
        (check) => check.tagName !== "details" || !meaningfulDetails(check),
      ) ||
      lists.length !== 1 ||
      !["ol", "ul"].includes(lists[0].tagName) ||
      elements(lists[0], "li")
        .map((li) => prose(li).replaceAll("−", "-"))
        .join(",") !== values.join(",")
    )
      return null;
    if (
      family.variant === "bva" &&
      part("paper-check")
        .map((check) => attrs(check)["data-tuple"])
        .sort()
        .join(",") !==
        [
          "both/three",
          "both/two",
          "lower/three",
          "lower/two",
          "upper/three",
          "upper/two",
        ].join(",")
    )
      return null;
  } else if (family.variant === "pairs") {
    const [matrix, ...rest] = part("pairs-table");
    if (
      checks.length < 1 ||
      !matrix ||
      rest.length ||
      matrix.tagName !== "table" ||
      elements(root, "table").length !== 1 ||
      elements(papers[0], "table").includes(matrix) ||
      elements(matrix, "caption").length !== 1 ||
      elements(matrix, "th").filter((header) => attrs(header).scope === "row")
        .length !== 3 ||
      elements(matrix, "th").filter((header) => attrs(header).scope === "col")
        .length < 2 ||
      elements(matrix, "td").length !== 6
    )
      return null;
  } else if (family.variant === "b02") {
    const names = [
      "paper-a-reveal",
      "paper-b-reveal",
      "paper-c1-reveal",
      "paper-c2-reveal",
    ];
    if (
      checks.length !== 6 ||
      names.some(
        (name) => part(name).length !== 1 || !checks.includes(part(name)[0]),
      ) ||
      part("independent-example").length !== 2 ||
      part("independent-example").some((item) => !checks.includes(item)) ||
      !elements(root, "table").some(meaningfulTable)
    )
      return null;
  } else if (family.variant === "b03-order") {
    const matrix = part("model-matrix");
    const image = part("graph-image");
    const cells =
      matrix.length === 1
        ? find(matrix[0], (child) => "data-b03-cell" in attrs(child))
        : [];
    const expected = ["P", "D", "C", "X"].flatMap((state) =>
      ["pay", "cancel", "receive"].map((event) => state + ":" + event),
    );
    if (
      matrix.length !== 1 ||
      matrix[0].tagName !== "table" ||
      cells.map((cell) => attrs(cell)["data-b03-cell"]).join(",") !==
        expected.join(",") ||
      cells.some((cell) => {
        const key = attrs(cell)["data-b03-cell"],
          content = prose(cell);
        const target = { "P:pay": "D", "P:cancel": "X", "D:receive": "C" }[key];
        return (
          cell.tagName !== "td" ||
          !useful(content) ||
          (target
            ? attrs(cell)["data-outcome"] !== "accepted" ||
              !content.startsWith(target)
            : attrs(cell)["data-outcome"] !== "rejected" ||
              !/từ chối/iu.test(content) ||
              !content.includes("vẫn " + key.split(":")[0]))
        );
      }) ||
      image.length !== 1 ||
      image[0].tagName !== "img" ||
      !meaningfulImage(image[0]) ||
      !elements(papers[0], "table").length
    )
      return null;
  } else if (family.variant === "shipping-fee-fragment-v1") {
    const graph = part("coverage-graph"),
      image = part("graph-image");
    if (
      graph.length !== 1 ||
      image.length !== 1 ||
      image[0].tagName !== "img" ||
      !meaningfulImage(image[0]) ||
      !elements(root, "code").some((code) => useful(prose(code))) ||
      find(root, (child) => attrs(child)["data-f04-mark"] === "active")
        .length ||
      find(
        root,
        (child) =>
          child.tagName === "span" &&
          ["S1", "S2", "S3"].includes(attrs(child)["data-f04-key"]),
      )
        .map((child) => attrs(child)["data-f04-key"])
        .join(",") !== "S1,S2,S3"
    )
      return null;
  } else return null;
  return { engine: kind, family, root };
}

function registeredIsland(node) {
  const islands = elements(node, "astro-island");
  if (islands.length !== 1) return null;
  const [island] = islands;
  const familyKind = componentKind(attrs(island)["component-url"]);
  if (familyKind) return registeredFamily(node, island, familyKind);
  const engine = attrs(island)["component-url"]?.match(
    /\/(RangeSimulator|StepFlow|ScenarioChoice|ArtifactInspector)\.[^/]+\.js(?:$|\?)/u,
  )?.[1];
  if (!engine || !useful(prose(island))) return null;
  if (engine === "RangeSimulator" || engine === "StepFlow") return { engine };
  const fallback = find(
    island,
    (child) => "data-decision-fallback" in attrs(child),
  );
  if (
    fallback.length !== 1 ||
    find(fallback[0], (child) =>
      ["button", "input", "select"].includes(child.tagName),
    ).length
  )
    return null;
  const steps = find(
    fallback[0],
    (child) => "data-decision-static-step" in attrs(child),
  );
  const stepIds = steps.map((step) => attrs(step)["data-decision-static-step"]);
  if (
    !steps.length ||
    steps.length > 8 ||
    new Set(stepIds).size !== steps.length ||
    !stepIds.every((id) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(id)) ||
    !steps.every((step) => {
      const context = find(
        step,
        (child) => "data-decision-context" in attrs(child),
      );
      const checks = elements(step, "details").filter(
        (child) => "data-decision-self-check" in attrs(child),
      );
      return (
        context.length === 1 &&
        useful(prose(context[0])) &&
        meaningfulDecisionChecks(
          checks,
          engine === "ScenarioChoice" ||
            attrs(step)["data-decision-mode"] === "status",
        )
      );
    })
  )
    return null;
  const alternateSteps = steps
    .filter(
      (step) =>
        attrs(step)["data-decision-mode"] === "inspect" ||
        find(step, (child) => "data-decision-evidence" in attrs(child)).length,
    )
    .map((step) => attrs(step)["data-decision-static-step"]);
  return { engine, stepIds, alternateSteps };
}

function locateSource(lesson, text, section) {
  const lines = lesson.source.split(/\r?\n/u);
  const simplify = (value) =>
    normalize(value.replace(/<[^>]*>|[*`_]|\[|\]/gu, "")).toLocaleLowerCase(
      "vi",
    );
  const needle = simplify(text).split(" ").slice(0, 5).join(" ");
  const line = lines.findIndex(
    (value) => needle && simplify(value).includes(needle),
  );
  const heading = lines.findIndex(
    (value) =>
      /^#{2,6} /u.test(value) &&
      simplify(value.slice(value.indexOf(" ") + 1)) === simplify(section.title),
  );
  return (line < 0 ? heading : line) + 1 || null;
}

export function inspectLesson(html, lesson, route) {
  const doc = parse(html, { sourceCodeLocationInfo: true });
  const [body, ...duplicates] = find(
    doc,
    (node) =>
      hasClass(node, "lesson-body") && hasClass(node, "learning-content"),
  );
  if (!body || duplicates.length)
    throw new Error(`${route}: expected one real LessonLayout body.`);
  if (attrs(body).lang !== lesson.locale)
    throw new Error(`${route}: unexpected rendered lesson language.`);
  const representations = [];
  const interactions = [];
  const all = (node, predicate) =>
    children(node).flatMap((child) => [
      ...(predicate(child) ? [child] : []),
      ...all(child, predicate),
    ]);
  const formLocations = all(
    doc,
    (node) =>
      node.tagName === "form" && node.namespaceURI === parse5Html.NS.HTML,
  ).map((node) => node.sourceCodeLocation);
  const issues = [];
  const allIslands = all(body, (child) =>
    hasClass(child, "learning-interactive"),
  );
  const registration = new Map(
    allIslands.map((card) => [card, registeredIsland(card)]),
  );
  const allFamilyRoots = new Set(
    [...registration.values()]
      .filter((entry) => entry?.family)
      .map((entry) => entry.root),
  );
  const qualifiedB1 = new Set(
    [...registration.values()]
      .filter(
        (entry) => entry?.engine === "DecisionTableBuilder" && entry.family,
      )
      .map((entry) => entry.root),
  );
  const roots = all(body, (child) => "data-f04-family-root" in attrs(child));
  const cards = all(body, (child) => "data-interactive-engine" in attrs(child));
  if (
    roots.length !== allFamilyRoots.size ||
    roots.some((node) => !allFamilyRoots.has(node)) ||
    cards.length !== allFamilyRoots.size ||
    cards.some((card) => !registration.get(card)?.family)
  ) {
    issues.push("Malformed, foreign or ambiguous F04 family ownership.");
  }
  function ownedB1Descendant(node) {
    for (let parent = node.parentNode; parent; parent = parent.parentNode)
      if (qualifiedB1.has(parent)) return true;
    return false;
  }
  const pool = (predicate) =>
    all(body, (child) => predicate(child) && !ownedB1Descendant(child));
  const allDetails = pool((child) => child.tagName === "details");
  const allRepresentations = Object.fromEntries(
    Object.entries(representationMatches).map(([kind, predicate]) => [
      kind,
      pool(predicate),
    ]),
  );
  const diagnostics = [];
  const seen = new Map();
  let section = { title: "Introduction", anchor: "" };
  let run = [];
  let paragraph = 0;
  function diagnostic(type, text, count, position) {
    // Text + route + section + occurrence binds closure to this specific output.
    diagnostics.push({
      id: sha256(JSON.stringify([route, section.anchor, type, position, text])),
      type,
      count,
      route,
      section: section.anchor || section.title,
      paragraph: position,
      path: lesson.path,
      line: locateSource(lesson, text, section),
      excerpt: text.slice(0, 120),
    });
  }
  function closeRun() {
    const count = run.reduce((total, entry) => total + words(entry.text), 0);
    if (count > 250)
      diagnostic(
        "prose-run",
        run.map(({ text }) => text).join(" "),
        count,
        run[0].position,
      );
    run = [];
  }
  function visit(node, revealBy = []) {
    if (skip(node)) return;
    const tag = node.tagName;
    const recognized =
      (tag === "table" && meaningfulTable(node) && "table") ||
      (tag === "img" && meaningfulImage(node) && "image") ||
      (tag === "svg" &&
        attrs(node).role === "img" &&
        elements(node, "title").some((item) => useful(prose(item))) &&
        elements(node, "text").some((item) => useful(prose(item))) &&
        "diagram") ||
      (hasClass(node, "lc-flow") &&
        children(node).filter(
          (child) => child.tagName === "div" && useful(prose(child)),
        ).length >= 2 &&
        "flow") ||
      (hasClass(node, "lc-concept-grid") &&
        find(
          node,
          (child) => hasClass(child, "lc-card-example") && useful(prose(child)),
        ).length >= 2 &&
        "comparison-cards");
    if (/^h[2-6]$/u.test(tag ?? "")) {
      closeRun();
      section = { title: prose(node), anchor: attrs(node).id ?? "" };
    } else if (recognized) {
      closeRun();
      representations.push({
        kind: recognized,
        section: section.anchor || section.title,
        ordinal: allRepresentations[recognized].indexOf(node),
        revealBy,
        ...(tag === "img" ? { src: attrs(node).src } : {}),
      });
    } else if (tag === "details") {
      closeRun();
      const ordinal = allDetails.indexOf(node);
      const closed = meaningfulDetails(node);
      if (closed)
        interactions.push({
          kind: "details",
          ordinal,
          revealBy,
          section: section.anchor || section.title,
        });
      else if (!("open" in attrs(node)))
        issues.push(
          `Nonfunctional or placeholder disclosure in ${section.anchor || section.title}.`,
        );
      // An open reference disclosure may contain ordinary teaching content,
      // but never counts as the required learner decision/action.
      if (closed || "open" in attrs(node)) {
        const surrounding = section;
        for (const child of children(node).filter(
          ({ tagName }) => tagName !== "summary",
        ))
          visit(child, closed ? [...revealBy, ordinal] : revealBy);
        closeRun();
        section = surrounding;
      }
    } else if (hasClass(node, "learning-interactive")) {
      closeRun();
      const registered = registration.get(node);
      if (registered) {
        const item = {
          kind: registered.engine,
          section: section.anchor || section.title,
          ...(registered.family ? { family: registered.family } : {}),
          ...(registered.stepIds
            ? {
                stepIds: registered.stepIds,
                alternateSteps: registered.alternateSteps,
              }
            : {}),
        };
        interactions.push({
          ...item,
          revealBy,
          ordinal: allIslands.indexOf(node),
        });
        representations.push(item);
      } else
        issues.push(
          `Missing registered interaction and readable fallback in ${section.anchor || section.title}.`,
        );
    } else if (
      tag === "figcaption" ||
      tag === "img" ||
      (tag === "svg" && attrs(node).role === "img")
    ) {
      if (tag === "img" && attrs(node).alt)
        issues.push(
          `Broken or placeholder image candidate in ${section.anchor || section.title}.`,
        );
      if (tag === "svg")
        issues.push(
          `Diagram without accessible title and real labels in ${section.anchor || section.title}.`,
        );
      closeRun();
    } else if (tag === "p") {
      const text = prose(node);
      if (text) {
        paragraph++;
        const count = words(text);
        if (count > 120) diagnostic("paragraph", text, count, paragraph);
        if (count >= 20 && seen.has(text))
          diagnostic("repeated-paragraph", text, count, paragraph);
        seen.set(text, paragraph);
        run.push({ text, position: paragraph });
      }
      // A Markdown image can live inside its own paragraph.
      children(node)
        .filter((item) => item.tagName !== "#text")
        .forEach((child) => visit(child, revealBy));
    } else {
      if (
        (tag === "button" && !expressiveCodeCopy(node, formLocations)) ||
        ["input", "select", "textarea"].includes(tag)
      )
        issues.push(
          `Unsupported standalone control in ${section.anchor || section.title}; use native disclosure or a verified shared interaction.`,
        );
      children(node).forEach((child) => visit(child, revealBy));
    }
  }
  children(body).forEach((child) => visit(child));
  closeRun();
  try {
    const expectedId = admittedPathIdentity(lesson.path);
    if (expectedId && lesson.id !== expectedId)
      throw new Error("Admitted F04 source lesson ID mismatch.");
    familyDescriptors(lesson.id, interactions);
  } catch (error) {
    issues.push("CP-QG04/10: " + error.message);
  }
  if (!representations.length)
    issues.push(
      "CP-QG03: no supported learner-facing representation in actual lesson body.",
    );
  if (!interactions.length)
    issues.push(
      "CP-QG04: no supported embedded action with feedback in actual lesson body.",
    );
  return {
    route,
    locale: lesson.locale,
    sha256: sha256(serializeOuter(body)),
    representations,
    interactions,
    diagnostics,
    issues,
  };
}
