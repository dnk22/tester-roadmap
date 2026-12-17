# N01-LESSON-01-QUIZ — Approved Question Bank refinement v1.0

PO approved 2026-12-15 ICT following review of the 12 existing questions and six proposed questions, aligned with [Lesson 01 Summary v2](../../../../website/src/content/summaries/newbie/n01/computers-hardware-software.vi.md). ChatGPT prepares the scoped source PR `content/n01-lesson-01-quiz` into dev independently of Mít's active N01-LESSON-01-REFINEMENT. The exact reviewed wording, options, correct sets, explanations and references are in [the canonical bank JSON](../../../../question-bank/newbie/n01/01-computers-hardware-software.json) on this candidate. No duplicate authoring bank. No change to Mít's implementation claim.

| Questions | Disposition |
| --- | --- |
| Q01–Q04, Q12 | Unchanged v1 |
| Q05, Q07, Q10, Q11 | Refine realistic distractors and wording; same objective; v2 |
| Q06 | Broaden component roles in a word-processing example; retain hardware/software classification objective; v2 |
| Q08 | Retain existing data-transfer objective and ID, replace camera example with text-document transfer and improve distractors; v2. Do not repurpose ID for a new objective. |
| Q09 | Broaden software classification to system/application; v2 |
| Q13–Q18 | Six new approved questions, v1, stable new IDs |

All 18 questions remain beginner, VI canonical, four options, internal Lesson 01 reference and explicit correct set/explanation. 13 single-choice and five multiple-choice; multiple-choice stems use the current convention “Chọn tất cả” with two correct IDs. Seven materially revised questions use v2 even where correct option IDs remain stable; preserve existing attempt snapshots and historical grades. New question IDs start at Q13. The five other N01 lesson banks remain unchanged at 12 each: total N01 78 questions, six lessons, seven assessments, one practice. Maintain 5-question Lesson Quiz, 10-question Module Quiz, coverage rules, equal-weight exact-set grading, 50% pass and existing Custom Quiz. No assessment version change: expanded questions within the same approved scope, not a changed assessment contract/membership. No new engine or sampling rule.

## Integration and publication gate

Source candidate is approved for review, not an authorization for hosted write. Keep Quiz PR separate from Lesson PR; do not merge/publish the new knowledge bank ahead of Lesson 01 v2 acceptance. Reconcile both exact candidates and CI, verify release manifest/digest and current DEV baseline. Coordinate compatible FE and registry/bank transition under CA-06/CA-07, Module Delivery Workflow v1.1 and existing publication controls. Incremental reviewed changes: seven question UPDATEs and six INSERTs when baseline is the original 12 v1; confirm dry-run actual state, do not assume baseline. Never reset data, regrade history, bypass guards or publish independently of matching lesson knowledge. Pending stale Guest assignments follow existing explicit restart rule; Account snapshots retain original grading. No changes to Practice, other lessons, user data, schema, engine or main/PROD. No automatic hosted import, no new execution task for Mít in this PR.

Updated source bank tests and offline planning fixture to assert actual new counts, IDs, versions and question types. Run existing frozen install, check/format/test/content validation/build and offline publication plan; exact CI and later real Hosted DEV acceptance remain required. Do not claim unrun tests passed.
