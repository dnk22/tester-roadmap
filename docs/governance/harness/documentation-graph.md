# Documentation Graph

<!-- docs-graph -->
```json
{"id":"DOC-GRAPH","kind":"standard","related":["DOCS-INDEX","DEV-INTAKE","ES-RULES"]}
```
<!-- /docs-graph -->

Read-only context routing, not execution orchestration. [HE-04](context-loading.md) and root [AGENTS.md](../../../AGENTS.md) remain the bootstrap and context-gate authority. GE-01 does not change admission, approved revisions, quality gates, task state, model/merge/hosted authority or schedules.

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
| DG-R08 | Preserve all existing applicable mandatory reads, task-specific exceptions, actual inputs, current policies and pinned approval evidence. If uncertain expand context or stop; do not infer inapplicability. |
| DG-R09 | Export plans/graphs to stdout; no automatic file writes, network, code execution from metadata or new dependencies. |
| DG-R10 | Validate metadata, IDs, references and affected routes when changing documents; mandatory CI enforcement is separate HE-05. |

## Format

One marked JSON block per enrolled Markdown document, near the top (assignment section for workflow routers). The body remains authoritative for rules and acceptance. Required keys: `id`, `kind` (router, policy, workflow, specification, standard, contract, role, evidence). Optional keys: `requires`, `authority`, `related` (arrays of IDs); `conditional` (array of {id, when}, where when is applicable:ID); `historical` (immutable commit URLs, not traversed); `workflow`, `routes` (stage/role selector arrays, required IDs, guidance, assignment), `inputs`. IDs remain unchanged on relocation. Required and authority edges are followed; related/historical edges are not automatic reads. Conditional edges require explicit applicability decisions, never inferred false. References to unenrolled documents still apply under actual workflow/spec. Ordinary Markdown links are navigational; do not traverse every link as a requirement.

AGENTS.md is a native entrypoint. Knowledge scope is an explicit allowlist: docs/README.md and Markdown inside docs/engineering/, docs/governance/, docs/content-production/, docs/quality/, docs/delivery/, plus native agent skills. All curriculum/ and execution/ files remain outside the graph even if they contain metadata markers. list, graph, execution and resolve load only knowledge; resolve --task additionally reads the single index and attaches the selected row without loading the record or history. tasks reads the index only. Full validate/guard audits relative links across both separate trees and knowledge; guard additionally checks task lifecycle and evidence integrity. A cross-root link is navigation, not a dependency edge. role/skill discovery retains native SKILL.md frontmatter (ID SKILL- plus upper-case native name). No metadata inserted into public MDX, queue, task records, findings registers, execution reports, question bank or native skills. Branch-only patrol registers must be verified on their own branch as required by QA/CD; they are not duplicated into dev. Current governance and graph are pinned at verified dev SHA; task approvals/candidate and runtime evidence may be at other exact revisions. A plan does not replace those reads. Explicit --task lookups attach only the selected management row separately; never add the queue/record to required knowledge nodes.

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
pnpm --dir website docs:validate --ref VERIFIED_FULL_SHA
pnpm --dir website docs:validate --worktree
pnpm --dir website docs:test
```

Substitute full 40-hex verified commit SHA. CLI never fetches, checks out or modifies Git. Worktree mode is explicitly unpinned, for local authoring only, not execution. Use repeated `--include ID` / `--exclude ID` after assessing the corresponding conditional applicability; unresolved conditions remain visible and return exit 2. `--skill testerlab-content-authoring` (repeatable) selects actual applicable native skills; no automatic skill installation. Default output JSON; resolve supports `--format text`. Graph supports JSON or Mermaid. Exit 1 = validation/input error; 2 = unresolved context. Missing task/stage/role or unknown route cannot establish readiness. Structural graph errors fail closed. Relative-link errors in required documents remain unresolved; unrelated link errors fail the full validate audit but do not prevent resolving an otherwise valid assignment. Even an empty unresolved list does not authorize action: verify actual approval/record, dependencies, source/evidence, skills and any mandatory rules outside graph.

L0/L1 use AG-04 and the read-only task projection. Use resolver for L2/L3, pass only relevant context to children, and load L4 evidence on demand. For direct engineering/review/publication select relevant nodes and existing AG-05 routes; not all task-specific standards are enrolled. For manual fallback, read workflow index JSON route and its referenced document IDs (search marker/ID), recursively resolve required/authority and applicable conditional edges, consult ordinary links and exact task/role/skill rules. Never skip a required read because CLI is absent.

## Validation boundary

Checks unique IDs, supported metadata fields/types, targets, routes and native skill identity in the knowledge graph, with relative Markdown file references audited separately across all three trees. Only knowledge nodes contribute historical graph links. Existing plain-text path mentions, external URLs, exact anchor semantics, substantive rule conflicts and runtime applicability require separate audit/review; no internet verification. Cycles in documentation are valid and deduplicated; execution dependencies are a different graph. Historical links appear in graph export and are not loaded or expanded automatically by resolver; a selected historical task reference is returned only for explicit lookup. Unenrolled docs are reported as warnings, not a reason to omit their rules. Tests cover deterministic resolution and malformed graphs; CI enforcement remains HE-05.
