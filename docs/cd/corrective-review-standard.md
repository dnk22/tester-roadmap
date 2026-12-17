# CD — Independent review and integration

<!-- docs-graph -->
```json
{
  "id": "CD-REVIEW",
  "kind": "standard"
}
```
<!-- /docs-graph -->

AR-08 non-author reviews pinned candidate scope/diff, linked findings and acceptance, cause, risk/authority, contracts, QA/CI/evidence, regression and limitations. Mít verifies real independence and actual outcomes. Resolve in-scope issues and revalidate affected evidence. No independent QA/review → no L1 auto-merge; actual independent review/PO handoff, no waiver.

PR to dev includes batch/finding IDs, pinned register/source/policy revisions, level/rationale, scope, acceptance, before/after as appropriate, test results/limitations, actual review, exclusions and retest targets. Exact applicable CI/protections and merge eligibility; no stale green or bypass. L1 conditional self-merge while idle or at the narrow CD-R26 safe transition before feature execution starts; L2 explicit exact-candidate PR approval; L3 specific authority/default hold. No direct application code to dev, force push, main/PROD, deploy/settings or hosted data mutation. Normal existing automatic Vercel dev build may occur; no extra deploy.

Reconcile actual merge tree/commit (including squash), postmerge checks; source INTEGRATED only after verified integration. Record pending/failed checks honestly; no need to wait for postmerge CI/deployment before feature starts under CD-R26. Link finding AWAITING_RETEST and affected coverage. Actual compatible READY deployment containing fix must be independently retested by QA-PATROL before ordinary patrol finding VERIFIED/CLOSED, or REOPENED if persists. Original review-finding acceptance and PO dispositions remain.

Apply [CD-R26 — Ready-to-Merge Completion](corrective-operation-standard.md#cd-r26--ready-to-merge-completion) and the canonical Feature First operation standard; the exception does not expand admission or risk/merge authority.
