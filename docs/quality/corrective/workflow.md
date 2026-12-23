# Corrective Development workflow

<!-- docs-graph -->
```json
{
  "id": "CD-DEVELOPMENT-WORKFLOW",
  "kind": "workflow"
}
```
<!-- /docs-graph -->

Execute only when the Feature First idle gate allows; narrow CD-R26 completion exception applies to CD-08/09, not admission or implementation. Mít sole parent owner. Stages are logical; not one agent per stage. One coherent batch/branch/PR.

| ID | Stage / role | Output or gate |
| --- | --- | --- |
| CD-01 | Finding Intake — Mít | Current register refs, existing task/PR reconciliation, eligible candidate, idle gate |
| CD-02 | Reproduction & Impact — AR-07/05 | Current behavior/evidence, affected screens/consumers, risk and scope |
| CD-03 | Solution Design — AR-05/04, AR-01 if needed | Verified cause or qualified hypothesis, minimal solution, acceptance and trade-offs |
| CD-04 | Admission & Planning — Mít | L1/L2 standing authority or concrete L3 PO approval; pinned finding revisions, acceptance, unique claim before code |
| CD-05 | Implementation — AR-05/03 | Scoped change and checkpoint, no unrelated refactor |
| CD-06 | Corrective QA — AR-07, AR-04/06 as applicable | Non-author verification, focused reproduction/retest and affected regression |
| CD-07 | Independent Review — AR-08 | Non-author exact candidate review; scope/risk/quality gates, issues resolved |
| CD-08 | Integration — Mít | PR to dev, exact applicable CI/protections, level-specific merge approval, verified merge/postmerge evidence |
| CD-09 | Deployment & Retest Handoff — Mít → QA-PATROL | Source INTEGRATED only after verification; findings AWAITING_RETEST, affected coverage, actual deployed retest/closure |

Reuse AR profiles; AR-02 for learning journey, AR-03 wording/content, AR-06 educational QA when appropriate. Mít coordinates only; all substantive work, QA and review are delegated to independent qualified children where applicable. Current MA, KG and assignment isolation apply. CD-01 is Mít's read-only intake/reconciliation, not substantive reproduction. Where existing idle/risk authority permits, use a real bounded intake session, pinned standing policy and exact finding evidence in the [Assignment Contract](../../governance/assignment-contract.md) for CD-02/03 read-only analysis by the assigned specialists. A proposal is not a claim; no source change before CD-04 and its existing linked finding/write gates. No empty fix for issue already resolved; verify and link evidence. Escalate uncertain scope/risk; preserve prior evidence. Recheck feature gate before claim, execution wave, merge and at safe checkpoints; apply CD-R26 only for already-ready L1 completion per [operation](operation.md).


Finding-driven, minimal effective change only; preserve approved contracts, use shared design patterns, no unrelated refactor or speculative optimization. Priority measures urgency, authorization measures change risk. One bounded batch, stable IDs, evidence traceability, no duplicate claim or fix quota. Reuse existing automated tests and applicable CI; independent non-author QA and review and actual deployed retest are mandatory as applicable.

## Finding intake and batching


Sources: qa/patrol docs/qa/patrol-findings.md (QA-xxxx/CR-xxxx); dev execution/findings/review-findings.md (audit IDs). Evidence registers, not execution queues. Feature First gate precedes CD intake. Read current origin refs; pin finding revisions. Reconcile Implementation Status, open/closed PRs, integrated changes, parked tasks and finding links; never claim twice. Existing PO-assigned work keeps original priority/authority. Tracking-only parents, exclusive other-owner tasks and demonstrably superseded historical rows are not runnable Mít approvals; do not rewrite their statuses. If unclear, skip CD conservatively.

Candidates: substantiated OPEN/PROPOSED/TRIAGED/REOPENED unassigned, or authorized continuation. NEEDS_VERIFICATION may be analyzed read-only when idle; no implementation without sufficient evidence. AWAITING_RETEST belongs to patrol. Do not auto-admit DEFERRED/REJECTED/DUPLICATE/CLOSED/BLOCKED, named future-gate or already assigned findings. Respect existing review dispositions/gates; only eligible unassigned evidenced user-facing corrections with clear authority. If already fixed, verify and link actual evidence, no empty PR or invented closure.

Within idle time resume eligible parked batch first, then eligible BUG before ordinary CR; rank impact, urgency, dependency, user benefit and bounded scope. Backlog age/deferrals may break ties but never override feature. Escalate actual P0/P1 to PO once; no automatic preemption or quota. Waiting external decision is not permission to expand scope.

Batch related feature/screen/cause and common verification; one stable monotonic CD-0001 etc ID, fix/cd-0001-<feature> branch, one PR to dev. Small enough to review; no unrelated batching or waiting for quota. Batch risk at least highest member risk plus combined blast radius; never split to evade authority. Freeze linked IDs, scope, policy/spec revision, evidence, acceptance/dependencies, owner/base/branch, risk/reason and approval in Implementation Status before code. Reconcile ID collisions. See [operation](operation.md) for recoverable cross-branch links. No scope creep during implementation.

At meaningful closure, apply the [continuous improvement loop](../continuous-improvement.md) to assess reusable prevention without automatically expanding scope.
