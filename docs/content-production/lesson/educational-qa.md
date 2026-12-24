# Lesson Educational QA — CP-08

<!-- docs-graph -->
```json
{
  "id": "CP-EDUCATIONAL-QA",
  "kind": "standard"
}
```
<!-- /docs-graph -->


## Standing rule

- CP-R10 Educational QA mandatory and distinct from Technical/Visual QA. Verify accuracy, depth, prerequisites, narrative, examples, transfer, standalone readability, terminology and Summary–MDX consistency, with evidence and actual independent non-author review. If unavailable record NOT_RUN and stop dependent work; self-review cannot substitute.

## Educational QA
- EDU-01 audience-level suitability; EDU-02 natural pedagogical prose; EDU-03 prerequisites introduced before use; EDU-04 appropriate explanation/visualization of mechanisms; EDU-05 examples that enable understanding and transfer; EDU-06 no needless repetitive caveats; EDU-07 curated references; EDU-08 accurate, sparse useful inline references (optional, not a count gate); EDU-09 concise standalone recall aid consistent with MDX; EDU-10 coherent terminology/difficulty across the chapter. Review actual learner-facing content and report concrete findings, not numeric proxies. Reassess estimatedMinutes where appropriate without altering semantic version.

- EDU-11 — Tester-first Knowledge (CP-R13). For each material concept, verify that its tester purpose, realistic situation, feasible observation/check and audience-appropriate depth are clear in the actual lesson, not merely claimed in the plan. Check that tester examples use realistic test environment/data/access where applicable, tools illustrate an observable mechanism without becoming developer training, and observations are not presented as proven root causes. Retain the technical foundations and PED-02. Review actual Summary/MDX and affected QP/PP alignment, with concrete locations and corrective evidence. A missing useful example, unexplained tool step, inappropriate developer-only detail or hidden prerequisite is a finding to fix if material; no extra media or heading quotas beyond the scoped hard gates.

## Outcome-based review

AR-06 checks EDU-01–11, approved Blueprint, reviewed plan, verified sources, actual MDX and standalone Summary/PDF. Check technical accuracy, prerequisites, mechanisms, examples, terminology, meaningful representations, real feedback, transfer and cross-lesson progression. Apply [independent learner evidence](#independent-learner-evidence--cp-qg07-at-cp-0304050608), not component counts. Summary/PDF must preserve key mechanisms, conditions and representative artifacts for recall; CP-09 independently verifies generation/render.

Reuse existing evidence: material outcome, exact location and observed deficiency, severity, upstream owner, correction, independent retest and limitations. Mít checks provenance; AR-08 checks integrated cross-lesson quality. Material findings block regardless of CI or score. Flag materially affected QP/PP for scoped impact review, not automatic edits; escalate alignment conflicts.

## Review rubric (default QL weights; not an automated score)

Comprehension and learning flow 25%, accuracy and source fidelity 20%, representation effectiveness 20%, depth 15%, examples and transfer 10%, standalone Summary/PDF 10%. QL >=90 per lesson is supplemental: all applicable hard gates, source/mandatory envelope checks and zero unresolved material findings remain. No automated grade or count-based scoring; cite evidence for each dimension.

## Applicable standards

Read the actual Summary and MDX against [instructional design](instructional-design.md), [research](knowledge-research.md), [summary and references](knowledge-summary.md), [presentation](presentation.md), and [CA-08](../../engineering/modules/content/validation-acceptance.md). CP-08 handoff and independence requirements remain in the workflow.

## Stage quality loop

For new admissions and expressly authorized future refinements under [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict): The existing CP-08 rubric is the default weighted actual-lesson profile; QL mandatory 90 threshold and zero material findings apply per lesson. Independently check upstream research/design/content and actual integrated MDX/Summary/generated PDF content against frozen independent expectations, not producer reports. This supersedes guidance-only/when-supported wording for QL scope; CP-09 actual PDF/browser checks remain.

## Independent learner evidence — CP-QG07 at CP-03/04/05/06/08

AR-06 independently freezes material outcomes, expected mechanisms, prerequisites, misconceptions, concrete probes and answer criteria before viewing producer outputs; compares actual upstream artifacts at CP-03–06. Mít coordinates and checks provenance; substantive judgment remains with AR-06.

CP-08:
1. AR-06 tests teaching sufficiency in the full exact learner-facing render, including relevant revealed states: for each frozen outcome, explain, trace, compare or apply it to a different concrete situation. Locate the taught premise and support for the answer; distinguish assumptions explicitly stated as prior knowledge from missing teaching. Do not use expert knowledge or producer notes to fill a gap.
2. Separately verify factual accuracy against approved sources, actual MDX, standalone Summary/PDF and existing/pinned applicable QP/PP alignment. Check short plain-language labels, visual meaning, non-repeated prose, first-use explanations of standard terms and small answerable exercise prompts with feedback.
3. Record reviewer independence/context, probe criteria and mapping, exact render/revision, actual answer-support locations, verdict/reason, gaps, corrections and retest. A material comprehension gap fails even at >=90. Absent independent review/render or bound evidence is NOT_RUN/NOT_VERIFIED, not PASS. This is expert assessment of teaching sufficiency, not empirical novice learning.

### Blind learner assignment — CP-08 only

Separate Fresh-context Learner and Strict Blind Learner runs are temporarily suspended, including `fork_turns=none` dispatch/retries; neither is a mandatory gate or a substitute for AR-06. Preserve previous NOT_RUN/NOT_VERIFIED and contaminated results as historical evidence; never relabel them PASS. Reintroduction requires PO-approved scope and a verified method. The ordinary AR-06 route and independent CP-QG07/08 evidence remain mandatory.

## Knowledge Unit review — CP-QG07

Use existing KU references. Check intent, difficulty, storyboard and rationale at CP-03; actual teaching and semantic payload at CP-04; selected static assets and state specifications at CP-05; independently reviewed learning fit versus technical feasibility at CP-06. CP-08 locates material KUs in the full rendered lesson and applies the probes above. Inspect visual meaning, placement, example, feedback and cognitive load; prose may suffice for a simple KU. A missing planned form without reviewed equivalent, overload or material comprehension gap fails despite lesson-level minima. Preserve unaffected KUs; reverify affected dependencies under existing QL, no extra per-KU file, score or agent.

## Test learner experience, not presence

Locate long prose runs, clusters of unfamiliar terms/IDs, hidden essential diagrams, repetitive disclosures and sparse PDF tails; check actual default/revealed states and whole-lesson flow, including mobile. These trigger review, not quotas; report educational impact and evidence, not counts. AR-08 independently checks integrated quality. The first subsequently admitted module records recurrence/prevention, upstream findings and corrected evidence in the existing audit/Execution Report; accepted work is not reopened.
