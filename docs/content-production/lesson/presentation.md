# Lesson Presentation Standard — CP-05 / CP-06 / CP-07

<!-- docs-graph -->
```json
{
  "id": "CP-PRESENTATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->


## Standing rules

- CP-R06 Follow [Representation by Learning Intent](instructional-design.md#concept-level-instructional-design--representation-by-learning-intent) for each Knowledge Unit; choose one or more complementary representations, including concise prose alone when sufficient. Interleave explanation and examples naturally. Scoped CP-QG03/04 minima do not mandate a component type, inventory or React.
- CP-R07 Prefer native semantic Markdown and existing typed shared components, Starlight highlighting/copy, approved tokens and gallery. No duplicate presentation, per-lesson CSS, raw HTML workaround, decorative visual quota or custom unregistered runtime.
- CP-R08 Component Library evolves on demonstrated reusable semantic needs, not arbitrary styling. Check existing contract/variants first; propose reusable abstraction with expected consumers, API/slots, design tokens, accessibility, responsive/theme/locale, gallery, compatibility and tests. A one-off conceptual diagram may be a local Figure asset. New reusable component or material shared change requires PO/Architect approval and separately admitted scope unless already explicitly authorized. Do not implement proposal in content-only PR.

## Visual learning

- VIS-01: choose visuals for semantic teaching needs (relationships, mechanisms, lifecycle, comparisons, timelines, data, file trees); use existing components/native Markdown or approved local Figure assets, accurate labels and accessible equivalents; no additional media quota or unapproved shared component.
- VIS-02: reduce reading density with one main idea per paragraph, examples and visuals at point of need. Remove prose that repeats the visual; retain explanatory context, qualifications and accessible equivalents. Do not replace prose with walls of cards/callouts.

## Meaningful representations

Implement the [CP-03 representation taxonomy and storyboard](instructional-design.md#concept-level-instructional-design--representation-by-learning-intent). A material mechanism left exclusively in prose when a better form aids understanding fails CP-QG03. Simplify and annotate a materially helpful diagram before considering removal; review its alternative, not a silent substitution.

Place visuals beside the concept. Encode relations by position, shape, alignment, direction, branches and containment, not just stacked text boxes: parallel aligned timelines for concurrent paths, an actual V when that shape teaches the model, side-by-side comparisons, nested boundaries for structure, horizontal flows when they improve desktop reading. Choose the arrangement by meaning, never imply unsupported timing/relations. Keep labels short and accurate; use text/caption for what to notice, not a transcription. Use available responsive layout or an appropriate readable accessible equivalent on mobile; a narrow portrait diagram with unused desktop space is not proof of adaptation. Verify labels, light/dark, rights and data safeguards; identify simplifications/synthetic screenshots. Reconcile Summary/MDX if essential meaning changes. No new renderer or unapproved shared component.

## Visual production and representation choices — CP-05

AR-04 produces the CP-03 storyboard's learner-facing assets and refines placement, labels, state and reading flow. If a clearer teaching method changes the reviewed learning intent, content, scenario or expected outcome, return to CP-03/04 and reverify the affected decision rather than silently changing it. Pure presentation refinements still receive applicable local review.

Use original, deterministic editable diagrams for technical precision where feasible; permitted image generation or licensed resources may help with scenario illustration only when accurate and useful. Never require paid services, external accounts or unsupported tools; verify actual capability and source/rights, sanitize data and inspect the actual asset. Follow existing [media and PDF contracts](../../engineering/modules/learning/media-references-pdf.md); no decorative images or generated misleading technical labels.

CP-05 delivers actual reviewable static teaching assets where selected, plus the presentation decisions and interaction specifications where needed. Produce assets in explicitly allocated design handoff/staging space (AR-04 remains read-only for production source), with editable source where feasible, caption/alt text, provenance and intended placement; AR-05 integrates reviewed assets in existing lesson-owned asset paths. Native/component-based representations can be handed off as concrete data, layout/state and behavior specifications rather than duplicate image files. AR-06 checks the actual asset/semantic teaching fit under the existing local gate; AR-07 checks technical feasibility and later the exact integrated render. No visual plan alone passes a selected static asset that has not been produced/reviewed. If a selected representation cannot be produced using verified authorized capabilities, use an independently reviewed equally effective equivalent or block/escalate.

## Component gap decisions — CP-06

CP-01 verifies relevant source/gallery capabilities once in the existing authoring Playbook; CP-03A records KU, learning need, suitable form and decision in the Instructional Plan before authoring: reuse native/current contract, use a supported local asset, extend a reusable contract, or propose a new component. CP-06 confirms the selected actual CP-05 assets/contract, inputs/states, feedback, fallback, desktop/mobile/theme and locale; update the earlier evidence rather than repeat the inventory. Return material changes to CP-03/04. Document why existing options do or do not satisfy learning needs and preserve outcome/state/feedback. A gap must be identified when an available option materially weakens learning; do not silently substitute prose or a generic reveal. Equally, no requirement to propose a component when existing options are effective. Extend/propose decisions with demonstrated reuse follow CP-R08 (including approval/scope/tests); no new component is authorized by the design decision alone. If no viable equivalent exists, block affected dependencies and escalate. AR-06 judges learning fit; AR-07 judges actual feasibility. No new inventory/file requirement.

## Presentation plan and implementation — CP-QG03–06

Apply the [binding CP gates](workflow.md#binding-gates-cp-qg0110). One element may meet representation and action minima only if it independently satisfies both. Keep essential evidence visible; conceal feedback only for a genuine decision/prediction. No tracking, grading, persistence or completion. Close located density flags under [CP-07/09](technical-validation.md). In existing handoff specify exact supported pattern/asset, data/state/feedback, accessibility, viewport/theme/locale; compare actual MDX and rendered DOM/state to the pinned design. A material gap blocks if no independently reviewed equivalent; no placeholder or prose fallback.

## Existing authority

[Lesson Content Design System](../../engineering/standards/component-standards.md), [Lesson Architecture](../../engineering/modules/learning/lesson-architecture.md), [Interactive Content Architecture](../../engineering/modules/learning/interactive-content-architecture.md). Use actual gallery, existing source contracts and applicable project skills; this document does not replace LL component specifications or authorize shared changes.

## Presentation fitness and default state

CP-05/06 must make the existing presentation decisions for material concepts, not satisfy a count of components. Choose representations/actions by what a learner needs to reconstruct, compare, predict, decide or manipulate; check the actual supported gallery/source and feasibility. A native predict-then-reveal is valid where it teaches reasoning; do not default to the same mechanism throughout a lesson or module if another supported pattern materially improves a learning outcome. Conversely, do not force variety, animation, a simulator, or a new component without a demonstrated need. Explain significant choices in the existing plan, including a supported alternative where needed.

- **Default state:** keep essential teaching representations and prerequisite explanations visible at the point of instruction. Conceal worked answers, evidence or reasoning only when revealing them after a meaningful learner prediction/action is pedagogically justified; the prompt and required context must be visible first. Do not hide a teaching diagram merely to count an interaction. Preserve accessible fallback and meaningful feedback.
- **Reading rhythm:** review whole lesson flow, especially mobile. Break dense sequences with purposeful examples, diagrams, comparison, or learner actions at the concept being taught; do not merely segment paragraphs or decorate. A long lesson can be appropriate; located material wall-of-text, overloaded tables, unexplained identifiers, or consecutive prose that obscures a key relationship require restructuring or independent evidence-backed closure.
- **Delivery:** AR-05 implements the reviewed design; AR-06 evaluates learning fit; AR-07 verifies actual default/reveal states, placement, readability and behavior. Escalate genuine reusable component gaps at CP-03A (or when newly discovered at CP-06) through CP-R08; no one-off CSS, arbitrary component inventory or unapproved changes.

## CP-05 — Presentation Design & Visual Production (AR-04)

Produce the CP-03 selected assets and refine placement, label, state, feedback and accessibility per [Presentation](presentation.md); use actual approved contracts. Return changes to teaching meaning, scenario or outcome to CP-03/04 for review. No prescribed cards/headings or new visual system.

## CP-06 — Component Gap Analysis (AR-04 with AR-05)
Confirm technical feasibility of the CP-03 selected representation/action against actual CP-05 assets, source/gallery contracts, data/state/feedback and responsive/accessibility limits. Reuse the earlier decision; if new limitations materially change the design, return to CP-03/04 and reverify rather than silently weaken it. AR-06 judges learning fit; AR-07 independently verifies technical feasibility before CP-07. Treat new/reusable gap proposals under CP-R08 as scoped decisions, not permission. Unresolved material gaps block affected dependencies; Mít escalates.

## CP-07 — Lesson Implementation (AR-05 with AR-03 as needed)
Implement detailed MD/MDX using actual approved component contracts, reviewed KU teaching/representation decisions and assets, source and verified framework versions. Integrate reviewed static assets and implement approved interactive behavior without silently dropping or replacing them. Preserve stable IDs, navigation/anchors or compatible links, locale/version/status, Quiz/Practice relationships, PDF and shared runtime. Elaborate without conflicting with Summary. New knowledge or component proposal is not automatic permission. Keep actual scoped file ownership and tests; no invented props. Produce exact-candidate full render and state evidence for the independent gates.
