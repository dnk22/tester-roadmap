import assert from "node:assert/strict";
import { appendFile, cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createStaticFixture } from "../../../tests/fixtures/staticBuildFixture.mjs";
import { captureF07ProjectCPreview } from "../../../tests/fixtures/lesson-quality/f07-project-c-preview.mjs";
import { capturePracticePreview } from "../../../tests/fixtures/lesson-quality/practice-preview.mjs";
import { captureQuizPreview } from "../../../tests/fixtures/lesson-quality/quiz-preview.mjs";
import { quizPreviewTargets } from "../../../tests/fixtures/lesson-quality/quiz-preview-source.mjs";
import { artifactReader } from "./artifact.mjs";
import { capture } from "./browser.mjs";
import { inspectUnit } from "./candidate.mjs";
import { readReceipts } from "./evidence.mjs";
import { evaluateUnit } from "./evaluate.mjs";
import { publicReport } from "./report.mjs";
import {
  changedRouteUnits,
  newDraftOverviews,
  publishedF02Overviews,
  routePlanAt,
} from "./routes.mjs";
import { gitReader, productPaths, selectUnits } from "./scope.mjs";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const output = join(root, "website/test-results/lesson-quality");
const { values } = parseArgs({
  options: {
    base: { type: "string" },
    task: { type: "string" },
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
let fixture;
let f07Preview;
const servers = [];

try {
  const plan = routePlanAt(reader, candidate);
  const previous = routePlanAt(reader, base);
  const routes = plan.lessons;
  const releasePlan = routePlanAt(reader, candidate, { includeDrafts: false });
  const previousRelease = routePlanAt(reader, base, { includeDrafts: false });
  const releaseRoutes = releasePlan.lessons;
  const changed = new Set([
    ...changedRouteUnits(previous.lessons, routes),
    ...changedRouteUnits(previousRelease.lessons, releaseRoutes),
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
    const publishedOverviews = publishedF02Overviews(
      previousRelease,
      releasePlan,
      published,
    );
    report.overviews = [];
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
      await capture(
        preview.url,
        { units: inspections, overviews: report.overviews },
        output,
        publishedOverviews,
        new Map(published.map(({ key, lesson }) => [key, lesson.body])),
      );
    }
    if (draft.length) {
      // Only the isolated Draft capture sees the DEV-shaped graph, so its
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
      const overviews = newDraftOverviews(previous, plan, draft);
      await capture(
        preview.url,
        { units: inspections, overviews: report.overviews },
        output,
        overviews,
        new Map(draft.map(({ key, lesson }) => [key, lesson.body])),
      );
      f07Preview = await captureF07ProjectCPreview({
        fixture,
        candidate,
        sourceHead: report.sourceHead,
        product: report.product,
        units: draft,
        normalDist: dist,
        devDist: join(site, "dist"),
        url: preview.url,
        output,
      });
      try {
        await capturePracticePreview({
          reader,
          candidate,
          base,
          units: draft,
          normalDist: dist,
          url: preview.url,
          output,
          report,
        });
      } catch {
        // Keep this distinct from the learner lesson CP-QG10 result.
        report.practicePreview.result = "FAIL";
      }
    }
    for (const target of quizPreviewTargets(
      draft,
      publishedOverviews.length > 0,
    )) {
      const quizReport = {};
      try {
        await captureQuizPreview({
          root,
          reader,
          candidate,
          base,
          normalDist: dist,
          plan: target.sourceMode === "draft" ? plan : releasePlan,
          output,
          report: quizReport,
          ...target,
        });
      } catch {
        // Quiz preview has its own exact-candidate result and must not turn
        // a passing CP lesson check into a failure attributed to that gate.
        quizReport.quizPreview ??= {
          ...target,
          phase: "capture",
          captures: [],
        };
        quizReport.quizPreview.result = "FAIL";
      }
      if (!report.quizPreview) report.quizPreview = quizReport.quizPreview;
      else (report.additionalQuizPreviews ??= []).push(quizReport.quizPreview);
    }
    const receipts = readReceipts(
      reader.records(base, candidate, values.task),
      units.map(({ key }) => key),
    );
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
    report.result =
      report.units.some(({ result }) => result !== "MACHINE_PASS") ||
      report.overviews?.some(
        ({ browser }) =>
          browser.length !== 2 ||
          browser.some(({ outcome }) => outcome !== "PASS"),
      )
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
  // The standalone candidate artifact also records a real no-op run, so a
  // missing archive is never confused with an explicit NOT_APPLICABLE result.
  await mkdir(output, { recursive: true });
  await writeFile(
    join(output, "lesson-quality.json"),
    JSON.stringify(publicReport(report), null, 2) + "\n",
  );
  const heading = `CP-QG10 ${report.result} · candidate ${candidate} · ${report.units.length} affected unit(s)`;
  const quiz = quizPreviews()
    .map(
      ({ moduleId, result, captures }) =>
        `\n${moduleId.slice("foundation-".length).toUpperCase()} Quiz preview ${result} · ${captures.length} attempted journey(s)`,
    )
    .join("");
  const practice = report.practicePreview
    ? `\nF05 Practice preview ${report.practicePreview.result} · ${report.practicePreview.captures.length} attempted journey(s)`
    : "";
  const projectC = f07Preview
    ? `\nF07 Project C preview ${f07Preview.result} · f07-project-c-preview.json`
    : "";
  const summary = heading + quiz + practice + projectC;
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY)
    await appendFile(process.env.GITHUB_STEP_SUMMARY, `\n${summary}\n`);
}
function quizPreviews() {
  return report.quizPreview
    ? [report.quizPreview, ...(report.additionalQuizPreviews ?? [])]
    : [];
}

if (
  report.result === "FAIL" ||
  quizPreviews().some(({ result }) => result !== "PASS") ||
  (report.practicePreview && report.practicePreview.result !== "PASS") ||
  (f07Preview && f07Preview.result !== "PASS")
)
  process.exitCode = 1;
