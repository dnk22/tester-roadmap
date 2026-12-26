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
import {
  descriptorsAtWidth,
  familyDescriptors,
  isF04Kind,
  lessonProfile,
  mandatoryWidths,
  primaryCapture,
  validClip,
  validFamilyProof,
} from "./f04-family-contract.mjs";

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

export const centralP27Headers = [
  "Câu hỏi cần trả lời",
  "Căn cứ dùng để kết luận",
];
const centralP27Text = [
  centralP27Headers,
  [
    "Lượt 1: Màn nhận hàng có hiển thị đúng phiếu, số lượng và số tiền không?",
    "Đặc tả hiển thị của Shop và bản ghi thử đã biết",
  ],
  [
    "Lượt 2: Nhân viên có tìm và kiểm được phiếu khi làm việc tại quầy, không phải tra riêng hệ thống tài chính không?",
    "Tiêu chí làm việc tại quầy đã thống nhất, thử trong điều kiện đại diện",
  ],
];

function publishedF02(unit, rendered) {
  return (
    unit.mode === "lesson" &&
    /^foundation-f02-[a-z0-9-]+:vi$/u.test(unit.key) &&
    rendered.locale === "vi" &&
    (unit.lesson?.status ?? rendered.previewScope?.overview?.status) ===
      "published"
  );
}

export function requiresCentralP27(unit, rendered) {
  return (
    publishedF02(unit, rendered) &&
    unit.key === "foundation-f02-test-levels:vi" &&
    ["vi", "en"].includes(rendered.shellLocale)
  );
}

export function validCentralP27(witness) {
  if (
    witness?.viewport !== 320 ||
    ![witness.left, witness.right, witness.documentWidth].every(
      Number.isFinite,
    ) ||
    witness.left < -1 ||
    witness.right > 321 ||
    witness.right <= witness.left ||
    witness.documentWidth < 320 ||
    witness.documentWidth > 321 ||
    !Array.isArray(witness.rows) ||
    witness.rows.length !== centralP27Text.length
  )
    return false;
  return witness.rows.every(
    (row, index) =>
      Array.isArray(row) &&
      row.length === 2 &&
      row.every(
        (cell, col) =>
          cell?.text === centralP27Text[index][col] &&
          cell.type === (index ? "td" : "th") &&
          cell.contained === true &&
          Number.isFinite(cell.fontSize) &&
          cell.fontSize > 0 &&
          Number.isFinite(cell.clientWidth) &&
          cell.clientWidth > 0 &&
          Number.isFinite(cell.scrollWidth) &&
          cell.scrollWidth <= cell.clientWidth + 1 &&
          Array.isArray(cell.words) &&
          cell.words.length > 0 &&
          cell.words.map(({ text }) => text).join(" ") === cell.text &&
          cell.words.every(
            (word) =>
              typeof word.text === "string" &&
              word.text.length > 0 &&
              word.contained === true &&
              Number.isInteger(word.fragments) &&
              (index ? word.fragments > 0 : word.fragments === 1),
          ),
      ),
  );
}

function validCentralP27Capture(witness, prefix) {
  const clip = witness?.capture?.clip;
  return (
    validCentralP27(witness) &&
    typeof prefix === "string" &&
    witness.capture?.file === prefix + "-320-dark-central-p27.png" &&
    /^[a-f0-9]{64}$/u.test(witness.capture?.sha256 ?? "") &&
    clip &&
    [clip.x, clip.y, clip.width, clip.height].every(Number.isSafeInteger) &&
    clip.x >= 0 &&
    clip.y >= 0 &&
    clip.width > 0 &&
    clip.height > 0 &&
    clip.x === Math.floor(witness.left) &&
    clip.width === Math.ceil(witness.right) - clip.x
  );
}

export const learnerTextLimitation =
  "Text-only transcription of learner-visible lesson states; spatial layout and visual appearance are not reproduced.";

export function requiresLearnerText(unit, rendered) {
  return publishedF02(unit, rendered) && rendered.shellLocale === "vi";
}

const exactKeys = (object, keys) =>
  object !== null &&
  typeof object === "object" &&
  !Array.isArray(object) &&
  isDeepStrictEqual(Object.keys(object).sort(), [...keys].sort());

export function learnerStateBindings(unit, rendered, desktop, routeIndex) {
  assert.ok(desktop && Array.isArray(desktop.interactions));
  assert.equal(desktop.interactions.length, rendered.interactions.length);
  const prefix = unit.key.replace(":", "-") + "-" + routeIndex + "-1440-light";
  const screenshot = (proof, name) => {
    assert.equal(proof?.file, name);
    assert.match(proof.sha256, /^[a-f0-9]{64}$/u);
    return { file: proof.file, sha256: proof.sha256 };
  };
  const states = [
    {
      id: "default",
      ancestors: [],
      screenshot: screenshot(desktop.fullPage, prefix + ".png"),
    },
  ];
  const seen = new Set();
  for (const [index, item] of rendered.interactions.entries()) {
    const observed = desktop.interactions[index];
    const ancestors = item.revealBy ?? [];
    assert.equal(item.kind, "details", "Unsupported learner text interaction.");
    assert.ok(
      Number.isInteger(item.ordinal) &&
        item.ordinal >= 0 &&
        !seen.has(item.ordinal),
    );
    assert.ok(
      Array.isArray(ancestors) &&
        ancestors.every(
          (id, i) => seen.has(id) && (!i || ancestors[i - 1] < id),
        ),
    );
    assert.equal(observed.kind, item.kind);
    assert.equal(observed.section, item.section);
    assert.equal(observed.result, "PASS");
    states.push({
      id: "details:" + item.ordinal,
      ancestors,
      screenshot: screenshot(
        observed.capture,
        prefix + "-interaction-" + index + "-revealed.png",
      ),
    });
    seen.add(item.ordinal);
  }
  return states;
}

function validLearnerTextMetadata(unit, rendered, routeIndex) {
  try {
    if (!requiresLearnerText(unit, rendered)) return false;
    const proof = rendered.learnerText;
    assert.ok(
      exactKeys(proof, [
        "file",
        "sha256",
        "bytes",
        "route",
        "renderSha256",
        "width",
        "height",
        "theme",
        "locale",
        "shellLocale",
        "states",
      ]),
    );
    assert.equal(
      proof.file,
      `${unit.key.replace(":", "-")}-${routeIndex}-learner.json`,
    );
    assert.match(proof.sha256, /^[a-f0-9]{64}$/u);
    assert.ok(
      Number.isInteger(proof.bytes) &&
        proof.bytes > 0 &&
        proof.bytes <= 256 * 1024,
    );
    assert.equal(proof.route, rendered.route);
    assert.equal(proof.renderSha256, rendered.sha256);
    assert.match(proof.renderSha256, /^[a-f0-9]{64}$/u);
    assert.deepEqual(
      [proof.width, proof.height, proof.theme, proof.locale, proof.shellLocale],
      [1440, 900, "light", "vi", "vi"],
    );
    const desktops = rendered.browser.filter(
      ({ width, height, theme, outcome }) =>
        width === 1440 &&
        height === 900 &&
        theme === "light" &&
        outcome === "PASS",
    );
    assert.equal(desktops.length, 1);
    assert.deepEqual(
      proof.states,
      learnerStateBindings(unit, rendered, desktops[0], routeIndex),
    );
    return true;
  } catch {
    return false;
  }
}

export function verifyLearnerTextFile(
  manifest,
  unit,
  rendered,
  routeIndex,
  read,
  verifiedFiles,
) {
  try {
    if (!validLearnerTextMetadata(unit, rendered, routeIndex)) return false;
    assert.match(manifest.sourceHead, /^[a-f0-9]{40}$/u);
    assert.match(manifest.product, /^[a-f0-9]{64}$/u);
    const proof = rendered.learnerText;
    for (const { screenshot } of proof.states) {
      assert.ok(Object.hasOwn(verifiedFiles, screenshot.file));
      assert.equal(verifiedFiles[screenshot.file], screenshot.sha256);
    }
    const bytes = read(proof.file);
    assert.equal(bytes.length, proof.bytes);
    assert.equal(sha256(bytes), proof.sha256);
    const packet = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    );
    assert.ok(exactKeys(packet, ["limitation", "states"]));
    assert.equal(packet.limitation, learnerTextLimitation);
    assert.deepEqual(
      packet.states.map(({ id }) => id),
      proof.states.map(({ id }) => id),
    );
    for (const state of packet.states) {
      assert.ok(exactKeys(state, ["id", "text"]));
      assert.equal(typeof state.text, "string");
      assert.match(state.text, /\p{L}|\p{N}/u);
    }
    return true;
  } catch {
    return false;
  }
}

export function verifyEvidenceFiles(manifest, read) {
  const confirmed = {};
  function verify(item, expected, matchClip = false) {
    if (
      !item ||
      !/^[a-z0-9._-]+\.(?:png|pdf)$/u.test(item.file) ||
      !item.file.endsWith("." + expected) ||
      !/^[a-f0-9]{64}$/u.test(item.sha256 ?? "")
    )
      return;
    if (confirmed[item.file] === item.sha256 && !matchClip) return;
    if (matchClip) delete confirmed[item.file];
    try {
      const bytes = read(item.file);
      const signature = expected === "png" ? "89504e470d0a1a0a" : "255044462d";
      if (
        bytes.subarray(0, signature.length / 2).toString("hex") === signature &&
        sha256(bytes) === item.sha256 &&
        (!matchClip ||
          (bytes.length >= 24 &&
            bytes.toString("ascii", 12, 16) === "IHDR" &&
            bytes.readUInt32BE(16) === item.clip?.width &&
            bytes.readUInt32BE(20) === item.clip?.height))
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
        for (const interaction of state.interactions ?? []) {
          verify(interaction.capture, "png");
          for (const step of interaction.steps ?? []) {
            verify(step.before, "png", true);
            verify(step.feedback, "png", true);
            verify(step.fallback, "png", true);
            verify(step.alternative, "png", true);
          }
        }
      }
      for (const decision of preview320?.decisions ?? [])
        for (const step of decision.steps ?? []) {
          verify(step.before, "png", true);
          verify(step.feedback, "png", true);
          verify(step.fallback, "png", true);
          verify(step.alternative, "png", true);
        }
      verify(preview320?.keyboard?.focusCapture, "png");
      verify(preview320?.keyboard?.revealedCapture, "png");
      for (const state of previewWidths ?? []) verify(state.capture, "png");
    }
  }
  for (const overview of manifest.overviews ?? [])
    for (const state of overview.browser) verify(state.fullPage, "png");
  for (const unit of manifest.units)
    for (const [routeIndex, rendered] of unit.rendered.entries()) {
      const prefix = unit.key.replace(":", "-") + "-" + routeIndex;
      const central = rendered.preview320?.centralP27;
      if (
        requiresCentralP27(unit, rendered) &&
        validCentralP27Capture(central, prefix)
      )
        verify(central.capture, "png", true);
      if (
        verifyLearnerTextFile(
          manifest,
          unit,
          rendered,
          routeIndex,
          read,
          confirmed,
        )
      )
        confirmed[rendered.learnerText.file] = rendered.learnerText.sha256;
    }
  // Family captures are enumerated separately, after every legacy alias.
  // One rejected/duplicated clip claim must not be re-admitted by a later alias.
  const familyFiles = new Set();
  const rejected = new Set();
  const verifiedFamilyClips = {};
  function familyCapture(capture) {
    const file = capture?.file;
    if (typeof file !== "string") return;
    if (familyFiles.has(file) || !validClip(capture.clip)) {
      rejected.add(file);
      delete confirmed[file];
      return;
    }
    familyFiles.add(file);
    if (rejected.has(file)) return;
    delete confirmed[file];
    verify(capture, "png", true);
    if (confirmed[file] !== capture.sha256) rejected.add(file);
    else
      verifiedFamilyClips[file] = {
        sha256: capture.sha256,
        clip: { ...capture.clip },
      };
  }
  function enumerateProof(interaction) {
    if (Array.isArray(interaction?.f04Proof?.captures))
      for (const capture of interaction.f04Proof.captures)
        familyCapture(capture);
  }
  for (const unit of manifest.units)
    for (const rendered of unit.rendered) {
      for (const state of rendered.browser ?? [])
        for (const interaction of state.interactions ?? [])
          enumerateProof(interaction);
      for (const state of rendered.f04Widths ?? [])
        for (const interaction of state.interactions ?? [])
          enumerateProof(interaction);
    }
  for (const file of rejected) {
    delete confirmed[file];
    delete verifiedFamilyClips[file];
  }
  // Overwrite any untrusted claim in the ZIP manifest itself.
  const { verifiedFamilyClips: _untrustedFamilyClips, ...cleanManifest } =
    manifest;
  return {
    ...cleanManifest,
    verifiedFiles: confirmed,
    ...(familyFiles.size ? { verifiedFamilyClips } : {}),
  };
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

export function testedF04Route(manifest, unit, current, archived, routePrefix) {
  // A current candidate source, not the linked report, decides which native
  // family proof is compulsory. Summary-only never earns lesson acceptance.
  try {
    const id = unit.lesson?.id;
    const canonical = Boolean(lessonProfile(id));
    const expected = familyDescriptors(
      id,
      current.interactions ?? [],
      unit.mode,
    );
    const stray = (rendered) =>
      (rendered.browser ?? []).some((state) =>
        (state.interactions ?? []).some((i) => i.f04Proof !== undefined),
      ) || rendered.f04Widths !== undefined;
    if (!expected.length) {
      if (stray(current) || stray(archived)) return false;
      if (
        unit.mode === "lesson" &&
        (archived.interactions ?? []).some(
          (i) => isF04Kind(i.kind) || i.family !== undefined,
        )
      )
        return false;
      return true;
    }
    if (
      canonical &&
      (unit.key !== id + ":" + unit.lesson.locale ||
        current.locale !== unit.lesson.locale)
    )
      return false;
    if (
      archived.route !== current.route ||
      archived.sha256 !== current.sha256 ||
      archived.locale !== current.locale ||
      archived.shellLocale !== current.shellLocale
    )
      return false;
    const got = familyDescriptors(id, archived.interactions, unit.mode);
    if (!isDeepStrictEqual(got, expected)) return false;

    const validFiles = (proof) =>
      proof.captures.every(
        (c) =>
          Object.hasOwn(manifest.verifiedFiles ?? {}, c.file) &&
          manifest.verifiedFiles[c.file] === c.sha256 &&
          Object.hasOwn(manifest.verifiedFamilyClips ?? {}, c.file) &&
          isDeepStrictEqual(manifest.verifiedFamilyClips[c.file], {
            sha256: c.sha256,
            clip: c.clip,
          }),
      );
    function compareProof(actual, recorded, descriptor, width, theme) {
      const stem =
        routePrefix +
        "-" +
        width +
        "-" +
        theme +
        "-interaction-" +
        descriptor.index;
      if (
        !validFamilyProof(
          actual,
          descriptor,
          current,
          width,
          stem,
          canonical,
        ) ||
        !validFamilyProof(
          recorded,
          descriptor,
          current,
          width,
          stem,
          canonical,
        ) ||
        !validFiles(recorded)
      )
        return false;
      // Observed semantics are compared; measured dimensions may legitimately
      // differ within the validated bounds. Exact asset-byte identities are
      // independently required by validFamilyProof for both records.
      return (
        isDeepStrictEqual(actual.observed.paper, recorded.observed.paper) &&
        isDeepStrictEqual(actual.observed.notes, recorded.observed.notes)
      );
    }
    const regular = [
      [1440, 900, "light"],
      [390, 844, "dark"],
    ];
    if (current.browser?.length !== 2 || archived.browser?.length !== 2)
      return false;
    for (const [width, height, theme] of regular) {
      const find = (rendered) =>
        rendered.browser.filter(
          (s) => s.width === width && s.height === height && s.theme === theme,
        );
      const first = find(current),
        second = find(archived);
      if (first.length !== 1 || second.length !== 1) return false;
      const [actual] = first,
        [recorded] = second;
      if (
        [actual, recorded].some(
          (state) =>
            state.outcome !== "PASS" ||
            state.shellLocale !== current.shellLocale ||
            state.interactions?.length !== current.interactions.length,
        )
      )
        return false;
      const indexes = new Set(expected.map((d) => d.index));
      for (const state of [actual, recorded]) {
        if (
          state.interactions.some(
            (i, index) => !indexes.has(index) && i.f04Proof !== undefined,
          )
        )
          return false;
      }
      for (const descriptor of expected) {
        const a = actual.interactions[descriptor.index],
          b = recorded.interactions[descriptor.index];
        if (
          a?.kind !== descriptor.item.kind ||
          b?.kind !== descriptor.item.kind ||
          a.result !== "PASS" ||
          b.result !== "PASS" ||
          !compareProof(a.f04Proof, b.f04Proof, descriptor, width, theme) ||
          !isDeepStrictEqual(a.capture, primaryCapture(a.f04Proof)) ||
          !isDeepStrictEqual(b.capture, primaryCapture(b.f04Proof))
        )
          return false;
      }
    }
    const widths = mandatoryWidths(expected, unit.lesson.status ?? unit.status);
    if (
      current.f04Widths?.length !== widths.length ||
      archived.f04Widths?.length !== widths.length
    )
      return false;
    for (const [position, [width, height, theme]] of widths.entries()) {
      const a = current.f04Widths[position],
        b = archived.f04Widths[position];
      const descriptors = descriptorsAtWidth(expected, width);
      if (
        [a, b].some(
          (state) =>
            state.width !== width ||
            state.height !== height ||
            state.theme !== theme ||
            state.shellLocale !== current.shellLocale ||
            state.outcome !== "PASS" ||
            !validReflow(state.reflow, width) ||
            state.interactions?.length !== descriptors.length,
        )
      )
        return false;
      for (const [i, descriptor] of descriptors.entries()) {
        const actual = a.interactions[i],
          recorded = b.interactions[i];
        if (
          actual.index !== descriptor.index ||
          recorded.index !== descriptor.index ||
          actual.kind !== descriptor.item.kind ||
          recorded.kind !== descriptor.item.kind ||
          !compareProof(
            actual.f04Proof,
            recorded.f04Proof,
            descriptor,
            width,
            theme,
          )
        )
          return false;
      }
    }
    return true;
  } catch {
    return false;
  }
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
    ScenarioChoice: "decision-feedback",
    ArtifactInspector: "decision-feedback",
  };
  function testedDecisionSteps(observed, expected, stem) {
    return (
      Array.isArray(observed) &&
      observed.length === expected.stepIds.length &&
      expected.stepIds.every((id, index) => {
        const step = observed[index];
        const prefix = stem + "-step-" + index;
        return (
          step?.id === id &&
          Number.isInteger(step.observations) &&
          step.observations >= (expected.kind === "ScenarioChoice" ? 2 : 1) &&
          boundPng(step.before, prefix + "-before.png") &&
          boundPng(
            step.feedback,
            index === 0
              ? stem + "-decision-feedback.png"
              : prefix + "-feedback.png",
          ) &&
          ["light", "dark"].includes(step.fallbackTheme) &&
          boundPng(
            step.fallback,
            prefix + "-self-check-no-js-" + step.fallbackTheme + ".png",
          ) &&
          (expected.alternateSteps.includes(id)
            ? boundPng(step.alternative, prefix + "-alternative.png")
            : step.alternative === undefined)
        );
      })
    );
  }
  function tested(evidence, interactions, prefix, routePrefix) {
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
              (!expected.stepIds ||
                (boundPng(
                  observed.capture,
                  `${routePrefix}-${width}-${theme}-interaction-${index}-decision-feedback.png`,
                ) &&
                  testedDecisionSteps(
                    observed.steps,
                    expected,
                    `${routePrefix}-${width}-${theme}-interaction-${index}`,
                  ))) &&
              (isF04Kind(expected.kind) ||
                !prefix ||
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
  return render.every((current, routeIndex) => {
    const {
      route,
      sha256: digest,
      interactions,
      previewScope,
      preview320,
      previewWidths,
    } = current;
    const routePrefix = unit.key.replace(":", "-") + "-" + routeIndex;
    const prefix = previewScope ? routePrefix : null;
    return item.rendered.some(
      (evidence) =>
        evidence.route === route &&
        evidence.sha256 === digest &&
        (!unit.summary ||
          evidence.pdf?.resourceSha256 === item.pdf.resourceSha256) &&
        testedF04Route(manifest, unit, current, evidence, routePrefix) &&
        tested(evidence, interactions ?? [], prefix, routePrefix) &&
        (!requiresLearnerText(unit, current) ||
          (validLearnerTextMetadata(unit, current, routeIndex) &&
            validLearnerTextMetadata(unit, evidence, routeIndex) &&
            evidence.learnerText.sha256 === current.learnerText.sha256 &&
            evidence.learnerText.bytes === current.learnerText.bytes &&
            Object.hasOwn(
              manifest.verifiedFiles ?? {},
              evidence.learnerText.file,
            ) &&
            manifest.verifiedFiles[evidence.learnerText.file] ===
              evidence.learnerText.sha256)) &&
        (!requiresCentralP27(unit, current) ||
          (validCentralP27Capture(preview320?.centralP27, prefix) &&
            validCentralP27Capture(evidence.preview320?.centralP27, prefix) &&
            boundPng(
              evidence.preview320.centralP27.capture,
              prefix + "-320-dark-central-p27.png",
            ))) &&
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
  });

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
    const narrowDecisions = interactions
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.stepIds);
    if (
      (evidence.decisions?.length ?? 0) !== narrowDecisions.length ||
      !narrowDecisions.every(({ item, index }, position) => {
        const decision = evidence.decisions[position];
        return (
          decision.index === index &&
          decision.kind === item.kind &&
          testedDecisionSteps(
            decision.steps,
            item,
            `${prefix}-320-dark-interaction-${index}`,
          )
        );
      })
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
