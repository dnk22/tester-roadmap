# Evidence-based Verification Loop

<!-- docs-graph -->
```json
{
  "id": "VERIFICATION-LOOP",
  "kind": "standard",
  "authority": [
    "DEV-WORKFLOW",
    "MA-PROTOCOL",
    "ES-RULES"
  ],
  "related": [
    "DOC-GRAPH"
  ],
  "capabilities": [
    {"id": "CAP-EDUCATIONAL-VERIFY", "name": "Independent knowledge and learning verification", "requires": [], "input": "Pinned curriculum/criteria and actual candidate", "output": "Independent evidence, findings and gate decision", "gate": "QL and applicable workflow gates; no author or upstream producer as reviewer", "actors": ["AR-06"], "feedbackTo": ["CAP-CORRECTION-LOOP"], "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-TECHNICAL-VERIFY", "name": "Independent technical and visual verification", "requires": [], "input": "Exact candidate, contract and actual tests/render", "output": "Independent evidence, findings and gate decision", "gate": "VL, QL and actual applicable technical checks", "actors": ["AR-07"], "supportedBy": ["SKILL-TESTERLAB-BROWSER-QA"], "feedbackTo": ["CAP-CORRECTION-LOOP"], "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-CORRECTION-LOOP", "name": "Scoped correction and re-verification", "requires": [], "input": "Observed finding, approved scope and prior evidence", "output": "Corrected candidate or explicit blocker", "gate": "VL/QL applicable retry, independence and stall rules", "actors": ["MIT", "AR-01", "AR-02", "AR-03", "AR-04", "AR-05"], "standards": ["MA-PROTOCOL"], "conditional": [{"id": "CAP-EDUCATIONAL-VERIFY", "when": "Educational/knowledge finding or gate applicable"}, {"id": "CAP-TECHNICAL-VERIFY", "when": "Technical/visual finding or gate applicable"}], "coordinatedBy": "CAP-ORCHESTRATE"}
  ]
}
```
<!-- /docs-graph -->

Applies to admitted work at next safe checkpoint, not retroactive rework. No new task, worker, scheduler, approval, model, CI waiver or hosted authority.

## VL-R01–10

| Rule | Requirement |
| --- | --- |
| VL-R01 | Define goal, approved scope/revision, acceptance criteria, actual input, output, affected resources, gates and evidence before executing. |
| VL-R02 | Execute a bounded change, verify actual result against the contract, classify feedback and fix only within scope. |
| VL-R03 | PASS requires observed evidence at exact input/output/candidate, appropriate environment and verifier; NOT_RUN, unknown, stale and pending are not PASS. |
| VL-R04 | Freeze valid outputs; reverify affected nodes and all required exact-candidate gates; never restart unrelated work solely because HEAD changed. |
| VL-R05 | Independent non-author gates remain mandatory where required; author self-check cannot substitute. |
| VL-R06 | Retry only with a changed hypothesis, corrective diff, recovered prerequisite or verified transient resolution. No repeated identical failures. |
| VL-R07 | Before repeating, compare failure signature, attempted correction and objective progress. Two consecutive attempts with equivalent failure and no new evidence trigger stall review; stop that path unless a materially different safe approach is justified. |
| VL-R08 | Bound effort by existing time/model/cost/capability and scope. Pause at safe checkpoint; escalate material decisions, unavailable mandatory capabilities or unresolved blockers once per distinct condition. |
| VL-R09 | Reconcile ambiguous remote writes, claims, apply/merge/deploy results before retry; never blindly repeat a mutation. |
| VL-R10 | Persist meaningful evidence and next action in existing task record/branch, including the mandatory [Execution Report gate](execution-audit.md#execution-report-gate); terminal status and approval follow ES rules and actual authority. |

## Loop contract

1. **Prepare:** resolve HE-04 context, admitted objective, exact approved inputs, affected tests and independent gates. Select the smallest meaningful checkpoint; record what success means.
2. **Execute:** make scoped changes, preserve shared contracts and isolated writers. Record candidate and meaningful output.
3. **Verify:** run applicable checks, inspect actual results, compare expected/observed, include commands, exit/result, environment and candidate. Check evidence provenance and independent review.
4. **Classify:** PASS = all applicable local checkpoint gates proved; RETRY = bounded failure with justified next experiment; WAIT = external CI/PO/worker or scheduled dependency with no actionable change; BLOCKED = missing required authority/capability or exhausted safe path. These are checkpoint decisions, not new lifecycle statuses.
5. **Feedback/fix:** distinguish implementation defect, test defect, requirement gap, environmental failure, external wait. Do not change tests to conceal defects or expand scope. Check affected downstream outputs; preserve unaffected evidence.
6. **Exit/resume:** if checkpoint PASS, move only to eligible next work. Before parent handoff require Execution Report independent audit PASS; then keep IN_REVIEW until actual acceptance/integration gates. For WAIT, record trigger/next action once and reconcile on existing intake, not busy-loop. BLOCKED follows current lifecycle and PO rules. No arbitrary retry quota for distinct useful progress; no infinite retry or repeated notification.

## Evidence and stall handling

Under MA-01, substantive execution of this loop (including tests, investigation, fixes and final review) is delegated by Mít to qualified children; Mít controls checkpoints, mechanical validation dispatch, Git and evidence only. Use existing ES task record, branch checkpoint or compact review evidence. For a meaningful failed attempt record checkpoint, input/output revision, command/observation, failure signature (normalized error + failing gate + relevant input), hypothesis, actual change and next action. When unchanged, do not create extra commits/logs. A successful retry records new evidence, not deletion of old failure evidence. Timebox within existing authorization; stop early if no feasible progress or unsafe operation. Do not infer model/tool capability or claim exact tokens if runtime does not expose them.

On candidate change, assess semantic/contract/test/runtime impact explicitly. A prior PASS can be retained only if its input/output and applicability still hold; record reason. New required exact-candidate CI/review remains required even for documentation-only changes. QA-PATROL uses its own observation and Retest First rules; LE-01 does not allow patrol to fix product code or repeatedly probe real users. Publication uses its existing guarded dry-run/apply/verify and ambiguous-write rules.

## QL-01–06 — Content Quality Loop (PO amendment 2026-12-20 ICT)

Applies to new admissions and expressly authorized refinements; PO may adopt this expert-review amendment at the next safe checkpoint of an active task. Preserve historical verdicts and passing evidence; review affected gates under the new pinned policy, never relabel an old unverified receipt or restart accepted work. General VL-R01–10, stall rules, technical hard gates and PO acceptance remain binding. No new lifecycle task, stage ID, worker pool, file requirement or hosted authority.

| Rule | Required behavior |
| --- | --- |
| QL-01 — Baseline | Pin PO/Architect-approved blueprint, audience, objectives, depth/exclusions, prerequisites, exact predecessor revisions, deliverable, criteria and hard gates before execution. |
| QL-02 — Independence | AR-06 reviews knowledge/pedagogy/assessment, AR-07 technical and visual feasibility/implementation. Reviewer must be an actual separate non-author child, not a producer of the artifact or its relevant upstream knowledge/design. Prior candidate visibility alone is not authorship or a failure of expert independence. Mít checks provenance, candidate identity and completeness of child evidence; never performs substantive QA/review, supplies a PASS or substitutes for independence. |
| QL-03 — Immediate gate | At each substantive production node, producer self-checks and hands off output; independent QA compares actual artifact with the pinned approved curriculum, criteria and contracts, scores evidence and reports findings; Mít checks the actual independent child's evidence and gate decision without overriding it. Only independent PASS unlocks dependent work. Disjoint lessons or genuinely independent preparation may proceed. |
| QL-04 — Local correction | Return observed vs expected, source, severity, correction and retest to responsible producer/node. Preserve passing artifacts; assess affected semantic/technical descendants, reverify only relevant dependencies plus required exact-candidate gates. No blanket restart/version bump. |
| QL-05 — Bound loop | Initial submission R0 plus at most three corrective refinements R1–R3 per node/unit within admitted revision, each independently reassessed. Stop on first PASS; after R3 failure mark BLOCKED and escalate to PO/Architect with evidence/options. Stop earlier for stall, missing capability, material scope decision or unsafe action. No reset by renaming node, agent, PR or branch; WAIT on external dependency is not a correction attempt. |
| QL-06 — Handoff | Freeze exact passing artifact/revision and review evidence. Keep integrated educational/technical QA, CP-09/MP, final non-author AR-08 review, actual applicable CI, PO acceptance and merge. Draft PR, score and child completion are not acceptance or publication. |

### Independent baseline before producer output

Pin requirements, rubric/weights and hard gates from QL-01 before production; reuse this approved baseline rather than requiring each expert to derive a separate one. Optional pre-reveal preparation is useful for bias control, not a prerequisite to expert PASS. Never tailor criteria after seeing a weakness to make it pass; material changes require authorized revision and affected re-verification.

Expert review: assign a distinct qualified read-only non-author child with unique identity, approved inputs/criteria, actual candidate and authoritative evidence. The expert may read repository, plan, candidate, prior findings and producer explanations; independently verify facts, outcome coverage and actual artifacts instead of accepting producer conclusions. Record authorship/role separation, exact criteria/candidate, available context and limitations. No required blind runtime or pre-reveal rubric lock per expert/stage. Lack of enforced context isolation alone is not a failure; unknown required authorship, missing actual review or unsupported facts remain NOT_VERIFIED. AR-08 remains independent of all production and relevant upstream knowledge/design; never Mít. No self-review or simulated evidence.

Answer-hidden checks are a separate method: retain CP-08 actual Fresh-context Learner with probes/key locked before learner dispatch, QP-04 solving before authored key/explanation, and PP learner-task checks before solution/evaluation. Apply documented contamination/limits and exact evidence requirements; expert visibility does not waive these checks. Do not claim blind isolation.

### Evidence-based scoring

Score weighted criterion fulfillment 0–100, not probability/confidence. Anchor 0 absent/incorrect, 25 major deficiency, 50 partial, 75 mostly fulfilled with gaps, 100 fully demonstrated; intermediate values require concrete evidence. Sum weight × fulfillment / 100. Use the pre-established QL-01 criteria and weights totaling 100; justify genuinely inapplicable criteria before grading, never drop a material criterion to improve the score. Record criterion weight, score, observed/expected evidence and gap. No aggregate if required evidence is NOT_RUN. Assess each lesson/substantive output, not a batch average masking a failure.

| Score | Gate |
| --- | --- |
| 90–100 | Scoring threshold met; checkpoint PASS still requires every core outcome evidenced, zero unresolved material/critical findings and independent PASS on all applicable hard gates. |
| 80–89 | Targeted refinement; dependent work remains blocked. |
| 70–79 | Substantial refinement. |
| 0–69 | Major deficiency; revisit assumptions and evidence before rewriting. |

Material factual error, missing core outcome, hidden required prerequisite, misleading answer/feedback, security/accessibility violation, stale input or missing mandatory evidence blocks regardless of aggregate. Technical gates (actual tests, render/PDF/browser, schema/version/identity, security, CI as applicable) are actual PASS/FAIL/NOT_RUN, never replaced by educational score. The stricter decision prevails.

Default profiles (weights %, total 100; tailor in QL-01 before production to applicable approved objectives/standards):

| Node | Criteria |
| --- | --- |
| CP-02 Research | Accuracy 25; core coverage 25; mechanisms/depth 20; sources 15; examples/tester relevance 10; audience 5. |
| CP-03 Instructional Design | Outcome coverage 25; progression 25; mental model 20; prerequisites 10; worked examples/representation 15; cross-lesson continuity 5. |
| CP-04 Author | Accuracy 25; depth 20; coherence 20; coverage 15; examples/transfer 10; standalone Summary 10. |
| CP-05/06 and PP-05 Design | Learning fit 30; usability/accessibility 25; contract feasibility 20; meaningful representation/state coverage 15; consistency 10. |
| CP-07/08 actual lesson | Existing CP-08 rubric and EDU criteria; review actual MDX/Summary/PDF content and fidelity to reviewed handoff. |
| QP-01/02 research/design | Taught scope and coverage 30; correctness 25; cognitive demand 20; transfer 15; gaps/duplicates 10. |
| QP-03/04 bank | Correct unambiguous answer/reasoning 30; taught alignment 25; distractors 20; explanations/transfer 15; coverage/duplicates 10. |
| PP-01/02 analysis/design | Skill/outcome/CP alignment 30; level/progression 20; realism 20; feasibility/safety 20; justified selection (including none) 10. |
| PP-03/04 scenario/evaluation | Correctness/reproducibility 25; outcome validity/alternatives 25; taught alignment 20; feedback 20; isolation 10. |
| PP-06/07 actual exercise | Observable outcome/correctness 30; alignment 25; tasks/feedback 20; scenarios/alternatives 15; usability/guidance 10. |

CP-01 actual rules and component readiness, technical validation, integrated and final review retain hard gates. Score substantive design/knowledge where applicable, not tests or CI. QA nodes verify production outputs, never recursively spawn reviewers of reviews.

### Compact traceability

Use existing plan/blueprint, task checkpoint or review evidence: parent/blueprint revision; node/unit and R0–R3; producer/reviewer IDs and actual model/effort or UNKNOWN; non-authorship, actual context/limits and pinned criteria; exact inputs/output revision/hash; criteria/scores and concrete evidence; blocking findings, correction and retest; PASS/RETRY/WAIT/BLOCKED and next eligible node. Keep earlier attempts; reuse valid baselines and unaffected outputs. No artificial page/word/heading/media/source quotas; no extra mandatory artifact, child claim, separate PR or scheduler. One accountable Mít parent/branch/PR and actual authority remain.

### CP Knowledge Unit refinement (PO amendment 2026-12-23 ICT)

Use [Concept-level Instructional Design](../../content-production/lesson/instructional-design.md#concept-level-instructional-design--representation-by-learning-intent) within existing CP stage gates. Findings/evidence identify the affected KU and precise artifact, selection/rationale and actual learner or technical result; route to the responsible upstream producer and retest affected KUs and dependencies plus exact-candidate gates. Keep existing R0–R3 per admitted node/unit scope, per-lesson scoring and pinned criteria; finer finding locations do not create new retry budgets, scores, mandatory files, child assignments, graph nodes or approvals. A lesson-level minimum or aggregate cannot mask a material KU failure. Preserve passing work and accepted historical scope.

### CP hard learning-experience gates (PO amendment 2026-12-22 ICT)

Apply [CP-QG01–10](../../content-production/lesson/workflow.md#binding-gates-cp-qg0110) at existing milestones on newly admitted and expressly refined substantive lessons only. The 90 threshold is supplemental; machine-verifiable source/render checks and independent educational/technical decisions are both required. Record a per-affected-lesson gate result in existing verification evidence, binding exact candidate and artifacts to reviewer observations and any diagnostic closures. No batch average or automated pedagogical score can compensate for a missing hard gate.

FAIL, NOT_RUN, BLOCKED or unverified/missing/stale required evidence stops the affected dependency. Apply R0–R3 and escalate after exhaustion or earlier for a material blocker. No status promotion, PR Ready, merge or publication with unresolved material findings or missing mandatory evidence. An explicit exceptional PO decision must record rationale, precise scope/limits and affected gate; never label a waived gate PASS or treat the exception as a new baseline. Preserve MP, exact CI, actual final AR-08 review and Execution Report audit. Mít coordinates and checks evidence completeness, not substantive QA. PO decides material educational/product choices, not routine layout QA.
