# Lesson Presentation Standard — CP-05 / CP-06 / CP-07

<!-- docs-graph -->
```json
{
  "id": "CP-PRESENTATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->

CP v2.2 — documentation organization only, 2026-12-17 ICT. Normative rules carried forward from PO-approved CP v2.1 and its shared-knowledge amendment; no new content, component, publication or execution authority. Read [CP index](README.md) and the admitted task scope.

## Standing rules

- CP-R06 Choose representation per concept: prose, definition, example, code, table, diagram, comparison, scenario, simulation etc. Use components only if they improve understanding; interleave explanation and examples naturally. No mandatory component checklist.
- CP-R07 Prefer native semantic Markdown and existing typed shared components, Starlight highlighting/copy, approved tokens and gallery. No duplicate presentation, per-lesson CSS, raw HTML workaround, decorative visual quota or custom unregistered runtime.
- CP-R08 Component Library evolves on demonstrated reusable semantic needs, not arbitrary styling. Check existing contract/variants first; propose reusable abstraction with expected consumers, API/slots, design tokens, accessibility, responsive/theme/locale, gallery, compatibility and tests. A one-off conceptual diagram may be a local Figure asset. New reusable component or material shared change requires PO/Architect approval and separately admitted scope unless already explicitly authorized. Do not implement proposal in content-only PR.

## Visual learning

- VIS-01: choose visuals for semantic teaching needs (relationships, mechanisms, lifecycle, comparisons, timelines, data, file trees); use existing components/native Markdown or approved local Figure assets, accurate labels and accessible equivalents; no visual quota or unapproved shared component.
- VIS-02: reduce reading density with one main idea per paragraph, meaningful headings, examples and visuals at point of need. Do not replace every paragraph with cards/callouts.

## Meaningful representations — CP-05–07 refinement (2026-12-19 ICT)

In the existing presentation decisions, explicitly consider each material relationship, multi-step process, comparison, state transition or learner-facing tool action. Choose the clearest representation for the objective: e.g. architecture/sequence diagram for interactions, ERD/table with representative records for data relationships, timeline/state diagram for lifecycle, branch/commit graph for history, annotated sanitized screenshot or faithful illustrative UI for tool navigation, paired request/response or code blocks for data exchange. These are examples, not quotas or compulsory component types. When prose or a table conveys the concept equally well, retain it; do not add decorative images or force novelty. Conversely, describing a spatial/temporal model or tool surface exclusively in prose when a novice cannot reconstruct it is a material teaching gap.

Use actual existing component/gallery contracts, safe local original assets and approved semantic Markdown. Place visuals where the knowledge is taught, label arrows/actors/states and conditions accurately, explain what to read or compare, identify simplified diagrams/synthetic screenshots, provide accessible alternatives and verify readability. A screenshot without explanation or a diagram without meaningful relationships is not evidence of comprehension. Preserve mobile/light/dark readability and copyright/data safeguards. No per-lesson CSS, unapproved raw HTML, new renderer/engine/component or live external tool requirement. Escalate a genuine component gap under CP-06; use a valid existing representation when feasible. CP-07 must implement the planned teaching, not merely satisfy the outer lesson shell. Reconcile Summary/MDX when representational choices change meaning or essential evidence.

## Existing authority

[Lesson Content Design System](../../ui/lesson-content-design-system.md), [Lesson Architecture](../../learning/lesson-architecture.md), [Interactive Content Architecture](../../learning/interactive-content-architecture.md). Use actual gallery, existing source contracts and applicable project skills; this document does not replace LL component specifications or authorize shared changes.
