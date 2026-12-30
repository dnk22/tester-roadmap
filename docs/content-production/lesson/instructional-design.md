# Instructional Design Standard — CP-03

<!-- docs-graph -->
```json
{
  "id": "CP-INSTRUCTIONAL-DESIGN",
  "kind": "standard"
}
```
<!-- /docs-graph -->


## Standing rules

- CP-R01 Content first: start from knowledge, audience, prerequisites and objectives; design the mental model, representation and narrative together before writing. UI must serve understanding.
- CP-R02 The Learning Content body has no standardized outline, fixed number of sections, mandatory ordering of definitions/examples/tester perspectives, compulsory introductory scenario or heading quota. Natural headings express the topic; do not fill template slots.
- CP-R03 Preserve mandatory outer structure: accepted Lesson Header/shell/navigation/PDF, objectives at beginning of lesson, takeaways at end of knowledge body, references, existing Knowledge Check, related Practice and previous/next navigation in approved product order. Introduction may be plain prose or meaningful scenario. Use real assessment/relationships, never fabricate missing content. Actual applicability and approved empty/unavailable states prevail.
- CP-R09 Approved representative lessons are references for design system, quality and existing shared contracts only; never a template for outline, prose, scenario, section order, length or examples. Do not rewrite accepted L01 without separate admission.
- CP-R12 Avoid repeated formulaic section sequence, example, metaphor or method across lessons; recurring context is fine when it serves learning, but add meaningful varied contexts and show transfer. Do not enforce novelty for its own sake or score superficial differences.
- CP-R13 **Tester-first Knowledge.** Design each material concept from the perspective of the intended software tester, particularly a Manual Tester in Newbie. Resolve four questions during CP-02/03 and make the answers evident across the actual lesson: (1) Why does a tester need this knowledge? (2) In what realistic work situation will it be encountered? (3) What can the tester observe, check, compare or record with the tools and access actually available? (4) What depth is needed at this learner stage, and what belongs to developer, infrastructure or later specialist training? Teach the underlying technology and causal relationships accurately before or alongside application (PED-02); do not reduce lessons to testing tips, or add a repetitive four-question heading/template to every concept. Explain the necessary mental model, not developer implementation/configuration merely because it is technically relevant.

### Applying CP-R13

- Prefer believable testing contexts (assigned test environment, version/build, account, test data, device, expected vs actual result) when relevant. Illustrate what changes and what evidence a tester can actually collect. Distinguish observation, hypothesis and diagnosis; offer a practical next check instead of requiring debugging, root-cause proof or source-code access.
- When an example depends on a work environment or access, represent a plausible tester workflow at the learner's level. Explain relevant context and access assumptions; do not treat an organization's naming, setup or workflow as universal. Use authorized environments and synthetic examples; never encourage testing real production data or bypassing access controls.
- Introduce a tool only when it makes the taught mechanism observable and prerequisites fit the lesson. Show only the necessary feature and a concrete example, with accessible evidence or a safe controlled demonstration where useful; explain what the observation can and cannot establish. Do not require developer-only tools, installations, external access, configuration or specialist debugging beyond admitted objectives.
- Use meaningful diagrams, comparisons or screenshots where a relationship or action is clearer than prose; scoped CP-QG03 applies without prescribing media counts or formats. Preserve accessibility, verified references, concise independently readable Summary/PDF, natural narrative and current component contracts.
- Apply within admitted objectives and curriculum boundaries; do not insert developer/advanced content, a competing syllabus, or change accepted lessons by this policy alone. For QP/PP, reuse verified CP knowledge and favor application to realistic tester contexts; assess affected artifacts rather than automatically rewriting or versioning all of them. CP defines transferable quality criteria; exact topics, examples, tools and lesson-level changes belong to approved module scope and scoped review/refinement evidence, not standing CP rules.

## Pedagogy

- PED-01: teach from familiar/simple mental models to deeper explanation; explain prerequisites before use; analogies must be accurate in context and labeled simplified where needed.
- PED-02: teach the domain knowledge first, then apply it to testing at appropriate points. Newbie prioritizes technology fundamentals (rough guidance 70–80% knowledge, 20–30% tester application, never a word-count gate); Foundation may emphasize testing methods. No forced section ordering.
- PED-03: explain concrete meaning/mechanism and relevant conditions before or alongside formal definitions, formulas and exceptions as useful to the approved learner outcome. Apply the [consolidated LANG standard](../shared-authoring-standards.md#learner-facing-voice-and-meaning) for voice, terminology, glossary and explicit meaning; no rigid definition order. Teach in a coherent sequence with meaningful transitions from situation to explanation, rather than chopping the narrative into short sentences solely to satisfy a density signal; see LANG-01.
- PED-04: each paragraph adds a mechanism, example, condition, application or necessary transition. Select purposeful examples and complementary representations; apply LANG-04 for redundancy/complexity and LANG-06 for the existing CP-04 meaning edit and review, no additional handoff. Takeaways synthesize memorable knowledge, relationships, principles and useful application; combine clear statements with actionable advice where it helps recall or safe action. Do not turn them into an imperative/prohibition-only checklist, a copy of the lesson or a repeated warning list. A series of imperative bullets may be appropriate for a real procedure, but review their purpose under LANG-01/04, not a numeric quota. Do not add “hãy” or “nên” mechanically to every bullet.

## Concept-first learning and depth

Progress from prerequisites through the underlying normal mechanism to application and contrast where useful; link earlier lessons instead of repeating them. Do not assume later-domain knowledge or substitute one narrow troubleshooting scenario for the approved concept. Explain why the selected depth is sufficient and specialist detail deferred. Preserve PED-02 and consistent terminology across Summary/MDX. AR-06 rejects missing relationships, definition lists and examples that depend on unstated context.

## Concept-level Instructional Design — Representation by Learning Intent

After CP-02 independent PASS, AR-02 groups material concepts into Knowledge Units (KUs): bounded teaching intents, not tasks/schema or mandatory headings. **CP-03A:** derive what learners need to see, compare, trace or manipulate before consulting the pinned CP-01 capability map. Compare plausible forms (not a count quota); map the chosen need to a supported pattern/asset or a material gap with rationale. Resolve the gap via an equally effective reviewed alternative or approved scope; ask Mít for targeted CP-01 contract verification if unknown. No weaker prose/generic reveal by convenience. A material unresolved gap blocks affected CP-04 work.

**CP-03B:** in the same Instructional Plan, finalize a compact storyboard per material KU (prose, sketch or table) incorporating the CP-03A decision and actual contract reference:
- Outcome, prerequisites, expected mental model and likely misunderstanding.
- What the learner needs to see or do: concrete semantic payload (actual labels, relationships, states, values, worked evidence), sequence and placement.
- Form and rationale: what becomes easier to reconstruct; what position, shape, alignment or grouping communicates; what prose adds rather than repeats. Plan desktop/mobile readability and learner action/feedback.
- Novice probe and evidence of success, including transfer where appropriate.

Choose by knowledge type, not a template or media quota:

| Knowledge | Useful forms (not exclusive) |
| --- | --- |
| Simple concept or definition | Everyday explanation, concrete example, then/alongside professional term; prose alone if best. |
| Process, mechanism, exchange | Steps, flow/sequence, paired request/response, logs or worked artifact. |
| Relationship or structure | Labeled diagram, architecture/ER model with representative records. |
| Comparison or quantitative model | Table, paired before/after, chart with real values and conditions. |
| Time or state change | Timeline, state/branch graph, visible transitions. |
| Tool action | Authorized annotated screenshot or faithful illustrative UI with context. |
| Decision or application | Scenario, prediction, manipulation or interactive model with feedback and static equivalent. |

Forms may complement each other or serve several KUs. If a diagram would materially help but may mislead, first try a simplified annotated alternative (sketch, accurate labels/conditions and limitation), compare learning fit, and record the reviewed rationale before dropping it. Do not default to prose or generic disclosure because production is easier. CP-03 owns teaching choices and early gap decisions; CP-05/06 produces and confirms actual feasibility. Existing lesson-level CP-QG02–04 minima remain; a visual elsewhere cannot cure a material local gap. AR-06 checks the actual storyboard against pinned learner outcomes/criteria before CP-04. Reuse KU references, no extra artifact.

## Four layers
1. Lesson Shell: global header, breadcrumb/sidebar/TOC, Lesson Header, PDF/bookmark, footer; stable product contracts.
2. Required structural envelope: objectives, flexible Learning Content, takeaways, references, Knowledge Check, related Practice, navigation; preserve approved order and applicability.
3. Shared presentation language: typography, spacing, tokens, tables, code/terminal, Definition, Term, LearningCallout variants, ConceptCard/Grid/Comparison, Figure and registered interactions. Same semantic type has consistent appearance, behavior and accessibility.
4. Knowledge & Narrative: topic-specific author-owned intellectual organization; no fixed template. A familiar component does not imply a mandatory heading. Prose remains useful for explanation; the scoped representation and active-learning minima still apply. A concept-specific diagram asset need not become a component.

## Existing authority

[Lesson Architecture](../../engineering/modules/learning/lesson-architecture.md), [Content Authoring Guide](../shared-authoring-standards.md), [Lesson Content Design System](../../engineering/standards/component-standards.md).

## Stage quality loop

For new admissions and expressly authorized future refinements under [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict): AR-06 independently verifies the designer's actual plan against pinned outcomes, prerequisites, expected causal model and authoritative knowledge; check proposed probes, not criterion adaptation to the candidate. Verify teaching progression, concept depth, useful worked examples, cross-lesson continuity, cognitive load and transfer. Reject superficial outlines or unexplained relationships before CP-04. No fixed heading or length quota.

## Plan the learner experience — CP-QG01–04 / CP-QG07

Apply the storyboard above: each substantive lesson has a realistic worked example (context, concrete input, observation/steps or comparison, result and reasoning), meaningful non-prose representation and embedded decision/action with feedback. A rich example can cover several outcomes; answer-only or vague examples fail. Plan visible context, placement and what learners inspect/predict/compare/change; decompose compound exercises into small answerable prompts with feedback and preserve scenario continuity. Use native reveal only when it teaches reasoning; manipulation where it improves learning. Carry decisions to [Presentation](presentation.md); AR-06 independently reviews before CP-04.

## Design comprehension before authoring

Review the storyboard for progression, unexplained terms, identifiers and dense instructions; restructure before writing without sacrificing necessary depth. Do not force a shared lesson outline. Resolve material capability uncertainty before storyboard approval; reserve final actual feasibility for CP-06.

## CP-03 — Instructional Design (AR-02)

Design comprehension before writing, using verified CP-02 research and CP-01 capability map. CP-03A: derive the representation/action need for each material KU before selecting a component; evaluate suitable forms, decide reuse/local asset/extend/propose per [Presentation](presentation.md#component-gap-decisions--cp-06), and resolve material gaps before CP-04 (Mít routes unknown contracts back to CP-01 for targeted verification; no unapproved build). CP-03B: finalize the existing Instructional Plan storyboard (mental model, payload, form/placement, complement, action/feedback, probe) using those decisions. Choice follows learning intent, not current inventory or heading template. AR-06 independently reviews outcomes, choices, alternatives and gaps before CP-04. A material unmet need blocks the affected work, not disjoint units.
