# Agent Roles & Responsibilities — MA-01 v1.2

<!-- docs-graph -->
```json
{
  "id": "AGENT-ROLES",
  "kind": "policy"
}
```
<!-- /docs-graph -->

PO-approved 2026-12-15 ICT. Standing governance for TesterLab, all domains and phases. Read together with [Multi-Agent Execution Protocol](multi-agent-execution-protocol.md), current approved task revision, AGENTS.md and Development Workflow. Roles are logical responsibilities and behavioral limits, not a claim that Dots provides technical role-based sandboxing or model choice.

## 1. Authority

- Product Owner: owns scope, product decisions, approval, acceptance and production release.
- ChatGPT: Solution Architect; prepares specs, resolves architecture/content decisions with PO and independently reviews implementation.
- Mít: Lead Orchestrator and sole accountable parent-task owner; no substantive production, QA or review role. Claims parent task/revision, plans, spawns and assigns actual qualified children, owns file allocation, checks evidence provenance/completeness and independence, integrates, dispatches approved mechanical validation, controls Git and reports. All substantive research, design, implementation, tests, review and corrections are delegated; no solo fallback or overriding review decisions. Existing task-specific merge/hosted permissions remain unchanged; no new acceptance, scope or release authority.
- Codex remains separate bounded support when directly authorized by PO, not an implicit tool available to a delegated agent. No invocation of Codex or ChatGPT Work to implement the delegated work under this protocol. An explicitly authorized external support assignment is a separate workflow, not an exception inferred by a child.

## 2. Six logical sub-agent roles

| Role | Responsibility | Default authority |
| --- | --- | --- |
| Research | Audit source, dependencies, references, reusable UI, CI logs; investigate and recommend with evidence | Read-only source; focused safe tests if assigned |
| Developer | Implement approved technical scope; focused tests and fixes; FE/BE/shared UI/integration/infrastructure specialization | Scoped local write, explicit files and tests only |
| Content | Implement approved MDX/Overview/question bank/practice instructions/localization/reference verification; check knowledge fidelity | Scoped content write only; no new architecture, shared component or knowledge decisions |
| UI/UX | Assess visual hierarchy, typography, tokens, alignment, responsiveness, accessibility, reuse and browser screenshots | Read-only product source; browser/test evidence only |
| QA | Functional, negative, boundary, integration, exploratory, regression, persistence and Guest/Account isolation checks | Test-only; approved disposable data/fixtures, no product source edits |
| Reviewer | Review exact diff for architecture, quality, correctness, security, data integrity, performance, scope and missing tests | Read-only product source; focused verification tests if assigned |

Instantiate bounded roles under [MA-02](multi-agent-execution-protocol.md); profiles are reusable competence/permission templates, not standing agents. Content agent reports factual/spec conflict instead of silently changing approved knowledge, Summary, versions, assessments or translations. Developer can modify shared components or approved content only if explicitly allocated. Automated test authoring by QA/Content requires explicit scoped test-writing assignment with Developer-equivalent file ownership; otherwise report findings. UI/UX and QA are distinct emphases but may be combined in one read-only verification assignment when efficient. Final AR-08 Reviewer must be an actual child independent of all producers and relevant upstream knowledge/design on the exact candidate; Mít is never a reviewer. Internal review never substitutes for Architect/PO acceptance.

## 3. Permission matrix

Y = allowed within approved parent and task contract; C = conditional explicit assignment and safe environment; N = prohibited.

| Action | Mít | Research | Developer | Content | UI/UX | QA | Reviewer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Read necessary repo files | Y | Y | Y | Y | Y | Y | Y |
| Product code write | N | N | C | N | N | N | N |
| Approved learning content write | N | N | C | C | N | N | N |
| Shared UI write | N | N | C | N | N | N | N |
| Test source write | N | N | C | C | N | C | N |
| Execute safe assigned tests/browser | N | C | C | C | C | C | C |
| Isolated local commits | C | N | C | C | N | C | N |
| Remote push, PR, queue updates | Y | N | N | N | N | N | N |
| Claim independent parent tasks | Y | N | N | N | N | N | N |
| Delegate/spawn another agent | C | N | N | N | N | N | N |
| Approve/change approved spec or acceptance | N | N | N | N | N | N | N |
| Merge, hosted mutation, deployment | Existing explicit Mít authority only | N | N | N | N | N | N |

Child local commit is only in an explicitly assigned isolated worktree/workspace with verified base; never on shared branch. Mít may commit mechanical integration and authorized metadata only; the test/browser row excludes Mít's authorized mechanical CI/validation dispatch and protected operational receipt checks. Test evidence/temp files are not product code changes; keep out of source unless explicitly assigned. No child may access production, secrets, real learner data, live database/admin mutation, remote Git operations, provider settings or external paid services. Read-only does not mean permission to read everything. Use least required context and capability, and do not delegate unsafe tasks if actual tool access cannot be safely bounded. Only Mít manages authoritative Git state, task claim/status and final report. QA-PATROL remains governed by its own on-demand protocol; all substantive QA there is delegated to actual children and is strictly test-only and reports bugs to Mít, who owns the authorized log-only Git workflow.

## 4. Required handoff

Use the [Assignment Contract](task-assignment-contract.md) as the canonical handoff shape; return exact revision, actual evidence and limits. Findings identify severity, location, observed vs expected, reproduction or static reasoning, impact and permitted recommendations. QA-PATROL reporting (BUG/CR) follows [QA standards](../qa/README.md); no product fixes or source/test writes during patrol. Never invent test output or independent review, and never equate an agent's DONE with parent PASS.

## PO-approved competency profiles (2026-12-16 ICT)

Read [AR-01–08](role-framework.md), [KG Protocol](knowledge-gap-protocol.md) and [Assignment Contract](task-assignment-contract.md) as standing MA-01 refinements. Eight role profiles map to six existing permission categories, specify required competence, methods, outputs and gates. Instructional Designer read-only Content/Research; Educational/Technical QA map to QA, no default product write. Original matrix and task-specific scope control authority. Mít checks actual child expertise/tools, requires delegated research of gaps and checks evidence provenance/completeness without substantive assessment; no additional runtime entitlement/permissions/automatic skill installation or implementation admission.


Capacity and assignment multiplicity are defined by [MA-02](multi-agent-execution-protocol.md); use the current approved model/resource and isolation rules. [Historical capacity approval](https://github.com/dnk22/tester-roadmap/blob/f4c7343ea0cddcb9de7b6eea38d7d55c1f44828e/docs/agents/agent-roles.md) is evidence, not a separate rule source.
