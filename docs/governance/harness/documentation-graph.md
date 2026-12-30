# Knowledge and Capability Graph

<!-- docs-graph -->
```json
{"id":"DOC-GRAPH","kind":"standard","related":["DOCS-INDEX","DEV-INTAKE","ES-RULES"]}
```
<!-- /docs-graph -->

Read-only semantic knowledge/capability discovery and context routing, not execution orchestration. The graph answers how stable capabilities connect to achieve an objective, then where their applicable knowledge lives. [HE-04](context-loading.md) and root [AGENTS.md](../../../AGENTS.md) remain the bootstrap and context-gate authority. GE-01 does not change admission, approved revisions, quality gates, task state, model/merge/hosted authority or schedules.

## DG-R01–10

| Rule | Requirement |
| --- | --- |
| DG-R01 | Git Markdown is canonical knowledge. |
| DG-R02 | Document IDs are globally unique and stable across moves; never reuse an ID for an unrelated responsibility. |
| DG-R03 | Store metadata with its document; workflow indexes own structured assignment routes. |
| DG-R04 | No parallel registry/database, persistent graph cache or generated context-plan commit. |
| DG-R05 | Distinguish required, conditional, related, authority and immutable historical relations. |
| DG-R06 | Deterministic read-only resolver; exact commit SHA for execution, explicit worktree mode for authoring validation. |
| DG-R07 | A graph plan is not task authorization, status, competence, or verification evidence. |
| DG-R08 | Preserve every applicable substantive rule, task-specific exception, actual input, current policy and pinned approval evidence. HE-04 assigns orchestration-only L2 reads to Mít and execution audit; scoped content children read the assigned role/stage, applicable standards and actual evidence. If uncertain expand context or stop; do not infer inapplicability. |
| DG-R09 | Export plans/graphs to stdout; no automatic file writes, network, code execution from metadata or new dependencies. |
| DG-R10 | Validate metadata, IDs, references and affected routes when changing documents; mandatory CI enforcement is separate HE-05. |

## Format

One marked JSON block per enrolled Markdown document, near the top (assignment section for workflow routers). The body remains authoritative for rules and acceptance. Required keys: `id`, `kind` (router, policy, workflow, specification, standard, contract, role, evidence). Optional keys: `requires`, `authority`, `related` (arrays of IDs); `conditional` (array of {id, when}, where when is applicable:ID); `historical` (immutable commit URLs, not traversed); `workflow`, `routes` (stage/role selector arrays, required IDs, optional route-scoped conditional array of {id, when}, guidance, assignment), `inputs`. IDs remain unchanged on relocation. Required and authority edges are followed; related/historical edges are not automatic reads. Conditional edges require explicit applicability decisions, never inferred false; route-scoped edges apply only to matching stage/role, are exported and included in capability impact, and do not remove a hard requirement from another matching route. References to unenrolled documents still apply under actual workflow/spec. Ordinary Markdown links are navigational; do not traverse every link as a requirement.

AGENTS.md is a native entrypoint. Knowledge scope is an explicit allowlist: docs/README.md and Markdown inside docs/engineering/, docs/governance/, docs/content-production/, docs/quality/, docs/delivery/, plus native agent skills. All curriculum/ and execution/ files remain outside the graph even if they contain metadata markers. list, graph, execution and resolve load only knowledge; resolve --task additionally reads the single index and attaches the selected row without loading the record or history. tasks reads the index only. Full validate/guard audits relative links across both separate trees and knowledge; guard additionally checks task lifecycle and evidence integrity. A cross-root link is navigation, not a dependency edge. role/skill discovery retains native SKILL.md frontmatter (ID SKILL- plus upper-case native name). No metadata inserted into public MDX, queue, task records, findings registers, execution reports, question bank or native skills. Branch-only patrol registers must be verified on their own branch as required by QA/CD; they are not duplicated into dev. Current governance and graph are pinned at verified dev SHA; task approvals/candidate and runtime evidence may be at other exact revisions. A plan does not replace those reads. Explicit --task lookups attach only the selected management row separately; never add the queue/record to required knowledge nodes.

## Capability relationships — CG (PO refinement 2026-12-23 ICT)

Extend GE-01 metadata in canonical workflow/role/standard owners with optional `capabilities` records; there is no second registry, graph database, service or duplicated workflow. Each record describes a stable `CAP-*` ID, name, required predecessor capability IDs (`requires`), input, output, gate and either an exact existing `route: {workflow, stage}` or explicit existing `actors` (MIT/PO/AR roles or AUTOMATION for existing approved pipelines). Routes derive candidate roles and assignment descriptions from the canonical router; the applicable role must still be explicitly selected and authorized. Optional fields: `standards`, `supportedBy` (existing knowledge/skill IDs), `verifiedBy`, `coordinatedBy`, `feedbackTo` (capability IDs), `conditional` (capability ID plus explicit when description). Actual workflows, role boundaries, gates and scope remain authoritative; metadata is an advisory semantic projection, not execution admission or a new gate.

| Relationship | Meaning |
| --- | --- |
| REQUIRES / ENABLES | Verified predecessor output dependency / inverse, derived from hard and explicitly applicable conditional prerequisites. |
| CONSUMES / PRODUCES | Connect a required predecessor output to its consumer; output nodes are derived from capability IDs, no second artifact registry. External actual inputs remain explicit text, not invented evidence. |
| PERFORMED_BY | Existing role or route selector; not verified runtime availability, permission or child assignment. |
| GOVERNED_BY | Canonical owning standard and explicitly applicable knowledge; assignment routing still resolves required/conditional context. |
| VERIFIED_BY / COORDINATED_BY | Independent verification obligation / orchestration support, not prerequisite task launch or self-review authorization. |
| SUPPORTED_BY | Candidate skill or reference, not automatic activation/installation or runtime availability. |
| CONDITIONAL_ON | Conditional predecessor, reported as applicable, not-applicable or unresolved; only applicable edges enter the ordered dependency graph. |
| FEEDBACK_TO | Route findings to responsible capability; correction is governed by VL/QL, not a cyclic execution DAG. |

CP, QP and PP stage capabilities, shared MA/verification/audit, module delivery, publication and QA/CD/retest are mapped initially. QP and PP independently consume the stable CP handoff. The graph retains stable stage IDs/edges; [OPT-01 risk-tiered checkpoints](verification-loop.md#opt-01--risk-tiered-checkpoints) may combine eligible stages without changing their outputs or dependencies. Graph labels are advisory; actual risk, package review and gate decisions remain in pinned workflow evidence. The Practice workflow owns selection and the applicable evidence; see [Practice delivery boundary](../../content-production/practice/workflow.md#module-delivery-boundary). An inline proposal can feed back to CP for affected review but never makes the initial CP handoff depend on PP. QA observation/retest and corrective work may feed each other only through applicable existing authorization, idle/coverage and actual deployment gates. Existing GE-02 remains the coarse verified-output template; CG adds detailed capability relations without replacing GE-02 or live execution records.

A target query traverses hard and explicitly applicable prerequisites. Applicable edges project REQUIRES, CONSUMES and ENABLES with their conditional key as provenance. Non-applicable and unresolved edges remain visible separately. Unresolved consumers and their selected dependents appear in the plan but not in the verified-output waves; unrelated preparation stays visible. Cycle validation checks the hard graph and the graph after explicit applicability decisions; feedback edges are not prerequisites. Query observations and later retests as distinct objectives when a historical predecessor and a current output have the same capability ID. Waves describe verified-output dependencies, not readiness, simultaneous worker counts, or mandatory start order; independent preparation may precede predecessor completion.

Document changes follow required, authority, conditional and route references conservatively; impact queries identify downstream consumers and review obligations, not automatic rework. An unresolved conditional consumer stays a potential impact; an explicitly non-applicable edge does not propagate that impact. A verifier added to review one producer does not invalidate other producers it reviews. Unmapped changes require manual assessment. Do not load every producer's documents into each child; resolve the selected capability and exact role, then actual skills and L4 evidence. No task statuses, candidate SHAs, PR records, live worker state or findings in capability metadata.

## CLI

From repository root (existing website package; no extra install for these commands):

```bash
pnpm --dir website docs:tasks --ref VERIFIED_FULL_SHA
pnpm --dir website docs:tasks --ref VERIFIED_FULL_SHA --task TASK-ID
pnpm --dir website docs:list --ref VERIFIED_FULL_SHA
pnpm --dir website docs:resolve --ref VERIFIED_FULL_SHA --task TASK-ID --workflow QP --stage QP-04 --role AR-06
pnpm --dir website docs:resolve --ref VERIFIED_FULL_SHA --workflow PP --stage PARENT --role MIT
pnpm --dir website docs:resolve --ref VERIFIED_FULL_SHA --node WEBSITE-ARCHITECTURE --node CODING
pnpm --dir website docs:graph --ref VERIFIED_FULL_SHA --format mermaid
pnpm --dir website docs:capabilities --ref VERIFIED_FULL_SHA --node CAP-MODULE-INTEGRATE
pnpm --dir website docs:capabilities --ref VERIFIED_FULL_SHA --node CAP-PP-HANDOFF \
  --include CAP-PP-HANDOFF:CAP-PP-FINAL \
  --exclude CAP-PP-HANDOFF:CAP-PP-INLINE-EVIDENCE \
  --exclude CAP-PP-HANDOFF:CAP-PP-EXTERNAL-EVIDENCE
pnpm --dir website docs:capabilities --ref VERIFIED_FULL_SHA --changed CAP-QP-03
pnpm --dir website docs:capabilities --ref VERIFIED_FULL_SHA --changed CP-INSTRUCTIONAL-DESIGN
pnpm --dir website docs:resolve --ref VERIFIED_FULL_SHA --capability CAP-CP-03 --role AR-02
pnpm --dir website docs:validate --ref VERIFIED_FULL_SHA
pnpm --dir website docs:validate --worktree
pnpm --dir website docs:test
```

Substitute full 40-hex verified commit SHA. CLI never fetches, checks out or modifies Git. Worktree mode is explicitly unpinned, for local authoring only, not execution. For `resolve`, use repeated `--include ID` / `--exclude ID` after assessing document applicability; unresolved conditions remain visible and return exit 2. `--skill testerlab-content-authoring` (repeatable) selects actual applicable native skills; no automatic skill installation. Capability queries return JSON; omit selectors for the full projection, repeat --node for multiple goals or --changed for impact (not both). For capability queries, use repeated `--include CONSUMER:PREREQUISITE` / `--exclude CONSUMER:PREREQUISITE` after assessing the specific edge condition. The example above selects standalone only; include inline and/or external as appropriate, or exclude all three for independently justified none. Missing decisions remain unresolved, and unknown, duplicate or conflicting decisions are invalid. Capability-based resolve uses the existing resolver, no automatic skill activation. Default output JSON; resolve supports `--format text`. Graph supports JSON or Mermaid. Exit 1 = validation/input error; 2 = unresolved context. Missing task/stage/role or unknown route cannot establish readiness. Structural graph errors fail closed. Relative-link errors in required documents remain unresolved; unrelated link errors fail the full validate audit but do not prevent resolving an otherwise valid assignment. Even an empty unresolved list does not authorize action: verify actual approval/record, dependencies, source/evidence, skills and any mandatory rules outside graph.

L0/L1 use AG-04 and the read-only task projection. Use resolver for L2/L3, pass only relevant context to children, and load L4 evidence on demand. Required plans order common static authority/role/assignment/verification documents first in a stable order, then other IDs deterministically; keep actual task inputs and dynamic evidence last when the runtime permits prompt assembly. This enables possible prefix reuse, not proof of actual caching or authority priority. For direct engineering/review/publication select relevant nodes and existing AG-05 routes; not all task-specific standards are enrolled. For manual fallback, read workflow index JSON route and its referenced document IDs (search marker/ID), recursively resolve required/authority and applicable conditional edges, consult ordinary links and exact task/role/skill rules. Never skip a required read because CLI is absent.

## Validation boundary

Checks unique IDs, supported metadata fields/types, targets, routes, capability contracts/references and acyclic hard prerequisites, and native skill identity in the knowledge graph, with relative Markdown file references audited separately across all three trees. Only knowledge nodes contribute historical graph links. Existing plain-text path mentions, external URLs, exact anchor semantics, substantive rule conflicts and runtime applicability require separate audit/review; no internet verification. Cycles in documentation are valid and deduplicated; execution dependencies are a different graph. Historical links appear in graph export and are not loaded or expanded automatically by resolver; a selected historical task reference is returned only for explicit lookup. Unenrolled docs are reported as warnings, not a reason to omit their rules. Tests cover deterministic resolution and malformed graphs; CI enforcement remains HE-05.
