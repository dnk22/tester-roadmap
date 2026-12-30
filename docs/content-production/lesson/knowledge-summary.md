# Knowledge Summary & References Standard — CP-04

<!-- docs-graph -->
```json
{
  "id": "CP-KNOWLEDGE-SUMMARY",
  "kind": "standard"
}
```
<!-- /docs-graph -->


## Standing rules

- CP-R04 Canonical Markdown Summary is a concise standalone learning and review resource distilled from verified research: key concepts, relationships, essential conditions and worked examples sufficient to understand the knowledge. It is not a second textbook or a copy of MDX. It must be intelligible without website or external links, and agree with detailed MDX.
- CP-R05 No word/page/heading/card count quota or uniform length; keep Summary concise without a page target; preserve the needed explanation and example, and use MDX for further depth and interaction. Respect renderer safety/layout and actual audience.

## References (also applies to MDX)

- REF-01: learner-facing end-of-lesson references in each MDX and Summary/PDF: prefer 2–3 useful sources, maximum 5 distinct URLs each; no quota padding or bundling URLs to evade the limit.
- REF-02: prefer credible, accurate, relevant sources in the lesson language; use English when suitable local-language sources are unavailable. Reliability and relevance take precedence.
- REF-03: prefer broad resources covering the lesson's core topic rather than one reference per subtopic. Research-source notes are optional internal working material when agents need them, not a mandatory separate artifact or learner-facing bibliography. Verify facts regardless.
- REF-04: prefer sparse, contextual inline Markdown links for difficult concepts, material technical assertions (especially version/platform-specific behavior or non-obvious claims), or genuinely useful related reading. No mandatory citation density/count, citation after every paragraph, academic numbering or links merely to add evidence. Use descriptive anchor text; avoid repeated links and preserve readability. Inline links are distinct from the end-reference limit, not a loophole for link dumping. Do not remove essential factual verification.

## Summary

- SUM-01: Summary is a concise research-derived standalone learning reference, not a complete teaching transcript. Retain approved core ideas and essential relationships/conditions; prefer short bullets/tables/diagrams where useful, representative examples only, no duplicate extended scenarios or repeated caveats. Keep intelligible on its own, no arbitrary page quota; detailed teaching belongs to web MDX.

## Standalone recall quality

Distill verified knowledge, not arbitrary length. Preserve all essential approved concepts, their relationships, conditions and a representative worked artifact/example wherever omission prevents independent recall or interpretation. A learner with only the PDF should be able to explain the key mechanism and read its representative example without needing MDX, external links or guessing. Prefer a concise table/diagram, small code or data sample, or labeled sequence when it conveys the necessary relationship more clearly than dense prose; retain equivalent accessible text when useful. For comparisons of actual representations (e.g. JSON/XML/CSV), preserve representative samples for each if comparison is an objective; for a flow, keep its essential steps and relationship rather than only the resulting observation. Avoid extended duplicate narratives and irrelevant details; PDF remains a standalone learning reference, not a second textbook.

Do not compress to a page target, remove essential examples to fit, or pad to a minimum. Use the current [PDF pipeline](../../engineering/modules/learning/lesson-pdf-pipeline.md) and only supported safe Markdown/local assets/representations; no duplicated source or renderer modification. Where a visual cannot be faithfully rendered using current contracts, use an equivalent compact explanation/table if it preserves meaning, or escalate the gap. Inspect the actual rendered PDF under CP-08/09: content fidelity is distinct from readability and completeness. Preserve canonical Summary path, semantic version/locale, references and current approval exceptions.

## Existing authority

[Lesson PDF Pipeline](../../engineering/modules/learning/lesson-pdf-pipeline.md), [Media, References & PDF Resources](../../engineering/modules/learning/media-references-pdf.md), [Versioning & Internationalization](../../engineering/modules/content/versioning-i18n.md). The CP workflow preserves formal knowledge approval and task-specific candidate-first exceptions.

## Concrete authoring — CP-QG02 / CP-QG05

Write the actual explanations and worked example in the existing CP-04 teaching handoff, not a list of planned examples. Follow the reviewed Knowledge Unit plan; supply the semantic payload for chosen representations (e.g. actors, edges/direction, states, conditions, labels, concrete values, inputs/outputs, expected/actual examples and correct feedback as applicable). Do not leave designers to invent domain facts, or defer a planned worked example to implementation. Flag material gaps or changes to the upstream owner for independent re-review. Include context/inputs, observable steps or comparison, result and reasoning, and link teaching and a novice probe to every material outcome. Place evidence and examples near their concept; use one main idea per paragraph, resolve density with meaningful structure rather than shortening instruction, and prepare accurate feedback for the planned learner action. Retain enough mechanism and a representative worked example in the Summary to stand alone. CP-08/09 inspect the actual generated PDF, not only Markdown or text extraction. Web interactivity need not be duplicated in PDF.

## Reading structure and PDF pagination

In CP-04 arrange the actual lesson source in intelligible units: introduce necessary terms/identifiers before use, group worked evidence with its explanation, and avoid repeated narrative or caveats. Preserve necessary depth. For standalone Summary use concise meaningful structure and only supported representations; do not copy the full web lesson. Review rendered PDF pages at CP-08/09 for avoidable sparse tails (e.g. references alone, or one orphaned content line plus references), awkward table/section splits and useful reading flow. Improve via supported Summary editing when it preserves all knowledge, references and legibility. Do not force a page target, shrink text, remove evidence/references or change the PDF engine. A readable sparse tail with no material learning defect may be accepted with located rationale; material readability/fidelity defects must be corrected. Escalate a genuine shared renderer gap separately under existing scope rules.

## CP-04 — Knowledge Summary (AR-03)
Verified research + reviewed storyboard + approved scope -> detailed teaching around the representations and worked evidence (not duplicated visual content) and a canonical safe Markdown Summary, a concise standalone learning and review resource. Prioritize key ideas, concise definitions, essential mechanisms/relationships, selected examples, terminology and takeaways. Extended narratives, repeated examples and detailed teaching belong in MDX. Use REF-01–04; no fixed body sections/page target; PDF is independently intelligible for revision. Check metadata, locale/fallback, version, source fidelity and actual PDF capability. Preserve approval model: Architect/PO approve canonical knowledge before official publication; candidate-first same-PR delegation only when explicitly authorized. Mít verifies/fingerprints Summary before MDX; material scope/knowledge/version conflicts escalated.
