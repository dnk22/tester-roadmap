# Learning design standards

<!-- docs-graph -->
```json
{
  "id": "LEARNING-DESIGN-STANDARDS",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Teach Vietnamese learners from their actual prerequisites and approved objectives to independently explain, observe and apply software-testing knowledge. The website is the detailed learning experience; Summary/PDF is independently intelligible core knowledge and review. Do not equate lesson completion, scores or certification references with professional seniority.

## Learning design
- Knowledge-first and tester-first: establish the concept, mechanism, inputs/actions/outputs, conditions, relationships and representative successful/contrasting behavior; then connect it to what the learner can observe, test, explain or decide. Teach prerequisites before use; do not reduce knowledge to glossary, tips, bank answers or testing-observation scripts.
- Newbie prioritizes technology fundamentals (rough guidance 70–80% knowledge and 20–30% tester application, never a word-count gate); Foundation may emphasize testing methods. Respect approved depth, audience and scope. Do not teach unnecessary developer-specialist detail.
- Choose appropriate progression and learner probes, concrete worked examples at the point of instruction, accurate labeled simplifications, meaningful representations and feedback. Match cognitive load, avoid repetitive formulaic structures, hidden prerequisites and decorative or rigid layout.
- Representation by learning intent: choose and justify the most effective combination of teaching methods for each material knowledge unit, including concise prose alone when sufficient. Follow the [CP instructional design standard](lesson/instructional-design.md#concept-level-instructional-design--representation-by-learning-intent); assess the understanding enabled, not quantity of visuals or interactions.
- Natural Vietnamese, meaningful technical terminology, common misconceptions and transfer to realistic tester situations. See [instructional design](lesson/instructional-design.md) and [lesson gates](lesson/workflow.md#binding-gates-cp-qg0110) for mandatory lesson criteria.
- Assessment tests actual taught objectives, reasoning and transfer, not hidden facts or tricks. Practice begins with observable skill and outcome, not UI; evaluate need for all admitted modules but select none when no internal activity adds value. No artificial media, question-inventory, exercise, length or page-count quota; binding assessment coverage/counts and lesson quality minima still apply.
- Provide appropriate verified external practice or further-reading links when an internal exercise is unsuitable. External links are resources, not verified practice completion. Flag missing suitable resources rather than fabricate them.
- Preserve module structure, required quiz and lesson/module completion, identity, runtime, publication and reference contracts in [Product Engineering](../engineering/README.md). Use [content hierarchy](../engineering/modules/content/content-hierarchy.md) and [assessment](../engineering/modules/quiz/question-bank-assessment.md); do not create a new syllabus, engine, grading, prerequisite or completion policy here. Module scope is the PO-approved blueprint.

## Evidence and independent QA
Use [Verification Loop](../governance/harness/verification-loop.md) for baseline, independent criteria, gate decisions, correction and evidence. Educational QA assesses actual outcomes, not component presence or CI. Technical QA checks actual implementation and render; neither substitutes for the other. Final non-author review and evidence audit are required; no reopening accepted work unless separately authorized.
