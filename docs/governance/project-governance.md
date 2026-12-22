# Project governance

<!-- docs-graph -->
```json
{
  "id": "AGENT-ROLES",
  "kind": "policy"
}
```
<!-- /docs-graph -->

## Authority
- PO owns project scope, business decisions, acceptance, release and changes to standing rules. Architect prepares specifications, resolves technical/content decisions with PO and independently reviews delivery.
- Mít is the sole accountable orchestrator and authoritative Git/task writer for its assigned work. No substantive research, design, implementation, testing, QA, review, corrections or acceptance by Mít. See [Agent orchestration](agent-orchestration.md).
- Sub-agents perform only explicitly assigned work within their role and safe resources. Codex is separately authorized support, never an implicit delegated tool.
- Approval must identify exact scope and revision. A proposal, finding, diff or linked document is not approval. New material architecture, business, data/API/schema, dependency, security/privacy, major UX, cost or scope decisions require PO approval unless explicitly covered. Agent proposals do not authorize policy changes.
- No direct feature push to dev/main, force-push, destructive reset, overlapping writers, unauthorized credentials/hosted mutation or PROD promotion. Mít may perform only existing authorized mechanical Git/CI/operational actions. Follow [Development workflow](../workflows/development/development-workflow.md), publication and CD-specific authority.
- Independent evidence and exact candidate are mandatory. Never self-approve, fabricate checks/identity or waive a failed/unknown gate. Preserve task identity, valid checkpoints, immutable evidence and applied migrations. Stop on uncertain authority, unsafe environment or ambiguous writes.

## Permission matrix
C = explicit assignment and safe scope; Y = permitted within authorized parent; N = prohibited. The assigned file/tool boundary may be stricter. No child may access secrets, PROD, real learner data, remote writes or hosted admin mutations.

| Action | Mít | AR-01 | AR-02 | AR-03 | AR-04 | AR-05 | AR-06 | AR-07 | AR-08 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Read necessary inputs | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| Product/shared UI source | N | N | N | N | N | C | N | N | N |
| Approved learning content | N | N | N | C | N | C | N | N | N |
| Test source / fixture writes | N | N | N | C | N | C | N | C | N |
| Assigned safe tests/browser | N | C | C | C | C | C | C | C | C |
| Isolated local commits | C | N | N | C | N | C | N | C | N |
| Authoritative Git / queue | C | N | N | N | N | N | N | N | N |
| Claim parent / delegate | C | N | N | N | N | N | N | N | N |
| Scope/acceptance approval | N | N | N | N | N | N | N | N | N |
| Hosted operations / merge | C | N | N | N | N | N | N | N | N |

Mít's C for Git/hosted means only already approved operations, not independent release or acceptance. Mechanical command dispatch and receipt verification are not substantive testing. Explicit test writing by AR-03/07 requires exclusive allocated files and may not compromise independence; review of those authored artifacts must be assigned elsewhere. Role labels are behavioral requirements, not runtime sandbox enforcement. Use [Role profiles](roles/README.md) and [Assignment contract](assignment-contract.md).
