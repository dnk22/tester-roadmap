# Execution records — HE-03

<!-- docs-graph -->
```json
{
  "id": "ES-RULES",
  "kind": "standard"
}
```
<!-- /docs-graph -->

[Implementation Status](../../execution/task-index.md) is the sole authoritative task-state index. [Scheduled Execution](harness/context-loading.md) controls admission, eligibility, reconciliation and reporting. The [template](../../execution/tasks/templates/task-record.md) describes the task record, not a second queue. Keep task IDs stable. Store only active/review/blocked/approved or otherwise necessary records; completed records compact to immutable references.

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

## Status vocabulary

| Status | Execution rule |
| --- | --- |
| DRAFT | Discussion only; no implementation. |
| APPROVED | Eligible only for the explicitly approved revision, with required dependencies satisfied under the exact approved rule and no existing active claim. |
| IN_PROGRESS | Resume the recorded branch/checkpoint; never start again from scratch. |
| BLOCKED | Wait for a documented resolution/PO decision; do not repeat the same failed action or question. |
| PREPARED | Verified bounded source and focused tests on exact approved group branch SHA, not integrated. Satisfies only same-group dependency under WC-INT-01. |
| IN_REVIEW | Inspect the existing PR, review and CI; fix scoped feedback on the same branch; do not open a duplicate PR. |
| INTEGRATED | Merged into dev or already present in its verified baseline. Do not reimplement. |
| RELEASED | Included in a verified production release. Do not reimplement. |
| CANCELLED | Explicit PO decision to discontinue work without claiming implementation, integration, release or acceptance. Terminal; never satisfies an integration/release dependency. |

Approval belongs to the PO; ChatGPT records approved scope/revision. Mít can change execution status and evidence, not approve its own work. Explicit approval and spec revision are required even if a task name appears in architecture or roadmap. If a task is already terminal, register a new follow-up task ID rather than resetting the old task.

## Claim and resume

At the same verified dev SHA read the index, select eligible assigned work under existing authority, resolve its record and pinned approved spec. Tracking/DRAFT/terminal/other-owner records are not new claims. Reconcile actual branch/PR, CI, runtime/worker and dependency evidence. Unknown is not PASS. Record owner, approved identity, base, branch (or authorized evidence-only execution), checkpoint and next action before code; do not duplicate claims. Preserve exact candidate and evidence; revalidate only affected checkpoints plus all mandatory exact-candidate gates. Wait for approval/CI without restarting validated work. Parking is a note, not a new status.

Task records hold approval references, scoped decision evidence, execution context, latest resume action, verified checkpoints and the mandatory [Execution Report gate](harness/execution-audit.md#execution-report-gate) report or pinned link plus independent audit receipt. Do not admit IN_REVIEW-ready or claim completion/automatic closure without the required audit PASS. Do not repeat the live lifecycle status as a field. Historical status in quoted migrated evidence is not authoritative. Report evidence as observed, not as future or implied PASS.

## Phase refinement records

Store PO-approved phase-specific review/refactor requests after candidate implementation under `execution/refinements/`. A refinement record is scoped to the implementing parent and linked from its existing Task Record together with the pinned approval; not another queue, task ID, mandatory read for all roles or a new PR for pre-merge feedback. Use the existing review/verification gates; correct in-scope material findings before PO merge acceptance and reverify affected outputs and exact candidate. Keep general quality standards in their canonical workflow/stage documents and provide a scoped record to only the affected roles. Minimum record: parent task, pinned approval, relevant PR/candidate, date, actual finding or approved change, evidence/location, expected result, bounded acceptance and downstream impact, and actual closure evidence/limitations. Reuse parent evidence pointers; do not duplicate reports or live state. Ordinary internal corrections may use the verification loop without a separate refinement file.

Retain refinement records as project review evidence during development. At final integration/compaction preserve complete approval and closure evidence at reachable immutable revisions. At a PO-approved terminal-task cleanup, remove completed working refinements, superseded task-only curriculum briefs and evidence copies only when the relevant tasks are terminal/compacted, needed findings remain tracked, evidence is verified at a reachable immutable revision (including after squash), and live references are removed or pinned. Keep current curriculum scope, active task inputs and any still-required working artifacts. No automatic deletion, archive tree or new schedule.

## Metadata write boundary

HE-03 PO approval permits the existing metadata-only dev update to include the canonical index and the linked task record under `execution/tasks/active/`, only for the owned authorized task and real execution evidence; create/compact its record under the same authority and atomic write. No new product/spec/merge/hosted rights. If actual runtime schedule or connector permissions still constrain writes to the old single-file format, do not bypass that restriction, start new work or make a partial transition: report once and have the existing schedule owner reconcile its prompt without changing cadence. Read-only review/reconciliation remains permitted within existing authority.

## Compaction

On verified INTEGRATED/RELEASED, retain ID/status and the approved revision, dependency, integration/release evidence and applicable Execution Report with audit receipt through a pinned complete record at a reachable commit. Update the index link before removing the working record in the same atomic metadata commit. Preserve any independent open publication/review task. Never delete evidence before it is reachable and verified; no archive directory or parallel state store required. For historical migrated rows the original complete immutable queue row is the reference. PO cancellation records the actual closure decision and preserves pinned approval/evidence (or original draft reference when never admitted); no fabricated review, integration, release or acceptance. Compact active records only after the cancellation decision and actual safe stop are recorded at an immutable reachable revision. No cancellation by automatic task closure. Do not reopen a terminal ID; create a separately approved follow-up.

## ATC-01 — Automatic source task closure

The PO authorizes a narrow additional metadata writer, the [Automatic Task Closure workflow](https://github.com/dnk22/tester-roadmap/blob/dev/.github/workflows/automatic-task-closure.yml), not a new acceptance or merge authority. It runs only on a real push to dev, for a single merge/squash of a same-repository final PR merged by repository owner `dnk22`. The current Queue and record must already be unchanged and bound to the PR before it merges; a PR cannot opt itself into closure or change approval/state in the merged diff.

- At admission, opt in only with explicit PO approval of **source-only, single-final-PR** acceptance, recorded in the active task record. Use the exact one-line machine marker in the [template](../../execution/tasks/templates/task-record.md); bind the actual PR number atomically with the IN_REVIEW handoff. The PR description must have exactly one plain line `Task-ID: TASK-ID` matching the record. Do not backfill opt-in into existing tasks without PO approval.
- Engineering/Feature/Content source integration only. Exclude tracking, multi-PR/group, delegated merger, operational, release, publication, migration/runtime/Hosted acceptance tasks even if they also have code. A merge is not an approval or evidence of any DB/import/deploy result. Design/spec approval remains governed separately.
- Require exact post-merge push CI for the merge SHA: Website CI (`validate`) always, with full product evidence for any product-impacting or unknown scope; scoped docs/editorial/quality evidence is accepted only for a deterministically verified matching merged source scope. Plus Database CI (`verify (0)`, `verify (11)`, `verify (12)`, `browser`) if the merged paths trigger it. The opt-in list must match those actual paths. Required runs and jobs must finish successfully; never accept a PR run, skipped required job, old SHA or stale rerun; explicitly unselected Website lanes must be skipped according to the validated scope. Wait up to 28 minutes; pending, failed, cancelled, ambiguous or missing evidence means no closure.
- On a clean checkout of the merged dev head, stage a complete evidence record with exact PR, PO, merge SHA, prior approval/PR binding and run-attempt links, then compact index and active record. Preserve other IDs, metadata and pinned links; rewrite only direct relative Markdown links in the phase refinement folder to the immutable record. Other unresolved active-record references block closure. Run the existing structural guard against the pre-compaction dev head before publishing both commits together in one normal fast-forward push. No intermediate evidence commit is published alone; no force push, no concurrent overwrite, no reopening. The workflow's built-in token is limited to this metadata write; it has no PAT, secrets or Hosted/DB authority.
- If dev advances while waiting, the checkout is unexpected, GitHub rejects the write or the result is uncertain, stop without retrying writes. The accountable parent reconciles actual Git/CI and performs the existing ES closure manually. Ordinary non-opted-in pushes and already terminal tasks are no-ops. Mít remains the fallback at the existing cadence; check/reconcile actual state before any write, not reimplement or duplicate closure. A cancelled/failed workflow is not a task failure; inspect its run log and exact evidence before proceeding. No repeat schedule is added.
