import assert from "node:assert/strict";
import { appendFile, cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createStaticFixture } from "../../../tests/fixtures/staticBuildFixture.mjs";
import { artifactReader } from "./artifact.mjs";
import { capture } from "./browser.mjs";
import { inspectUnit } from "./candidate.mjs";
import { readReceipts } from "./evidence.mjs";
import { evaluateUnit } from "./evaluate.mjs";
import { publicReport } from "./report.mjs";
import { changedRouteUnits, routesAt } from "./routes.mjs";
import { gitReader, productPaths, selectUnits } from "./scope.mjs";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const output = join(root, "website/test-results/lesson-quality");
const { values } = parseArgs({
  options: {
    base: { type: "string" },
    "calibrate-f01": { type: "boolean" },
    "retain-private-evidence": { type: "boolean" },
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
const retainRestricted = values["retain-private-evidence"] === true;
assert.ok(
  !retainRestricted || process.env.GITHUB_ACTIONS !== "true",
  "Private browser files cannot be retained by the public artifact workflow.",
);
let fixture;
const servers = [];

try {
  const routes = routesAt(reader, candidate);
  const releaseRoutes = routesAt(reader, candidate, { includeDrafts: false });
  const changed = new Set([
    ...changedRouteUnits(routesAt(reader, base), routes),
    ...changedRouteUnits(
      routesAt(reader, base, { includeDrafts: false }),
      releaseRoutes,
    ),
  ]);
  const units = selectUnits(reader, base, candidate, { routeChanges: changed });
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
    const published = units.filter(
      ({ lesson }) => lesson.status === "published",
    );
    const draft = units.filter(({ lesson }) => lesson.status === "draft");
    if (published.length) {
      const release = await fixture.checkout("published");
      await cp(dist, join(release, "dist"), { recursive: true });
      for (const [key, entries] of routes) {
        if (releaseRoutes.has(key)) continue;
        for (const { path } of entries) {
          const html = await readFile(
            join(dist, path, "index.html"),
            "utf8",
          ).catch((error) => {
            if (error.code !== "ENOENT") throw error;
            return "";
          });
          assert.ok(
            !/data-content-draft/u.test(html),
            "Normal capture build unexpectedly includes Draft output.",
          );
        }
      }
      const preview = await fixture.openPreview(release);
      servers.push(preview.server);
      const inspections = await Promise.all(
        published.map((unit) =>
          inspectUnit(dist, unit, releaseRoutes.get(unit.key)),
        ),
      );
      report.units.push(...inspections);
      await capture(preview.url, { units: inspections }, output);
    }
    if (draft.length) {
      // Only the restricted capture sees the DEV-shaped graph, so its
      // sidebar cannot bleed into a published lesson screenshot.
      const site = await fixture.checkout("site");
      Object.assign(fixture.env, {
        VERCEL: "1",
        VERCEL_ENV: "preview",
        VERCEL_GIT_COMMIT_REF: "dev",
      });
      fixture.build(site);
      const preview = await fixture.openPreview(site);
      servers.push(preview.server);
      const inspections = await Promise.all(
        draft.map((unit) =>
          inspectUnit(join(site, "dist"), unit, routes.get(unit.key)),
        ),
      );
      report.units.push(...inspections);
      const restrictedOutput = retainRestricted
        ? join(root, "website/test-results/lesson-quality-private", candidate)
        : join(site, "restricted-evidence");
      await mkdir(restrictedOutput, { recursive: true, mode: 0o700 });
      try {
        await capture(preview.url, { units: inspections }, restrictedOutput);
      } finally {
        if (retainRestricted)
          await writeFile(
            join(restrictedOutput, "private-observations.json"),
            JSON.stringify({ ...report, units: inspections }, null, 2) + "\n",
            { mode: 0o600 },
          );
      }
    }
    const receipts = readReceipts(reader.records(base, candidate));
    const getArtifact = artifactReader(process.env.GITHUB_TOKEN);
    for (const unit of units) {
      const inspected = report.units.find(({ key }) => key === unit.key);
      await evaluateUnit({
        unit,
        inspected,
        fingerprint: report.product,
        receipt: receipts.get(unit.key),
        reader,
        candidate,
        getArtifact,
      });
    }
    report.result = report.units.some(({ result }) => result !== "MACHINE_PASS")
      ? "FAIL"
      : "MACHINE_PASS";
  }
} catch {
  report.result = "FAIL";
  report.error =
    "Exact candidate validation could not finish; diagnostic details are not emitted in the public report.";
} finally {
  for (const server of servers) server.kill();
  if (fixture) await fixture.dispose();
  if (report.result !== "NOT_APPLICABLE" || report.calibration) {
    await mkdir(output, { recursive: true });
    await writeFile(
      join(output, "lesson-quality.json"),
      JSON.stringify(publicReport(report), null, 2) + "\n",
    );
  }
  const heading = `CP-QG10 ${report.result} · candidate ${candidate} · ${report.units.length} affected unit(s)`;
  console.log(heading);
  if (process.env.GITHUB_STEP_SUMMARY)
    await appendFile(process.env.GITHUB_STEP_SUMMARY, `\n${heading}\n`);
}
if (report.result === "FAIL") process.exitCode = 1;
