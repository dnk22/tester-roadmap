import assert from "node:assert/strict";
import {
  cp,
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
import { readQuestionBank } from "../scripts/content/question-bank-source.mjs";

const website = fileURLToPath(new URL("../", import.meta.url));
const source = fileURLToPath(new URL("../../question-bank/", import.meta.url));
const first = "newbie/n01/01-computers-hardware-software.json";
const second = "newbie/n01/02-cpu-ram-storage.json";

async function fixture(t) {
  const work = await mkdtemp(join(tmpdir(), "question-bank-source-"));
  t.after(() => rm(work, { recursive: true, force: true }));
  await cp(source, join(work, "question-bank"), { recursive: true });
  await symlink(website, join(work, "website"));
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
