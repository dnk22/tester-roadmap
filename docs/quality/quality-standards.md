# Product quality standards

<!-- docs-graph -->
```json
{
  "id": "QA-QUALITY-ASSESSMENT",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Quality gates belong to their canonical Product Engineering, Content Production and Delivery standards; patrol does not replace those gates. Prefer deterministic static validation and automated tests for checkable contracts, schemas, permissions, logic and regressions; reuse existing CI. Use browser evidence for actual interaction and qualified independent agents for exploratory, semantic, educational and UX judgments that automation cannot establish. No duplicate manual check solely to repeat an equivalent verified automated result. Missing required evidence still blocks.

Non-exhaustive prompts for product quality, not mandatory checks per session or a closed taxonomy. Agent may discover any user-relevant issue.

| ID | Domain | Illustrative questions |
| --- | --- | --- |
| QA-D01 | Functional quality | Actual result, workflow, validation and expected behavior |
| QA-D02 | User experience | Journey, clarity, discoverability, unnecessary steps |
| QA-D03 | Visual design | Typography, readability, spacing, hierarchy, color, density |
| QA-D04 | Interaction design | CTA placement, feedback, affordance, modal, motion, navigation |
| QA-D05 | State experience | Initial/hydration, refresh, ready, empty, error/retry, submit/pending/success |
| QA-D06 | User-facing performance | Actual perceived delay, network/resource and rendering evidence |
| QA-D07 | Visual stability | FOUT, layout shift, flicker, theme flash; distinguish legitimate content growth |
| QA-D08 | Responsive design | Mobile/tablet/desktop, touch, zoom, safe area |
| QA-D09 | Accessibility | Keyboard, focus, contrast, semantics, reduced motion |
| QA-D10 | UX writing | Contextual labels/errors, localization, terms, recovery instructions |
| QA-D11 | Design consistency | Observed control behavior and visual patterns across screens |
| QA-D12 | User-facing reliability | Recovery, draft continuity, confirmed vs pending, ordinary repeat action |
| QA-D13 | User-facing system efficiency | Observed redundant requests/delay only where materially affecting UX; no general API/cache/code optimization audit |
| QA-D14 | Learning experience | Comprehension, useful examples, learner flow and practice usability |
| QA-D15 | Product opportunities | Evidence-backed improvement/new-feature ideas; no automatic roadmap admission |

Refer to applicable approved specifications, especially [UI Feedback & State Stability](../engineering/ui/design-system.md). Examples are not confirmed bugs. No clean-code review, refactor hunt, duplicate component/logic detection, internal architecture or speculative optimization. Read relevant source only to understand observed user-visible behavior or constrain a recommendation. No requirement to prescribe implementation.
