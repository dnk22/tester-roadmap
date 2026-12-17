# CD v1.0 — CD-R01–26

| ID | Rule |
| --- | --- |
| CD-R01 | Finding-driven Development: actual eligible evidence and user benefit, no speculative work. |
| CD-R02 | Reproduce Before Fix: verify current behavior and evidence limits. |
| CD-R03 | Root Cause Analysis: evidence-backed cause/hypothesis proportional to risk. |
| CD-R04 | Risk-based Authorization: L1/L2/L3 change risk, distinct from P0–P3 urgency. |
| CD-R05 | Feature-based Batching: related screen/feature/cause, bounded and testable. |
| CD-R06 | Scope Control: freeze IDs and acceptance; escalate expansion. |
| CD-R07 | Specification Compliance: preserve approved contracts. |
| CD-R08 | Shared Design System Reuse: existing patterns, no speculative abstraction. |
| CD-R09 | Minimal Effective Change: address cause within authorized scope. |
| CD-R10 | No Unrelated Refactoring: no code optimization/duplicate-code audit or unlinked cleanup. |
| CD-R11 | Independent Corrective QA: non-author validation with actual evidence. |
| CD-R12 | Independent Review: non-author exact candidate review. |
| CD-R13 | Risk-based Regression: affected paths/contracts, no new broad framework. |
| CD-R14 | Exact Candidate CI: all applicable mandatory checks, no weakening or waiver. |
| CD-R15 | Controlled Integration: PR to dev, level-specific approval and protections. |
| CD-R16 | Deployed Retest: source merge is not finding closure. |
| CD-R17 | Finding Traceability: stable IDs, pinned evidence, batch/PR/test/retest links. |
| CD-R18 | Resume Existing Work: durable branch/checkpoint, no abandonment. |
| CD-R19 | No Duplicate Implementation: reconcile existing tasks/PRs/merges before claim. |
| CD-R20 | Continuous Improvement: meaningful results, no fix quota. |
| CD-R21 | Feature First: explicit PO-assigned feature/implementation tasks always first for new or unfinished work; narrow CD-R26 completion exception. |
| CD-R22 | Idle-only CD: skip CD intake/unfinished work whenever assigned non-CD implementation task is APPROVED or actively running; CD-R26 only. |
| CD-R23 | Safe Feature Preemption: checkpoint/park CD when feature approval appears; no overlapping workers. |
| CD-R24 | No Automatic Priority Override: even P0/P1 cannot preempt feature automatically; escalate to PO. |
| CD-R25 | Resume Without Duplication: same parked batch only after idle gate clears; revalidate. |
| CD-R26 | Ready-to-Merge Completion: already-ready L1 may finish at safe transition before feature execution begins; no new work, waiting or gate waiver. |

[Authorization](change-authorization-standard.md) and [operation](corrective-operation-standard.md) are binding. Feature First does not waive existing explicit dependency, security or quality gates.

## PO-approved CD-R26 amendment — 2026-12-17 ICT

CD-R26 — Ready-to-Merge Completion: only an already admitted CD-L1 whose exact current candidate has completed independent QA/review and all mandatory CI/protections, with no blocker/conflict or active feature execution, may complete the merge and metadata handoff at the current safe transition before starting an approved feature. No new CD intake, resume of parked work after feature execution starts, code edits, new testing/review wave, waiting for CI, priority override or parallel workers. If any gate is pending, stale, uncertain or requires rework, park immediately; feature proceeds. Reconcile an already merged PR and record actual status without restarting CD, including while a feature is active if metadata-only and no writer conflict. L2/L3 unchanged. Read [binding operation standard](../../../sources/specifications/corrective-development/corrective-operation-standard.md). Supersedes conflicting idle-only merge language only for this completion exception; Feature First for admission, implementation and unfinished CD remains. Historical approvals unchanged.
