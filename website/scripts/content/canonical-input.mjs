import { parseFrontmatter } from "@astrojs/markdown-remark";
import { execFileSync } from "node:child_process";
import { glob, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { allowDraftVisibility } from "../../src/features/content/contentVisibility.ts";
import { buildCanonicalSite } from "../../src/features/content/canonicalSite.ts";
import { createPracticeEngineRegistry } from "../../src/features/practice/registry/practiceEngineRegistry.ts";
import { representativePracticeEngines } from "../../src/features/practice/registry/representativePracticeEngines.ts";
import { sourceRevisionSchema } from "../../src/features/content/manifest/contentManifestSchema.ts";

const inputId = "virtual:testerlab/canonical-input";
const resolvedId = "\0" + inputId;

async function sources(root, pattern, parse) {
  const results = [];
  for await (const source of glob(pattern, { cwd: root })) {
    const body = await readFile(join(root, source), "utf8");
    try {
      results.push({ source, data: parse(body) });
    } catch (error) {
      throw new Error("Could not read canonical metadata in src/" + source, {
        cause: error,
      });
    }
  }
  return results;
}

export async function readCanonicalSources(root) {
  const [content, assessments, practices] = await Promise.all([
    sources(
      root,
      "content/docs/learn/**/_*.{md,mdx}",
      (body) => parseFrontmatter(body).frontmatter,
    ),
    sources(root, "content/assessments/**/*.json", JSON.parse),
    sources(root, "content/practices/**/*.json", JSON.parse),
  ]);
  return { content, assessments, practices };
}

async function listExplicitPages(root) {
  return Array.fromAsync(
    glob("pages/**/*.{astro,md,mdx,markdown,mdown,mkdn,mkd,mdwn,js,ts}", {
      cwd: root,
    }),
  );
}

function getSourceRevision(root) {
  // Native Git checkouts require no environment settings. Hosted builds can
  // provide their own exact commit SHA without a data-service connection.
  const hosted = process.env.VERCEL_GIT_COMMIT_SHA;
  return sourceRevisionSchema.parse(
    hosted ||
      execFileSync("git", ["rev-parse", "HEAD"], {
        cwd: root,
        encoding: "utf8",
      }).trim(),
  );
}

export function canonicalInput(authConfig = null) {
  let devProof;
  return {
    name: "testerlab:canonical-input",
    hooks: {
      "astro:config:setup": async ({
        config,
        command,
        updateConfig,
        addWatchFile,
        logger,
      }) => {
        const root = fileURLToPath(config.srcDir);
        const [input, pageFiles, publicHTML] = await Promise.all([
          readCanonicalSources(root),
          listExplicitPages(root),
          Array.fromAsync(
            glob("**/*.{html,htm}", { cwd: fileURLToPath(config.publicDir) }),
          ),
        ]);
        for (const { source } of [
          ...input.content,
          ...input.assessments,
          ...input.practices,
        ])
          addWatchFile(join(root, source));
        // Existing inputs restart the dev server on edit. Start a new dev
        // session after adding files so config setup discovers them.

        const revision = getSourceRevision(root);
        const includeDrafts = allowDraftVisibility(command, process.env);
        const engines = createPracticeEngineRegistry(
          representativePracticeEngines,
        );
        const site = buildCanonicalSite({
          sources: input,
          sourceRevision: revision,
          resolvePractice: engines.resolve,
          includeDrafts,
        });
        logger.info("Canonical manifest digest " + site.manifest.contentDigest);
        // site.manifest is the release projection even when DEV renders Draft previews.
        devProof =
          command === "build" &&
          process.env.VERCEL === "1" &&
          process.env.VERCEL_ENV === "preview" &&
          process.env.VERCEL_GIT_COMMIT_REF === "dev" &&
          process.env.VERCEL_GIT_COMMIT_SHA === revision &&
          authConfig?.url === "https://chqshdbntttxzrahlcma.supabase.co"
            ? {
                sourceRevision: revision,
                contentDigest: site.manifest.contentDigest,
                projectRef: "chqshdbntttxzrahlcma",
              }
            : undefined;

        // All statuses are validated. Only bodies eligible in this environment
        // reach Vite. A broad lazy glob still emits hidden MDX islands.
        const emittedSources = new Set(
          [...site.routes, ...site.englishRoutes].flatMap((route) =>
            "source" in route ? [route.source] : [],
          ),
        );
        const imports = [...emittedSources].map(
          (source) =>
            JSON.stringify(source) +
            ":()=>import(" +
            JSON.stringify(join(root, source)) +
            ")",
        );
        const contents =
          "export const sources=" +
          JSON.stringify(input) +
          ";\n" +
          "export const sourceRevision=" +
          JSON.stringify(revision) +
          ";\n" +
          "export const includeDrafts=" +
          JSON.stringify(includeDrafts) +
          ";\n" +
          "export const pageFiles=" +
          JSON.stringify(pageFiles) +
          ";\n" +
          "export const publicHTML=" +
          JSON.stringify(publicHTML) +
          ";\n" +
          "export const articles={" +
          imports.join(",") +
          "};";
        updateConfig({
          vite: {
            plugins: [
              {
                name: "testerlab:resolved-canonical-input",
                resolveId(id) {
                  if (id !== inputId) return;
                  if (this.environment.name === "client")
                    this.error("Canonical author metadata is server-only.");
                  return resolvedId;
                },
                load(id) {
                  if (id === resolvedId) return contents;
                },
              },
            ],
          },
        });
      },
      "astro:build:done": async ({ dir }) => {
        if (devProof)
          await writeFile(
            new URL("dev-publication.json", dir),
            JSON.stringify(devProof),
          );
      },
    },
  };
}
