import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const [output, planned] = process.argv.slice(2);
assert.ok(output && planned, "Supply the pinned CLI output and expected suffix.");
const expected = readFileSync(planned, "utf8").split(/\r?\n/u).filter(Boolean);
const observations = readFileSync(output, "utf8").split(/\r?\n/u).flatMap((line) => {
  try {
    const value = JSON.parse(line);
    return value?.dryRun === true ? [value] : [];
  } catch {
    return [];
  }
});
assert.equal(observations.length, 1, "Expected one structured Supabase CLI dry run.");
const [observed] = observations;
assert.ok(
  observed.target?.kind === "local" ||
    (observed.target?.kind === "db-url" && ["127.0.0.1", "::1", "localhost"].includes(observed.target.host)),
  "Dry run did not report a local disposable database.",
);
assert.deepEqual(observed.seeds, [], "Migrations dry run unexpectedly included seed data.");
assert.deepEqual(observed.roles, [], "Migrations dry run unexpectedly included roles.");
assert.deepEqual(observed.migrations, expected, "Ordered migrations differ from the exact checked-in suffix.");
assert.equal(observed.upToDate, expected.length === 0);
console.log("Exact disposable dry-run suffix verified (" + expected.length + " migrations).");
