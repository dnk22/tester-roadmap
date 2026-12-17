# CD v1.0 — CD-01–09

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

Reuse AR profiles; AR-02 for learning journey, AR-03 wording/content, AR-06 educational QA when appropriate. Mít may do bounded work directly but own-author review is not independent. MA v1.3, KG and assignment isolation apply. CD-04 hard admission gate; pre-admission analysis read-only. No empty fix for issue already resolved; verify and link evidence. Escalate uncertain scope/risk; preserve prior evidence. Recheck feature gate before claim, execution wave, merge and at safe checkpoints; apply CD-R26 only for already-ready L1 completion per [operation](corrective-operation-standard.md).

## PO-approved CD-R26 amendment — 2026-12-17 ICT

CD-R26 — Ready-to-Merge Completion: only an already admitted CD-L1 whose exact current candidate has completed independent QA/review and all mandatory CI/protections, with no blocker/conflict or active feature execution, may complete the merge and metadata handoff at the current safe transition before starting an approved feature. No new CD intake, resume of parked work after feature execution starts, code edits, new testing/review wave, waiting for CI, priority override or parallel workers. If any gate is pending, stale, uncertain or requires rework, park immediately; feature proceeds. Reconcile an already merged PR and record actual status without restarting CD, including while a feature is active if metadata-only and no writer conflict. L2/L3 unchanged. Read [binding operation standard](../../../sources/specifications/corrective-development/corrective-operation-standard.md). Supersedes conflicting idle-only merge language only for this completion exception; Feature First for admission, implementation and unfinished CD remains. Historical approvals unchanged.
