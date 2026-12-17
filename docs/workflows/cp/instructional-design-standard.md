# Instructional Design Standard — CP-03

<!-- docs-graph -->
```json
{
  "id": "CP-INSTRUCTIONAL-DESIGN",
  "kind": "standard"
}
```
<!-- /docs-graph -->

CP v2.2 — documentation organization only, 2026-12-17 ICT. Normative rules carried forward from PO-approved CP v2.1 and its shared-knowledge amendment; no new content, component, publication or execution authority. Read [CP index](README.md) and the admitted task scope.

## Standing rules

- CP-R01 Content first: start from knowledge, audience, prerequisites and objectives; build an intelligible narrative, then choose presentation. UI must serve understanding.
- CP-R02 The Learning Content body has no standardized outline, fixed number of sections, mandatory ordering of definitions/examples/tester perspectives, compulsory introductory scenario or heading quota. Natural headings express the topic; do not fill template slots.
- CP-R03 Preserve mandatory outer structure: accepted Lesson Header/shell/navigation/PDF, objectives at beginning of lesson, takeaways at end of knowledge body, references, existing Knowledge Check, related Practice and previous/next navigation in approved product order. Introduction may be plain prose or meaningful scenario. Use real assessment/relationships, never fabricate missing content. Actual applicability and approved empty/unavailable states prevail.
- CP-R09 Accepted Lesson 01 is Golden Reference for design system, quality and existing shared contracts only; never a template for outline, prose, scenario, section order, length or examples. Do not rewrite accepted L01 without separate admission.
- CP-R12 Avoid repeated formulaic section sequence, example, metaphor or method across lessons; recurring context is fine when it serves learning, but add meaningful varied contexts and show transfer. Do not enforce novelty for its own sake or score superficial differences.

## Pedagogy

- PED-01: teach from familiar/simple mental models to deeper explanation; explain prerequisites before use; analogies must be accurate in context and labeled simplified where needed.
- PED-02: teach the domain knowledge first, then apply it to testing at appropriate points. Newbie prioritizes technology fundamentals (rough guidance 70–80% knowledge, 20–30% tester application, never a word-count gate); Foundation may emphasize testing methods. No forced section ordering.
- PED-03: introduce technical English terms with natural local-language gloss at first relevant use, then use familiar short terms; avoid stacked unexplained jargon and literal translation.
- PED-04: write clear, affirmative, natural teaching prose; consolidate repetitive defensive caveats into meaningful common mistakes/tester perspectives when helpful, preserving material technical qualifications.

## Four layers
1. Lesson Shell: global header, breadcrumb/sidebar/TOC, Lesson Header, PDF/bookmark, footer; stable product contracts.
2. Required structural envelope: objectives, flexible Learning Content, takeaways, references, Knowledge Check, related Practice, navigation; preserve approved order and applicability.
3. Shared presentation language: typography, spacing, tokens, tables, code/terminal, Definition, Term, LearningCallout variants, ConceptCard/Grid/Comparison, Figure and registered interactions. Same semantic type has consistent appearance, behavior and accessibility.
4. Knowledge & Narrative: topic-specific author-owned intellectual organization; no fixed template. A familiar component does not imply a mandatory heading. The same lesson may use several representations or mostly prose. A concept-specific diagram asset need not become a component.

## Existing authority

[Lesson Architecture](../../learning/lesson-architecture.md), [Content Authoring Guide](../content-authoring-guide.md), [Lesson Content Design System](../../ui/lesson-content-design-system.md).
