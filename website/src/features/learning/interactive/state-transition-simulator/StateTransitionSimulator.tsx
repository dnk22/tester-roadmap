import {
  useEffect,
  useReducer,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
} from "react";
import type { Locale } from "../../../../i18n/locales.ts";
import { DecisionFrame } from "../decision/DecisionFrame.tsx";
import type { StateTransitionSimulatorConfig } from "./stateTransitionConfig.ts";
import {
  B03_MATRIX,
  CELL_IDS,
  EDGE_IDS,
  EVENT_IDS,
  STATE_IDS,
  canCommit,
  cellId,
  createSimulation,
  predictionMatches,
  simulationReducer,
  type Action,
  type CellId,
  type Coverage,
  type EdgeId,
  type EventId,
  type Latest,
  type Mode,
  type Simulation,
  type StateId,
  type TraceRow,
} from "./stateTransitionModel.ts";
import {
  B03_ALT,
  B03_ART,
  B03_CAPTION,
  WIDE_MIN_WIDTH,
  type GraphTier,
} from "./stateTransitionArt.ts";
import "./state-transition-simulator.css";

const STATE_LABELS: Record<StateId, string> = {
  P: "P · Chờ thanh toán",
  D: "D · Đã thanh toán",
  C: "C · Hoàn tất",
  X: "X · Đã hủy",
};

const EVENT_LABELS: Record<EventId, string> = {
  pay: "pay · Thanh toán thành công",
  cancel: "cancel · Hủy đơn",
  receive: "receive · Nhận hàng",
};

const EDGE_LABELS: Record<EdgeId, string> = {
  "edge-P-pay": "P → D · pay",
  "edge-P-cancel": "P → X · cancel",
  "edge-D-receive": "D → C · receive",
};

const MODE_LABELS: Record<Mode, string> = {
  single: "Một Test Case",
  suite: "Bộ nhiều Test Case",
};

function cellName(cell: CellId): string {
  for (const from of STATE_IDS) {
    for (const event of EVENT_IDS) {
      if (cellId(from, event) === cell) {
        return STATE_LABELS[from] + " × " + EVENT_LABELS[event];
      }
    }
  }
  throw new Error("Unknown B03 cell");
}

const NONE = "Không có";

interface Props {
  id: string;
  config: StateTransitionSimulatorConfig;
  locale: Locale;
}

function stateNames(ids: readonly StateId[]) {
  return ids.map((id) => STATE_LABELS[id]).join("; ") || NONE;
}

function edgeNames(ids: readonly EdgeId[]) {
  return ids.map((id) => EDGE_LABELS[id]).join("; ") || NONE;
}

function cellNames(ids: readonly CellId[]) {
  return ids.map((id) => cellName(id)).join("; ") || NONE;
}

interface GraphRequest {
  tier: GraphTier;
  generation: number;
}

const INITIAL_GRAPH: GraphRequest = { tier: "compact", generation: 0 };

function matchingGraphImage(image: HTMLImageElement, tier: GraphTier) {
  const art = B03_ART[tier];
  return (
    image.complete &&
    image.currentSrc === new URL(art.url, image.ownerDocument.baseURI).href &&
    image.naturalWidth === art.width &&
    image.naturalHeight === art.height
  );
}

function useGraphTier() {
  const region = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const latestRequest = useRef(INITIAL_GRAPH);
  const [requested, setRequested] = useState(INITIAL_GRAPH);
  const [selected, setSelected] = useState(INITIAL_GRAPH);
  const [client, setClient] = useState(false);
  const [decoded, setDecoded] = useState<number | null>(null);
  const [requestFailed, setRequestFailed] = useState<number | null>(null);
  const [imageFailed, setImageFailed] = useState<number | null>(null);

  useEffect(() => {
    const element = region.current;
    if (!element) return;
    setClient(true);
    const measure = (width: number) => {
      const tier = width >= WIDE_MIN_WIDTH ? "wide" : "compact";
      if (latestRequest.current.tier === tier) return;
      const request = {
        tier,
        generation: latestRequest.current.generation + 1,
      } satisfies GraphRequest;
      latestRequest.current = request;
      setRequested(request);
    };
    measure(element.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => {
      if (entry) measure(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (requested.tier === selected.tier) return;
    let cancelled = false;
    const preload = new Image();
    const isCurrent = () =>
      !cancelled && latestRequest.current.generation === requested.generation;

    async function prepare() {
      try {
        preload.src = B03_ART[requested.tier].url;
        await preload.decode();
        if (!isCurrent()) return;
        if (!matchingGraphImage(preload, requested.tier)) {
          setRequestFailed(requested.generation);
          return;
        }
        setSelected((previous) =>
          isCurrent() && previous.tier !== requested.tier
            ? requested
            : previous,
        );
      } catch {
        if (isCurrent()) setRequestFailed(requested.generation);
      }
    }
    void prepare();
    return () => {
      cancelled = true;
    };
  }, [requested, selected.tier]);

  useEffect(() => {
    const image = imageRef.current;
    if (!image) return;
    let cancelled = false;
    async function confirmPaintedSource(image: HTMLImageElement) {
      try {
        await image.decode();
        if (cancelled) return;
        if (matchingGraphImage(image, selected.tier)) {
          setDecoded(selected.generation);
        } else {
          setImageFailed(selected.generation);
        }
      } catch {
        if (!cancelled) setImageFailed(selected.generation);
      }
    }
    void confirmPaintedSource(image);
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const decodedSource = decoded === selected.generation;
  const unsuitable = requested.tier === "compact" && selected.tier === "wide";
  const geometryReady = decodedSource && !unsuitable;
  const waitingForTier = requested.tier !== selected.tier;
  const failed =
    (waitingForTier && requestFailed === requested.generation) ||
    imageFailed === selected.generation;
  const loading = client && !failed && (waitingForTier || !decodedSource);
  const hideImage = unsuitable || (selected.generation > 0 && !decodedSource);
  const message = failed
    ? geometryReady
      ? "Chưa tải được cách hiển thị mới. Bạn vẫn có thể tra theo hình và bảng."
      : "Chưa tải được hình phù hợp. Bạn vẫn có thể dùng bảng trạng thái × sự kiện."
    : loading
      ? "Đang tải cách hiển thị phù hợp. Bạn vẫn có thể dùng bảng trạng thái × sự kiện."
      : null;
  return {
    region,
    imageRef,
    requestedTier: requested.tier,
    tier: selected.tier,
    geometryReady,
    loading,
    hideImage,
    message,
  };
}

function ModelGraph({ id, state }: { id: string; state: Simulation }) {
  const {
    region,
    imageRef,
    requestedTier,
    tier,
    geometryReady,
    loading,
    hideImage,
    message,
  } = useGraphTier();
  const art = B03_ART[tier];
  const rejected = state.caseCoverage.cells.filter((cell) =>
    STATE_IDS.some((from) =>
      EVENT_IDS.some(
        (event) =>
          cellId(from, event) === cell &&
          B03_MATRIX[from][event].kind === "rejected",
      ),
    ),
  );
  return (
    <div className="b03-model-region" ref={region} data-f04-part="graph-region">
      <figure
        className="b03-model-figure"
        data-f04-part="model-graph"
        data-b03-geometry-ready={geometryReady}
        data-b03-requested-tier={requestedTier}
        aria-busy={loading || undefined}
        aria-describedby={message ? id + "-graph-status" : undefined}
      >
        <div
          className="b03-model-art"
          style={{
            maxInlineSize: art.width,
            aspectRatio: `${art.width} / ${art.height}`,
          }}
        >
          <img
            ref={imageRef}
            data-f04-part="graph-image"
            data-tier={tier}
            data-b03-image-hidden={hideImage || undefined}
            src={art.url}
            width={art.width}
            height={art.height}
            alt={B03_ALT}
            decoding="async"
          />
          <svg
            data-f04-part="graph-overlay"
            className="b03-model-overlay"
            viewBox={`0 0 ${art.width} ${art.height}`}
            aria-hidden="true"
            focusable="false"
          >
            {STATE_IDS.map((id) => {
              const [x, y, width, height] = art.states[id];
              const current = state.current === id;
              const visited = state.caseCoverage.states.includes(id);
              return (
                <rect
                  key={id}
                  data-f04-key={id}
                  data-state-id={id}
                  data-f04-mark={current || visited ? "active" : undefined}
                  data-current={current || undefined}
                  data-visited={visited || undefined}
                  className="b03-state-mark"
                  x={x + 3}
                  y={y + 3}
                  width={width - 6}
                  height={height - 6}
                  rx={7}
                  strokeDasharray={current ? undefined : "5 3"}
                />
              );
            })}
            {EDGE_IDS.map((edge) => (
              <path
                key={edge}
                data-f04-key={edge}
                data-edge-id={edge}
                data-f04-mark={
                  state.caseCoverage.edges.includes(edge) ? "active" : undefined
                }
                data-latest={state.latest?.row.edge === edge || undefined}
                className="b03-edge-mark"
                pathLength={100}
                strokeDasharray="86 100"
                d={art.edges[edge]}
              />
            ))}
          </svg>
        </div>
        {message && (
          <p className="b03-graph-message" id={id + "-graph-status"}>
            {message}
          </p>
        )}
        <figcaption>{B03_CAPTION}</figcaption>
      </figure>
      <div className="b03-graph-legend">
        <p>
          <strong>Đang ở đây:</strong> {STATE_LABELS[state.current]}
        </p>
        <p>
          <strong>Trạng thái xuất hiện trong các bước đã thử:</strong>{" "}
          {stateNames(state.caseCoverage.states)}
        </p>
        <p>
          <strong>Cạnh đã đi qua:</strong> {edgeNames(state.caseCoverage.edges)}
        </p>
        <p>
          <strong>Ô đã thử và bị từ chối:</strong> {cellNames(rejected)}
        </p>
      </div>
    </div>
  );
}

function ModelMatrix({ state }: { state: Simulation }) {
  return (
    <div className="b03-matrix-region">
      <p className="interactive-caption">
        Cuộn ngang trong bảng nếu chưa thấy đủ các cột.
      </p>
      <div
        className="lc-table-scroll lc-table-scroll--matrix"
        role="region"
        aria-label="Bảng trạng thái × sự kiện B03, có thể cuộn ngang"
        tabIndex={0}
      >
        <table data-f04-part="model-matrix">
          <caption>Bảng trạng thái × sự kiện của B03</caption>
          <thead>
            <tr>
              <th scope="col">Trạng thái trước</th>
              {EVENT_IDS.map((event) => (
                <th key={event} scope="col">
                  {EVENT_LABELS[event]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STATE_IDS.map((from) => (
              <tr key={from} data-b03-state={from}>
                <th scope="row">
                  {STATE_LABELS[from]}
                  {state.current === from && (
                    <span className="b03-cell-evidence">Đang ở đây</span>
                  )}
                </th>
                {EVENT_IDS.map((event) => {
                  const cell = cellId(from, event);
                  const rule = B03_MATRIX[from][event];
                  const attempted = state.caseCoverage.cells.includes(cell);
                  return (
                    <td
                      key={cell}
                      data-b03-cell={cell}
                      data-f04-key={cell}
                      data-outcome={rule.kind}
                      data-f04-mark={attempted ? "active" : undefined}
                      data-latest={state.latest?.row.cell === cell || undefined}
                    >
                      {rule.kind === "accepted"
                        ? rule.to
                        : "Từ chối, vẫn " + from}
                      <span className="b03-cell-evidence">
                        {attempted
                          ? rule.kind === "accepted"
                            ? "Cạnh đã đi qua"
                            : "Ô đã thử và bị từ chối"
                          : "Chưa thử"}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PaperFallback() {
  return (
    <div className="b03-paper" data-f04-part="paper">
      <p>
        Bạn có thể làm bằng tay. Bắt đầu Test Case đầu tiên ở P với nhật ký
        trống. Trước mỗi sự kiện, ghi dự đoán. Sau đó đối chiếu với sơ đồ và
        bảng B03; ghi trạng thái trước, sự kiện, cách mô hình xử lý và trạng
        thái sau. Với mỗi Test Case mới, chuẩn bị đơn ở P. Đây là bước chuẩn bị,
        không phải một lần chuyển trạng thái. Giữ riêng từng nhật ký để gộp
        những mục khác nhau đã thử khi tính kết quả cả bộ.
      </p>
      <div
        className="lc-table-scroll b03-paper-scroll"
        role="region"
        aria-label="Nhật ký viết tay, có thể cuộn ngang"
        tabIndex={0}
      >
        <table data-f04-part="paper-log">
          <caption>Nhật ký viết tay cho từng Test Case</caption>
          <thead>
            <tr>
              <th scope="col">Bước</th>
              <th scope="col">Trạng thái trước</th>
              <th scope="col">Sự kiện bạn chọn</th>
              <th scope="col">Dự đoán: được chấp nhận không và đến đâu?</th>
              <th scope="col">Mô hình xử lý</th>
              <th scope="col">Trạng thái sau</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">1</th>
              <td>___</td>
              <td>___</td>
              <td>___</td>
              <td>___</td>
              <td>___</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RadioGroup<T extends string>({
  groupId,
  part,
  legend,
  values,
  labels,
  selected,
  disabled = false,
  promptRef,
  onSelect,
}: {
  groupId: string;
  part: "mode" | "event" | "acceptance" | "destination";
  legend: string;
  values: readonly T[];
  labels: Record<T, string>;
  selected: T | null;
  disabled?: boolean;
  promptRef?: RefObject<HTMLSpanElement | null>;
  onSelect: (value: T) => void;
}) {
  return (
    <fieldset
      className="decision-fieldset"
      data-f04-part={part}
      disabled={disabled}
    >
      <legend>
        {promptRef ? (
          <span ref={promptRef} tabIndex={-1} data-f04-part="prompt">
            {legend}
          </span>
        ) : (
          legend
        )}
      </legend>
      <div className="b03-option-grid">
        {values.map((value) => (
          <label key={value} className="decision-option">
            <input
              type="radio"
              name={groupId + "-" + part}
              value={value}
              checked={selected === value}
              onChange={() => onSelect(value)}
            />
            <span>{labels[value]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function outcomeLabel(row: TraceRow) {
  return row.outcome === "accepted" ? "Chấp nhận" : "Từ chối";
}

function predictionExplanation(row: TraceRow) {
  if (predictionMatches(row)) return "Cả hai dự đoán khớp với mô hình.";
  const prediction =
    row.predictedAcceptance === "yes" ? "chấp nhận" : "từ chối";
  return (
    "Bạn dự đoán " +
    prediction +
    ", trạng thái sau là " +
    STATE_LABELS[row.predictedDestination] +
    ". Mô hình cho " +
    outcomeLabel(row).toLowerCase() +
    ", trạng thái sau là " +
    STATE_LABELS[row.to] +
    "."
  );
}

function observation(row: TraceRow) {
  const premise =
    "Đã thử trong mô hình: " +
    EVENT_LABELS[row.event] +
    " ở " +
    STATE_LABELS[row.from];
  return row.outcome === "accepted"
    ? premise +
        " được chấp nhận, chuyển đến " +
        STATE_LABELS[row.to] +
        ". Bảng B03 có ô dẫn đến " +
        STATE_LABELS[row.to] +
        "."
    : premise +
        " bị từ chối, vẫn " +
        STATE_LABELS[row.from] +
        ". Bảng B03 không cho chuyển hợp lệ ở ô này.";
}

function LatestFeedback({ latest }: { latest: Latest }) {
  const { row, firstNewInvalid, repeatedInSuite } = latest;
  const label = cellName(row.cell);
  return (
    <div
      className="b03-latest decision-feedback"
      data-f04-part="latest"
      data-from={row.from}
      data-event={row.event}
      data-to={row.to}
      data-outcome={row.outcome}
      data-cell={row.cell}
      data-edge={row.edge ?? undefined}
    >
      <p>{observation(row)}</p>
      <p>{predictionExplanation(row)}</p>
      {row.cell === "D:cancel" && (
        <p>
          Ở D · Đã thanh toán, B03 không cho hủy. Mô hình từ chối và đơn vẫn ở
          D.
        </p>
      )}
      {firstNewInvalid && (
        <p>
          Ô {label} mới được thử. Mô hình từ chối, số ô đã thử tăng từ 3/12 lên
          4/12, còn số cạnh hợp lệ vẫn là 3/3.
        </p>
      )}
      {repeatedInSuite && (
        <p>
          Bộ test đã thử ô {label} trước đó. Nhật ký vẫn ghi lượt thử này, nhưng
          khi tính Test Coverage, mỗi ô chỉ được đếm một lần.
        </p>
      )}
    </div>
  );
}

function statusText(state: Simulation) {
  switch (state.notice) {
    case "initial":
      return "P là trạng thái bắt đầu. Bạn chưa thử sự kiện nào.";
    case "new-case":
      return state.mode === "suite"
        ? "Đơn mới ở P, nhật ký hiện tại trống. Test Coverage của cả bộ vẫn giữ nguyên."
        : "Đơn mới ở P, nhật ký hiện tại trống. Bạn chưa thử sự kiện nào trong Test Case này.";
    case "clear-single":
      return "Đã xóa nhật ký hiện tại và Test Coverage của Test Case đang thử. Đơn mới ở P.";
    case "clear-suite":
      return "Đã xóa nhật ký hiện tại và Test Coverage của cả bộ test. Đơn mới ở P, chế độ quay về Một Test Case.";
    case "committed": {
      const row = state.latest?.row;
      return row
        ? `Bước ${state.trace.length}: ${outcomeLabel(row)}; trạng thái sau: ${STATE_LABELS[row.to]}.`
        : "";
    }
  }
}

function CoveragePanel({
  scope,
  counts,
}: {
  scope: "case" | "suite";
  counts: Coverage;
}) {
  return (
    <section data-f04-part={`${scope}-coverage`} className="b03-coverage">
      <h4>
        {scope === "case"
          ? "Test Case hiện tại"
          : "Cả bộ Test Case đã thử trong mô hình"}
      </h4>
      <div className="b03-criteria">
        <div data-coverage="states" className="b03-criterion">
          <p>
            All States Coverage (đếm các trạng thái khác nhau xuất hiện trong
            các bước đã thử){" "}
            <strong
              data-f04-part={`${scope}-state-count`}
              data-count={counts.states.length}
              data-total={STATE_IDS.length}
            >
              {counts.states.length}/{STATE_IDS.length}
            </strong>
          </p>
          <p>
            Trạng thái xuất hiện trong các bước đã thử:{" "}
            {stateNames(counts.states)}
          </p>
          <p>
            Trạng thái chưa thử:{" "}
            {stateNames(STATE_IDS.filter((id) => !counts.states.includes(id)))}
          </p>
        </div>
        <div data-coverage="edges" className="b03-criterion">
          <p>
            Valid Transitions Coverage (0-switch: đếm từng chuyển trạng thái hợp
            lệ đã đi qua){" "}
            <strong
              data-f04-part={`${scope}-edge-count`}
              data-count={counts.edges.length}
              data-total={EDGE_IDS.length}
            >
              {counts.edges.length}/{EDGE_IDS.length}
            </strong>
          </p>
          <p>Cạnh đã đi qua: {edgeNames(counts.edges)}</p>
          <p>
            Cạnh chưa đi qua:{" "}
            {edgeNames(EDGE_IDS.filter((id) => !counts.edges.includes(id)))}
          </p>
        </div>
        <div data-coverage="cells" className="b03-criterion">
          <p>
            All Transitions Coverage (đếm các ô trạng thái–sự kiện khác nhau đã
            thử, kể cả ô bị từ chối){" "}
            <strong
              data-f04-part={`${scope}-cell-count`}
              data-count={counts.cells.length}
              data-total={CELL_IDS.length}
            >
              {counts.cells.length}/{CELL_IDS.length}
            </strong>
          </p>
          <p>Ô đã thử: {cellNames(counts.cells)}</p>
          <p>
            Ô chưa thử:{" "}
            {cellNames(CELL_IDS.filter((id) => !counts.cells.includes(id)))}
          </p>
        </div>
      </div>
    </section>
  );
}

function ActiveControls({
  id,
  state,
  dispatch,
  promptRef,
}: {
  id: string;
  state: Simulation;
  dispatch: Dispatch<Action>;
  promptRef: RefObject<HTMLSpanElement | null>;
}) {
  return (
    <div data-f04-part="active" className="b03-active">
      <RadioGroup
        groupId={id}
        part="mode"
        legend="Cách xem kết quả"
        values={["single", "suite"] as const}
        labels={MODE_LABELS}
        selected={state.mode}
        disabled={state.locked}
        onSelect={(mode) => dispatch({ type: "mode", mode })}
      />
      <p className="interactive-caption">
        Nếu muốn cộng dồn Test Coverage cho cả bộ, hãy chọn Bộ nhiều Test Case
        trước khi thử sự kiện đầu tiên. Mô hình giữ các mục đã đếm cho cả bộ,
        không lưu nhật ký của những Test Case trước.
      </p>
      <p className="interactive-caption">
        Khi bắt đầu Test Case mới, nhật ký hiện tại sẽ trống. Hãy ghi lại các
        bước muốn giữ trước khi bấm Bắt đầu Test Case mới.
      </p>
      {state.locked && (
        <p className="b03-lock-note">
          {state.trace.length
            ? "Bạn đang có kết quả ở chế độ này."
            : "Bạn đã thử sự kiện ở chế độ này."}{" "}
          Muốn đổi chế độ, hãy ghi lại các bước bạn muốn giữ. Sau đó bấm Xóa
          toàn bộ kết quả rồi chọn chế độ khác. Nếu chưa muốn xóa, bạn có thể
          tiếp tục ở chế độ hiện tại.
        </p>
      )}
      <RadioGroup
        groupId={id}
        part="event"
        legend="Chọn sự kiện"
        values={EVENT_IDS}
        labels={EVENT_LABELS}
        selected={state.draft.event}
        promptRef={promptRef}
        onSelect={(event) => dispatch({ type: "event", event })}
      />
      <RadioGroup
        groupId={id}
        part="destination"
        legend="Bạn dự đoán trạng thái sau là gì?"
        values={STATE_IDS}
        labels={STATE_LABELS}
        selected={state.draft.destination}
        onSelect={(destination) =>
          dispatch({ type: "destination", destination })
        }
      />
      <RadioGroup
        groupId={id}
        part="acceptance"
        legend="Bạn dự đoán sự kiện được xử lý thế nào?"
        values={["yes", "no"] as const}
        labels={{ yes: "Chấp nhận", no: "Từ chối" }}
        selected={state.draft.acceptance}
        onSelect={(acceptance) => dispatch({ type: "acceptance", acceptance })}
      />
      <p className="interactive-caption">
        Chọn một sự kiện và điền hai dự đoán để xem mô hình xử lý.
      </p>
      <div className="interactive-actions">
        <button
          type="button"
          className="tl-button tl-size-md"
          data-f04-part="commit"
          aria-disabled={!canCommit(state.draft)}
          onClick={() => dispatch({ type: "commit", nonce: state.nonce })}
        >
          Thử sự kiện
        </button>
        <button
          type="button"
          className="tl-button outline tl-size-md"
          data-f04-part="new-case"
          onClick={() => dispatch({ type: "new-case" })}
        >
          Bắt đầu Test Case mới
        </button>
        <button
          type="button"
          className="tl-button outline tl-size-md"
          data-f04-part="clear-all"
          onClick={() => dispatch({ type: "clear-all" })}
        >
          Xóa toàn bộ kết quả
        </button>
      </div>
      <p role="status" className="b03-status" data-f04-part="status">
        {statusText(state)}
      </p>
      {state.latest && <LatestFeedback latest={state.latest} />}
      <h4>Các bước đã thử trong mô hình</h4>
      <ol data-f04-part="trace" className="b03-trace">
        {state.trace.map((row, index) => (
          <li
            key={index}
            data-f04-part="trace-row"
            data-from={row.from}
            data-event={row.event}
            data-to={row.to}
            data-outcome={row.outcome}
            data-cell={row.cell}
            data-edge={row.edge ?? undefined}
          >
            <p>
              <strong>{STATE_LABELS[row.from]}</strong> ·{" "}
              {EVENT_LABELS[row.event]} · {outcomeLabel(row)} ·{" "}
              <strong>{STATE_LABELS[row.to]}</strong>
            </p>
            <p>{predictionExplanation(row)}</p>
          </li>
        ))}
      </ol>
      <CoveragePanel scope="case" counts={state.caseCoverage} />
      {state.suiteCoverage && (
        <CoveragePanel scope="suite" counts={state.suiteCoverage} />
      )}
    </div>
  );
}

export default function StateTransitionSimulator({
  id,
  config,
  locale,
}: Props) {
  const [state, dispatch] = useReducer(
    simulationReducer,
    undefined,
    createSimulation,
  );
  const blockId = id.replace(/^learning-interaction-/u, "");
  return (
    <div
      data-f04-family-root="state-transition-simulator"
      data-f04-family-id={blockId}
      className="b03-simulator"
      lang="vi"
    >
      {locale !== "vi" && (
        <p className="interactive-caption" lang="en">
          This synthetic example uses Vietnamese teaching content.
        </p>
      )}
      <p className="interactive-caption">
        Đây là mô hình đơn hàng B03, không phải ứng dụng thanh toán thật.
      </p>
      <p data-f04-part="current-state" data-state-id={state.current}>
        <strong>Trạng thái hiện tại:</strong> {STATE_LABELS[state.current]}
      </p>
      <ModelGraph id={id} state={state} />
      <ModelMatrix state={state} />
      <DecisionFrame locale="vi" fallback={<PaperFallback />}>
        {(promptRef) => (
          <ActiveControls
            id={id + "-" + config.model}
            state={state}
            dispatch={dispatch}
            promptRef={promptRef}
          />
        )}
      </DecisionFrame>
    </div>
  );
}
