# Lesson production workflow — CP-01–09

<!-- docs-graph -->
```json
{
  "id": "CP-CONTENT-PRODUCTION-WORKFLOW",
  "kind": "workflow"
}
```
<!-- /docs-graph -->

Content-first, Component-standardized. Standardize how information is rendered, not the intellectual structure of the lesson. Follow [shared standards](../shared-authoring-standards.md), [learning design](../learning-design-standards.md), role/stage [index](README.md), approved scope, Product Engineering and Governance. Applies to new admissions and expressly scoped refinements; no retrospective sweep, new stage, role, component, permission or separate workflow. Transition: the capability-first CP-01/03/06 refinement applies from the next newly admitted module. Already executing tasks keep their approved/pinned CP policy and valid checkpoints, including when synchronizing dev; no forced restart or new gate from this amendment without explicit PO authorization. For the first new module, compare learning fit, actual outcome evidence and late representation-gap/rework findings with the prior workflow in the existing Execution Report; no component-count target or new report.

## Knowledge depth and educational quality

Teach verified mechanisms, prerequisites and relationships with worked evidence and learner probes (CP-02/03); write detailed teaching and standalone Summary (CP-04) around the storyboard, produce/refine selected forms (CP-05–07), independently review actual lesson and Summary/PDF outcomes (CP-08), then verify exact browser/PDF render (CP-09). AR-08 checks continuity and material findings; Mít checks evidence completeness.

## Stage quality loop

For new admissions/expressly authorized refinements apply [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict) at CP-01–09. AR-06 independently reviews substantive knowledge/design/content; AR-07 checks actual technical/visual contracts. CP-04 owns reviewable detailed teaching plus canonical Summary; final MDX/Summary remain learner sources. CP-07 implements faithfully. Route defects upstream and retest. QL quality target and independent verdict rules supplement all mandatory gates; independence per QL/MA-01, no retrospective or per-node PO approval.

### OPT-01 checkpoint packaging

For new-policy Standard units, default to combining CP-02/03 as a research and instructional-design checkpoint (retain distinct verified inputs/outputs); combine compatible CP-04–07 production outputs for scoped independent review, with author self-check and prerequisite feasibility before implementation. Pin reviewed knowledge/design before dependent production; where implementation relies on a new visual model/component or contract, retain CP-03/05/06 intermediate gates as applicable before implementation. High-risk units retain separate applicable intermediate checks. CP-QG01–10 retain their required independent checks and evidence, including language/meaning, render and Summary/PDF; CP-08/09 actual independent learner-facing and technical checks and CP handoff never collapse into authoring. Use OPT-03 sanitized bundle if CP-08 diagnostic is selected. Before CP-07/08 handoff run the existing scoped editorial lint on the exact candidate; fix explicit leakage and pass contextual diagnostics to AR-06, not automatic rewrites.

## Binding gates (CP-QG01–10)

Apply per lesson and material KU per [Instructional Design](instructional-design.md#concept-level-instructional-design--representation-by-learning-intent) and [Presentation](presentation.md). Existing lesson minima, local comprehension gaps, whole-lesson coherence and fail-closed boundaries remain; no per-KU media quota or new stage/role/pipeline.

- CP-QG01 — Objective-first at CP-02/03. From independent learner baseline identify each material concept/outcome, prerequisites, expected mental model, likely misconception, realistic tester scenario, example/observable artifacts and how a novice demonstrates understanding. Identify relationships, mechanisms, workflows, states, comparisons, quantitative models and tool actions requiring a representation. A generic outline or abstract example without concrete data/expected vs actual and rationale fails. Preserve accurate concept-first knowledge, natural Vietnamese and depth; avoid reducing knowledge to tips.
- CP-QG02 — Concrete teaching at CP-03/04. Every substantive lesson must have at least one worked, domain-relevant example with concrete inputs/context, steps/observation or comparison, outcome and explanation; each material outcome must be supported by teaching and an outcome probe. Abstract claim, vague anecdote, answer-only example, hidden prerequisite, overlong defensive caveats or insufficient transfer fails. A simple lesson may use one rich example covering several outcomes; no count padding, no duplicated prose.
- CP-QG03 — Representation by design at CP-03/05. Every new or expressly refined substantive lesson requires a meaningful non-prose representation: diagram, real-value comparison, state/flow, annotated UI or meaningful interaction. Objectives/Takeaways, decorative elements, generic callouts, reskinned prose and isolated quiz footer do not count. Choose forms for material processes, relations, states, comparisons and examples; prose alone fails where a better form materially aids comprehension. Plan semantic geometry, short labels, desktop/mobile readability and placement per [Presentation](presentation.md#visual-learning). No visual quota beyond the minimum.
- CP-QG04 — Active learning by design at CP-03/05. Every substantive lesson includes at least one meaningful embedded learner decision/action with feedback before/within the relevant teaching section (predict then reveal, inspect/compare state, manipulate parameters, classify, choose a next test, active self-check with concealed feedback). A rhetorical question followed immediately by visible answer, decorative animation, navigation/mark complete, end-of-lesson Knowledge Check or static reading alone is not active learning. Where manipulation/exploration improves understanding, use a functioning interactive representation, preferably existing shared Astro/native components or typed React islands with accessible static alternative. Do not require React for every lesson or create tracked grading/storage. Split compound exercises into small answerable prompts with meaningful feedback; add interactions only when justified by outcomes.
- CP-QG05 — Reading density at CP-04/05/07/09. One idea per paragraph; place examples and evidence beside concepts. Break dense sections semantically, cut visual repetition, apply [consolidated LANG](../shared-authoring-standards.md#learner-facing-voice-and-meaning): natural Vietnamese teacher voice, explicit meaning, established English terms with accessible adjacent explanatory Vietnamese gloss at first relevant use (not forced translation), and consistent terminology; preserve nuance. CP-01/02 pin applicable [Learning Vocabulary](../vocabulary/README.md) and actual taught sources, CP-03/04 align scoped terms; CP-04 includes author language/meaning edit after drafting and independent verification at existing CP-04/08 checkpoints; CP-07/09 inspect exact text/render including feedback and standalone Summary/PDF; EDU-06/10 check cross-lesson repetition and term consistency under LANG-06. Flag calibratable thresholds (e.g. >120 whitespace-delimited units per paragraph or >250 in a prose run, absent meaningful representation/action, jargon clusters, repeated blocks), with source/render locations. Each flag requires review, not metric optimization. Unresolved wall-of-text, obscured example, or material linguistic ambiguity/comprehension obstruction fails, even if technically accurate and overall score >=90. Use EDU-02/10 findings with locations and evidence; AR-08 checks integrated consistency. Retention requires precise independent evidence and why alternatives impair learning; no blanket exclusions or self-waiver.
- CP-QG06 — Component fidelity at CP-01/03/05/06/07. CP-01 verifies capabilities, CP-03 resolves material gaps before storyboard approval, CP-05/06 confirms actual assets/contracts, config/state/feedback and responsive accessible fallback; CP-07 verifies implementation. CP-06 distinguishes pedagogical fitness and technical feasibility. Unresolved component gaps, fake placeholders, inaccessible visual, silently discarded representation or planned interaction replaced by prose fail before dependent work. Narrow reusable component proposals follow existing CP-R08; do not build unrelated component library or universal simulator. Compare actual MDX and rendered DOM/state to pinned design; no private custom CSS or unsupported raw HTML.
- CP-QG07 — Independent evidence at CP-03/04/05/06/08. Apply [Educational QA](educational-qa.md#independent-learner-evidence--cp-qg07-at-cp-0304050608): AR-06 pins outcome probes/criteria, independently locates taught answer support and verifies accuracy, Summary/PDF and applicable QP/PP alignment. Optional Fresh-context Learner follows CP-08 diagnostic rules; it is not the gate. Material gaps or missing independent expert review/render block regardless of score. Strict isolation is suspended; runtime contamination is recorded, not fabricated PASS.
- CP-QG08 — Exact rendered visual/interaction acceptance at CP-07/09 and AR-08 final. Render actual changed lesson pages from exact candidate with current production components, not only gallery/mock/build log. Inspect full content desktop and mobile (representative dark/light, actual locale/fallback, keyboard/focus/accessibility), exercise every new/changed inline interaction including wrong response, feedback, reset/reload and static alternative as applicable. Inspect actual generated Summary/PDF including all affected pages; verify no overflow/clipping, legible labels/tables/diagrams and meaningful spatial layout on both desktop and mobile. Capture existing MP evidence of each changed full page and meaningful interaction states, authorized accessible artifact link, SHA, viewport/theme/locale, tested outcomes. No source-only, unrelated fixtures, green CI, first viewport or screenshot-only interaction evidence as PASS. AR-08 independently checks actual rendered outputs and evidence, not a repeat of producer score. If no authorized browser/evidence channel, BLOCKED, not PASS or routine PO manual substitution; use existing approved isolated browser/CI support. Under MP-02 the public CI evidence artifact may include Draft screenshots/PDFs without publishing Draft learner routes or changing publication status. Prior scoped exceptions do not generalize.
- CP-QG09 — Guard and fail-closed. Require the gates on actual affected units at their existing QL milestones, stop dependent progression on FAIL/NOT_RUN/BLOCKED; use bounded R0–R3 corrective loop, escalate a genuine scope/technical impossibility without lowering quality. No score averaging, lifecycle promotion, PR Ready, merge or publication with unresolved material finding or missing evidence; no automatic agent waiver. PO may explicitly approve an exceptional case with documented rationale and limits, never label a waived gate PASS or use the exception as a new baseline. PO evaluates material educational/product choices, not routine layout QA.
- CP-QG10 — Practical automation. Extend existing repo lint/validation/CI/browser harness (no duplicate pipeline, new service or dependency unless separately approved): inspect actual changed/new lesson MDX + exact rendered output; deterministic detection/contract checks for representation/control presence excluding shell, broken/placeholder content and missing required evidence binding to exact artifact; density/semantic review prompts with locations; ensure existing interaction/component tests and capture evidence are available for authorized reviewer. Use changed/admitted lesson selection that cannot be evaded by moving/renaming files, distinguish Summary/MDX and unchanged historical scope. Include an explicit gate result with candidate, affected units, evidence links and status in existing parent verification/CI reporting; machine-verifiable conditions fail CI; subjective pedagogical conditions fail QL/review, not simulated by heuristic or fabricated automated score. Do not make a new report or mandatory authoring template if existing task evidence suffices. Tests must demonstrate regression rejection, including unchanged historical tasks not blocked, and cannot game rules by adding icons, fake figures, disabled buttons, objective cards or dummy feedback.

## Learning experience calibration

Use existing checkpoints to assess whether density, repeated generic disclosure, hidden essential teaching visuals and sparse PDF tails recur; AR-08 records upstream findings, fixes/retests and limits in the first newly admitted module's audit/Execution Report. No new report, fixture, score, quota or retrospective sweep. Non-material suggestions need not block; material gaps cannot be relabeled as improvements.

Stage contracts below are owned by the existing specialist standards. Mít plans from the applicable contracts; reviewers (including AR-08) read the exact stage requirements they audit, even if not automatically routed. The headings remain navigation anchors. Binding CP-QG01–10, scoring and cross-stage handoffs above/below remain here.

## CP-01 — Rules & Component Research (AR-01)

See the canonical [stage contract](knowledge-research.md).

## CP-02 — Knowledge Research (AR-01)

See the canonical [stage contract](knowledge-research.md).

## CP-03 — Instructional Design (AR-02)

See the canonical [stage contract](instructional-design.md).

## CP-04 — Knowledge Summary (AR-03)

See the canonical [stage contract](knowledge-summary.md).

## CP-05 — Presentation Design & Visual Production (AR-04)

See the canonical [stage contract](presentation.md).

## CP-06 — Component Gap Analysis (AR-04 with AR-05)

See the canonical [stage contract](presentation.md).

## CP-07 — Lesson Implementation (AR-05 with AR-03 as needed)

See the canonical [stage contract](presentation.md).

## CP-08 — Educational QA (AR-06)

See the canonical [stage contract](educational-qa.md).

## CP-09 — Technical & Visual QA (AR-07)

See the canonical [stage contract](technical-validation.md).

## Execution and handoffs
Use role profile, task assignment contract, actual capability verification, KG and MA isolation. Each CP assignment pins and loads the [CP Quick Guide](../../../.agents/skills/testerlab-content-authoring/SKILL.md#cp-quick-guide). Exception: an opted-in CP-08 learner diagnostic participant receives only render/probes and neutral instructions per [learner assignment](educational-qa.md#blind-learner-assignment--cp-08-only), not routed context/Quick Guide. Logical phases need not each spawn a child. Mít assigns all substantive work to qualified children. Group compatible stages only when role permissions, context separation and independent gates remain intact. Mít checks evidence completeness and coordinates handoffs, never implements, tests substantively, reviews or issues a substantive PASS. Reuse verified inputs by revision, return gaps to appropriate upstream phase and retest downstream artifacts. No extra PRs or agents from this spec alone. Existing parent-specific scope, single writer, no self-merge and exact gates govern.

Shared knowledge handoff: [Knowledge Research Standard](knowledge-research.md). Module admission, branch/PR, internal handoffs and PO acceptance follow [Module Delivery](../../delivery/module-delivery.md).

For module work, the stable CP handoff requires independent CP-08/09 evidence on the exact taught lesson, Summary/PDF, actual CP-owned interaction and existing or pinned artifacts applicable to that checkpoint. Do not require or fabricate a new QP or PP output that needs this handoff. Record exact inputs and deferred downstream alignment; QP and PP then apply their own independent gates and the combined exact-candidate QA remains required by Module Delivery.

## Default stage scoring profiles

Use the pinned [QL scoring rules](../../governance/harness/verification-loop.md#evidence-based-scoring). Weights are percentages, total 100 per profile; tailor only before production under QL-01.

| Node | Criteria |
| --- | --- |
| CP-02 Research | Accuracy 25; core coverage 25; mechanisms/depth 20; sources 15; examples/tester relevance 10; audience 5. |
| CP-03 Instructional Design | Outcome coverage 25; progression 25; mental model 20; prerequisites 10; worked examples/representation 15; cross-lesson continuity 5. |
| CP-04 Author | Accuracy 25; depth 20; coherence 20; coverage 15; examples/transfer 10; standalone Summary 10. |
| CP-05/06 design (also PP-05) | Learning fit 30; usability/accessibility 25; contract feasibility 20; meaningful representation/state coverage 15; consistency 10. |
| CP-07/08 actual lesson | Existing CP-08 rubric and EDU criteria; review actual MDX/Summary/PDF content and fidelity to reviewed handoff. |
