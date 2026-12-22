# Corrective operation, Feature First and handoff

<!-- docs-graph -->
```json
{
  "id": "CD-OPERATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Use existing 30-minute Development Intake only. No extra CD schedule, Dot or 06:00 corrective slot. QA-PATROL 00:00/06:00/12:00/18:00 ICT policy unchanged, no overlap with active implementation or patrol. Git is not actual scheduler configuration.

## Intake order
1. Fetch latest origin/dev, reconcile queue, branches/PRs, active claims/children and actual runs. Explicitly assigned non-CD implementation/feature work (CP/QP/PP, roadmap, separately approved technical/operational tasks) first. Any such Mít task APPROVED (even dependencies not ready) or actively running: skip new/unfinished CD for that intake, except the narrow CD-R26 completion at safe transition before feature execution starts; execute/resume eligible feature or wait for its gates. Tracking-only parent, exclusive other-owner or demonstrably superseded/integrated history is not executable approval. No unauthorized status change; uncertainty/unknown live worker means skip CD.
2. Actionable non-CD review/CI work precedes CD. Safely handed-off IN_REVIEW waiting external approval, BLOCKED or DRAFT not by itself an active execution/new approval; respect conflicts, mandatory gates and existing explicit priorities. No new or unfinished CD while assigned non-CD APPROVED/running work exists; only CD-R26 completion exception. P0/P1 alert PO when material; never automatically override priority.
3. Only idle, no conflicting worker/writer: resume eligible parked CD before new batch, then eligible BUG then CR. Waiting decision/review can be safely handed off; another independent eligible batch only if idle, no conflict/active worker. No idle commits/agent launches, quotas or catch-up.
4. Recheck feature gate before claim, new wave/merge and at safe checkpoints. New feature approval during CD: stop launching corrective work, settle children; if already merge-ready CD-L1 and CD-R26 permits, finish merge/handoff promptly; otherwise persist exact branch/commit/evidence and annotate existing IN_PROGRESS/IN_REVIEW as PARKED — FEATURE_FIRST (metadata note, not new queue status); record no active CD worker and next action, release resources. Only then start eligible feature. Sequential preemption, no concurrent active parents; retain parked identity. No uncertain write interruption, reset or discard. Resume same CD ID/branch/PR only idle; recheck latest dev/scope/risk/CI/finding. If unsafe checkpoint, report and wait.

## CD-R26 — Ready-to-Merge Completion

CD-R26 — Ready-to-Merge Completion: only an already admitted CD-L1 whose exact current candidate has completed independent QA/review and all mandatory CI/protections, with no blocker/conflict or active feature execution, may complete the merge and metadata handoff at the current safe transition before starting an approved feature. No new CD intake, resume of parked work after feature execution starts, code edits, new testing/review wave, waiting for CI, priority override or parallel workers. If any gate is pending, stale, uncertain or requires rework, park immediately; feature proceeds. Reconcile an already merged PR and record actual status without restarting CD, including while a feature is active if metadata-only and no writer conflict. L2/L3 unchanged.

Verify current origin/dev, exact candidate, required checks, mergeability/protections, conflicts and feature ownership before merge; no rebase or retry wave to make a candidate ready. Do not wait for postmerge checks or hosted deployment before starting the feature; record pending checks honestly and reconcile later. If merge fails or outcome is ambiguous, verify actual state once, report and park safely, no blind retry. Metadata handoff is not fresh corrective work.

## Claim and durable linkage
Implementation Status on dev sole execution queue. Standing L1/L2 permits Mít to append bounded CD-XXXX rows only under this policy using existing expected-head metadata-only claim: pinned approved policy revision, finding IDs/immutable evidence, risk/rationale, scope/acceptance/dependencies, owner/base/branch/status. L3 explicit PO scope before admission. Existing feature rows/approval and review dispositions unchanged. Unique ID from queue/branches/PRs. Store claim/evidence in the linked task record and update index/record atomically under [ES-R01–10](../../workflows/development/tasks/README.md); preserve CD authority and qa/patrol backlink gate. Before source write confirm queue claim and corresponding finding backlink; reread heads/feature gate. Cross-branch updates not atomic: dev claim authoritative; if qa/patrol backlink fails stop before code, reconcile same ID at next eligible idle intake, never allocate second ID or force push. Mít sole writer; safe dev→qa/patrol merge when needed, never QA→dev/main. Actual state changes only.

## Completion
After verified source integration link INTEGRATED task and each affected patrol finding AWAITING_RETEST with PR/merge SHA, acceptance and impacted coverage; targeted RETEST_REQUIRED, preserve history. Do not invent deployed SHA. QA-PATROL next eligible session follows QA-R34 Retest First on actual compatible READY deployment containing fix, before changed-area checks/new discovery; no waiting for deployment or exceeding timebox. Independent non-author actual DEV retest with authorized browser/identity, record observed SHA/context/result. Ordinary L1/L2 patrol findings (or L3 with explicit acceptance satisfied) may be marked VERIFIED/CLOSED by Mít on successful required retest under standing policy, not self-approval; observed persistence REOPENED with evidence, CD again only idle. If deployment or independence/evidence unavailable, remain AWAITING_RETEST/BLOCKED with reason; no blind closure or extra deploy. Review findings on dev preserve original acceptance and PO disposition, including non-hosted audit criteria where applicable. Report meaningful milestones/review requests/blockers/integration/retest, not unchanged polls. CD spans invocations as needed, no forced 30-minute completion; QA timebox unchanged.

The canonical [QA-R34 Retest First procedure](../patrol/coverage-and-retest.md) governs actual patrol retest ordering, evidence and deferred items. CD-R26 is the only completion exception.
