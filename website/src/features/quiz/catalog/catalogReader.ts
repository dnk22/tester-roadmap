import type { CatalogTaxonomy } from "../../content/catalogFilters.ts";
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
const inconsistent = { ok: false, reason: "INTERNAL_ERROR" } as const;

export function createQuizCatalogReader(input: {
  taxonomy: CatalogTaxonomy;
  bank: ReturnType<typeof createQuestionBankProvider>;
  ownerIsCurrent(): boolean;
  readFacts: ReadQuizFacts;
  timeout?: number;
}): ReadQuizCatalog {
  const domains = new Set(input.taxonomy.domains.map(({ id }) => id));
  const read: ReadQuizCatalog = async (scope, mode, signal) => {
    const current = () => !signal?.aborted && input.ownerIsCurrent();
    if (!current()) return canceled;
    if (
      !quizScopeSchema.safeParse(scope).success ||
      !catalogModes.includes(mode)
    )
      return invalid;
    try {
      const summary = await input.bank.getSummary(scope, signal);
      if (!current()) return canceled;
      if (!summary.ok) return summary;
      const revision = summary.value.questionBankRevision;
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
            if (seen > summary.value.total) return inconsistent;
            return page;
          },
          ({ id }) => ({ id }),
          signal,
        );
        if (!current()) return canceled;
        if (!bank.ok) return bank;
        if (bank.value.length !== summary.value.total) return inconsistent;
        const facts = await input.readFacts(
          bank.value.map(({ id }) => id),
          signal,
        );
        if (!current()) return canceled;
        if (!facts.ok) return facts;
        eligible = filterQuizMode(bank.value, mode, facts.value).length;
      }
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
      async (bounded) => {
        const first = await read(scope, mode, bounded);
        return !first.ok && first.reason === "CONTENT_VERSION_MISMATCH"
          ? read(scope, mode, bounded)
          : first;
      },
      input.timeout ?? DEFAULT_DATA_REQUEST_TIMEOUT_MS,
      signal,
    );
}
