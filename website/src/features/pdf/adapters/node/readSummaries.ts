import { glob, readFile, realpath, stat } from "node:fs/promises";
import {
  basename,
  dirname,
  extname,
  isAbsolute,
  relative,
  resolve,
  sep,
} from "node:path";
import { imageReferences, parseMarkdown } from "../../core/markdown.ts";
import { validateSvg } from "../../core/safeResources.ts";
import { summaryPath, type SummaryDocument } from "../../core/summary.ts";

import { parseSummary } from "./parseSummary.ts";

const fileLimit = 3 * 1024 * 1024;

async function readApprovedFile(
  file: string,
  allowed: string,
  limit: number,
): Promise<Buffer> {
  const canonical = await realpath(file);
  const rel = relative(allowed, canonical);
  if (
    canonical !== file ||
    !rel ||
    rel === ".." ||
    rel.startsWith(".." + sep) ||
    isAbsolute(rel)
  )
    throw new Error(
      "Summary symlinks and out-of-directory files are not allowed",
    );
  const info = await stat(canonical);
  if (!info.isFile() || info.size > limit)
    throw new Error("Summary input is not a file or exceeds size limit");
  return readFile(canonical);
}

export async function readSummaryFile(file: string): Promise<SummaryDocument> {
  const requested = resolve(file);
  // Normalize the parent before enforcing file/asset boundaries (e.g. /tmp on macOS).
  const dir = await realpath(dirname(requested));
  const selected = resolve(dir, basename(requested));
  const summary = parseSummary(
    (await readApprovedFile(selected, dir, 256_000)).toString("utf8"),
  );
  const pairs = [];
  let remaining = fileLimit;
  for (const asset of imageReferences(summary.markdown)) {
    const file = resolve(dir, asset);
    const bytes = await readApprovedFile(file, dir, remaining);
    remaining -= bytes.length;
    const extension = extname(file).toLowerCase();
    if (extension === ".svg") {
      pairs.push([asset, validateSvg(bytes.toString("utf8"))] as const);
    } else {
      const png =
        extension === ".png" &&
        bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"));
      const jpeg =
        /^\.jpe?g$/u.test(extension) &&
        bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"));
      if (!png && !jpeg)
        throw new Error(`Invalid Summary image bytes: ${asset}`);
      pairs.push([
        asset,
        `data:image/${png ? "png" : "jpeg"};base64,${bytes.toString("base64")}`,
      ] as const);
    }
  }
  const assets = Object.fromEntries(pairs);
  parseMarkdown(summary.markdown, assets);
  return { ...summary, assets };
}

export async function listSummaries(root: string): Promise<SummaryDocument[]> {
  const dir = resolve(root);
  const summaries: SummaryDocument[] = [];
  const identities = new Set<string>();
  for await (const candidate of glob("**/*.md", { cwd: dir })) {
    try {
      const document = await readSummaryFile(resolve(dir, candidate));
      if (candidate.split(sep).join("/") !== summaryPath(document))
        throw new Error("Path does not match the Summary identity");
      const id = document.lessonId + ":" + document.locale;
      if (identities.has(id)) throw new Error("Duplicate lesson and locale");
      identities.add(id);
      summaries.push(document);
    } catch (cause) {
      throw new Error(`Invalid Lesson Summary: ${candidate}`, { cause });
    }
  }
  return summaries.sort((a, b) => summaryPath(a).localeCompare(summaryPath(b)));
}
