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

- CP-R01 Content first: start from knowledge, audience, prerequisites and objectives; build an intelligible narrative, then choose presentation. UI must serve understanding.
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
- PED-03: introduce technical English terms with natural local-language gloss at first relevant use, then use familiar short terms; avoid stacked unexplained jargon and literal translation.
- PED-04: write clear, affirmative, natural teaching prose; consolidate repetitive defensive caveats into meaningful common mistakes/tester perspectives when helpful, preserving material technical qualifications.

## Concept-first learning and depth

- Plan from the approved learning outcomes and a novice's starting mental model: introduce prerequisite terminology before use, progress from familiar examples through the underlying mechanism/relationships to worked application and a useful contrasting context when transfer requires it. Link earlier lessons rather than repeat them; avoid hidden prerequisites from later domains. A single narrow troubleshooting scenario must not stand in for the full approved concept.
- For each material concept, determine what the learner should be able to explain, distinguish, trace, interpret or apply after reading. In the existing Instructional Plan record the intended knowledge coverage, an outcome probe, the worked evidence where useful (which may be shared across concepts), and why the chosen depth is sufficient. Explain why additional specialist detail is deferred. Do not pad with more vocabulary, headings or near-identical scenarios.
- Apply PED-02 as an intellectual priority: teach the technology/process and its causal or organizational model first or alongside practical application. Tester-first means relevant depth, not replacing explanation with instructions to record evidence. The 70–80/20–30 guidance remains qualitative; do not measure words or enforce a sequence of headings. Include the successful or normal mechanism before a failure example when that contrast helps understanding.
- PED-03/04: introduce the recognized industry English term with a clear Vietnamese explanation at first use, then use a consistent natural term across the module, Summary and MDX. Avoid awkward literal translations that conceal the professional vocabulary. Consolidate repeating limitations and warnings; retain qualifications essential to correct knowledge and safe practice. State the main mechanism confidently before context-dependent exceptions.
- Independent AR-06 returns findings on plans that merely enumerate definitions, skip a required relationship or assume a novice can infer the example; Mít routes the findings. Apply the same reasoning when reviewing authoring; examples should include enough context, concrete data and reasoning to make a conclusion interpretable.

## Concept-level Instructional Design — Representation by Learning Intent

After CP-02 independent PASS, AR-02 organizes the verified knowledge into meaningful Knowledge Units (KUs): bounded teaching intents that can span or share headings. A KU is a planning/evidence reference, not a new lesson type, source schema, fixed heading, task, graph node or mandated granularity. Cover every material concept and its necessary supporting explanation; group related simple concepts naturally.

In the existing Instructional Plan, make the following decisions traceable for each KU (compact prose, table or other useful format):

- Learning intent and core knowledge: what the learner needs to understand, explain or apply; map approved outcomes and verified prerequisites.
- Learning difficulty: identify likely misunderstanding, abstraction, unfamiliar terminology, cognitive load or observation gap.
- Teaching strategy: select the sequence of explanation, concrete evidence, example, contrast, exploration or other suitable method.
- Representation: deliberately assess prose, examples, diagrams, screenshots, artifacts, data/comparisons, dynamic or interactive representations and combinations as applicable. Short clear prose alone is valid when it best teaches the intent. Several complementary forms may serve one KU; a shared rich example or representation can cover several KUs. Do not default to prose because it is easier to produce or to existing components because they are available.
- Design rationale: state why the selection makes understanding easier and, where a meaningful alternative would help, why it was selected or not selected. Avoid redundant visuals, repeated information and unnecessary interaction.
- Outcome probe: identify what a novice can explain, trace, distinguish, inspect or apply using the teaching, and the evidence that would demonstrate this.

Mandatory assessment of the teaching choice does not mandate any particular medium per KU. Existing lesson-level worked-example, non-prose representation and embedded active-learning minima remain applicable (CP-QG02–04); satisfying those minima in one section does not excuse dense or poorly taught material elsewhere. No media/interaction or heading quota per KU. CP-03 owns the learning intent and strategy, not final component/asset selection. AR-06 independently checks KU coverage and the effectiveness of planned teaching against frozen learner expectations before CP-04; reject a material missed opportunity to explain more effectively, not an absence of imagery by itself. Reuse the same KU references in handoffs and review evidence; no extra artifact.

## Four layers
1. Lesson Shell: global header, breadcrumb/sidebar/TOC, Lesson Header, PDF/bookmark, footer; stable product contracts.
2. Required structural envelope: objectives, flexible Learning Content, takeaways, references, Knowledge Check, related Practice, navigation; preserve approved order and applicability.
3. Shared presentation language: typography, spacing, tokens, tables, code/terminal, Definition, Term, LearningCallout variants, ConceptCard/Grid/Comparison, Figure and registered interactions. Same semantic type has consistent appearance, behavior and accessibility.
4. Knowledge & Narrative: topic-specific author-owned intellectual organization; no fixed template. A familiar component does not imply a mandatory heading. Prose remains useful for explanation; the scoped representation and active-learning minima still apply. A concept-specific diagram asset need not become a component.

## Existing authority

[Lesson Architecture](../../engineering/modules/learning/lesson-architecture.md), [Content Authoring Guide](../shared-authoring-standards.md), [Lesson Content Design System](../../engineering/standards/component-standards.md).

## Stage quality loop

For new admissions and expressly authorized future refinements under [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict): AR-06 independently derives expected outcomes, prerequisites, causal model and learner probes before opening the designer's plan. Verify teaching progression, concept depth, useful worked examples, cross-lesson continuity, cognitive load and transfer. Reject superficial outlines or unexplained relationships before CP-04. No fixed heading or length quota.

## Plan the learner experience — CP-QG01–04 / CP-QG07

Use the existing Instructional Plan to connect each material outcome to its prerequisite, expected mental model, likely misconception, tester scenario, observable evidence, teaching and a novice probe. Show why the progression helps. Include a realistic worked example in each lesson: concrete inputs and context, steps/observation or comparison, expected versus actual where relevant, result and the rationale for what follows. A rich example may support several outcomes. An abstract claim, vague anecdote, hidden prerequisite or answer-only example does not meet the gate. Preserve important nuance and test transfer without duplicating examples.

For each material Knowledge Unit, assess which teaching choices help a novice reconstruct or interpret the mechanism, process, relationship, state, comparison or worked example. Prose alone can be sufficient; combine forms if they add distinct learning value. Across each substantive lesson in scope, plan at least one meaningful non-prose representation and one embedded learner decision/action with feedback under CP-QG03/04. Document placement, what learners inspect/predict/compare/change and the feedback; a native predict-then-reveal can serve when a simulator would not add value. Use functioning interaction when manipulating or exploring states improves understanding. Carry decisions into the existing [Presentation Standard](presentation.md), not a new plan or fixed headings.

Independent AR-06 tests the actual plan against independently frozen outcomes/probes before CP-04. Missing evidence or content fails the affected gate regardless of score.

## Design comprehension before authoring

In the existing CP-03 plan, for difficult material outcomes identify what a novice must understand or do, the likely point of cognitive overload, the practical scenario/evidence, and the most helpful form of explanation or action. Progress from prerequisites to mechanism to application; flag dense sequences of unfamiliar terms, identifiers or instructions before CP-04. Consider a diagram for relationships/processes/states, a concrete comparison for distinctions, annotated UI for tool observation, or a meaningful decision/simulation for application. These are choices, not a fixed template. Explain why prose alone suffices when a non-prose alternative would otherwise materially improve comprehension. Do not overload learners with every detail at once, or remove necessary depth to meet length metrics. Independent AR-06 checks learning fit and progression against frozen outcomes before approving the actual plan; reserve detailed component/state feasibility for CP-05/06.
