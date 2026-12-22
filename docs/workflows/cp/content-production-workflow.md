# Content Production Workflow v3.0 — CP-01–CP-09 / CP-R01–CP-R13

<!-- docs-graph -->
```json
{
  "id": "CP-CONTENT-PRODUCTION-WORKFLOW",
  "kind": "workflow"
}
```
<!-- /docs-graph -->

PO approved 2026-12-16 ICT; v2.1 quality refinement supersedes conflicting v2.0 content-depth and research-documentation wording. Standing method for Lesson work within admitted scope, all domains and phases. Content-first, Component-standardized: standardize how an information type is rendered, NOT the intellectual structure of the Lesson. This is a method, not authorization to author new modules, change approved knowledge, retrofit accepted lessons or implement shared components. See CA-02.4, Lesson Content Design System, Content Authoring Guide, PDF Pipeline, MA-01–05 and [Agent Role & Competency Framework](../../governance/roles/README.md). Existing product, runtime, publication, version and approval contracts remain binding.

Documentation structure v2.2 (2026-12-17 ICT): the approved v2.1 workflow semantics are unchanged; use [CP index](README.md) to resolve rules and applicable standards. The CP-R rules and REF/PED/VIS/SUM/EDU standards live in their respective documents, not a parallel policy set.

PO-approved 2026-12-18 ICT amendment: [Tester-first Knowledge (CP-R13)](instructional-design-standard.md#standing-rules) and its [EDU-11 check](lesson-educational-qa.md#educational-qa) supplement the existing standards. Keep knowledge-first pedagogy, the approved audience/depth, and all gates; no new stage, artifact, component or retroactive admission.

## PO amendment — Knowledge depth and educational quality (2026-12-19 ICT)

PO-approved CP v2.3 quality refinement (2026-12-19 ICT), following the N03–N09 knowledge/PDF review at `bc41bee927741a6d1282cc93289f8d3b0dc420c3`. Findings: some introductory lessons explain the testing observation before adequately developing the underlying mental model; meaningful relationships and tool navigation are often prose-only; condensed PDFs can omit the very examples or representations needed for independent recall. The review found a quality gap in actual outputs, not proven failure of a particular role or execution stage. Strengthen the existing standards and Mít's checks, not the workflow topology.

- CP-02/03: Use the approved concepts and outcomes as the coverage boundary; hand off verified mechanisms, prerequisites, relationships, representative worked examples and the learner's expected explanation/application. The plan must show intellectual progression rather than a topic list or a test-observation script.
- CP-04: Preserve the essential mental model in concise standalone Summary, including representative artifacts/relationships when necessary for recall; do not optimize for one page. CP-05–07: choose a representation for each difficult mechanism or tool action, elaborate knowledge before/alongside tester application and avoid repeated defensive caveats.
- CP-08: Substantive outcome-based independent review of the actual detailed lesson and actual Summary/PDF content, with precise evidence and correction for gaps. CP-09: verify actual rendered browser/PDF on the exact candidate under existing scope and checks; opening a file or passing CI is not educational acceptance. AR-08 independently checks cross-lesson continuity and unresolved material findings; Mít checks evidence completeness before handoff.

The stage standards below contain the normative detail. No new score, word/page/media quota, fixed headings, mandatory evidence file, stage, worker, component, tool, approval or PR. Reuse existing plan, handoffs and verification evidence. Keep current MA, versioning, CP/QP/PP shared knowledge and separate delivery/publication gates. Applies to future admitted lessons and explicitly authorized refinements (including later N03–N09 groups only once admitted). Existing accepted lessons or in-flight work are not reopened/reset by this amendment; reconcile relevant approved revision and safe checkpoint before applying to a newly authorized change. Do not infer Quiz/Practice remediation, hosted/DB changes or Foundation admission from the review.

## PO amendment — Stage Quality Loop (2026-12-20 ICT)

For new admissions/expressly authorized future refinements, apply [QL-01–06](../../governance/harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict) immediately to CP-01 rules/component readiness, CP-02 research, CP-03 instructional plan, CP-04 author content/Summary, CP-05 presentation, CP-06 feasibility, CP-07 implementation, CP-08 integrated educational QA and CP-09 technical/visual validation. AR-06 independently reviews each substantive knowledge/design/content output; AR-07 checks actual technical/visual contracts. CP-04 AR-03 owns detailed teaching content in addition to canonical concise Summary: prepare reviewable narrative, mechanisms, worked examples, transitions and misconceptions in existing handoff or scoped draft before UI/implementation. Final MDX and Summary remain canonical learner sources; no duplicate lesson repository/PDF pipeline. CP-05/06 design presentation for that reviewed content; CP-07 AR-05 implements faithfully, not inventing or truncating approved knowledge. Route defects to AR-01/02/03, AR-04 or AR-05 as appropriate. CP-08 independently reviews actual integrated lesson per outcome, CP-09 actual render/PDF. The 90 threshold is supplemental to mandatory gates; independence is required under QL and MA-01. No retroactive Newbie rework or per-node PO approval.

## PO amendment — Hard learning-experience gates (2026-12-22 ICT)

Apply [CP-QG01–10](../../refinements/CP-QUALITY-ENFORCEMENT-01.md#binding-gates-cp-qg0110) to every substantive lesson newly admitted or expressly refined in scope. This amendment supersedes conflicting optional language about lesson examples, representation, embedded action and their evidence in CP, QL, MP, the authoring guide and relevant architecture/design standards. It does not reopen unchanged historical lessons, create new stages/roles/approval, change assessment or Practice scope, or authorize publication. Use existing plans and verification evidence.

| Gate | Existing checkpoint and required evidence |
| --- | --- |
| CP-QG01 | CP-02/03: map material outcomes, novice mental models/prerequisites, realistic tester cases and artifacts, misconceptions and learner probes; identify what needs representation. |
| CP-QG02 | CP-03/04: plan and teach a concrete worked example per lesson; support each material outcome with teaching and a probe. |
| CP-QG03–04 | CP-03/05: map at least one meaningful non-prose representation and one embedded learner decision/action with feedback per lesson to the point of instruction. |
| CP-QG05 | CP-04/05/07/09: review located source/render density issues; restructure semantically or record independent, evidence-backed closure. |
| CP-QG06 | CP-05/06/07: distinguish learning fit from feasibility, verify actual component/fallback and compare delivery to pinned design. |
| CP-QG07 | CP-03/04/05/06/08: freeze independent outcomes/probes before producer output and evaluate actual evidence per material outcome. |
| CP-QG08 | CP-07/09 and final AR-08: verify exact-candidate full pages and interaction behavior, affected Summary/PDFs and accessible MP evidence. |
| CP-QG09 | Existing QL/MP and delivery gates: any applicable FAIL, NOT_RUN or BLOCKED stops progression. Use R0–R3 and escalation; no waiver as PASS. |
| CP-QG10 | Existing validation, Website CI and browser tooling: check source/render structures and exact evidence binding; send located diagnostics to reviewers. No automated pedagogical grade. |

## PO amendment — Learning-experience calibration after F01 (2026-12-22 ICT)

Apply the following clarification of existing CP-QG03–08, QL and MP to future admitted lessons and expressly approved refinements. The F01 Preview Pack (PR #89, source `712c5f7`, artifact 17532150588) demonstrated meaningful examples, diagrams and native feedback, but also remaining reading density, repetitive disclosure patterns, teaching diagrams hidden by default and sparse PDF tails (F01-LX-R01–R04). This is a quality calibration, not a new stage, gate, role, component or validation pipeline.

- CP-03/04: design learning progression, prerequisites, realistic evidence and cognitive load before writing/implementing; CP-05/06: choose presentation and feedback per learning objective, with an explicit default/reveal rationale and existing component feasibility. Use the existing handoffs and independent reviews; no additional plan file.
- CP-07–09: inspect actual full lesson and interaction states, not component presence. AR-06 owns outcome-based educational judgment; AR-07 owns actual technical/visual checks; AR-08 independently audits cross-lesson quality and evidence. Route findings to the responsible upstream role, then independently retest the affected outputs. Mít only assigns, coordinates and checks evidence completeness/provenance.
- Keep all hard gates, QL per-lesson threshold and zero unresolved material findings. Non-material improvement suggestions may be recorded without blocking; a material violation cannot be waived by calling it an improvement. The reviewer must give concrete evidence and rationale. No automated pedagogical grade, fixed media/interaction/length quota, new mandatory artifact, standing fixture or extra PO gate.
- For the first subsequently admitted module, AR-08 records in the existing audit/Execution Report whether these four failure patterns recur, what was caught before CP-07, material fixes/retests and any remaining limits. Use this to assess shift-left effectiveness, not to require a new report or score.
- No retroactive Newbie or F01 reopening, automatic F02 admission, task scope expansion, Quiz/Practice rewrite, publication, DB, PROD or main authority. In-flight F01 retains its approved revision and existing mandatory gates; this amendment does not clear missing/stale evidence or existing material findings. Reconcile current applicable revision on the next admitted assignment.

## CP-01 — Rules & Component Research (AR-01)
Inputs: task scope/revision, current applicable rules and amendments, component source/actual contracts, gallery, accepted baseline, audience and objectives. Audit the relevant sources once per batch; capture provenance and conflicts. Output reviewed authoring Playbook (derived, not authority), mandatory envelope vs free body, component capabilities/limitations and anti-patterns. Mít verifies and freezes revision before downstream work. No repeated indiscriminate repo ingestion.

Applicable standard: [knowledge-research-standard.md](knowledge-research-standard.md).

## CP-02 — Knowledge Research (AR-01)
Separate bounded assignment: research each lesson's actual domain, mechanism, relationships, prerequisites, useful examples, limitations, misconceptions, application to testing and credible sources. Verify actual primary docs/standards and platform/version. Map approved objectives and assessed concepts without making bank the ceiling. Hand off verified key knowledge, relevant sources, coverage and material gaps in a form useful to the next role. A separate persisted Research Brief or exhaustive source log is optional when useful; do not create documentation for its own sake. Keep enough evidence to verify material claims or resolve gaps. Knowledge Gap Protocol applies. Mít checks before instructional design.

Applicable standard: [knowledge-research-standard.md](knowledge-research-standard.md).

## CP-03 — Instructional Design (AR-02)
Separate intellectual design from presentation. Choose an appropriate learning approach (mechanism, lifecycle, layered model, worked example, comparison, problem-driven exploration, etc.), identify prerequisite terms and logical ordering, explain why approach fits a novice, integrate examples at point of need and progressively build mental model. Output distinct per-lesson Instructional Plan with rationale, coverage/depth and anticipated misconceptions; not a common heading template. Cross-lesson review for repetitive mechanical narrative, not arbitrary novelty. Independent AR-06 reviews the actual plan against its frozen baseline and supplies the gate decision; Mít routes findings for correction.

Applicable standard: [instructional-design-standard.md](instructional-design-standard.md).

## CP-04 — Knowledge Summary (AR-03)
Verified research handoff + reviewed Instructional Plan + approved scope -> detailed teaching content and a canonical safe Markdown Summary, a concise standalone learning and review resource. Prioritize key ideas, concise definitions, essential mechanisms/relationships, selected examples, terminology and takeaways. Extended narratives, repeated examples and detailed teaching belong in MDX. Use REF-01–04; no fixed body sections/page target; PDF is independently intelligible for revision. Check metadata, locale/fallback, version, source fidelity and actual PDF capability. Preserve approval model: Architect/PO approve canonical knowledge before official publication; candidate-first same-PR delegation only when explicitly authorized (N01 LS exception). Mít verifies/fingerprints Summary before MDX; material scope/knowledge/version conflicts escalated.

Applicable standard: [knowledge-summary-standard.md](knowledge-summary-standard.md).

## CP-05 — Presentation Design (AR-04)
Use the reviewed teaching content and Summary. Map meaningful representations and embedded action/feedback to material outcomes at the point of instruction; record placement, learner behavior, accessible equivalents and rationale. Do not prescribe cards, headings or a new visual system. Visuals must not change meaning; reuse Starlight and tokens.

Applicable standard: [lesson-presentation-standard.md](lesson-presentation-standard.md).

## CP-06 — Component Gap Analysis (AR-04 with AR-05)
Audit actual existing capabilities; prefer existing native Markdown, typed variants or local Figure assets. If repeated/credible future semantic need cannot be met, record a proposal including at least use case, why current solutions fail, expected consumers, reusable contract/variants, responsive/theme/locale/accessibility, gallery, regression and scope. Examples of possible future needs: terminal command/stdout/stderr, JSON viewer, HTTP request/response, database results, file tree, chart, diagram, step sequence. These are not automatically approved tasks. Record learning fitness separately from technical feasibility. Use a safe equivalent that still meets the approved outcome, or block affected dependent work on an unresolved gap; Mít escalates it. No unapproved UI change.

Applicable standard: [lesson-presentation-standard.md](lesson-presentation-standard.md).

## CP-07 — Lesson Implementation (AR-05 with AR-03 as needed)
Implement detailed MD/MDX using actual approved component contracts, source and verified framework versions. Preserve stable IDs, navigation/anchors or compatible links, locale/version/status, Quiz/Practice relationships, PDF and shared runtime. Elaborate without conflicting with Summary. New knowledge or component proposal is not automatic permission. Keep actual scoped file ownership and tests; no invented props. Produce exact-candidate full render and state evidence for the independent gates.

Applicable standard: [lesson-presentation-standard.md](lesson-presentation-standard.md).

## CP-08 — Educational QA (AR-06)
Independent subject-matter and educational review is mandatory; inspect actual Summary, generated PDF and MD/MDX/rendered teaching evidence, not merely reports. Verify technical facts against sources and EDU-01–11; evaluate from the intended learner's perspective. Verify mechanisms, prerequisites, coherence, misconceptions, meaningful examples, transfer, natural flow, bilingual terms, concise standalone Summary and knowledge/assessment consistency. Compare all lessons in batch for copied outline/overly uniform length/example/weak teaching. Per-lesson findings with location/evidence/severity and correction; resolve/retest, no score alone as acceptance. If qualified independent review is unavailable, record NOT_RUN and block dependent work; a producer self-check is not a substitute.

Applicable standard: [lesson-educational-qa.md](lesson-educational-qa.md).

## CP-09 — Technical & Visual QA (AR-07)
Follow [Lesson Technical Validation](lesson-technical-validation.md) for the existing exact candidate, browser/PDF, regression, evidence, correction, AR-08 and Mít handoff gates.

## Execution and handoffs
Use role profile + task assignment contract for each delegated stage, actual tool/capability verification, knowledge gap protocol, current MA v1.3 dynamic multi-instance isolation. Logical phases need not each spawn a child. Mít assigns all substantive work to qualified children. Group compatible stages only when role permissions, context separation and independent gates remain intact. Mít checks evidence completeness and coordinates handoffs, never implements, tests substantively, reviews or issues a substantive PASS. Reuse verified inputs by revision, return gaps to appropriate upstream phase and retest downstream artifacts. No extra PRs or agents from this spec alone. Existing parent-specific scope, single writer, no self-merge and exact gates govern.

Shared knowledge handoff: [Knowledge Research Standard](knowledge-research-standard.md). Module admission, branch/PR, internal handoffs and PO acceptance follow [Module Delivery](../module-delivery/content-module-delivery-workflow-v2.0.md).
