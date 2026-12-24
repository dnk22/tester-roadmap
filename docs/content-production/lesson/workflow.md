# Lesson production workflow — CP-01–09

<!-- docs-graph -->
```json
{
  "id": "CP-CONTENT-PRODUCTION-WORKFLOW",
  "kind": "workflow"
}
```
<!-- /docs-graph -->

Content-first, Component-standardized. Standardize how information is rendered, not the intellectual structure of the lesson. Follow [shared standards](../shared-authoring-standards.md), [learning design](../learning-design-standards.md), role/stage [index](README.md), approved scope, Product Engineering and Governance. Applies to new/admitted substantive work and expressly scoped refinements only; no retrospective sweep, new stage, role, component, permission or separate workflow.

## Knowledge depth and educational quality

Teach verified mechanisms, prerequisites and relationships with worked evidence and learner probes (CP-02/03); write detailed teaching and standalone Summary (CP-04) around the storyboard, produce/refine selected forms (CP-05–07), independently review actual lesson and Summary/PDF outcomes (CP-08), then verify exact browser/PDF render (CP-09). AR-08 checks continuity and material findings; Mít checks evidence completeness.

## Stage quality loop

For new admissions/expressly authorized refinements apply [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict) at CP-01–09. AR-06 independently reviews substantive knowledge/design/content; AR-07 checks actual technical/visual contracts. CP-04 owns reviewable detailed teaching plus canonical Summary; final MDX/Summary remain learner sources. CP-07 implements faithfully. Route defects upstream and retest. QL >=90 supplements all mandatory gates; independence per QL/MA-01, no retrospective or per-node PO approval.

## Binding gates (CP-QG01–10)

Apply per lesson and material KU per [Instructional Design](instructional-design.md#concept-level-instructional-design--representation-by-learning-intent) and [Presentation](presentation.md). Existing lesson minima, local comprehension gaps, whole-lesson coherence and fail-closed boundaries remain; no per-KU media quota or new stage/role/pipeline.

- CP-QG01 — Objective-first at CP-02/03. From independent learner baseline identify each material concept/outcome, prerequisites, expected mental model, likely misconception, realistic tester scenario, example/observable artifacts and how a novice demonstrates understanding. Identify relationships, mechanisms, workflows, states, comparisons, quantitative models and tool actions requiring a representation. A generic outline or abstract example without concrete data/expected vs actual and rationale fails. Preserve accurate concept-first knowledge, natural Vietnamese and depth; avoid reducing knowledge to tips.
- CP-QG02 — Concrete teaching at CP-03/04. Every substantive lesson must have at least one worked, domain-relevant example with concrete inputs/context, steps/observation or comparison, outcome and explanation; each material outcome must be supported by teaching and an outcome probe. Abstract claim, vague anecdote, answer-only example, hidden prerequisite, overlong defensive caveats or insufficient transfer fails. A simple lesson may use one rich example covering several outcomes; no count padding, no duplicated prose.
- CP-QG03 — Representation by design at CP-03/05. Every new or expressly refined substantive lesson requires a meaningful non-prose representation: diagram, real-value comparison, state/flow, annotated UI or meaningful interaction. Objectives/Takeaways, decorative elements, generic callouts, reskinned prose and isolated quiz footer do not count. Choose forms for material processes, relations, states, comparisons and examples; prose alone fails where a better form materially aids comprehension. Plan semantic geometry, short labels, desktop/mobile readability and placement per [Presentation](presentation.md#visual-learning). No visual quota beyond the minimum.
- CP-QG04 — Active learning by design at CP-03/05. Every substantive lesson includes at least one meaningful embedded learner decision/action with feedback before/within the relevant teaching section (predict then reveal, inspect/compare state, manipulate parameters, classify, choose a next test, active self-check with concealed feedback). A rhetorical question followed immediately by visible answer, decorative animation, navigation/mark complete, end-of-lesson Knowledge Check or static reading alone is not active learning. Where manipulation/exploration improves understanding, use a functioning interactive representation, preferably existing shared Astro/native components or typed React islands with accessible static alternative. Do not require React for every lesson or create tracked grading/storage. Split compound exercises into small answerable prompts with meaningful feedback; add interactions only when justified by outcomes.
- CP-QG05 — Reading density at CP-04/05/07/09. One idea per paragraph; place examples and evidence beside concepts. Break dense sections semantically, cut visual repetition, use everyday Vietnamese and explain standard terms at first use; preserve nuance. Flag calibratable thresholds (e.g. >120 whitespace-delimited units per paragraph or >250 in a prose run, absent meaningful representation/action, jargon clusters, repeated blocks), with source/render locations. Each flag requires review, not metric optimization. Unresolved wall-of-text or obscured example fails. Retention requires precise independent evidence and why alternatives impair learning; no blanket exclusions or self-waiver.
- CP-QG06 — Component fidelity at CP-05/06/07. Inspect actual shared source/gallery and map every planned representation/action to a supported component, native markup or a safe original asset, explicit config/state/feedback, accessible fallback and responsive/theme plan. CP-06 distinguishes pedagogical fitness and technical feasibility. Unresolved component gaps, fake placeholders, inaccessible visual, silently discarded representation or planned interaction replaced by prose fail before dependent work. Narrow reusable component proposals follow existing CP-R08; do not build unrelated component library or universal simulator. Compare actual MDX and rendered DOM/state to pinned design; no private custom CSS or unsupported raw HTML.
- CP-QG07 — Independent evidence at CP-03/04/05/06/08. Apply [Educational QA](educational-qa.md#independent-learner-evidence--cp-qg07-at-cp-0304050608): AR-06 locks outcome probes and criteria independently, then locates the taught evidence for each answer, explanation and transfer case in the actual render. Record provenance, concrete findings, fixes and retest; verify accuracy, Summary/PDF and applicable QP/PP alignment separately. Material comprehension gaps or missing independent review/render block regardless of score. Separate Fresh-context/Strict Blind Learner runs are suspended, not PASS.
- CP-QG08 — Exact rendered visual/interaction acceptance at CP-07/09 and AR-08 final. Render actual changed lesson pages from exact candidate with current production components, not only gallery/mock/build log. Inspect full content desktop and mobile (representative dark/light, actual locale/fallback, keyboard/focus/accessibility), exercise every new/changed inline interaction including wrong response, feedback, reset/reload and static alternative as applicable. Inspect actual generated Summary/PDF including all affected pages; verify no overflow/clipping, legible labels/tables/diagrams and meaningful spatial layout on both desktop and mobile. Capture existing MP evidence of each changed full page and meaningful interaction states, authorized accessible artifact link, SHA, viewport/theme/locale, tested outcomes. No source-only, unrelated fixtures, green CI, first viewport or screenshot-only interaction evidence as PASS. AR-08 independently checks actual rendered outputs and evidence, not a repeat of producer score. If no authorized browser/evidence channel, BLOCKED, not PASS or routine PO manual substitution; use existing approved isolated browser/CI support. Under MP-02 the public CI evidence artifact may include Draft screenshots/PDFs without publishing Draft learner routes or changing publication status. Prior scoped exceptions do not generalize.
- CP-QG09 — Guard and fail-closed. Require the gates on actual affected units at their existing QL milestones, stop dependent progression on FAIL/NOT_RUN/BLOCKED; use bounded R0–R3 corrective loop, escalate a genuine scope/technical impossibility without lowering quality. No score averaging, lifecycle promotion, PR Ready, merge or publication with unresolved material finding or missing evidence; no automatic agent waiver. PO may explicitly approve an exceptional case with documented rationale and limits, never label a waived gate PASS or use the exception as a new baseline. PO evaluates material educational/product choices, not routine layout QA.
- CP-QG10 — Practical automation. Extend existing repo lint/validation/CI/browser harness (no duplicate pipeline, new service or dependency unless separately approved): inspect actual changed/new lesson MDX + exact rendered output; deterministic detection/contract checks for representation/control presence excluding shell, broken/placeholder content and missing required evidence binding to exact artifact; density/semantic review prompts with locations; ensure existing interaction/component tests and capture evidence are available for authorized reviewer. Use changed/admitted lesson selection that cannot be evaded by moving/renaming files, distinguish Summary/MDX and unchanged historical scope. Include an explicit gate result with candidate, affected units, evidence links and status in existing parent verification/CI reporting; machine-verifiable conditions fail CI; subjective pedagogical conditions fail QL/review, not simulated by heuristic or fabricated automated score. Do not make a new report or mandatory authoring template if existing task evidence suffices. Tests must demonstrate regression rejection, including unchanged historical tasks not blocked, and cannot game rules by adding icons, fake figures, disabled buttons, objective cards or dummy feedback.

## Learning experience calibration

Use existing checkpoints to assess whether density, repeated generic disclosure, hidden essential teaching visuals and sparse PDF tails recur; AR-08 records upstream findings, fixes/retests and limits in the first newly admitted module's audit/Execution Report. No new report, fixture, score, quota or retrospective sweep. Non-material suggestions need not block; material gaps cannot be relabeled as improvements.

## CP-01 — Rules & Component Research (AR-01)
Inputs: task scope/revision, current applicable rules and amendments, component source/actual contracts, gallery, accepted baseline, audience and objectives. Audit the relevant sources once per batch; capture provenance and conflicts. Output reviewed authoring Playbook (derived, not authority), mandatory envelope vs free body, component capabilities/limitations and anti-patterns. Mít verifies and freezes revision before downstream work. No repeated indiscriminate repo ingestion.

Applicable standard: [knowledge-research-standard.md](knowledge-research.md).

## CP-02 — Knowledge Research (AR-01)
Separate bounded assignment: research each lesson's actual domain, mechanism, relationships, prerequisites, useful examples, limitations, misconceptions, application to testing and credible sources. Verify actual primary docs/standards and platform/version. Map approved objectives and assessed concepts without making bank the ceiling. Hand off verified key knowledge, relevant sources, coverage and material gaps in a form useful to the next role. A separate persisted Research Brief or exhaustive source log is optional when useful; do not create documentation for its own sake. Keep enough evidence to verify material claims or resolve gaps. Knowledge Gap Protocol applies. Mít checks before instructional design.

Applicable standard: [knowledge-research-standard.md](knowledge-research.md).

## CP-03 — Instructional Design (AR-02)

Design comprehension before writing: build the per-KU storyboard in the existing Instructional Plan (mental model, difficulty, concrete semantic payload, form/placement, complementary text, action/feedback and probe). Choose forms by teaching intent, not heading template; consider simplified annotated diagrams before dropping useful ones. AR-06 independently reviews the actual storyboard against frozen outcomes; Mít routes corrections before CP-04.

Applicable standard: [instructional-design-standard.md](instructional-design.md).

## CP-04 — Knowledge Summary (AR-03)
Verified research + reviewed storyboard + approved scope -> detailed teaching around the representations and worked evidence (not duplicated visual content) and a canonical safe Markdown Summary, a concise standalone learning and review resource. Prioritize key ideas, concise definitions, essential mechanisms/relationships, selected examples, terminology and takeaways. Extended narratives, repeated examples and detailed teaching belong in MDX. Use REF-01–04; no fixed body sections/page target; PDF is independently intelligible for revision. Check metadata, locale/fallback, version, source fidelity and actual PDF capability. Preserve approval model: Architect/PO approve canonical knowledge before official publication; candidate-first same-PR delegation only when explicitly authorized. Mít verifies/fingerprints Summary before MDX; material scope/knowledge/version conflicts escalated.

Applicable standard: [knowledge-summary-standard.md](knowledge-summary.md).

## CP-05 — Presentation Design & Visual Production (AR-04)

Produce the CP-03 selected assets and refine placement, label, state, feedback and accessibility per [Presentation](presentation.md); use actual approved contracts. Return changes to teaching meaning, scenario or outcome to CP-03/04 for review. No prescribed cards/headings or new visual system.

Applicable standard: [lesson-presentation-standard.md](presentation.md).

## CP-06 — Component Gap Analysis (AR-04 with AR-05)
Audit actual existing capabilities against each selected KU representation/action; retain the explicit reuse/local asset/extend/propose decision under the Presentation Standard. Prefer existing native Markdown, typed variants or local Figure assets where equally effective. If repeated/credible future semantic need cannot be met, record a proposal including at least use case, why current solutions fail, expected consumers, reusable contract/variants, responsive/theme/locale/accessibility, gallery, regression and scope. Examples of possible future needs: terminal command/stdout/stderr, JSON viewer, HTTP request/response, database results, file tree, chart, diagram, step sequence. These are not automatically approved tasks. Record learning fitness separately from technical feasibility. Use a safe equivalent that still meets the approved outcome, or block affected dependent work on an unresolved gap; Mít escalates it. No unapproved UI change.

Applicable standard: [lesson-presentation-standard.md](presentation.md).

## CP-07 — Lesson Implementation (AR-05 with AR-03 as needed)
Implement detailed MD/MDX using actual approved component contracts, reviewed KU teaching/representation decisions and assets, source and verified framework versions. Integrate reviewed static assets and implement approved interactive behavior without silently dropping or replacing them. Preserve stable IDs, navigation/anchors or compatible links, locale/version/status, Quiz/Practice relationships, PDF and shared runtime. Elaborate without conflicting with Summary. New knowledge or component proposal is not automatic permission. Keep actual scoped file ownership and tests; no invented props. Produce exact-candidate full render and state evidence for the independent gates.

Applicable standard: [lesson-presentation-standard.md](presentation.md).

## CP-08 — Educational QA (AR-06)

AR-06 locks probes/criteria before reviewing producer outputs, independently tests teaching sufficiency on the exact render, then checks sources, MDX, Summary/PDF and issues the verdict under [Educational QA](educational-qa.md). No AR-06 delegation or Mít substantive review. Missing independent evidence blocks progression.

Applicable standard: [lesson-educational-qa.md](educational-qa.md).

## CP-09 — Technical & Visual QA (AR-07)
Follow [Lesson Technical Validation](technical-validation.md) for the existing exact candidate, browser/PDF, regression, evidence, correction, AR-08 and Mít handoff gates.

## Execution and handoffs
Use role profile, task assignment contract, actual capability verification, KG and MA isolation. Each CP assignment pins and loads the [CP Quick Guide](../../../.agents/skills/testerlab-content-authoring/SKILL.md#cp-quick-guide). Logical phases need not each spawn a child. Mít assigns all substantive work to qualified children. Group compatible stages only when role permissions, context separation and independent gates remain intact. Mít checks evidence completeness and coordinates handoffs, never implements, tests substantively, reviews or issues a substantive PASS. Reuse verified inputs by revision, return gaps to appropriate upstream phase and retest downstream artifacts. No extra PRs or agents from this spec alone. Existing parent-specific scope, single writer, no self-merge and exact gates govern.

Shared knowledge handoff: [Knowledge Research Standard](knowledge-research.md). Module admission, branch/PR, internal handoffs and PO acceptance follow [Module Delivery](../../delivery/module-delivery.md).

For module work, the stable CP handoff requires independent CP-08/09 evidence on the exact taught lesson, Summary/PDF, actual CP-owned interaction and existing or pinned artifacts applicable to that checkpoint. Do not require or fabricate a new QP or PP output that needs this handoff. Record exact inputs and deferred downstream alignment; QP and PP then apply their own independent gates and the combined exact-candidate QA remains required by Module Delivery.
