import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { Locale } from "../../../../i18n/locales.ts";
import type { DecisionTableBuilderConfig } from "./decisionTableConfig.ts";
import {
  CASE_IDS,
  CLASS_CHOICES,
  DATA,
  FEE_CHOICES,
  FULL_RULES,
  SLOT_IDS,
  TUPLES,
  checkedTuples,
  coverage,
  duplicates,
  emptySlot,
  fullVisible,
  initialState,
  missingTuples,
  reducedVisible,
  reduceBuilder,
  resultFor,
  ruleFor,
  starterSuite,
  tupleOf,
  type Bit,
  type BuilderAction,
  type BuilderState,
  type CaseId,
  type CaseRecord,
  type ConditionChoice,
  type Fee,
  type Slot,
  type Tuple,
} from "./decisionTableModel.ts";
import "./decision-table-builder.css";

const CLASS_LABELS: Record<ConditionChoice, string> = {
  member: "Khách có phải thành viên không?",
  threshold: "Tổng tiền hàng có từ 500 nghìn đồng trở lên không?",
  output: "Phí giao hàng cần tính là bao nhiêu?",
};
const feeLabel = (fee: Fee) =>
  fee === 0 ? "Miễn phí giao hàng" : "Tính phí 30 nghìn đồng";
const slotLabel = (n: number) => "Cột " + (n + 1);
const dataLabel = (id: CaseId) =>
  (DATA[id].member ? "Thành viên" : "Không phải thành viên") +
  ", " +
  DATA[id].subtotal;
const tupleLabel = (tuple: Tuple) =>
  (tuple[0] === "T" ? "Là thành viên" : "Không phải thành viên") +
  " / " +
  (tuple[1] === "T" ? "đạt ngưỡng" : "dưới ngưỡng");
const REASONS: Record<Tuple, string> = {
  TT: "Ở cột này, khách là thành viên và tổng tiền cũng đạt ngưỡng. Chỉ cần một trong hai điều kiện thỏa là đủ, nên miễn phí giao hàng (0 nghìn đồng).",
  TF: "Ở cột này, tổng tiền dưới ngưỡng nhưng khách là thành viên. Điều kiện thành viên đã đủ, nên miễn phí giao hàng (0 nghìn đồng).",
  FT: "Ở cột này, khách không phải thành viên nhưng tổng tiền đạt ngưỡng. Điều kiện tổng tiền đã đủ, nên miễn phí giao hàng (0 nghìn đồng).",
  FF: "Ở cột này, khách không phải thành viên và tổng tiền dưới ngưỡng. Không điều kiện nào thỏa, nên phí là 30 nghìn đồng.",
};
const NEUTRAL =
  "Bộ test chưa bao phủ một quy tắc trong bảng đầy đủ. Hãy xem cột nào chưa có dữ liệu rồi chọn một đầu vào phù hợp.";

type TableRow = {
  label: ReactNode;
  cells: ReactNode[];
  key?: string;
  part?: string;
  descriptions?: readonly (string | undefined)[];
  cellParts?: readonly string[];
};
function NativeTable({
  id,
  caption,
  headers,
  groups,
  part,
  axis = false,
  rowHeading = true,
}: {
  id: string;
  caption: string;
  headers: string[];
  groups: readonly { label?: string; rows: readonly TableRow[] }[];
  part?: string;
  axis?: boolean;
  rowHeading?: boolean;
}) {
  const col = (i: number) => id + "-col-" + i;
  return (
    <div className="dt-table-frame">
      <p className="interactive-caption dt-scroll-hint">
        Nếu cần, cuộn ngang để xem các cột còn lại.
      </p>
      <div
        className={"lc-table-scroll dt-scroll" + (axis ? " dt-axis" : "")}
        role="region"
        aria-labelledby={id + "-caption"}
        tabIndex={0}
        data-f04-part={part}
      >
        <table className="dt-table">
          <caption id={id + "-caption"}>{caption}</caption>
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th key={i} id={col(i)} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((g, j) => (
            <tbody key={j}>
              {g.label && (
                <tr>
                  <th colSpan={headers.length} scope="rowgroup">
                    {g.label}
                  </th>
                </tr>
              )}
              {g.rows.map((row, i) => {
                const rowId = id + "-row-" + j + "-" + i;
                return (
                  <tr
                    key={row.key ?? i}
                    data-f04-part={row.part}
                    data-f04-key={row.key}
                  >
                    {rowHeading ? (
                      <th id={rowId} scope="row">
                        {row.label}
                      </th>
                    ) : (
                      <td headers={col(0)}>{row.label}</td>
                    )}
                    {row.cells.map((c, k) => (
                      <td
                        key={k}
                        headers={(rowHeading ? rowId + " " : "") + col(k + 1)}
                        aria-describedby={row.descriptions?.[k]}
                        data-f04-part={row.cellParts?.[k]}
                      >
                        {c}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  );
}
function ActionMark({ marked }: { marked: boolean }) {
  return (
    <>
      {marked && <span aria-hidden="true">X</span>}
      <span className="sr-only">
        {marked ? "Thực hiện" : "Không thực hiện"}
      </span>
    </>
  );
}
function RulesTable({
  id,
  reduced = false,
}: {
  id: string;
  reduced?: boolean;
}) {
  const tuples: readonly Tuple[] = reduced ? ["TT", "FT", "FF"] : TUPLES;
  const headers = reduced
    ? ["M (từ R1, R2)", "H (từ R3)", "L (từ R4)"]
    : [...FULL_RULES];
  const group = (label: string, cells: ReactNode[]) => ({ label, cells });
  return (
    <NativeTable
      id={id}
      caption={
        reduced
          ? "Bảng rút gọn: ba quy tắc khả thi"
          : "Bảng đầy đủ: bốn quy tắc khả thi"
      }
      headers={["Điều kiện / hành động", ...headers]}
      axis
      part={reduced ? "reduced-table" : "full-table"}
      groups={[
        {
          label: "Điều kiện",
          rows: [
            group(
              "Là thành viên?",
              tuples.map((t) => t[0]),
            ),
            group(
              "Tổng tiền hàng ≥ 500 nghìn?",
              tuples.map((t, i) =>
                reduced && i === 0 ? (
                  <>
                    <span aria-hidden="true">–</span>
                    <span className="sr-only">Không làm đổi hành động</span>
                  </>
                ) : (
                  t[1]
                ),
              ),
            ),
          ],
        },
        {
          label: "Hành động",
          rows: [
            group(
              "Miễn phí giao hàng",
              tuples.map((t) => <ActionMark marked={ruleFor(t).fee === 0} />),
            ),
            group(
              "Tính phí 30 nghìn đồng",
              tuples.map((t) => <ActionMark marked={ruleFor(t).fee === 30} />),
            ),
          ],
        },
        {
          rows: [
            group(
              "Phí mong đợi (nghìn đồng)",
              tuples.map((t) => ruleFor(t).fee),
            ),
          ],
        },
      ]}
    />
  );
}
function slotStatus(s: Slot) {
  if (s.checked)
    return s.checked.prediction === ruleFor(s.checked.tuple).fee
      ? "Khớp với B02"
      : "Chưa khớp với B02";
  if (s.member === null || s.threshold === null)
    return "Chưa chọn đủ hai điều kiện";
  if (s.prediction === null) return "Chưa dự đoán";
  return "Dự đoán của bạn, chưa kiểm tra";
}
function DraftTable({
  id,
  slots,
  paper = false,
  feedbackPrefix,
}: {
  id: string;
  slots: readonly Slot[];
  paper?: boolean;
  feedbackPrefix?: string;
}) {
  const rows: TableRow[] = [
    {
      label: "Cách tính phí",
      cells: slots.map((s) =>
        s.prediction === null ? "Chưa dự đoán" : feeLabel(s.prediction),
      ),
    },
  ];
  if (!paper)
    rows.push({
      label: "Trạng thái",
      cells: slots.map(slotStatus),
      descriptions: slots.map((s, i) =>
        feedbackPrefix && (s.checked || s.needed)
          ? feedbackPrefix + "-" + (i + 1)
          : undefined,
      ),
    });
  return (
    <NativeTable
      id={id}
      caption="Bảng đang lập: bốn cột cho bốn tổ hợp"
      headers={["Điều kiện / hành động", ...SLOT_IDS.map(slotLabel)]}
      axis
      part="draft-table"
      groups={[
        {
          label: "Điều kiện",
          rows: [
            {
              label: "Là thành viên?",
              cells: slots.map((s) => s.member ?? "Chưa chọn"),
            },
            {
              label: "Tổng tiền hàng ≥ 500 nghìn?",
              cells: slots.map((s) => s.threshold ?? "Chưa chọn"),
            },
          ],
        },
        { label: "Hành động bạn dự đoán", rows },
      ]}
    />
  );
}
function PaperDetail({
  part,
  keyId,
  summary,
  children,
}: {
  part: string;
  keyId?: string;
  summary: string;
  children: ReactNode;
}) {
  return (
    <details
      suppressHydrationWarning
      className="decision-self-check dt-detail"
      data-f04-part={part}
      data-f04-key={keyId}
    >
      <summary>{summary}</summary>
      <div data-pagefind-ignore="all">{children}</div>
    </details>
  );
}
function Premise() {
  return (
    <div data-f04-part="premise">
      <p>
        <strong>B02: Tính phí giao hàng của một cửa hàng giả lập.</strong> Tổng
        tiền hàng là số nguyên không âm, tính bằng nghìn đồng. Mốc 500 là
        500.000 đồng và được tính vào nhóm đạt ngưỡng. Cửa hàng miễn phí giao
        hàng nếu khách là thành viên <strong>hoặc</strong> tổng tiền hàng từ 500
        nghìn đồng trở lên. Các trường hợp còn lại tính phí 30 nghìn đồng. Cả
        bốn tổ hợp giữa tư cách thành viên và việc đạt ngưỡng đều có thể xảy ra.
        Ví dụ không xét mã giảm giá, khu vực giao hàng, thuế hay làm tròn tiền.
      </p>
      <p>
        B02 là <strong>Test Basis</strong> (căn cứ dùng để thiết kế kiểm thử).
        Khi cần biết phí nào được mong đợi ở một tình huống cụ thể, bạn đối
        chiếu tình huống đó với B02. Yêu cầu đã thống nhất này cũng là{" "}
        <strong>Test Oracle</strong> (căn cứ để xác định kết quả mong đợi).
      </p>
      <p>
        Mỗi cột bạn lập là một <strong>Decision Rule</strong> (quy tắc nối một
        tổ hợp điều kiện với các hành động tương ứng). Đọc từ trên xuống: xem cả
        hai dòng điều kiện, rồi mới xem hệ thống cần làm gì. Hai dòng này không
        phải hai bước chạy test.
      </p>
      <p>
        <strong>Limited-entry decision table</strong> (bảng dùng các lựa chọn
        có/không cho điều kiện và hành động) phù hợp với bài này. Điền{" "}
        <strong>T</strong> nếu điều kiện được đáp ứng và <strong>F</strong> nếu
        không. T/F không nói test đạt hay không. Ở phần hành động của{" "}
        <strong>bảng đã giải</strong>, <strong>X</strong> đánh dấu việc phải
        làm; ô trống là việc đã xác định không làm. Trong lúc lập, hãy để câu
        chưa trả lời ở trạng thái <strong>Chưa dự đoán</strong>, đừng ghi ô
        trống thay cho phần chưa dự đoán.
      </p>
      <p>
        Một quy tắc ở bài toán khác có thể yêu cầu nhiều hành động cùng lúc.
        Riêng B02, mỗi cột chọn đúng một trong hai cách tính phí. Nếu một cột
        khả thi chưa có hành động trong yêu cầu, hãy ghi câu hỏi cần làm rõ; nếu
        hai đoạn yêu cầu chỉ hai cách xử lý khác nhau cho cùng một cột, đưa cả
        tổ hợp và hai đoạn đó cho người phụ trách yêu cầu xác nhận. Đừng tự chọn
        một cách xử lý hoặc coi tổ hợp ấy là không thể xảy ra.
      </p>
    </div>
  );
}
function FullExplanation({ id }: { id: string }) {
  return (
    <div data-f04-part="canonical">
      <RulesTable id={id} />
      <p>
        Hãy đọc R3: khách không phải thành viên, nhưng tổng tiền đạt ngưỡng. Vì
        B02 dùng <strong>hoặc</strong>, chỉ cần điều kiện về tổng tiền thỏa là
        đủ. Dấu X nằm ở dòng miễn phí. Dòng cuối ghi số tiền mong đợi để sau này
        bạn đối chiếu được, chứ không phải hành động thứ ba.
      </p>
      <p>
        Nếu giữ tổng tiền ở 499 nghìn đồng rồi đổi tư cách thành viên, bạn đi từ
        R4 sang R2: phí mong đợi đổi từ 30 xuống 0. So sánh hai cột như vậy giúp
        bạn thấy điều mà một bài test chỉ đổi tổng tiền có thể bỏ qua.
      </p>
      <p>
        Bảng cũng cho thấy chỗ yêu cầu còn thiếu. Giả sử một bản nháp chỉ ghi
        điều kiện miễn phí và bỏ câu về phí cho các trường hợp còn lại. R4 vẫn
        khả thi nhưng chưa có phí mong đợi. Câu hỏi gửi người phụ trách yêu cầu
        là: “Khách không phải thành viên và mua dưới 500 nghìn đồng thì tính phí
        bao nhiêu?”. Đây chỉ là ví dụ về bản nháp thiếu yêu cầu; B02 đã quy định
        rõ.
      </p>
    </div>
  );
}
function MergeContext() {
  return (
    <p>
      Hai cột có thể cùng dẫn đến một hành động. Trước khi gộp, hãy hỏi: điều
      kiện nào đổi giữa hai cột, và có hành động nào đổi theo không? Nếu giữ
      nguyên các điều kiện khác mà đổi giá trị của điều kiện đang xét vẫn không
      làm đổi bất kỳ hành động nào, bạn có thể ghi – ở điều kiện ấy trong quy
      tắc gộp. Dấu này không phải F: điều kiện vẫn có giá trị, chỉ là giá trị đó
      không làm đổi kết quả của quy tắc đang xét.
    </p>
  );
}
function ReducedExplanation({ id }: { id: string }) {
  return (
    <div data-f04-part="reduced">
      <RulesTable id={id} reduced />
      <p>
        R1 và R2 đều có thể xảy ra. Cả hai cùng có hành động miễn phí và không
        tính phí 30 nghìn, nên gộp thành M mà không bỏ tình huống nào. Ở R3 và
        R4, khi khách không phải thành viên, đạt hay không đạt ngưỡng làm phí
        đổi. Vì vậy, giữ H và L riêng.
      </p>
      <p>
        Đừng gộp R2 với R3 chỉ vì cùng miễn phí. Hai cột này khác ở{" "}
        <strong>cả hai</strong> điều kiện. Nếu thay cả hai bằng dấu –, quy tắc
        mới còn nhận cả R4, vốn phải tính phí. Bảng trên là một cách rút gọn giữ
        nguyên quy tắc B02, không phải cách duy nhất.
      </p>
    </div>
  );
}
function PaperA({ id }: { id: string }) {
  return (
    <section className="dt-band" data-f04-part="paper">
      <h4>Tự lập bảng quyết định</h4>
      <p>
        Điều kiện là câu hỏi về đầu vào. Hành động là việc hệ thống phải làm dựa
        trên câu trả lời. Hãy chọn hai thông tin mà hệ thống dùng để tính phí:
      </p>
      <ul>
        {CLASS_CHOICES.map((k) => (
          <li key={k}>{CLASS_LABELS[k]}</li>
        ))}
      </ul>
      <p>
        Với mỗi cột, hãy ghi T hoặc F cho từng điều kiện trên giấy. Đọc lại cả
        cặp rồi ghi dự đoán: Miễn phí giao hàng hay Tính phí 30 nghìn đồng?
        Trước khi xem lời giải, tự so các cột để tìm cặp bị trùng hoặc còn
        thiếu.
      </p>
      <DraftTable id={id + "-draft"} slots={SLOT_IDS.map(emptySlot)} paper />
      <p>
        Nếu bạn làm bằng tay, hãy vẽ khung với bốn cột, điền hai dòng điều kiện
        và chọn hành động cho từng cột. So lại để chắc rằng bạn có bốn cặp khác
        nhau, rồi chủ động mở <strong>Xem bảng mẫu và lý do</strong>.
      </p>
      <PaperDetail part="paper-a-reveal" summary="Xem bảng mẫu và lý do">
        <FullExplanation id={id + "-full"} />
        <MergeContext />
        <p>
          So R1 với R2. Sau khi xem bảng đầy đủ, hãy chỉ ra dòng điều kiện thay
          đổi. Bạn sẽ gộp hai cột, giữ nguyên hai cột hay loại một cột vì không
          thể xảy ra? Sau đó, xem R3 và R4: đổi đúng điều kiện đó ở cặp này có
          còn giữ nguyên hành động không?
        </p>
        <PaperDetail part="paper-b-reveal" summary="Xem bảng rút gọn và lý do">
          <ReducedExplanation id={id + "-reduced"} />
        </PaperDetail>
      </PaperDetail>
    </section>
  );
}
function IndependentExamples({ id }: { id: string }) {
  return (
    <div className="dt-examples">
      <section className="dt-band">
        <h4>Khi yêu cầu thật sự không cho phép một tổ hợp</h4>
        <p>
          Xét một ví dụ khác, không liên quan đến phí B02: ở bước đã hoàn tất
          chọn cách nhận hàng, khách phải chọn <strong>đúng một</strong> trong
          hai cách: nhận tại cửa hàng hoặc giao tận nơi.
        </p>
        <NativeTable
          id={id + "-one-prompt"}
          caption="Bốn tổ hợp chọn cách nhận hàng"
          headers={["Tổ hợp cần xét", "Nhận tại cửa hàng?", "Giao tận nơi?"]}
          groups={[
            {
              rows: TUPLES.map((t, i) => ({
                label: i + 1,
                cells: [t[0], t[1]],
              })),
            },
          ]}
        />
        <p>
          Với cặp cả hai đều T và cặp cả hai đều F, bạn sẽ giữ, gộp hay loại
          khỏi bảng các quy tắc khả thi? Hãy giải thích bằng từ “đúng một” trước
          khi mở <strong>Xem tổ hợp nào có thể xảy ra</strong>.
        </p>
        <PaperDetail
          part="independent-example"
          keyId="one"
          summary="Xem tổ hợp nào có thể xảy ra"
        >
          <NativeTable
            id={id + "-one-result"}
            caption="Tính khả thi khi phải chọn đúng một cách nhận hàng"
            rowHeading={false}
            headers={[
              "Nhận tại cửa hàng?",
              "Giao tận nơi?",
              "Khả thi?",
              "Vì sao?",
            ]}
            groups={[
              {
                rows: [
                  {
                    label: "T",
                    cells: ["T", "Không", "Chọn cả hai, không phải đúng một."],
                  },
                  {
                    label: "T",
                    cells: ["F", "Có", "Chỉ chọn nhận tại cửa hàng."],
                  },
                  { label: "F", cells: ["T", "Có", "Chỉ chọn giao tận nơi."] },
                  {
                    label: "F",
                    cells: [
                      "F",
                      "Không",
                      "Đã hoàn tất bước chọn nhưng không chọn cách nào.",
                    ],
                  },
                ],
              },
            ]}
          />
          <p>
            <strong>Loại</strong> T/T và F/F khỏi bảng quy tắc khả thi vì chúng
            trái với ràng buộc, không phải vì chúng ít gặp hay có chung kết quả.
            Nếu yêu cầu chỉ nói “tối đa một”, thì riêng điều đó không đủ để loại
            F/F. Nếu muốn gửi dữ liệu có cả hai lựa chọn để kiểm thử việc tiếp
            nhận dữ liệu, bạn cần một yêu cầu riêng để biết hệ thống phải xử lý
            thế nào.
          </p>
        </PaperDetail>
      </section>
      <section className="dt-band">
        <h4>Khi câu hỏi về điều kiện chưa có đối tượng để xét</h4>
        <p>
          Ở một danh mục khác, câu hỏi “Sản phẩm đã chọn còn hàng không?” chỉ có
          nghĩa sau khi khách chọn sản phẩm. Nếu chưa chọn, bạn sẽ ghi F hay ghi
          rằng câu hỏi này không áp dụng? Hãy chọn cách ghi rồi mở{" "}
          <strong>Xem cách ghi tình trạng tồn kho</strong>.
        </p>
        <PaperDetail
          part="independent-example"
          keyId="stock"
          summary="Xem cách ghi tình trạng tồn kho"
        >
          <NativeTable
            id={id + "-stock"}
            caption="Khi nào có thể xét tình trạng tồn kho?"
            rowHeading={false}
            headers={[
              "Đã chọn sản phẩm?",
              "Sản phẩm đã chọn còn hàng?",
              "Cách đọc",
            ]}
            groups={[
              {
                rows: [
                  {
                    label: "T",
                    cells: [
                      "T",
                      "Đã chọn một sản phẩm và sản phẩm đó còn hàng.",
                    ],
                  },
                  {
                    label: "T",
                    cells: [
                      "F",
                      "Đã chọn một sản phẩm và sản phẩm đó hết hàng.",
                    ],
                  },
                  {
                    label: "F",
                    cells: [
                      <abbr title="Không áp dụng">N/A</abbr>,
                      "Chưa chọn sản phẩm nào để xác định còn hay hết hàng.",
                    ],
                  },
                ],
              },
            ]}
          />
          <p>
            <strong>N/A</strong> (không có giá trị phù hợp cho điều kiện trong
            tình huống này) không nói rằng sản phẩm hết hàng. Khi chưa chọn,
            ghép “chưa chọn” với một trạng thái tồn kho T hoặc F đều không có
            nghĩa theo căn cứ đã cho. Bản thân tình huống chưa chọn sản phẩm vẫn
            có thể xảy ra. Khác với dấu –, bạn không có hai giá trị tồn kho hợp
            lệ để thử rồi kết luận rằng cả hai cho cùng một hành động.
          </p>
        </PaperDetail>
      </section>
      <p>
        Một số yêu cầu dùng <strong>extended-entry decision table</strong> (bảng
        cho phép một điều kiện hoặc hành động có nhiều giá trị, chẳng hạn các
        nhóm hoặc khoảng số). Ví dụ, nếu một quyết định xét trực tiếp ba hạng
        giao hàng “thường”, “nhanh” và “hẹn giờ”, bạn có thể dùng các hạng đó
        thay cho một câu hỏi T/F. B02 không cần cách này: câu hỏi về ngưỡng chỉ
        có hai câu trả lời.
      </p>
      <p>
        Thêm một điều kiện có hai giá trị có thể làm số cột tăng gấp đôi nếu
        không có ràng buộc. Hai điều kiện có bốn tổ hợp; ba điều kiện có tám.
        Với n điều kiện như vậy, có tối đa 2ⁿ tổ hợp trước khi xét ràng buộc.
        Bảng gọn hơn có thể giảm số lần kiểm thử cần thiết để phủ bảng rút gọn,
        nhưng bộ test nhỏ hơn có thể không phân biệt được từng tổ hợp ban đầu.
      </p>
    </div>
  );
}
function CaseContext({ paper = false }: { paper?: boolean }) {
  return (
    <>
      <p>
        Một <strong>Test Case</strong> (mô tả cách kiểm thử một tình huống, gồm
        dữ liệu và kết quả mong đợi) cần đầu vào cụ thể. Cột trong bảng mới cho
        bạn điều kiện: “không phải thành viên” và “đạt ngưỡng”, chẳng hạn. Hãy
        chọn số tiền thật sự thỏa điều kiện bạn định kiểm thử. Ngay cả khi một ô
        là –, bạn vẫn cần chọn một giá trị cụ thể cho lần kiểm thử đó.
      </p>
      <p>
        <strong>Expected Result</strong> (kết quả mong đợi để đối chiếu khi chạy
        test) phải đến từ yêu cầu. Ở B02, đó là phí theo quy tắc chứ không phải
        phí bạn tình cờ thấy khi dùng một cửa hàng thật.
      </p>
      <p>
        Bắt đầu với ba dữ liệu.{" "}
        {paper
          ? "Với mỗi dữ liệu, hãy ghi cột của bảng đầy đủ và phí dự đoán trên giấy."
          : "Với mỗi dữ liệu, hãy xác định cột của bảng đầy đủ trước. Sau đó đọc hành động trong cột để dự đoán phí và thêm Test Case vào bộ test."}
      </p>
      <ul>
        <li>Khách là thành viên, tổng tiền hàng 500 nghìn đồng.</li>
        <li>Khách không phải thành viên, tổng tiền hàng 500 nghìn đồng.</li>
        <li>Khách không phải thành viên, tổng tiền hàng 499 nghìn đồng.</li>
      </ul>
      <p>
        <strong>Test Coverage</strong> (cho biết bộ test đã bao phủ bao nhiêu
        mục cần kiểm thử theo tiêu chí đang xét) ở đây đếm{" "}
        <strong>quy tắc khả thi khác nhau</strong>. Nếu hai Test Case đi vào
        cùng cột, chỉ tính cột đó một lần. Dùng lại ba đầu vào trên cho cả hai
        bảng. Trong từng bảng, bộ test bao phủ bao nhiêu quy tắc trên tổng số
        quy tắc khả thi?
      </p>
    </>
  );
}
function WorkedCases({
  id,
  ids,
  caption,
}: {
  id: string;
  ids: readonly CaseId[];
  caption: string;
}) {
  return (
    <NativeTable
      id={id}
      caption={caption}
      headers={[
        "Dữ liệu test (nghìn đồng)",
        "Cột đầy đủ",
        "Cột rút gọn",
        "Phí mong đợi (nghìn đồng)",
      ]}
      groups={[
        {
          rows: ids.map((k) => {
            const r = resultFor(k);
            return { label: dataLabel(k), cells: [r.full, r.reduced, r.fee] };
          }),
        },
      ]}
    />
  );
}
function ThirdCaseExample() {
  return (
    <p>
      Ví dụ viết thành Test Case cho dữ liệu cuối: <strong>Precondition</strong>{" "}
      (điều kiện cần chuẩn bị trước khi chạy test): dùng hồ sơ khách giả lập
      không phải thành viên. <strong>Dữ liệu:</strong> tổng tiền hàng 499 nghìn
      đồng. <strong>Thao tác:</strong> yêu cầu tính phí giao hàng cho giỏ đó.{" "}
      <strong>Expected Result:</strong> phí là 30 nghìn đồng, theo B02, cột R4.
      Ở đây bạn mới thiết kế test, chưa quan sát phí trên sản phẩm.
    </p>
  );
}
function StarterExplanation() {
  return (
    <>
      <p>
        Xét hai đơn đều của khách không phải thành viên, một đơn 499 nghìn đồng,
        một đơn 500 nghìn đồng. Hai số nằm sát ngưỡng và ở hai phía khác nhau.
        Chỉ đổi tổng tiền để thấy điều kiện đó làm phí thay đổi thế nào.
      </p>
      <p>
        Hai tỷ lệ không mâu thuẫn. Bảng rút gọn gom hai tình huống thành viên
        vào cùng cột M, nên một dữ liệu phù hợp có thể bao phủ M theo tiêu chí
        đó. Bảng đầy đủ vẫn kiểm tra riêng từng tổ hợp.
      </p>
    </>
  );
}
function Supplement({ id }: { id: string }) {
  return (
    <div data-f04-part="c2-answer">
      <WorkedCases
        id={id}
        ids={["case-4"]}
        caption="Một Test Case bổ sung cho bộ ba"
      />
      <p>
        Một Test Case với khách là thành viên và tổng tiền 499 nghìn đồng bổ
        sung quy tắc R2. Bảng đầy đủ đạt 4/4 quy tắc khả thi. Bảng rút gọn vẫn
        đạt 3/3 vì bộ test đã bao phủ M. Nếu lặp lại đầu vào khách không phải
        thành viên, 499 nghìn đồng, bạn chỉ kiểm lại R4 và L; hai tỷ lệ vẫn là
        3/4 và 3/3.
      </p>
      <p>
        Thử nhìn riêng R1 và R4: mỗi dòng điều kiện đã có cả T và F. Nhưng bộ
        test ấy chỉ đi vào hai cột trong bốn cột khả thi. Đủ hai giá trị ở từng
        dòng không đồng nghĩa đủ các cách ghép chúng.
      </p>
    </div>
  );
}
function PaperC({ id }: { id: string }) {
  return (
    <section className="dt-band" data-f04-part="paper-c">
      <h4>Từ quy tắc sang dữ liệu kiểm thử</h4>
      <p>
        Đối chiếu bảng đầy đủ và bảng rút gọn ở trên trước khi chọn dữ liệu.
      </p>
      <CaseContext paper />
      <PaperDetail part="paper-c1-reveal" summary="Đối chiếu ba Test Case">
        <WorkedCases
          id={id + "-cases-three"}
          ids={["case-1", "case-2", "case-3"]}
          caption="Ba Test Case theo hai bảng"
        />
        <ThirdCaseExample />
        <NativeTable
          id={id + "-coverage-three"}
          caption="Cùng ba Test Case, hai tiêu chí bao phủ"
          headers={[
            "Tiêu chí với cùng ba Test Case",
            "Các cột khác nhau đã có dữ liệu",
            "Tổng số cột khả thi",
            "Test Coverage theo thiết kế",
          ]}
          groups={[
            {
              rows: [
                { label: "Bảng đầy đủ", cells: ["R1, R3, R4", 4, "3/4 = 75%"] },
                { label: "Bảng rút gọn", cells: ["M, H, L", 3, "3/3 = 100%"] },
              ],
            },
          ]}
        />
        <StarterExplanation />
        <p>
          Bạn muốn phủ thêm cột còn thiếu của bảng đầy đủ. Hãy ghi ra giấy tư
          cách thành viên và số tiền cụ thể tạo ra cột đó. Nếu chỉ thêm lại dữ
          liệu không phải thành viên, 499 nghìn đồng, tử số ở mỗi bảng có đổi
          không? Tự ghi dự đoán rồi chủ động mở{" "}
          <strong>Xem cột còn thiếu và cách bổ sung</strong> để đối chiếu.
        </p>
        <PaperDetail
          part="paper-c2-reveal"
          summary="Xem cột còn thiếu và cách bổ sung"
        >
          <Supplement id={id + "-extra"} />
        </PaperDetail>
      </PaperDetail>
    </section>
  );
}
function InputChoice({
  type = "radio",
  name,
  value,
  selected,
  onChange,
  part,
  keyId,
  label,
}: {
  type?: "radio" | "checkbox";
  name?: string;
  value: string;
  selected: boolean;
  onChange: () => void;
  part: string;
  keyId: string;
  label: string;
}) {
  return (
    <label className="decision-option">
      <input
        type={type}
        name={name}
        value={value}
        checked={selected}
        onChange={onChange}
        data-f04-part={part}
        data-f04-key={keyId}
      />
      <span>{label}</span>
    </label>
  );
}
function Btn({
  part,
  children,
  onClick,
  secondary = false,
  disabled = false,
  expanded,
  controls,
}: {
  part: string;
  children: ReactNode;
  onClick: () => void;
  secondary?: boolean;
  disabled?: boolean;
  expanded?: boolean;
  controls?: string;
}) {
  return (
    <button
      type="button"
      className={"tl-button tl-size-md" + (secondary ? " outline" : "")}
      data-f04-part={part}
      aria-disabled={disabled || undefined}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={() => {
        if (!disabled) onClick();
      }}
    >
      {children}
    </button>
  );
}
const FIRST_OPTIONS = [
  ["merge", "Gộp hai cột"],
  ["keep", "Giữ riêng hai cột"],
  ["exclude", "Loại một cột vì không thể xảy ra"],
] as const;
const FIRST_FEEDBACK = {
  merge:
    "Có thể gộp. Chỉ điều kiện tổng tiền thay đổi; cả hai cột đều miễn phí và không tính phí 30 nghìn. Ghi – ở dòng tổng tiền của cột gộp.",
  keep: "Giữ riêng không làm mất tình huống nào, nhưng chưa rút gọn bảng. Hãy thử đổi điều kiện tổng tiền: hai dòng hành động có đổi không?",
  exclude:
    "Không thể loại: B02 cho cả hai tổ hợp xảy ra. Muốn viết gọn mà vẫn giữ cả hai, hãy xem điều kiện đổi có làm đổi hành động không.",
};
const SECOND_OPTIONS = [
  ["same", "Hành động giữ nguyên"],
  ["different", "Hành động không giữ nguyên"],
] as const;
const SECOND_FEEDBACK = {
  different:
    "Đúng. Khách không phải thành viên ở cả hai cột. Khi tổng tiền không còn đạt ngưỡng, phí đổi từ 0 thành 30 nghìn đồng. Giữ hai cột riêng.",
  same: "Hãy đọc lại hai dòng hành động: R3 miễn phí, R4 tính phí 30 nghìn đồng. Nếu gộp bằng –, bạn sẽ không còn phân biệt hai cách tính này.",
};
type Send = (action: BuilderAction) => void;

function LiveA({
  id,
  state,
  send,
  promptRef,
}: {
  id: string;
  state: BuilderState;
  send: Send;
  promptRef: RefObject<HTMLHeadingElement | null>;
}) {
  const slot = state.slots[state.editor] ?? emptySlot(),
    tuple = tupleOf(slot.member, slot.threshold);
  const checked = checkedTuples(state);
  const missing = missingTuples(state);
  const duplicate = duplicates(state);
  const showMissing =
    state.slots.some((s) => s.checked !== null || s.needed !== null) ||
    duplicate.length > 0;
  return (
    <section className="dt-band" data-f04-part="active-a">
      <h4 ref={promptRef} tabIndex={-1} data-f04-part="prompt">
        Tự lập bảng quyết định
      </h4>
      <p>
        Điều kiện là câu hỏi về đầu vào. Hành động là việc hệ thống phải làm dựa
        trên câu trả lời.
      </p>
      <fieldset className="decision-fieldset">
        <legend>Chọn hai điều kiện</legend>
        {CLASS_CHOICES.map((k) => (
          <InputChoice
            key={k}
            type="checkbox"
            value={k === "output" ? "fee" : k}
            selected={state.classification.includes(k)}
            onChange={() => send({ type: "class-toggle", choice: k })}
            part="classification"
            keyId={k === "output" ? "fee" : k}
            label={CLASS_LABELS[k]}
          />
        ))}
      </fieldset>
      <div className="interactive-actions">
        <Btn
          part="classification-check"
          onClick={() => send({ type: "class-check" })}
        >
          Kiểm tra lựa chọn
        </Btn>
        <Btn
          part="reveal"
          secondary
          disabled={state.reveal}
          expanded={fullVisible(state)}
          onClick={() => send({ type: "reveal" })}
        >
          Xem bảng mẫu và lý do
        </Btn>
        <Btn
          part="reset"
          secondary
          onClick={() => {
            send({ type: "reset" });
            promptRef.current?.focus();
          }}
        >
          Lập lại bảng
        </Btn>
      </div>
      {state.classificationResult && (
        <p className="decision-feedback">
          {state.classificationResult === "correct"
            ? "Đúng. Tư cách thành viên và việc đạt ngưỡng là hai thông tin đưa vào phép tính."
            : state.classificationResult === "output"
              ? "Phí là kết quả của phép tính, không phải điều kiện đưa vào. Hãy nhìn lại hai thông tin mà yêu cầu dùng để quyết định phí."
              : "Chọn đúng hai thông tin đầu vào."}
        </p>
      )}
      <p data-f04-part="a-progress">
        Đã đối chiếu dự đoán với B02 cho {checked.length}/4 tổ hợp khác nhau.
      </p>
      {state.scaffold && (
        <>
          <p>
            Với mỗi cột, chọn một giá trị T/F cho từng điều kiện. Đọc lại cả cặp
            rồi dự đoán: <strong>Miễn phí giao hàng</strong> hay{" "}
            <strong>Tính phí 30 nghìn đồng</strong>? Hãy xác nhận cột bạn muốn
            kiểm tra. Nếu thiếu tổ hợp, bảng sẽ chỉ ra cặp nào bạn chưa lập để
            bạn chọn dữ liệu tiếp, không cho biết trước hành động của cặp đó.
          </p>
          <DraftTable
            id={id + "-draft"}
            slots={state.slots}
            feedbackPrefix={id + "-slot-feedback"}
          />
          <fieldset className="decision-fieldset dt-compact-choices">
            <legend>Chọn cột muốn sửa</legend>
            {SLOT_IDS.map((i) => (
              <InputChoice
                key={i}
                name={id + "-slot"}
                value={String(i + 1)}
                selected={state.editor === i}
                onChange={() => send({ type: "select-slot", slot: i })}
                part="slot"
                keyId={String(i + 1)}
                label={slotLabel(i)}
              />
            ))}
          </fieldset>
          <div
            data-f04-part="slot-editor"
            data-f04-key={String(state.editor + 1)}
            className="dt-editor"
          >
            <h5>{slotLabel(state.editor)}</h5>
            {(["member", "threshold"] as const).map((k) => (
              <fieldset
                className="decision-fieldset dt-compact-choices"
                key={k}
              >
                <legend>{CLASS_LABELS[k]}</legend>
                {(["T", "F"] as const).map((v: Bit) => (
                  <InputChoice
                    key={v}
                    name={id + "-" + state.editor + "-" + k}
                    value={v}
                    selected={slot[k] === v}
                    onChange={() =>
                      send({
                        type: "slot-bit",
                        slot: state.editor,
                        condition: k,
                        value: v,
                      })
                    }
                    part={k}
                    keyId={v}
                    label={
                      v === "T"
                        ? "T (đáp ứng điều kiện)"
                        : "F (không đáp ứng điều kiện)"
                    }
                  />
                ))}
              </fieldset>
            ))}
            {tuple && (
              <p>
                {slotLabel(state.editor)}: {tupleLabel(tuple)}.
              </p>
            )}
            <fieldset className="decision-fieldset">
              <legend>
                Dự đoán hành động cho {slotLabel(state.editor).toLowerCase()}
              </legend>
              {FEE_CHOICES.map((v) => (
                <InputChoice
                  key={v}
                  name={id + "-" + state.editor + "-fee"}
                  value={String(v)}
                  selected={slot.prediction === v}
                  onChange={() =>
                    send({
                      type: "slot-prediction",
                      slot: state.editor,
                      value: v,
                    })
                  }
                  part="fee"
                  keyId={String(v)}
                  label={feeLabel(v)}
                />
              ))}
            </fieldset>
          </div>
          <fieldset className="decision-fieldset dt-compact-choices">
            <legend>Chọn cột muốn kiểm tra</legend>
            {SLOT_IDS.map((i) => (
              <InputChoice
                key={i}
                type="checkbox"
                value={String(i + 1)}
                selected={state.targets.includes(i)}
                onChange={() => send({ type: "target-toggle", slot: i })}
                part="target"
                keyId={String(i + 1)}
                label={slotLabel(i)}
              />
            ))}
          </fieldset>
          <div className="interactive-actions">
            <Btn
              part="slots-check"
              disabled={!state.targets.length}
              onClick={() => send({ type: "check-slots" })}
            >
              Kiểm tra cột đã chọn
            </Btn>
          </div>

          {state.slots.map((s, i) =>
            s.checked || s.needed ? (
              <div
                className="decision-feedback"
                id={id + "-slot-feedback-" + (i + 1)}
                key={i}
                data-f04-part={s.checked ? "checked-slot" : "slot-feedback"}
                data-f04-key={String(i + 1)}
              >
                <strong>{slotLabel(i)}: </strong>
                {s.checked ? (
                  <>
                    <strong>{slotStatus(s)}</strong>
                    <p>{REASONS[s.checked.tuple]}</p>
                  </>
                ) : s.needed === "conditions" ? (
                  "Hãy chọn đủ hai điều kiện cho cột này trước khi kiểm tra."
                ) : (
                  "Hãy dự đoán hành động cho cột này trước khi kiểm tra."
                )}
              </div>
            ) : null,
          )}
          {duplicate.map((d) => (
            <p className="decision-feedback" key={d.tuple}>
              {d.slots.map(slotLabel).join(", ")} có cùng tổ hợp{" "}
              {tupleLabel(d.tuple)}. Hai cột giống điều kiện không tạo thêm quy
              tắc. Hãy dùng một cột cho tổ hợp còn thiếu.{" "}
              {d.conflict &&
                "Hai cột có cùng điều kiện nhưng bạn chọn hai hành động khác nhau. Hãy đọc lại B02 và đối chiếu dự đoán của hai cột."}
            </p>
          ))}
          {showMissing && missing.length > 0 && (
            <p>Chưa có cột: {missing.map(tupleLabel).join("; ")}.</p>
          )}
        </>
      )}
      {fullVisible(state) && (
        <>
          <FullExplanation id={id + "-full"} />
          <section className="dt-band">
            <h5>Giữ, gộp hay loại?</h5>
            <MergeContext />
            <fieldset className="decision-fieldset">
              <legend>
                Hãy chỉ ra dòng điều kiện đổi giữa R1 và R2 rồi chọn cách xử lý
              </legend>
              {FIRST_OPTIONS.map(([v, l]) => (
                <InputChoice
                  key={v}
                  name={id + "-merge"}
                  value={v}
                  selected={state.first === v}
                  onChange={() => send({ type: "first-select", choice: v })}
                  part="compare-one"
                  keyId={v}
                  label={l}
                />
              ))}
            </fieldset>
            <div className="interactive-actions">
              <Btn
                part="compare-one-check"
                disabled={state.first === null}
                onClick={() => send({ type: "first-check" })}
              >
                Đối chiếu cách xử lý đã chọn
              </Btn>
            </div>
            {state.firstChecked && (
              <>
                <p
                  className="decision-feedback"
                  data-f04-part="compare-one-feedback"
                >
                  {FIRST_FEEDBACK[state.firstChecked]}
                </p>
                <fieldset className="decision-fieldset">
                  <legend>
                    Đổi điều kiện đó giữa R3 và R4 thì hành động có còn giữ
                    nguyên không?
                  </legend>
                  {SECOND_OPTIONS.map(([v, l]) => (
                    <InputChoice
                      key={v}
                      name={id + "-change"}
                      value={v}
                      selected={state.second === v}
                      onChange={() =>
                        send({ type: "second-select", choice: v })
                      }
                      part="compare-two"
                      keyId={v}
                      label={l}
                    />
                  ))}
                </fieldset>
                <div className="interactive-actions">
                  <Btn
                    part="compare-two-check"
                    disabled={state.second === null}
                    onClick={() => send({ type: "second-check" })}
                  >
                    Đối chiếu dự đoán đã chọn
                  </Btn>
                </div>
                {state.secondChecked && (
                  <p
                    className="decision-feedback"
                    data-f04-part="compare-two-feedback"
                  >
                    {SECOND_FEEDBACK[state.secondChecked]}
                  </p>
                )}
              </>
            )}
            {reducedVisible(state) && (
              <ReducedExplanation id={id + "-reduced"} />
            )}
          </section>
        </>
      )}
    </section>
  );
}
function percent(n: number, total: number) {
  const p = (n * 100) / total;
  return Number.isInteger(p)
    ? n + "/" + total + " = " + p + "%"
    : n + "/" + total + " (khoảng " + p.toFixed(1).replace(".", ",") + "%)";
}
// The complete rule explanation is in the tables above; keep this review
// beside each input short so the selected Test Case stays easy to scan.
const CASE_REASONS: Record<Tuple, string> = {
  TT: "Khách là thành viên và tổng tiền đạt ngưỡng. Mỗi điều kiện đều đủ để được miễn phí.",
  TF: "Tổng tiền chưa đạt ngưỡng, nhưng khách là thành viên nên được miễn phí.",
  FT: "Khách không phải thành viên, nhưng tổng tiền đạt ngưỡng nên được miễn phí.",
  FF: "Khách không phải thành viên và tổng tiền chưa đạt ngưỡng, nên phải trả phí.",
};

function CaseDifference({ record }: { record: CaseRecord }) {
  const result = resultFor(record.data);
  const different = result.full !== record.rule || result.fee !== record.fee;
  return (
    <>
      {different && (
        <p>
          Bạn chọn {record.rule}, phí {record.fee} nghìn đồng. Theo B02:{" "}
          {result.full}, phí {result.fee} nghìn đồng.
        </p>
      )}
      <p>
        <strong>{different ? "Chưa khớp với B02." : "Khớp với B02."}</strong>{" "}
        {CASE_REASONS[result.tuple]}
      </p>
    </>
  );
}
function LiveC({
  id,
  state,
  send,
}: {
  id: string;
  state: BuilderState;
  send: Send;
}) {
  const suite = coverage(state.cases),
    full = suite.full.length,
    reduced = suite.reduced.length;
  const suiteRef = useRef<HTMLHeadingElement>(null);
  const activeRemoval = useRef<CaseId | null>(null);
  const removeRefs = useRef(new Map<CaseId, HTMLButtonElement>());
  useEffect(() => {
    if (activeRemoval.current !== null) {
      const next = removeRefs.current.get(activeRemoval.current);
      (next ?? suiteRef.current)?.focus();
      activeRemoval.current = null;
    }
  }, [state.cases]);
  function remove(data: CaseId, button: HTMLButtonElement) {
    if (document.activeElement === button) {
      const i = state.cases.findIndex((r) => r.data === data);
      activeRemoval.current =
        state.cases[i + 1]?.data ?? state.cases[i - 1]?.data ?? data;
    }
    send({ type: "case-remove", data });
  }
  return (
    <section className="dt-band" data-f04-part="active-c">
      <h4>Từ quy tắc sang dữ liệu kiểm thử</h4>
      {!reducedVisible(state) ? (
        <p>
          Đối chiếu bảng đầy đủ và bảng rút gọn ở trên trước khi chọn dữ liệu.
        </p>
      ) : (
        <>
          <CaseContext />
          <fieldset className="decision-fieldset">
            <legend>Chọn dữ liệu kiểm thử (nghìn đồng)</legend>
            {CASE_IDS.map((k) => (
              <InputChoice
                key={k}
                name={id + "-case"}
                value={k}
                selected={state.draft.data === k}
                onChange={() => send({ type: "case-data", data: k })}
                part="case-data"
                keyId={k}
                label={dataLabel(k)}
              />
            ))}
          </fieldset>
          <fieldset className="decision-fieldset dt-compact-choices">
            <legend>Dữ liệu này đi vào cột nào của bảng đầy đủ?</legend>
            {FULL_RULES.map((k) => (
              <InputChoice
                key={k}
                name={id + "-case-rule"}
                value={k}
                selected={state.draft.rule === k}
                onChange={() => send({ type: "case-rule", rule: k })}
                part="case-rule"
                keyId={k}
                label={k}
              />
            ))}
          </fieldset>
          <fieldset className="decision-fieldset dt-compact-choices">
            <legend>Phí mong đợi là bao nhiêu nghìn đồng?</legend>
            {FEE_CHOICES.map((v) => (
              <InputChoice
                key={v}
                name={id + "-case-fee"}
                value={String(v)}
                selected={state.draft.fee === v}
                onChange={() => send({ type: "case-fee", fee: v })}
                part="case-fee"
                keyId={String(v)}
                label={v + " nghìn đồng"}
              />
            ))}
          </fieldset>
          <div className="interactive-actions">
            <Btn part="case-add" onClick={() => send({ type: "case-add" })}>
              Thêm Test Case
            </Btn>
            <Btn
              part="case-clear"
              secondary
              onClick={() => send({ type: "case-clear" })}
            >
              Xóa bộ test đã chọn
            </Btn>
          </div>
          {state.missingCaseInput && (
            <p className="decision-feedback">
              Hãy chọn{" "}
              {[
                state.draft.data === null ? "dữ liệu" : null,
                state.draft.rule === null ? "cột đầy đủ" : null,
                state.draft.fee === null ? "phí mong đợi" : null,
              ]
                .filter(Boolean)
                .join(", ")}{" "}
              trước khi thêm.
            </p>
          )}
          {state.attempt?.duplicate && (
            <div className="decision-feedback">
              <strong>
                Đầu vào này đã có trong bộ test. Lặp lại đầu vào không bổ sung
                quy tắc nào.
              </strong>
              <CaseDifference record={state.attempt.record} />
            </div>
          )}
          {state.attempt &&
            !state.attempt.duplicate &&
            state.attempt.coveredReduced && (
              <p className="decision-feedback">
                Test Case mới dùng một quy tắc mà bộ test đã bao phủ trong bảng
                rút gọn.
              </p>
            )}
          <h5 tabIndex={-1} ref={suiteRef} data-f04-part="c-suite">
            Bộ test đã chọn
          </h5>
          {state.cases.length === 0 ? (
            <p>Chưa có Test Case.</p>
          ) : (
            <NativeTable
              id={id + "-suite"}
              part="case-suite-table"
              caption="Dữ liệu đã thêm vào bộ test (số tiền tính bằng nghìn đồng)"
              headers={[
                "Đầu vào (nghìn đồng)",
                "Cột đầy đủ",
                "Cột rút gọn",
                "Phí mong đợi",
                "Đối chiếu với B02",
              ]}
              groups={[
                {
                  rows: state.cases.map((r) => {
                    const result = resultFor(r.data);
                    return {
                      label: dataLabel(r.data),
                      part: "case-row",
                      key: r.data,
                      cellParts: [
                        "case-actual-rule",
                        "case-actual-reduced",
                        "case-actual-fee",
                      ],
                      cells: [
                        result.full,
                        result.reduced,
                        result.fee,
                        <div className="dt-suite-review">
                          <CaseDifference record={r} />
                          <button
                            type="button"
                            className="tl-button outline tl-size-md"
                            data-f04-part="case-remove"
                            data-f04-key={r.data}
                            aria-label={`Xóa Test Case: ${dataLabel(r.data).toLowerCase()} nghìn đồng`}
                            ref={(node) => {
                              if (node) removeRefs.current.set(r.data, node);
                              else removeRefs.current.delete(r.data);
                            }}
                            onClick={(e) => remove(r.data, e.currentTarget)}
                          >
                            Xóa Test Case
                          </button>
                        </div>,
                      ],
                    };
                  }),
                },
              ]}
            />
          )}
          <div className="dt-coverage">
            <p data-f04-part="case-full-coverage">
              <strong>Test Coverage theo thiết kế: bảng đầy đủ</strong>
              <br />
              {suite.full.join(", ") || "Chưa có quy tắc nào được bao phủ"}
              <br />
              {percent(full, 4)}
            </p>
            <p data-f04-part="case-reduced-coverage">
              <strong>Test Coverage theo thiết kế: bảng rút gọn</strong>
              <br />
              {suite.reduced.join(", ") || "Chưa có quy tắc nào được bao phủ"}
              <br />
              {percent(reduced, 3)}
            </p>
          </div>
          {state.cases.some((r) => r.data === "case-3") && <ThirdCaseExample />}
          {starterSuite(state.cases) && <StarterExplanation />}
          {full === 3 && <p data-f04-part="c-neutral">{NEUTRAL}</p>}
          {starterSuite(state.cases) && (
            <div className="dt-c2">
              <p>Với bộ ba Test Case trên</p>
              <Btn
                part="c2-reveal"
                secondary
                expanded={state.c2}
                onClick={() => send({ type: "c2-toggle" })}
              >
                Xem cột còn thiếu và cách bổ sung
              </Btn>
              {state.c2 && <Supplement id={id + "-extra"} />}
            </div>
          )}
          <p>
            Test Coverage ở đây tính theo dữ liệu bạn đã chọn, không phải theo
            kết quả chạy sản phẩm. Bao phủ 100% quy tắc không có nghĩa đã thử
            mọi số tiền hoặc phần mềm không có lỗi.
          </p>
        </>
      )}
    </section>
  );
}
export default function DecisionTableBuilder({
  id,
  config,
  locale,
}: {
  id: string;
  config: DecisionTableBuilderConfig;
  locale: Locale;
}) {
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(false);
  const [state, setState] = useState(initialState);
  const [notice, setNotice] = useState<BuilderAction["type"] | null>(null);
  const promptRef = useRef<HTMLHeadingElement>(null);
  const requested = useRef(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (active && requested.current) {
      promptRef.current?.focus();
      requested.current = false;
    }
  }, [active]);
  function send(action: BuilderAction) {
    setState((prev) => reduceBuilder(prev, action));
    if (
      [
        "check-slots",
        "reveal",
        "case-add",
        "case-remove",
        "case-clear",
        "reset",
      ].includes(action.type)
    )
      setNotice(action.type);
    else setNotice(null);
  }
  const cov = coverage(state.cases);
  const status =
    notice === "reset"
      ? "Đã lập lại bảng và xóa các lựa chọn trước đó."
      : notice === "check-slots"
        ? "Đã đối chiếu dự đoán với B02 cho " +
          checkedTuples(state).length +
          "/4 tổ hợp khác nhau."
        : notice === "reveal"
          ? "Đã mở bảng mẫu."
          : notice === "case-add" && state.missingCaseInput
            ? "Hãy chọn đủ dữ liệu, cột và phí mong đợi."
            : notice?.startsWith("case-")
              ? "Test Coverage theo thiết kế: bảng đầy đủ " +
                cov.full.length +
                "/4, bảng rút gọn " +
                cov.reduced.length +
                "/3."
              : "";
  return (
    <div
      className="dt-builder"
      lang={locale === "vi" ? locale : "vi"}
      data-f04-family-root="decision-table-builder"
      data-f04-family-id={id.replace(/^learning-interaction-/u, "")}
      data-f04-mode={active ? "active" : "paper"}
      data-f04-model={config.model}
    >
      <Premise />
      {!active && ready && (
        <div className="interactive-actions">
          <Btn
            part="activate"
            onClick={() => {
              requested.current = true;
              setActive(true);
            }}
          >
            Dùng bản tương tác
          </Btn>
        </div>
      )}
      {active ? (
        <LiveA id={id} state={state} send={send} promptRef={promptRef} />
      ) : (
        <PaperA id={id} />
      )}
      <IndependentExamples id={id} />
      {active ? (
        <LiveC id={id} state={state} send={send} />
      ) : (
        <PaperC id={id} />
      )}
      {active && (
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-f04-part="status"
          className="dt-status"
        >
          {status}
        </p>
      )}
    </div>
  );
}
