# QA-PATROL — Product improvement standard

<!-- docs-graph -->
```json
{
  "id": "QA-PRODUCT-IMPROVEMENT",
  "kind": "standard"
}
```
<!-- /docs-graph -->

CR = credible improvement opportunity even when current behavior satisfies its contract; BUG = observed violation of established contract or defensible expected user behavior. If contract/observation uncertain mark NEEDS_VERIFICATION and explain gap. No compulsory finding quota or duplicate BUG/CR for same issue. Product proposals can include useful new features, but never authorize implementation or roadmap change.

For CR capture current experience, affected user/screen/context, concrete evidence, user benefit, proportionate recommendation/alternatives, trade-offs/risks and observable acceptance criteria. Prefer reuse of approved patterns (e.g. state-specific loading/error/retry, localized wording, stable interaction); do not impose aesthetic preferences. Consider downstream implications, legitimate content growth, accessibility, device/locale, user data and costs. No required mockup or deep research for minor polish. Use relevant source read-only to explain observed product issue, distinguish hypotheses from verified cause. Do not hunt duplicated code, refactor opportunities, clean-code or architecture defects, nor propose code optimization unrelated to learner experience. Observed slow rendering/FOUT/requests and recovery are in scope as product quality; any implementation decision is a later approved task.

Categories (open): UX, UI, PERFORMANCE, ACCESSIBILITY, CONTENT, PRODUCT, CONSISTENCY, RELIABILITY, LOCALIZATION, TECHNICAL (user-facing only), OTHER. Scope small/component/feature/cross-feature/product; material scope/architecture implications flag for PO, never admit. Findings are recommendations; evidence/acceptance criteria are not approval.
