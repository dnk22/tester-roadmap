# CD — Corrective QA and regression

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
