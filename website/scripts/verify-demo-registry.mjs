import { readFile, writeFile } from "node:fs/promises";
import { LEVELS, PHASES } from "../src/config/curriculum.ts";
import { QUANTITY_RANGE } from "../src/labs/checkQuantity.ts";

const content = new URL("../src/content/", import.meta.url);
const destination = new URL(
  "../../supabase/migrations/20261211171705_be02_demo_registry.sql",
  import.meta.url,
);
const version = "1";
const readJson = async (path) =>
  JSON.parse(await readFile(new URL(path, content), "utf8"));
const readLesson = async (path) => {
  const source = await readFile(new URL(path, content), "utf8");
  const frontmatter = /^---\r?\n([\s\S]+?)\r?\n---/.exec(source)?.[1];
  const field = (key) =>
    frontmatter
      ?.split(/\r?\n/)
      .find((line) => line.startsWith(key + ": "))
      ?.slice(key.length + 2);
  const lessonId = field("lessonId");
  const phaseId = field("phaseId");
  if (!lessonId || !phaseId || field("status") !== "demo")
    throw new Error(`Unexpected demo metadata in ${path}`);
  return { lessonId, phaseId };
};

const [lesson, markdownLesson, questionSet, practice] = await Promise.all([
  readLesson("docs/learn/demo.mdx"),
  readLesson("docs/learn/demo-markdown.md"),
  readJson("questions/demo-request.json"),
  readJson("practices/demo-range.json"),
]);
if (
  questionSet.status !== "demo" ||
  questionSet.lessonId !== lesson.lessonId ||
  questionSet.questions.length === 0 ||
  practice.status !== "demo" ||
  practice.componentKey !== "range-check" ||
  practice.phaseId !== lesson.phaseId ||
  !practice.lessonIds.includes(lesson.lessonId)
) {
  throw new Error(
    "Demo fixture relationships do not match the validated content.",
  );
}
const rows = [];
function add(type, id, definition) {
  if (
    typeof id !== "string" ||
    id.trim() !== id ||
    id.length === 0 ||
    id.length > 128
  )
    throw new Error("Invalid demo registry ID.");
  if (rows.some((r) => r[0] === type && r[1] === id))
    throw new Error(`Duplicate demo registry ID: ${type}/${id}`);
  rows.push([type, id, version, { status: "demo", ...definition }]);
}
for (const item of [lesson, markdownLesson])
  add("LESSON", item.lessonId, { phaseId: item.phaseId });
for (const question of questionSet.questions) {
  const optionIds = question.options.map((option) => option.id);
  if (
    optionIds.length !== new Set(optionIds).size ||
    question.correctAnswers.length === 0 ||
    !question.correctAnswers.every((id) => optionIds.includes(id))
  ) {
    throw new Error(`Invalid demo answer mapping: ${question.id}`);
  }
  add("QUESTION", question.id, {
    lessonId: lesson.lessonId,
    phaseId: lesson.phaseId,
    type: question.type,
    optionIds,
    correctAnswerIds: question.correctAnswers,
  });
}
const questionIds = questionSet.questions.map((question) => question.id);
for (const [scopeType, scopeId] of [
  ["LESSON", lesson.lessonId],
  ["PHASE", lesson.phaseId],
]) {
  add("ASSESSMENT", scopeType + ":" + scopeId, {
    scopeType,
    scopeId,
    quizMode: "ALL",
    questionIds,
  });
}
add("PRACTICE", practice.id, {
  lessonIds: practice.lessonIds,
  phaseId: practice.phaseId,
  engineKey: practice.componentKey,
  minimum: QUANTITY_RANGE.min,
  maximum: QUANTITY_RANGE.max,
});

const literal = (value) => "'" + value.replaceAll("'", "''") + "'";
const values = rows.map(
  ([type, id, revision, model]) =>
    "  (" +
    [type, id, revision].map(literal).join(", ") +
    ", " +
    literal(JSON.stringify(model)) +
    "::jsonb)",
);
const sql =
  "-- Generated from validated website demo content by verify-demo-registry.mjs.\n" +
  "insert into private.demo_content_registry (content_type, content_id, content_version, definition) values\n" +
  values.join(",\n") +
  ";\n";
if (process.argv.includes("--write")) {
  await writeFile(destination, sql, "utf8");
} else if ((await readFile(destination, "utf8")) !== sql) {
  throw new Error(
    "Demo registry drifted from the website fixtures. If the migration is shared, add a forward migration.",
  );
}
console.log(`Verified ${rows.length} BE-02 demo definitions.`);

// The history RPC's accepted planned scope IDs come from the authored curriculum.
const historyMigration = await readFile(
  new URL(
    "../../supabase/migrations/20261211182828_be02_history_analytics.sql",
    import.meta.url,
  ),
  "utf8",
);
for (const [type, registry] of [
  ["LEVEL", LEVELS],
  ["PHASE", PHASES],
]) {
  const expected = registry.map(({ id }) => "'" + id + "'").join(",");
  if (
    !historyMigration.includes(
      "p_scope_type='" +
        type +
        "' and p_scope_id <> all (array[" +
        expected +
        "])",
    )
  )
    throw new Error(
      "History scope list differs from the curriculum registry: " + type,
    );
}
