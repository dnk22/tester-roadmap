# Execution Graph

<!-- docs-graph -->
```json
{
  "id": "EXECUTION-GRAPH",
  "kind": "standard",
  "authority": [
    "MODULE-DELIVERY",
    "VERIFICATION-LOOP",
    "ES-RULES"
  ],
  "related": [
    "DOC-GRAPH"
  ]
}
```
<!-- /docs-graph -->

Internal checkpoint dependency graph, not the documentation graph and not a second queue. Task lifecycle stays in Implementation Status. Use a graph only where useful; no mandatory graph file per task, no new workers, service, state store or scheduler. Actual approved task exceptions and workflow stages remain binding.

## EG-R01–08

| Rule | Requirement |
| --- | --- |
| EG-R01 | Nodes are bounded outputs/gates within one approved parent; never independent claims. |
| EG-R02 | Edges describe actual prerequisite outputs, not document links or arbitrary serial order. |
| EG-R03 | Validate unique nodes, known dependencies and acyclic execution graph; mutually referenced documents remain valid in GE-01. |
| EG-R04 | Each node has required input, output, gate and applicable context; map detailed CP/QP/PP stages using their canonical workflows. |
| EG-R05 | Ready is advisory: verify predecessor evidence, actual task authority, isolation, applicability and gates before execution. |
| EG-R06 | Reconcile previous checkpoints; preserve valid evidence, mark affected outputs for re-verification after semantic/contract changes. |
| EG-R07 | Descendant impact is conservative review scope, not automatic rework. Preserve independent branches unless actual changed contracts require re-verification. Exact candidate gates remain mandatory. |
| EG-R08 | Parent completion requires actual PO acceptance/merge authority and integration evidence; publication follows current authorized publication workflow; routine DEV automation may trigger on an authorized source merge. |

## Module delivery template

The following marked JSON is the canonical coarse module graph; [Module Delivery](../../delivery/module-delivery.md) defines normative gates and exceptions. A stable CP lesson handoff permits QP and PP independently, without waiting for CP merge or QP↔PP dependencies. Early independent preparation within approved scope may precede the handoff; this graph describes verified output completion, not a forced start order. No practice selection still requires analysis/rationale; PP-DELIVERY then records the applicable none outcome. Do not repeat already-valid work to populate this graph.

<!-- execution-graph -->
```json
{
  "id": "MODULE",
  "nodes": [
    {
      "id": "CP-KNOWLEDGE",
      "requires": [],
      "context": [
        "CP-INDEX",
        "CP-KNOWLEDGE"
      ],
      "output": "Verified shared knowledge and objectives; actual research handoff.",
      "gate": "Applicable CP research/design verification"
    },
    {
      "id": "CP-LESSON",
      "requires": [
        "CP-KNOWLEDGE"
      ],
      "context": [
        "CP-INDEX"
      ],
      "output": "Stable actual Summary/MDX lesson candidate and CP handoff.",
      "gate": "Applicable CP standards and independent educational/technical QA"
    },
    {
      "id": "QP",
      "requires": [
        "CP-LESSON"
      ],
      "context": [
        "QP-INDEX"
      ],
      "output": "Reviewed assessment blueprint and canonical question bank.",
      "gate": "QP-01–06 including independent educational/technical QA"
    },
    {
      "id": "PP-ANALYSIS",
      "requires": [
        "CP-LESSON"
      ],
      "context": [
        "PP-INDEX"
      ],
      "output": "Verified skills analysis and reviewed selection/rationale, including none.",
      "gate": "PP-01/02 and independent AR-06 review; AR-07 feasibility where applicable"
    },
    {
      "id": "PP-DELIVERY",
      "requires": [
        "PP-ANALYSIS"
      ],
      "context": [
        "PP-INDEX"
      ],
      "output": "Selected activities and evidence, or justified none without artificial exercise.",
      "gate": "Applicable PP-03–08 and independent review; no exercise when not selected"
    },
    {
      "id": "INTEGRATED-QA",
      "requires": [
        "CP-LESSON",
        "QP",
        "PP-DELIVERY"
      ],
      "context": [
        "MODULE-DELIVERY",
        "CA-08"
      ],
      "output": "Exact combined candidate with applicable tests and learner journeys.",
      "gate": "Independent QA, exact applicable Website/Database CI, security/regression/coverage"
    },
    {
      "id": "FINAL-REVIEW",
      "requires": [
        "INTEGRATED-QA"
      ],
      "context": [
        "MODULE-DELIVERY",
        "AR-08",
        "EXECUTION-AUDIT"
      ],
      "output": "Non-author exact-candidate product review and distinct Execution Report audit receipts.",
      "gate": "Both applicable independent verdicts before handoff under ER-05/06"
    },
    {
      "id": "PO-ACCEPTANCE",
      "requires": [
        "FINAL-REVIEW"
      ],
      "context": [
        "MODULE-DELIVERY"
      ],
      "output": "Actual PO acceptance and explicit merge approval.",
      "gate": "No self-approval"
    },
    {
      "id": "SOURCE-INTEGRATION",
      "requires": [
        "PO-ACCEPTANCE"
      ],
      "context": [
        "DEV-WORKFLOW"
      ],
      "output": "Verified merged source and applicable post-merge checks.",
      "gate": "Actual merge authority and verified source integration; authorized DEV publication is verified separately"
    }
  ]
}
```
<!-- /execution-graph -->

## Quality Loop refinement (2026-12-20 ICT)

For new admissions/expressly authorized future refinements, each coarse CP/QP/PP node expands into the existing substantive stage outputs and independent gates under [QL-01–06](verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict). Coarse graph readiness is insufficient until actual predecessor local gates PASS, except within an explicitly authorized OPT-01 risk-tiered checkpoint package where verified inputs and producer self-check permit bounded work. Outside the package, applicable independent PASS is required; graph cannot decide risk or issue PASS. Keep R0–R3 in existing checkpoint evidence, not new graph nodes or queue rows. Affected descendant review follows EG-R06/07. Review baselines and disjoint preparation can proceed independently; scope, exact final-candidate gates and existing publication remain unchanged.

## Capability connection

Use the [capability projection](documentation-graph.md#capability-relationships--cg-po-refinement-2026-12-23-ict) for detailed semantic relations, roles, conditional branches, verification and context; the coarse module DAG here remains canonical for integrated checkpoint output dependencies. Query capability impact and actual changed contracts before deciding re-verification. No additional live queue or automatic readiness inference.

## Use

Resolve from verified origin/dev SHA using the existing CLI:

```bash
pnpm --dir website docs:execution --ref VERIFIED_FULL_SHA
pnpm --dir website docs:execution --ref VERIFIED_FULL_SHA --changed QP
```

Default output lists nodes and topological waves. Repeated --changed NODE returns changed nodes and transitive descendants as review candidates. This does not label any node PASS, ready, failed or rework automatically. For generic engineering/CD use a small task-scoped DAG in the existing record when useful; a simple task may use one bounded verification checkpoint. No artificial mandatory stage or additional graph registry. Manual fallback: follow actual workflow predecessors, assess affected consumers and gates, preserve valid evidence. Mít owns actual execution decisions and checkpoint persistence.

Example: a semantic CP lesson change may affect both QP and PP and later acceptance. A question-only correction affects QP and downstream integrated gates, not PP unless actual shared contracts are affected. A changed candidate still needs applicable exact-candidate checks. If actual dependency differs from template, record the scoped reason, preserve approved authority, and assess all actual consumers before action.
