import { constants } from "node:fs";
import { lstat, open, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { compareCodeUnits } from "../../src/features/content/manifest/canonicalManifest.ts";
import { buildContentModel } from "../../src/features/content/manifest/contentManifest.ts";
import { createPracticeEngineRegistry } from "../../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../../src/features/practice/registry/representativePracticeEngines.ts";
import { validateContent } from "../../src/features/content/validateContent.ts";
import { readCanonicalSources } from "./canonical-input.mjs";
import { bankChangeSetSchema } from "./publication-plan.ts";

const maxFileBytes = 2 * 1024 * 1024;
const maxFiles = 500;
const maxRows = 20_000;
const segment = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const filename = /^\d{2,}-([a-z0-9]+(?:-[a-z0-9]+)*)\.json$/u;

async function readBankFile(path, label) {
  try {
    const file = await open(
      path,
      constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
    );
    try {
      const info = await file.stat();
      if (!info.isFile() || info.size > maxFileBytes) throw new Error();
      const data = Buffer.alloc(info.size + 1);
      const { bytesRead } = await file.read(data, 0, data.length, 0);
      if (bytesRead !== info.size) throw new Error();
      return JSON.parse(
        new TextDecoder("utf-8", { fatal: true }).decode(
          data.subarray(0, bytesRead),
        ),
      );
    } finally {
      await file.close();
    }
  } catch {
    throw new Error(
      "Invalid, inaccessible, or oversized JSON in " + label + ".",
    );
  }
}

async function readLayout(root) {
  const files = [];
  try {
    if (!(await lstat(root)).isDirectory()) throw new Error();
    async function walk(parts) {
      const entries = await readdir(join(root, ...parts), {
        withFileTypes: true,
      });
      for (const entry of entries.sort((a, b) =>
        compareCodeUnits(a.name, b.name),
      )) {
        if (
          parts.length < 2 &&
          entry.isDirectory() &&
          segment.test(entry.name)
        ) {
          await walk([...parts, entry.name]);
        } else if (
          parts.length === 2 &&
          entry.isFile() &&
          filename.test(entry.name)
        ) {
          files.push([...parts, entry.name]);
          if (files.length > maxFiles) throw new Error();
        } else {
          throw new Error();
        }
      }
    }
    await walk([]);
  } catch {
    throw new Error(
      "Question Bank must contain only regular question-bank/<domain>/<module>/<number>-<lesson>.json files; check missing paths, symlinks, and file count.",
    );
  }
  if (!files.length)
    throw new Error("Question Bank contains no canonical JSON files.");
  return files;
}

// Validate against the full authoring tree before excluding any draft. Import
// additionally binds the canonical release projection to the same Git inputs.
export async function readQuestionBankSource(websiteRoot, sourceRevision) {
  const root = resolve(websiteRoot, "../question-bank");
  const files = await readLayout(root);
  let canonical;
  let releasedLessons;
  let releaseManifest;
  try {
    const sources = await readCanonicalSources(join(websiteRoot, "src"));
    if (sourceRevision !== undefined) {
      const engines = createPracticeEngineRegistry(
        representativePracticeEngines,
      );
      const { authoring, manifest } = buildContentModel(
        sources,
        sourceRevision,
        engines.resolve,
      );
      canonical = authoring.canonical;
      releaseManifest = manifest;
      releasedLessons = new Set(manifest.lessons.map(({ id }) => id));
    } else {
      canonical = validateContent(sources.content).canonical;
    }
  } catch {
    throw new Error(
      "Invalid canonical curriculum, assessment or practice metadata in website/src/content.",
    );
  }
  const questions = new Map();
  const parents = new Map();
  for (const parts of files) {
    const [domainFolder, moduleFolder, lessonFile] = parts;
    const label = "question-bank/" + parts.join("/");
    const authored = await readBankFile(join(root, ...parts), label);
    const parsed = bankChangeSetSchema.safeParse(authored);
    if (!parsed.success || !parsed.data.length) {
      const index = !parsed.success && parsed.error.issues[0]?.path[0];
      throw new Error(
        "Invalid or empty Question Bank in " +
          label +
          (typeof index === "number" ? " at entry " + (index + 1) : "") +
          ".",
      );
    }
    const lesson = canonical.lesson.get(parsed.data[0].question.lessonId);
    const module = lesson && canonical.module.get(lesson.moduleId);
    if (
      !lesson ||
      !module ||
      !canonical.domain.has(module.domainId) ||
      module.domainId !== domainFolder ||
      module.id.replace(new RegExp("^" + domainFolder + "-"), "") !==
        moduleFolder ||
      lesson.slug !== filename.exec(lessonFile)?.[1] ||
      parsed.data.some(({ question }) => question.lessonId !== lesson.id)
    )
      throw new Error(
        "Question Bank does not match its canonical lesson, module, or domain: " +
          label +
          ".",
      );
    if (parents.has(lesson.id))
      throw new Error("Multiple Question Banks for one lesson: " + label + ".");
    parents.set(lesson.id, { moduleId: module.id, domainId: module.domainId });
    for (const [
      index,
      { question, reviewedPresentation },
    ] of parsed.data.entries()) {
      if (reviewedPresentation)
        throw new Error(
          "Canonical Question Bank cannot grant a presentation exception: " +
            label +
            " at entry " +
            (index + 1) +
            ".",
        );
      if (questions.has(question.id))
        throw new Error(
          "Duplicate Question Bank ID in " +
            label +
            " at entry " +
            (index + 1) +
            ".",
        );
      if (
        question.status !== "draft" &&
        ((releasedLessons && !releasedLessons.has(lesson.id)) ||
          lesson.status === "draft" ||
          (question.status === "published" && lesson.status !== "published"))
      )
        throw new Error(
          "Invalid Question Bank publication ancestry: " + question.id + ".",
        );
      questions.set(question.id, question);
      if (questions.size > maxRows)
        throw new Error("Question Bank exceeds the supported source limit.");
    }
  }
  return {
    questions: [...questions.values()].sort((a, b) =>
      compareCodeUnits(a.id, b.id),
    ),
    parents,
    ...(releaseManifest ? { manifest: releaseManifest } : {}),
  };
}

export async function readQuestionBank(websiteRoot) {
  return (await readQuestionBankSource(websiteRoot)).questions;
}
