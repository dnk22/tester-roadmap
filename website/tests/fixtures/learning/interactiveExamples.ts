import type { InteractiveDefinition } from "../../../src/features/learning/interactive/interactiveRegistry.ts";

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
