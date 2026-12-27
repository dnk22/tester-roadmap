# Shared authoring standards

<!-- docs-graph -->
```json
{
  "id": "CONTENT-AUTHORING-GUIDE",
  "kind": "standard",
  "requires": ["LEARNING-VOCABULARY"]
}
```
<!-- /docs-graph -->

Scope: Lesson, Question and Practice authoring within admitted work. [Learning design standards](learning-design-standards.md) owns pedagogical principles; Product Engineering owns implementation contracts. Actual content, not a report or a new edit registry, is authoritative.

## Language, evidence and sources
### Learner-facing voice and meaning

**LANG — consolidated editorial standard (PO amendment 2026-12-27 ICT).**

Four canonical rules retain stable IDs LANG-01, LANG-03, LANG-04 and LANG-06. Legacy LANG-02 is absorbed by LANG-01 (voice and explicit meaning); legacy LANG-05 is absorbed by LANG-04 (explanation and example complexity). Legacy references to LANG-01–06 or individual IDs remain valid for pinned historical evidence; do not duplicate the rules or renumber remaining IDs. Apply from F05/newly admitted work after integration, or expressly authorized refinements; active F04/publication and accepted artifacts retain their pinned policy.

Scope: Overview, Lesson body, standalone Summary/PDF, Quiz stems/options/explanations, Practice instructions/feedback, Interactive prompts/options/feedback, captions, diagrams and accessible text. Preserve product [navigation terminology](../engineering/modules/content/product-terminology.md), accessibility, locale fallback and version rules. This governs instructional language, not localization, runtime or component migration.

#### LANG-01 — Natural teaching voice and explicit meaning (includes former LANG-02)

- Write like an experienced teacher explaining to the intended beginner: professional, approachable, natural Vietnamese. Address the reader as “bạn” when useful; no compulsory pronoun in every sentence. Avoid bureaucratic impersonal/AI/report language, unnatural English calques, invented shorthand, ambiguous ellipses and noun stacks. Authentic quotes preserve their speaker.
- Name who does what, to which object, under what condition and with what expected/observed outcome whenever necessary. Use familiar concrete verbs and collocations; a technically correct sentence that obscures material meaning is an educational defect. Split compound ideas by meaning; never remove a necessary qualification, prerequisite or nuance merely to shorten.
- Match form to purpose: Overview orients and conveys scope; MDX teaches through explanation, examples and dialogue; standalone Summary/PDF is concise but independently understandable; Quiz is neutral and unambiguous without keyed clues; Practice gives actionable learner tasks and success evidence; Interactive feedback clearly explains the result and useful next action. Captions/accessible labels communicate the same intended meaning.
- Use natural ordinary Vietnamese when no specialist term is being learned. “Người phụ trách nghiệp vụ” is preferable to unnecessary “người phụ trách business (nghiệp vụ)”; do not substitute BA for a generic business participant unless the role is actually Business Analyst. Do not rotate near-synonyms that change meaning (e.g. test idea, test condition, test case, actual execution are distinct).

#### LANG-03 — Professional terminology and understandable Vietnamese gloss

- Preserve established English testing/technical terms (e.g. Test Case, Test Coverage, Test Basis, Test Oracle, Expected Result). At first relevant use, retain English term first plus short adjacent Vietnamese explanatory gloss in parentheses, using existing supported accessible typography; no forced Vietnamese-first inversion or literal translation. Explain function/meaning rather than mapping each English word. Ordinary Vietnamese prose does not require English for every concept. English locale uses ordinary English with no compulsory Vietnamese gloss.
- Use [Learning Vocabulary](vocabulary/README.md) as the canonical shared term reference; read only applicable group(s). Use canonical spelling/case and recognized expansions for abbreviations; preserve technical labels/codes, source quotations and actual interface strings where applicable. Shorten or repeat a gloss only when helpful for an independent learning context, especially Summary/PDF or entry into a later lesson. Never rely on earlier lessons alone for essential understanding, or on hover/image-only explanation.
- Resolve proposed new terms, alternate meanings and context-sensitive aliases with verified CP knowledge and relevant sources; if already owned, reference existing entry, do not invent a competing definition. Glosses are editorial guidance, not mandatory fixed sentences; allow precise context-specific explanation without semantic drift. Do not disclose answer keys in stem/help or teach untaught prerequisites through QP/PP. Follow the Vocabulary lifecycle and ALIGN handoff.

#### LANG-04 — Explain meaning, manage example complexity and avoid redundancy (includes former LANG-05)

- Provide an understandable idea and representative mechanism/example with explicit context/conditions before or alongside formal definition, formula or exception where useful. Introduce prerequisites before relying on them. Preserve exact learning outcomes, formal semantics, technical depth, and relevant contrasting/edge cases; no rigid heading order or example quota.
- Use recognizable testing situations, stable identities and only useful data/versions/states; explain why they matter at point of use. Select meaningful tables, diagrams and interaction for relationships rather than repeated prose/labels. Preserve required realism and separate reserved checks from teaching examples. Do not rewrite checks into examples.
- Across a module, place full explanations and recurring general qualifications at the natural introduction; later link or briefly restate only the context needed to understand or act. Remove repeated boilerplate from opening/body/takeaways when it adds no meaning. Keep critical context-dependent warnings close to the example; distinguish planned/design/simulated from actually observed results. For Test Coverage name criterion, counted items, denominator and planned/observed evidence; do not conflate attempted invalid transitions with valid transitions or different metrics. A short contextual qualifier is better than generic repetition, not a license to omit essential meaning.

#### LANG-06 — Editorial verification and cross-module consistency

- At existing CP-01/02 context/research, inspect relevant Vocabulary and actual prior taught source; CP-03/04 align terminology and draft scoped entries as needed, author meaning edit after drafting. At handoff pin relevant Vocabulary revision/entry changes with actual reviewed CP knowledge; QP and PP independently reuse it. Existing CP-04/08, QP-04, PP-07 and AR-08 integrated reviews verify actual learner text/render, feedback and glossary accessibility; no new stage/gate/worker/report. CP-07/09 inspect exact render including Summary/PDF.
- Check each meaningful unit and the chapter read in sequence: term consistency, first-use gloss adequacy/standalone readability, cross-lesson repeated caveats, unnecessary English/unnatural phrases, concrete referents, explicit task/feedback and precise distinctions. Verify all material semantic/technical conditions remain and novice can paraphrase/act without expert guesswork. Use existing evidence with exact locations, observed learner impact, correction/upstream owner and independent retest. Minor stylistic preferences alone do not block; material misleading or ambiguous wording blocks the existing applicable independent gate regardless of score.
- Vocabulary additions/clarifications are consolidated with existing scoped module PR and independent review, not a new task. Preserve earlier entries/accepted modules unless impact and scope warrant authorized correction. QP/PP route gaps via CP, revalidate affected IDs and apply existing semantic version rules; no blanket rewrite/version bump.
- LANG-OPT-04: use existing lint/validation as feasible to flag inconsistent canonical spelling/case, known confusing aliases, unexplained introduced terms and repeated passages at source/render locations. Allow context, source quotations, legitimate abbreviations, UI labels and deliberately independent explanations; warnings trigger editorial review, never autocorrect, score, fail purely on counts or infer meaning. Verify existing/new checks with positive and negative fixtures before claiming implementation; if automation is not available use actual human/independent review and report limits. No new pipeline, dependency, service or blanket mandatory quota.

Examples of editorial repairs (illustrative, not mandated lesson copy):
 
| Avoid | Prefer |
| --- | --- |
| “Cặp câu đã khớp cùng quyết định chưa? Chọn trạng thái cho một phát hiện liên kết.” | “Hai yêu cầu này đã hết mâu thuẫn sau khi được chỉnh sửa chưa? Hãy chọn trạng thái phù hợp cho vấn đề này.” |
| “Bằng chứng phải chạm đúng lỗi.” | “Kết quả kiểm thử phải giúp xác định lỗi ban đầu đã được sửa hay chưa.” |
| A literal translation used instead of Test Coverage | Retain Test Coverage with an understandable nearby gloss; later specify which items count, their total and the applicable coverage calculation. |

See [PED-03/04](lesson/instructional-design.md), [CP-QG05](lesson/workflow.md#binding-gates-cp-qg0110) and [EDU-02/06/10](lesson/educational-qa.md) for pedagogy and review routing; LANG owns editorial requirements. QP and PP apply the same rules at existing review and integrated acceptance.

### Evidence and sources
- Distinguish observed from inferred, illustrative from normative, simplified from guaranteed, and symptoms from root causes. Check material claims with version-matched primary documentation, standards and reliable sources, following [knowledge gap resolution](../governance/knowledge-gap-resolution.md). Core knowledge must be accessible without purchasing a course; paid resources are optional supplements. Verify relevance, access, language, URL and version; do not invent source metadata or copy proprietary lessons/exam banks. Link, paraphrase and cite. Avoid making builds depend on flaky external URLs.
- Follow the shared [reference and media contract](../engineering/modules/learning/media-references-pdf.md). Use original/licensed visuals, meaningful alt text, source/license attribution, responsive readable diagrams, and safe synthetic screenshots with no secrets/personal data. Use suitable compressed assets (e.g. WebP photos, PNG screenshots, SVG diagrams if appropriate); video normally external or user-initiated, no autoplay or full third-party video committed. Never hotlink or portray an illustrative image as observed evidence. Clearly label simulated data/requests; no real credentials or PROD.
- Use [Component standards](../engineering/standards/component-standards.md), [UI/UX](../engineering/ui/design-system.md), [interactive content](../engineering/modules/learning/interactive-content-architecture.md) and [lesson gates](lesson/workflow.md#binding-gates-cp-qg0110). Use actual typed contracts, native semantic patterns and accessible fallback; no arbitrary HTML, custom per-lesson CSS or new tracked state. Choose representation/interaction for learning, not decoration.

## Authored sources and relationships
- Canonical lesson MD/MDX under website/src/content/docs/learn/ uses underscore-prefixed filenames (e.g. _index.mdx, _boundary-values.md) to prevent duplicate ordinary Starlight routes; identity and routes derive from validated metadata and explicit parent IDs, not folders. Approved safe Markdown Summary under website/src/content/summaries/<domain>/<module>/<slug>.<locale>.md, not a generated binary; actual [PDF pipeline](../engineering/modules/learning/lesson-pdf-pipeline.md). JSON assessments and practice definitions under website/src/content/assessments/ and website/src/content/practices/; canonical question-bank/<domain>/<module>/<lesson>.json at repo root. Supabase is the runtime published bank. Inspect actual schemas/registry; no independent editable copies.
- Use actual [content metadata](../engineering/modules/content/content-metadata.md), [versioning/i18n](../engineering/modules/content/versioning-i18n.md), and [acceptance](../engineering/modules/content/validation-acceptance.md). Stable IDs, semantic versions only as required, valid references/parents, compatible assessed knowledge, published/draft/archived visibility, no leaked answer-bearing artifacts; archive explicitly. No unapproved scope or duplicate identities. Native Starlight generic doc routes remain distinct.
- New builds rediscover content; restart local dev server when adding canonical files if needed. Disposable technical fixture runs must isolate authored inputs; exact product acceptance uses actual changed candidate. Use existing validation, PDF and artifact checks; no new pipeline. Release digest/activation and actual publication follow [publication](../delivery/publication/publication-standard.md) and [Delivery workflow](../delivery/module-delivery.md), not authoring authority.

<a id="shared-knowledge-and-assessment-alignment-qp-r0108"></a>

## Shared knowledge and assessment alignment (ALIGN-R01–08)

These shared alignment rules are owned here for CP/QP/PP. Legacy QP-R01–08 refer to the corresponding ALIGN-R01–08; preserve historical receipts and pinned revisions. Question-specific wording applies to Question Bank; PP applies the equivalent taught-scope, scenario, prerequisite, correction and impact principles through its own workflow.
- ALIGN-R01 Reuse the CP knowledge research handoff and verified references where available, not an independent competing knowledge base. Module Blueprint, approved objectives, reviewed CP Instructional Plan, canonical Summary, detailed Lesson MDX and references provide the common base. Research notes are optional; if absent, use those verified artifacts, not a mandatory duplicated research brief.
- ALIGN-R02 Map every question to an approved objective and taught concept. Lesson content (not only concise Summary) establishes what the learner has actually been taught. Blueprint/objectives define scope/depth, not a license to assess an untaught fact.
- ALIGN-R03 Pin the exact verified lesson/knowledge revision, IDs and applicable version. When working against an approved candidate before merge, record actual dependency; final review/merge/publication requires compatible reviewed Lesson input. If Summary, MDX, objective or reference conflict, stop affected items and reconcile CP.
- ALIGN-R04 Research only gaps, uncertain facts, sources/conditions, misconceptions and assessment methods as needed using KG-01–06. Independently verify material claims; do not redo CP research merely to satisfy a stage. Reuse verified evidence by revision.
- ALIGN-R05 New realistic scenarios and evidence are encouraged when solvable using taught knowledge and data supplied in the stem. Transfer, not verbatim recall of examples; avoid hidden prerequisite knowledge.
- ALIGN-R06 No out-of-scope prerequisite or new factual teaching solely in a question/explanation. Explanations can clarify/reinforce taught concepts and show reasoning. Optional further reading must not become an unannounced requirement.
- ALIGN-R07 Knowledge gaps within scope return to CP through Mít with evidence; correct verified teaching first via authorized scope, then re-review affected questions. Outside scope: omit/defer or obtain PO decision. Do not silently edit Lesson or alter learning objectives from QP. Continue independent work safely.
- ALIGN-R08 Semantic Lesson/knowledge changes trigger impact review of Question Bank and Practice; identify affected IDs and revalidate/revise/archive where necessary. No blanket version bump or forced rewrite. Practice should consume the same knowledge source under its existing approved contracts; Practice follows its current workflow.

Research once → teach → assess → practice. Shared knowledge means existing revisioned artifacts, not a new DB, service or mandatory new research files.

For both downstream streams use the reviewed CP objectives, actual taught MDX, Summary, references and relevant instructional plan or verified research notes. Pin applicable revisions; QP and PP may proceed independently from a valid shared handoff, not each other. Research only actual gaps and skills/scenarios necessary to the approved scope. Review semantic changes for affected question/practice identities and dependencies; preserve unaffected work. Each stage uses existing artifacts and [assignment contract](../governance/assignment-contract.md); do not create a new research service, template or mandatory report per item.

## Review boundary
Apply role-specific [CP](lesson/README.md), [QP](question/README.md) and [PP](practice/README.md) criteria and [Verification Loop](../governance/harness/verification-loop.md). No substitute for actual independent evidence; the shared policy grants no task admission, merge, publication or database authority.
