import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

// Reading blobs, not the working files, binds the consumed bank AND its
// curriculum metadata to the approved revision, even if the worktree moves.
export async function withCommittedQuestionBank(revision, gitBytes, read) {
  if (!/^[a-f0-9]{40}$/u.test(revision))
    throw new Error("Invalid canonical Git revision.");
  const paths = ["question-bank", "website/src/content"];
  const entries = gitBytes([
    "ls-tree",
    "--full-tree",
    "-r",
    "-z",
    revision,
    "--",
    ...paths,
  ])
    .toString("utf8")
    .split("\0")
    .filter(Boolean);
  if (!entries.length || entries.length > 3000)
    throw new Error("Invalid canonical Git input tree.");
  const root = await mkdtemp(join(tmpdir(), "testerlab-committed-bank-"));
  let size = 0;
  try {
    for (const row of entries) {
      const match =
        /^100644 blob ([a-f0-9]{40})\t((?:question-bank|website\/src\/content)\/[^\0]+)$/u.exec(
          row,
        );
      if (
        !match ||
        match[2]
          .split("/")
          .some((part) => !part || part === "." || part === "..")
      )
        throw new Error("Canonical Git inputs must be regular tracked files.");
      const file = join(root, match[2]);
      const bytes = gitBytes(["cat-file", "blob", match[1]]);
      size += bytes.length;
      if (size > 64 * 1024 * 1024)
        throw new Error("Canonical Git inputs exceed the checkout limit.");
      await mkdir(dirname(file), { recursive: true, mode: 0o700 });
      await writeFile(file, bytes, { mode: 0o600, flag: "wx" });
    }
    return await read(join(root, "website"));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
