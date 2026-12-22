# Corrective verification and integration

<!-- docs-graph -->
```json
{
  "id": "CD-QA",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Non-author QA (AR-07, AR-04/06 when appropriate) validates exact candidate against actual acceptance. Author self-test useful but not independent. Compare before/after behavior when feasible/safe; record actual commands, outcomes, environment, NOT_RUN, failures and N/A reasons.

| Change | Focused checks |
| --- | --- |
| Wording/locale | Actual VI/EN, accessible label, state/context, terminology |
| Visual/spacing/font | Representative viewport/theme, readability/loading, visual evidence |
| Async/interaction | Initial/loading/empty/error/retry/success, pending, duplicate prevention, focus |
| Layout stability | Same-content before/during/after geometry, legitimate growth vs unexpected movement |
| Shared component | Representative affected consumers, responsive/theme/locale |
| Functional/data/persistence | Affected business assertions, authorized disposable Guest/Account, reload/recovery/isolation/integrity |

Reuse Node/pgTAP/Playwright/disposable real-stack and applicable Website/Database CI. No full-site manual rerun for each fix or new AT tooling. Focused regression where justified; retain meaningful business assertions and independent expected outcomes. No invented pass or weaker test. Required missing check blocks/handoff, no auto-merge. Visual/browser evidence for UX where feasible; source review not a runtime test. Separate deployed QA-PATROL retest required for patrol finding closure. No unauthorized hosted writes, data exposure or production.

## Independent review and integration

AR-08 non-author reviews pinned candidate scope/diff, linked findings and acceptance, cause, risk/authority, contracts, QA/CI/evidence, regression and limitations. Mít verifies real independence and actual outcomes. Resolve in-scope issues and revalidate affected evidence. No independent QA/review → no L1 auto-merge; actual independent review/PO handoff, no waiver.

PR to dev includes batch/finding IDs, pinned register/source/policy revisions, level/rationale, scope, acceptance, before/after as appropriate, test results/limitations, actual review, exclusions and retest targets. Exact applicable CI/protections and merge eligibility; no stale green or bypass. L1 conditional self-merge while idle or at the narrow CD-R26 safe transition before feature execution starts; L2 explicit exact-candidate PR approval; L3 specific authority/default hold. No direct application code to dev, force push, main/PROD, deploy/settings or hosted data mutation. Normal existing automatic Vercel dev build may occur; no extra deploy.

Reconcile actual merge tree/commit (including squash), postmerge checks; source INTEGRATED only after verified integration. Record pending/failed checks honestly; no need to wait for postmerge CI/deployment before feature starts under CD-R26. Link finding AWAITING_RETEST and affected coverage. Actual compatible READY deployment containing fix must be independently retested by QA-PATROL before ordinary patrol finding VERIFIED/CLOSED, or REOPENED if persists. Original review-finding acceptance and PO dispositions remain.

Apply [CD-R26 — Ready-to-Merge Completion](operation.md#cd-r26--ready-to-merge-completion) and the canonical Feature First operation standard; the exception does not expand admission or risk/merge authority.
