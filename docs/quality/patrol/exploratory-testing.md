# Exploratory testing

<!-- docs-graph -->
```json
{
  "id": "QA-EXPLORATORY-TESTING",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Test actual Hosted DEV https://tester-lab-dev.vercel.app/ in browser, pin observed READY deployment ID/SHA; never PROD, undeployed PR as live, or source review as test execution. Recheck affected finding if deployment changed; old evidence remains historical if current target cannot be retested. Report protection/access/build limitations, no bypass or deploy. Use authorized disposable accounts, isolated browser contexts, ordinary registration/login/logout/guest import and learner actions only; no direct DB/admin mutation, bulk registration, load/stress, attacks, secrets or private learner data. Preserve existing model/tool policy and MA isolation.

Essential smoke is short and risk-based: shell/navigation and representative lesson, quiz setup/open, practice entry where safe/available; reuse overlap with chosen deep dive, report NOT_RUN. Never claim exhaustive coverage or force daily all-site checks.

Select profile(s) for actual assigned screen/user flow; use the representative competencies below, not a mandatory checklist.
| Competency | Representative checks |
| --- | --- |
| Core journey | Expected learning, quiz, practice, dashboard, navigation; scope and outcomes |
| Async/visual stability | Hydration, loading vs empty/error, retry, submit/pending, stale response, flash, layout movement, focus, footer |
| Responsive/accessibility | Representative 320/390/768/1024/1440 as useful, VI/EN, theme, keyboard/focus/Escape, zoom, overflow |
| Session/persistence | Guest/Account, authorized identities, draft, history, bookmark, progress, reload/back, identity transitions and import rules |
| Resilience | Safe per-context throttling/offline, slow fetch, ordinary repeat click/recovery; no shared network change or stress |
| Content/localized UX | Lesson/PDF, resources, terms, feedback, localization, actual sources for factual concerns |
| Regression/cross-feature | Known finding retest, shared consumer behavior, same preconditions; no mark-fixed without retest |

Expand beyond examples when meaningful. User reports are leads, not automatically confirmed. Unavailable planned features are not automatically bugs. Use appropriate approved state/UX contracts and actual evidence. Do not change code, test scripts, grading or user data policies. Preserve exact-candidate CI and release gates; patrol is supplementary.
