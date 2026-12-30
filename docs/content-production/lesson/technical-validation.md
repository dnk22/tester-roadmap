# Lesson Technical Validation — CP-07 / CP-09

<!-- docs-graph -->
```json
{
  "id": "CP-TECHNICAL-VALIDATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->


## CP-09 acceptance requirements

Verify exact integrated candidate in actual browser and downloaded PDF; accessibility, responsive, theme/locale/fallback, semantics/spacing, shared contract, no overflow, links and metadata, PDF pagination/legibility/embedded text and matching version, actual assessment/Practice behavior for existing or pinned applicable artifacts at this [CP handoff](workflow.md#execution-and-handoffs), plus existing CI and tests. Integrated module QA still exercises the actual combined candidate. Use appropriate fixture/isolated data only. Record actual evidence and NOT_RUN, no fake browser/device/hosted results. Fix and rerun affected checks. AR-08 independently verifies the exact integrated candidate; Mít checks evidence completeness/provenance and coordinates handoff before IN_REVIEW. Architect/PO acceptance remains mandatory.

## Actual presentation/PDF evidence

For lessons and summaries changed by the admitted work, inspect the actual exact-candidate rendering in the supported browser and each applicable generated/downloaded PDF. Check that mechanisms, diagrams/tables, code/data examples, captions, links and relevant labels are present and legible; compare PDF content to canonical Summary, verify version/locale and inspect all affected pages for clipping, overflow, broken glyphs, wrapping, table/figure readability, header/footer and pagination. Source validity, text extraction and successful download alone do not establish visual fidelity. Reuse the existing Node/browser pipeline, Website CI and MP evidence; do not commit PDF or screenshots as binaries or add a renderer, workflow, runner service or framework. Record precise evidence and limitations for actual checks and reverify affected outputs on correction. Educational completeness remains CP-08, not a proxy derived from page counts or CI.

## Hard gates and existing tooling — CP-QG05 / CP-QG08 / CP-QG10

**Select affected units.** Use stable canonical lesson identity and exact comparison base/candidate, not paths or status alone. Include newly admitted units, body or owned teaching-asset changes, and resolve moved/renamed sources. Pure publication metadata does not re-admit old teaching or exempt simultaneous teaching changes. Keep MD/MDX and Summary distinct: a Summary cannot satisfy the body minima, but applicable Summary changes still need fidelity/PDF checks. Unchanged historical lessons stay out of scope. Ambiguity or stale required evidence is not an empty PASS.

**Check actual outputs and close diagnostics.** Reuse source validator, exact rendered lesson-body checks and existing Playwright/Website CI. Exclude shell, Objectives/Takeaways, navigation/completion and end quiz; detect missing representation/action candidates, obvious placeholders, disabled/no-op controls and missing/stale evidence bindings when machine-verifiable. Flag actual source and rendered section locations for long paragraphs (initial >120 whitespace-delimited units), uninterrupted prose runs (>250), missing learning aids and repetition. Thresholds are calibratable review prompts, not teaching grades. Restructure and retest or have an independent reviewer record the exact section, what was observed and why alternatives would impair learning. No self-waiver, blanket exclusion, superficial paragraph splits or shortening just to make metrics green. Unresolved material density or missing closure blocks progression.

**Knowledge Unit fidelity.** Compare selected representation/asset and interaction outcomes to the reviewed KU handoff at precise rendered locations; verify the actual content/labels/states, placement, asset integrity, legibility and accessible equivalent. Verify CP-06 feasibility decisions without treating component availability as proof of teaching quality. Dropped or silently substituted planned representations, broken assets or unsupported behavior fail applicable gates; no new content schema or machine-generated pedagogy score. AR-06 retains educational acceptance.

**Exercise the exact render.** CP-07 provides evidence of actual changed lesson routes using production components in an authorized isolated preview/CI. CP-09 independently inspects full content on desktop/mobile, representative light/dark, actual locale/fallback, keyboard/focus and accessibility. Exercise every new/changed inline interaction: correct and wrong response where applicable, actual feedback, reset/reload and accessible static alternative as applicable. For native disclosures check concealment, keyboard operation and revealed reasoning; for islands check the no-JavaScript fallback. Inspect every affected generated PDF page against its Summary for legibility, clipping, overflow, labels and version/locale. Gallery, first viewport, source, CI or a screenshot alone cannot establish interaction or visual acceptance.

**Bind and hand off real evidence.** Include an explicit gate result with exact candidate SHA/product-tree fingerprint, affected identities/source bindings, status, actual routes/viewport/theme/locale/outcomes, independent evidence and density closures, and authorized links to MP full pages and meaningful interaction states, PDF and relevant logs. Use existing task verification/CI reporting. Machine-verifiable failures fail CI; qualified reviewers decide pedagogy, actual independence and access under QL/MP. AR-08 independently checks actual rendered outputs and evidence, never copies producer scores. If no authorized browser or review-accessible evidence channel is available, leave NOT_RUN/BLOCKED; preserve draft isolation, no routine PO substitute and no reuse of a scoped historical waiver.

## Existing authority

[Lesson Content Design System](../../engineering/standards/component-standards.md), [CA-08](../../engineering/modules/content/validation-acceptance.md), [Versioning & Internationalization](../../engineering/modules/content/versioning-i18n.md), [Lesson PDF Pipeline](../../engineering/modules/learning/lesson-pdf-pipeline.md), [development workflow](../../delivery/development-workflow.md). The admitted task and actual product contracts govern required checks and publication. No new validation framework, test scope or hosted authority is introduced.

## Full-page and PDF review

On the exact candidate at CP-07/09, inspect whole learner-facing content in its initial state and meaningful expanded/feedback states, using existing full-page/viewport MP evidence and browser exercises. Check default visibility/placement of essential teaching figures, actual revealed answers, reading flow on desktop/mobile, readable tables/diagrams, concise labels, meaningful spatial relationships and sensible use of available desktop/mobile width, and located density diagnostics; lack of clipping alone is not proof of visual or learning fitness. Route educational concerns to AR-06 and design/content corrections to the appropriate owner; AR-07 independently retests actual visual/technical behavior. Inspect all affected actual PDF pages, including final pages, for orphan lines, avoidable reference-only tails, awkward breaks and legibility. Record exact locations and material impact; readable non-material pagination improvements can be recorded with rationale rather than forcing page count. No global renderer change or new fixture solely for this clarification. Bind observations, findings, corrections and retests to existing candidate and MP/QL evidence; do not mark any unrun or stale check PASS.

## CP-09 — Technical & Visual QA (AR-07)
Follow [Lesson Technical Validation](technical-validation.md) for the existing exact candidate, browser/PDF, regression, evidence, correction, AR-08 and Mít handoff gates.
