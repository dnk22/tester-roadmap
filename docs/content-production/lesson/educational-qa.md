# Lesson Educational QA — CP-08

<!-- docs-graph -->
```json
{
  "id": "CP-EDUCATIONAL-QA",
  "kind": "standard"
}
```
<!-- /docs-graph -->



For the new-policy pilot, use the [OPT-03 sanitized answer-hidden review bundle](../../governance/harness/verification-loop.md#opt-03--sanitized-answer-hidden-review-bundle); preserve the workflow-specific locked baseline, independent review and actual limitations. This is not proof of strict runtime isolation.

## Standing rule

- CP-R10 Educational QA mandatory and distinct from Technical/Visual QA. Verify accuracy, depth, prerequisites, narrative, examples, transfer, standalone readability, terminology and Summary–MDX consistency, with evidence and actual independent non-author review. If unavailable record NOT_RUN and stop dependent work; self-review cannot substitute.

## Educational QA
- EDU-01 audience-level suitability; EDU-02 natural pedagogical prose and explicit learner-facing meaning (LANG-01/04); EDU-03 prerequisites introduced before use; EDU-04 appropriate explanation/visualization of mechanisms; EDU-05 examples that enable understanding and transfer; EDU-06 no needless repetitive caveats or cross-lesson duplicated explanations (LANG-04/06), with necessary independent context retained; EDU-07 curated references; EDU-08 accurate, sparse useful inline references (optional, not a count gate); EDU-09 concise standalone recall aid consistent with MDX; EDU-10 coherent professional terminology, explanatory Vietnamese glosses and difficulty across the chapter (LANG-03/06). Review actual learner-facing content and report concrete findings, not numeric proxies. Reassess estimatedMinutes where appropriate without altering semantic version.

- EDU-11 — Tester-first Knowledge (CP-R13). For each material concept, verify that its tester purpose, realistic situation, feasible observation/check and audience-appropriate depth are clear in the actual lesson, not merely claimed in the plan. Check that tester examples use realistic test environment/data/access where applicable, tools illustrate an observable mechanism without becoming developer training, and observations are not presented as proven root causes. Retain the technical foundations and PED-02. Review actual Summary/MDX and affected QP/PP alignment, with concrete locations and corrective evidence. A missing useful example, unexplained tool step, inappropriate developer-only detail or hidden prerequisite is a finding to fix if material; no extra media or heading quotas beyond the scoped hard gates.

## Outcome-based review

AR-06 checks EDU-01–11, approved Blueprint, reviewed plan, verified sources, actual MDX and standalone Summary/PDF. Check technical accuracy, prerequisites, mechanisms, examples, terminology, meaningful representations, real feedback, transfer and cross-lesson progression. Apply [independent learner evidence](#independent-learner-evidence--cp-qg07-at-cp-0304050608), not component counts. Summary/PDF must preserve key mechanisms, conditions and representative artifacts for recall; CP-09 independently verifies generation/render.

Reuse existing evidence: material outcome, exact location and observed deficiency, severity, upstream owner, correction, independent retest and limitations. Mít checks provenance; AR-08 checks integrated cross-lesson quality. Material findings block regardless of CI or score. Flag materially affected QP/PP for scoped impact review, not automatic edits; escalate alignment conflicts.

<a id="language-and-meaning-review--edu-0210"></a>

## Language and meaning review — EDU-02/06/10

Apply the [shared consolidated LANG standard](../shared-authoring-standards.md#learner-facing-voice-and-meaning) in existing CP-04 and CP-08 independent review; AR-08 checks integrated consistency. Read actual MDX, Overview, Summary/PDF, text/captions of visual and interactive states including incorrect-choice feedback, not only producer intent. For affected QP/PP, verify stems, responses, explanation and task guidance through the existing respective independent and integrated reviews.

- Ask whether the intended novice can accurately paraphrase the sentence, identify what is being compared or asked, and act/interpret feedback from what is actually visible. Do not supply omitted context from reviewer expertise. Check referents, natural sentence connection/rhythm (including strings of disconnected short sentences), natural "bạn" teaching voice, register appropriate to lesson component, hidden prerequisites, unnecessary identifiers, jargon clusters and literal/invented translations. Examine Takeaways for recall value rather than repeated commands or warnings (PED-04). Correct language that obscures the meaning even if the underlying technical fact is true.
- Check actual terminology against pinned [Learning Vocabulary](../vocabulary/README.md) and reviewed taught source. Read the affected lesson on its own and the chapter in sequence: identify repeated generic qualifications, inconsistent canonical spelling/case, redundant adjacent parenthetical glosses and missing independent context, and verify first-use glosses, contextual caveats/conditions and answer-hidden integrity. Apply LANG-06 distinctions: material ambiguity/misleading content or comprehension obstruction blocks the existing gate; located flow/readability issues get targeted correction; equally clear stylistic alternatives are nonblocking. Record specific locations and learner impact rather than counts, stylistic preference or a separate language score. LANG owns the editorial criteria; EDU records evidence, not a second vocabulary or rewrite quota.
- For material findings identify exact location/quote, what a novice may misunderstand, corrected wording or editorial direction, and independent recheck of the actual changed context. Reuse existing reviewer finding/evidence; no new checklist file, score, gate or learner role. Material unresolved ambiguity or comprehension obstruction fails the existing gate regardless of score; minor stylistic alternatives alone do not fail. Fresh-context Learner prompts may identify unclear words and explain meaning in own words within locked outcome probes, without changing independence, verdict authority or answer-hidden rules.

## Review rubric (default QL weights; not an automated score)

Comprehension and learning flow 25%, accuracy and source fidelity 20%, representation effectiveness 20%, depth 15%, examples and transfer 10%, standalone Summary/PDF 10%. QL quality target and independent verdict per lesson are supplemental: all applicable hard gates, source/mandatory envelope checks and zero unresolved material findings remain. No automated grade or count-based scoring; cite evidence for each dimension.

## Applicable standards

Read the actual Summary and MDX against [instructional design](instructional-design.md), [research](knowledge-research.md), [summary and references](knowledge-summary.md), [presentation](presentation.md), and [CA-08](../../engineering/modules/content/validation-acceptance.md). CP-08 handoff and independence requirements remain in the workflow.

## Stage quality loop

For new admissions and expressly authorized future refinements under [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict): The existing CP-08 rubric is the default weighted actual-lesson profile; QL OPT-06 quality target/independent adjudication and zero material findings apply per lesson; pre-pilot pinned threshold remains binding. Independently check upstream research/design/content and actual integrated MDX/Summary/generated PDF content against pinned approved expectations and authoritative evidence, not producer reports. This supersedes guidance-only/when-supported wording for QL scope; CP-09 actual PDF/browser checks remain.

## Independent learner evidence — CP-QG07 at CP-03/04/05/06/08

At CP-03–06, AR-06 independently checks actual artifacts against approved curriculum/criteria and authoritative knowledge under QL. Expert familiarity with the candidate does not itself invalidate review; non-authorship and concrete evidence remain mandatory. At CP-08, pin outcome probes and expected criteria using approved outcomes, prerequisites and misconceptions; record exact candidate and source.

CP-08:
1. AR-06 chooses whether an optional Fresh-context Learner diagnostic adds value. If selected, lock answer-hidden probes/key before Mít launches the separate participant and returns the unedited response; otherwise record NOT_SELECTED or NOT_RUN with a concise reason. No routine quota or repeated unavailable-runtime attempts.
2. Regardless of diagnostic selection, AR-06 independently locates the taught support for each explanation, trace, comparison and transfer answer in the full exact render, including relevant revealed states. Do not fill missing teaching with expert knowledge or producer notes. Record unstated prerequisites.
3. Separately verify accuracy against approved sources, MDX, standalone Summary/PDF and applicable pinned QP/PP alignment. Check plain language, first-use terms, spatial meaning, non-repeated prose and small prompts with feedback. Record independent reviewer, probe mapping, exact render/revision, answer-support locations, verdict, corrections and retest. Material gaps or absent independent expert/render evidence block even at >=90. This is teaching-sufficiency evidence, not empirical novice learning.

### Blind learner assignment — CP-08 only

If selected, Mít actually launches a separate Fresh-context Learner with `fork_turns=none`, never simulates answers. Scoped AR-06/bootstrap exception: read-only participant, not reviewer/delegate. Record assignment ID, model/capability, candidate/render, probe IDs, inputs and unedited return. Send only full render (relevant states), answer-hidden probes, prerequisites and neutral no-lookup instructions, no repo links/key/AGENTS.md/guide/source/prior findings. Instruct no tools, lookup, write, delegation or verdict; cite visible support, flag guesses/gaps.

Strict isolation (tools, memory, repo, automatic context) is suspended. Fresh history is not isolation. Record observed/UNKNOWN limits and reject externally sourced/contaminated learner evidence as NOT_VERIFIED; preserve prior results. If unavailable, NOT_RUN; no mandatory retry or escalation solely for the optional diagnostic. Contamination invalidates diagnostic evidence, not independently established CP-08 expert evidence. UNKNOWN isolation is not itself proven contamination. Never claim learner PASS. Valid material learner gaps require correction/retest. Reintroduce strict isolation only with PO approval and verified capability.

## Knowledge Unit review — CP-QG07

Use existing KU references. Check intent, difficulty, storyboard and rationale at CP-03; actual teaching and semantic payload at CP-04; selected static assets and state specifications at CP-05; independently reviewed learning fit versus technical feasibility at CP-06. CP-08 locates material KUs in the full rendered lesson and applies the probes above. Inspect visual meaning, placement, example, feedback and cognitive load; prose may suffice for a simple KU. A missing planned form without reviewed equivalent, overload or material comprehension gap fails despite lesson-level minima. Preserve unaffected KUs; reverify affected dependencies under existing QL, no extra per-KU file, score or agent.

## Test learner experience, not presence

Locate long prose runs, clusters of unfamiliar terms/IDs, hidden essential diagrams, repetitive disclosures and sparse PDF tails; check actual default/revealed states and whole-lesson flow, including mobile. These trigger review, not quotas; report educational impact and evidence, not counts. AR-08 independently checks integrated quality. The first subsequently admitted module records recurrence/prevention, upstream findings and corrected evidence in the existing audit/Execution Report; accepted work is not reopened.

## CP-08 — Educational QA (AR-06)

AR-06 pins outcome criteria and independently tests teaching sufficiency on exact render; optional learner diagnostic follows the assignment above. AR-06 checks sources, MDX, Summary/PDF and issues the verdict under [Educational QA](educational-qa.md). No AR-06 delegation or Mít substantive review. Missing independent expert evidence blocks progression.
