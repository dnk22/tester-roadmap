import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { constants } from "node:fs";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { resolve, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

export async function createStaticFixture(prefix) {
  const website = fileURLToPath(new URL("../../", import.meta.url));
  const sourceRevision = execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: website,
    encoding: "utf8",
  }).trim();
  const scratch = join(website, "test-results");
  await mkdir(scratch, { recursive: true });
  const temp = await mkdtemp(join(scratch, prefix + "-"));
  const env = {
    PATH: process.env.PATH,
    HOME: temp,
    ASTRO_TELEMETRY_DISABLED: "1",
    VERCEL_GIT_COMMIT_SHA: sourceRevision,
  };
  for (const key of ["XDG_CACHE_HOME", "XDG_CONFIG_HOME", "XDG_DATA_HOME"])
    if (process.env[key]) env[key] = process.env[key];

  async function checkout(name, { authoredContent = true } = {}) {
    const root = join(temp, name);
    await mkdir(root);
    for (const entry of [
      "src",
      "public",
      "scripts",
      "astro.config.mjs",
      "tsconfig.json",
      "package.json",
    ])
      await cp(join(website, entry), join(root, entry), {
        recursive: true,
        filter: (file) => {
          if (authoredContent) return true;
          const path = relative(website, file).split(sep).join("/");
          return (
            !/^src\/content\/docs\/learn\/(?:.*\/)?_[^/]+\.(?:md|mdx)$/u.test(
              path,
            ) &&
            !/^src\/content\/(?:assessments|practices)\/.*\.json$/u.test(path)
          );
        },
      });
    await cp(join(website, "node_modules"), join(root, "node_modules"), {
      recursive: true,
      verbatimSymlinks: true,
      mode: constants.COPYFILE_FICLONE,
      filter: (file) => !/(?:^|\/)(?:\.cache|\.astro)(?:\/|$)/u.test(file),
    });
    return root;
  }

  function build(root, expectFailure) {
    const status = spawnSync(
      process.execPath,
      [resolve(root, "node_modules/astro/bin/astro.mjs"), "build"],
      {
        cwd: root,
        env,
        encoding: "utf8",
        timeout: 50000,
        maxBuffer: 2 * 1024 * 1024,
      },
    );
    const logs = status.stdout + "\n" + status.stderr;
    if (expectFailure) {
      assert.notEqual(
        status.status,
        0,
        "Invalid inputs must fail native build",
      );
      assert.match(logs, expectFailure);
    } else {
      assert.equal(status.status, 0, logs);
      assert.match(logs, /Validated \d+ local links and images/u);
      return logs.match(/Canonical manifest digest ([a-f0-9]{64})/u)?.[1];
    }
  }

  async function openServer(root, command) {
    const socket = createServer();
    await new Promise((success, failure) =>
      socket.once("error", failure).listen(0, "127.0.0.1", success),
    );
    const port = socket.address().port;
    await new Promise((success) => socket.close(success));
    const url = "http://127.0.0.1:" + port;
    const server = spawn(
      process.execPath,
      [
        resolve(root, "node_modules/astro/bin/astro.mjs"),
        command,
        ...(command === "dev" ? ["--ignore-lock"] : []),
        "--host",
        "127.0.0.1",
        "--port",
        String(port),
      ],
      { cwd: root, env, stdio: "ignore" },
    );
    const attempts = command === "dev" ? 150 : 40;
    for (let retry = 0; retry < attempts; retry++) {
      try {
        if ((await fetch(url + "/")).ok) return { url, server };
      } catch {}
      if (server.exitCode !== null) break;
      await delay(200);
    }
    server.kill();
    throw new Error("Disposable canonical " + command + " did not start.");
  }

  return {
    checkout,
    build,
    openPreview: (root) => openServer(root, "preview"),
    openDev: (root) => openServer(root, "dev"),
    sourceRevision,
    env,
    dispose: () => rm(temp, { recursive: true, force: true }),
  };
}

// Contract-isolation tests inject their own controlled browser port.
// Do not call this from the native Auth/PostgREST acceptance suite.
export async function isolateInjectedBrowserPort(root) {
  assert.match(
    root,
    /\/test-results\/(?:quiz|practice)-integration-[^/]+\/site$/u,
  );
  const shell = join(root, "src/components/layout/ShellFrame.astro");
  const source = await readFile(shell, "utf8");
  const startup = "  void initializeTargetRuntimeUi();";
  assert.equal(source.split(startup).length, 2);
  await writeFile(shell, source.replace(startup, ""));
}
