import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const website = fileURLToPath(new URL("../../", import.meta.url));

// Only the chosen target's database settings are read. A dotenv file is data,
// never shell code, and cannot inject process-wide environment variables.
export function publicationEnvironment(
  target,
  env = process.env,
  root = website,
) {
  if (target === "local")
    return { TESTERLAB_PUBLISH_DB_URL: env.TESTERLAB_PUBLISH_DB_URL };
  if (!["dev", "prod"].includes(target))
    throw new Error("Invalid publication target.");
  const prefix = "SUPABASE_" + target.toUpperCase() + "_";
  const keys = ["DB_URL", "POOLER_HOST", "CA_FILE"];
  if (target === "prod") keys.push("PROJECT_REF");
  let entries = {};
  try {
    entries = parseEnv(
      readFileSync(join(root, ".env.publication." + target + ".local"), "utf8"),
    );
  } catch (error) {
    if (error?.code !== "ENOENT")
      throw new Error("Could not read private " + target + " publication env.");
  }
  return Object.fromEntries(
    keys.map((suffix) => {
      const key = prefix + suffix;
      return [key, env[key] ?? entries[key]];
    }),
  );
}
