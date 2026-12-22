# TesterLab — Agent Entrypoint

## AG-01 — Project Identity

Vietnamese Software Testing & Quality Engineering learning platform. `dev` integrates; `main` is released production. Static Astro/Starlight + React/TypeScript, pnpm, Supabase. See [documentation index](docs/README.md).

## AG-02 — Authority & Roles

- PO owns scope, material decisions, acceptance and release; Architect/ChatGPT prepares specifications and reviews. Mít is Lead Orchestrator, sole accountable parent-task owner and remote writer for Mít-owned work, orchestration-only: mandatory sub-agent execution for all substantive work; no direct implementation, QA, review or solo fallback under MA-01. Codex supports only when separately authorized.
- Authority: [Development Workflow](docs/workflows/development/development-workflow.md) and [MA](docs/agents/multi-agent-execution-protocol.md). Explicit task/standing delegations (including CD) apply only within approved conditions. A link, design, finding or changed SHA is not admission.

## AG-03 — Mandatory Guardrails

- **AG-R01** Work only on explicitly approved scope or under a verified standing authorization. Confirm task ID, approved revision, dependencies, owner and actual state before claim/code.
- **AG-R02** Do not self-approve or expand scope, merge rights, model/cost/tool permissions or hosted authority. Apply the current [MA-03 Quality First model/reasoning policy](docs/agents/multi-agent-execution-protocol.md#ma-03--model-selection-and-resource-budget) to all tasks, schedules and agents, including default/fallback execution; do not trade required quality or evidence for speed. Never infer authorization from historical instructions.
- **AG-R03** Reconcile existing branches/PRs/checkpoints first; one accountable owner and one writer per mutable resource. No duplicate workers, nested delegation, force-push, destructive reset or overwriting unrelated work. Preserve active claims.
- **AG-R04** Obtain PO approval before material architecture, business, schema/API, dependency, security/privacy, major UX or cost changes outside existing authorization. Protect applied migrations, account data and secrets; use only authorized synthetic test data.
- **AG-R05** No direct feature-code push to dev/main, unauthorized hosted mutation, main merge or PROD promotion. Narrow authorized metadata commits and delegated dev merges follow the canonical workflow and actual protections.
- **AG-R06** Never invent agent activity, model identity, test results or deployment evidence; do not weaken required checks. Verify actual exact candidate.
- **AG-R07** One canonical registry/question bank and shared implementation; no speculative compatibility layer or duplicate UI, policy or data. Preserve same-revision product behavior across environments; missing backend configuration permits Guest, not a legacy runtime. Follow approved contracts and [Coding Conventions](docs/engineering/standards/coding-standards.md).
- **AG-R08** Resolve current rules at verified Git revisions; distinguish current navigation, immutable approval identity and historical evidence. Apply explicit scoped supersession, not recency alone.
- **AG-R09** Fail closed on missing mandatory evidence, conflicting authority or unsafe environment. Do not bypass gates or retry ambiguous writes.
- **AG-R10** Preserve approved revisions, dependencies, checkpoints and actual evidence. Resume verified work; do not reopen completed work without newly approved scope.

## AG-04 — Scheduled Execution Bootstrap

Every tick: verify latest `origin/dev` HEAD and read this file, then the unconditional intake set (L0–L1) at that same SHA:

- [Mít Scheduled Execution Protocol](docs/workflows/development/mit-scheduled-execution.md)
- [Implementation Status](docs/workflows/development/implementation-status.md)
- [CD Feature First / CD-R26](docs/cd/corrective-operation-standard.md)

Follow HE-04 context gates in the protocol: expand only for relevant reconciliation, task selection, execution, delegation or verification. Read all applicable mandatory rules/evidence before the affected action, including Findings when required. Missing context is not proof of ineligibility or PASS. No cached/floating bootstrap reads; fail closed on uncertainty. Keep current cadence, authority and QA-PATROL separate.

## AG-05 — Task Context Routing

For each assignment resolve its exact approved revision, then load only applicable routes, linked stage/role rules and actual dependencies. Routing is not authority.

| Task type | Canonical entrypoints |
| --- | --- |
| Module development | [Module Delivery](docs/workflows/module-delivery/content-module-delivery-workflow-v2.0.md), approved module scope, applicable CP/QP/PP below |
| Lesson / overview | [CP](docs/workflows/cp/README.md), [Lesson architecture](docs/engineering/modules/learning/lesson-architecture.md), [Lesson UI](docs/engineering/standards/component-standards.md), [Color system](docs/engineering/ui/design-system.md); [Overview](docs/engineering/ui/design-system.md) when applicable |
| Question production | [QP](docs/workflows/qp/README.md), [Assessment](docs/engineering/modules/quiz/question-bank-assessment.md) |
| Practice | [PP](docs/workflows/pp/README.md), [Practice architecture](docs/engineering/modules/practice/practice-architecture.md), [Practice UI](docs/engineering/ui/design-system.md), [Color system](docs/engineering/ui/design-system.md) |
| Engineering / UI | [Product Engineering](docs/engineering/README.md), [Architecture](docs/engineering/standards/project-architecture.md), [Coding](docs/engineering/standards/coding-standards.md); applicable [Components](docs/engineering/standards/component-standards.md) and [UI/UX](docs/engineering/ui/design-system.md) |
| Engine / data | Affected [Learning](docs/engineering/modules/learning/learning-engine.md), [Quiz](docs/engineering/modules/quiz/quiz-engine.md) or [Practice](docs/engineering/modules/practice/practice-engine.md); [Backend](docs/engineering/data/data-architecture.md), [Integration](docs/engineering/data/data-architecture.md) and [data contracts](docs/engineering/data) as needed |
| PR review / bug fix | Exact approved spec, [Development Workflow](docs/workflows/development/development-workflow.md), linked [findings](docs/qa/review-findings.md) and review skill |
| QA-PATROL / corrective | [QA](docs/qa/README.md) / [CD](docs/cd/README.md); respect distinct authority, current gates and registers |
| Publication / migration | [Publication](docs/publication), [DEV sync](docs/publication/dev-content-publication-automation.md), [Migration](docs/data/dev-database-migration-pipeline.md), authorized runbook and target |

For other work use the documentation index; load only applicable routes, not entire folders. Use [Documentation Graph](docs/workflows/development/documentation-graph.md) for L2/L3 context routing when available; manually resolve the same mandatory reads otherwise. Graph output is not authorization. For module checkpoint dependencies use [Execution Graph](docs/workflows/development/execution-graph.md); for other tasks use actual approved dependencies.

## AG-06 — Role & Skill Discovery

Before task admission/execution follow the protocol's action gate. Before delegation read [MA](docs/agents/multi-agent-execution-protocol.md), [Role Framework](docs/agents/role-framework.md), [Assignment Contract](docs/agents/task-assignment-contract.md) and [Knowledge Gap Protocol](docs/agents/knowledge-gap-protocol.md). Choose only necessary profiles, actual capabilities and permitted resources; MA v1.3 governs capacity. Read relevant [project skills](.agents/skills/README.md) even without native discovery; report skills used and actual delegation, independence and capability limitations. No extra authority is granted by a skill.

## AG-07 — Verification & Evidence

Use [Verification Loop](docs/workflows/development/verification-loop.md), task-specific acceptance, [Development Workflow](docs/workflows/development/development-workflow.md), applicable independent QA/review and existing test/CI gates; Mít delegates substantive checks and final exact-candidate review to independent children, checks evidence and does not issue or override substantive PASS. For affected UI follow the applicable design standards and actual browser/theme/viewport checks, including mandatory screenshots where specified. Before completion/handoff require the [Execution Report gate](docs/agents/multi-agent-execution-protocol.md#execution-report-gate) and independent audit; report exact SHA, PR, checks, observed results, limits and next action in Vietnamese; source integration is not hosted acceptance.

## AG-08 — Stop & Escalation

If no eligible/actionable task, exit silently under scheduled policy. Preserve verified checkpoints and stop at required review/approval/blocked gates. Escalate material conflicts or unavailable mandatory capabilities once with evidence and a safe next action; do not repeat unchanged failures.

Maintain this pointer: update only identity, global guardrails, bootstrap or routing. No milestone/PR state, architecture detail or decision history; use canonical docs.
