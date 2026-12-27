import { useReducer, useRef, type RefObject } from "react";
import type { Locale } from "../../../../i18n/locales.ts";
import type { CodeCoverageVisualizerConfig } from "./coverageConfig.ts";
import {
  coverageReducer,
  createCoverageState,
  currentCoverage,
  edgeIds,
  isComplete,
  statementIds,
  suiteCoverage,
  type Commit,
  type CoverageAction,
  type CoverageState,
} from "./coverageModel.ts";
import { CoverageRepresentation } from "./coverageGraph.tsx";
import { useHydrated } from "../useHydrated.ts";
import "./coverage.css";

const copy = {
  vi: {
    mode: "Cách xem kết quả",
    single: "Một Test Case",
    compare: "So sánh nhiều Test Case",
    member: "Người mua có phải thành viên?",
    T: "Có · member=true",
    F: "Không · member=false",
    edge: "Bạn dự đoán từ D sẽ đi theo cạnh nào?",
    s2: "Bạn dự đoán S2 có được thực hiện không?",
    yes: "Có thực hiện S2",
    no: "Không thực hiện S2",
    current: "Test Case hiện tại",
    suite: "Cả bộ test đã lần theo trong mô hình",
    path: "Đường vừa lần theo",
    statements: "Câu lệnh đã đi qua",
    edges: "Cạnh đã đi qua",
    missingEdges: "Cạnh còn thiếu",
    statementCoverage: "Statement Coverage (đếm câu lệnh đã đi qua)",
    branchCoverage: "Branch Coverage (đếm cạnh đã đi qua)",
    modelFee: "Phí theo mô hình",
    modelBoundary:
      "Đây là kết quả lần theo mô hình, không phải số đo từ một chương trình đang chạy.",
    commit: "Lần theo mô hình",
    clearCurrent: "Bắt đầu Test Case mới",
    clearAll: "Xóa toàn bộ kết quả",
    incomplete: "Chọn một đầu vào và điền hai dự đoán để xem đường đi.",
    clearCurrentStatus:
      "Chọn đầu vào mới. Test Case hiện tại chưa có đường đi.",
    modeBlocked: "Để đổi chế độ, hãy xóa toàn bộ kết quả trước.",
    correct: "Cả hai dự đoán khớp với đường vừa lần theo.",
    repeat:
      "Bạn vẫn thấy đường đi của Test Case này. Cả bộ không được tính thêm câu lệnh hay cạnh nào vì đã đi qua chúng trước đó.",
    TReason:
      "Câu trả lời ở D là T, nên đi E2 đến S2 và đổi phí thành 0. Mô hình đi qua S1, S2, S3 và các cạnh E1, E2, E4, E5. Cạnh E3 chưa đi qua trong Test Case này.",
    FReason:
      "Câu trả lời ở D là F, nên đi E3 thẳng đến S3, không thực hiện S2. Mô hình đi qua S1, S3 và các cạnh E1, E3, E5.",
    paper:
      "Bạn có thể lần theo sơ đồ bằng tay. Bắt đầu ở S1, ghi câu trả lời tại D, rồi ghi các câu lệnh và các cạnh theo thứ tự. Thử với khách là thành viên trước. Xem còn thiếu cạnh nào, rồi chọn đầu vào thứ hai. Viết dự đoán trước khi mở bảng đối chiếu. Khi tính cả bộ, mỗi câu lệnh và mỗi cạnh đã đi qua chỉ được đếm một lần.",
    modeHelp:
      "Chọn So sánh nhiều Test Case trước khi thử nếu muốn giữ kết quả để tính Test Coverage cho cả bộ.",
    pending:
      "Bạn có thể sửa đầu vào hoặc dự đoán. Kết quả và các số đếm chỉ cập nhật khi bạn bấm Lần theo mô hình.",
    mark: "Đường nét đậm, đứt quãng trên sơ đồ và các câu lệnh được đánh dấu tương ứng với lượt vừa lần theo.",
    completed: "Đã lần theo mô hình cho đầu vào đã chọn.",
    allCleared: "Đã xóa toàn bộ kết quả.",
    committedInput: "Đầu vào đã lần theo",
    noCurrent: "Test Case hiện tại chưa có đường đi.",
    unit: "nghìn đồng",
    yesShort: "có",
    noShort: "không",
  },
  en: {
    mode: "How to view results",
    single: "One test case",
    compare: "Compare multiple cases",
    member: "Is the buyer a member?",
    T: "Yes · member=true",
    F: "No · member=false",
    edge: "Which edge do you predict from D?",
    s2: "Do you predict that S2 will execute?",
    yes: "S2 executes",
    no: "S2 does not execute",
    current: "Current case",
    suite: "All traced test cases in the model",
    path: "Ordered trace",
    statements: "Statements visited",
    edges: "Edges visited",
    missingEdges: "Missing edges",
    statementCoverage: "Statement Coverage",
    branchCoverage: "Branch Coverage",
    modelFee: "Modeled fee",
    modelBoundary:
      "This is a model trace, not a measurement from a running program.",
    commit: "Trace the model",
    clearCurrent: "Start another case",
    clearAll: "Clear all results",
    incomplete:
      "Choose an input and make both predictions before viewing the trace.",
    clearCurrentStatus:
      "Choose a new input. The current case has no trace yet.",
    modeBlocked: "Clear all results before changing the mode.",
    correct: "Both predictions match the observed model trace.",
    repeat:
      "This case still shows its own trace; it adds no new statements or edges to the suite.",
    TReason:
      "D gives T, so E2 reaches S2 and sets the fee to 0. The model visits S1, S2, S3 and E1, E2, E4, E5. This case misses E3.",
    FReason:
      "D gives F, so E3 reaches S3 directly without executing S2. The model visits S1, S3 and E1, E3, E5.",
    paper:
      "Trace by hand. Start at S1; record the answer at D, the visited statements and each edge in order. Try membership first, identify the missing edge, and choose a second input. Write your prediction before opening the comparison. Count each distinct statement or edge only once in the suite.",
    modeHelp:
      "Choose Compare multiple cases before trying if you want to retain suite coverage.",
    pending:
      "Changing the input or prediction has not changed the trace or covered items.",
    mark: "Bold, dashed graph lines and marked code statements correspond to the committed trace.",
    completed: "Traced the model for the selected input.",
    allCleared: "All results cleared.",
    committedInput: "Committed input",
    noCurrent: "The current case has no trace yet.",
    unit: "thousand VND",
    yesShort: "executes",
    noShort: "does not execute",
  },
} as const;
type Labels = (typeof copy)[Locale];

interface Props {
  config: CodeCoverageVisualizerConfig;
  id: string;
  locale: Locale;
}

function RadioGroup<K extends string>({
  id,
  part,
  legend,
  options,
  value,
  onSelect,
  firstRef,
}: {
  id: string;
  part: string;
  legend: string;
  options: ReadonlyArray<{ key: K; label: string }>;
  value: K | null;
  onSelect: (value: K) => void;
  firstRef?: RefObject<HTMLInputElement | null>;
}) {
  return (
    <fieldset className="coverage-options" data-f04-part={part}>
      <legend>{legend}</legend>
      <div className="coverage-option-grid">
        {options.map(({ key, label }, index) => (
          <label className="coverage-option" key={key}>
            <input
              ref={index === 0 ? firstRef : undefined}
              type="radio"
              name={id + "-" + part}
              value={key}
              data-f04-key={key}
              checked={value === key}
              onChange={() => onSelect(key)}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Counts({
  scope,
  sets,
  labels,
}: {
  scope: "current" | "suite";
  sets: ReturnType<typeof currentCoverage>;
  labels: Labels;
}) {
  return (
    <dl className="coverage-counts">
      <div>
        <dt>{labels.statementCoverage}</dt>
        <dd data-f04-part={scope + "-statement-count"}>
          {sets.statements.length}/{statementIds.length}
        </dd>
      </div>
      <div>
        <dt>{labels.branchCoverage}</dt>
        <dd data-f04-part={scope + "-edge-count"}>
          {sets.edges.length}/{edgeIds.length}
        </dd>
      </div>
    </dl>
  );
}

function PredictionFeedback({
  current,
  labels,
  locale,
}: {
  current: Commit;
  labels: Labels;
  locale: Locale;
}) {
  const { draft, trace } = current;
  const predictedS2 =
    draft.predictedS2 === "yes" ? labels.yesShort : labels.noShort;
  const actualS2 =
    trace.executesS2 === "yes" ? labels.yesShort : labels.noShort;
  const explanation = current.predictionsMatch
    ? labels.correct
    : locale === "vi"
      ? `Bạn dự đoán ${draft.predictedEdge} và ${predictedS2} thực hiện S2. Mô hình đi ${trace.decision} và ${actualS2} thực hiện S2.`
      : `You predicted ${draft.predictedEdge} and that S2 ${predictedS2}. The model takes ${trace.decision} and S2 ${actualS2}.`;

  return (
    <div className="coverage-feedback" data-f04-part="feedback">
      <p>{explanation}</p>
      <p data-f04-part="reason">
        {trace.membership === "T" ? labels.TReason : labels.FReason}
      </p>
      {current.repeated && <p>{labels.repeat}</p>}
    </div>
  );
}

function CurrentResult({
  state,
  labels,
  locale,
}: {
  state: CoverageState;
  labels: Labels;
  locale: Locale;
}) {
  const { current } = state;
  const counts = currentCoverage(current);
  return (
    <section className="coverage-results" data-f04-part="current">
      <h4>{labels.current}</h4>
      <Counts scope="current" sets={counts} labels={labels} />
      {current === null ? (
        <p>{labels.noCurrent}</p>
      ) : (
        <>
          <p>
            <strong>{labels.committedInput}:</strong>{" "}
            {labels[current.trace.membership]}
          </p>
          <dl className="coverage-records">
            <dt>{labels.path}</dt>
            <dd data-f04-part="current-path">
              <ol className="coverage-path">
                {current.trace.edges.map((edge) => (
                  <li key={edge}>{edge}</li>
                ))}
              </ol>
            </dd>
            <dt>{labels.statements}</dt>
            <dd data-f04-part="current-statements">
              {current.trace.statements.join(", ")}
            </dd>
            <dt>{labels.edges}</dt>
            <dd data-f04-part="current-edges">
              {current.trace.edges.join(", ")}
            </dd>
            <dt>{labels.missingEdges}</dt>
            <dd data-f04-part="current-missing">
              {current.trace.missing.join(", ")}
            </dd>
            <dt>{labels.modelFee}</dt>
            <dd data-f04-part="current-fee">
              {current.trace.fee} {labels.unit}
            </dd>
          </dl>
          <PredictionFeedback
            current={current}
            labels={labels}
            locale={locale}
          />
        </>
      )}
    </section>
  );
}

function SuiteResult({
  state,
  labels,
}: {
  state: CoverageState;
  labels: Labels;
}) {
  const counts = suiteCoverage(state.seen);
  return (
    <section className="coverage-results" data-f04-part="suite">
      <h4>{labels.suite}</h4>
      <Counts scope="suite" sets={counts} labels={labels} />
      {state.seen.length > 0 && (
        <dl className="coverage-records">
          <dt>{labels.statements}</dt>
          <dd data-f04-part="suite-statements">
            {counts.statements.join(", ")}
          </dd>
          <dt>{labels.edges}</dt>
          <dd data-f04-part="suite-edges">{counts.edges.join(", ")}</dd>
        </dl>
      )}
    </section>
  );
}

function statusText(state: CoverageState, labels: Labels): string {
  switch (state.notice) {
    case "mode-blocked":
      return labels.modeBlocked;
    case "current-cleared":
      return labels.clearCurrentStatus;
    case "all-cleared":
      return labels.allCleared;
    case "committed":
      return labels.completed;
    case "incomplete":
      return labels.incomplete;
    case "pending":
      return state.current ? labels.pending : "";
    default:
      return "";
  }
}

export default function CodeCoverageVisualizer({ id, config, locale }: Props) {
  const hydrated = useHydrated();
  const [state, dispatch] = useReducer(
    coverageReducer,
    undefined,
    createCoverageState,
  );
  const labels = copy[locale];
  const modeFirst = useRef<HTMLInputElement>(null);
  const memberFirst = useRef<HTMLInputElement>(null);
  const rawId = id.slice("learning-interaction-".length);
  const canCommit = isComplete(state.draft);

  const clear = (
    action: Extract<CoverageAction, { type: "clear-current" | "clear-all" }>,
  ) => {
    dispatch(action);
    const target = action.type === "clear-current" ? memberFirst : modeFirst;
    target.current?.focus();
  };

  return (
    <div
      className="coverage-family"
      data-f04-family-root="code-coverage-visualizer"
      data-f04-family-id={rawId}
      data-fixture={config.fixture}
    >
      <CoverageRepresentation
        trace={state.current?.trace ?? null}
        locale={locale}
      />
      <p className="interactive-caption">{labels.modelBoundary}</p>
      <p className="coverage-paper" data-f04-part="paper" hidden={hydrated}>
        {labels.paper}
      </p>
      {hydrated && (
        <div className="coverage-active">
          <p data-f04-part="prompt">
            {canCommit ? labels.pending : labels.incomplete}
          </p>
          <RadioGroup
            id={id}
            part="mode"
            legend={labels.mode}
            options={
              [
                { key: "single", label: labels.single },
                { key: "compare", label: labels.compare },
              ] as const
            }
            value={state.mode}
            firstRef={modeFirst}
            onSelect={(value) => dispatch({ type: "mode", value })}
          />
          <p className="interactive-caption">{labels.modeHelp}</p>
          <RadioGroup
            id={id}
            part="membership"
            legend={labels.member}
            options={
              [
                { key: "T", label: labels.T },
                { key: "F", label: labels.F },
              ] as const
            }
            value={state.draft.membership}
            firstRef={memberFirst}
            onSelect={(value) => dispatch({ type: "membership", value })}
          />
          <RadioGroup
            id={id}
            part="predicted-edge"
            legend={labels.edge}
            options={
              [
                { key: "E2", label: "E2 · T" },
                { key: "E3", label: "E3 · F" },
              ] as const
            }
            value={state.draft.predictedEdge}
            onSelect={(value) => dispatch({ type: "predicted-edge", value })}
          />
          <RadioGroup
            id={id}
            part="predicted-s2"
            legend={labels.s2}
            options={
              [
                { key: "yes", label: labels.yes },
                { key: "no", label: labels.no },
              ] as const
            }
            value={state.draft.predictedS2}
            onSelect={(value) => dispatch({ type: "predicted-s2", value })}
          />
          <div className="interactive-actions coverage-actions">
            <button
              className="tl-button primary tl-size-md"
              type="button"
              data-f04-part="commit"
              disabled={!canCommit}
              onClick={() => dispatch({ type: "commit" })}
            >
              {labels.commit}
            </button>
            <button
              className="tl-button outline tl-size-md"
              type="button"
              data-f04-part="clear-current"
              onClick={() => clear({ type: "clear-current" })}
            >
              {labels.clearCurrent}
            </button>
            <button
              className="tl-button outline tl-size-md"
              type="button"
              data-f04-part="clear-all"
              onClick={() => clear({ type: "clear-all" })}
            >
              {labels.clearAll}
            </button>
          </div>
          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            data-f04-part="status"
            className="coverage-status"
          >
            {statusText(state, labels)}
          </p>
          {state.current && (
            <p className="interactive-caption">{labels.mark}</p>
          )}
          <CurrentResult state={state} labels={labels} locale={locale} />
          {state.mode === "compare" && (
            <SuiteResult state={state} labels={labels} />
          )}
        </div>
      )}
    </div>
  );
}
