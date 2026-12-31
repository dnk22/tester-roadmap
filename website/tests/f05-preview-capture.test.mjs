import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { sha256 } from "../scripts/content/lesson-quality/scope.mjs";
import {
  allowPracticePreviewRequest,
  assertPracticeNormalIsolation,
  practiceId,
  practiceSourcePath,
  selectPracticePreview,
} from "./fixtures/lesson-quality/practice-preview.mjs";
import {
  buildQuizPreviewSource,
  createPreviewRpc,
} from "./fixtures/lesson-quality/quiz-preview-source.mjs";

const moduleId = "foundation-f05";
const quizRoot =
  "website/src/content/docs/learn/foundation/managing-test-activities/";
const assessmentRoot = "website/src/content/assessments/";
const bankRoot = "question-bank/foundation/f05/";
const chapter = "/learn/foundation/managing-test-activities/";
const doc = (id, kind, status = "draft") =>
  `---\nkind: ${kind}\nid: ${id}\nmoduleId: ${moduleId}\nstatus: "${status}"\n---\nTest fixture.\n`;

function fixture() {
  const paths = new Map();
  const reader = {
    paths: (_, prefix) =>
      [...paths.keys()].filter((path) => path.startsWith(prefix)),
    read(_, path) {
      assert.ok(paths.has(path));
      return paths.get(path);
    },
  };
  const put = (path, value) =>
    paths.set(path, typeof value === "string" ? value : JSON.stringify(value));
  const lessonIds = Array.from(
    { length: 9 },
    (_, index) => moduleId + "-example-" + (index + 1),
  );
  const overview = quizRoot + "_index.mdx";
  put(overview, doc(moduleId, "module"));
  const questions = [];
  const parents = new Map();
  const lessons = new Map();
  for (const [index, lessonId] of lessonIds.entries()) {
    put(quizRoot + "_" + lessonId + ".mdx", doc(lessonId, "lesson"));
    put(assessmentRoot + lessonId + ".json", {
      purpose: "LESSON_QUIZ",
      lessonId,
      version: 1,
      count: 5,
    });
    parents.set(lessonId, { moduleId });
    lessons.set(
      lessonId + ":vi",
      ["vi", "en"].map((locale) => ({
        path: (locale === "vi" ? "" : "/en") + chapter + lessonId + "/",
        shellLocale: locale,
      })),
    );
    const rows = Array.from({ length: index < 3 ? 10 : 9 }, (_, ordinal) => ({
      question: {
        id: `fixture-${index + 1}-q${String(ordinal + 1).padStart(2, "0")}`,
        lessonId,
        type: "SINGLE_CHOICE",
        status: "draft",
        version: 1,
        difficulty: "beginner",
        content: "A synthetic question",
        correctAnswers: ["b"],
        options: [
          { id: "a", content: "Wrong" },
          { id: "b", content: "Correct" },
        ],
        explanation: "Fixture explanation",
        translations: null,
        references: [],
      },
    }));
    put(bankRoot + lessonId + ".json", rows);
    questions.push(...rows.map(({ question }) => question));
  }
  const assessment = assessmentRoot + moduleId + "-module-quiz.json";
  put(assessment, { purpose: "MODULE_QUIZ", moduleId, version: 1, count: 10 });
  const overviews = new Map(
    ["vi", "en"].map((locale) => [
      moduleId + ":" + locale,
      {
        status: "draft",
        path: (locale === "vi" ? "" : "/en") + chapter,
        lessons: lessonIds.map((lessonId) => ({
          path: (locale === "vi" ? "" : "/en") + chapter + lessonId + "/",
          title: "Synthetic lesson",
        })),
      },
    ]),
  );
  const manifest = { modules: [], lessons: [], assessments: [] };
  const build = (options = {}) =>
    buildQuizPreviewSource(
      reader,
      "exact",
      { manifest, parents, questions },
      { overviews, lessons },
      { moduleId, ...options },
    );
  return { build, put, paths, questions, lessonIds, manifest, assessment };
}

test("F05 exact Draft Quiz preview scopes 84 rows, 9 lessons and 10 assessment definitions", () => {
  const { build } = fixture();
  const data = build();
  assert.equal(data.sourceMode, "draft");
  assert.equal(data.questions.length, 84);
  assert.equal(data.lessonIds.length, 9);
  assert.equal(data.assessment.count, 10);
  assert.equal(data.selections.length, 10);
  assert.equal(
    data.sources.filter(({ path }) => path.startsWith(assessmentRoot)).length,
    10,
  );
  const rpc = createPreviewRpc(data);
  const scope = { scopeType: "MODULE", scopeId: moduleId };
  const args = {
    p_assessment: { purpose: "MODULE_QUIZ", scopeId: moduleId, version: 1 },
    p_questions: data.selections.map((item) => ({
      questionId: item.id,
      questionVersion: 1,
      selectedAnswerIds: item.selectedAnswerIds,
    })),
  };
  assert.throws(() => rpc.answer("grade_quiz", args));
  assert.equal(
    rpc.answer("get_question_bank_summary", { p_scope: scope }).total,
    84,
  );
  const page = rpc.answer("get_published_questions", {
    p_scope: scope,
    p_cursor: null,
    p_limit: 84,
  });
  assert.ok(
    page.questions.every(
      (item) =>
        !("correctAnswers" in item) &&
        !("explanation" in item) &&
        !("references" in item),
    ),
  );
  rpc.allowSubmit();
  assert.equal(rpc.answer("grade_quiz", args).score, 90);
  assert.throws(() => rpc.answer("grade_quiz", args));
});

test("F05 Quiz rejects unknown/published profiles, mixed sources, changed bank bytes, and incomplete assessments", () => {
  const cases = [
    [() => ({ moduleId: "foundation-f06" }), /not authorized/u],
    [() => ({ sourceMode: "published-refinement" }), /Draft-only/u],
    [
      ({ put, lessonIds }) => {
        put(
          quizRoot + "_" + lessonIds[0] + ".mdx",
          doc(lessonIds[0], "lesson", "published"),
        );
      },
      /cannot mix/u,
    ],
    [
      ({ manifest }) => {
        manifest.assessments.push({ moduleId });
      },
    ],
    [
      ({ manifest, lessonIds }) => {
        manifest.lessons.push({ id: lessonIds[0] });
      },
    ],
    [
      ({ questions }) => {
        questions[0].status = "published";
      },
    ],
    [
      ({ put, questions, lessonIds }) => {
        const first = { ...questions[0], explanation: "Changed bytes" };
        put(
          bankRoot + lessonIds[0] + ".json",
          [first, ...questions.slice(1, 10)].map((question) => ({ question })),
        );
      },
    ],
    [
      ({ paths, lessonIds }) => {
        paths.delete(assessmentRoot + lessonIds[0] + ".json");
      },
    ],
    [
      ({ put, lessonIds }) => {
        put(assessmentRoot + lessonIds[0] + ".json", {
          purpose: "LESSON_QUIZ",
          lessonId: lessonIds[0],
          count: 5,
          version: 2,
        });
      },
    ],
    [
      ({ put, assessment }) => {
        put(assessment, {
          purpose: "MODULE_QUIZ",
          moduleId,
          version: 1,
          count: 9,
        });
      },
    ],
  ];
  for (const [change, pattern] of cases) {
    const input = fixture();
    const options = change(input);
    assert.throws(() => input.build(options), pattern);
  }
});

const practice = {
  id: practiceId,
  slug: practiceId,
  moduleId,
  lessonIds: [moduleId + "-defect-management"],
  title: "Synthetic registration",
  description: "Review a test-only registration.",
  objectives: ["Identify an observed discrepancy."],
  context: "No user data is used in this fixture.",
  tasks: [{ id: "check", description: "Observe and record." }],
  type: "TESTING_SANDBOX",
  assessmentMethod: "SELF_ASSESSMENT",
  componentKey: "registration-report",
  engineVersion: 1,
  config: {
    minimumAliasLength: 4,
    maximumAliasLength: 12,
    minimumAge: 21,
    maximumAge: 67,
    defects: ["reject-upper-age"],
  },
  version: 1,
  status: "draft",
};
const draft = [{ lesson: { source: doc(practice.lessonIds[0], "lesson") } }];
function pickPractice({
  candidate = JSON.stringify(practice),
  base,
  units = draft,
} = {}) {
  return selectPracticePreview(
    {
      paths: (ref) => (ref === "base" && base ? [practiceSourcePath] : []),
      read(ref, path) {
        assert.equal(path, practiceSourcePath);
        return ref === "base" ? base : candidate;
      },
    },
    "base",
    "candidate",
    units,
  );
}

test("F05 Practice selects only the new canonical Draft; unrelated and unchanged runs are no-ops", () => {
  assert.equal(pickPractice({ units: [] }), null);
  const unrelated = doc("x", "lesson").replace(moduleId, "foundation-f06");
  assert.equal(
    pickPractice({ units: [{ lesson: { source: unrelated } }] }),
    null,
  );
  assert.equal(pickPractice({ base: JSON.stringify(practice) }), null);
  assert.deepEqual(pickPractice(), {
    id: practiceId,
    sources: [
      { path: practiceSourcePath, sha256: sha256(JSON.stringify(practice)) },
    ],
    routes: {
      vi: `/practice/${practiceId}/`,
      en: `/en/practice/${practiceId}/`,
    },
  });
  for (const changes of [
    { status: "published" },
    { version: 2 },
    { slug: "another" },
    { lessonIds: [] },
    { engineVersion: 2 },
    { config: { ...practice.config, maximumAge: 68 } },
  ])
    assert.throws(() =>
      pickPractice({ candidate: JSON.stringify({ ...practice, ...changes }) }),
    );
  assert.throws(() => pickPractice({ candidate: "invalid" }));
});

test("normal Practice route and catalog cannot expose this Draft in either locale", async () => {
  const root = await mkdtemp(join(tmpdir(), "f05-normal-"));
  try {
    const { routes } = pickPractice();
    for (const route of Object.values(routes)) {
      await mkdir(join(root, route), { recursive: true });
      await writeFile(join(root, route, "../index.html"), "Published catalog");
    }
    await assertPracticeNormalIsolation(root, routes);
    const leaked = join(root, routes.en, "index.html");
    await writeFile(leaked, "Unexpected Draft route");
    await assert.rejects(assertPracticeNormalIsolation(root, routes));
    await rm(leaked);
    await writeFile(join(root, routes.vi, "../index.html"), practiceId);
    await assert.rejects(
      assertPracticeNormalIsolation(root, routes),
      /leaked/u,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("Practice preview permits read-only access to only its exact loopback origin", () => {
  const origin = "http://127.0.0.1:3000";
  for (const method of ["GET", "HEAD"])
    assert.equal(
      allowPracticePreviewRequest(origin + "/resource", method, origin),
      true,
    );
  for (const [url, method] of [
    [origin + "/resource", "POST"],
    ["http://127.0.0.1:3001/", "GET"],
    ["https://external.invalid/", "GET"],
    ["not-a-url", "GET"],
    ["ws://127.0.0.1:3000/", "GET"],
    ["http://user@127.0.0.1:3000/", "GET"],
  ])
    assert.equal(allowPracticePreviewRequest(url, method, origin), false);
});
