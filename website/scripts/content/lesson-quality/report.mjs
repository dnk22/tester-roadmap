import { sha256 } from "./scope.mjs";

export function publicReport(report) {
  return {
    ...report,
    units: report.units.map((unit) => {
      if (unit.status !== "draft") return unit;
      // Always project to a new, safe object. Never mutate then rely on reaching
      // a scrub step after preview/build/browser failures in the public runner.
      return {
        keyHash: sha256(unit.key),
        mode: unit.mode,
        status: "draft",
        result: unit.result ?? "NOT_RUN",
        source: unit.source,
        summary: unit.summary,
        pdf: unit.pdf
          ? { result: unit.pdf.result, resourceSha256: unit.pdf.resourceSha256 }
          : null,
        rendered: unit.rendered.map(
          ({ route, sha256: renderedSha, diagnostics, browser, pdf }) => ({
            routeHash: sha256(route),
            sha256: renderedSha,
            diagnostics: diagnostics.map(({ id }) => ({ id })),
            browser: browser?.map(({ width, height, theme, outcome }) => ({
              width,
              height,
              theme,
              outcome,
            })),
            pdf: pdf ? { resourceSha256: pdf.resourceSha256 } : null,
          }),
        ),
        issueCount: unit.issues.length,
      };
    }),
  };
}
