# QA-PATROL — Evidence standard

<!-- docs-graph -->
```json
{
  "id": "QA-FINDING-EVIDENCE",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Record actual tested URL (redact sensitive query), deployed SHA/deployment ID or explicit unknown, date/time, browser/viewport, theme/locale, Guest/Account class, preconditions, actions, expected/actual and reproducibility. Use screenshots, DOM/accessibility tree, sanitized console/network/timing, trace or exact observable text where available. Never store credentials, tokens, personal data, answer keys or full sensitive responses. No claim of physical device/screen reader usage if simulated; no invented evidence. Source reference pinned SHA/path/lines may clarify observed behavior, not replace runtime or certify a hypothesis.

Visual stability: before/during/after same-content screenshots or control bounding boxes; distinguish genuine content size changes and expected navigation from unexpected shift/flicker. Browser layout-shift metrics when supported, not CLS alone (interaction shifts can be excluded). Font loading: actual font/availability/timing, wrapping, contrast, fallback and visible impact; no prescribe preload/hidden text by default. Performance: cold/warm cache, network simulation, device/browser constraints, actual repetitions where feasible; label synthetic metrics, not field Core Web Vitals. Safe browser failure simulations record artificial condition. No stress/load attacks.

CR recommendations cite applicable design/business standards or credible research when needed; label subjective preference/hypothesis and trade-offs. Mít validates relevant evidence and confidence, marks limitations and NOT_RUN, preserves original observations and exact retest context. No need to force every CR into automated test or build new automation. Product quality only, not source audit.
