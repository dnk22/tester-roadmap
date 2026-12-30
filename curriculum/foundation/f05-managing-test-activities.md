# F05 — Managing Test Activities — Module Blueprint v1.0

**APPROVED DESIGN / NOT ADMITTED — 2026-12-30 ICT.** PO approved the nine-lesson design, objective mapping, learner briefs, shared synthetic dataset, representation/interaction intent, single conditional capability priority and F05.01 pilot checkpoint. Curriculum design only; no executable task, claim, implementation, component development, publication or deployment authority. Await separate explicit PO admission. Actual execution status belongs to the [task index](../../execution/task-index.md).

## 1. Position, purpose and boundaries

Foundation module 5 of 7. Intended learner: beginning Manual Tester or equivalent learner with Newbie fundamentals, F01 test process/testware, F02 levels/types/SDLC, F03 review and F04 test analysis/design/coverage. Equivalent knowledge recommended, not an access gate. F05 teaches decisions about a tester's own work and collaboration with a project team: what to test first under constraints, how to estimate effort, monitor/control work, report defects and communicate evidence/remaining risks. It is not a course for Test Managers.

Reference: [ISTQB CTFL v4.0.1 syllabus](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf), 2024-09-15, Chapter 5, pp. 47–56. All 16 objectives (4 K1, 9 K2, 3 K3) are covered. No accreditation claim, copied examination items or mandatory syllabus duration. Use plain Vietnamese, introduce canonical English where meaningful and apply current LANG, shared vocabulary, CP/QL and technical requirements.

F04 owns deriving tests and technique-specific coverage; reuse its already approved models, do not reteach all techniques. F05 applies tests in a managed activity; F06 owns testing tools and automation fundamentals, F07 integrated workflow and tools (Jira/TestRail or equivalents, spreadsheets, evidence collection), later Management/QE own advanced strategy, resource/financial/organizational management. No mandatory programming, accounts, paid tools, real credentials, hosted data or external systems. Release authority belongs to the accountable decision-makers; a tester contributes evidence and recommendations, not automatic release authority.

## 2. Ordered lesson tree

Overview and Module Review use existing constructs, not extra lessons. Proposed module identity: foundation-f05 / managing-test-activities; Vietnamese title: Quản lý hoạt động kiểm thử. IDs/slugs are intended conventions subject to actual registry identity validation at admission, not instructions to change established routes.

| Lesson | English title | Vietnamese title | Intended slug |
| --- | --- | --- | --- |
| F05.01 | Test Planning | Lập kế hoạch kiểm thử | test-planning |
| F05.02 | Risk Management | Quản lý rủi ro | risk-management |
| F05.03 | Test Effort Estimation | Ước lượng công việc kiểm thử | test-effort-estimation |
| F05.04 | Test Case Prioritization | Ưu tiên Test Case | test-case-prioritization |
| F05.05 | Test Pyramid & Testing Quadrants | Test Pyramid và Testing Quadrants | test-pyramid-testing-quadrants |
| F05.06 | Configuration Management | Quản lý cấu hình | configuration-management |
| F05.07 | Defect Management | Quản lý lỗi | defect-management |
| F05.08 | Test Monitoring & Control | Theo dõi và kiểm soát kiểm thử | test-monitoring-control |
| F05.09 | Test Completion & Reporting | Hoàn tất và báo cáo kiểm thử | test-completion-reporting |

Use the practical order above: configuration and defects precede monitoring/reporting so learners have meaningful evidence. Test strategy and approach are brief distinctions in F05.01, not a separate advanced lesson.

## 3. Objective coverage and verification intent

| CTFL objective | Level | Lesson | Checkable evidence |
| --- | --- | --- | --- |
| FL-5.1.1 | K2 | 01 | Evaluate purpose, scope and missing content in a sample test plan. |
| FL-5.1.2 | K1 | 01 | Recognize tester contributions to iteration/release planning. |
| FL-5.1.3 | K2 | 01 | Classify and justify entry/exit criteria against a stated situation. |
| FL-5.1.4 | K3 | 03 | Independently compute effort using ratio, extrapolation and three-point examples; explain assumptions; recognize Wideband Delphi process. |
| FL-5.1.5 | K3 | 04 | Construct an executable priority order using risk, coverage or requirements and respect dependencies/time/resources. |
| FL-5.1.6 | K1 | 05 | Recognize pyramid levels and tendencies, not fixed mandatory proportions. |
| FL-5.1.7 | K2 | 05 | Classify appropriate test activities by quadrant with justification. |
| FL-5.2.1 | K1 | 02 | Identify a risk level from given likelihood and impact model. |
| FL-5.2.2 | K2 | 02 | Distinguish product vs project risk in unfamiliar situations. |
| FL-5.2.3 | K2 | 02 | Explain implications for scope/depth of testing. |
| FL-5.2.4 | K2 | 02 | Select and justify suitable risk responses and monitoring. |
| FL-5.3.1 | K1 | 08 | Recognize metrics, their definitions and denominators; applied extension calculates them and responds to deviations. |
| FL-5.3.2 | K2 | 09 | Distinguish purpose/content/audience of progress and completion reports. |
| FL-5.3.3 | K2 | 09 | Communicate testing status with relevant evidence and limitations. |
| FL-5.4.1 | K2 | 06 | Explain how configuration management enables reproducibility and trustworthy results. |
| FL-5.5.1 | K3 | 07 | Prepare a reproducible, evidence-based defect report from observed behavior. |

K3 requires actual application or artifact creation, not merely identifying definitions. Learning Vocabulary and QP/PP keys must use verified CP knowledge and exact stated cases, never create a competing curriculum. All examples are original synthetic teaching models, not observed hosted behavior or test evidence.

## 4. Shared teaching case — Project B checkout release

Continue [F04 Project B](f04-test-analysis-design.md#4-shared-teaching-cases-and-exact-model-facts), specifically B01–B05. The following is a synthetic release exercise, not an actual TesterLab application or real shop. Preserve existing business facts: integer quantity 1–10 inclusive; membership OR merchandise subtotal >= 500,000 VND waives 30,000 VND delivery fee; Pending payment -> Paid on pay, Paid -> Completed on receive, Pending payment -> Cancelled on cancel; other state/event pairs rejected without state change. B05 fee shown in review before confirmation and scoped synthetic fee-display threshold <= 2 s in the specified environment only. No invented refund, retry, geographic fee or further validation rules. No real payment/provider calls. Scope checkout quantity, delivery fee, simplified order states and scoped display criterion; real provider integration remains out of scope.

Sample planning assumptions: one tester, a synthetic TEST build, clarified test basis B01–B05 and approved fixtures. Entry examples: correct build, clarified requirements, necessary environment/data. Exit examples: agreed risk-prioritized checks executed, no unaddressed blocking condition under the stated decision policy, remaining gaps and defect risks transparently communicated. Criteria are example negotiated conditions, not universal rules or automatic release approval. Planning and estimation can change when constraints or assumptions change.

### Risk register

This illustrative ordinal 1–5 model multiplies likelihood and impact; low 1–7, medium 8–14, high 15–25. Scores and thresholds are exercise assumptions, not probabilities or mandatory organizational norms. Explain risk response, monitoring and residual risk; a high score does not prescribe an arbitrary test count.

| Risk | Product risk | Likelihood | Impact | Score | Initial level |
| --- | --- | ---: | ---: | ---: | --- |
| R01 | Incorrect delivery fee | 4 | 5 | 20 | High |
| R02 | Invalid quantity accepted | 3 | 4 | 12 | Medium |
| R03 | Invalid order state transition | 3 | 5 | 15 | High |
| R04 | Fee display too slow | 2 | 3 | 6 | Low |

Separately PR01 is a **project risk**: missing separate cancellation test fixture could delay execution; synthetic L=3, I=4, score=12 if using the same illustrative scale. Do not conflate a project constraint with a product defect.

### Test case register and simulated result snapshot

All planned effort is illustrative execution effort in minutes (not full test effort). Requirements and predicted outcomes are explicit; the simulated results are a separate later training snapshot, not output from running the model or a website. Never present them as real acceptance evidence.

| Case | Basis / risk | Input or precondition and expected behavior | Planned minutes | Simulated status |
| --- | --- | --- | ---: | --- |
| TC01 | B01 / R02 | q=0: reject | 10 | Pass |
| TC02 | B01 / R02 | q=10: accept | 10 | Pass |
| TC03 | B01 / R02 | q=11: reject | 10 | Pass |
| TC04 | B02 / R01 | Member, subtotal 499,000 VND: fee 0 | 12 | Pass |
| TC05 | B02 / R01 | Nonmember, subtotal 499,000 VND: fee 30,000 VND | 12 | Fail |
| TC06 | B02 / R01 | Nonmember, subtotal 500,000 VND: fee 0 | 12 | Pass |
| TC07 | B03 / R03 | Synthetic order Pending payment, pay event: Paid | 15 | Pass |
| TC08 | B03 / R03 | Same order after TC07, receive: Completed | 15 | Not Run |
| TC09 | B03 / R03 | Separate Pending payment order, cancel: Cancelled | 10 | Blocked |
| TC10 | B05 / R04 | Stated synthetic basket/environment; opening review until fee displayed <= 2 s | 20 | Not Run |

Total planned execution effort = 126 minutes. TC08 depends on TC07 **within this exercise** because they reuse one order; do not teach that all tests or all state-transition cases require that dependency. TC09 blocked because its separate cancellation fixture is missing (PR01); do not label a blocked test as a product failure. TC05 simulated observed behavior: nonmember, merchandise subtotal 499,000 VND, review screen showed fee 0 VND instead of 30,000 VND. A fee undercharge is a possible product impact; no invented root cause, screenshots, logs, precise observed timestamps or reproducibility count. For a defect report give the explicit synthetic environment/build (e.g. TEST build 1.4.2, fixture B02, nonmember, stated subtotal), steps to reach review, expected, observed, B02/TC05 trace, available evidence and missing observations. Severity/priority justified against impact and project context; confirmation requires new evidence.

Separate workshop planning from result snapshot: before execution choose an 80-minute budget subset and order, satisfying TC07 before TC08 whenever TC08 is chosen. For a separate requirements-priority exercise the synthetic stakeholders assign B02 and B03 priority 1 (highest), B01 priority 2 and B05 scoped display-time criterion priority 3; these are explicit exercise inputs, not inferred from risk scores. No fixed tie-break within equal priority; justify the choice. Multiple valid orders; compare risk/requirements/coverage and effort. To demonstrate coverage-based prioritization, use explicitly named model items (e.g. B01 three partitions, B02 four full-rule items, B03 valid transition items) and incremental unique items for a fixed stated criterion; do not sum different denominators as a universal coverage score. TC04–06 omit the member/subtotal >= 500,000 VND full rule; TC01–03 cover B01 partitions but not the entire boundary coverage set. TC07/08/09 each corresponds to a distinct valid B03 transition (TC09 blocked, TC08 not run in resulting snapshot). Not every risk or requirement is adequately tested merely because a related case ran.

### Monitoring and reporting calculations

Snapshot: 10 planned; 6 Pass, 1 Fail, 1 Blocked before execution, 2 Not Run. Define successfully completed execution attempts for this simplified model as Pass+Fail (7); Blocked is a separate non-executed status for the given fixture. Executed/planned = 7/10 = 70%; Pass Rate among Pass/Fail = 6/7 = 85.7% (one decimal); Blocked/planned = 1/10 = 10%; Not Run/planned = 2/10 = 20%. Label denominator and status convention, no "80% executed" claim, no conflation with coverage, no assertion that 85.7% means product quality or release readiness. Real tool definitions can differ; use clearly specified denominator. Planned estimate is not actual effort and 80-minute workshop is not the actual result snapshot's time. R01 highest score has simulated Fail; report R03 TC08 Not Run, TC09 Blocked and R04 TC10 Not Run; identify missed test items and residual uncertainty; propose confirmation/targeted regression when fix available, resolve fixture and communicate tradeoffs. Decision-maker, not tester or a pass-rate threshold, decides release under stated policy.

## 5. Per-lesson brief (binding knowledge/evidence; flexible design)

Each reserved transfer check uses a scenario distinct from the teaching case and its worked examples, with independent expected evidence. CP chooses placement, concrete data and format; checks must assess each mapped outcome without reusing the worked answer. Representations below are instructional intent, not a mandatory lesson outline or page layout. No forced component, figure or word quota. Shared CP/QP/PP rules remain binding.

### F05.01 — Test Planning

Learner: understands test process, testware and cases from F01/F04.
- Outcomes: (O1) evaluate purpose and essential content of a test plan (scope/objectives, approach, resources, schedule, dependencies, risks, criteria); (O2) classify entry vs exit criteria and explain implications; (O3) recognize tester contributions to iteration/release planning (testability, acceptance criteria, risks, estimates, dependencies).
- Misconceptions: plan is merely a test-case list; exit criteria imply zero defects; entry and exit criteria are universal fixed rules. Strategy vs approach vs plan only brief orientation, not advanced management.
- Mental model/representation: an annotated authentic-style miniature Test Plan linking objectives, scope/out-of-scope, approach, constraints, start readiness and agreed completion criteria. Use readable existing table/card/diagram; actual choices and feedback for missing/poor criteria as appropriate. No required new component.
- Excluded: organizational strategy, detailed budget/staffing, tools or contracts.
- Reserved check: unfamiliar clinic appointment release: incomplete plan and candidate criteria; O1 identify material omissions with rationale, O2 classify given readiness/completion criteria and explain blocked readiness, O3 identify tester input at iteration/release planning. Expected content is context-specific, not exact template memorization.

### F05.02 — Risk Management

Learner: understands requirements, product behavior and coverage. 
- Outcomes: (O1) categorize product/project risk and identify risk level from stated L/I; (O2) explain how risk affects scope/depth, priorities and choice of tests; (O3) justify mitigation/other response, monitoring and residual uncertainty.
- Misconceptions: risk score equals defect severity or probability; tested risk eliminated; project risk is a product defect.
- Mental model/representation: actual two-dimensional likelihood x impact matrix with labeled axes, scale/threshold legend and worked points; lifecycle identify/assess/respond/monitor; learner places/evaluates new risk and receives rationale. Required semantic matrix, not prose replacement. Reuse tables, existing diagrams/actions or local asset before any new reusable component; static matrix plus meaningful exercise acceptable. Color not sole signal.
- Excluded: financial quantification, organizational risk governance.
- Reserved check: synthetic ticket reservation release: O1 classify product misallocation vs delayed test data and compute level from supplied L/I, O2 justify deeper testing for important risks, O3 choose mitigation/monitoring response and name remaining uncertainty.

### F05.03 — Test Effort Estimation

Learner: recognizes preparation, design, implementation, execution, investigation, confirmation, reporting and completion effort.
- Outcomes: (O1) distinguish ratio/history, current-project extrapolation, Wideband Delphi (Planning Poker as related example), three-point estimation by evidence source and process; (O2) independently calculate ratio, extrapolation and weighted three-point effort with units; (O3) explain assumptions, uncertainty and distinction of person-hours vs elapsed duration. Estimation is prediction, not guaranteed commitment.
- Misconceptions: estimate equals running-time only; person-hours automatically equal elapsed time; average blindly extrapolates across different work; calculator use alone proves K3.
- Mental model/representation: show inputs, computation, units and meaning. Teaching examples: historical test/development effort ratio 0.4 x 30 h = 12 h; current project 4 comparable cases observed 32 min, 6 remaining at same rate = 48 min execution only; three points optimistic 4 h, likely 8 h, pessimistic 18 h -> E=(4+4*8+18)/6=9 h, SD=(18-4)/6=2.33 h under this model. Wideband Delphi independent estimates, discuss reasons/outliers, independently re-estimate toward consensus; not merely mean. Existing formulas/table/answer-hidden exercise sufficient; no dedicated calculator required. Learner must solve unseen numbers unaided before worked feedback.
- Excluded: complex CPM, staff allocation, financial costing, statistical guarantees.
- Reserved check: new course enrollment feature: O1 select technique for historical vs observed vs expert inputs; O2 solve 48 h development x 25% = 12 h; 5 comparable cases took 45 min, 7 remaining = 63 min; O=2,M=5,P=14 h -> E=6 h (SD=2 h if asked). O3 name comparability/unchanged-speed assumptions, overhead omitted where execution-only, estimate not binding schedule. Do not reveal answers before independent attempt.

### F05.04 — Test Case Prioritization

Learner: knows risk, test cases, coverage, effort.
- Outcomes: (O1) apply risk-, coverage- (including additional unique coverage) and requirements-based strategies on explicitly mapped items; (O2) build justified executable order/subset under budget, dependencies and resources; (O3) identify uncovered items/untested high-risk work and remaining uncertainty.
- Misconceptions: highest priority always runs first despite predecessor; sum individual coverage regardless of overlap; one universal order; highest risk automatically means largest coverage.
- Mental model/representation: meaningful Prioritization Workshop using §4 register with 80 min budget, TC07 predecessor for TC08 and defined risk/coverage/requirement priority labels; per §6, choose/order actual cases, feedback for time, dependencies, unique criterion items and risks/unexecuted work. Treat priority objectives explicitly; no false single answer for multiple feasible justified choices. Distinguish preference from hard constraint. A bounded static ordering exercise with transparent worked comparison/feedback is acceptable if it preserves the meaningful decision, not hidden simplification; if impossible with current contracts seek scoped approval.
- Excluded: advanced schedule optimization algorithms, engine work, real financial systems.
- Reserved check: separate synthetic banking scenario with bounded cases, durations, unique coverage sets, stakeholder priorities and predecessor constraint (new unrelated examples, no real accounts). O1 choose order under separately stated strategies/coverage criterion, O2 ensure time and predecessor, O3 identify missed items and justify tradeoff. PP/QP validate alternative acceptable solutions independently.

### F05.05 — Test Pyramid & Testing Quadrants

Learner: understands test levels/types in F02.
- Outcomes: (O1) recognize pyramid's layers and relative granularity/speed/typical number, explain why shape is contextual; (O2) classify example activities under Quadrants' business/technology-facing and supporting-team/critiquing-product dimensions.
- Misconceptions: required 70/20/10 ratio; all E2E automated or all unit tests exclusively tester work; Q1–Q4 chronological stages; test levels/types mutually exclusive by quadrant.
- Mental model/representation: mandatory actual semantic pyramid shape and labeled two-axis 2x2 grid (Q1 technology/support; Q2 business/support; Q3 business/critique; Q4 technology/critique). Example unit/component, story/functional, exploratory/usability and performance/security activities respectively as illustrative rather than exclusive. Learner classifies examples with explanation; no new component needed.
- Excluded: automation framework/industry strategy, hard universal proportions.
- Reserved check: inventory management feature: O1 explain limitations of E2E-only coverage and suitable lower-level examples; O2 classify example checks by quadrant using both axes, justify why category is contextual.

### F05.06 — Configuration Management

Learner: understands build, environment and Git at Newbie level (N09).
- Outcomes: (O1) identify and trace test object version/build, environment/configuration, requirement, testware/data and result/evidence; explain change control/baseline relevance; (O2) assess whether old result can be reused after change and identify information/reverification needed.
- Misconceptions: same URL means same build; unchanged test case means old PASS valid; feature flag/config cannot affect output.
- Mental model/representation: trace relationship requirement v2 -> identified TEST build/config -> test case/data -> result/evidence; compare changed build/flag and evidence binding. Existing diagram or table, no Git CLI rerun.
- Excluded: server, Git and CI/CD configuration or advanced configuration products.
- Reserved check: two testers at same URL used different build IDs/flags. O1 identify evidence fields needed to compare; O2 explain why results cannot automatically be treated as equivalent, identify targeted recheck or uncertainty.

### F05.07 — Defect Management

Learner: distinguishes error/defect/failure and expected/actual results.
- Outcomes: (O1) prepare actionable reproducible defect report with short title, context/build/env/data, steps, expected/observed, evidence/reference and justified severity/priority with unknowns; (O2) distinguish severity vs priority under context; (O3) explain lifecycle, triage, fix/confirmation, possible reopen/duplicate/reject/defer/closure (example lifecycle, not universal workflow).
- Misconceptions: severity always equals priority; actual observation proves technical root cause; fix commit equals confirmed result; all defects follow one linear lifecycle.
- Mental model/representation: readable lifecycle with explicit branches, good vs poor report comparison grounded in TC05; learner writes or completes report from observable facts, feedback keyed to rubric, not fake auto-scoring. Never demand unprovided screenshot/log/root cause.
- Excluded: mastery of Jira, advanced RCA and real credentials.
- Reserved check: new appointment scheduling anomaly with provided requirement, data, build, reproduction and observation. O1 create report with expected/actual and sanitized evidence references; O2 justify severity/priority or identify missing business context; O3 choose confirmation/triage next action given state. Distinguish observed from hypothesized; no copied TC05 report.

### F05.08 — Test Monitoring & Control

Learner: understands plan, case results, configuration and defects.
- Outcomes: (O1) recognize/calculate standard basic metrics (progress, results, defect/coverage/risk/effort metrics where given, named numerator/denominator); (O2) distinguish monitoring observation vs control action; (O3) interpret deviation and propose action reflecting constraints and uncertainty. CTFL K1 metrics recognition plus applied TesterLab extension.
- Misconceptions: Blocked always executed; pass rate measures progress/coverage/quality; planned effort is actual time; one number decides release.
- Mental model/representation: readable status distribution and separate execution progress vs pass rate using §4 snapshot, show Blocked and Not Run separately; progress over time only when data is explicitly given (no invented trend), compare plan and observed state. Table/chart or existing component; no new dashboard requirement.
- Excluded: advanced analytics, management dashboard tools.
- Reserved check: new synthetic run with 20 planned, 9 Pass, 3 Fail, 4 Blocked before execution, 4 Not Run. O1 calculate executed/planned 12/20=60%, Pass/(Pass+Fail)=9/12=75%, Blocked 4/20=20%; O2 distinguish observation from action; O3 propose targeted unblock/reprioritize and report limits; no release conclusion solely from percentages.

### F05.09 — Test Completion & Reporting

Learner: understands metrics, defect status, exit criteria and remaining risk.
- Outcomes: (O1) distinguish progress/completion report purposes, content, timing and audience (test team, stakeholders); (O2) synthesize evidence-based status against scope/criteria, deviations/defects, unexecuted work and remaining risk; (O3) communicate decision-useful recommendation with uncertainty and appropriate authority, including completion activities (retaining testware, handover and lessons learned as appropriate).
- Misconceptions: completion all cases PASS; reporting just metric screenshots; tester automatically authorizes release; absence of evidence equals safety.
- Mental model/representation: from case/defect/metrics and agreed criteria to compact audience-appropriate report; separate actual status and proposed actions. Compare progress and completion report for same synthetic case; no duplicate F05.08 calculations lesson.
- Excluded: release governance, executive organizational reports, mandatory external tooling.
- Reserved check: separate synthetic subscription feature with explicitly given incomplete results, unresolved high-risk issue and constraints. O1 select report type/content/audience; O2 summarize evidence, criteria gaps and residual risk; O3 give recommendation and next decision/action to PO without fabricating PASS or exercising release authority.

## 6. Representation and component scope

Actual CP investigates current component registry/source/gallery and proposes meaning-preserving reuse first. Required semantic forms: F05.02 two-dimensional risk matrix; F05.05 pyramid geometry and labeled quadrants; F05.04 consequential selection and ordering with feedback; F05.07 lifecycle and learner-authored report. F05.03 requires independent worked calculations rather than mandatory Calculator; F05.08 clear status/denominators rather than mandatory Dashboard. F05.01 miniature plan, F05.06 trace and F05.09 report comparison are pedagogical intents, not fixed outlines.

| Candidate | Priority | Conditional decision |
| --- | --- | --- |
| Test Prioritization Workshop | High | Sole priority for investigating a possible reusable gap; reuse current contract if feasible |
| Risk Matrix | Medium | Use existing table, diagram, interaction or local asset; no new component by default |
| Estimation Calculator | Low | Formulas, tables, independent exercise and feedback preferred |
| Test Metrics Dashboard | Low | Existing table/chart preferred |

Prioritization capability intent if a genuine gap is demonstrated: bounded stable case IDs, time costs, dependency graph, explicit risk/requirement priority and criterion-specific coverage sets. Validate unique IDs, nonnegative durations, acyclic dependencies, unknown references and inputs; choose/order items, show consumed/remaining budget, invalid predecessor, unique coverage for the named criterion, unexecuted cases/risk and explanation; distinguish planning from simulation or real execution. Accept multiple justified feasible choices and identify infeasible plans without prescribing one answer. Clear/reset choices and preserve isolated state. Existing tokens/layout, keyboard/touch/responsive and readable JS-disabled equivalent; do not substitute a toggle-only action. Actual wrong/correct/alternative choices, reset, isolation, overflow/mobile, theme and feedback evidence under current CP gates; no accessibility or learning PASS by assertion. Follow [CP-R08 component gap protocol](../../docs/content-production/lesson/presentation.md) and [Module Delivery](../../docs/delivery/module-delivery.md). No component task, architecture/runtime/DB/storage/engine expansion, new dependency or separate PR authorized here; if approved ordinary scope cannot achieve learning intent escalate with evidence rather than create speculative capabilities. Other representations use actual existing contracts, flexible placement and reasonable static or interactive forms. Summary/PDF retains knowledge, needed models, examples and scope/limits independently of JS.

## 7. Quiz and Practice direction

QP consumes verified CP handoff. Cover all applicable objectives; K3 prompts require calculations, feasible ordering or report construction/assessment, with separate unbiased answer keys and independent review. Avoid recall-only bank, visible answers pre-attempt and reuse of worked examples as transfer evidence; choose meaningful distractors and no fixed question count.

PP-01 assesses **Test Management Workshop** as a candidate integrated applied activity on a new synthetic scenario distinct from Project B and reserved checks. Potential sequence: risk identification, miniature plan, estimate/priority with constraints, interpret provided simulated results, prepare defect report, completion recommendation/remaining risk. Select none/one/several or appropriate embedded activity based on verified CP knowledge, available contracts and learning value; justify decision, no count quota or forced standalone exercise. Do not claim a hypothetical result as real test evidence or an auto-score for free text without a valid assessment contract. No new Practice/Quiz engine, schema, external tools/accounts or hosted operation.

## 8. F05.01 Harness pilot and mandatory expansion checkpoint

At **future explicit admission**, pin current approved post-PR #145 governance revision and actual base. One module parent, one eventual integration PR to dev by default; no separate pilot parent or PR. F05.01 is first pilot if Standard risk is verified; if risk is high/unknown use the applicable separate checkpoints rather than force Standard. Apply scoped assignment context, OPT-01 compatible packaging, current execution receipt/compact human report, editorial lint, current CP-QG, QL, MP, ER and independent reviews; CP-08 fresh-context learner remains optional diagnostic under approved policy, not replacement for expert review; applicable mandatory QP/PP answer-hidden and all other existing gates remain. No fictitious telemetry, roles, verdicts or CI.

**Stop before expanding substantive lesson production to F05.02–F05.09.** Provide F05.01 exact reviewable rendered lesson (including relevant mobile/theme/JS-disabled evidence and Preview/PDF/summary as applicable), independent findings/verdicts, scoped gate evidence and actual pilot observations to Architect/PO. Compare with comparable F04 evidence adjusting for risk and complexity: resolver-required words (not tokens), actual role reads if known, meaningful findings by severity, gate omissions, correction/rework, assignments/checkpoints, metadata/audit overhead, actual waits/runner time if measured. Unavailable facts UNKNOWN. No paper-only pilot, automatic continuation or forced diagnostic retries. Architect reviews actual render and recommends; explicit PO decision authorizes expansion. If quality/evidence worsens attributable to optimization, stop and restore prior approved scoped policy safely if directed; preserve valid evidence. Keep one parent and same PR; neither pilot acceptance nor later lesson production is source integration/publication acceptance.

## 9. Future module acceptance focus

Under existing gates check all 16 objective mappings and actual K3 application, exact consistent F04 business assumptions/IDs, independent recalculation of effort/coverage/metrics and answer keys, explicit simulated vs actual results, risk assumptions/limitations and documented justified choices. Verify real render and media, no answer exposure, meaningful feedback and accurate voice/vocabulary, standalone Summary/PDF, applicable QP/PP checks and integrated QA. Require exact CI and independent product/audit verdicts plus explicit PO merge/authorized publication per current policy. This file creates no new gate except the expressly approved F05.01 expansion hold, no implementation permission or acceptance claim.

Current disposition: **APPROVED DESIGN / NOT ADMITTED**. Separate explicit PO instruction required before creating or claiming F05-DEVELOPMENT or starting any implementation.
