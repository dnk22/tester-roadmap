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

- CP-R06 Choose representation per concept: prose, definition, example, code, table, diagram, comparison, scenario, simulation etc. Interleave explanation and examples naturally. Scoped CP-QG03/04 minima do not mandate a component type, inventory or React.
- CP-R07 Prefer native semantic Markdown and existing typed shared components, Starlight highlighting/copy, approved tokens and gallery. No duplicate presentation, per-lesson CSS, raw HTML workaround, decorative visual quota or custom unregistered runtime.
- CP-R08 Component Library evolves on demonstrated reusable semantic needs, not arbitrary styling. Check existing contract/variants first; propose reusable abstraction with expected consumers, API/slots, design tokens, accessibility, responsive/theme/locale, gallery, compatibility and tests. A one-off conceptual diagram may be a local Figure asset. New reusable component or material shared change requires PO/Architect approval and separately admitted scope unless already explicitly authorized. Do not implement proposal in content-only PR.

## Visual learning

- VIS-01: choose visuals for semantic teaching needs (relationships, mechanisms, lifecycle, comparisons, timelines, data, file trees); use existing components/native Markdown or approved local Figure assets, accurate labels and accessible equivalents; no additional media quota or unapproved shared component.
- VIS-02: reduce reading density with one main idea per paragraph, meaningful headings, examples and visuals at point of need. Do not replace every paragraph with cards/callouts.

## Meaningful representations — CP-05–07 refinement (2026-12-19 ICT)

In the existing presentation decisions, explicitly consider each material relationship, multi-step process, comparison, state transition or learner-facing tool action. Choose the clearest representation for the objective: e.g. architecture/sequence diagram for interactions, ERD/table with representative records for data relationships, timeline/state diagram for lifecycle, branch/commit graph for history, annotated sanitized screenshot or faithful illustrative UI for tool navigation, paired request/response or code blocks for data exchange. These are examples, not quotas or compulsory component types. Individual concepts may remain prose when no other format materially improves understanding, provided the lesson meets CP-QG03. A material process, model, comparison, example or tool action left exclusively in prose when a better representation would help a novice reconstruct it is a hard failure. Do not add decorative images or force novelty.

Use actual existing component/gallery contracts, safe local original assets and approved semantic Markdown. Place visuals where the knowledge is taught, label arrows/actors/states and conditions accurately, explain what to read or compare, identify simplified diagrams/synthetic screenshots, provide accessible alternatives and verify readability. A screenshot without explanation or a diagram without meaningful relationships is not evidence of comprehension. Preserve mobile/light/dark readability and copyright/data safeguards. No per-lesson CSS, unsupported raw HTML, new renderer/engine or live external tool requirement. Existing accepted native semantic patterns remain available. Escalate a genuine component gap under CP-06; use a valid existing representation when feasible. CP-07 must implement the planned teaching, not merely satisfy the outer lesson shell. Reconcile Summary/MDX when representational choices change meaning or essential evidence.

## Presentation plan and implementation — CP-QG03–06

- **Representation.** Each in-scope substantive lesson has at least one meaningful non-prose representation beside a material concept: a labeled process diagram, comparison card/table with real values, state transition, annotated interface or functioning interactive model, for example. State what learners should trace, interpret or compare. Headings, Objectives/Takeaways, icons/decorative images, generic callouts, reskinned/empty prose and isolated quiz footer do not count.
- **Action and feedback.** Each lesson has at least one real decision or action with feedback before or within its teaching section. Learners can predict before a native disclosure shows evidence and reasoning, compare two concrete states and check a decision, or vary an input and interpret the result. Rhetorical questions with visible answers, decorative animation, navigation, progress controls and end Knowledge Check do not count. One element can meet both gates only if it independently satisfies both. Use actual manipulation when it improves understanding, native/Astro otherwise, and typed React islands only when needed with accessible static alternatives. No tracking, grading, persistence or completion.
- **Density.** One main idea per paragraph. Put comparisons, evidence and examples next to the concept; restructure semantically, not by superficial breaks or arbitrary shortening. Close located flags under [CP-07/09](lesson-technical-validation.md). Unresolved wall-of-text, needless repetition or a drowned example fails.
- **Fidelity.** In the existing plan record placement, outcome, what learners observe/do, exact supported native pattern/component/asset, config/state/feedback and accessible fallback with viewport/theme/locale approach. Inspect actual source and gallery. CP-06 distinguishes educational fitness from technical feasibility. A placeholder, inaccessible visual, dead state, dropped representation or action replaced by prose fails; implement a reviewed safe equivalent or escalate an unresolved gap under CP-R08. At CP-07 compare actual MD/MDX and rendered DOM/state to the pinned design.

## Existing authority

[Lesson Content Design System](../../engineering/standards/component-standards.md), [Lesson Architecture](../../engineering/modules/learning/lesson-architecture.md), [Interactive Content Architecture](../../engineering/modules/learning/interactive-content-architecture.md). Use actual gallery, existing source contracts and applicable project skills; this document does not replace LL component specifications or authorize shared changes.

## F01 calibration — Presentation fitness and default state (2026-12-22 ICT)

CP-05/06 must make the existing presentation decisions for material concepts, not satisfy a count of components. Choose representations/actions by what a learner needs to reconstruct, compare, predict, decide or manipulate; check the actual supported gallery/source and feasibility. A native predict-then-reveal is valid where it teaches reasoning; do not default to the same mechanism throughout a lesson or module if another supported pattern materially improves a learning outcome. Conversely, do not force variety, animation, a simulator, or a new component without a demonstrated need. Explain significant choices in the existing plan, including a supported alternative where needed.

- **Default state:** keep essential teaching representations and prerequisite explanations visible at the point of instruction. Conceal worked answers, evidence or reasoning only when revealing them after a meaningful learner prediction/action is pedagogically justified; the prompt and required context must be visible first. Do not hide a teaching diagram merely to count an interaction. Preserve accessible fallback and meaningful feedback.
- **Reading rhythm:** review whole lesson flow, especially mobile. Break dense sequences with purposeful examples, diagrams, comparison, or learner actions at the concept being taught; do not merely segment paragraphs or decorate. A long lesson can be appropriate; located material wall-of-text, overloaded tables, unexplained identifiers, or consecutive prose that obscures a key relationship require restructuring or independent evidence-backed closure.
- **Delivery:** AR-05 implements the reviewed design; AR-06 evaluates learning fit; AR-07 verifies actual default/reveal states, placement, readability and behavior. Escalate genuine reusable component gaps through CP-06/CP-R08; no one-off CSS, arbitrary component inventory or unapproved changes.
