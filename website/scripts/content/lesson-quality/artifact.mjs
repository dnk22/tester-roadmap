import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createWriteStream } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { isDeepStrictEqual } from "node:util";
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
    for (const { browser, preview320, previewWidths } of unit.rendered) {
      for (const state of browser ?? []) {
        verify(state.fullPage, "png");
        for (const interaction of state.interactions ?? [])
          verify(interaction.capture, "png");
      }
      verify(preview320?.keyboard?.focusCapture, "png");
      verify(preview320?.keyboard?.revealedCapture, "png");
      for (const state of previewWidths ?? []) verify(state.capture, "png");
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

export function validTop(top) {
  return (
    Number.isFinite(top?.beforeY) &&
    top.beforeY >= 0 &&
    top.x === 0 &&
    top.y === 0 &&
    Number.isFinite(top.headerTop) &&
    Math.abs(top.headerTop) < 1 &&
    Number.isFinite(top.headerHeight) &&
    top.headerHeight > 0
  );
}

export function validReflow(measured, width, needsCard = false) {
  const contained = (box) =>
    Number.isFinite(box?.left) &&
    Number.isFinite(box.right) &&
    Number.isFinite(box.width) &&
    box.left >= -1 &&
    box.right <= width + 1 &&
    box.width > 0;
  const fits = (box) =>
    contained(box) &&
    Number.isFinite(box.clientWidth) &&
    box.clientWidth > 0 &&
    Number.isFinite(box.scrollWidth) &&
    box.scrollWidth >= box.clientWidth &&
    box.scrollWidth <= box.clientWidth + 1;
  return (
    measured?.viewport === width &&
    Number.isFinite(measured.document) &&
    measured.document >= width &&
    measured.document <= width + 1 &&
    fits(measured.lesson) &&
    Array.isArray(measured.figures) &&
    measured.figures.every(
      (figure) =>
        fits(figure) && (figure.image === null || contained(figure.image)),
    ) &&
    (!needsCard || fits(measured.card))
  );
}

export function validOverviewIndexing(overview, { robots, draftMarkers }) {
  if (overview.status === "draft")
    return robots === "noindex,nofollow" && draftMarkers === 1;
  if (overview.status !== "published" || draftMarkers !== 0) return false;
  return (
    robots ===
    (overview.locale === overview.shellLocale ? null : "noindex,follow")
  );
}

export function validIntermediateState(state, width) {
  if (
    state?.width !== width ||
    state.height !== 900 ||
    state.theme !== "light" ||
    state.outcome !== "PASS" ||
    !validReflow(state.reflow, width)
  )
    return false;
  const { kind, bounds, escapeRestoresFocus } = state.layout ?? {};
  const { x, y, width: boxWidth, height } = bounds ?? {};
  if (
    ![x, y, boxWidth, height].every(Number.isFinite) ||
    x < -1 ||
    boxWidth <= 0 ||
    height <= 0
  )
    return false;
  if (width === 768)
    return (
      kind === "drawer" &&
      escapeRestoresFocus === true &&
      y >= -1 &&
      x + boxWidth < width &&
      y + height <= state.height + 1
    );
  return (
    width === 1024 &&
    kind === "desktop-dock" &&
    x + boxWidth <= state.reflow.lesson.left + 1
  );
}

function validTimestamp(item) {
  return (
    item?.intact === true &&
    item.rects === 1 &&
    Number.isFinite(item.left) &&
    item.left >= 0 &&
    Number.isFinite(item.right) &&
    item.right <= 320 &&
    Number.isFinite(item.width) &&
    item.width > 0 &&
    typeof item.token === "string" &&
    /^\d{2}:\d{2}$/u.test(item.token)
  );
}

function validAX(state, name, expanded) {
  return (
    state?.expanded === expanded &&
    state.name === name &&
    ["DisclosureTriangle", "DisclosureTriangleGrouped", "button"].includes(
      state.role,
    ) &&
    Array.isArray(state.feedback) &&
    (expanded
      ? state.feedback.length > 0 &&
        state.feedback.every(
          (text) => typeof text === "string" && /\p{L}|\p{N}/u.test(text),
        )
      : state.feedback.length === 0)
  );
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
  const boundPng = (proof, file) =>
    present(proof, "png") && proof.file === file;
  const stateSuffix = {
    details: "revealed",
    StepFlow: "next",
    RangeSimulator: "above-capacity",
  };
  function tested(evidence, interactions, prefix) {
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
          (!prefix ||
            (validTop(state.top) &&
              boundPng(state.fullPage, `${prefix}-${width}-${theme}.png`))) &&
          state.interactions?.length === interactions.length &&
          interactions.every((expected, index) => {
            const observed = state.interactions[index];
            return (
              observed.kind === expected.kind &&
              observed.section === expected.section &&
              observed.result === "PASS" &&
              present(observed.capture, "png") &&
              (!prefix ||
                (Object.hasOwn(stateSuffix, expected.kind) &&
                  boundPng(
                    observed.capture,
                    `${prefix}-${width}-${theme}-interaction-${index}-${stateSuffix[expected.kind]}.png`,
                  )))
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
  return render.every(
    (
      {
        route,
        sha256: digest,
        interactions,
        previewScope,
        preview320,
        previewWidths,
      },
      routeIndex,
    ) => {
      const prefix = previewScope
        ? unit.key.replace(":", "-") + "-" + routeIndex
        : null;
      return item.rendered.some(
        (evidence) =>
          evidence.route === route &&
          evidence.sha256 === digest &&
          (!unit.summary ||
            evidence.pdf?.resourceSha256 === item.pdf.resourceSha256) &&
          tested(evidence, interactions ?? [], prefix) &&
          (!previewScope
            ? !preview320
            : testedPreview(
                evidence,
                previewScope,
                preview320,
                interactions ?? [],
                prefix,
                previewWidths,
              )),
      );
    },
  );

  function testedPreview(
    rendered,
    scope,
    expected,
    interactions,
    prefix,
    expectedWidths,
  ) {
    if (scope.intermediate) {
      const matched = (states) =>
        states?.length === 2 &&
        [768, 1024].every((width) =>
          states.some((state) => validIntermediateState(state, width)),
        );
      if (
        !matched(expectedWidths) ||
        !matched(rendered.previewWidths) ||
        !rendered.previewWidths.every((state) =>
          boundPng(state.capture, `${prefix}-${state.width}-light-layout.png`),
        )
      )
        return false;
    }
    const evidence = rendered.preview320;
    if (
      expected?.outcome !== "PASS" ||
      evidence?.outcome !== "PASS" ||
      evidence.width !== 320 ||
      evidence.height !== expected.height ||
      evidence.theme !== expected.theme ||
      !validReflow(evidence.reflow, 320) ||
      !isDeepStrictEqual(rendered.previewScope, scope)
    )
      return false;
    const { keyboard } = evidence;
    const {
      overview: requiredOverview,
      timestampHeaders,
      fallbackLabel,
    } = scope;
    const overview = manifest.overviews?.find(
      ({ id, shellLocale }) =>
        id === requiredOverview.id &&
        shellLocale === requiredOverview.shellLocale,
    );
    const expectedLinks = requiredOverview.lessons.map(({ path, title }) => ({
      path,
      title,
      status: 200,
      responsePath: path,
    }));
    const observedOverview =
      overview &&
      Object.fromEntries(
        Object.keys(requiredOverview).map((key) => [key, overview[key]]),
      );
    if (
      !isDeepStrictEqual(observedOverview, requiredOverview) ||
      !expectedLinks.length ||
      overview.browser?.length !== 2 ||
      ![
        [1440, 900, "light"],
        [390, 844, "dark"],
      ].every(([width, height, theme]) =>
        overview.browser.some(
          (state) =>
            state.width === width &&
            state.height === height &&
            state.theme === theme &&
            state.outcome === "PASS" &&
            validOverviewIndexing(requiredOverview, state) &&
            state.title === requiredOverview.title &&
            state.locale === requiredOverview.locale &&
            state.shellLocale === requiredOverview.shellLocale &&
            state.fallbackLabel === fallbackLabel &&
            state.status === 200 &&
            state.responsePath === requiredOverview.path &&
            /^[a-f0-9]{64}$/u.test(state.responseSha256 ?? "") &&
            isDeepStrictEqual(state.links, expectedLinks) &&
            validTop(state.top) &&
            validReflow(state.reflow, width) &&
            boundPng(
              state.fullPage,
              `${requiredOverview.id}-overview-${requiredOverview.shellLocale}-${width}-${theme}.png`,
            ),
        ),
      )
    )
      return false;
    const target = interactions.find(
      ({ kind, revealBy }) => kind === "details" && !revealBy?.length,
    );
    if (!target)
      return (
        timestampHeaders.length === 0 &&
        expected.keyboard?.notApplicable &&
        keyboard?.notApplicable === expected.keyboard.notApplicable
      );
    const expectedKeyboard = expected.keyboard;
    if (
      !keyboard ||
      keyboard.notApplicable ||
      !expectedKeyboard ||
      keyboard.ordinal !== target.ordinal ||
      keyboard.name !== expectedKeyboard.name ||
      typeof keyboard.name !== "string" ||
      !keyboard.name.trim() ||
      !Number.isInteger(keyboard.tabs) ||
      keyboard.tabs < 1 ||
      keyboard.tabs > 160 ||
      keyboard.outline?.focusVisible !== true ||
      keyboard.outline.unobscured !== true ||
      !(parseFloat(keyboard.outline.outlineWidth) > 0) ||
      !keyboard.outline.outlineStyle ||
      ["none", "hidden"].includes(keyboard.outline.outlineStyle) ||
      !keyboard.outline.outlineColor ||
      ["transparent", "rgba(0, 0, 0, 0)"].includes(
        keyboard.outline.outlineColor,
      ) ||
      !keyboard.next ||
      !Number.isInteger(keyboard.siblingCount) ||
      keyboard.siblingCount !== expectedKeyboard.siblingCount ||
      keyboard.focusRetainedOnEnterAndSpace !== true ||
      keyboard.shiftTabRestored !== true ||
      keyboard.siblingsUnchanged !== true ||
      !validAX(keyboard.ax?.closed, keyboard.name, false) ||
      !validAX(keyboard.ax?.opened, keyboard.name, true) ||
      !validAX(keyboard.ax?.reclosed, keyboard.name, false) ||
      !validReflow(keyboard.revealedReflow, 320, true) ||
      !boundPng(keyboard.focusCapture, prefix + "-320-dark-focus.png") ||
      !Array.isArray(keyboard.timestamps) ||
      !keyboard.timestamps.every(validTimestamp) ||
      !isDeepStrictEqual(
        keyboard.timestamps.map(({ token }) => token),
        expectedKeyboard.timestamps?.map(({ token }) => token),
      ) ||
      !Array.isArray(keyboard.timestampHeaders) ||
      !keyboard.timestampHeaders.every(validTimestamp) ||
      !isDeepStrictEqual(
        keyboard.timestampHeaders.map(({ token, label }) => ({ token, label })),
        timestampHeaders,
      )
    )
      return false;
    return (
      !keyboard.timestamps.length ||
      boundPng(
        keyboard.revealedCapture,
        prefix + "-320-dark-timestamp-feedback.png",
      )
    );
  }
}
