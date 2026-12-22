import assert from "node:assert/strict";
import { appendFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createStaticFixture } from "../../../tests/fixtures/staticBuildFixture.mjs";
import {
  artifactIdentity,
  artifactReader,
  matchesArtifact,
} from "./artifact.mjs";
import { capture } from "./browser.mjs";
import { inspectUnit } from "./candidate.mjs";
import { checkReceipt, readReceipts } from "./evidence.mjs";
import { changedRouteUnits, routesAt } from "./routes.mjs";
import { gitReader, productPaths, selectUnits } from "./scope.mjs";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const output = join(root, "website/test-results/lesson-quality");
const { values } = parseArgs({
  options: {
    base: { type: "string" },
    "calibrate-f01": { type: "boolean" },
  },
  strict: true,
});
const reader = gitReader(root);
const candidate = reader.commit("HEAD");
const base = reader.commit(values.base || "HEAD^");
assert.ok(
  reader.isAncestor(base, candidate),
  "CP-QG10: baseline must be an ancestor of the tested tree.",
);
assert.equal(
  reader.git("diff", "--name-only", candidate, "--", ...productPaths).trim(),
  "",
  "CP-QG10: candidate product checkout is not exact; verify an immutable commit.",
);
assert.equal(
  reader
    .git("ls-files", "--others", "--exclude-standard", "--", ...productPaths)
    .trim(),
  "",
  "CP-QG10: untracked candidate product files would change the build.",
);

const report = {
  candidate,
  sourceHead: reader.commit(process.env.TESTERLAB_PR_HEAD_SHA || candidate),
  base,
  product: reader.product(candidate),
  result: "NOT_RUN",
  units: [],
};
const safe = process.env.TESTERLAB_REPO_PRIVATE === "true";
let fixture;
let server;
let hasRestricted = false;

try {
  const routes = routesAt(reader, candidate);
  const changed = changedRouteUnits(routesAt(reader, base), routes);
  const units = selectUnits(reader, base, candidate, { routeChanges: changed });
  hasRestricted =
    units.some(({ lesson }) => lesson.status === "draft") && !safe;
  const dist = join(root, "website/dist");
  if (values["calibrate-f01"]) {
    const calibration = selectUnits(reader, candidate, candidate, {
      moduleId: "foundation-f01",
    });
    assert.equal(
      calibration.length,
      7,
      "Expected all seven pre-refinement F01 source lessons.",
    );
    report.calibration = [];
    for (const unit of calibration) {
      const result = await inspectUnit(dist, unit, routes.get(unit.key));
      assert.deepEqual(
        result.rendered.map(({ shellLocale }) => shellLocale).sort(),
        ["en", "vi"],
      );
      assert.ok(
        result.rendered.every(
          ({ issues, diagnostics }) =>
            (issues.some((issue) => /CP-QG0[34]/u.test(issue)) ||
              diagnostics.length > 0) &&
            diagnostics.every(({ path, section }) => path && section),
        ),
        unit.key + " should fail a hard presentation gate.",
      );
      result.result = "EXPECTED_BLOCK";
      report.calibration.push(result);
    }
    assert.equal(
      report.calibration
        .flatMap(({ rendered }) => rendered)
        .filter(({ shellLocale }) => shellLocale === "vi")
        .reduce((count, { interactions }) => count + interactions.length, 0),
      1,
      "Credit the actual L06 native disclosure.",
    );
  }
  if (!units.length) {
    report.result = "NOT_APPLICABLE";
  } else {
    await mkdir(output, { recursive: true });
    fixture = await createStaticFixture("cp-quality-candidate");
    const site = await fixture.checkout("site");
    Object.assign(fixture.env, {
      VERCEL: "1",
      VERCEL_ENV: "preview",
      VERCEL_GIT_COMMIT_REF: "dev",
    });
    fixture.build(site);
    for (const unit of units)
      report.units.push(
        await inspectUnit(join(site, "dist"), unit, routes.get(unit.key)),
      );
    const users = await fixture.openPreview(site);
    server = users.server;
    const publishable = report.units.filter(
      ({ status }) => status !== "draft" || safe,
    );
    const restricted = report.units.filter(
      ({ status }) => status === "draft" && !safe,
    );
    if (publishable.length)
      await capture(users.url, { units: publishable }, output);
    if (restricted.length) {
      const restrictedOutput = join(site, "restricted-evidence");
      await mkdir(restrictedOutput);
      await capture(users.url, { units: restricted }, restrictedOutput);
      for (const unit of restricted) {
        // Never disclose captured draft page/interaction/PDF content in the upload.
        unit.rendered = unit.rendered.map(
          ({ route, locale, shellLocale, sha256, diagnostics }) => ({
            route,
            locale,
            shellLocale,
            sha256,
            diagnostics: diagnostics.map(({ excerpt, ...item }) => item),
          }),
        );
        unit.issues = unit.issues.map(
          () => "CP-QG10: Draft diagnostic (details not published).",
        );
        delete unit.pdf;
      }
    }
    const receipts = readReceipts(reader.records(base, candidate));
    const getArtifact = artifactReader(process.env.GITHUB_TOKEN);
    for (const [i, unit] of units.entries()) {
      const inspected = report.units[i];
      const receipt = receipts.get(unit.key);
      const restricted = unit.lesson.status === "draft" && !safe;
      const problems = checkReceipt(
        unit,
        report.product,
        inspected.rendered,
        receipt,
        reader,
        candidate,
        { restricted },
      );
      inspected.issues.push(...problems);
      if (!problems.length) {
        try {
          const manifest = await getArtifact(
            artifactIdentity(receipt.artifact, restricted),
          );
          if (
            !matchesArtifact(
              manifest,
              unit,
              report.product,
              inspected.rendered,
              receipt,
            )
          )
            inspected.issues.push(
              "CP-QG08: linked artifact does not contain the exact complete successful browser/PDF observations.",
            );
          else inspected.reviewArtifact = receipt.artifact;
        } catch (error) {
          inspected.issues.push(
            "CP-QG08: linked artifact could not be verified. " + error.message,
          );
        }
      }
      inspected.result = inspected.issues.length ? "FAIL" : "MACHINE_PASS";
    }
    report.result = report.units.some(({ result }) => result !== "MACHINE_PASS")
      ? "FAIL"
      : "MACHINE_PASS";
  }
} catch (error) {
  report.result = "FAIL";
  report.error = hasRestricted
    ? "Exact Draft validation failed; details held back from public evidence."
    : error.message;
} finally {
  if (server) server.kill();
  if (fixture) await fixture.dispose();
  if (report.result !== "NOT_APPLICABLE" || report.calibration) {
    await mkdir(output, { recursive: true });
    await writeFile(
      join(output, "lesson-quality.json"),
      JSON.stringify(report, null, 2) + "\n",
    );
  }
  const heading = `CP-QG10 ${report.result} · candidate ${candidate} · ${report.units.length} affected unit(s)`;
  console.log(heading);
  if (process.env.GITHUB_STEP_SUMMARY)
    await appendFile(process.env.GITHUB_STEP_SUMMARY, `\n${heading}\n`);
}
if (report.result === "FAIL") process.exitCode = 1;
