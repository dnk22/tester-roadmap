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

export function publicationSourceRevision(target) {
  const head = publicationGit(["rev-parse", "HEAD"], "checkout");
  if (!/^[a-f0-9]{40}$/u.test(head))
    throw new Error("Invalid checkout revision.");
  if (target === "dev") {
    const branch = publicationGit(["branch", "--show-current"], "branch");
    if (
      (branch && branch !== "dev") ||
      publicationGit(
        ["ls-files", "-v", "--", "question-bank", "website/src/content"],
        "tracked input flags",
      )
        .split("\n")
        .some((line) => /^[a-zS] /u.test(line)) ||
      publicationGit(
        [
          "status",
          "--porcelain",
          "--untracked-files=all",
          "--ignore-submodules=none",
        ],
        "working tree",
      ) ||
      publicationGit(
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
        "DEV publication requires a clean dev or detached checkout with tracked inputs only.",
      );
    const expected = head + "\trefs/heads/dev";
    if (
      publicationGit(
        ["ls-remote", "--exit-code", upstream, "refs/heads/dev"],
        "trusted dev HEAD",
        true,
      ) !== expected
    )
      throw new Error(
        "DEV publication requires the latest merged tester-roadmap dev commit.",
      );
  }
  return head;
}
