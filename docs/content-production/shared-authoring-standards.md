# Shared authoring standards

<!-- docs-graph -->
```json
{
  "id": "CONTENT-AUTHORING-GUIDE",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Scope: Lesson, Question and Practice authoring within admitted work. [Learning design standards](learning-design-standards.md) owns pedagogical principles; Product Engineering owns implementation contracts. Actual content, not a report or a new edit registry, is authoritative.

## Language, evidence and sources
- Write natural Vietnamese; introduce necessary English professional terms with immediate Vietnamese meaning/explanation in smaller legible text using existing supported inline markup. Gloss only on first relevant introduction and where clarity warrants; define jargon, avoid redundant repetition or inaccessible hover-only/image text. English uses normal English terminology. Use [product terminology](../engineering/modules/content/product-terminology.md) and coherent locale fallback/version rules.
- Distinguish observed from inferred, illustrative from normative, simplified from guaranteed, and symptoms from root causes. Check material claims with version-matched primary documentation, standards and reliable sources, following [knowledge gap resolution](../governance/knowledge-gap-resolution.md). Core knowledge must be accessible without purchasing a course; paid resources are optional supplements. Verify relevance, access, language, URL and version; do not invent source metadata or copy proprietary lessons/exam banks. Link, paraphrase and cite. Avoid making builds depend on flaky external URLs.
- Follow the shared [reference and media contract](../engineering/modules/learning/media-references-pdf.md). Use original/licensed visuals, meaningful alt text, source/license attribution, responsive readable diagrams, and safe synthetic screenshots with no secrets/personal data. Use suitable compressed assets (e.g. WebP photos, PNG screenshots, SVG diagrams if appropriate); video normally external or user-initiated, no autoplay or full third-party video committed. Never hotlink or portray an illustrative image as observed evidence. Clearly label simulated data/requests; no real credentials or PROD.
- Use [Component standards](../engineering/standards/component-standards.md), [UI/UX](../engineering/ui/design-system.md), [interactive content](../engineering/modules/learning/interactive-content-architecture.md) and [lesson gates](lesson/workflow.md#binding-gates-cp-qg0110). Use actual typed contracts, native semantic patterns and accessible fallback; no arbitrary HTML, custom per-lesson CSS or new tracked state. Choose representation/interaction for learning, not decoration.

## Authored sources and relationships
- Canonical lesson MD/MDX under website/src/content/docs/learn/ uses underscore-prefixed filenames (e.g. _index.mdx, _boundary-values.md) to prevent duplicate ordinary Starlight routes; identity and routes derive from validated metadata and explicit parent IDs, not folders. Approved safe Markdown Summary under website/src/content/summaries/<domain>/<module>/<slug>.<locale>.md, not a generated binary; actual [PDF pipeline](../engineering/modules/learning/lesson-pdf-pipeline.md). JSON assessments and practice definitions under website/src/content/assessments/ and website/src/content/practices/; canonical question-bank/<domain>/<module>/<lesson>.json at repo root. Supabase is the runtime published bank. Inspect actual schemas/registry; no independent editable copies.
- Use actual [content metadata](../engineering/modules/content/content-metadata.md), [versioning/i18n](../engineering/modules/content/versioning-i18n.md), and [acceptance](../engineering/modules/content/validation-acceptance.md). Stable IDs, semantic versions only as required, valid references/parents, compatible assessed knowledge, published/draft/archived visibility, no leaked answer-bearing artifacts; archive explicitly. No unapproved scope or duplicate identities. Native Starlight generic doc routes remain distinct.
- New builds rediscover content; restart local dev server when adding canonical files if needed. Disposable technical fixture runs must isolate authored inputs; exact product acceptance uses actual changed candidate. Use existing validation, PDF and artifact checks; no new pipeline. Release digest/activation and actual publication follow [publication](../delivery/publication/publication-standard.md) and [Delivery workflow](../delivery/module-delivery.md), not authoring authority.

## Shared knowledge and assessment alignment (QP-R01–08)
- QP-R01 Reuse the CP knowledge research handoff and verified references where available, not an independent competing knowledge base. Module Blueprint, approved objectives, reviewed CP Instructional Plan, canonical Summary, detailed Lesson MDX and references provide the common base. Research notes are optional; if absent, use those verified artifacts, not a mandatory duplicated research brief.
- QP-R02 Map every question to an approved objective and taught concept. Lesson content (not only concise Summary) establishes what the learner has actually been taught. Blueprint/objectives define scope/depth, not a license to assess an untaught fact.
- QP-R03 Pin the exact verified lesson/knowledge revision, IDs and applicable version. When working against an approved candidate before merge, record actual dependency; final review/merge/publication requires compatible reviewed Lesson input. If Summary, MDX, objective or reference conflict, stop affected items and reconcile CP.
- QP-R04 Research only gaps, uncertain facts, sources/conditions, misconceptions and assessment methods as needed using KG-01–06. Independently verify material claims; do not redo CP research merely to satisfy a stage. Reuse verified evidence by revision.
- QP-R05 New realistic scenarios and evidence are encouraged when solvable using taught knowledge and data supplied in the stem. Transfer, not verbatim recall of examples; avoid hidden prerequisite knowledge.
- QP-R06 No out-of-scope prerequisite or new factual teaching solely in a question/explanation. Explanations can clarify/reinforce taught concepts and show reasoning. Optional further reading must not become an unannounced requirement.
- QP-R07 Knowledge gaps within scope return to CP through Mít with evidence; correct verified teaching first via authorized scope, then re-review affected questions. Outside scope: omit/defer or obtain PO decision. Do not silently edit Lesson or alter learning objectives from QP. Continue independent work safely.
- QP-R08 Semantic Lesson/knowledge changes trigger impact review of Question Bank and Practice; identify affected IDs and revalidate/revise/archive where necessary. No blanket version bump or forced rewrite. Practice should consume the same knowledge source under its existing approved contracts; Practice follows its current workflow.

Research once → teach → assess → practice. Shared knowledge means existing revisioned artifacts, not a new DB, service or mandatory new research files.

For both downstream streams use the reviewed CP objectives, actual taught MDX, Summary, references and relevant instructional plan or verified research notes. Pin applicable revisions; QP and PP may proceed independently from a valid shared handoff, not each other. Research only actual gaps and skills/scenarios necessary to the approved scope. Review semantic changes for affected question/practice identities and dependencies; preserve unaffected work. Each stage uses existing artifacts and [assignment contract](../governance/assignment-contract.md); do not create a new research service, template or mandatory report per item.

## Review boundary
Apply role-specific [CP](lesson/README.md), [QP](question/README.md) and [PP](practice/README.md) criteria and [Verification Loop](../governance/harness/verification-loop.md). No substitute for actual independent evidence; the shared policy grants no task admission, merge, publication or database authority.
