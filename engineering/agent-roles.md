# Agent Roles & Responsibilities — MA-01 v1.2

PO-approved 2026-12-15 ICT. Standing governance for TesterLab, all domains and phases. Read together with [Multi-Agent Execution Protocol](multi-agent-execution-protocol.md), current approved task revision, AGENTS.md and Development Workflow. Roles are logical responsibilities and behavioral limits, not a claim that Dots provides technical role-based sandboxing or model choice.

## 1. Authority

- Product Owner: owns scope, product decisions, approval, acceptance and production release.
- ChatGPT: Solution Architect; prepares specs, resolves architecture/content decisions with PO and independently reviews implementation.
- Mít: Lead Orchestrator and sole accountable parent-task owner (may perform Developer or other authorized roles). Claims parent task/revision, plans, selects roles, owns file allocation, implements where appropriate, verifies every delegated result, integrates, runs exact-candidate validation, controls Git and reports. Single point of accountability even if all implementation is delegated. Existing task-specific merge/hosted permissions remain unchanged; no new acceptance, scope or release authority.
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

Instantiate only roles that add value to the parent task; no always-on agent pool. Each role/profile is reusable: multiple concurrent instances of the same role are explicitly permitted with unique, bounded assignments. Specializations are role labels, not separate standing agents. Content agent reports factual/spec conflict instead of silently changing approved knowledge, Summary, versions, assessments or translations. Developer can modify shared components or approved content only if explicitly allocated. Automated test authoring by QA/Content requires explicit scoped test-writing assignment with Developer-equivalent file ownership; otherwise report findings. UI/UX and QA are distinct emphases but may be combined in one read-only verification assignment when efficient. Reviewer must not be the author of the same changes if presented as an independent internal review. Internal review never substitutes for Architect/PO acceptance.

## 3. Permission matrix

Y = allowed within approved parent and task contract; C = conditional explicit assignment and safe environment; N = prohibited.

| Action | Mít | Research | Developer | Content | UI/UX | QA | Reviewer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Read necessary repo files | Y | Y | Y | Y | Y | Y | Y |
| Product code write | Y | N | C | N | N | N | N |
| Approved learning content write | Y | N | C | C | N | N | N |
| Shared UI write | Y | N | C | N | N | N | N |
| Test source write | Y | N | C | C | N | C | N |
| Execute safe assigned tests/browser | Y | C | C | C | C | C | C |
| Isolated local commits | Y | N | C | C | N | C | N |
| Remote push, PR, queue updates | Y | N | N | N | N | N | N |
| Claim independent parent tasks | Y | N | N | N | N | N | N |
| Delegate/spawn another agent | C | N | N | N | N | N | N |
| Approve/change approved spec or acceptance | N | N | N | N | N | N | N |
| Merge, hosted mutation, deployment | Existing explicit Mít authority only | N | N | N | N | N | N |

Local commit is only in an explicitly assigned isolated worktree/workspace with verified base; never on shared branch. Test evidence/temp files are not product code changes; keep out of source unless explicitly assigned. No child may access production, secrets, real learner data, live database/admin mutation, remote Git operations, provider settings or external paid services. Read-only does not mean permission to read everything. Use least required context and capability, and do not delegate unsafe tasks if actual tool access cannot be safely bounded. Only Mít manages authoritative Git state, task claim/status and final report. QA-PATROL remains governed by its own on-demand protocol; any delegated QA there is strictly test-only and reports bugs to Mít, who owns the authorized log-only Git workflow.

## 4. Required handoff

Every agent returns parent ID/revision, subtask ID, role, exact base/candidate SHA or workspace snapshot, actual model/tool capability if known, scope read/written, outcome COMPLETED/BLOCKED/FAILED (work status, not acceptance), deliverables (diff/paths or findings), commands/tests actually run and actual results, evidence references, limitations and open issues. Findings identify severity, location, observed vs expected behavior, reproduction or static reasoning, impact and recommended action where allowed. QA-PATROL keeps its existing bug-only reporting restrictions. Never invent test output or independent review, and never equate an agent's DONE with parent PASS.

## PO-approved competency profiles (2026-12-16 ICT)

Read [AR-01–08](agents/role-framework.md), [KG Protocol](agents/knowledge-gap-protocol.md) and [Assignment Contract](agents/task-assignment-contract.md) as standing MA-01 refinements. Eight role profiles map to six existing permission categories, specify required competence, methods, outputs and gates. Instructional Designer read-only Content/Research; Educational/Technical QA map to QA, no default product write. Original matrix and task-specific scope control authority. Mít checks actual expertise/tools, requires research of gaps and verifies evidence; no additional runtime entitlement/permissions/automatic skill installation or implementation admission.

## PO capacity decision — dynamic multi-instance delegation (2026-12-17 ICT)

[MA v1.3 — MA-02 dynamic multi-instance delegation](multi-agent-execution-protocol.md), approved blob `12539b43414eee6812afcab599fdb88f10dfc13e` (2026-12-17 ICT), is the current capacity authority. No fixed numeric ceiling on internal children project-wide, per parent or per role; any AR profile is a reusable template and can have multiple concurrent instances. Mít may dispatch useful independent subtasks without per-agent PO approval, sized by actual authorized runtime capacity, safe workspace/resource isolation and integration/verification effort. Preserve existing model, cost, tool and role permissions; no new paid capacity, nested delegation, additional dots, external workers, duplicate work or parent-task concurrency expansion. One Mít, one authoritative parent owner, one writer per mutable resource, unique assignment IDs and verified handoffs; required independent QA/review, exact integrated CI and PO/Architect acceptance unchanged. Retires prior three-child, single-child and per-role singleton wording, including QA-PATROL's old one-child restriction. QA-PATROL stays one bounded test-only session, ordinary authorized user activity and single register writer; midnight schedule and 30-minute dev intake unchanged. Apply at next safe checkpoint, no restarts or retroactive change to evidence. Policy is not a claim of unlimited platform quota.
