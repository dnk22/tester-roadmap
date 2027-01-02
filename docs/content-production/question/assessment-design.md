# Assessment Design Standard — QP-01–02

<!-- docs-graph -->
```json
{
  "id": "QP-ASSESSMENT-DESIGN",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Use verified CP knowledge as base (ALIGN-R01–08), actual taught Lesson and approved objectives, not a separate knowledge syllabus. Read [workflow](workflow.md) and CA-03/06. For each lesson identify essential concepts, relationships, misconceptions, safe evidence and application scenarios. Reuse sources and prior assessment items; check any uncertain claim using KG. Report gaps to CP; do not assess untaught material.

## Assessment profile — set in the approved blueprint

QP is a domain-independent educational assessment process. The approved blueprint identifies audience, assessed competence, purpose (learning reinforcement, practical transfer, exam familiarization where relevant), applicable external reference and question styles. Do not invent a certification objective or change the curriculum from QP.

- Newbie: assess entry-level understanding and practical decisions; ISTQB is not a required exam style or syllabus.
- Foundation: for F01–F06 objectives covered by ISTQB CTFL, use the pinned approved syllabus/learning objectives as a reference and original exam-style questions where useful. Do not copy commercial/official question banks or require every item to imitate an exam. F07 emphasizes actual tool use and practical work products rather than forced CTFL format.
- Later domains: choose the assessment profile with PO during blueprint design, based on the domain's actual objectives and relevant standards, if any. Do not inherit CTFL automatically.

Assessment remains self-study, not a certification exam; no exam mode, generator rules, new fields or separate bank implied.

## Cognitive demand (authoring guidance only)
| Level | Purpose |
| --- | --- |
| L0 Remember | Recognize/recall key concepts where useful |
| L1 Understand | Explain, distinguish, classify, compare |
| L2 Apply | Use taught knowledge with realistic conditions |
| L3 Analyze | Interpret evidence, relationships, distinguish observations and hypotheses |
| L4 Evaluate | Judge a conclusion or next action against provided criteria/evidence |

Adapt from Bloom-style cognitive categories; no Create requirement for MVP selected-response questions. Not new DB fields or selection rules. Cognitive level is distinct from difficulty: a straightforward application item can be beginner. Newbie emphasizes understandable basic concepts and practical transfer, with higher demand when objectives warrant; Foundation progressively increases application/analysis where appropriate. Difficulty beginner/intermediate/advanced reflects actual prerequisites, reasoning demand and audience; not text length, obscure trivia, or number of correct options. No fixed ratio or mandatory level per lesson; illustrative 12-item mix 2 recall/4 understand/4 apply/2 analyze only when appropriate. No empirical difficulty claim without learner data.

For approved CTFL v4.0.1 objectives, K1 ≈ L0, K2 ≈ L1, K3 ≈ L2. L3/L4 have no direct CTFL equivalent; use only if an approved practical objective warrants them. Follow the exact [syllabus](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) objective, not an artificial increase in demand. No difficulty or metadata change.

## Blueprint handoff
Record lesson ID, exact verified Lesson/CP revision, objective/concept, source or lesson section, misconception/transfer target, proposed cognitive level/difficulty, question style, intended learner-visible presentation when useful (e.g. data table or log), and existing item IDs/action (retain/refine/replace/archive/add as justified). Record the selected assessment profile and any applicable objective reference once per unit rather than repeating it for every item. Group related entries. Distinguish item quality from bank quality: flag uncovered objectives, redundant paraphrases/repeated reasoning targets, cross-lesson overlap, shared clues between questions and imbalance in actual cognitive demand. Different scenario names do not make repeated reasoning targets distinct; legitimate varied transfer cases can remain. All essential objectives covered proportionately; do not create artificial one-item-per-heading quotas. For a 5-question lesson quiz CA-03 guidance is 10–15 eligible items, not a ceiling; ensure actual configured count and module coverage. Existing larger useful inventory can remain. Lesson/Module/Custom share one bank; preserve current random sampling, default counts 5/10, module coverage and grading. Blueprint does not impose per-attempt cognitive quotas or a new engine. Review design before authoring; concise matrix may include Knowledge & Assessment Brief. Use existing internal evidence; no mandatory additional research files.

Example: CPU/RAM/storage roles → understand/compare; read 6/8 GB → apply; slowness with observed resource use → analyze; choose justified next observation → evaluate only if taught. New cases supply necessary conditions/data and need no external knowledge.

Illustrative blueprint row (not a new artifact/schema): HTTP response interpretation | taught section: response status | distinguish observed rejection from inferred cause | L2 / beginner | scenario with status and request context | REFINE existing item if distractors reveal the key. A direct recognition question may be equally valid for a different objective.
