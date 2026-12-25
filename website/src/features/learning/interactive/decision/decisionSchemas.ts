import { z } from "astro/zod";

export const decisionId = z
  .string()
  .max(128)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
const label = z.string().trim().min(1).max(180);
const copy = z.string().trim().min(1).max(2000);
const prompt = z.string().trim().min(1).max(480);
const title = z.string().trim().min(1).max(120);

function unique(values: readonly string[]) {
  return new Set(values).size === values.length;
}

const option = {
  id: decisionId,
  label,
  feedback: copy,
};

const scenarioStep = z
  .strictObject({
    id: decisionId,
    prompt,
    context: copy,
    records: z
      .array(z.strictObject({ label, text: copy }))
      .max(8)
      .optional(),
    options: z.array(z.strictObject(option)).min(2).max(6),
  })
  .refine(
    ({ options }) =>
      unique(options.map(({ id }) => id)) &&
      unique(options.map(({ label }) => label)),
    {
      path: ["options"],
      message: "Each option must have a unique ID and label.",
    },
  );

export const scenarioChoice = z
  .strictObject({
    title,
    steps: z.array(scenarioStep).min(1).max(8),
  })
  .refine(({ steps }) => unique(steps.map(({ id }) => id)), {
    path: ["steps"],
    message: "Scenario IDs must be unique.",
  });

const region = {
  id: decisionId,
  label,
  excerpts: z.array(copy).min(1).max(2),
};

const inspectRegion = z.strictObject({ ...region, feedback: copy });
const statusRegion = z.strictObject(region);

function clause<T extends typeof inspectRegion | typeof statusRegion>(
  schema: T,
) {
  return z
    .strictObject({
      id: decisionId,
      label,
      text: copy,
      regions: z.array(schema).max(6).optional(),
    })
    .refine(
      ({ text, regions }) =>
        (regions ?? []).every(({ excerpts }) =>
          excerpts.every((excerpt) => text.includes(excerpt)),
        ),
      {
        path: ["regions"],
        message: "Every evidence excerpt must occur literally in its clause.",
      },
    );
}

function columns<T extends typeof inspectRegion | typeof statusRegion>(
  schema: T,
) {
  return z
    .array(
      z.strictObject({
        id: decisionId,
        label,
        clauses: z.array(clause(schema)).min(1).max(8),
      }),
    )
    .min(1)
    .max(3);
}

const comparison = z.strictObject({
  label,
  condition: copy,
  branches: z.tuple([
    z.strictObject({ label, outcome: copy }),
    z.strictObject({ label, outcome: copy }),
  ]),
});

const evidencePair = z.strictObject({
  selections: z.tuple([decisionId, decisionId]),
  label,
  feedback: copy,
  comparison: comparison.optional(),
});

const step = {
  id: decisionId,
  prompt,
  context: copy.optional(),
  nextLabel: label.optional(),
};

const inspectionStep = z.strictObject({
  ...step,
  mode: z.literal("inspect"),
  columns: columns(inspectRegion),
  pairs: z.array(evidencePair).max(8).optional(),
  unrelatedFeedback: copy,
});

const statusStep = z.strictObject({
  ...step,
  mode: z.literal("status"),
  columns: columns(statusRegion),
  choices: z
    .array(z.strictObject({ ...option, completeFeedback: copy.optional() }))
    .min(2)
    .max(6),
  completeEvidence: z.array(decisionId).min(1).max(12).optional(),
});

const inspectorStep = z
  .discriminatedUnion("mode", [inspectionStep, statusStep])
  .superRefine((value, ctx) => {
    const issue = (path: string[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const clauses = value.columns.flatMap(({ clauses }) => clauses);
    const regions = clauses.flatMap(({ regions }) => regions ?? []);
    const ids = regions.map(({ id }) => id);
    if (
      !unique(value.columns.map(({ id }) => id)) ||
      !unique(clauses.map(({ id }) => id))
    ) {
      issue(["columns"], "Column and clause IDs must be unique within a step.");
    }
    if (
      regions.length > 18 ||
      !unique(ids) ||
      !unique(regions.map(({ label }) => label))
    ) {
      issue(
        ["columns"],
        "A step may contain up to 18 distinctly named evidence regions.",
      );
    }
    if (value.mode === "inspect") {
      if (regions.length < 2)
        issue(["columns"], "Inspection needs at least two evidence regions.");
      const pairs = value.pairs ?? [];
      if (
        pairs.some(
          ({ selections }) =>
            !unique(selections) || selections.some((id) => !ids.includes(id)),
        ) ||
        !unique(pairs.map(({ selections }) => [...selections].sort().join(":")))
      ) {
        issue(
          ["pairs"],
          "Pairs must contain two known evidence IDs and be unique in either order.",
        );
      }
    } else {
      if (
        !unique(value.choices.map(({ id }) => id)) ||
        !unique(value.choices.map(({ label }) => label))
      ) {
        issue(["choices"], "Each status must have a unique ID and label.");
      }
      if (
        value.completeEvidence &&
        (!unique(value.completeEvidence) ||
          value.completeEvidence.some((id) => !ids.includes(id)))
      ) {
        issue(
          ["completeEvidence"],
          "Complete evidence must identify distinct known regions.",
        );
      }
      if (
        value.choices.some(
          ({ completeFeedback }) =>
            Boolean(completeFeedback) !== Boolean(value.completeEvidence),
        )
      ) {
        issue(
          ["choices"],
          "Each status needs a complete-evidence response only if complete evidence is declared.",
        );
      }
    }
  });

export const artifactInspector = z
  .strictObject({
    title,
    steps: z.array(inspectorStep).min(1).max(8),
  })
  .refine(({ steps }) => unique(steps.map(({ id }) => id)), {
    path: ["steps"],
    message: "Inspection IDs must be unique.",
  });

export type ScenarioChoiceConfig = z.infer<typeof scenarioChoice>;
export type ArtifactInspectorConfig = z.infer<typeof artifactInspector>;
