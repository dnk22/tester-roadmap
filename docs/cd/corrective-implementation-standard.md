# CD — Implementation

<!-- docs-graph -->
```json
{
  "id": "CD-IMPLEMENTATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Use admitted batch ID, pinned authority/scope, level, exact base, fix/cd-XXXX-<feature> branch and one PR to dev. Claim and link before source writes. Mít sole remote writer/owner; AR-05/03 bounded paths and acceptance, MA v1.3 isolation. No child push/merge/parent claim. Reconcile latest dev; preserve unrelated changes; reuse approved design/components/conventions. Minimal effective scoped change; no unsolicited content or contract change, new abstraction, unrelated refactor or optimization. Protect learner data. Never disable guards, hide genuine failures, weaken tests or hardcode live content versions/counts to pass. Focused regression as justified using existing fixtures; no AT suite.

Checkpoint exact commit, finished items, tests remaining, risks/next step. On feature approval safely park same CD ID/branch/PR with no active worker; resume only idle after revalidation. No abandonment or new batch to duplicate work. New out-of-scope finding returns to register. L3 explicit scope before code; no hosted/PROD operations.

## PO-approved CD-R26 amendment — 2026-12-17 ICT

CD-R26 — Ready-to-Merge Completion: only an already admitted CD-L1 whose exact current candidate has completed independent QA/review and all mandatory CI/protections, with no blocker/conflict or active feature execution, may complete the merge and metadata handoff at the current safe transition before starting an approved feature. No new CD intake, resume of parked work after feature execution starts, code edits, new testing/review wave, waiting for CI, priority override or parallel workers. If any gate is pending, stale, uncertain or requires rework, park immediately; feature proceeds. Reconcile an already merged PR and record actual status without restarting CD, including while a feature is active if metadata-only and no writer conflict. L2/L3 unchanged. Read [binding operation standard](corrective-operation-standard.md). Supersedes conflicting idle-only merge language only for this completion exception; Feature First for admission, implementation and unfinished CD remains. Historical approvals unchanged.
