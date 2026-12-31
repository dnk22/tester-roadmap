# F06 — Test Tools & Automation Fundamentals — Module Blueprint v1.0

**APPROVED DESIGN — 2026-12-31 ICT.** PO approved the three-lesson design and requested Git integration and assignment to Mít. Execution authority and state are separate in the [task index](../../execution/task-index.md); this blueprint grants no implementation, claim, shared-component, publication or deployment authority by itself.

## 1. Purpose and boundaries

Foundation 6 of 7. Beginning Manual Tester or equivalent learner with Newbie (especially N04/N09) and F01–F05 knowledge: test process, test data, expected/actual results, test levels/types, static and dynamic testing, test design, regression, risk, evidence and configuration. Equivalent knowledge recommended, not a hard gate. Teach selection of tools, the mechanism of automated checks, benefits/limitations, and reasoned manual/automation decisions; not a vendor catalogue or a course in writing automation code.

Primary reference: [ISTQB CTFL v4.0.1 syllabus](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf), 2024-09-15, Chapter 6 pp. 58–60; two official objectives (one K2, one K1). The assertion model, result interpretation and decision/economic examples are TesterLab applied extensions, not additional CTFL K3 objectives. No certification/accreditation claim or copied exam items. Follow current LANG, Learning Vocabulary and CP/QL standards. F07 owns integrated workflow/hands-on tools; Web/API/Mobile/DB and Test Automation own technical tool usage, programming, scripts/frameworks/fixtures/CI configuration; Management/QE own advanced strategy/ROI and AI-assisted quality engineering. No separate AI tools lesson. No required install, external account, license, credentials, real service calls, programming or new backend.

## 2. Ordered lesson tree

Overview and Module Review use existing constructs. Proposed module identity foundation-f06 / test-tools-automation-fundamentals; Vietnamese title: Công cụ kiểm thử và nền tảng kiểm thử tự động. Verify actual stable registry identities before implementation.

| Lesson | English | Vietnamese | Intended slug |
| --- | --- | --- | --- |
| F06.01 | Test Tools | Các công cụ hỗ trợ kiểm thử | test-tools |
| F06.02 | Test Automation Fundamentals | Nền tảng kiểm thử tự động | test-automation-fundamentals |
| F06.03 | Automation Decisions | Lựa chọn phạm vi kiểm thử tự động | automation-decisions |

## 3. Objective mapping

| Objective | Level | Lesson / evidence |
| --- | --- | --- |
| FL-6.1.1 | K2 | .01 explain tool categories, select a suitable category for a new testing activity and justify purpose/limitations |
| FL-6.2.1 | K1 | .02 recognize benefits and risks of tool adoption/automation; .03 reinforce through scenario decisions |

TesterLab extensions: .01 practical tool-selection criteria; .02 reconstruct an automated check and distinguish the assertion outcome from conformity to a known requirement, .03 choose reasoned candidates, independently compare simplified effort and interpret unreliable/nonexecuted results. QP/PP use verified CP knowledge, distinguish official and applied objectives and do not duplicate the research.

## 4. Shared synthetic Project B checkout context

Continue [F04 Project B](f04-test-analysis-design.md) and [F05](f05-managing-test-activities.md), not a live website or evidence. Preserve integer quantity 1–10 inclusive, membership OR merchandise subtotal >= 500,000 VND waives otherwise 30,000 VND delivery fee, Pending payment -> Paid on pay, Paid -> Completed on receive, Pending payment -> Cancelled on cancel; other state/event pairs rejected without change. No new business/provider/retry/refund rules. A nonmember with merchandise subtotal 499,000 VND expects 30,000 VND fee at order review. Actual 0 VND is the F05 synthetic TC05 failure. Do not invent a screenshot, log, root cause or real payment.

For the assertion exercise choose actual fee and assertion expected fee independently from {0, 30,000}. Assertion checks equality of those two values; requirement conformance checks actual fee against the independent stated rule 30,000. Four states:

| Actual VND | Assertion expected VND | Automated result | Product behavior for this requirement | Teaching point |
| ---: | ---: | --- | --- | --- |
| 30000 | 30000 | Pass | Conforms | Correct narrow check |
| 0 | 30000 | Fail | Does not conform | Correct check detects anomaly |
| 0 | 0 | Pass | Does not conform | False confidence due to incorrect expected value |
| 30000 | 0 | Fail | Conforms | Incorrect assertion creates misleading failure |

No global product quality/release conclusion from one check; assertion error is not a proven product defect. Automation can support many activities beyond execution.

For .03 illustrative time comparison: manual 8 min/run; automated 2 min/run + fixed setup 60 min + assumed 12 min maintenance for the stated comparison horizon; comparable scope, repeated checks, same units and assumed costs. M(n)=8n, A(n)=72+2n; at 10 runs 80 vs 92, at 12 equal 96, at 20 160 vs 112 (48 min difference). Automation saves time for integer n > 12 under this model only. Explicitly qualify maintenance, analysis, training, reliability and opportunity cost; these are hypothetical minutes, not observed labor, universal threshold, financial ROI or guarantee. Do not confuse run time, tester effort and elapsed duration. Compare like-for-like under explicit simplifying assumption that all listed minutes represent comparable effort; note that unattended execution differs in practice.

## 5. Per-lesson briefs (binding knowledge/evidence; flexible design)

Reserved checks are separate unfamiliar scenarios/inputs, not the teaching case or worked answer. The lesson author chooses placement and details within approved intent; exact independent answer keys and QP/PP transfer coverage follow current gates.

### F06.01 — Test Tools

Prerequisites: F01 test activities/testware, F02 testing levels/types, F03 static testing, F04 analysis/design, F05 management, N09 build/environments.

- Outcomes: O1 explain how categories support actual testing tasks (FL-6.1.1); O2 choose a suitable tool type and justify context, compatibility, integration, cost/training/maintenance, support, security/access/data/constraints (applied). Distinguish a tool supporting testing from automated testing; tools can span categories and vendors are examples, not requirements.
- Content: cover management (requirements/cases/defects/configuration), static testing (reviews/static analysis), test design/implementation (case/data/procedure generation), automated execution/coverage, nonfunctional testing, DevOps delivery/build/CI, collaboration, scalable/standardized deployment/environments (VMs/containers), and other aids (spreadsheet). Distinguish measuring coverage and executing tests. Illustrative products: Jira, TestRail, SonarQube, spreadsheets, Playwright, JaCoCo, JMeter/k6/ZAP, GitHub Actions/Jenkins, Slack/Confluence, Docker/VM; CP verifies claims against official material where necessary, avoid implying one exclusive category or identical capabilities. No mandatory vendor use, product-specific tutorial or list memorization.
- Misconceptions: tool equals automation; tool determines quality; product name suffices as justification; a tool supports every objective; tool purchase guarantees benefit.
- Representation/action: actual work-to-tool mapping organized by test activity and output, not a wall of vendor logos. Native table/diagram/current contracts; use actual ScenarioChoice if suitable, with scenario, meaningful choices and feedback after selection. Example: evaluate response under specified concurrent load; performance tool class; distinguish from management/analysis. At minimum one meaningful independent tool-selection action with rationale; format flexible.
- Excluded: installation, account creation, product tutorials, advanced procurement, code and professional tool certification.
- Reserved check: clinic scheduling release needs (i) review an ambiguous requirement, (ii) generate repeatable test data, (iii) exercise concurrent booking load, (iv) trace build and issue. O1 identify categories and outputs; O2 justify a tool selection with stated platform/access/cost constraints and explain why other candidates do not meet this task. No exact vendor name required.

### F06.02 — Test Automation Fundamentals

Prerequisites: expected/actual results, test case/test data, regression; .01 distinction between support and execution.

- Outcomes: O1 reconstruct automated check setup -> action -> observation -> comparison/assertion -> reported result and distinguish automation from manual execution (extension); O2 identify benefits and risks (FL-6.2.1); O3 independently interpret correct/incorrect assertions and distinguish narrow automation outcome vs conformance to requirement (extension).
- Content: verification depends on appropriate oracle/expected result, data, environment and test implementation. Benefits: repeatability, reducing routine work and simple human error, faster feedback, objective measurements/coverage where appropriate, better access to test data/reporting and more time for deeper testing. Risks: unrealistic expectations, underestimated introduction/training/maintenance/process change, using unsuitable tool instead of manual work, loss of critical judgment/overreliance, vendor/support or abandoned/changing open source, platform incompatibility, regulatory/safety constraints; include script/data/env faults and distinguish uncertainty from product anomaly. Do not redefine automation as exclusively UI scripts.
- Misconceptions: automation replaces testers, Pass means bug-free/requirement conformance, Fail proves product defect, tools independently know business intent.
- Required semantic representation: show the actual automated-check mechanism with input/action/observation/expected vs actual/assertion/output connected in causal order; side-by-side values and independent requirement comparison, not prose alone. Required consequential learner action with feedback on all four §4 cases: predict or choose actual/assertion expected values, observe both verdicts and reasoning; distinguish wrong oracle from product anomaly and narrow scope. Check existing contracts first; conditional Assertion Simulator is priority gap investigation per §6. Do not reveal a decision answer before attempt except in a worked demonstration. Static worked example plus genuine independently reviewed equivalent action acceptable only if it preserves dual-result reasoning and transfer; no generic answer reveal substituted for a materially needed mechanic. Accessible persistent evidence and JS-disabled equivalent.
- Excluded: writing scripts, frameworks, language syntax, CI setup, real providers, full oracle theory.
- Reserved check: separate course enrollment requirement fee exactly 120,000 VND, actual 150,000 and assertion 150,000 (Pass but wrong); actual 120,000 and assertion 150,000 (Fail but requirement conforms). O1 identify preparation/action/observation/comparison; O2 distinguish benefits and adoption risks in an unfamiliar scenario; O3 predict and justify both outcomes and name what still needs investigation. In assessment hide answers until attempt.

### F06.03 — Automation Decisions

Prerequisites: .02 mechanism and risks, F04 test cases, F05 risk/estimation/priorities.

- Outcomes: O1 decide which checks to automate, retain manual or combine based on recurrence, stability, observable oracle, value/risk, constraints and human judgment (extension reinforcing FL-6.2.1); O2 independently compare total simplified effort and explain assumptions/limits (extension); O3 interpret failure, setup nonexecution, intermittent results and all-pass snapshots, propose appropriate next investigation or remaining uncertainty (extension).
- Content: compare recurring deterministic regression and data-heavy repeatable checks vs exploratory, subjective UX, evolving requirements and one-off checks. Examples not universal rules: Project B quantity/fee/state regression may be automation candidates with reliable independent data; exploration/manual judgment complements automation; tool-assisted performance can be valuable. Automation result alone does not establish product quality or bug/root cause. Failed setup/no execution not product Fail; exact result status depends on tool/convention; distinguish observed evidence from hypotheses. Flaky test intermittent under comparable conditions, investigate environment, timing, data/script/product; rerun-to-green is not resolution. All Pass says only that executed checks passed their assertions for their scope, not that untested areas are safe.
- Misconceptions: automate every case, highest financial/risk value always means good candidate, automated is always cheaper, retries until Pass repair flakiness, all checks green means release-ready.
- Representation/action: decision comparison based on concrete candidate attributes and feedback supporting multiple justified choices. Show explicit side-by-side effort and setup/maintenance assumptions; simple graph/table of total minutes vs runs with labeled intersection/equality and independent unseen calculation. An existing chart/table plus answer-hidden exercise sufficient, optional calculator not mandated. Use actual synthetic run/result examples with status, evidence and rationale. No mandatory new component.
- Excluded: advanced ROI, staffing, pipeline authoring, framework maintenance implementation or vendor-specific result semantics.
- Reserved check: inventory app new scenario includes repeatable stable stock calculation, rapidly changing screen, one-time migration check and exploratory usability. O1 justify manual/automation/hybrid choices under stated constraints, accept alternatives with evidence. O2 separate model manual 10 min/run vs setup 48 + fixed maintenance 8 + 3 min/run, equality at 8, 12 runs: 120 vs 92 (28 min); name assumption that costs/scope comparable and maintenance fixed, and why timing alone is insufficient. O3 classify mismatch, fixture setup failure before execution, inconsistent runs and passing narrow suite; avoid unsupported root cause and propose appropriate investigation. Answers reserved for feedback.

## 6. Representations and conditional capability scope

| Candidate | Priority | Decision |
| --- | --- | --- |
| Tool selection ScenarioChoice | Reuse | Inspect actual current schema/gallery, choose suitable existing action |
| Automated-check process | Required semantic visual | Existing diagram/local Figure with actual labeled values and accessible equivalent |
| Assertion Simulator | Sole conditional new reusable capability priority | Investigate actual reusable gap; existing adequate contract/equivalent first; separate authority for new/shared implementation per CP-R08 |
| Automation Cost Calculator | Optional low priority | Existing table/chart plus independent exercise preferred; no approved new component by default |
| Automation candidate selection | Reuse | ScenarioChoice or suitable native/existing pattern and meaningful rationale feedback |

Assertion Simulator capability intent if genuine gap: independent stated rule plus separately configurable actual and asserted expected values; deterministic equality status, independent requirement-conformance verdict, four cases with reasoning, no false Pass/Fail equivalence, reset and isolated local state. Pedagogically visible prompt and required rule before action, no hidden answer leakage for reserved checks; labels/text not color alone; safe validated finite inputs, unknown/incomplete data not fabricated; responsive desktop/mobile, keyboard/touch, theme/locale and JS-disabled readable equivalent. Reusable for later Functional/API/Automation teaching, not a testing engine. Verify four states, transitions/reset/isolation, keyboard/touch, viewport/light/dark, static fallback and teaching accuracy on actual candidate using current CP gates. Follow CP-R08: do not implement a new/shared component, dependencies, runtime, storage, or component workaround merely from this blueprint. Propose exact scope with evidence and obtain specific approval where required; if no equivalent meets required learning intent, block affected part and escalate. Other disjoint work may continue within approved dependencies. No component quota or decorative visuals.

## 7. Quiz / Practice

QP uses verified CP handoff, maps both official objectives and applied outcomes; use scenario reasoning, independent calculations, expected/actual outcomes, meaningful distractors and hidden feedback before attempt. No fixed question count or new completion/grading semantics. CP Summary/PDF independently intelligible with diagrams/values/assumptions/examples without JS; do not conflate PDF knowledge with lesson interaction.

PP-01 assesses Automation Decision Workshop candidate: new synthetic application and case list (not Project B or reserved transfer), choose manual/automatic/hybrid with justification, interpret supplied simulated results and identify investigation/limits. Select none/one/several, inline/existing activity or external resource only as warranted by learning outcomes and actual supported contracts; avoid fake auto-grading of subjective rationale. No new Practice Engine, schema, external service/account or hosted action. No arbitrary practice count.

## 8. Acceptance

One module parent and final integration PR by default, no new pilot hold: F05-specific rollout hold was not a generic gate. Use current pinned governance, HE-04 scoped graph/roles, OPT-01 compatible checkpoint packages only when Standard risk verified (high/unknown separate), OPT-06 target not gate waiver, existing CP/QP/PP, LANG, QL/MP/ER and exact CI. CP-08 fresh-context diagnostic optional per current policy; do not claim unavailable isolation; mandatory QP/PP answer-hidden and independent QA remain. Review actual lesson renders, visual economy/reading rhythm, independent assertions and numeric examples, mobile/theme/no-JS/accessibility, PDF, all quiz/Practice handoffs and integrated journeys against relevant existing gates. Verify both CTFL objectives and all applied outcomes, no answer leakage or synthetic-to-real evidence confusion. Distinct independent final AR-08 product review and audit; PO approves source integration, publication separately under current rules, no implicit PROD. No invented gates, metadata or model telemetry.
