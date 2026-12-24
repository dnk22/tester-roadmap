import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createWriteStream } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { sha256 } from "./scope.mjs";

const API = "https://api.github.com";
const MAX_ARCHIVE_BYTES = 64 * 1024 ** 2;
const PATH =
  /^\/dnk22\/tester-roadmap\/actions\/runs\/(\d+)\/artifacts\/(\d+)\/?$/u;

export function artifactIdentity(value) {
  if (typeof value !== "string" || !value) return null;
  try {
    const url = new URL(value);
    const path = url.pathname.match(PATH);
    if (
      url.origin !== "https://github.com" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      !path
    )
      return null;
    return {
      runId: Number(path[1]),
      artifactId: Number(path[2]),
    };
  } catch {
    return null;
  }
}

function byteLimit(max, hash) {
  let bytes = 0;
  return new Transform({
    transform(chunk, _encoding, done) {
      bytes += chunk.length;
      hash.update(chunk);
      done(
        bytes > max
          ? new Error("Evidence archive exceeds the allowed size.")
          : null,
        chunk,
      );
    },
  });
}

export function verifyEvidenceFiles(manifest, read) {
  const confirmed = {};
  function verify(item, expected) {
    if (
      !item ||
      !/^[a-z0-9._-]+\.(?:png|pdf)$/u.test(item.file) ||
      !item.file.endsWith("." + expected) ||
      !/^[a-f0-9]{64}$/u.test(item.sha256 ?? "")
    )
      return;
    if (confirmed[item.file] === item.sha256) return;
    try {
      const bytes = read(item.file);
      const signature = expected === "png" ? "89504e470d0a1a0a" : "255044462d";
      if (
        bytes.subarray(0, signature.length / 2).toString("hex") === signature &&
        sha256(bytes) === item.sha256
      )
        confirmed[item.file] = item.sha256;
    } catch {
      /* A missing, oversized, or malformed entry cannot prove capture. */
    }
  }
  for (const unit of manifest.units) {
    verify(unit.pdf, "pdf");
    for (const { browser, preview320 } of unit.rendered) {
      for (const state of browser ?? []) {
        verify(state.fullPage, "png");
        for (const interaction of state.interactions ?? [])
          verify(interaction.capture, "png");
      }
      verify(preview320?.keyboard?.focusCapture, "png");
      verify(preview320?.keyboard?.revealedCapture, "png");
    }
  }
  for (const overview of manifest.overviews ?? [])
    for (const state of overview.browser) verify(state.fullPage, "png");
  // Overwrite any untrusted claim in the ZIP manifest itself.
  return { ...manifest, verifiedFiles: confirmed };
}

export function artifactReader(token, fetcher = fetch) {
  const cache = new Map();
  async function api(path, redirect = "error") {
    assert.ok(token, "Authorized Website CI artifact access is missing.");
    const response = await fetcher(API + path, {
      redirect,
      headers: {
        accept: "application/vnd.github+json",
        authorization: "Bearer " + token,
      },
      signal: AbortSignal.timeout(20000),
    });
    assert.ok(
      response.ok || (redirect === "manual" && response.status === 302),
      "GitHub evidence API returned " + response.status,
    );
    return response;
  }
  async function retrieve({ runId, artifactId }) {
    const actions = "/repos/dnk22/tester-roadmap/actions";
    const artifact = await (
      await api(`${actions}/artifacts/${artifactId}`)
    ).json();
    assert.equal(artifact.id, artifactId);
    assert.equal(artifact.expired, false);
    assert.equal(artifact.workflow_run?.id, runId);
    assert.match(artifact.name, /^lesson-quality-\d+$/u);
    assert.ok(
      Number.isInteger(artifact.size_in_bytes) &&
        artifact.size_in_bytes > 0 &&
        artifact.size_in_bytes <= MAX_ARCHIVE_BYTES,
      "Invalid evidence archive size.",
    );

    const run = await (await api(`${actions}/runs/${runId}`)).json();
    assert.equal(run.id, runId);
    assert.equal(run.path, ".github/workflows/website-ci.yml");
    assert.equal(run.status, "completed");
    assert.equal(run.head_sha, artifact.workflow_run.head_sha);

    const redirect = await api(
      `${actions}/artifacts/${artifactId}/zip`,
      "manual",
    );
    assert.equal(redirect.status, 302, "Missing private download redirect.");
    const location = new URL(redirect.headers.get("location"));
    assert.equal(location.protocol, "https:");
    assert.ok(!location.username && !location.password);
    // The GitHub bearer is never forwarded to the signed archive URL.
    const archive = await fetcher(location, {
      redirect: "error",
      signal: AbortSignal.timeout(35000),
    });
    assert.ok(
      archive.ok && archive.body,
      "Evidence archive could not be read.",
    );
    const temp = await mkdtemp(join(tmpdir(), "cp-quality-artifact-"));
    try {
      const file = join(temp, "evidence.zip");
      const digest = createHash("sha256");
      await pipeline(
        Readable.fromWeb(archive.body),
        byteLimit(MAX_ARCHIVE_BYTES, digest),
        createWriteStream(file, { flags: "wx" }),
      );
      assert.equal(
        artifact.digest,
        "sha256:" + digest.digest("hex"),
        "Evidence archive digest mismatch.",
      );
      const raw = execFileSync("unzip", ["-p", file, "lesson-quality.json"], {
        encoding: "utf8",
        timeout: 5000,
        maxBuffer: 4 * 1024 ** 2,
      });
      const manifest = JSON.parse(raw);
      assert.equal(
        manifest.sourceHead,
        run.head_sha,
        "Evidence manifest does not bind to the Website CI run's source head.",
      );
      const files = execFileSync("unzip", ["-Z1", file], {
        encoding: "utf8",
        timeout: 5000,
        maxBuffer: 1024 ** 2,
      })
        .trim()
        .split("\n");
      return verifyEvidenceFiles(manifest, (name) => {
        assert.equal(files.filter((entry) => entry === name).length, 1);
        return execFileSync("unzip", ["-p", file, name], {
          timeout: 5000,
          maxBuffer: 8 * 1024 ** 2,
        });
      });
    } finally {
      await rm(temp, { recursive: true, force: true });
    }
  }
  return (identity) => {
    const key = JSON.stringify(identity);
    if (!cache.has(key)) cache.set(key, retrieve(identity));
    return cache.get(key);
  };
}

export function matchesArtifact(manifest, unit, product, render, receipt) {
  if (manifest.sourceHead !== receipt.candidate || manifest.product !== product)
    return false;
  const item = manifest.units?.find((entry) => entry.key === unit.key);
  const present = (proof, expected) =>
    proof &&
    typeof proof.file === "string" &&
    /^[a-z0-9._-]+\.(?:png|pdf)$/u.test(proof.file) &&
    proof.file.endsWith("." + expected) &&
    typeof proof.sha256 === "string" &&
    /^[a-f0-9]{64}$/u.test(proof.sha256) &&
    Object.hasOwn(manifest.verifiedFiles ?? {}, proof.file) &&
    manifest.verifiedFiles[proof.file] === proof.sha256;
  function tested(evidence, interactions) {
    if (evidence.browser?.length !== 2) return false;
    return [
      [1440, 900, "light"],
      [390, 844, "dark"],
    ].every(([width, height, theme]) =>
      evidence.browser.some((state) => {
        if (
          state.width !== width ||
          state.height !== height ||
          state.theme !== theme ||
          state.outcome !== "PASS"
        )
          return false;
        return (
          present(state.fullPage, "png") &&
          state.interactions?.length === interactions.length &&
          interactions.every((expected, index) => {
            const observed = state.interactions[index];
            return (
              observed.kind === expected.kind &&
              observed.section === expected.section &&
              observed.result === "PASS" &&
              present(observed.capture, "png")
            );
          })
        );
      }),
    );
  }
  if (
    item?.mode !== unit.mode ||
    item.source !== unit.lesson.digest ||
    item.summary !== (unit.summary?.digest ?? null) ||
    item.rendered.length !== render.length
  )
    return false;
  if (unit.summary) {
    if (item.pdf?.result !== "DOWNLOADED") return false;
    if (!present(item.pdf, "pdf") || item.pdf.sha256 !== receipt.pdf?.sha256)
      return false;
  }
  return render.every(({ route, sha256: digest, interactions, preview320 }) =>
    item.rendered.some(
      (evidence) =>
        evidence.route === route &&
        evidence.sha256 === digest &&
        (!unit.summary ||
          evidence.pdf?.resourceSha256 === item.pdf.resourceSha256) &&
        tested(evidence, interactions ?? []) &&
        (!preview320 || testedPreview(route, evidence.preview320, preview320)),
    ),
  );

  function testedPreview(route, evidence, expected) {
    if (
      expected.outcome !== "PASS" ||
      evidence?.outcome !== "PASS" ||
      evidence.width !== 320 ||
      evidence.height !== expected.height ||
      evidence.theme !== expected.theme
    )
      return false;
    const { keyboard } = evidence;
    const overview = manifest.overviews?.find(({ lessons }) =>
      lessons.some(({ path }) => path === route),
    );
    return (
      overview?.browser.length === 2 &&
      [
        [1440, 900, "light"],
        [390, 844, "dark"],
      ].every(([width, height, theme]) =>
        overview.browser.some(
          (state) =>
            state.width === width &&
            state.height === height &&
            state.theme === theme &&
            state.outcome === "PASS" &&
            state.robots === "noindex,nofollow" &&
            state.top?.x === 0 &&
            state.top?.y === 0 &&
            Math.abs(state.top.headerTop) < 1 &&
            present(state.fullPage, "png"),
        ),
      ) &&
      (expected.keyboard.notApplicable
        ? keyboard?.notApplicable === expected.keyboard.notApplicable
        : keyboard?.name === expected.keyboard.name &&
          keyboard.focusRetainedOnEnterAndSpace === true &&
          keyboard.shiftTabRestored === true &&
          keyboard.siblingsUnchanged === true &&
          keyboard.ax?.closed?.expanded === false &&
          keyboard.ax?.opened?.expanded === true &&
          keyboard.ax?.reclosed?.expanded === false &&
          present(keyboard.focusCapture, "png") &&
          (!expected.keyboard.timestamps?.length ||
            (keyboard.timestamps?.length ===
              expected.keyboard.timestamps.length &&
              keyboard.timestamps.every(
                ({ token, intact }, index) =>
                  intact === true &&
                  token === expected.keyboard.timestamps[index].token,
              ) &&
              present(keyboard.revealedCapture, "png"))))
    );
  }
}
