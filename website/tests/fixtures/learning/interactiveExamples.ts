import type { InteractiveDefinition } from "../../../src/features/learning/interactive/interactiveRegistry.ts";
import { partitionBoundaryExplorerExamples } from "../../../src/features/learning/interactive/partition-boundary-explorer/explorerSchemas.ts";

export const vietnameseFlow = {
  id: "observation-flow",
  engineKey: "step-flow",
  engineVersion: 1,
  config: {
    title: "Quan sát một ví dụ theo từng bước",
    steps: [
      {
        title: "Chuẩn bị dữ liệu",
        description: "Chọn giá trị mẫu trước khi quan sát.",
      },
      {
        title: "Quan sát kết quả",
        description: "Ghi lại kết quả hiển thị từ ví dụ giả định.",
      },
      {
        title: "Đối chiếu",
        description: "So sánh kết quả với giá trị mong đợi.",
      },
    ],
  },
} satisfies InteractiveDefinition;

export const englishFlow = {
  ...vietnameseFlow,
  config: {
    title: "Observe an example step by step",
    steps: [
      {
        title: "Prepare the input",
        description: "Choose an example value before observing.",
      },
      {
        title: "Observe the result",
        description: "Note the outcome shown by the example.",
      },
      {
        title: "Compare",
        description: "Compare the outcome with the expected result.",
      },
    ],
  },
} satisfies InteractiveDefinition;

export const memoryA = {
  id: "memory-example-a",
  engineKey: "range-simulator",
  engineVersion: 1,
  config: {
    title: "Ví dụ bộ nhớ A",
    capacityGiB: 8,
    maxDemandGiB: 16,
    initialDemandGiB: 6,
  },
} satisfies InteractiveDefinition;

export const memoryB = {
  ...memoryA,
  id: "memory-example-b",
  config: {
    title: "Ví dụ bộ nhớ B",
    capacityGiB: 4,
    maxDemandGiB: 8,
    initialDemandGiB: 2,
  },
} satisfies InteractiveDefinition;

export const scenarioExample = {
  id: "notice-choice",
  engineKey: "scenario-choice",
  engineVersion: 1,
  config: {
    title: "Đối chiếu cách đọc thông báo",
    steps: [
      {
        id: "read",
        context:
          "Bản tin giả định ghi rằng khu đọc mở cửa sớm, nhưng không ghi giờ.",
        prompt: "Em sẽ hỏi thêm thông tin nào?",
        options: [
          {
            id: "hours",
            label: "Hỏi giờ mở cửa",
            feedback:
              "Giờ mở cụ thể cho em một mốc để đối chiếu với lịch công bố.",
          },
          {
            id: "assume",
            label: "Dùng giờ của tuần trước",
            feedback:
              "Lịch tuần trước không cho biết giờ của bản tin hiện tại.",
          },
        ],
      },
      {
        id: "compare",
        context: "Cùng bản tin có một mục dành cho ngày lễ.",
        records: [
          { label: "Ghi chú", text: "Lịch ngày lễ sẽ được đăng riêng." },
        ],
        prompt: "Có thể dùng một lịch cho cả hai trường hợp không?",
        options: [
          {
            id: "separate",
            label: "Tách hai trường hợp",
            feedback:
              "Ghi chú xác định lịch ngày lễ là một phần riêng cần đối chiếu.",
          },
          {
            id: "combine",
            label: "Dùng chung một lịch",
            feedback: "Lịch thường không đủ căn cứ để kết luận cho ngày lễ.",
          },
        ],
      },
    ],
  },
} satisfies InteractiveDefinition;

const ordinary = {
  id: "ordinary",
  label: "Mục A",
  text: "Phòng đọc mở vào sáng Chủ nhật.",
  regions: [
    {
      id: "open",
      label: "Mục A: mở vào sáng Chủ nhật",
      excerpts: ["mở vào sáng Chủ nhật"],
      feedback: "Đoạn này nói phòng mở vào buổi sáng; cần đọc cùng mục B.",
    },
  ],
};
const exception = {
  id: "exception",
  label: "Mục B",
  text: "Phòng đọc đóng vào mọi buổi sáng Chủ nhật.",
  regions: [
    {
      id: "closed",
      label: "Mục B: đóng vào mọi buổi sáng Chủ nhật",
      excerpts: ["đóng vào mọi buổi sáng Chủ nhật"],
      feedback:
        "Đoạn này nói phòng đóng vào cùng thời điểm; đọc mục A để đối chiếu.",
    },
  ],
};

export const inspectorExample = {
  id: "notice-inspector",
  engineKey: "artifact-inspector",
  engineVersion: 1,
  config: {
    title: "So sánh hai ghi chú lịch mở cửa",
    steps: [
      {
        id: "inspect",
        mode: "inspect",
        context:
          "Hai mục dưới đây cùng mô tả một phòng đọc trong một bản tin giả định.",
        prompt: "Đoạn nào cần đặt cạnh nhau để kiểm tra cách hiểu?",
        columns: [
          {
            id: "draft",
            label: "Bản nháp",
            clauses: [
              ordinary,
              exception,
              {
                id: "context",
                label: "Mục C",
                text: "Thông báo dành cho phòng đọc tầng một.",
                regions: [
                  {
                    id: "room",
                    label: "Mục C: phòng đọc tầng một",
                    excerpts: ["phòng đọc tầng một"],
                    feedback:
                      "Phạm vi phòng đọc giúp em biết hai mục đang nói về nơi nào.",
                  },
                ],
              },
            ],
          },
        ],
        pairs: [
          {
            selections: ["open", "closed"],
            label: "Đối chiếu mục A và mục B",
            feedback:
              "Cùng buổi sáng Chủ nhật, hai mục yêu cầu hai trạng thái không thể cùng đúng. Cần hỏi người soạn giữ hướng nào.",
            comparison: {
              label: "Một chỗ mâu thuẫn",
              condition: "Cùng một phòng đọc, cùng buổi sáng Chủ nhật",
              branches: [
                { label: "Mục A", outcome: "Mở" },
                { label: "Mục B", outcome: "Đóng" },
              ],
            },
          },
        ],
        unrelatedFeedback:
          "Phạm vi nói về căn phòng không tự cho em trạng thái mở hay đóng.",
      },
      {
        id: "review",
        mode: "status",
        prompt: "Có thể xác minh câu chữ mới từ căn cứ nào?",
        columns: [
          {
            id: "old",
            label: "Bản nháp",
            clauses: [
              {
                id: "old-text",
                label: "Mục A",
                text: "Phòng mở vào buổi sáng.",
              },
            ],
          },
          {
            id: "decision",
            label: "Quyết định đã ghi",
            clauses: [
              {
                id: "decision-text",
                label: "Phạm vi",
                text: "Ghi cả ngày và giờ mở cửa.",
              },
            ],
          },
          {
            id: "new",
            label: "Bản sửa",
            clauses: [
              {
                id: "new-text",
                label: "Mục A",
                text: "Phòng mở vào Chủ nhật lúc 9 giờ.",
                regions: [
                  {
                    id: "day",
                    label: "Bản sửa: Chủ nhật",
                    excerpts: ["Chủ nhật"],
                  },
                  {
                    id: "time",
                    label: "Bản sửa: lúc 9 giờ",
                    excerpts: ["lúc 9 giờ"],
                  },
                ],
              },
            ],
          },
        ],
        completeEvidence: ["day", "time"],
        choices: [
          {
            id: "wait",
            label: "Cần thêm căn cứ",
            feedback: "Tìm cả ngày và giờ theo quyết định trước khi xác minh.",
            completeFeedback:
              "Hai trích đoạn đã nêu đủ ngày và giờ; giải thích vì sao còn chờ nếu có căn cứ khác.",
          },
          {
            id: "verify",
            label: "Xác minh trên tài liệu",
            feedback: "Một phần trích dẫn chưa chứng minh đủ hai yêu cầu.",
            completeFeedback:
              "Ngày Chủ nhật và giờ 9 đều hiện trong bản sửa, đáp ứng phạm vi câu chữ cần rà.",
          },
        ],
      },
    ],
  },
} satisfies InteractiveDefinition;

export const englishScenario = {
  id: "english-notice-choice",
  engineKey: "scenario-choice",
  engineVersion: 1,
  config: {
    title: "Read an office notice",
    steps: [
      {
        id: "notice",
        context:
          "The notice says the reading room closes early, but gives no time.",
        prompt: "Which information would let you interpret the notice?",
        options: [
          {
            id: "time",
            label: "Ask for the closing time",
            feedback:
              "A stated time lets readers tell when early closure applies.",
          },
          {
            id: "assume",
            label: "Use last week's time",
            feedback: "Last week's notice doesn't establish the current time.",
          },
        ],
      },
    ],
  },
} satisfies InteractiveDefinition;

export const f04Examples = [
  {
    id: "f04-gallery-ep",
    engineKey: "partition-boundary-explorer",
    engineVersion: 1,
    config: partitionBoundaryExplorerExamples.ep,
  },
  {
    id: "f04-gallery-pairs",
    engineKey: "partition-boundary-explorer",
    engineVersion: 1,
    config: partitionBoundaryExplorerExamples.pairs,
  },
  {
    id: "f04-gallery-bva",
    engineKey: "partition-boundary-explorer",
    engineVersion: 1,
    config: partitionBoundaryExplorerExamples.bva,
  },
  {
    id: "f04-gallery-b02",
    engineKey: "decision-table-builder",
    engineVersion: 1,
    config: { title: "Lập bảng quyết định", model: "b02" },
  },
  {
    id: "f04-gallery-b03",
    engineKey: "state-transition-simulator",
    engineVersion: 1,
    config: {
      title: "Mô phỏng chuyển trạng thái của đơn hàng",
      model: "b03-order",
    },
  },
  {
    id: "f04-gallery-coverage",
    engineKey: "code-coverage-visualizer",
    engineVersion: 1,
    config: {
      title: "Lần theo đoạn xử lý phí",
      fixture: "shipping-fee-fragment-v1",
    },
  },
] satisfies InteractiveDefinition[];
