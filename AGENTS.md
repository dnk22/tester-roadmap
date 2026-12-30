# TesterLab — Agent entrypoint

Vietnamese Software Testing & Quality Engineering learning platform. `dev` integration; `main` production. [Documentation index](docs/README.md).

## Authority and non-negotiable rules

[Project governance](docs/governance/project-governance.md) is canonical. PO owns scope/acceptance/release; Architect owns design/review; Mít is orchestration-only, delegates all substantive work to actual qualified children, never reviews or issues PASS; Codex separately authorized. Do not self-admit, expand permission, bypass gates, fabricate evidence, overlap writers, force-push or mutate hosted data without authorization. Verify exact approved scope/revision, current rules, ownership and actual evidence. Preserve valid checkpoints and historical evidence.

## AG-04 — Bootstrap

For parent/intake orchestration verify fresh origin/dev HEAD; read this file and:

- [Context loading and scheduled intake](docs/governance/harness/context-loading.md)
- [CD Feature First / CD-R26](docs/quality/corrective/operation.md)

Use `pnpm --dir website docs:tasks --ref FULL_SHA` for the canonical queue projection and exact task/dependency lookup; the authoritative index is `execution/task-index.md`, and active records live under `execution/tasks/active/`. Neither execution records nor module blueprints enter knowledge context. Resolve current actual active/idle state before action. Do not infer eligibility or PASS from missing data. For explicitly assigned CP/QP/PP AR-01–07 children, Mít pins these intake decisions and supplies the scoped HE-04 L3/L4 assignment; the child does not repeat queue/claim/CI administration. Read all applicable rules and evidence; AR-08 retains execution-audit context. Other routes retain existing requirements.

## AG-05 — Routing

Use [Governance & Agent Harness](docs/governance/README.md) and [Documentation Graph](docs/governance/harness/documentation-graph.md) for capability relationships and role/stage-specific knowledge. For mapped work use `docs:capabilities --ref FULL_SHA --node CAP-ID` and resolve the selected capability/role with `docs:resolve --ref FULL_SHA --capability CAP-ID --role ROLE`; verify actual scope, conditional gates and evidence before delegation. Read the exact approved task/record, scoped [curriculum](curriculum/README.md) and actual relevant dependencies/evidence separately. Current knowledge is limited to the five functional directories under `docs/`, the index and native agent skills. Do not bulk-read `execution/` or `curriculum/`.

- Module development: [Module Delivery](docs/delivery/module-delivery.md), [CP](docs/content-production/lesson/README.md), [QP](docs/content-production/question/README.md), [PP](docs/content-production/practice/README.md).
- Engineering: [Product Engineering](docs/engineering/README.md); applicable [Development Workflow](docs/delivery/development-workflow.md).
- Quality: [QA](docs/quality/patrol/README.md), [CD](docs/quality/corrective/README.md); distinct authority and state; [quality index](docs/quality/README.md).
- Publication/migration: [Publication](docs/delivery/publication/publication-standard.md), [DEV synchronization](docs/delivery/publication/automatic-dev-publication.md), [DEV migration](docs/delivery/operations/database-migration.md).

Before delegation read applicable [orchestration](docs/governance/agent-orchestration.md), [roles](docs/governance/roles/README.md), [assignment](docs/governance/assignment-contract.md), [skills](.agents/skills/README.md) and [knowledge-gap rules](docs/governance/knowledge-gap-resolution.md). Apply the [model policy](docs/governance/agent-orchestration.md#ma-03--model-selection-and-resource-budget). Verify true runtime capability.

Before handoff apply [Verification Loop](docs/governance/harness/verification-loop.md) and independent [Execution audit](docs/governance/harness/execution-audit.md). No PASS from incomplete/stale evidence; Mít never supplies substantive verdicts. Stop safely on missing mandatory capability/authority; escalate once with evidence. No idle reports or unchanged retries.
