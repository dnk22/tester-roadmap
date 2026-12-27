import { z } from "astro/zod";

const title = z.string().trim().min(1).max(120);
const label = z.string().trim().min(1).max(180);
const text = z.string().trim().min(1).max(2000);

export const EP_CANDIDATES = [-1, 0, 1, 5, 6, 10, 11, 15] as const;
export const BVA_CANDIDATES = [
  -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
] as const;
export const METHOD_IDS = ["pickup", "courier", "other"] as const;
export const MEMBER_IDS = ["yes", "no"] as const;

const quantity = z.strictObject({
  id: z.literal("b01-quantity"),
  kind: z.literal("all-integers"),
  step: z.literal(1),
  partitions: z.tuple([
    z.strictObject({
      id: z.literal("low"),
      min: z.null(),
      max: z.literal(0),
      treatment: z.literal("reject"),
    }),
    z.strictObject({
      id: z.literal("allow"),
      min: z.literal(1),
      max: z.literal(10),
      treatment: z.literal("accept"),
    }),
    z.strictObject({
      id: z.literal("high"),
      min: z.literal(11),
      max: z.null(),
      treatment: z.literal("reject"),
    }),
  ]),
});

function orderedCandidates(values: readonly number[]) {
  return z
    .array(z.int())
    .length(values.length)
    .refine(
      (points) => points.every((value, index) => value === values[index]),
      "Candidates must match the ordered sample values of the admitted model.",
    );
}

function axis<T extends string>(id: T) {
  return z.strictObject({ id: z.literal(id), label, treatment: text });
}
const pair = z.strictObject({
  method: z.enum(METHOD_IDS),
  member: z.enum(MEMBER_IDS),
  canSubmit: z.literal(true),
});

const pairs = z
  .strictObject({
    title,
    view: z.literal("pairs"),
    methods: z.tuple([axis("pickup"), axis("courier"), axis("other")]),
    memberships: z.tuple([axis("yes"), axis("no")]),
    pairs: z.array(pair).length(6),
    independentObservability: z.literal(true),
  })
  .superRefine((value, ctx) => {
    if (
      new Set(value.pairs.map(({ method, member }) => method + "/" + member))
        .size !== 6
    )
      ctx.addIssue({
        code: "custom",
        path: ["pairs"],
        message: "Supply each of the six feasible coordinates exactly once.",
      });
    if (new Set(value.methods.map(({ label }) => label)).size !== 3)
      ctx.addIssue({
        code: "custom",
        path: ["methods"],
        message: "Method labels must be distinct.",
      });
    if (new Set(value.memberships.map(({ label }) => label)).size !== 2)
      ctx.addIssue({
        code: "custom",
        path: ["memberships"],
        message: "Membership labels must be distinct.",
      });
  });

export const partitionBoundaryExplorerConfig = z.discriminatedUnion("view", [
  z.strictObject({
    title,
    view: z.literal("ep"),
    model: quantity,
    candidates: orderedCandidates(EP_CANDIDATES),
  }),
  pairs,
  z.strictObject({
    title,
    view: z.literal("bva"),
    model: quantity,
    candidates: orderedCandidates(BVA_CANDIDATES),
  }),
]);

export type PartitionBoundaryExplorerConfig = z.infer<
  typeof partitionBoundaryExplorerConfig
>;
export type QuantityModel = z.infer<typeof quantity>;
export type PairConfig = z.infer<typeof pairs>;
export type EpConfig = Extract<PartitionBoundaryExplorerConfig, { view: "ep" }>;
export type BvaConfig = Extract<
  PartitionBoundaryExplorerConfig,
  { view: "bva" }
>;
export type MethodId = (typeof METHOD_IDS)[number];
export type MemberId = (typeof MEMBER_IDS)[number];
export type BandId = QuantityModel["partitions"][number]["id"];
export type PairId = `${MethodId}-${MemberId}`;

const b01: QuantityModel = {
  id: "b01-quantity",
  kind: "all-integers",
  step: 1,
  partitions: [
    { id: "low", min: null, max: 0, treatment: "reject" },
    { id: "allow", min: 1, max: 10, treatment: "accept" },
    { id: "high", min: 11, max: null, treatment: "reject" },
  ],
};

export const partitionBoundaryExplorerExamples = {
  ep: {
    title: "Chọn đại diện trên dải B01",
    view: "ep",
    model: b01,
    candidates: [...EP_CANDIDATES],
  },
  pairs: {
    title: "Chọn cặp để bao phủ từng đầu vào",
    view: "pairs",
    methods: [
      {
        id: "pickup",
        label: "Nhận tại điểm (pickup)",
        treatment: "Xử lý theo phương thức nhận tại điểm",
      },
      {
        id: "courier",
        label: "Giao qua đơn vị (courier)",
        treatment: "Xử lý theo phương thức giao qua đơn vị",
      },
      {
        id: "other",
        label: "Khác (ví dụ drone)",
        treatment: "Từ chối phương thức",
      },
    ],
    memberships: [
      {
        id: "yes",
        label: "Có",
        treatment: "Chỉ dấu thành viên tương ứng với Có",
      },
      {
        id: "no",
        label: "Không",
        treatment: "Chỉ dấu thành viên tương ứng với Không",
      },
    ],
    pairs: METHOD_IDS.flatMap((method) =>
      MEMBER_IDS.map((member) => ({
        method,
        member,
        canSubmit: true as const,
      })),
    ),
    independentObservability: true,
  },
  bva: {
    title: "Chọn giá trị BVA trên dải số",
    view: "bva",
    model: b01,
    candidates: [...BVA_CANDIDATES],
  },
} satisfies { ep: EpConfig; pairs: PairConfig; bva: BvaConfig };
