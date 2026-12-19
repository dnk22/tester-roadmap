# Lesson Technical Validation — CP-07 / CP-09

<!-- docs-graph -->
```json
{
  "id": "CP-TECHNICAL-VALIDATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->

CP v2.2 — documentation organization only, 2026-12-17 ICT. Normative rules carried forward from PO-approved CP v2.1 and its shared-knowledge amendment; no new content, component, publication or execution authority. Read [CP index](README.md) and the admitted task scope.

## CP-09 acceptance requirements

Verify exact integrated candidate in actual browser and downloaded PDF; accessibility, responsive, theme/locale/fallback, semantics/spacing, shared contract, no overflow, links and metadata, PDF pagination/legibility/embedded text and matching version, actual assessment/Practice behavior within scope, existing CI and tests. Use appropriate fixture/isolated data only. Record actual evidence and NOT_RUN, no fake browser/device/hosted results. Fix and rerun affected checks. AR-08 final internal cross-lesson review and Mít integrated verification before IN_REVIEW, independent Architect/PO acceptance remains mandatory.

## Actual presentation/PDF evidence — CP-09 refinement (2026-12-19 ICT)

For lessons and summaries changed by the admitted work, inspect the actual exact-candidate rendering in the supported browser and each applicable generated/downloaded PDF. Check that mechanisms, diagrams/tables, code/data examples, captions, links and relevant labels are present and legible; compare PDF content to canonical Summary, verify version/locale and inspect all affected pages for clipping, overflow, broken glyphs, wrapping, table/figure readability, header/footer and pagination. Source validity, text extraction and successful download alone do not establish visual fidelity. Use the existing Node/browser pipeline and MP evidence; do not commit PDF or screenshots as binaries or add a renderer, CI requirement or test framework. Record precise evidence and limitations for actual checks and reverify affected outputs on correction. Educational completeness remains CP-08, not a proxy derived from page counts or CI.

## Existing authority

[Lesson Content Design System](../../ui/lesson-content-design-system.md), [CA-08](../../architecture/content/validation-acceptance.md), [Versioning & Internationalization](../../architecture/content/versioning-i18n.md), [Lesson PDF Pipeline](../../learning/lesson-pdf-pipeline.md), [development workflow](../development/development-workflow.md). The admitted task and actual product contracts govern required checks and publication. No new validation framework, test scope or hosted authority is introduced.
