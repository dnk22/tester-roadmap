import assert from "node:assert/strict";
import test from "node:test";
import {
  f01ViewportCases,
  resolveF01Candidate,
} from "./fixtures/lesson-quality/f01-preview.mjs";

const repo = "dnk22/tester-roadmap";
const branch = "content/f01-learning-experience-refinement";
const blob = "0d792544f8f83e772b7fca5bce5cd1fafadd1493";
const base = "a".repeat(40);
const head = "b".repeat(40);
const merge = "c".repeat(40);
const product = "2".repeat(64);
const env = {
  GITHUB_ACTIONS: "true",
  GITHUB_EVENT_NAME: "pull_request",
  GITHUB_REPOSITORY: repo,
  GITHUB_WORKFLOW: "Website CI",
  GITHUB_HEAD_REF: branch,
  GITHUB_BASE_REF: "dev",
  GITHUB_SHA: merge,
};

function payload() {
  return {
    repository: { full_name: repo },
    pull_request: {
      head: { ref: branch, sha: head, repo: { full_name: repo } },
      base: { ref: "dev", sha: base, repo: { full_name: repo } },
    },
  };
}

function reader(overrides = {}) {
  return {
    commit: (ref) => (ref === "HEAD" ? merge : ref),
    isAncestor: () => true,
    read: () => `- Approved revision: immutable blob \`${blob}\`;`,
    product: () => product,
    git: (command) => {
      if (command === "show") return `${base} ${head}\n`;
      if (command === "rev-parse") return blob + "\n";
      return "";
    },
    ...overrides,
  };
}

test("binds the same-repo Website CI PR to the exact dev test merge and approved product", () => {
  assert.deepEqual(resolveF01Candidate(env, payload(), reader()), {
    base,
    sourceHead: head,
    candidate: merge,
    product,
  });
});

test("ignores non-PR CI, unrelated branches, other workflow/target, and matching-name forks without Git reads", () => {
  assert.equal(resolveF01Candidate({}, null), null);
  for (const overrides of [
    { GITHUB_EVENT_NAME: "push" },
    { GITHUB_EVENT_NAME: "pull_request_target" },
    { GITHUB_WORKFLOW: "Database CI" },
    { GITHUB_REPOSITORY: "other/repo" },
  ])
    assert.equal(
      resolveF01Candidate({ ...env, ...overrides }, payload()),
      null,
    );
  const unrelated = payload();
  unrelated.pull_request.head.ref = "another";
  assert.equal(
    resolveF01Candidate({ ...env, GITHUB_HEAD_REF: "another" }, unrelated),
    null,
  );
  const fork = payload();
  fork.pull_request.head.repo.full_name = "other/tester-roadmap";
  assert.equal(resolveF01Candidate(env, fork), null);
  const main = payload();
  main.pull_request.base.ref = "main";
  assert.equal(
    resolveF01Candidate({ ...env, GITHUB_BASE_REF: "main" }, main),
    null,
  );
});

test("rejects eligible missing/inconsistent payload, non-SHA refs, unknown base, and wrong candidate ancestry", () => {
  assert.throws(() => resolveF01Candidate(env, null), /PR provenance/u);
  assert.throws(
    () => resolveF01Candidate({ ...env, GITHUB_BASE_REF: "main" }, payload()),
    /PR target/u,
  );
  const unresolved = payload();
  unresolved.pull_request.base.sha = "dev";
  assert.throws(() => resolveF01Candidate(env, unresolved), /B\/H\/T/u);
  assert.throws(
    () =>
      resolveF01Candidate(
        env,
        payload(),
        reader({
          commit: (ref) => {
            if (ref === base) throw new Error("unknown base");
            return ref;
          },
        }),
      ),
    /unknown base/u,
  );
  assert.throws(
    () =>
      resolveF01Candidate(env, payload(), reader({ isAncestor: () => false })),
    /ordered PR test merge/u,
  );
  assert.throws(
    () =>
      resolveF01Candidate({ ...env, GITHUB_SHA: head }, payload(), reader()),
    /ordered PR test merge/u,
  );
  const swapped = reader();
  const git = swapped.git;
  swapped.git = (command) =>
    command === "show" ? `${head} ${base}` : git(command);
  assert.throws(
    () => resolveF01Candidate(env, payload(), swapped),
    /ordered PR test merge/u,
  );
});

test("rejects stale spec/approval, product drift, and uncommitted product files", () => {
  assert.throws(
    () =>
      resolveF01Candidate(
        env,
        payload(),
        reader({ read: () => "not an approval" }),
      ),
    /record\/specification/u,
  );
  const specDrift = reader();
  const git = specDrift.git;
  specDrift.git = (command) => (command === "rev-parse" ? base : git(command));
  assert.throws(
    () => resolveF01Candidate(env, payload(), specDrift),
    /record\/specification/u,
  );
  assert.throws(
    () =>
      resolveF01Candidate(
        env,
        payload(),
        reader({
          product: (ref) => (ref === head ? "other" : product),
        }),
      ),
    /different product fingerprints/u,
  );
  const dirty = reader();
  dirty.git = (command) =>
    command === "ls-files" ? "website/src/extra" : git(command);
  assert.throws(
    () => resolveF01Candidate(env, payload(), dirty),
    /checkout is not exact/u,
  );
});

test("enumerates exact viewport/theme tuples used by all browser loops", () => {
  const observed = {};
  for (const [name, cases] of Object.entries(f01ViewportCases)) {
    observed[name] = [];
    for (const item of cases) {
      assert.ok(Array.isArray(item), `${name}: each case must be iterable`);
      assert.equal(item.length, 2, `${name}: expected [width, theme]`);
      const [width, theme] = item;
      assert.ok(
        Number.isInteger(width) && width > 0,
        `${name}: invalid viewport`,
      );
      assert.ok(
        theme === "light" || theme === "dark",
        `${name}: invalid theme`,
      );
      observed[name].push([width, theme]);
    }
  }
  assert.deepEqual(observed, {
    overview: [
      [1440, "light"],
      [390, "dark"],
    ],
    lesson: [
      [320, "light"],
      [768, "dark"],
      [1024, "light"],
    ],
    fallback: [
      [1440, "dark"],
      [390, "light"],
      [768, "dark"],
    ],
    journey: [[768, "dark"]],
  });
});
