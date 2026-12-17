# Question Quality Standard v1.0 — QP-03

<!-- docs-graph -->
```json
{
  "id": "QP-QUALITY",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Follow approved blueprint and QP-R01–08, actual canonical JSON schema and CA-03/06. VI canonical, natural technical language; reviewed optional EN with coherent fallback and same IDs/answer semantics. No new question types, metadata, weights, or rendering contract.

## Question writing
- Choose useful styles: concept identification, concept comparison, scenario-based application, evidence interpretation, misconception detection, Tester perspective. Styles are not stored types; use only SINGLE_CHOICE and MULTIPLE_CHOICE. Do not force scenarios, length or style quotas; direct questions are valid when they serve an objective.
- Stem: clear task, enough context/assumptions, one assessment intent, concise and natural wording. Avoid trick phrasing, unqualified absolutes, double negatives, ambiguity, unnecessary reading burden, external facts or platform behavior not taught. New scenarios must be solvable from CP knowledge and stated data. For multiple choice state select all applicable (or actual supported selection instructions); validate each option independently, no ambiguous correct set.
- Options: plausible, mutually distinguishable, comparable in scope/style, natural length, stable IDs; avoid grammatical clues, obvious irrelevant alternatives, repeated answer position/pattern and longest-answer cue. Distractors represent likely misunderstandings and are definitively incorrect in stated context. Do not rely on answer order, fabricated options, or distractors that are true under unstated conditions. Exact single key or exact multiple set per actual contract; no partial-credit design.
- Explanation: explain why correct, address important misconceptions in distractors, show reasoning or connection to Lesson/application, relevant verified references/lesson links as appropriate. Concise useful feedback; no mandatory paragraph per option or duplicated textbook. No unsupported claims or prerequisites beyond taught scope; flag knowledge gap to CP. Original authoring only, no proprietary exam bank copying.
- Use safe supported Markdown and existing renderer; code/tables/images only when useful and technically supported, no executable MDX/HTML or new components. Verify resource relevance and links. Do not leak answers through stem, pre-submit presentation or client artifact.

Illustration: replace trivial 'RAM does what?' with observed 7.8/8 GB RAM, CPU 15% and slow window switching; ask which conclusion is justified now (RAM near full and further evidence needed, not proof of leak or exclusion of CPU). Other distractors should represent credible but unsupported inferences, not absurd guesses. No obligation to make every item a scenario.

## Refinement and identity
Retain high-quality items; revise weak items or add genuinely needed coverage, explicitly archive redundant/incorrect items only with rationale and coverage checks. Follow actual [technical validation](question-technical-validation.md) and version semantics. No count inflation or blanket rewriting, no new objective under old ID, no history deletion, no semantic change disguised as typo. Produce canonical JSON and compact rationale/coverage mapping outside runtime bank.
