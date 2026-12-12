import questionSet from "../../content/questions/demo-request.json";
import practice from "../../content/practices/demo-range.json";
import type { TargetType } from "../data-core/dataContracts.ts";
import type { LegacyContent } from "../data-core/learning/legacyPlan.ts";
import type { PracticeCatalog } from "../data-core/practice/practiceContract.ts";
import type {
  DemoQuizCatalog,
  DemoQuizDefinition,
} from "../data-core/review/quizContract.ts";

export const demoAssessment = questionSet;
export const DEMO_LESSON_ID = questionSet.lessonId;
export const DEMO_PRACTICE_ID = practice.id;
export const DEMO_REVISION = "1";
const definitions = new Map(
  demoAssessment.questions.map(
    (q) =>
      [
        q.id,
        {
          id: q.id,
          type: q.type === "multiple-choice" ? "multi-choice" : "single-choice",
          optionIds: q.options.map((option) => option.id),
          correctAnswerIds: q.correctAnswers,
        },
      ] as const,
  ),
);

const demoQuiz: DemoQuizDefinition = {
  version: DEMO_REVISION,
  questions: [...definitions.values()],
};
export const isDemoLesson = (id: string) =>
  id === DEMO_LESSON_ID || id === "demo-markdown";
const isDemoPractice = (id: string) => id === DEMO_PRACTICE_ID;

export const getDemoQuiz: DemoQuizCatalog = (scope, id) =>
  (scope === "LESSON" && id === DEMO_LESSON_ID) ||
  (scope === "PHASE" && id === practice.phaseId)
    ? demoQuiz
    : undefined;

export const getDemoPractice: PracticeCatalog = (id) =>
  isDemoPractice(id)
    ? {
        version: DEMO_REVISION,
        engineKey: "range-check",
        minimum: 1,
        maximum: 5,
      }
    : undefined;

export const isDemoTarget = (type: TargetType, id: string) => {
  if (type === "LESSON") return isDemoLesson(id);
  if (type === "PRACTICE") return isDemoPractice(id);
  return definitions.has(id);
};

export const legacyDemoCatalog: LegacyContent = {
  isLesson: isDemoLesson,
  isPractice: isDemoPractice,
  getQuestion(id) {
    const question = definitions.get(id);
    return question && { ...question, version: DEMO_REVISION };
  },
};
