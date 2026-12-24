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

Before seeing producer outputs, AR-06 freezes outcomes, expected mechanisms, misconceptions and probe criteria from approved blueprint, prerequisites and authoritative evidence; compares actual upstream artifacts at CP-03–06.

CP-08 runs in this order:
1. AR-06 independently prepares and locks answer-hidden probes, expected answers, material outcome mapping and criteria before viewing producer outputs. Return the pinned probe packet and separate sealed key to Mít; never delegate.
2. Mít checks provenance and fresh-history capability, then assigns the Fresh-context Learner using only locked probes and the exact rendered lesson (Strict Blind Learner may substitute when verified). Mít records the dispatch/return, not a substantive judgment.
3. The learner explains, traces, compares or applies the taught knowledge to a new concrete situation; cites supporting rendered sections/states and identifies guesses or unstated knowledge. Freeze the unedited response before handoff.
4. Mít returns the response to AR-06, who compares it to the sealed key, performs expert review using verified sources/plan/MDX/Summary/PDF, and issues the independent gate verdict. Retest material gaps with new contexts and answer-hidden probes. This tests teaching sufficiency, not empirical novice learning.

### Blind learner assignment — CP-08 only

A PO-approved exception to the ordinary repository-agent context load and AR-06 profile: a read-only probe participant, not a second expert reviewer, a new AR role or a delegate. Mít retains the full assignment contract in the parent evidence (parent/revision, unique subtask/instance, role family AR-06 / learner probe mode, exact candidate/render and probe IDs, audience, acceptance of supplied input/unedited response, actual capability/model, scope and handoff to Mít). Do not send that envelope or standard/profile to the participant.

Participant payload: full actual learner-facing render (applicable visible/revealed states, no repository links or credentials), answer-hidden probes and neutral response/no-lookup instructions only. State assumed prerequisites in the probes. Do not send role/profile, Quick Guide, AGENTS.md, source, plan, key, prior findings or other lesson context. No write, delegation, tools, lookup or verdict; answer from render, cite locations, flag unsupported knowledge rather than filling gaps.

- **Fresh-context Learner (required baseline):** Mít verifies a new conversation without parent history (e.g. `fork_turns=none` where supported), records actual inputs and forbids external lookup. Runtime may retain tool access or auto-load context; disclose these limits rather than claiming isolation. Check tool/activity trace when observable; record UNKNOWN when unavailable. AR-06 corroborates responses against render, rejects unsupported claims and treats guesses as evidence gaps, not correct answers. Missing tool telemetry alone does not invalidate this mode; agent self-report cannot establish strict isolation.
- **Strict Blind Learner (optional stronger substitute):** also verify runtime-enforced denial of repo/workspace, network, tools/connectors, automatic instructions/skills, memory and inherited context. Without proof do not label a run Strict; use the Fresh-context baseline if eligible.

Observed external lookup, access to source/answers or relevant context contamination invalidates the learner run; discard and rerun with a fresh invocation. If fresh history, exact render/probes, independent response or valid retest cannot be established, mark NOT_RUN/NOT_VERIFIED and block. No new infrastructure required.

Record locked probe/key identities, Mít's dispatch/return, mode, context provenance, observed activity and capability limits, actual model/capability (UNKNOWN if unobservable), exact revision/render, each outcome's unedited response, AR-06 comparison, location, result/reason, gaps, fixes and retest. Check examples, diagram semantics, feedback and transfer; expert checks Summary/PDF and existing/pinned applicable QP/PP alignment without requiring downstream outputs. A material comprehension gap fails even at >=90; missing valid fresh context, render or mandatory evidence is NOT_RUN/NOT_VERIFIED, not PASS. No checklist, producer notes or score substitutes.

## Knowledge Unit review — CP-QG07

Use existing KU references. Check intent, difficulty, storyboard and rationale at CP-03; actual teaching and semantic payload at CP-04; selected static assets and state specifications at CP-05; independently reviewed learning fit versus technical feasibility at CP-06. CP-08 locates material KUs in the full rendered lesson and applies the probes above. Inspect visual meaning, placement, example, feedback and cognitive load; prose may suffice for a simple KU. A missing planned form without reviewed equivalent, overload or material comprehension gap fails despite lesson-level minima. Preserve unaffected KUs; reverify affected dependencies under existing QL, no extra per-KU file, score or agent.

## Test learner experience, not presence

Locate long prose runs, clusters of unfamiliar terms/IDs, hidden essential diagrams, repetitive disclosures and sparse PDF tails; check actual default/revealed states and whole-lesson flow, including mobile. These trigger review, not quotas; report educational impact and evidence, not counts. AR-08 independently checks integrated quality. The first subsequently admitted module records recurrence/prevention, upstream findings and corrected evidence in the existing audit/Execution Report; accepted work is not reopened.
