import assert from "node:assert/strict";
import test from "node:test";
import {
  capturedLessonId,
  familyCaptureName,
  familyDescriptors,
  familyIdentity,
  expectedCheckpoints,
  expectedDefault,
  mandatoryWidths,
  nativeSelector,
  sceneNames,
  validFamilyProof,
} from "../scripts/content/lesson-quality/f04-family-contract.mjs";
import {
  inspectLesson,
  representationSelectors,
} from "../scripts/content/lesson-quality/inspect.mjs";
import {
  matchesArtifact,
  testedF04Route,
  verifyEvidenceFiles,
} from "../scripts/content/lesson-quality/artifact.mjs";
import {
  readLesson,
  selectUnits,
  sha256,
} from "../scripts/content/lesson-quality/scope.mjs";

const prefix = "foundation-f04-";
const route = "/learn/foundation/fixture/";
const srcRoot =
  "website/src/content/docs/learn/foundation/test-analysis-design-fundamentals/";
const identities = {
  "equivalence-partitioning": [
    [
      "PartitionBoundaryExplorer",
      "partition-boundary-explorer",
      "f04-03-b01-ep",
      "ep",
    ],
    [
      "PartitionBoundaryExplorer",
      "partition-boundary-explorer",
      "f04-03-each-choice",
      "pairs",
    ],
  ],
  "boundary-value-analysis": [
    [
      "PartitionBoundaryExplorer",
      "partition-boundary-explorer",
      "f04-04-b01-bva",
      "bva",
    ],
  ],
  "decision-table-testing": [
    [
      "DecisionTableBuilder",
      "decision-table-builder",
      "fulfillment-decision-table",
      "b02",
    ],
  ],
  "state-transition-testing": [
    [
      "StateTransitionSimulator",
      "state-transition-simulator",
      "f04-06-b03-order",
      "b03-order",
    ],
  ],
  "white-box-test-techniques": [
    [
      "CodeCoverageVisualizer",
      "code-coverage-visualizer",
      "f04-07-shipping-fee-coverage",
      "shipping-fee-fragment-v1",
    ],
  ],
};
const definition = ([kind, engineKey, blockId, variant], ordinal = 0) => ({
  kind,
  section: "Fixture",
  ordinal,
  revealBy: [],
  family: { engineKey, engineVersion: 1, blockId, variant },
});
const native = {
  kind: "details",
  section: "Fixture",
  ordinal: 0,
  revealBy: [],
};
test("native identity requires each exact ordered family profile before width derivation", () => {
  for (const [slug, tuples] of Object.entries(identities)) {
    const id = prefix + slug,
      own = tuples.map(definition);
    const interactions = [native, ...own, native];
    const descriptors = familyDescriptors(id, interactions);
    assert.deepEqual(
      descriptors.map((d) => d.index),
      own.map((_, i) => i + 1),
    );
    assert.deepEqual(
      mandatoryWidths(descriptors, "draft").map((w) => w[0]),
      slug === "white-box-test-techniques" ? [320, 768, 1024] : [320],
    );
    assert.throws(() => familyDescriptors(id, [native]));
    assert.throws(() => familyDescriptors(id, [...own, { ...own[0] }]));
    assert.throws(() => familyDescriptors(id, [...own.slice(1)]));
    assert.throws(() =>
      familyDescriptors(id, [
        { ...own[0], kind: "ScenarioChoice" },
        ...own.slice(1),
      ]),
    );
    assert.throws(() =>
      familyDescriptors(id, [
        { ...own[0], family: { ...own[0].family, variant: "foreign" } },
        ...own.slice(1),
      ]),
    );
    assert.throws(() =>
      familyDescriptors(id, [
        { ...own[0], family: { ...own[0].family, blockId: "other-block" } },
        ...own.slice(1),
      ]),
    );
    assert.throws(() =>
      familyDescriptors(id, [
        { ...own[0], family: { ...own[0].family, engineVersion: 2 } },
        ...own.slice(1),
      ]),
    );
  }
  const ep = identities["equivalence-partitioning"].map(definition);
  assert.throws(() =>
    familyDescriptors(prefix + "equivalence-partitioning", [ep[1], ep[0]]),
  );
  assert.throws(() =>
    familyDescriptors(prefix + "equivalence-partitioning", [native, ep[0]]),
  );
  assert.throws(() =>
    familyDescriptors(prefix + "equivalence-partitioning", [native, ep[1]]),
  );
  assert.deepEqual(familyDescriptors("historical-f02", [native]), []);
  assert.deepEqual(
    familyDescriptors(prefix + "equivalence-partitioning", [], "summary"),
    [],
  );
  assert.throws(() =>
    capturedLessonId(
      { key: prefix + "equivalence-partitioning:vi" },
      { locale: "en" },
    ),
  );
});

const table =
  "<table><thead><tr><th>Order state</th><th>Expected button</th></tr></thead><tbody><tr><td>Confirmed</td><td>Cancel order</td></tr></tbody></table>";
const disclosure = (name, attrs = "") =>
  `<details ${attrs}><summary>${name}</summary><p>Check the actual input before comparing the derived outcome.</p></details>`;
const image =
  '<img src="/real-model.svg" alt="Order states and actions" width="288" height="200">';
const flow =
  '<div class="lc-flow"><div>First operation</div><div>Second operation</div></div>';
const grid =
  '<div class="lc-concept-grid"><div class="lc-card-example">Accepted input</div><div class="lc-card-example">Rejected input</div></div>';
const diagram =
  '<svg role="img"><title>Order model</title><text>Current state</text></svg>';
const allNative = table + image + flow + grid + diagram;
const wrap = (body) =>
  `<article class="lesson-body learning-content" lang="vi">${body}</article>`;
const lesson = (slug, id = prefix + slug) =>
  readLesson(
    srcRoot + "_" + slug + ".mdx",
    `---\nkind: lesson\nid: ${id}\nlocale: vi\nversion: 1\nstatus: draft\nmoduleId: foundation-f04\n---\n\nFixture.`,
  );
function island(tuple, body) {
  const [kind, key, id, variant] = tuple;
  return `<section class="learning-interactive" lang="vi" aria-labelledby="learning-interaction-${id}"
data-interactive-engine="${key}" data-interactive-version="1" data-interactive-id="${id}" data-interactive-variant="${variant}"><h3 id="learning-interaction-${id}">Evaluate an actual model</h3><astro-island component-url="/_astro/${kind}.hash.js"><div data-f04-family-root="${key}" data-f04-family-id="${id}">${body}</div></astro-island></section>`;
}
const epMarkup =
  '<div data-f04-part="paper"><ul class="pbe-static-values"><li>-1</li><li>0</li><li>1</li><li>5</li><li>6</li><li>10</li><li>11</li><li>15</li></ul>' +
  disclosure(
    "Compare selected representatives",
    'data-f04-part="paper-check"',
  ) +
  "</div>";
const pairsMarkup =
  '<div data-f04-part="paper"><p>Select combinations on paper first.</p>' +
  disclosure("Compare the combination", 'data-f04-part="paper-check"') +
  "</div>" +
  '<table data-f04-part="pairs-table"><caption>Six possible input pairs</caption><thead><tr><th scope="col">Method</th><th scope="col">Yes</th><th scope="col">No</th></tr></thead><tbody>' +
  ["Pickup", "Courier", "Other"]
    .map(
      (name) =>
        `<tr><th scope="row">${name}</th><td>Write choice</td><td>Write choice</td></tr>`,
    )
    .join("") +
  "</tbody></table>";
test("actual inspector fails an approved route with zero or partial family widgets despite native action", () => {
  const slug = "equivalence-partitioning",
    [ep, pairs] = identities[slug];
  const E = island(ep, epMarkup),
    P = island(pairs, pairsMarkup);
  const inspect = (body) => inspectLesson(wrap(body), lesson(slug), route);
  const correct = inspect(
    table + E + P + table + disclosure("Check external example"),
  );
  assert.deepEqual(correct.issues, []);
  assert.deepEqual(
    correct.representations
      .filter((r) => r.kind === "table")
      .map((r) => r.ordinal),
    [0, 2],
  );
  for (const body of [
    table + disclosure("Other native action"),
    table + E + disclosure("Other action"),
    table + P + disclosure("Other action"),
    P + E,
    E + P + P,
    E + P.replace("f04-03-each-choice", "wrong-block"),
    E + P.replace("PartitionBoundaryExplorer.hash", "StepFlow.hash"),
    E + P.replace("</table>", "</table>" + table),
    E + P.replace('data-f04-part="paper"', 'data-f04-part="paper" hidden'),
  ])
    assert.ok(inspect(body).issues.length > 0);
  assert.ok(
    inspectLesson(wrap(E + P), lesson(slug, "foreign-id"), route).issues.some(
      (x) => x.includes("source lesson ID"),
    ),
  );
});
test("B1 raw ownership removes every qualified descendant, retaining external native sentinels", () => {
  assert.deepEqual(Object.keys(representationSelectors), [
    "table",
    "image",
    "diagram",
    "flow",
    "comparison-cards",
  ]);
  const tuple = identities["decision-table-testing"][0];
  const paper =
    '<div data-f04-part="paper"><p>Write the input choices and compare the table.</p>' +
    allNative +
    disclosure("Read the full table", 'data-f04-part="paper-a-reveal"') +
    disclosure("Read the reduced table", 'data-f04-part="paper-b-reveal"') +
    "</div>" +
    disclosure(
      "Read the allowed pair",
      'data-f04-part="independent-example" data-f04-key="one"',
    ) +
    disclosure(
      "Read stock rules",
      'data-f04-part="independent-example" data-f04-key="stock"',
    ) +
    disclosure("Read the scenarios", 'data-f04-part="paper-c1-reveal"') +
    disclosure("Read the additional case", 'data-f04-part="paper-c2-reveal"');
  const fixture =
    allNative +
    disclosure("Before Builder") +
    island(tuple, paper) +
    `<details><summary>After Builder</summary><p>Read the external model.</p>${allNative}</details>`;
  const result = inspectLesson(
    wrap(fixture),
    lesson("decision-table-testing"),
    route,
  );
  assert.deepEqual(result.issues, []);
  for (const kind of Object.keys(representationSelectors)) {
    assert.deepEqual(
      result.representations
        .filter((x) => x.kind === kind)
        .map((x) => x.ordinal),
      [0, 1],
    );
    assert.match(
      nativeSelector(representationSelectors[kind], result.interactions),
      /decision-table-builder/u,
    );
  }
  assert.deepEqual(
    result.interactions
      .filter((x) => x.kind === "details")
      .map((x) => x.ordinal),
    [0, 1],
  );
  const forged = inspectLesson(
    wrap(
      fixture +
        '<div data-f04-family-root="decision-table-builder">' +
        grid +
        "</div>",
    ),
    lesson("decision-table-testing"),
    route,
  );
  assert.ok(forged.issues.some((x) => x.includes("ownership")));
});

const readFrom = (a, b) => ({
  changed: () =>
    [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(
      (key) => a[key] !== b[key],
    ),
  paths: (ref, ...paths) =>
    Object.keys(ref === "old" ? a : b).filter(
      (path) => !paths.length || paths.some((dir) => path.startsWith(dir)),
    ),
  read: (ref, key) => (ref === "old" ? a : b)[key],
});
const f07 = srcRoot + "_white-box-test-techniques.mdx";
const component =
  'import F04InteractiveBlock from "../../../../../features/learning/interactive/F04InteractiveBlock.astro";';
const block =
  '<F04InteractiveBlock locale="vi" definition={{ id: "f04-07-shipping-fee-coverage", engineKey: "code-coverage-visualizer", engineVersion: 1, config: { title: "Read the example", fixture: "shipping-fee-fragment-v1" } }} />';
const f07Source = (body) =>
  `---\nkind: lesson\nid: foundation-f04-white-box-test-techniques\nlocale: vi\nversion: 1\nstatus: draft\nmoduleId: foundation-f04\n---\n\n${body}\n`;
const assetRoot = "website/src/assets/learning/foundation/f04/";
test("both exact React-only CFG assets bind through real admitted MDX, not arbitrary or unused imports", () => {
  for (const tier of ["compact", "wide"]) {
    const asset = assetRoot + "f04-07-cfg-" + tier + ".vi.svg";
    const data = {
      [f07]: f07Source(component + "\n\n" + block),
      [asset]: "old",
    };
    const units = selectUnits(
      readFrom(data, { ...data, [asset]: "new" }),
      "old",
      "new",
    );
    assert.deepEqual(
      units.map((u) => u.lesson.id),
      [prefix + "white-box-test-techniques"],
    );
    for (const invalid of [
      component + "\n\nText only.",
      component +
        "\n\n" +
        block.replace("shipping-fee-fragment-v1", "foreign-fixture"),
      component +
        "\n\n" +
        block.replace("engineVersion: 1", "engineVersion: 2"),
      component + "\n\n```mdx\n" + block + "\n```",
      component.replace("F04InteractiveBlock.astro", "UnknownBlock.astro") +
        "\n\n" +
        block,
      component.replace("F04InteractiveBlock.astro", "InteractiveBlock.astro") +
        "\n\n" +
        block,
    ]) {
      const other = { ...data, [f07]: f07Source(invalid) };
      assert.deepEqual(
        selectUnits(
          readFrom(other, { ...other, [asset]: "new" }),
          "old",
          "new",
        ),
        [],
      );
    }
    assert.deepEqual(
      selectUnits(
        readFrom(data, { ...data, [assetRoot + "unrelated.svg"]: "new" }),
        "old",
        "new",
      ),
      [],
    );
  }
});

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=",
  "base64",
);
const pngSha = sha256(png);
const svgFixture = () => ({
  sha256: pngSha,
  clip: { x: 0, y: 0, width: 1, height: 1 },
});
function syntheticArtifact() {
  const id = prefix + "equivalence-partitioning";
  const unit = {
    key: id + ":vi",
    mode: "lesson",
    lesson: lesson("equivalence-partitioning"),
  };
  const interactions = identities["equivalence-partitioning"].map(definition);
  const rendered = {
    route,
    sha256: sha256("synthetic fixture"),
    locale: "vi",
    shellLocale: "vi",
    interactions,
    browser: [],
  };
  const descriptors = familyDescriptors(id, interactions);
  const routePrefix = unit.key.replace(":", "-") + "-0";
  const makeProof = (d, width, theme) => {
    const stem =
      routePrefix + "-" + width + "-" + theme + "-interaction-" + d.index;
    const variant = d.item.family.variant;
    return {
      proofVersion: 1,
      identity: familyIdentity(d.item, d.index, rendered),
      observed: {
        checkpoints: expectedCheckpoints(variant),
        reload: expectedDefault(variant),
        paper: {
          textLength: 30,
          checks: [{ name: "Actual worked check", feedbackLength: 18 }],
        },
        layout: {
          viewport: width,
          document: width,
          client: width,
          card: width - 32,
        },
        assets: null,
        notes:
          variant === "ep"
            ? { outsideReason: "1,5 chưa nằm trong miền đã nêu." }
            : {},
      },
      captures: sceneNames(d.item.kind, width).map((scene) => ({
        scene,
        file: familyCaptureName(stem, d.item.kind, scene),
        ...svgFixture(),
      })),
    };
  };
  for (const [width, height, theme] of [
    [1440, 900, "light"],
    [390, 844, "dark"],
  ]) {
    rendered.browser.push({
      width,
      height,
      theme,
      shellLocale: "vi",
      outcome: "PASS",
      fullPage: {
        file: routePrefix + "-" + width + "-" + theme + ".png",
        sha256: pngSha,
      },
      interactions: descriptors.map((d) => {
        const f04Proof = makeProof(d, width, theme);
        return {
          kind: d.item.kind,
          section: d.item.section,
          result: "PASS",
          capture: f04Proof.captures[0],
          f04Proof,
        };
      }),
    });
  }
  rendered.f04Widths = [
    {
      width: 320,
      height: 844,
      theme: "dark",
      shellLocale: "vi",
      outcome: "PASS",
      reflow: {
        viewport: 320,
        document: 320,
        lesson: {
          left: 16,
          right: 304,
          width: 288,
          clientWidth: 288,
          scrollWidth: 288,
        },
        figures: [],
      },
      interactions: descriptors.map((d) => ({
        index: d.index,
        kind: d.item.kind,
        f04Proof: makeProof(d, 320, "dark"),
      })),
    },
  ];
  const candidate = "a".repeat(40),
    product = "b".repeat(64);
  const manifest = {
    sourceHead: candidate,
    product,
    units: [
      {
        key: unit.key,
        mode: unit.mode,
        source: unit.lesson.digest,
        summary: null,
        rendered: [structuredClone(rendered)],
      },
    ],
  };
  return { unit, rendered, routePrefix, candidate, product, manifest };
}
test("family receipt fixture requires semantic, exact named and byte-verified regular and mandatory 320 proof even without Overview", () => {
  const { unit, rendered, candidate, product, manifest, routePrefix } =
    syntheticArtifact();
  const read = () => png;
  const accept = (m, current = rendered) =>
    matchesArtifact(verifyEvidenceFiles(m, read), unit, product, [current], {
      candidate,
    });
  assert.ok(accept(manifest));
  for (const change of [
    (r) => delete r.f04Widths,
    (r) => r.f04Widths[0].interactions.pop(),
    (r) => r.f04Widths[0].interactions.reverse(),
    (r) => (r.interactions = []),
    (r) => r.interactions.pop(),
    (r) => {
      r.browser[0].interactions[0].f04Proof.observed.checkpoints[2][1].coverage =
        [3, 3];
    },
    (r) => {
      r.browser[0].interactions[0].f04Proof.identity.blockId = "foreign";
    },
    (r) => {
      r.browser[0].interactions[0].f04Proof.observed.reload = null;
    },
    (r) => {
      r.browser[0].interactions[0].f04Proof.captures[0].file =
        r.browser[0].interactions[1].f04Proof.captures[0].file;
    },
    (r) => {
      r.browser[0].interactions[0].f04Proof.captures[0].clip.width = 2;
    },
  ]) {
    const altered = structuredClone(manifest);
    change(altered.units[0].rendered[0]);
    assert.equal(accept(altered), false);
  }
  const empty = structuredClone(rendered);
  empty.interactions = [];
  assert.equal(accept(manifest, empty), false);
  const wrongBytes = verifyEvidenceFiles(manifest, () =>
    Buffer.from("not a png"),
  );
  assert.equal(
    testedF04Route(
      wrongBytes,
      unit,
      rendered,
      wrongBytes.units[0].rendered[0],
      routePrefix,
    ),
    false,
  );
});
test("a legacy unclipped alias cannot re-admit an invalid required family clip", () => {
  const { manifest } = syntheticArtifact();
  const state = manifest.units[0].rendered[0].browser[0];
  const claimed = state.interactions[0].f04Proof.captures[0];
  claimed.clip.width = 2;
  state.interactions[0].capture = {
    file: claimed.file,
    sha256: claimed.sha256,
  };
  const evidence = verifyEvidenceFiles(manifest, () => png);
  assert.equal(Object.hasOwn(evidence.verifiedFiles, claimed.file), false);
});
