import assert from "node:assert/strict";
import {
  cp,
  glob,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { readCanonicalSources } from "../scripts/content/canonical-input.mjs";
import { buildContentManifest } from "../src/features/content/manifest/contentManifest.ts";
import { createPracticeEngineRegistry } from "../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../src/features/practice/registry/representativePracticeEngines.ts";
import {
  readQuestionBank,
  readQuestionBankSource,
} from "../scripts/content/question-bank-source.mjs";

const website = fileURLToPath(new URL("../", import.meta.url));
const source = fileURLToPath(new URL("../../question-bank/", import.meta.url));
const first = "newbie/n01/01-computers-hardware-software.json";
const second = "newbie/n01/02-cpu-ram-storage.json";

async function fixture(t, copyContent = false) {
  const work = await mkdtemp(join(tmpdir(), "question-bank-source-"));
  t.after(() => rm(work, { recursive: true, force: true }));
  await cp(source, join(work, "question-bank"), { recursive: true });
  if (copyContent)
    await cp(join(website, "src/content"), join(work, "website/src/content"), {
      recursive: true,
    });
  else await symlink(website, join(work, "website"));
  return {
    read: () => readQuestionBank(join(work, "website")),
    bank: (file) => join(work, "question-bank", file),
    work,
  };
}

async function edit(path, mutate) {
  const rows = JSON.parse(await readFile(path, "utf8"));
  mutate(rows);
  await writeFile(path, JSON.stringify(rows));
}

test("discovers only canonical files and returns stable question ordering", async (t) => {
  const f = await fixture(t);
  await writeFile(join(f.work, "synthetic-fixture.json"), "{not even JSON}");
  const expected = await readQuestionBank(website);
  assert.ok(expected.length > 0);
  assert.deepEqual(await f.read(), expected);
  const ids = expected.map(({ id }) => id);
  assert.deepEqual(ids, ids.toSorted());
  assert.equal(new Set(ids).size, ids.length);
});

test("rejects global duplicates and cross-lesson rows", async (t) => {
  const f = await fixture(t);
  const [q] = JSON.parse(await readFile(f.bank(first), "utf8"));
  await edit(f.bank(second), (rows) => {
    rows[0].question.id = q.question.id;
  });
  await assert.rejects(f.read(), /Duplicate Question Bank ID/);
  await edit(f.bank(second), (rows) => {
    rows[0].question.lessonId = q.question.lessonId;
  });
  await assert.rejects(f.read(), /does not match its canonical lesson/);
});

test("rejects invalid answers, future translations and presentation overrides without logging authored data", async (t) => {
  const cases = [
    (row) => {
      row.question.correctAnswers = ["super-sensitive-text"];
    },
    (row) => {
      const { version, content, options, explanation } = row.question;
      row.question.translations = {
        en: {
          translatedFromVersion: version + 1,
          content,
          options,
          explanation,
          references: [],
        },
      };
    },
    (row) => {
      row.reviewedPresentation = true;
    },
  ];
  for (const mutate of cases) {
    const f = await fixture(t);
    await edit(f.bank(first), ([row]) => mutate(row));
    await assert.rejects(f.read(), (error) => {
      assert.match(
        error.message,
        /Invalid or empty Question Bank|cannot grant a presentation exception/,
      );
      assert.doesNotMatch(error.message, /super-sensitive-text/);
      return true;
    });
  }
});

test("rejects duplicate banks for one lesson and symlink files", async (t) => {
  const f = await fixture(t);
  const alias = f.bank("newbie/n01/99-computers-hardware-software.json");
  await cp(f.bank(first), alias);
  await assert.rejects(f.read(), /Multiple Question Banks/);
  await rm(alias);
  await symlink(f.bank(first), alias);
  await assert.rejects(f.read(), /symlinks/);
});

test("draft rows are authored and validated, including answers, identity and lesson links", async (t) => {
  const f = await fixture(t);
  await edit(f.bank(first), ([row]) => {
    row.question.status = "draft";
  });
  const authored = await f.read();
  const [row] = JSON.parse(await readFile(f.bank(first), "utf8"));
  assert.equal(
    authored.find(({ id }) => id === row.question.id)?.status,
    "draft",
  );
  for (const [change, error] of [
    [{ correctAnswers: ["missing-option"] }, /Invalid or empty Question Bank/u],
    [{ version: 0 }, /Invalid or empty Question Bank/u],
    [{ lessonId: "unknown-lesson" }, /does not match its canonical lesson/u],
    [
      { id: JSON.parse(await readFile(f.bank(second), "utf8"))[0].question.id },
      /Duplicate Question Bank ID/u,
    ],
  ]) {
    await edit(f.bank(first), ([item]) => {
      item.question = { ...row.question, ...change };
    });
    await assert.rejects(f.read(), error);
  }
});

test("authoring covers every module, while release contains exactly non-draft owners and their assessments", async () => {
  const revision = "b".repeat(40);
  const sources = await readCanonicalSources(join(website, "src"));
  const manifest = buildContentManifest(
    sources,
    revision,
    createPracticeEngineRegistry(representativePracticeEngines).resolve,
  );
  const owners = new Set();
  for (const kind of ["domain", "module", "lesson"]) {
    const expected = sources.content
      .filter(
        ({ data }) =>
          data.kind === kind && data.locale === "vi" && data.status !== "draft",
      )
      .map(({ data }) => data.id)
      .sort();
    assert.deepEqual(manifest[kind + "s"].map(({ id }) => id).sort(), expected);
    for (const id of expected) owners.add(id);
  }
  const key = (a) => a.purpose + ":" + (a.lessonId ?? a.moduleId);
  assert.deepEqual(
    manifest.assessments.map(key).sort(),
    sources.assessments
      .map(({ data }) => data)
      .filter((a) => owners.has(a.lessonId ?? a.moduleId))
      .map(key)
      .sort(),
  );
  assert.deepEqual(
    manifest.practices.map(({ id }) => id).sort(),
    sources.practices
      .filter(({ data }) => data.status !== "draft")
      .map(({ data }) => data.id)
      .sort(),
  );

  const expectedIds = [];
  for await (const path of glob("**/*.json", { cwd: source })) {
    const entries = JSON.parse(await readFile(join(source, path), "utf8"));
    expectedIds.push(...entries.map(({ question }) => question.id));
  }
  const bank = await readQuestionBank(website);
  assert.deepEqual(
    bank.map(({ id }) => id),
    expectedIds.sort(),
  );
  const input = await readQuestionBankSource(website, revision);
  assert.deepEqual(
    input.questions.map(({ id }) => id),
    expectedIds,
  );
  const publishedLessons = new Set(
    manifest.lessons
      .filter(({ status }) => status === "published")
      .map(({ id }) => id),
  );
  for (const q of bank) {
    if (q.status === "published") assert.ok(publishedLessons.has(q.lessonId));
    if (q.status === "archived") assert.ok(owners.has(q.lessonId));
  }
});

test("released or archived questions under a draft lesson are invalid, not silently skipped", async (t) => {
  const f = await fixture(t, true);
  const src = join(f.work, "website/src");
  const [row] = JSON.parse(await readFile(f.bank(first), "utf8"));
  const { content } = await readCanonicalSources(src);
  for (const { source: path, data } of content.filter(
    ({ data }) => data.id === row.question.lessonId,
  ))
    await writeFile(
      join(src, path),
      "---\n" + JSON.stringify({ ...data, status: "draft" }) + "\n---\n",
    );
  for (const status of ["published", "archived"]) {
    await edit(f.bank(first), ([item]) => {
      item.question.status = status;
    });
    await assert.rejects(
      f.read(),
      /Invalid Question Bank publication ancestry/u,
    );
  }
});
