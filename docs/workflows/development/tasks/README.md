# Execution records — HE-03

<!-- docs-graph -->
```json
{
  "id": "ES-RULES",
  "kind": "standard"
}
```
<!-- /docs-graph -->

[Implementation Status](../implementation-status.md) is the sole authoritative task-state index. [Scheduled Execution](../mit-scheduled-execution.md) controls admission, eligibility, reconciliation and reporting. The [template](templates/task-record.md) describes the task record, not a second queue. Keep task IDs stable. Store only active/review/blocked/approved or otherwise necessary records; completed records compact to immutable references.

## ES-R01–10 — State integrity

| Rule | Requirement |
| --- | --- |
| ES-R01 | One authoritative index on dev; current lifecycle status only in its Queue. |
| ES-R02 | One unique stable task ID. Preserve terminal IDs and approved revision identity. |
| ES-R03 | One accountable parent owner; ownership and priority changes require existing authority. |
| ES-R04 | One writer per mutable resource, including task record; child agents never edit authoritative metadata. |
| ES-R05 | Update index and linked record in the same commit whenever related changes require both; never expose an inconsistent transition. |
| ES-R06 | Use expected-head/fast-forward metadata-only writes on dev, no force or mixed source/spec changes. |
| ES-R07 | On conflict re-fetch and reconcile exact ownership, actual state, approval and checkpoint before retry. |
| ES-R08 | Write only meaningful transitions/evidence/checkpoints; no idle log commits. |
| ES-R09 | No unauthorized approval, scope, owner, priority or dependency change; CD standing admission only within its policy. |
| ES-R10 | Before compaction verify terminal state and pin complete evidence at an immutable reachable revision. |

## Claim and resume

At the same verified dev SHA read the index, select eligible assigned work under existing authority, resolve its record and pinned approved spec. Tracking/DRAFT/terminal/other-owner records are not new claims. Reconcile actual branch/PR, CI, runtime/worker and dependency evidence. Unknown is not PASS. Record owner, approved identity, base, branch (or authorized evidence-only execution), checkpoint and next action before code; do not duplicate claims. Preserve exact candidate and evidence; revalidate only affected checkpoints plus all mandatory exact-candidate gates. Wait for approval/CI without restarting validated work. Parking is a note, not a new status.

Task records hold approval references, scoped decision evidence, execution context, latest resume action and verified checkpoints. Do not repeat the live lifecycle status as a field. Historical status in quoted migrated evidence is not authoritative. Report evidence as observed, not as future or implied PASS.

## Phase refinement records

Store PO-approved phase-specific review/refactor requests after candidate implementation under `docs/refinements/` (see [record conventions](../../../refinements/README.md)). A refinement record is scoped to the implementing parent and linked from its existing Task Record together with the pinned approval; not another queue, task ID, mandatory read for all roles or a new PR for pre-merge feedback. Use the existing review/verification gates; correct in-scope material findings before PO merge acceptance and reverify affected outputs and exact candidate. Keep general quality standards in their canonical workflow/stage documents and provide a scoped record to only the affected roles. Retain review records as evidence until project completion; cleanup requires actual terminal disposition, verified reachable immutable evidence and no live references. Remove this temporary folder link when the folder is retired.

## Metadata write boundary

HE-03 PO approval permits the existing metadata-only dev update to include the canonical index and the linked task record under `tasks/active/`, only for the owned authorized task and real execution evidence; create/compact its record under the same authority and atomic write. No new product/spec/merge/hosted rights. If actual runtime schedule or connector permissions still constrain writes to the old single-file format, do not bypass that restriction, start new work or make a partial transition: report once and have the existing schedule owner reconcile its prompt without changing cadence. Read-only review/reconciliation remains permitted within existing authority.

## Compaction

On verified INTEGRATED/RELEASED, retain ID/status and the approved revision, dependency and integration/release evidence through a pinned complete record at a reachable commit. Update the index link before removing the working record in the same atomic metadata commit. Preserve any independent open publication/review task. Never delete evidence before it is reachable and verified; no archive directory or parallel state store required. For historical migrated rows the original complete immutable queue row is the reference. Do not reopen a terminal ID; create a separately approved follow-up.
