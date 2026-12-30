import assert from "node:assert/strict";
import { test } from "node:test";
import {
  taskRecords,
  readReceipts,
} from "../scripts/content/lesson-quality/task-records.mjs";

const header =
  "| ID | Status | Type | Owner | Priority | Depends on / gates | Record / evidence |\n| --- | --- | --- | --- | --- | --- | --- |\n";
const row = (id, status, link = "tasks/active/" + id + ".md") =>
  "| " +
  id +
  " | " +
  status +
  " | Content | Mít | P1 | — | [record](" +
  link +
  ") |\n";
const path = (id) => "execution/tasks/active/" + id + ".md";
const record = (id, unit) =>
  "# " +
  id +
  " — Record\n\n```lesson-quality\n" +
  JSON.stringify({ unit }) +
  "\n```\n";
const ref = "a".repeat(40);
function reader(base, candidate, files, ancestor = true) {
  return {
    read: (sha, p) => {
      if (p === "execution/task-index.md")
        return header + (sha === "base" ? base : candidate);
      if (!Object.hasOwn(files, sha + ":" + p)) throw Error("missing record");
      return files[sha + ":" + p];
    },
    commit: (sha) => sha,
    isAncestor: () => ancestor,
  };
}

test("unchanged active task record is discovered in exact candidate without metadata diff", () => {
  const q = row("N02", "IN_REVIEW");
  const text = record("N02", "n02:vi");
  const r = reader(q, q, {
    ["base:" + path("N02")]: text,
    ["head:" + path("N02")]: text,
  });
  assert.equal(
    readReceipts(taskRecords(r, "base", "head"), ["n02:vi"]).get("n02:vi").path,
    path("N02"),
  );
});

test("explicit task is validated against canonical index; ambiguity is never silently resolved", () => {
  const q =
    row("A", "IN_REVIEW") + row("B", "IN_PROGRESS") + row("DRAFT", "DRAFT");
  const r = reader(q, q, {
    ["head:" + path("A")]: record("A", "same:vi"),
    ["head:" + path("B")]: record("B", "same:vi"),
  });
  assert.throws(
    () => readReceipts(taskRecords(r, "base", "head"), ["same:vi"]),
    /duplicate/u,
  );
  assert.equal(taskRecords(r, "base", "head", "A").length, 1);
  assert.throws(
    () => taskRecords(r, "base", "head", "DRAFT"),
    /not an eligible/u,
  );
  assert.throws(() => taskRecords(r, "base", "head", "missing"), /Unknown/u);
});

test("linked terminal compaction requires a current transition, exact task path and reachable revision", () => {
  const base =
    row("A", "IN_REVIEW") +
    row(
      "OLD",
      "INTEGRATED",
      "https://github.com/dnk22/tester-roadmap/blob/" + ref + "/" + path("OLD"),
    );
  const link =
    "https://github.com/dnk22/tester-roadmap/blob/" + ref + "/" + path("A");
  const current =
    row("A", "INTEGRATED", link) +
    row("OLD", "INTEGRATED", link.replace(path("A"), path("OLD")));
  const files = { [ref + ":" + path("A")]: record("A", "a:vi") };
  const r = reader(base, current, files);
  assert.deepEqual(
    taskRecords(r, "base", "head").map(({ taskId }) => taskId),
    ["A"],
  );
  assert.throws(
    () => taskRecords(reader(base, current, files, false), "base", "head"),
    /Unverifiable/u,
  );
  assert.throws(
    () =>
      taskRecords(
        reader(base, current.replace(path("A"), path("B")), files),
        "base",
        "head",
      ),
    /Unverifiable/u,
  );
});

test("record header and linked active path must match the queue identity", () => {
  const q = row("A", "IN_PROGRESS");
  assert.throws(
    () =>
      taskRecords(
        reader(q, q, { ["head:" + path("A")]: record("B", "a:vi") }),
        "base",
        "head",
      ),
    /identity mismatch/u,
  );
});

test("real git candidate product change finds byte-identical task record", async () => {
  const { execFileSync } = await import("node:child_process");
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } =
    await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const cwd = mkdtempSync(join(tmpdir(), "lesson-receipt-"));
  const git = (...args) =>
    execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  try {
    git("init", "--quiet");
    git("config", "user.email", "fixture@example.test");
    git("config", "user.name", "Fixture");
    mkdirSync(join(cwd, "execution/tasks/active"), { recursive: true });
    writeFileSync(
      join(cwd, "execution/task-index.md"),
      header + row("A", "IN_REVIEW"),
    );
    writeFileSync(join(cwd, path("A")), record("A", "a:vi"));
    writeFileSync(join(cwd, "product.txt"), "before");
    git("add", ".");
    git("commit", "-qm", "base");
    const base = git("rev-parse", "HEAD").trim();
    writeFileSync(join(cwd, "product.txt"), "candidate");
    git("add", "product.txt");
    git("commit", "-qm", "candidate");
    const candidate = git("rev-parse", "HEAD").trim();
    assert.equal(
      git(
        "diff",
        "--name-only",
        base,
        candidate,
        "--",
        "execution/tasks/active",
      ),
      "",
    );
    const r = {
      read: (sha, p) => git("show", sha + ":" + p),
      commit: (sha) => git("rev-parse", sha + "^{commit}").trim(),
      isAncestor: (a, b) => {
        try {
          git("merge-base", "--is-ancestor", a, b);
          return true;
        } catch {
          return false;
        }
      },
    };
    assert.equal(
      readReceipts(taskRecords(r, base, candidate), ["a:vi"]).get("a:vi").path,
      path("A"),
    );
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
