import { createHash } from "node:crypto";
import type {
  ContentManifest,
  SemanticManifest,
  ManifestAssessment,
} from "./contentManifestSchema.ts";

type JsonValue =
  null | string | boolean | number | JsonValue[] | { [key: string]: JsonValue };

export function compareCodeUnits(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function assessmentScope(assessment: ManifestAssessment) {
  return assessment.purpose === "LESSON_QUIZ"
    ? assessment.lessonId
    : assessment.moduleId;
}

export function sortedManifest(manifest: SemanticManifest): SemanticManifest {
  const byId = (a: { id: string }, b: { id: string }) =>
    compareCodeUnits(a.id, b.id);
  return {
    schemaVersion: manifest.schemaVersion,
    domains: manifest.domains.toSorted(byId),
    modules: manifest.modules.toSorted(byId),
    lessons: manifest.lessons.toSorted(byId),
    assessments: manifest.assessments.toSorted(
      (a, b) =>
        compareCodeUnits(a.purpose, b.purpose) ||
        compareCodeUnits(assessmentScope(a), assessmentScope(b)),
    ),
    practices: manifest.practices.toSorted(byId).map((practice) => ({
      ...practice,
      lessonIds: practice.lessonIds.toSorted(compareCodeUnits),
    })),
  };
}

function serializeJson(value: JsonValue): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value))
    return "[" + value.map(serializeJson).join(",") + "]";
  // Construct pairs explicitly: JSON.stringify(object) reorders integer-like keys.
  return (
    "{" +
    Object.keys(value)
      .toSorted(compareCodeUnits)
      .map((key) => JSON.stringify(key) + ":" + serializeJson(value[key]!))
      .join(",") +
    "}"
  );
}

/** Only serialize the validated semantic payload, never metadata or provenance. */
export function serializeSemanticManifest(manifest: SemanticManifest) {
  return serializeJson(sortedManifest(manifest));
}

export function manifestDigest(manifest: SemanticManifest) {
  return createHash("sha256")
    .update(serializeSemanticManifest(manifest), "utf8")
    .digest("hex");
}

export function serializeContentManifest(manifest: ContentManifest) {
  return serializeJson({
    ...sortedManifest(manifest),
    contentDigest: manifest.contentDigest,
    sourceRevision: manifest.sourceRevision,
  });
}
