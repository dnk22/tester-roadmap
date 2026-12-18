import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../../", import.meta.url));
const upstream = "https://github.com/dnk22/tester-roadmap.git";

export function publicationGit(args, operation, remote = false, bytes = false) {
  try {
    const output = execFileSync(
      "git",
      [
        "-c",
        "core.fsmonitor=false",
        "-c",
        "core.untrackedCache=false",
        ...args,
      ],
      {
        // Public ref verification must not use a checkout's local URL rewrites.
        cwd: remote ? "/" : repo,
        maxBuffer: 8 * 1024 * 1024,
        stdio: ["ignore", "pipe", "pipe"],
        timeout: 20000,
        env: {
          PATH: process.env.PATH,
          GIT_CONFIG_GLOBAL: "/dev/null",
          GIT_CONFIG_NOSYSTEM: "1",
          GIT_NO_REPLACE_OBJECTS: "1",
          GIT_TERMINAL_PROMPT: "0",
        },
      },
    );
    return bytes ? output : output.toString("utf8").trim();
  } catch {
    throw new Error("Could not verify Git " + operation + ".");
  }
}

export function publicationSourceRevision(target, git = publicationGit) {
  const head = git(["rev-parse", "HEAD"], "checkout");
  if (!/^[a-f0-9]{40}$/u.test(head))
    throw new Error("Invalid checkout revision.");
  if (target === "dev" || target === "prod") {
    const expectedBranch = target === "dev" ? "dev" : "main";
    const label = target.toUpperCase();
    const branch = git(["branch", "--show-current"], "branch");
    if (
      (branch && branch !== expectedBranch) ||
      git(
        ["ls-files", "-v", "--", "question-bank", "website/src/content"],
        "tracked input flags",
      )
        .split("\n")
        .some((line) => /^[a-zS] /u.test(line)) ||
      git(
        [
          "status",
          "--porcelain",
          "--untracked-files=all",
          "--ignore-submodules=none",
        ],
        "working tree",
      ) ||
      git(
        [
          "ls-files",
          "--others",
          "--ignored",
          "--exclude-standard",
          "--",
          "question-bank",
          "website/src/content",
        ],
        "publication inputs",
      )
    )
      throw new Error(
        label +
          " publication requires a clean " +
          expectedBranch +
          " or detached checkout with tracked inputs only.",
      );
    const ref = "refs/heads/" + expectedBranch;
    const expected = head + "\t" + ref;
    if (
      git(
        ["ls-remote", "--exit-code", upstream, ref],
        "trusted " + expectedBranch + " HEAD",
        true,
      ) !== expected
    )
      throw new Error(
        label +
          " publication requires the latest merged tester-roadmap " +
          expectedBranch +
          " commit.",
      );
  }
  return head;
}
