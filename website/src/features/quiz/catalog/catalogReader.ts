import type { CatalogTaxonomy } from "../../content/catalogFilters.ts";
import type { ContentExpectation } from "../../data-core/contentExpectationV2.ts";
import {
  contentStateCompatibility,
  type ContentRegistryState,
} from "../../data-core/contentRegistryStateV2.ts";
import { readCompleteQuestionBank } from "../provider/readCompleteQuestionBank.ts";
import {
  DEFAULT_DATA_REQUEST_TIMEOUT_MS,
  withDataRequestDeadline,
} from "../../data-core/sync/requestDeadlineV2.ts";
import type { TargetDataResult } from "../../data-core/sync/errorsV2.ts";
import type { QuestionFacts } from "../core/quizContracts.ts";
import { filterQuizMode } from "../core/quizSampling.ts";
import { quizScopeSchema, type QuizScope } from "../core/quizSchemas.ts";
import type { QuizMode } from "../../data-core/dataContracts.ts";
import type { createQuestionBankProvider } from "../provider/questionBankProvider.ts";

import { catalogModes } from "./catalogOptions.ts";

export type CatalogReading = {
  scope: QuizScope;
  mode: QuizMode;
  revision: string;
  eligible: number;
  topicCounts: ReadonlyMap<string, number>;
};
export type ReadQuizFacts = (
  ids: readonly string[],
  signal?: AbortSignal,
) => Promise<TargetDataResult<ReadonlyMap<string, QuestionFacts>>>;

export type ReadQuizCatalog = (
  scope: QuizScope,
  mode: QuizMode,
  signal?: AbortSignal,
) => Promise<TargetDataResult<CatalogReading>>;

const canceled = { ok: false, reason: "CANCELLED" } as const;
const invalid = { ok: false, reason: "VALIDATION_ERROR" } as const;
const stale = { ok: false, reason: "CONTENT_VERSION_MISMATCH" } as const;
const incompatible = { ok: false, reason: "CONTENT_NOT_READY" } as const;

export function createQuizCatalogReader(input: {
  taxonomy: CatalogTaxonomy;
  expectation: ContentExpectation;
  readState(
    signal?: AbortSignal,
  ): Promise<TargetDataResult<ContentRegistryState>>;
  bank: ReturnType<typeof createQuestionBankProvider>;
  ownerIsCurrent(): boolean;
  readFacts: ReadQuizFacts;
  timeout?: number;
}): ReadQuizCatalog {
  const domains = new Set(input.taxonomy.domains.map(({ id }) => id));
  const modules = new Map(
    input.taxonomy.modules.map(({ id, domainId }) => [id, domainId]),
  );
  const lessons = new Map(
    input.taxonomy.lessons.map(({ id, moduleId }) => [id, moduleId]),
  );
  function isPublishedScope(scope: QuizScope) {
    switch (scope.scopeType) {
      case "GLOBAL":
        return scope.scopeId === "global";
      case "DOMAIN":
        return domains.has(scope.scopeId);
      case "MODULE":
        return modules.has(scope.scopeId);
      case "LESSON":
        return lessons.has(scope.scopeId);
    }
  }
  function allowsChild(scope: QuizScope, id: string) {
    switch (scope.scopeType) {
      case "GLOBAL":
        return domains.has(id);
      case "DOMAIN":
        return modules.get(id) === scope.scopeId;
      case "MODULE":
        return lessons.get(id) === scope.scopeId;
      case "LESSON":
        return false;
    }
  }
  function acceptsQuestion(scope: QuizScope, lessonId: string) {
    const moduleId = lessons.get(lessonId);
    const domainId = moduleId && modules.get(moduleId);
    if (!moduleId || !domainId || !domains.has(domainId)) return false;
    switch (scope.scopeType) {
      case "GLOBAL":
        return true;
      case "DOMAIN":
        return domainId === scope.scopeId;
      case "MODULE":
        return moduleId === scope.scopeId;
      case "LESSON":
        return lessonId === scope.scopeId;
    }
  }

  const read: ReadQuizCatalog = async (scope, mode, signal) => {
    const current = () => !signal?.aborted && input.ownerIsCurrent();
    if (!current()) return canceled;
    if (
      !quizScopeSchema.safeParse(scope).success ||
      !isPublishedScope(scope) ||
      !catalogModes.includes(mode)
    )
      return invalid;
    try {
      const first = await input.readState(signal);
      if (!current()) return canceled;
      if (!first.ok) return first;
      if (!contentStateCompatibility(input.expectation, first.value))
        return incompatible;
      const revision = first.value.questionBankRevision;
      // Overview groups are useful only at the genuinely unfiltered overview.
      // A scoped URL never performs a background/global discovery read.
      const summary = await input.bank.getSummary(scope, signal);
      if (!current()) return canceled;
      if (!summary.ok) return summary;
      if (summary.value.questionBankRevision !== revision) return stale;
      if (
        summary.value.groups.some(({ scopeId }) => !allowsChild(scope, scopeId))
      )
        return incompatible;
      let eligible = summary.value.total;
      if (mode !== "RANDOM" && mode !== "ALL" && eligible > 0) {
        let seen = 0;
        const bank = await readCompleteQuestionBank(
          scope,
          async (s, c, abort) => {
            if (!current()) return canceled;
            const page = await input.bank.getPage(s, c, 100, abort);
            if (!current()) return canceled;
            if (!page.ok) return page;
            if (page.value.questionBankRevision !== revision) return stale;
            seen += page.value.questions.length;
            if (
              seen > summary.value.total ||
              page.value.questions.some(
                ({ lessonId }) => !acceptsQuestion(scope, lessonId),
              )
            )
              return incompatible;
            return page;
          },
          ({ id }) => ({ id }),
          signal,
        );
        if (!current()) return canceled;
        if (!bank.ok) return bank;
        if (bank.value.length !== summary.value.total) return incompatible;
        const facts = await input.readFacts(
          bank.value.map(({ id }) => id),
          signal,
        );
        if (!current()) return canceled;
        if (!facts.ok) return facts;
        eligible = filterQuizMode(bank.value, mode, facts.value).length;
      }
      const last = await input.readState(signal);
      if (!current()) return canceled;
      if (!last.ok) return last;
      if (!contentStateCompatibility(input.expectation, last.value))
        return incompatible;
      if (last.value.questionBankRevision !== revision) return stale;
      const topicCounts = new Map<string, number>();
      if (scope.scopeType === "GLOBAL") {
        for (const id of domains) topicCounts.set(id, 0);
        for (const { scopeId, count } of summary.value.groups)
          topicCounts.set(scopeId, count);
      }
      return {
        ok: true,
        value: { scope, mode, revision, eligible, topicCounts },
      };
    } catch {
      return current() ? { ok: false, reason: "NETWORK_ERROR" } : canceled;
    }
  };
  return (scope, mode, signal) =>
    withDataRequestDeadline(
      (bounded) => read(scope, mode, bounded),
      input.timeout ?? DEFAULT_DATA_REQUEST_TIMEOUT_MS,
      signal,
    );
}
