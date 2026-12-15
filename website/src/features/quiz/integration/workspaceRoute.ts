import type { Locale } from "../../../i18n/locales.ts";
import {
  areaPath,
  filteredAreaPath,
  type ContentFilters,
} from "../../content/contentRoutes.ts";
import {
  createCatalogFilterResolver,
  type CatalogTaxonomy,
} from "../../content/catalogFilters.ts";
import { operationIdSchema } from "../../data-core/review/quizContractsV2.ts";
import type { QuizMode } from "../../data-core/dataContracts.ts";
import { quizModeSchema, type QuizScope } from "../core/quizSchemas.ts";
import type { QuizCatalogResume } from "../catalog/QuizCatalog.tsx";
import type { QuizHistoryDetail } from "./quizSnapshots.ts";

export const workspacePath = areaPath("quizzes") + "workspace/";
export function workspaceHref(
  locale: Locale,
  filters: ContentFilters,
  mode: QuizMode = "RANDOM",
  attempt?: string,
) {
  const scoped = filteredAreaPath("quizzes", filters, locale);
  const params = new URLSearchParams(scoped.split("?")[1] ?? "");
  params.set("mode", mode);
  if (attempt !== undefined)
    params.set("attempt", operationIdSchema.parse(attempt));
  return areaPath("quizzes", locale) + "workspace/?" + params;
}

export function parseWorkspace(
  params: URLSearchParams,
  taxonomy: CatalogTaxonomy,
) {
  const selection = createCatalogFilterResolver(taxonomy).parse(params);
  const attempt = params.get("attempt");
  const mode = quizModeSchema.safeParse(
    params.get("mode") ?? (attempt === null ? "RANDOM" : null),
  );
  if (
    !selection.ok ||
    !mode.success ||
    [...params.keys()].some(
      (k) =>
        !["domain", "module", "lesson", "mode", "attempt"].includes(k) ||
        params.getAll(k).length !== 1,
    ) ||
    (attempt !== null && !operationIdSchema.safeParse(attempt).success)
  )
    return;
  const intent: QuizCatalogResume = {
    purpose: "CUSTOM_QUIZ",
    scope: selection.scope,
    mode: mode.data,
    resumeOnly: true,
    ...(attempt ? { expectedAttemptId: attempt } : {}),
  };
  return { selection, intent };
}
export function workspaceScopeTitle(
  scope: QuizScope,
  taxonomy: CatalogTaxonomy,
) {
  const choices = {
    LESSON: taxonomy.lessons,
    MODULE: taxonomy.modules,
    DOMAIN: taxonomy.domains,
    GLOBAL: [],
  };
  return choices[scope.scopeType].find((row) => row.id === scope.scopeId)
    ?.label;
}
export function matchesHistory(
  history: QuizHistoryDetail,
  intent: QuizCatalogResume,
  id: string,
) {
  return (
    history.id === id &&
    history.purpose === intent.purpose &&
    history.scopeId === intent.scope.scopeId &&
    history.scopeType === intent.scope.scopeType &&
    history.quizMode === intent.mode &&
    history.assessmentVersion === null &&
    history.answers.length === history.totalQuestions &&
    history.answers.every(
      (answer, index) =>
        answer.position === index + 1 && !!answer.questionSnapshot,
    )
  );
}
