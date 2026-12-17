import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { withCommittedQuestionBank } from "../scripts/content/question-bank-git-source.mjs";

test("DEV input bytes come from the pinned commit, never dirty or ignored worktree files", async () => {
  const root = await mkdtemp(join(tmpdir(), "testerlab-bank-git-test-"));
  const git = (args) => execFileSync("git", args, { cwd: root });
  const bank = "question-bank/test/mod/01-lesson.json";
  try {
    git(["init", "-q"]);
    await mkdir(join(root, "question-bank/test/mod"), { recursive: true });
    await mkdir(join(root, "website/src/content"), { recursive: true });
    await writeFile(join(root, bank), "exact committed bank");
    await writeFile(
      join(root, "website/src/content/scope.md"),
      "exact committed scope",
    );
    await writeFile(join(root, ".gitignore"), "**/ignored.json\n");
    git(["add", "."]);
    git([
      "-c",
      "user.name=Fixture",
      "-c",
      "user.email=fixture@example.invalid",
      "commit",
      "-qm",
      "fixture",
    ]);
    const head = git(["rev-parse", "HEAD"]).toString().trim();
    await writeFile(join(root, bank), "dirty candidate");
    await writeFile(
      join(root, "question-bank/test/mod/ignored.json"),
      "ignored candidate",
    );
    await withCommittedQuestionBank(head, git, async (website) => {
      assert.equal(
        await readFile(join(website, "..", bank), "utf8"),
        "exact committed bank",
      );
      assert.equal(
        await readFile(join(website, "src/content/scope.md"), "utf8"),
        "exact committed scope",
      );
      await assert.rejects(
        readFile(join(website, "../question-bank/test/mod/ignored.json")),
        { code: "ENOENT" },
      );
    });
    await symlink(
      "01-lesson.json",
      join(root, "question-bank/test/mod/02-alias.json"),
    );
    git(["add", "."]);
    git([
      "-c",
      "user.name=Fixture",
      "-c",
      "user.email=fixture@example.invalid",
      "commit",
      "-qm",
      "symlink",
    ]);
    await assert.rejects(
      withCommittedQuestionBank(
        git(["rev-parse", "HEAD"]).toString().trim(),
        git,
        () => {
          assert.fail("Unsafe inputs cannot reach the reader");
        },
      ),
      /regular tracked files/u,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
