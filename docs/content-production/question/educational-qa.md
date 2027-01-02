# Question Educational QA — QP-04

<!-- docs-graph -->
```json
{
  "id": "QP-EDUCATIONAL-QA",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Independent AR-06 non-author gate. Read the pinned CP Lesson/objectives, blueprint and [Question Quality](question-authoring.md). For solving, initially receive only the answer-hidden candidate and allowed sources; receive the authored key, explanations and full bank after locking the independent baseline. For new/revised items, solve from stem/options before viewing the authored key/explanation, freeze independent expected reasoning, then compare exact expected answers; verify disputed material claims with KG and approved sources. Review every new/revised item and retained items when full-bank audit required, then overall coverage/duplicates. A score alone cannot accept material issues.

| ID | Review criterion |
| --- | --- |
| QED-01 | Factual accuracy and conditions, independently verified where needed |
| QED-02 | Traceable alignment to approved learning objective |
| QED-03 | Solvable using taught knowledge and supplied data; no hidden prerequisites |
| QED-04 | Clear unambiguous stem, complete conditions and selection instructions; purposeful learner-visible organization and usable actual render, not a length preference |
| QED-05 | One definitive single key or exact multiple correct set; no alternative valid answer |
| QED-06 | Plausible distractors reflect misunderstandings; no giveaways from wording, formatting, order, other items or answer length alone |
| QED-07 | Explanation teaches reasoning, calculation where relevant and important misconceptions in a supportive voice |
| QED-08 | Cognitive demand as intended; authentic transfer rather than wording alone |
| QED-09 | Difficulty appropriate for target audience and actual demand |
| QED-10 | Bank-level essential objective coverage, appropriate variety/demand, no redundant paraphrases, cross-item key leakage or systematic answer-position patterns |
| QED-11 | Natural VI/technical terms; equivalent current-version EN if present, with exact scenario-bound literals preserved |
| QED-12 | Credible realistic context, verified relevant references, no unsupported evidence or plagiarism |

Findings: question ID, lesson revision, QED criterion, severity/impact, observed vs expected, supporting section/source/reasoning, proposed correction, owner and retest status. Wrong/ambiguous key, material factual error, unlearned required knowledge, harmful unsupported inference or missing required coverage block affected acceptance; fix and independently retest. Other findings triage with evidence; report unresolved risk and limits. If non-author reviewer unavailable, report NOT_RUN and request PO resolution; no false independent PASS. Compact reviewed ID coverage and findings/resolution report enough; no mandatory exhaustive essay for every passing item. Mít checks evidence provenance and completeness, AR-08 integrated review and PO acceptance remain.


Use the [OPT-03 sanitized answer-hidden review bundle](../../governance/harness/verification-loop.md#opt-03--sanitized-answer-hidden-review-bundle); preserve the workflow-specific locked baseline, independent review and actual limitations. This is not proof of strict runtime isolation. The protected bundle producer must allowlist only the learner-visible fields needed for solving (question ID, type, content and stable option IDs/content in the selected locale, plus specifically justified safe visible resources); omit entire key/explanation/reference/translation metadata and any nested answer-bearing fields. Verify bundle delivery, exact candidate/ID/hash binding and leak controls; keep expected authored keys in a separate protected baseline. Never give the solving reviewer both packets before locking. If a safe resource or locale cannot be projected, report the limitation and resolve it rather than silently deleting required data. The mandatory existing OPT-03 answer-hidden solve is unchanged; a future CLI can automate projection, not assert runtime isolation.

## Existing rubric in practice

Apply the QP-03/04 profile in [workflow](workflow.md#default-stage-scoring-profiles) with QED evidence; no new sub-scores, gates or role. Ask: can an independent learner/reviewer identify what to decide, get all needed conditions, solve without clues, distinguish credible alternatives and understand the post-answer reasoning? Does the bank cover all essential objectives with genuine variation? For complex presentation inspect the rendered item, not JSON alone; record viewport/locale and actual readability. A long well-structured item must not be penalized for length. The existing material-defect blockers and independent retest govern the decision regardless of score.

## Stage quality loop

For new admissions and expressly authorized future refinements under [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict): Independent AR-06 reviews QP-01/02 outputs before dependent stages and solves every new/revised item without authored keys/explanations first, freezes expected answers and reasoning, then compares actual explanations, distractors and sources. Record item coverage and material findings.
