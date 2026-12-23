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

Apply EDU-01–11 against the approved Blueprint, reviewed plan, verified knowledge, actual MDX and Summary/PDF. Review from the intended learner's perspective, not the author's familiarity. For every lesson, test whether the actual material enables the material approved outcomes: can the learner explain the concept/purpose, trace the mechanism or relationships, distinguish commonly confused concepts and interpret a representative example or realistic application using only the taught knowledge and stated prerequisites? Use short concrete outcome probes appropriate to the lesson, not a new quiz bank or a mandated probe count. Evidence should identify the actual section/example/visual/PDF page or precise source location that supports the answer; note an unresolved gap when the reviewer cannot answer without external expertise or undocumented assumptions. Correct materially superficial explanations, missing prerequisites/relationships, misleading statements, inadequate examples or omitted necessary representations before approval. A term mentioned, a short definition, complete outer structure or passing build is not evidence that the outcome was taught.

Check cross-lesson progression, meaningful transfer, consistency of industry terms and repetitive caveats (PED-01–04, CP-R12/13). Verify scoped representation and active-learning minima, and what each representation lets a novice reconstruct; judge semantic usefulness, not amount of media. Read the actual standalone Summary and PDF content for recall sufficiency and consistency (CP-04): key mechanisms/relationships/conditions and representative artifacts must survive summarization; no page quota. Technical PDF generation and rendering are separately verified at CP-09. Use verified sources for material accuracy checks and report limits honestly.

Reuse existing CP-08 and parent verification evidence: per lesson record the outcome or material finding, exact evidence location/observed deficiency, severity and corrective action, result on the corrected candidate, and remaining limits. A compact outcome-to-evidence mapping is sufficient; no new mandatory file, score threshold or fixed number of checks. Report actual independence; self-review cannot substitute for independent review. Mít checks provenance and completeness; AR-08 independently checks actual cross-lesson quality before handoff; unresolved material educational findings fail the existing gate, regardless of CI or rubric score. If knowledge changes materially, flag affected QP/PP for existing impact review without automatically editing or expanding their scope; respect any expressly excluded workstream and escalate if deferred alignment blocks acceptance.

## Review rubric (default QL weights; not an automated score)
Accuracy 20%, depth 20%, natural learning flow 20%, concise standalone recall/readability 15%, examples and transfer 10%, semantic component selection 10%, references 5%. QL requires at least 90 per lesson as a supplemental gate; a high score cannot waive any hard gate, incorrect knowledge, missing mandatory envelope or unresolved material finding. Do not grade page count, heading count, visual count or uniformity. Evidence and concrete findings are required.

## Applicable standards

Read the actual Summary and MDX against [instructional design](instructional-design.md), [research](knowledge-research.md), [summary and references](knowledge-summary.md), [presentation](presentation.md), and [CA-08](../../engineering/modules/content/validation-acceptance.md). CP-08 handoff and independence requirements remain in the workflow.

## Stage quality loop

For new admissions and expressly authorized future refinements under [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict): The existing CP-08 rubric is the default weighted actual-lesson profile; QL mandatory 90 threshold and zero material findings apply per lesson. Independently check upstream research/design/content and actual integrated MDX/Summary/generated PDF content against frozen independent expectations, not producer reports. This supersedes guidance-only/when-supported wording for QL scope; CP-09 actual PDF/browser checks remain.

## Independent learner evidence — CP-QG07 at CP-03/04/05/06/08

Before producer output is visible, the non-author reviewer freezes independently derived outcomes, expected mechanisms, misconceptions and probe criteria from approved blueprint, audience/prerequisites and authoritative evidence. At CP-03–06 compare the actual plan, teaching draft, presentation and feasibility evidence to that baseline. At CP-08 take the probes as a novice without producer-supplied answers; check examples, diagram semantics, live feedback, transfer and the alignment of generated Summary/PDF and existing or pinned applicable QP/PP on this [CP handoff](workflow.md#execution-and-handoffs), without requiring not-yet-produced downstream artifacts or expanding scope.

For each material outcome record the exact candidate section, figure, interaction or PDF page, what a novice can explain/observe/do, actual result and reason. Record author/reviewer contexts, assignments, actual model/capability (UNKNOWN if unobservable), revision, findings, fixes and retests. Close applicable located diagnostics with independent evidence. Checklist/score alone, copied producer notes or unsupported PASS do not count. Missing or stale mandatory evidence is NOT_RUN/NOT_VERIFIED as appropriate and blocks progression.

## Knowledge Unit review — CP-QG07

Use the reviewed KU references in the existing evidence, not a separate checklist/file or score per unit. At CP-03 verify each teaching intent, comprehension difficulty, planned representation(s) and rationale against independently frozen learner expectations. At CP-04 check actual teaching and semantic payload; at CP-05 inspect the actual selected static assets and representation/state specifications; at CP-06 check learning fit of the documented component decision separately from AR-07 feasibility. At CP-08 locate each KU in the actual full lesson, compare to the reviewed teaching plan, and use the relevant novice probe(s) to test what the learner can reconstruct. Inspect visual semantics, placement, concrete examples, actual feedback, cognitive load and whether formats complement rather than duplicate each other. Text alone may be the best choice for a simple KU; no compulsory image, example or interaction per KU. Fail a material comprehension gap, missing planned representation without reviewed equivalent, or unnecessary overload even when the lesson-level minima are met and aggregate score exceeds 90. Assess whole-lesson progression and standalone Summary/PDF in addition to individual units.

Record material findings against the specific KU, evidence location/observed vs expected, upstream owner, correction and independent retest in the existing QL checkpoint. Preserve unaffected KUs; reassess actual affected dependencies and required exact-candidate gates. No per-KU agent or separate loop required.

## Test learner experience, not presence

For each material outcome, check whether the actual learner can reconstruct the mechanism or comparison, use the worked example and reason from feedback without outside knowledge. At upstream review and CP-08 inspect long reading sequences, cognitive load from unfamiliar terms/IDs, whether essential teaching representations are visible by default, whether each chosen interaction adds useful reasoning/feedback instead of merely revealing more prose, and whether Summary/PDF supports independent recall. Look across the module for mechanical reuse of the same pattern when it impairs learning; variety is not itself a quality metric. Use actual default and revealed render evidence, not only inventories, counters or producer plans. Record specific lesson/section/state/PDF page, observed educational impact, evidence, severity, responsible upstream role and independent retest or justified non-material disposition in existing review evidence.

AR-08 independently checks the actual integrated module against these criteria and the frozen baseline. The first subsequently admitted module records recurrence/prevention of reading density, repetitive disclosure patterns, hidden essential teaching figures and sparse PDF tails, upstream findings and corrected evidence in the existing audit/Execution Report. Keep QL >=90 per lesson and all applicable hard gates; no averaging away a material finding, no automated pedagogical grade, no numeric density/variety quota or substitution of Mít/PO for qualified independent review.
