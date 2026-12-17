# CD — Finding intake and batching

<!-- docs-graph -->
```json
{
  "id": "CD-FINDING-INTAKE",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Sources: qa/patrol docs/qa/patrol-findings.md (QA-xxxx/CR-xxxx); dev docs/qa/review-findings.md (audit IDs). Evidence registers, not execution queues. Feature First gate precedes CD intake. Read current origin refs; pin finding revisions. Reconcile Implementation Status, open/closed PRs, integrated changes, parked tasks and finding links; never claim twice. Existing PO-assigned work keeps original priority/authority. Tracking-only parents, exclusive other-owner tasks and demonstrably superseded historical rows are not runnable Mít approvals; do not rewrite their statuses. If unclear, skip CD conservatively.

Candidates: substantiated OPEN/PROPOSED/TRIAGED/REOPENED unassigned, or authorized continuation. NEEDS_VERIFICATION may be analyzed read-only when idle; no implementation without sufficient evidence. AWAITING_RETEST belongs to patrol. Do not auto-admit DEFERRED/REJECTED/DUPLICATE/CLOSED/BLOCKED, named future-gate or already assigned findings. Respect existing review dispositions/gates; only eligible unassigned evidenced user-facing corrections with clear authority. If already fixed, verify and link actual evidence, no empty PR or invented closure.

Within idle time resume eligible parked batch first, then eligible BUG before ordinary CR; rank impact, urgency, dependency, user benefit and bounded scope. Backlog age/deferrals may break ties but never override feature. Escalate actual P0/P1 to PO once; no automatic preemption or quota. Waiting external decision is not permission to expand scope.

Batch related feature/screen/cause and common verification; one stable monotonic CD-0001 etc ID, fix/cd-0001-<feature> branch, one PR to dev. Small enough to review; no unrelated batching or waiting for quota. Batch risk at least highest member risk plus combined blast radius; never split to evade authority. Freeze linked IDs, scope, policy/spec revision, evidence, acceptance/dependencies, owner/base/branch, risk/reason and approval in Implementation Status before code. Reconcile ID collisions. See [operation](corrective-operation-standard.md) for recoverable cross-branch links. No scope creep during implementation.
