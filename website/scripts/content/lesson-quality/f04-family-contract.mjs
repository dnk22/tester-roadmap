import { isDeepStrictEqual } from "node:util";

export const families = Object.freeze({
  PartitionBoundaryExplorer: {
    key: "partition-boundary-explorer",
    variants: ["ep", "pairs", "bva"],
    scenes: ["commit", "paper"],
    primary: "commit",
    suffix: "f04",
  },
  DecisionTableBuilder: {
    key: "decision-table-builder",
    variants: ["b02"],
    scenes: ["commit", "paper"],
    primary: "commit",
    suffix: "f04",
  },
  StateTransitionSimulator: {
    key: "state-transition-simulator",
    variants: ["b03-order"],
    scenes: ["before", "valid", "rejected", "no-js"],
    primary: "rejected",
    suffix: "state-transition",
  },
  CodeCoverageVisualizer: {
    key: "code-coverage-visualizer",
    variants: ["shipping-fee-fragment-v1"],
    scenes: ["commit", "paper"],
    primary: "commit",
    suffix: "f04",
  },
});

const profiles = Object.freeze({
  "foundation-f04-equivalence-partitioning": [
    ["PartitionBoundaryExplorer", "f04-03-b01-ep", "ep"],
    ["PartitionBoundaryExplorer", "f04-03-each-choice", "pairs"],
  ],
  "foundation-f04-boundary-value-analysis": [
    ["PartitionBoundaryExplorer", "f04-04-b01-bva", "bva"],
  ],
  "foundation-f04-decision-table-testing": [
    ["DecisionTableBuilder", "fulfillment-decision-table", "b02"],
  ],
  "foundation-f04-state-transition-testing": [
    ["StateTransitionSimulator", "f04-06-b03-order", "b03-order"],
  ],
  "foundation-f04-white-box-test-techniques": [
    [
      "CodeCoverageVisualizer",
      "f04-07-shipping-fee-coverage",
      "shipping-fee-fragment-v1",
    ],
  ],
});
const lessonRoot =
  "website/src/content/docs/learn/foundation/test-analysis-design-fundamentals/";
const safeId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

export const isF04Kind = (kind) => Object.hasOwn(families, kind);
export const lessonProfile = (id) =>
  Object.hasOwn(profiles, id) ? profiles[id] : null;
export function admittedPathIdentity(path) {
  return Object.keys(profiles).find(
    (id) =>
      path === lessonRoot + "_" + id.slice("foundation-f04-".length) + ".mdx",
  );
}

export function exactFields(value, keys) {
  return (
    value != null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    isDeepStrictEqual(Object.keys(value).sort(), [...keys].sort())
  );
}
export function validFamily(family, kind) {
  return (
    isF04Kind(kind) &&
    exactFields(family, ["engineKey", "engineVersion", "blockId", "variant"]) &&
    family.engineKey === families[kind].key &&
    family.engineVersion === 1 &&
    typeof family.blockId === "string" &&
    safeId.test(family.blockId) &&
    families[kind].variants.includes(family.variant)
  );
}
const natural = (n) => Number.isSafeInteger(n) && n >= 0;
export function familyDescriptors(lessonId, interactions, mode = "lesson") {
  if (mode === "summary") return [];
  if (!Array.isArray(interactions))
    throw new Error("Missing inspected interactions.");
  const descriptors = interactions
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => isF04Kind(item?.kind) || item?.family !== undefined);
  const ids = new Set();
  const ordinals = new Set();
  for (const { item } of descriptors) {
    if (
      !validFamily(item.family, item.kind) ||
      !natural(item.ordinal) ||
      typeof item.section !== "string" ||
      !item.section ||
      !Array.isArray(item.revealBy) ||
      !item.revealBy.every(natural) ||
      item.revealBy.some((n, i, values) => i > 0 && n <= values[i - 1]) ||
      ids.has(item.family.blockId) ||
      ordinals.has(item.ordinal)
    ) {
      throw new Error(
        "Invalid or duplicated F04 registered family descriptor.",
      );
    }
    ids.add(item.family.blockId);
    ordinals.add(item.ordinal);
  }
  const expected = lessonProfile(lessonId);
  if (
    expected &&
    !isDeepStrictEqual(
      descriptors.map(({ item }) => [
        item.kind,
        item.family.blockId,
        item.family.variant,
      ]),
      expected,
    )
  ) {
    throw new Error(
      "Missing, substituted, duplicated or reordered required family profile for " +
        lessonId +
        ".",
    );
  }
  return descriptors;
}

export function capturedLessonId(unit, rendered) {
  const match = unit.key?.match(/^(.+):(vi|en)$/u);
  const id = match?.[1];
  if (lessonProfile(id) && match[2] !== rendered.locale)
    throw new Error("F04 selected source and rendered content locale differ.");
  return id;
}
export function mandatoryWidths(descriptors, status) {
  if (!descriptors.length) return [];
  const widths = [[320, 844, "dark"]];
  if (
    status === "draft" &&
    descriptors.some(({ item }) => item.kind === "CodeCoverageVisualizer")
  )
    widths.push([768, 900, "light"], [1024, 900, "light"]);
  return widths;
}
export const isFamilyLayoutWidth = (width) => width === 768 || width === 1024;
export function descriptorsAtWidth(descriptors, width) {
  return isFamilyLayoutWidth(width)
    ? descriptors.filter(({ item }) => item.kind === "CodeCoverageVisualizer")
    : descriptors;
}

export function familyIdentity(item, index, rendered) {
  return {
    kind: item.kind,
    ...item.family,
    interactionIndex: index,
    ordinal: item.ordinal,
    revealBy: item.revealBy,
    section: item.section,
    route: rendered.route,
    shellLocale: rendered.shellLocale,
    locale: rendered.locale,
    renderSha256: rendered.sha256,
  };
}
export function sceneNames(kind, width) {
  return isFamilyLayoutWidth(width) ? ["layout"] : families[kind].scenes;
}
export function familyCaptureName(stem, kind, scene) {
  return stem + "-" + families[kind].suffix + "-" + scene + ".png";
}
export function primaryCapture(proof) {
  return proof.captures.find(
    ({ scene }) => scene === families[proof.identity.kind].primary,
  );
}
export function validClip(clip) {
  return (
    exactFields(clip, ["x", "y", "width", "height"]) &&
    natural(clip.x) &&
    natural(clip.y) &&
    Number.isSafeInteger(clip.width) &&
    clip.width > 0 &&
    Number.isSafeInteger(clip.height) &&
    clip.height > 0
  );
}
const digestPattern = /^[a-f0-9]{64}$/u;
export function validCapture(capture, expectedScene, stem, kind, width) {
  return (
    exactFields(capture, ["scene", "file", "sha256", "clip"]) &&
    capture.scene === expectedScene &&
    capture.file === familyCaptureName(stem, kind, expectedScene) &&
    digestPattern.test(capture.sha256 ?? "") &&
    validClip(capture.clip) &&
    capture.clip.width <= width &&
    capture.clip.x + capture.clip.width <= width + 1
  );
}
export function validFamilyLayout(layout, width) {
  return (
    exactFields(layout, ["viewport", "document", "client", "card"]) &&
    layout.viewport === width &&
    natural(layout.document) &&
    layout.document <= width + 1 &&
    layout.document >= layout.client &&
    natural(layout.client) &&
    layout.client > 0 &&
    layout.client <= width &&
    Number.isFinite(layout.card) &&
    layout.card > 0 &&
    layout.card <= width
  );
}

// Only positively identified B1 descendants can be removed from native pools.
export function ownerSelector(item) {
  if (!validFamily(item.family, item.kind))
    throw new Error("Invalid owner identity.");
  const { engineKey, blockId, variant } = item.family;
  return `.learning-interactive[data-interactive-engine="${engineKey}"][data-interactive-version="1"][data-interactive-id="${blockId}"][data-interactive-variant="${variant}"] > astro-island > [data-f04-family-root="${engineKey}"][data-f04-family-id="${blockId}"]`;
}
export function nativeSelector(base, interactions = []) {
  const qualified = interactions.filter(
    (item) => item.kind === "DecisionTableBuilder",
  );
  if (!qualified.length) return base;
  return (
    base +
    ":not(:is(" +
    qualified.map((item) => ownerSelector(item) + " *").join(", ") +
    "))"
  );
}
export function componentKind(url) {
  return typeof url === "string"
    ? url.match(
        /\/(PartitionBoundaryExplorer|DecisionTableBuilder|StateTransitionSimulator|CodeCoverageVisualizer)\.[^/?#]+\.js(?:\?[^#]*)?$/u,
      )?.[1]
    : undefined;
}

// Recheck the exact registered runtime owner, not a broad class or an arbitrary marker.
export async function assertRuntimeFamilyOwners(body, interactions) {
  const required = familyDescriptors(undefined, interactions);
  const markerCount = await body.locator("[data-f04-family-root]").count();
  const cards = await body.locator("[data-interactive-engine]").count();
  if (markerCount !== required.length || cards !== required.length)
    throw new Error("Missing, duplicated or foreign F04 runtime owner.");
  for (const { item } of required) {
    const owner = body.locator(ownerSelector(item));
    if ((await owner.count()) !== 1)
      throw new Error("F04 runtime root does not match its admitted block.");
    const actual = await owner.evaluate((element) => ({
      url: element.parentElement?.getAttribute("component-url"),
      heading:
        element.parentElement?.parentElement?.getAttribute("aria-labelledby"),
      ordinal: [
        ...element
          .closest(".lesson-body")
          .querySelectorAll(".learning-interactive"),
      ].indexOf(element.parentElement?.parentElement),
      islandCount:
        element.parentElement?.parentElement?.querySelectorAll("astro-island")
          .length,
    }));
    if (
      componentKind(actual.url) !== item.kind ||
      actual.heading !== "learning-interaction-" + item.family.blockId ||
      actual.ordinal !== item.ordinal ||
      actual.islandCount !== 1
    )
      throw new Error(
        "F04 runtime owner does not match registered component and ordinal.",
      );
  }
}

export const b03Assets = Object.freeze({
  "b03-order": {
    compact: {
      sha256:
        "fdcd16a091659411fa9fe0369dad01b801f49c36a0989938353e56ead78d4359",
      width: 288,
      height: 490,
    },
    wide: {
      sha256:
        "4a49807ad8d04d93c5c1bec123289189b536df2d54d93693a136edc73910aed4",
      width: 900,
      height: 308,
    },
  },
  "draft-preview": {
    compact: {
      sha256:
        "311e549632158b142570a745ad174d9ff13faeeaaade2584076243c507a9e65c",
      width: 288,
      height: 203,
    },
    wide: {
      sha256:
        "b207b47d94a44eab6f8b2f1ea880163cbd66013786868389cb2d7e9436d0869d",
      width: 550,
      height: 192,
    },
  },
});
export const coverageAssets = Object.freeze({
  compact: {
    sha256: "75d3383d70a029867155045a33b81002be94cc1d4117f2228838781d139168f7",
    width: 288,
    height: 430,
  },
  wide: {
    sha256: "24ce119dd8d5262968b5ea0e92881b27595bd731d2c4a112136f058cebe9c591",
    width: 584,
    height: 226,
  },
});
export function validAsset(
  asset,
  expected,
  width,
  floor = 0,
  wideThreshold = 0,
) {
  if (
    !exactFields(asset, [
      "tier",
      "source",
      "sha256",
      "naturalWidth",
      "naturalHeight",
      "imageWidth",
      "containerWidth",
      "figureWidth",
    ]) ||
    !["compact", "wide"].includes(asset.tier) ||
    typeof asset.source !== "string" ||
    !/^\/[a-z0-9_./-]+\.svg(?:\?[a-z0-9._=-]+)?$/iu.test(asset.source)
  )
    return false;
  const target = expected[asset.tier];
  return (
    asset.sha256 === target.sha256 &&
    asset.naturalWidth === target.width &&
    asset.naturalHeight === target.height &&
    ["imageWidth", "containerWidth", "figureWidth"].every(
      (key) =>
        Number.isFinite(asset[key]) &&
        asset[key] > 0 &&
        asset[key] <= width + 1,
    ) &&
    asset.imageWidth <= asset.containerWidth + 1 &&
    asset.imageWidth <= asset.figureWidth + 1 &&
    (asset.tier !== "wide" || asset.containerWidth >= wideThreshold) &&
    (width !== 320 ||
      (asset.tier === "compact" &&
        ["imageWidth", "containerWidth", "figureWidth"].every(
          (key) => asset[key] >= floor,
        )))
  );
}

// Finite independent teaching oracles. Browser helpers must read the actual
// widget at every named transition; this table never supplies captured values.
export const pairKeys = [
  "pickup-yes",
  "pickup-no",
  "courier-yes",
  "courier-no",
  "other-yes",
  "other-no",
];
const ep = (selected) => ({
  selected: [...selected].sort((a, b) => a - b),
  coverage: [
    new Set(selected.map((n) => (n <= 0 ? "low" : n <= 10 ? "allow" : "high")))
      .size,
    3,
  ],
  groups: [
    selected.filter((n) => n <= 0).sort((a, b) => a - b),
    selected.filter((n) => n >= 1 && n <= 10).sort((a, b) => a - b),
    selected.filter((n) => n >= 11).sort((a, b) => a - b),
  ],
});
const pairs = (selected) => ({
  selected: pairKeys.filter((x) => selected.includes(x)),
  method: [new Set(selected.map((x) => x.split("-")[0])).size, 3],
  member: [new Set(selected.map((x) => x.split("-")[1])).size, 2],
  pair: [new Set(selected).size, 6],
  methodGroups: ["pickup", "courier", "other"].filter((key) =>
    selected.some((x) => x.startsWith(key + "-")),
  ),
  memberGroups: ["yes", "no"].filter((key) =>
    selected.some((x) => x.endsWith("-" + key)),
  ),
});
const bvaTargets = {
  "upper/two": [10, 11],
  "upper/three": [9, 10, 11, 12],
  "both/two": [0, 1, 10, 11],
  "both/three": [-1, 0, 1, 2, 9, 10, 11, 12],
};
const bva = (selected, tuple = "upper/two", confirmed = false) => {
  const required = bvaTargets[tuple];
  const s = [...selected].sort((a, b) => a - b);
  return {
    selected: s,
    tuple,
    result: confirmed
      ? {
          required,
          missing: required.filter((x) => !s.includes(x)),
          extra: s.filter((x) => !required.includes(x)),
          coverage: [
            required.filter((x) => s.includes(x)).length,
            required.length,
          ],
        }
      : null,
  };
};
const b02Cases = {
  "case-1": ["R1", "M", 0],
  "case-2": ["R3", "H", 0],
  "case-3": ["R4", "L", 30],
  "case-4": ["R2", "M", 0],
};
const b02 = (
  checked = [],
  canonical = false,
  reduced = false,
  selected = [],
  c2 = "absent",
) => {
  const ids = Object.keys(b02Cases).filter((x) => selected.includes(x));
  return {
    checked,
    canonical,
    reduced,
    full: reduced ? [new Set(ids.map((x) => b02Cases[x][0])).size, 4] : null,
    reducedCount: reduced
      ? [new Set(ids.map((x) => b02Cases[x][1])).size, 3]
      : null,
    rows: ids.map((x) => [x, ...b02Cases[x]]),
    fullIds: reduced
      ? ["R1", "R2", "R3", "R4"].filter((key) =>
          ids.some((x) => b02Cases[x][0] === key),
        )
      : null,
    reducedIds: reduced
      ? ["M", "H", "L"].filter((key) => ids.some((x) => b02Cases[x][1] === key))
      : null,
    c2,
  };
};
const row = (from, event) => {
  const target = { "P:pay": "D", "P:cancel": "X", "D:receive": "C" }[
    from + ":" + event
  ];
  return {
    from,
    event,
    to: target ?? from,
    outcome: target ? "accepted" : "rejected",
    cell: from + ":" + event,
    edge: target ? "edge-" + from + "-" + event : null,
  };
};
const stateCounts = (rows) => [
  [new Set(rows.flatMap(({ from, to }) => [from, to])).size, 4],
  [new Set(rows.map(({ edge }) => edge).filter(Boolean)).size, 3],
  [new Set(rows.map(({ cell }) => cell)).size, 12],
];
const stateItems = (rows) => {
  const states = ["P", "D", "C", "X"];
  const edges = ["edge-P-pay", "edge-P-cancel", "edge-D-receive"];
  const cells = states.flatMap((state) =>
    ["pay", "cancel", "receive"].map((event) => state + ":" + event),
  );
  const uniqueStates = new Set(rows.flatMap(({ from, to }) => [from, to]));
  const uniqueEdges = new Set(rows.map((x) => x.edge).filter(Boolean));
  const uniqueCells = new Set(rows.map((x) => x.cell));
  return [
    states.filter((x) => uniqueStates.has(x)),
    edges.filter((x) => uniqueEdges.has(x)),
    cells.filter((x) => uniqueCells.has(x)),
  ];
};
const b03 = (
  trace = [],
  mode = "single",
  suite = [],
  locked = false,
  draft = [],
) => ({
  mode,
  state: trace.at(-1)?.to ?? "P",
  trace,
  caseCounts: stateCounts(trace),
  caseItems: stateItems(trace),
  suiteCounts: mode === "suite" ? stateCounts(suite) : null,
  suiteItems: mode === "suite" ? stateItems(suite) : null,
  locked,
  draft,
});
const a1 = row("P", "pay"),
  a2 = row("D", "receive"),
  b = row("P", "cancel"),
  negative = row("P", "receive");
const codeRoutes = {
  T: {
    path: ["E1", "E2", "E4", "E5"],
    statements: ["S1", "S2", "S3"],
    missing: ["E3"],
    fee: 0,
  },
  F: {
    path: ["E1", "E3", "E5"],
    statements: ["S1", "S3"],
    missing: ["E2", "E4"],
    fee: 30,
  },
};
const code = (current = null, mode = "single", members = []) => {
  const r = current ? codeRoutes[current] : null;
  const statements = new Set(members.flatMap((x) => codeRoutes[x].statements));
  const edges = new Set(members.flatMap((x) => codeRoutes[x].path));
  return {
    mode,
    current: r
      ? {
          path: r.path,
          statements: r.statements,
          missing: r.missing,
          fee: r.fee,
        }
      : null,
    currentCounts: [
      [r?.statements.length ?? 0, 3],
      [r?.path.length ?? 0, 5],
    ],
    suiteCounts:
      mode === "compare"
        ? [
            [statements.size, 3],
            [edges.size, 5],
          ]
        : null,
    suiteItems:
      mode === "compare"
        ? [
            ["S1", "S2", "S3"].filter((x) => statements.has(x)),
            ["E1", "E2", "E3", "E4", "E5"].filter((x) => edges.has(x)),
          ]
        : null,
  };
};
export function expectedCheckpoints(variant) {
  const table = {
    ep: [
      ["default", ep([])],
      ["first", ep([5])],
      ["same-group", ep([5, 6])],
      ["high", ep([5, 6, 15])],
      ["low", ep([0, 5, 6, 15])],
      ["remove-nonlast", ep([0, 6, 15])],
      ["remove-last", ep([0, 15])],
      ["outside", ep([0, 15])],
      ["reset", ep([])],
    ],
    pairs: [
      ["default", pairs([])],
      ["sample", pairs(["pickup-yes", "courier-no", "other-yes"])],
      [
        "remaining",
        pairs(["pickup-yes", "courier-no", "other-yes", "courier-yes"]),
      ],
      ["removed", pairs(["courier-no", "other-yes", "courier-yes"])],
      ["full", pairs(pairKeys)],
      ["reset", pairs([])],
    ],
    bva: [
      ["default", bva([])],
      ["empty-confirm", bva([])],
      ["picked", bva([10, 11])],
      ["upper-two", bva([10, 11], "upper/two", true)],
      ["upper-three-pending", bva([10, 11], "upper/three")],
      ["upper-three", bva([10, 11], "upper/three", true)],
      ["both-two-pending", bva([10, 11], "both/two")],
      ["both-two", bva([10, 11], "both/two", true)],
      ["both-three-pending", bva([10, 11], "both/three")],
      ["both-three", bva([10, 11], "both/three", true)],
      ["extra", bva([5, 10, 11], "both/three", true)],
      ["revisit", bva([5, 10, 11], "upper/two", true)],
      ["remove-all", bva([], "upper/two", true)],
      ["reset", bva([])],
    ],
    b02: [
      ["default", b02()],
      ["classified", b02()],
      ["checked-one", b02(["1"])],
      ["duplicate-tuple", b02(["1", "2"])],
      ["invalidate-slot", b02(["1"])],
      ["checked-all", b02(["1", "2", "3", "4"], true)],
      ["invalidated", b02(["1", "2", "3"])],
      ["restored", b02(["1", "2", "3", "4"], true)],
      ["comparison-one", b02(["1", "2", "3", "4"], true)],
      ["comparison-two", b02(["1", "2", "3", "4"], true, true)],
      [
        "starter",
        b02(
          ["1", "2", "3", "4"],
          true,
          true,
          ["case-1", "case-2", "case-3"],
          "offer",
        ),
      ],
      [
        "repeated",
        b02(
          ["1", "2", "3", "4"],
          true,
          true,
          ["case-1", "case-2", "case-3"],
          "offer",
        ),
      ],
      [
        "c2",
        b02(
          ["1", "2", "3", "4"],
          true,
          true,
          ["case-1", "case-2", "case-3"],
          "answer",
        ),
      ],
      ["full", b02(["1", "2", "3", "4"], true, true, Object.keys(b02Cases))],
      [
        "different-three",
        b02(["1", "2", "3", "4"], true, true, ["case-2", "case-3", "case-4"]),
      ],
      ["clear-c", b02(["1", "2", "3", "4"], true, true)],
      ["reset", b02()],
    ],
    "b03-order": [
      ["default", b03()],
      ["suite", b03([], "suite")],
      ["partial", b03([], "suite", [], false, ["pay"])],
      ["valid", b03([a1], "suite", [a1], true)],
      ["case-a", b03([a1, a2], "suite", [a1, a2], true)],
      ["new-a", b03([], "suite", [a1, a2], true)],
      ["case-b", b03([b], "suite", [a1, a2, b], true)],
      ["new-b", b03([], "suite", [a1, a2, b], true)],
      ["rejected", b03([negative], "suite", [a1, a2, b, negative], true)],
      [
        "repeat",
        b03([negative, negative], "suite", [a1, a2, b, negative], true),
      ],
      ["reset", b03()],
    ],
    "shipping-fee-fragment-v1": [
      ["default", code()],
      ["partial", code()],
      ["single-t", code("T")],
      ["clear-single", code()],
      ["compare", code(null, "compare")],
      ["t", code("T", "compare", ["T"])],
      ["pending", code("T", "compare", ["T"])],
      ["t-f", code("F", "compare", ["T", "F"])],
      ["repeat-f", code("F", "compare", ["T", "F"])],
      ["clear-current", code(null, "compare", ["T", "F"])],
      ["guard-retains-compare", code(null, "compare", ["T", "F"])],
      ["reset", code()],
      ["compare-again", code(null, "compare")],
      ["f", code("F", "compare", ["F"])],
      ["f-t", code("T", "compare", ["F", "T"])],
      ["reset-again", code()],
    ],
  };
  return table[variant];
}
export const expectedDefault = (variant) =>
  expectedCheckpoints(variant)?.[0]?.[1];

function validPaper(paper, variant, canonical) {
  const min = {
    ep: 1,
    pairs: 1,
    bva: 6,
    b02: 6,
    "b03-order": canonical ? 4 : 0,
    "shipping-fee-fragment-v1": canonical ? 3 : 0,
  }[variant];
  return (
    exactFields(paper, ["textLength", "checks"]) &&
    Number.isSafeInteger(paper.textLength) &&
    paper.textLength >= 20 &&
    Array.isArray(paper.checks) &&
    paper.checks.every((check) => check && typeof check === "object") &&
    paper.checks.length >= min &&
    paper.checks.length <= 12 &&
    new Set(paper.checks.map((x) => x.name)).size === paper.checks.length &&
    paper.checks.every(
      (check) =>
        exactFields(check, ["name", "feedbackLength"]) &&
        typeof check.name === "string" &&
        check.name.trim().length >= 3 &&
        Number.isSafeInteger(check.feedbackLength) &&
        check.feedbackLength >= 8,
    )
  );
}
function validNotes(notes, variant) {
  const meaningful = (s) =>
    typeof s === "string" && s.trim().length >= 8 && s.length <= 4000;
  if (variant === "ep")
    return (
      exactFields(notes, ["outsideReason"]) &&
      meaningful(notes.outsideReason) &&
      /1[,.]5/u.test(notes.outsideReason) &&
      /(?:không|chưa|miền)/iu.test(notes.outsideReason)
    );
  if (variant === "b02")
    return (
      exactFields(notes, ["checkedReason", "comparisonReason"]) &&
      meaningful(notes.checkedReason) &&
      meaningful(notes.comparisonReason)
    );
  if (variant === "b03-order")
    return (
      exactFields(notes, ["validReason", "rejectedReason"]) &&
      meaningful(notes.validReason) &&
      meaningful(notes.rejectedReason) &&
      /(?:từ chối|không|bác bỏ)/iu.test(notes.rejectedReason)
    );
  if (variant === "shipping-fee-fragment-v1")
    return (
      exactFields(notes, ["guardReason"]) &&
      meaningful(notes.guardReason) &&
      /(?:xóa|xoá|giữ|bộ test|không)/iu.test(notes.guardReason)
    );
  return exactFields(notes, []);
}
function validAssets(assets, variant, width, canonical) {
  if (variant === "b03-order") {
    if (
      !exactFields(assets, [
        "live",
        "paper",
        "referencesLive",
        "referencesPaper",
      ])
    )
      return false;
    if (
      ![assets.live, assets.paper].every((a) =>
        validAsset(a, b03Assets["b03-order"], width, 272, 790),
      ) ||
      assets.live.tier !==
        (assets.live.containerWidth >= 790 ? "wide" : "compact")
    )
      return false;
    return [assets.referencesLive, assets.referencesPaper].every(
      (arr) =>
        Array.isArray(arr) &&
        arr.length === (canonical ? 2 : 0) &&
        arr.every((a, i) =>
          validAsset(
            a,
            b03Assets[i === 0 ? "b03-order" : "draft-preview"],
            width,
            272,
            i === 0 ? 790 : 550,
          ),
        ),
    );
  }
  if (variant === "shipping-fee-fragment-v1")
    return (
      exactFields(assets, ["live", "paper"]) &&
      validAsset(assets.live, coverageAssets, width, 240, 744) &&
      assets.live.tier ===
        (assets.live.containerWidth >= 744 ? "wide" : "compact") &&
      validAsset(assets.paper, coverageAssets, width, 240)
    );
  return assets === null;
}
export function validFamilyProof(
  proof,
  descriptor,
  rendered,
  width,
  stem,
  canonical,
) {
  if (
    !exactFields(proof, ["proofVersion", "identity", "observed", "captures"]) ||
    proof.proofVersion !== 1 ||
    !isDeepStrictEqual(
      proof.identity,
      familyIdentity(descriptor.item, descriptor.index, rendered),
    )
  )
    return false;
  const { kind, variant } = proof.identity;
  const { observed, captures } = proof;
  const scenes = sceneNames(kind, width);
  return (
    exactFields(observed, [
      "checkpoints",
      "paper",
      "layout",
      "assets",
      "notes",
      "reload",
    ]) &&
    isDeepStrictEqual(observed.checkpoints, expectedCheckpoints(variant)) &&
    isDeepStrictEqual(observed.reload, expectedDefault(variant)) &&
    validPaper(observed.paper, variant, canonical) &&
    validFamilyLayout(observed.layout, width) &&
    validAssets(observed.assets, variant, width, canonical) &&
    validNotes(observed.notes, variant) &&
    Array.isArray(captures) &&
    captures.every((capture) => capture && typeof capture === "object") &&
    captures.length === scenes.length &&
    new Set(captures.map((x) => x.file)).size === scenes.length &&
    captures.every((capture, i) =>
      validCapture(capture, scenes[i], stem, kind, width),
    )
  );
}
