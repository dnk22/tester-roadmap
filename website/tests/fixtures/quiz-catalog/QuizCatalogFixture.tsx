import { useCallback, useEffect, useRef, useState } from "react";
import QuizCatalog, {
  type QuizCatalogStart,
} from "../../../src/features/quiz/catalog/QuizCatalog.tsx";
import type { ReadQuizCatalog } from "../../../src/features/quiz/catalog/catalogReader.ts";
import type { QuizScope } from "../../../src/features/quiz/core/quizSchemas.ts";
import type { QuizMode } from "../../../src/features/data-core/dataContracts.ts";

const taxonomy = {
  domains: [
    {
      id: "d-one",
      label: "Chủ đề Một",
      description: "Dữ liệu kiểm thử cô lập.",
    },
    {
      id: "d-two",
      label: "Chủ đề Hai",
      description: "Dữ liệu kiểm thử cô lập.",
    },
  ],
  modules: [
    { id: "m-one", label: "Chương Một", domainId: "d-one" },
    { id: "m-two", label: "Chương Hai", domainId: "d-two" },
  ],
  lessons: [
    { id: "l-one", label: "Bài Một", moduleId: "m-one" },
    { id: "l-two", label: "Bài Hai", moduleId: "m-one" },
    { id: "l-three", label: "Bài Ba", moduleId: "m-two" },
  ],
};

type Request = { scope: QuizScope; mode: QuizMode; owner: string };
type Failure =
  "CONTENT_VERSION_MISMATCH" | "CONTENT_NOT_READY" | "NETWORK_ERROR";

export default function QuizCatalogFixture() {
  const requests = useRef<Request[]>([]);
  const starts = useRef<QuizCatalogStart[]>([]);
  const hold = useRef(false);
  const pending = useRef<
    { release: () => void; signal?: AbortSignal } | undefined
  >(undefined);
  const [override, setOverride] = useState<number>();
  const [owner, setOwner] = useState("guest");
  const [failure, setFailure] = useState<Failure>();
  const read = useCallback<ReadQuizCatalog>(
    async (scope, mode, signal) => {
      requests.current.push({ scope, mode, owner });
      if (hold.current) {
        hold.current = false;
        await new Promise<void>((release) => {
          pending.current = { release, signal };
        });
      }
      if (failure) return { ok: false, reason: failure };
      const total =
        scope.scopeType === "GLOBAL"
          ? 205
          : scope.scopeId === "d-two"
            ? 17
            : 12;
      const eligible =
        mode === "INCORRECT"
          ? 2
          : mode === "BOOKMARKED"
            ? scope.scopeId === "d-two"
              ? 7
              : 1
            : mode === "UNANSWERED"
              ? total - 1
              : total;
      return {
        ok: true,
        value: {
          scope,
          mode,
          revision: owner === "guest" ? "9007199254740993" : "9007199254740994",
          eligible:
            override ??
            (mode === "BOOKMARKED" && scope.scopeId === "l-three"
              ? 0
              : owner === "guest"
                ? eligible
                : eligible + 1),
          topicCounts:
            scope.scopeType === "GLOBAL"
              ? new Map([
                  ["d-one", 188],
                  ["d-two", 17],
                ])
              : new Map(),
        },
      };
    },
    [owner, failure, override],
  );

  useEffect(() => {
    const control = {
      requests: () => requests.current,
      starts: () => starts.current,
      available: setOverride,
      hold: () => {
        hold.current = true;
      },
      pending: () => Boolean(pending.current),
      aborted: () => Boolean(pending.current?.signal?.aborted),
      release: () => {
        pending.current?.release();
        pending.current = undefined;
      },
      swap: () => setOwner("account"),
      fail: (reason: Failure | undefined) => setFailure(reason),
    };
    Object.assign(window, { quizCatalogFixture: control });
  }, []);

  return (
    <QuizCatalog
      taxonomy={taxonomy}
      locale="vi"
      reader={read}
      ownerEpoch={owner}
      onStart={(input) => starts.current.push(input)}
    />
  );
}
