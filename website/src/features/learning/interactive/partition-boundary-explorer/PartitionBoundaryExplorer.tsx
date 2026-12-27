import { useEffect, useRef, useState, type RefObject } from "react";
import type { Locale } from "../../../../i18n/locales.ts";
import type {
  BandId,
  BvaConfig,
  EpConfig,
  PairConfig,
  PairId,
  PartitionBoundaryExplorerConfig,
} from "./explorerSchemas.ts";
import {
  bandFor,
  boundaryLayers,
  bvaProjection,
  confirmBva,
  epProjection,
  newBvaState,
  pairId,
  pairProjection,
  switchBva,
  togglePair,
  toggleSample,
  tupleId,
  type Mode,
  type Scope,
  type TupleId,
} from "./explorerModel.ts";
import "./partition-boundary-explorer.css";

const copy = {
  vi: {
    rule: "B01 xét mọi số nguyên q. Chấp nhận từ 1 đến 10, kể cả hai đầu; từ chối các số nguyên còn lại. Dải số chỉ hiển thị vài giá trị trong miền này.",
    bands: {
      low: "Vùng thấp (q ≤ 0)",
      allow: "Vùng chấp nhận (1 ≤ q ≤ 10)",
      high: "Vùng cao (q ≥ 11)",
    },
    treatment: { accept: "Mong đợi chấp nhận", reject: "Mong đợi từ chối" },
    epPrompt:
      "Hãy chọn các số để mỗi vùng có ít nhất một đại diện. Thử thêm một số vào vùng đã có đại diện và xem số vùng đã bao phủ có thay đổi không.",
    epPaperPrompt:
      "Một bạn chọn 5, 6 và 15. Vùng nào chưa có đại diện? Hãy chọn lại ba số sao cho mỗi vùng có đúng một đại diện. Vì sao không thể dùng 1,5 làm đại diện cho vùng còn thiếu?",
    epPaperTitle: "Đối chiếu bộ đại diện",
    epPaper:
      "5 và 6 cùng đại diện cho 1–10; 15 đại diện cho vùng từ 11 trở lên. Bộ {5, 6, 15} bao phủ 2 trong 3 vùng, thiếu vùng q ≤ 0. Giữ 5, giữ 15 và thay 6 bằng 0 thì bộ {0, 5, 15} bao phủ 3/3 vùng. Chọn −1 thay 0 cũng bao phủ được vùng thấp. Số 1,5 không thuộc miền số nguyên, nên không bổ sung được vùng nào theo B01.",
    outsideLabel: "Xem xét 1,5",
    outsideReason:
      "B01 chỉ xét số nguyên. Chưa có quy tắc cho 1,5; cần làm rõ riêng. Giá trị này không được tính vào ba vùng.",
    represented: "Đã chọn đại diện",
    unrepresented: "Chưa có đại diện",
    missingGroup: "Nhóm còn thiếu",
    epCoverage: "vùng có đại diện",
    epAdded: "Bạn chọn",
    epRemoved: "Bạn bỏ",
    duplicate:
      "Cùng vùng với một giá trị khác đã chọn; số vùng có đại diện không tăng.",
    still: "Vùng này vẫn có đại diện, nên số vùng đã bao phủ không đổi.",
    lost: "Vùng này không còn đại diện. Bạn có thể chọn một giá trị khác để bao phủ lại vùng này.",
    pairPrompt:
      "Hãy đánh dấu vài cặp sao cho mỗi phương thức xuất hiện ít nhất một lần và cả hai lựa chọn thành viên đều xuất hiện. Bạn có cần đánh dấu cả sáu cặp để làm được điều đó không?",
    pairRule:
      "Bạn có thể gửi cả sáu cặp đầu vào trong mô hình. Mô hình cho thấy riêng cách xử lý phương thức nhận hàng và dấu hiệu khách có phải thành viên hay không, kể cả khi phương thức bị từ chối. Gửi được đầu vào không có nghĩa đơn hàng hợp lệ.",
    pairCaption: "Sáu cặp có thể nhập trong mô hình minh họa",
    pairPaperPrompt:
      "Vẽ lại bảng trên giấy và đánh dấu các cặp bạn chọn. Sau đó đối chiếu ba số đếm: nhóm phương thức, nhóm thành viên và cặp đầu vào.",
    pairPaperTitle: "Xem một bộ ba cặp và cách đếm",
    pairPaper:
      "Ví dụ: chọn nhận tại điểm với khách là thành viên, giao qua đơn vị với khách không phải thành viên và phương thức khác với khách là thành viên. Bộ này bao phủ 3/3 nhóm phương thức, 2/2 nhóm thành viên nhưng chỉ 3/6 cặp. Đủ nhóm ở mỗi đầu vào không có nghĩa đã thử đủ mọi cặp.",
    methodLabel: "Phương thức",
    memberLabel: "Thành viên",
    pairLabel: "Tổ hợp",
    groupUnit: "nhóm",
    pairUnit: "cặp",
    missingPairs: "Cặp còn thiếu",
    available: "Có thể nhập",
    selected: "Đã chọn",
    notSelected: "Chưa chọn",
    pairing: "Bạn đã chọn",
    unpairing: "Bạn đã bỏ",
    remainingRepresentative: "Vẫn còn cặp đại diện ở",
    scopeLabel: "Phạm vi",
    criterionLabel: "Phương pháp",
    scope: { upper: "Chỉ mép trên (10/11)", both: "Cả hai mép B01" },
    mode: { two: "2-value BVA", three: "3-value BVA" },
    prompts: {
      "upper/two":
        "Hãy chọn những số cần có cho 2-value tại mép trên. Tìm điểm cuối còn được chấp nhận và điểm đầu bị từ chối.",
      "upper/three":
        "Hãy lần lượt tìm các giá trị biên ở mép trên và hai điểm kề mỗi giá trị đó. Gộp các số trùng rồi dự đoán tập cần có.",
      "both/two":
        "Ở mỗi mép, tìm hai số nguyên liền nhau mà B01 xử lý khác nhau. Bạn cần giữ hoặc bổ sung số nào để xét cả hai mép?",
      "both/three":
        "Hãy dự đoán tập cần có khi lấy từng giá trị biên cùng hai điểm kề ở cả mép trên và mép dưới. Nhớ gộp các số trùng.",
    },
    paperBvaIntro:
      "Xem quy tắc và dải số. Hãy viết bộ số bạn dự đoán ra giấy trước khi mở từng lời giải.",
    paperBva: [
      {
        scope: "upper",
        mode: "two",
        label: "Đối chiếu 2-value ở mép trên",
        prompt:
          "Viết tập điểm cần có. Vì sao bắt đầu từ mỗi giá trị biên lại dẫn đến cùng một bộ điểm?",
        body: "Xét 10 hay 11 trước cũng cho cùng cặp {10, 11}: một số được chấp nhận, số liền kề bị từ chối. Tập cần có là {10, 11}. Theo thiết kế, nếu chọn cả hai thì đạt 2/2 điểm theo 2-value ở mép trên. Theo B01, 10 được chấp nhận, 11 bị từ chối.",
        case: "Để viết Test Case (mô tả cách kiểm thử một tình huống, gồm dữ liệu và kết quả mong đợi), chuẩn bị nơi nhập số lượng q. Gửi q = 10 trong một lần, kiểm tra quyết định mong đợi là chấp nhận. Trong lần khác, gửi q = 11, mong đợi từ chối theo B01. Đây mới là thiết kế; chưa có kết quả thực tế.",
      },
      {
        scope: "upper",
        mode: "three",
        label: "Đối chiếu 3-value ở mép trên",
        prompt:
          "Với từng giá trị biên, viết hai điểm kề để lập tập 3-value. Số nào xuất hiện hai lần trong các nhóm bạn vừa viết?",
        body: "Quanh 10 có {9, 10, 11}; quanh 11 có {10, 11, 12}. Gộp thành {9, 10, 11, 12}, không đếm 10 và 11 hai lần. B01 chấp nhận 9 và 10; từ chối 11 và 12. Nếu chỉ chọn {10, 11}, thiết kế đạt 2/4 và thiếu 9, 12. Thêm 5 không làm tăng độ bao phủ dự kiến.",
      },
      {
        scope: "lower",
        mode: "two",
        label: "Đối chiếu 2-value ở mép dưới",
        prompt:
          "Ở mép dưới, hai số nguyên liền nhau nào nhận hai kết quả khác nhau? Dùng chúng để lập tập 2-value.",
        body: "Cần {0, 1}. Theo B01, 0 bị từ chối; 1 được chấp nhận.",
      },
      {
        scope: "lower",
        mode: "three",
        label: "Đối chiếu 3-value ở mép dưới",
        prompt:
          "Từ hai giá trị biên ở mép dưới, lấy các điểm liền kề theo 3-value, sau đó gộp các điểm trùng.",
        body: "Cần {−1, 0, 1, 2}. Theo B01, −1 và 0 bị từ chối; 1 và 2 được chấp nhận.",
      },
      {
        scope: "both",
        mode: "two",
        label: "Đối chiếu 2-value ở cả hai mép",
        prompt:
          "Dự đoán tập cần có ở cả hai mép. Giả sử bạn chỉ giữ bộ số theo 2-value ở mép trên, bạn còn thiếu gì?",
        body: "Cần {0, 1, 10, 11}. Chọn {10, 11} thì theo thiết kế đạt 2/4, còn thiếu 0 và 1. B01 chấp nhận 1, 10; từ chối 0, 11.",
      },
      {
        scope: "both",
        mode: "three",
        label: "Đối chiếu 3-value ở cả hai mép",
        prompt:
          "Tìm tập cần có khi mở rộng từng giá trị biên và gộp các nhóm. Nếu chỉ giữ bộ số theo 2-value ở mép trên, cần thêm gì và tỷ lệ dự kiến là bao nhiêu?",
        body: "Cần {−1, 0, 1, 2, 9, 10, 11, 12}. Chọn {10, 11} thì theo thiết kế đạt 2/8, còn thiếu −1, 0, 1, 2, 9 và 12. B01 chấp nhận 1, 2, 9, 10; từ chối −1, 0, 11, 12. Mỗi số chỉ được đếm một lần.",
      },
    ],
    check: "Kiểm tra lựa chọn",
    emptyConfirm: "Hãy chọn ít nhất một giá trị để đối chiếu.",
    selection: "Giá trị đã chọn",
    required: "Cần theo tiêu chí",
    missing: "Còn thiếu",
    extra: "Đã chọn nhưng ngoài tập cần có",
    chosenRequired: "Đã chọn và cần",
    selectedTotal: "giá trị cần có đã được chọn",
    around: "Quanh",
    edges: { lower: "Mép dưới", upper: "Mép trên" },
    middle: "Các số lược khỏi hình: 3–8",
    lowerSample: "Các số quanh mép dưới",
    upperSample: "Các số quanh mép trên",
    limit:
      "Các số tại hai đầu dải không phải đầu mút của miền; các vạch số kề nhau cách 1 đơn vị.",
    layerReason: "Gộp các điểm của từng lớp, mỗi số chỉ đếm một lần.",
    missingReason:
      "Các số còn thiếu nằm ở giá trị biên hoặc điểm kề theo phương pháp và phạm vi đang xét.",
    extraReason:
      "Các số chọn thêm vẫn thuộc miền B01 nhưng không thuộc tập cần có theo tiêu chí này, nên không làm tăng độ bao phủ dự kiến.",
    nextReason:
      "Thử chọn thêm một giá trị còn thiếu rồi đối chiếu lại. Kiểm tra xem số giá trị cần có đã chọn tăng bao nhiêu.",
    design: "Test Coverage theo thiết kế",
    notRun: "Chưa chạy test",
    none: "Không có",
    reset: "Chọn lại từ đầu",
    activate: "Dùng bảng chọn tương tác",
    resetStatus: "Đã xóa các lựa chọn.",
  },
  en: {
    rule: "B01 covers all integers q. Accept 1 through 10 inclusive; reject all other integers. The display contains only sample points.",
    bands: {
      low: "Lower partition (q ≤ 0)",
      allow: "Accepted partition (1 ≤ q ≤ 10)",
      high: "Upper partition (q ≥ 11)",
    },
    treatment: { accept: "Expected acceptance", reject: "Expected rejection" },
    epPrompt:
      "Select at least one representative from each partition. Add another value to an already represented partition and observe whether the number covered changes.",
    epPaperPrompt:
      "A tester chooses 5, 6 and 15. Identify the missing group and choose a set of three representatives. Why cannot 1.5 be used?",
    epPaperTitle: "Check the representatives",
    epPaper:
      "5 and 6 represent the same accepted partition. 15 represents the upper partition. These cover 2/3 partitions; q ≤ 0 is missing. Replace 6 with 0 or −1 to represent all 3/3. 1.5 is outside the integer domain.",
    outsideLabel: "Consider 1.5",
    outsideReason:
      "B01 covers integers only; the rule for 1.5 is unspecified. Clarify it separately. It does not represent a partition.",
    represented: "Represented",
    unrepresented: "Not represented",
    missingGroup: "Missing groups",
    epCoverage: "partitions represented",
    epAdded: "You chose",
    epRemoved: "You removed",
    duplicate:
      "Another selected value belongs to this partition; the count does not increase.",
    still: "Another value still represents this partition.",
    lost: "This partition no longer has a representative.",
    pairPrompt:
      "Choose pairs so each method appears at least once and both membership values appear. Do you need all six pairs?",
    pairRule:
      "All six pairs can be submitted in this model. Method handling and membership indication are independently observable, even if the method is rejected. This does not make all six orders valid.",
    pairCaption: "Six combinations that can be submitted",
    pairPaperPrompt:
      "Draw the matrix on paper and mark your choices before checking the separate counts.",
    pairPaperTitle: "Check a set of three pairs",
    pairPaper:
      "Choose pickup/yes, courier/no and other/yes. This represents 3/3 methods and 2/2 memberships, but only 3/6 pairs.",
    methodLabel: "Method",
    memberLabel: "Member",
    pairLabel: "Combinations",
    groupUnit: "groups",
    pairUnit: "pairs",
    missingPairs: "Missing pairs",
    available: "Can submit",
    selected: "Selected",
    notSelected: "Not selected",
    pairing: "You selected",
    unpairing: "You removed",
    remainingRepresentative: "A representative remains for",
    scopeLabel: "Scope",
    criterionLabel: "Technique",
    scope: { upper: "Upper edge only (10/11)", both: "Both B01 edges" },
    mode: { two: "2-value BVA", three: "3-value BVA" },
    prompts: {
      "upper/two":
        "Choose the 2-value targets for the upper edge. Find the last accepted and first rejected values.",
      "upper/three":
        "Find both boundary values at the upper edge and the neighbors of each; combine duplicates.",
      "both/two": "Find the adjacent pair at each change in treatment.",
      "both/three":
        "Find each boundary value and both neighboring points at both edges. Count duplicates only once.",
    },
    paperBvaIntro:
      "Write down your prediction before opening each separate check.",
    paperBva: [
      {
        scope: "upper",
        mode: "two",
        label: "Check upper 2-value",
        prompt: "Which pair spans the upper edge in either direction?",
        body: "The two anchors both yield {10, 11}; these two selections give designed 2/2. 10 is accepted, 11 rejected.",
        case: "Submit each as a separate planned test case with its expected result; no test has run.",
      },
      {
        scope: "upper",
        mode: "three",
        label: "Check upper 3-value",
        prompt: "Which values neighbor each anchor?",
        body: "Around 10: {9, 10, 11}; around 11: {10, 11, 12}. Union {9, 10, 11, 12}; selecting 10 and 11 gives 2/4, missing 9 and 12.",
      },
      {
        scope: "lower",
        mode: "two",
        label: "Check lower 2-value",
        prompt: "Which pair spans the lower edge?",
        body: "Required {0, 1}: 0 rejected, 1 accepted.",
      },
      {
        scope: "lower",
        mode: "three",
        label: "Check lower 3-value",
        prompt: "Combine the neighborhoods of the lower anchors.",
        body: "Required {−1, 0, 1, 2}: −1 and 0 rejected, 1 and 2 accepted.",
      },
      {
        scope: "both",
        mode: "two",
        label: "Check both 2-value",
        prompt: "Find both adjacent pairs.",
        body: "Required {0, 1, 10, 11}; selecting 10 and 11 gives 2/4, missing 0 and 1.",
      },
      {
        scope: "both",
        mode: "three",
        label: "Check both 3-value",
        prompt: "Combine both anchors at both edges.",
        body: "Required {−1, 0, 1, 2, 9, 10, 11, 12}; selecting 10 and 11 gives 2/8, missing −1, 0, 1, 2, 9 and 12.",
      },
    ],
    check: "Check selection",
    emptyConfirm: "Choose at least one value to check.",
    selection: "Selected values",
    required: "Required by criterion",
    missing: "Missing",
    extra: "Selected outside the required set",
    chosenRequired: "Selected and required",
    selectedTotal: "required values selected",
    around: "Around",
    edges: { lower: "Lower edge", upper: "Upper edge" },
    middle: "Values omitted from diagram: 3–8",
    lowerSample: "Values near the lower edge",
    upperSample: "Values near the upper edge",
    limit:
      "The sample endpoints are not domain endpoints; adjacent ticks are one unit apart.",
    layerReason: "Combine the points in each layer; count each once.",
    missingReason:
      "Missing values are boundary values or neighboring points according to the active technique and scope.",
    extraReason:
      "These additional values are in the B01 domain, but are not required by this criterion; the projected coverage does not increase.",
    nextReason:
      "Add a missing point and observe the remaining required values.",
    design: "By design",
    notRun: "Tests not run",
    none: "None",
    reset: "Start again",
    activate: "Use the interactive selection",
    resetStatus: "Selection cleared.",
  },
} satisfies Record<
  Locale,
  {
    rule: string;
    bands: Record<BandId, string>;
    treatment: Record<"accept" | "reject", string>;
    prompts: Record<TupleId, string>;
    paperBva: {
      scope: Scope | "lower";
      mode: Mode;
      label: string;
      prompt: string;
      body: string;
      case?: string;
    }[];
    [name: string]: unknown;
  }
>;

type Copy = (typeof copy)[Locale];
type FrameProps = {
  active: boolean;
  paperRef: RefObject<HTMLDivElement | null>;
  prompt: RefObject<HTMLParagraphElement | null>;
  offer: boolean;
  activate: () => void;
  c: Copy;
  id: string;
};

const format = (n: number) => String(n).replace("-", "−");
function list(values: readonly number[], empty: string) {
  return values.length ? values.map(format).join(", ") : empty;
}
function stringList(values: readonly string[], empty: string) {
  return values.length ? values.join("; ") : empty;
}
function Clear({ onClick, c }: { onClick: () => void; c: Copy }) {
  return (
    <button
      type="button"
      className="tl-button outline tl-size-md"
      data-f04-part="clear"
      onClick={onClick}
    >
      {c.reset}
    </button>
  );
}
function Activate({
  c,
  activate,
  offer,
}: Pick<FrameProps, "c" | "activate" | "offer">) {
  return offer ? (
    <button
      type="button"
      className="tl-button outline tl-size-md"
      data-f04-part="activate"
      onClick={activate}
    >
      {c.activate}
    </button>
  ) : null;
}

function Ep({ config, frame }: { config: EpConfig; frame: FrameProps }) {
  const { c, active, paperRef, prompt, offer, activate } = frame;
  const [values, setValues] = useState<ReadonlySet<number>>(new Set());
  const [reason, setReason] = useState("");
  const projection = epProjection(config, values);

  function select(value: number) {
    const band = bandFor(config.model, value);
    if (!band) return;
    const previous = values.has(value);
    const next = toggleSample(config, values, value);
    const another = [...next].some(
      (v) => v !== value && bandFor(config.model, v)?.id === band.id,
    );
    setValues(next);
    setReason(
      `${previous ? c.epRemoved : c.epAdded} ${format(value)}. ${c.bands[band.id]}. ${c.treatment[band.treatment]}. ${previous ? (another ? c.still : c.lost) : another ? c.duplicate : ""}`,
    );
  }

  return (
    <>
      <p data-f04-part="premise">{c.rule}</p>
      <p ref={prompt} tabIndex={-1} data-f04-part="prompt">
        {c.epPrompt}
      </p>
      <div data-f04-part="paper" ref={paperRef} hidden={active} inert={active}>
        <ul className="pbe-static-values">
          {config.candidates.map((value) => (
            <li key={value}>{format(value)}</li>
          ))}
        </ul>
        <p>{c.epPaperPrompt}</p>
        <details data-f04-part="paper-check">
          <summary>{c.epPaperTitle}</summary>
          <p>{c.epPaper}</p>
        </details>
        <Activate {...{ c, offer, activate }} />
      </div>
      {active && (
        <div data-f04-part="active" className="pbe-active">
          <div className="pbe-ep-bands" data-f04-part="candidates">
            {projection.groups.map(({ band, values: selected }) => (
              <section key={band.id} className="pbe-band">
                <h4>{c.bands[band.id]}</h4>
                <p>{c.treatment[band.treatment]}</p>
                <div className="pbe-buttons">
                  {config.candidates
                    .filter(
                      (value) => bandFor(config.model, value)?.id === band.id,
                    )
                    .map((value) => (
                      <button
                        key={value}
                        type="button"
                        className="tl-button outline tl-size-md pbe-toggle"
                        data-f04-part="ep-value"
                        data-f04-key={value}
                        data-value={value}
                        aria-pressed={values.has(value)}
                        onClick={() => select(value)}
                      >
                        {format(value)}
                      </button>
                    ))}
                </div>
                <p>
                  <strong>
                    {selected.length ? c.represented : c.unrepresented}
                  </strong>
                  {selected.length ? ": " + list(selected, c.none) : ""}
                </p>
              </section>
            ))}
          </div>
          <div className="pbe-buttons">
            <button
              type="button"
              className="tl-button outline tl-size-md"
              data-f04-part="ep-outside"
              onClick={() => setReason(c.outsideReason)}
            >
              {c.outsideLabel}
            </button>
          </div>
          <div role="status" aria-atomic="true" data-f04-part="status">
            <p data-f04-part="ep-coverage">
              <strong>
                {c.design}: {projection.represented.length}/3 {c.epCoverage}
              </strong>
            </p>
            <p
              data-f04-part={
                reason === c.outsideReason ? "ep-outside-reason" : undefined
              }
            >
              {reason}
            </p>
          </div>
          <p>
            {c.missingGroup}:{" "}
            {stringList(
              projection.missing.map((key) => c.bands[key]),
              c.none,
            )}
          </p>
          <p>{c.notRun}</p>
          <Clear
            c={c}
            onClick={() => {
              setValues(new Set());
              setReason("");
              prompt.current?.focus();
            }}
          />
        </div>
      )}
    </>
  );
}

function Pairs({ config, frame }: { config: PairConfig; frame: FrameProps }) {
  const { c, active, paperRef, prompt, offer, activate, id } = frame;
  const [chosen, setChosen] = useState<ReadonlySet<PairId>>(new Set());
  const [reason, setReason] = useState("");
  const projection = pairProjection(config, chosen);
  const methodLabel = (key: string) =>
    config.methods.find(({ id }) => id === key)?.label ?? key;
  const memberLabel = (key: string) =>
    config.memberships.find(({ id }) => id === key)?.label ?? key;
  function describePair(key: PairId) {
    const cell = config.pairs.find(
      ({ method, member }) => pairId(method, member) === key,
    );
    return cell
      ? methodLabel(cell.method) +
          ", " +
          c.memberLabel +
          " " +
          memberLabel(cell.member)
      : key;
  }
  function select(key: PairId) {
    const cell = config.pairs.find(
      ({ method, member }) => pairId(method, member) === key,
    );
    if (!cell) return;
    const method = config.methods.find(({ id }) => id === cell.method);
    const member = config.memberships.find(({ id }) => id === cell.member);
    if (!method || !member) return;
    const removing = chosen.has(key);
    const next = togglePair(config, chosen, key);
    setChosen(next);
    const nextProjection = pairProjection(config, next);
    const still = removing
      ? [
          ...(nextProjection.methods.includes(cell.method)
            ? [method.label]
            : []),
          ...(nextProjection.members.includes(cell.member)
            ? [c.memberLabel + " " + member.label]
            : []),
        ]
      : [];
    setReason(
      removing
        ? `${c.unpairing} ${describePair(key)}.${still.length ? " " + c.remainingRepresentative + " " + still.join("; ") + "." : ""}`
        : `${c.pairing} ${describePair(key)}. ${method.treatment}; ${member.treatment}.`,
    );
  }
  return (
    <>
      <p data-f04-part="premise">{c.pairRule}</p>
      <p ref={prompt} tabIndex={-1} data-f04-part="prompt">
        {c.pairPrompt}
      </p>
      <div className="pbe-matrix-wrap">
        <table className="pbe-matrix" data-f04-part="pairs-table">
          <caption>{c.pairCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{c.methodLabel}</th>
              {config.memberships.map(({ id: member, label }) => (
                <th
                  scope="col"
                  id={id + "-column-" + member}
                  key={member}
                  aria-label={c.memberLabel + " " + label}
                  aria-describedby={
                    active ? id + "-column-state-" + member : undefined
                  }
                >
                  {c.memberLabel} {label}
                  {active && (
                    <small
                      className="pbe-axis-state"
                      id={id + "-column-state-" + member}
                    >
                      {projection.members.includes(member)
                        ? c.represented
                        : c.unrepresented}
                    </small>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {config.methods.map(({ id: method, label }) => (
              <tr key={method}>
                <th
                  scope="row"
                  id={id + "-row-" + method}
                  aria-label={label}
                  aria-describedby={
                    active ? id + "-row-state-" + method : undefined
                  }
                >
                  {label}
                  {active && (
                    <small
                      className="pbe-axis-state"
                      id={id + "-row-state-" + method}
                    >
                      {projection.methods.includes(method)
                        ? c.represented
                        : c.unrepresented}
                    </small>
                  )}
                </th>
                {config.memberships.map(({ id: member, label: memberText }) => {
                  const key = pairId(method, member);
                  return (
                    <td
                      key={key}
                      headers={
                        id + "-row-" + method + " " + id + "-column-" + member
                      }
                    >
                      {active ? (
                        <button
                          type="button"
                          className="tl-button outline tl-size-md pbe-toggle"
                          aria-label={
                            label + ", " + c.memberLabel + " " + memberText
                          }
                          aria-pressed={chosen.has(key)}
                          data-f04-part="pair-cell"
                          data-f04-key={key}
                          data-pair={key}
                          onClick={() => select(key)}
                        >
                          {chosen.has(key) ? c.selected : c.notSelected}
                        </button>
                      ) : (
                        c.available
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div data-f04-part="paper" ref={paperRef} hidden={active} inert={active}>
        <p>{c.pairPaperPrompt}</p>
        <details data-f04-part="paper-check">
          <summary>{c.pairPaperTitle}</summary>
          <p>{c.pairPaper}</p>
        </details>
        <Activate {...{ c, offer, activate }} />
      </div>
      {active && (
        <div data-f04-part="active" className="pbe-active">
          <div role="status" aria-atomic="true" data-f04-part="status">
            <p>
              {c.design}:{" "}
              <strong data-f04-part="method-coverage">
                {c.methodLabel}: {projection.methods.length}/3 {c.groupUnit}
              </strong>
              ;{" "}
              <strong data-f04-part="member-coverage">
                {c.memberLabel}: {projection.members.length}/2 {c.groupUnit}
              </strong>
              ;{" "}
              <strong data-f04-part="pair-coverage">
                {c.pairLabel}: {projection.chosen.length}/6 {c.pairUnit}
              </strong>
              .
            </p>
            <p>{reason}</p>
          </div>
          <ul>
            <li>
              {c.missingGroup} ({c.methodLabel}):{" "}
              {stringList(projection.missingMethods.map(methodLabel), c.none)}
            </li>
            <li>
              {c.missingGroup} ({c.memberLabel}):{" "}
              {stringList(projection.missingMembers.map(memberLabel), c.none)}
            </li>
            <li>
              {c.missingPairs}:{" "}
              {stringList(projection.missingPairs.map(describePair), c.none)}
            </li>
          </ul>
          <p>{c.notRun}</p>
          <Clear
            c={c}
            onClick={() => {
              setChosen(new Set());
              setReason("");
              prompt.current?.focus();
            }}
          />
        </div>
      )}
    </>
  );
}

function Bva({ config, frame }: { config: BvaConfig; frame: FrameProps }) {
  const { c, active, paperRef, prompt, offer, activate, id } = frame;
  const [state, setState] = useState(newBvaState);
  const [notice, setNotice] = useState("");
  const tuple = tupleId(state.scope, state.mode);
  const result = bvaProjection(config, state);
  const expected = result
    ? [...new Set([...result.required, ...result.extra])].sort((a, b) => a - b)
    : [];
  const selected = config.candidates.filter((value) =>
    state.selection.has(value),
  );
  const change = (scope: Scope, mode: Mode) => {
    setState((old) => switchBva(old, scope, mode));
    setNotice("");
  };
  function choose(value: number) {
    setState((old) => ({
      ...old,
      selection: toggleSample(config, old.selection, value),
    }));
    setNotice("");
  }

  return (
    <>
      <p data-f04-part="premise">
        {c.rule} {c.limit}
      </p>
      <p ref={prompt} tabIndex={-1} data-f04-part="prompt">
        {active ? c.prompts[tuple] : c.paperBvaIntro}
      </p>
      <div data-f04-part="paper" ref={paperRef} hidden={active} inert={active}>
        <ol className="pbe-static-values">
          {config.candidates.map((value) => (
            <li key={value}>{format(value)}</li>
          ))}
        </ol>
        {c.paperBva.map((check) => (
          <section key={check.scope + "/" + check.mode}>
            <p>{check.prompt}</p>
            <details
              data-f04-part="paper-check"
              data-tuple={check.scope + "/" + check.mode}
            >
              <summary>{check.label}</summary>
              <p>{check.body}</p>
              {"case" in check && <p>{check.case}</p>}
            </details>
          </section>
        ))}
        <Activate {...{ c, offer, activate }} />
      </div>
      {active && (
        <div data-f04-part="active" className="pbe-active">
          <div className="pbe-criteria">
            <fieldset>
              <legend>{c.criterionLabel}</legend>
              {(["two", "three"] as const).map((mode) => (
                <label key={mode}>
                  <input
                    type="radio"
                    name={id + "-mode"}
                    value={mode}
                    data-f04-part="bva-criterion"
                    data-f04-key={mode}
                    checked={mode === state.mode}
                    onChange={() => change(state.scope, mode)}
                  />{" "}
                  {c.mode[mode]}
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>{c.scopeLabel}</legend>
              {(["upper", "both"] as const).map((scope) => (
                <label key={scope}>
                  <input
                    type="radio"
                    name={id + "-scope"}
                    value={scope}
                    data-f04-part="bva-scope"
                    data-f04-key={scope}
                    checked={scope === state.scope}
                    onChange={() => change(scope, state.mode)}
                  />{" "}
                  {c.scope[scope]}
                </label>
              ))}
            </fieldset>
          </div>
          <div className="pbe-track pbe-samples" data-f04-part="candidates">
            {config.candidates.map((value) => (
              <Sample
                value={value}
                key={value}
                config={config}
                c={c}
                selected={state.selection.has(value)}
                onClick={() => choose(value)}
              />
            ))}
          </div>
          <p data-f04-part="selection">
            {c.selection}: {list(selected, c.none)}
          </p>
          <div className="pbe-buttons">
            <button
              type="button"
              className="tl-button tl-size-md"
              data-f04-part="confirm"
              onClick={() => {
                if (!state.selection.size) setNotice(c.emptyConfirm);
                else {
                  setState(confirmBva);
                  setNotice("");
                }
              }}
            >
              {c.check}
            </button>
          </div>
          <div role="status" aria-atomic="true" data-f04-part="status">
            {notice && <p>{notice}</p>}
            {result && (
              <p data-f04-part="bva-coverage">
                <strong>
                  {c.design}: {c.scope[state.scope]}, {c.mode[state.mode]}:{" "}
                  <span data-f04-part="bva-coverage-count">
                    {result.chosen.length}/{result.required.length}
                  </span>{" "}
                  {c.selectedTotal}.
                </strong>
              </p>
            )}
          </div>
          {result && (
            <section data-f04-part="bva-result" className="pbe-result">
              <dl className="pbe-lists">
                <div>
                  <dt>{c.required}</dt>
                  <dd data-f04-part="bva-required">
                    {list(result.required, c.none)}
                  </dd>
                </div>
                <div>
                  <dt>{c.chosenRequired}</dt>
                  <dd>{list(result.chosen, c.none)}</dd>
                </div>
                <div>
                  <dt>{c.missing}</dt>
                  <dd data-f04-part="bva-missing">
                    {list(result.missing, c.none)}
                  </dd>
                </div>
                <div>
                  <dt>{c.extra}</dt>
                  <dd data-f04-part="bva-extra">
                    {list(result.extra, c.none)}
                  </dd>
                </div>
              </dl>
              <div data-f04-part="layers">
                {result.layers.map((layer) => (
                  <Layer
                    key={layer.anchor}
                    layer={layer}
                    config={config}
                    c={c}
                  />
                ))}
              </div>
              <p>{c.layerReason}</p>
              <p>
                {c.treatment.accept}:{" "}
                {list(
                  expected.filter(
                    (value) =>
                      bandFor(config.model, value)?.treatment === "accept",
                  ),
                  c.none,
                )}
                . {c.treatment.reject}:{" "}
                {list(
                  expected.filter(
                    (value) =>
                      bandFor(config.model, value)?.treatment === "reject",
                  ),
                  c.none,
                )}
                .
              </p>
              {result.missing.length > 0 && (
                <>
                  <p>{c.missingReason}</p>
                  <ul>
                    {result.missing.map((value) => (
                      <li key={value}>
                        {format(value)}:{" "}
                        {result.layers
                          .filter((layer) => layer.values.includes(value))
                          .map(
                            (layer) =>
                              c.edges[layer.edge] +
                              " · " +
                              c.around.toLowerCase() +
                              " " +
                              format(layer.anchor),
                          )
                          .join("; ")}
                      </li>
                    ))}
                  </ul>
                  <p data-f04-part="bva-next-missing">{c.nextReason}</p>
                </>
              )}
              {result.extra.length > 0 && <p>{c.extraReason}</p>}
            </section>
          )}
          <p>{c.notRun}</p>
          <Clear
            c={c}
            onClick={() => {
              setState(newBvaState());
              setNotice("");
              prompt.current?.focus();
            }}
          />
        </div>
      )}
    </>
  );
}

function trackRegion(value: number) {
  return value <= 2 ? "lower" : value >= 9 ? "upper" : "middle";
}

function Sample({
  value,
  config,
  c,
  selected,
  onClick,
}: {
  value: number;
  config: BvaConfig;
  c: Copy;
  selected: boolean;
  onClick: () => void;
}) {
  const band = bandFor(config.model, value);
  return (
    <>
      {(value === -1 || value === 3 || value === 9) && (
        <p className="pbe-compact-label">
          {value === -1
            ? c.lowerSample
            : value === 3
              ? c.middle
              : c.upperSample}
        </p>
      )}
      <button
        type="button"
        className="tl-button outline tl-size-md pbe-toggle pbe-sample"
        data-f04-part="bva-value"
        data-f04-key={value}
        data-value={value}
        data-region={trackRegion(value)}
        data-band={band?.id}
        aria-pressed={selected}
        onClick={onClick}
      >
        {format(value)}
      </button>
    </>
  );
}

function Layer({
  layer,
  config,
  c,
}: {
  layer: ReturnType<typeof boundaryLayers>[number];
  config: BvaConfig;
  c: Copy;
}) {
  return (
    <div className="pbe-layer" data-edge={layer.edge}>
      <p>
        <strong>
          {c.edges[layer.edge]} · {c.around} {format(layer.anchor)}
        </strong>
        : {list(layer.values, c.none)}
      </p>
      <div aria-hidden="true" className="pbe-track pbe-layer-track">
        {config.candidates.map((value) => (
          <span
            key={value}
            data-region={trackRegion(value)}
            data-mark={
              layer.values.includes(value)
                ? value === layer.values[0]
                  ? "start"
                  : value === layer.values.at(-1)
                    ? "end"
                    : "middle"
                : undefined
            }
          >
            {format(value)}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function PartitionBoundaryExplorer({
  id,
  config,
  locale,
}: {
  id: string;
  config: PartitionBoundaryExplorerConfig;
  locale: Locale;
}) {
  const c = copy[locale];
  const [phase, setPhase] = useState<"paper" | "offer" | "active">("paper");
  const paperRef = useRef<HTMLDivElement>(null);
  const prompt = useRef<HTMLParagraphElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const chosen = useRef(false);
  useEffect(() => {
    const element = root.current;
    const focused =
      element?.matches(":focus-within") ||
      paperRef.current?.querySelector("details[open]");
    setPhase(focused ? "offer" : "active");
  }, []);
  useEffect(() => {
    if (phase === "active" && chosen.current) prompt.current?.focus();
  }, [phase]);
  const frame: FrameProps = {
    c,
    id,
    active: phase === "active",
    offer: phase === "offer",
    paperRef,
    prompt,
    activate: () => {
      chosen.current = true;
      setPhase("active");
    },
  };
  return (
    <div
      ref={root}
      className="pbe-explorer"
      data-f04-family-root="partition-boundary-explorer"
      data-f04-family-id={id.replace(/^learning-interaction-/u, "")}
    >
      {config.view === "ep" ? (
        <Ep config={config} frame={frame} />
      ) : config.view === "pairs" ? (
        <Pairs config={config} frame={frame} />
      ) : (
        <Bva config={config} frame={frame} />
      )}
    </div>
  );
}
