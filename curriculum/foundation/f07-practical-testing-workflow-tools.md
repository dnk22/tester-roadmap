# F07 — Practical Testing Workflow & Tools — Proposal v0.1

**DRAFT FOR PO / CLAUDE REVIEW — 2026-12-31 ICT.** PO requested recording the discussed design on Git for additional review before final approval. This is not approved final curriculum, a task admission, component/engineering approval, assignment to Mít, implementation, publication or deployment authority. No change to the execution queue. Revise and obtain explicit PO decision before admission.

## 1. Position and intended outcome

Foundation 7 of 7, a TesterLab applied extension (not a seventh ISTQB CTFL chapter). Intended learner: beginning Manual Tester with Newbie and F01–F06 knowledge or equivalent; no access gate. Apply previously learned concepts to one coherent small testing assignment from requirements to evidence-informed handoff. Do not repeat full lessons on EP/BVA, static review, test planning, defect definitions, confirmation/regression or automation. Teach when to apply them, how work artifacts relate, and what evidence supports a decision.

Reference anchors: existing approved [Foundation roadmap](../foundational-knowledge.md), [F01](f01-fundamentals-of-testing.md)–[F06](f06-test-tools-automation-fundamentals.md), ISTQB CTFL v4.0.1 Chapters 1–6 as antecedent knowledge; F07 outcomes are TesterLab applied outcomes, not additional official CTFL learning objectives or accreditation. CP would verify official vendor documentation and rights/version when selecting specific examples and optional tool instructions. No current product-feature/API or copied proprietary course claim.

Teach transferable work artifacts and operations, not one vendor-specific course or a visual clone of another software UI. Representative Jira (story/task/bug), Confluence (requirements), TestRail or equivalent (cases/suites/runs), spreadsheet tools (cases/data/traceability), browser DevTools Console/Network, Postman (basic request/response), screenshot/screen recording and basic logs. Actual hands-on should be safe and accessible without mandatory external accounts, paid licenses, real credentials or user data; tool screenshots/links are illustrative or optional and must be appropriately sourced, identified and accessible. Prefer original neutral synthetic project views and downloadable/printable or existing inline equivalents; no exact proprietary interfaces. Real external tooling is optional in an authorized local/sample environment only; simulations must be honestly labeled and must not claim actual HTTP traffic, browser DevTools capture, a real bug, or proficiency in a product unless demonstrated. Awareness only: DB clients, mobile diagnostics, Git/GitHub, CI/CD, automation, performance/security tools, AI-assisted testing (verify output and avoid sensitive input); no separate catalog or AI lesson, no exhaustive list, no advanced installation, code, API/SQL/ADB, automation framework, security testing or organization-level management.

## 2. Ordered lesson tree (proposed)

Overview and Module Review use existing constructs. Proposed module identity foundation-f07 / practical-testing-workflow-tools; Vietnamese title: Quy trình và công cụ kiểm thử thực tế. Verify registry/identity convention before any implementation; provisional IDs below are not permission to change routes.

| Lesson | English | Vietnamese | Intended slug |
| --- | --- | --- | --- |
| F07.01 | Project Workspace & Requirements | Tiếp nhận công việc và yêu cầu kiểm thử | project-workspace-requirements |
| F07.02 | Test Case & Test Data Management | Chuẩn bị và quản lý bộ kiểm thử | test-case-test-data-management |
| F07.03 | Test Execution | Thực hiện kiểm thử và ghi nhận kết quả | test-execution |
| F07.04 | Technical Evidence Collection | Thu thập bằng chứng kỹ thuật | technical-evidence-collection |
| F07.05 | Defect Workflow & Retesting | Báo cáo lỗi và kiểm tra bản sửa | defect-workflow-retesting |
| F07.06 | Testing Handoff & Reporting | Tổng hợp và bàn giao kết quả kiểm thử | testing-handoff-reporting |

## 3. Applied objective map

| Applied outcome | Lesson | Proposed verifiable output / prerequisite |
| --- | --- | --- |
| F07-O1 Interpret story/AC, locate related information, clarification and scope | .01 | Clarified story/requirement baseline; F01/F03/N08 |
| F07-O2 Organize cases, preconditions, data, traceability and readiness | .02 | Case/suite/data and requirement links; F04/F05 |
| F07-O3 Execute or interpret bounded synthetic tests, record actuals and provenance/status | .03 | Test Run record, reasoned Pass/Fail/Blocked/Not Run; F01/F05/N09 |
| F07-O4 Select, interpret and sanitize relevant UI/technical evidence | .04 | Evidence with correlation and bounded conclusion; N04/N09/F05/F06 |
| F07-O5 Report/link a reproducible defect; verify changed build and choose confirmation/regression | .05 | Bug report and separate retest records; F02/F05 |
| F07-O6 Summarize scope, results, limits, open issues, residual risk and next actions | .06 | Test summary/handoff; F05 and .01–.05 |

Cross-cutting: use fit-for-purpose tools; trace requirement→case→data/run/build→observed result/evidence→defect→retest→handoff. Distinguish simulated and real records, observed vs inferred, evidence vs decision. Transfer checks must be distinct from worked answers. No new official K-level claim. See per-lesson outcomes below.

## 4. Proposed shared teaching project C — Course Registration

An original synthetic registration feature for a course, not a real site, authentication flow or actual TestLab service. Story C-ST01: learner wants to register for a course with valid contact and eligibility data and consent. All values are dummy and no account, payment, personal data, real email delivery or real network call is required. Clarify requirements before execution; the proposed final baseline below is an example of stakeholder-approved clarified rules, not assumed from a vague original story. CP may author original ambiguity and the recorded clarification, but must keep final teaching model consistent.

| ID | Clarified acceptance rule (synthetic) |
| --- | --- |
| C01 | Email uses the toy restricted format: nonempty lowercase ASCII letter/digit local part plus exactly @example.test; this is a deliberately simplified exercise rule, not a universal email validation standard. |
| C02 | Email must not equal an existing email in the specified seeded registration fixture. Each run starts with its stated independent fixture; no unexpected mutations from earlier examples. |
| C03 | Age is an integer from 18 through 60 inclusive. |
| C04 | Consent must be checked (true). |
| C05 | Accept if all C01–C04 hold; display a success result, otherwise reject with relevant feedback. No account creation, password, real integrations, provider or unstated business rules. |

Candidate UI/API evidence model (confirm during CP): simulated POST /api/registrations with JSON containing synthetic email, age, acceptedTerms. If showing sample response, use a documented toy contract: 201 success, 422 input validation (e.g. INVALID_AGE), 409 duplicate email. These are exercise decisions, not rules for all APIs. One invalid field per worked case; no implicit error precedence when multiple invalid inputs. No real endpoint, browser capture or server behavior claimed. If optional real DevTools/Postman demo is designed on an approved local or public sample, keep it separately labeled and never substitute a simulated request for real observed network activity.

Two synthetic builds: C-BUILD-A incorrectly rejects otherwise valid age 60 (not 18–59), C-BUILD-B corrects that defect. All other stated modeled cases follow clarified rules; don't infer root cause or safety of untested behavior. Explicit build IDs are fictitious. Use one valid baseline nonduplicate email learner01@example.test, age 30, consent true; reset independent data between runs. In teaching examples, a fixture can intentionally be unavailable or a test intentionally unexecuted; state why, not infer a product defect.

### Worked case/run snapshot (proposed data, not observed runtime acceptance evidence)

Each case inherits the valid baseline except stated change; expected result derives from the rules, not from output. Results below are synthetic observed records for Build A only. Independent inputs and reset apply.

| Case | Requirement(s) / input change | Expected | Build A record |
| --- | --- | --- | --- |
| C-TC01 | C01–C05, baseline | accepted | Pass |
| C-TC02 | C03, age 17 | reject | Pass |
| C-TC03 | C03, age 18 | accepted | Pass |
| C-TC04 | C03, age 60 | accepted | Fail: rejected, INVALID_AGE in illustrative evidence |
| C-TC05 | C03, age 61 | reject | Pass |
| C-TC06 | C01, learner01example.test | reject | Pass |
| C-TC07 | C02, known duplicate seed unavailable | reject with duplicate fixture | Blocked before execution, no actual result |
| C-TC08 | C04, consent false | reject | Not Run (time constraint) |

Test Summary: 8 planned, 6 actually executed (5 Pass, 1 Fail), 1 Blocked before execution, 1 Not Run. Executed/planned 6/8=75%; pass among executed 5/6≈83.3%, pass/planned 5/8=62.5%, distinct denominators not coverage/product quality. Use explicit conventions; no universal status metric policy. Defect C-BUG01 links C-TC04/C03, exact Build A, dummy fixture, steps, expected and observed, evidence, limits; a single observation or synthetic HTTP 422 is not confirmed root cause. Later on Build B, C-TC04 confirmation Pass when observed in the model; C-TC03/C-TC05 selected regression Pass (illustrative separate run). Retain original Build A record; do not overwrite or add Build B execution to Build A counts. Remaining blocked/unrun cases and untested scope matter. Tester communicates evidence and next action; authorized decision maker owns release.

Use separate unfamiliar fixtures/projects for reserved transfer checks and QP. For independent Project Lab attempt, do not expose the seeded defect or expected learner artifact before action: select a reviewed variant or distinct inputs in the same registration family (e.g. another eligible boundary with explicitly different exercise data) and preserve stated rules; teaching example can be fully explained without giving away lab solution. Avoid fake scoring or invented observed behavior.

## 5. Per-lesson briefs (review draft)

Shared prerequisites above. Each lesson explains necessary tool operation at tester depth, practices on synthetic artifacts, and retains independently intelligible Summary/PDF. Reserved checks below are representative; CP should author complete new scenarios/keys, independently verified and hidden until attempt. Required semantic forms marked explicitly; no fixed image/component quotas.

### F07.01 — Project Workspace & Requirements

- Outcomes: (O1a) locate story, AC and associated artifacts and identify scope/revision; (O1b) detect ambiguity, ask actionable clarification and record answered requirement before execution; (O1c) distinguish story/task/bug and when to link them. Newbie N07/N08, F01/F03.
- Content: project board/doc/artifact organization, owner/source/revision, example vague story vs clarified C01–C05, requirements collaboration. Representative Jira/Confluence operations/find information; no exact UI cloning, product account or mandatory product tutorial.
- Misconceptions: story title suffices; tester guesses missing business rule; bug vs unclarified requirement; sibling task confirms deployment.
- Representation/action: neutral project workspace snapshot with related story/document/revision links, actual short AC excerpt and clarified response. Reuse existing ArtifactInspector where its contract supports selecting evidence and feedback, validate actual source; no default new component. Learner independently flags missing threshold/duplicate/consent question before reading clarification.
- Transfer check: unrelated appointment booking story with unspecified booking cutoff and missing revision link; identify missing information, formulate precise question, name source/linked task and when no execution should be claimed. Expected evidence: specific unknown and what confirmation changes, not an invented answer.

### F07.02 — Test Case & Test Data Management

- Outcomes: (O2a) prepare test suite, individual cases, preconditions/input/steps and expected result from clarified requirements; (O2b) link cases to requirement and identify uncovered items; (O2c) distinguish case definition from run/results and data readiness. Uses F04 rather than teaching technique definitions again.
- Content: test-case/table structure, suite and Test Run, data isolation/fixtures, baseline/version, traceability; representative TestRail/spreadsheet operations; no integration, backend or full tool training.
- Required visual: readable requirement-to-case many-to-many mapping (not implied universal one-to-one), plus concise authentic-style case register and missing-item example. Use local figure/table or existing components, accessible equivalent. Learner prepares a bounded case/data and identifies a missing link/condition with feedback.
- Transfer check: document upload feature with two explicit validation rules, cases covering only one; construct one missing precondition/test case/expected and link to requirement, identify missing data readiness. Do not count links as full technique coverage.

### F07.03 — Test Execution

- Outcomes: (O3a) check correct build/environment, fixture, case version and preconditions before executing or recording; (O3b) distinguish Pass/Fail/Blocked/Not Run from actual observed vs missing evidence; (O3c) maintain run/result records and reasons without overwriting prior build evidence.
- Content: create run from cases, observe exact steps/result, use different run IDs and build provenance, separate actual execution from planned cases and withheld/unavailable behavior, capture notes. No automatic bug inference.
- Required representation/action: realistic test run table of §4 with case, expected, actual observation (or explicit absent), state/reason, build and evidence link; status words not color alone. Learner records a state given independently supplied observations; existing ScenarioChoice/ArtifactInspector if adequate, explicit correct/incorrect/conditional feedback after action, no shared component change assumed.
- Transfer check: unrelated file export run where observed mismatch, correctly observed output, fixture unavailable, and unstarted case are four distinct situations. Assign status with rationale; explain what cannot be inferred and what is needed to reproduce.

### F07.04 — Technical Evidence Collection

- Outcomes: (O4a) choose evidence suited to observed UI behavior (screenshot/video, Console/Network/request-response/log) and tie to run/build/time or request ID as applicable; (O4b) interpret basic sanitized request/response and status/data without inferring unproven root cause; (O4c) redact credentials, cookies, tokens and personal/sensitive data while retaining necessary evidence. Prerequisites N04/N09, F05/F06.
- Content: representative DevTools Console/Network and Postman request familiarity, basic HTTP method/path/status/JSON and correlation, relevant logs, optional authorized local/sample tool operation with no mandatory accounts or calls. No advanced Web/API/SQL/security investigation. Distinguish sample/illustrative data from real capture.
- Required visual/action: paired neutral UI symptom→related synthetic request/response→bounded conclusion/evidence link, genuine relationship visual not screenshots alone. E.g. C-TC04 valid age 60 observed rejection/422 INVALID_AGE; no root cause claim. Evidence selection/redaction action with relevant vs irrelevant fields; actual ArtifactInspector/current contract first. A sample synthetic Console log is not proof of backend fault.
- Transfer check: unrelated document export UI fails, correlated request shows permitted sample status/error and fake sensitive token field; choose relevant evidence, identify redaction and missing evidence, explain observed failure vs possible cause vs next investigation. No unauthorized calls.

### F07.05 — Defect Workflow & Retesting

- Outcomes: (O5a) prepare linked, actionable report with precise reproduction/outcome and sanitized evidence; (O5b) distinguish developer resolution claim from actual correction evidence, verify build and perform confirmation plus selected regression; (O5c) recommend close/reopen or report remaining uncertainty according to stated workflow. Uses F02/F05, does not reteach entire lifecycle.
- Content: C-BUG01 linked to C-TC04; note severity/priority context without automatic authority; build A/B comparison, preserve original records, test fix and neighboring checks, explain not performed/blocked. Tool-representative issue links/transitions.
- Required representation/action: actual directional defect workflow with decision after retest, unresolved loop and confirmation/regression separation; state labels are illustrative, permissions conditional. Compare before/after evidence separately, learner writes/selects report fields and choose next action. Reuse existing ScenarioChoice/ArtifactInspector or supported authoring pattern, no Jira clone.
- Transfer check: unrelated seat reservation defect and developer says fixed, new build not yet identified; select next step, specify confirmation and one justified regression, distinguish close/reopen criterion and original evidence. Include no forced cause/severity.

### F07.06 — Testing Handoff & Reporting

- Outcomes: (O6a) aggregate explicitly scoped outcomes with denominators and distinguish run records/coverage; (O6b) communicate defect/blocked/unrun cases, residual risk and next action clearly; (O6c) recognize decision authority and uncertainty, avoid broad release conclusion. Uses F05, not repeat general metrics lesson.
- Content: actual §4 sample report and separate Build B retests, test summary with scope/build/targets, executed/planned/pass denominators and limitations, audience-specific handoff to BA/Dev/Lead/PO. Broader awareness tools briefly in context across lessons, not a new vendor-list chapter.
- Required representation/action: visible status counts/dashboard with labels, same-base proportional chart and accessible data table; link conclusions to specific cases/build and evidence. Learner produces short handoff from a separate snapshot before feedback, not just read a dashboard. No new dashboard component required.
- Transfer check: unrelated 10 planned, 6 Pass, 1 Fail, 1 Blocked before execution, 2 Not Run; executed 7/10, 6/7 among executed, explain untested work and next action with role-aware release caveat. Hide numbers/answer until attempt if used in learner assessment.

## 6. Proposed presentation and capability decisions (review)

| Candidate | Proposed choice |
| --- | --- |
| ArtifactInspector | Reuse current contract for documents and evidence in .01/.04 as appropriate; verify actual fit. |
| Traceability graph and workspace/run table | Required semantic relationships in .02/.03; native table/local Figure/current components preferred, readable print/mobile. |
| Request/Response Viewer | Consider existing structured artifact display/inspector first; no new viewer by default. Must teach UI symptom→evidence→bounded conclusion. |
| Defect lifecycle | Actual decision geometry and unresolved loop as local Figure, .05. |
| ScenarioChoice | Reuse suitable actions; feedback immediately says correct/not correct or conditionally suitable, short rationale; preserve legitimate alternatives; no generic correctness schema change. |
| Summary dashboard | Native chart/table/accessible equivalents, .06; no new standalone dashboard. |
| Foundation Project Lab / Testing Workspace | Sole priority capability-gap investigation for standalone practice, see §7; no implementation permission. |

CP would actively inspect current registry/contracts and propose meaning-preserving reuse or a justified gap, follow CP-R08 and approval before any new shared/engine work. No forced component count, per-lesson custom CSS, external account, runtime or engine expansion. Use accurate diagrams (wide/compact as necessary), visible semantic values/units, meaningful prior prediction/action, explicit feedback, concise language/consistent terms, mobile/touch/keyboard/theme/locale and print/no-JS equivalents under current rules. F06 learnings: avoid ambiguous grading language, overlong feedback, answer-cued distractors, split core maps, unnecessary nested lists and hover-only required knowledge. Use official tool visuals only when verified and lawful; original neutral interfaces for simulated tasks.

## 7. Foundation Project Lab — independent Practice proposal (not admitted)

Strong proposal: one integrated standalone capstone (a learning outcome request, not approved new engine) rather than duplicate isolated activities. F07 lesson actions prepare individual skills; lab requires assembling artifacts using an independently designed variant and fresh evidence before model answers. PP-01 should assess fit and learning value; if no existing capability covers the workflow, bring an explicit scoped capability proposal for PO review before implementation. Do not silently reduce integrated skill to quiz-only or promise a lab not delivered. No mandatory tracked completion gate for Foundation.

Actual current source on review baseline: `website/src/content/practices/n01-system-observation.json`, `f05-registration-defect-report.json`; `registration-report@1` supports bounded alias/age simulation and separate self-assessed Bug Report; its current model has no full requirements→cases→multi-run evidence→defect→new build→summary workflow. Other actual contracts must be checked again at future admission. Reuse existing lifecycle, artifact types and code only when semantically suitable; do not repurpose unrelated engines via unsupported config.

Proposed bounded project-lab flow and outputs:
1. Read story / requirements and identify needed clarification; reflect actual confirmed baseline.
2. Construct Test Cases/Test Data (bounded forms or supported artifact contracts); identify preconditions and coverage links.
3. Execute independent synthetic scenario on first build (or explicitly labeled evidence-based simulation), record actual and expected separately, statuses/reasons/evidence; learner chooses rather than prefilled answer.
4. Create reproducible linked Bug Report with sanitized evidence. No root cause guess or fabricated score.
5. Review synthetic new build and choose confirmation + relevant regression; keep distinct build records.
6. Produce Test Summary Report including scope, results/denominators, remaining risk and next action; compare against transparent self-assessment/rubric.

Expected artifacts: test case(s), execution record, bug report, confirmation/regression record, concise summary. Assess observable completeness and correctness separately from self-assessment; prefer existing supported self-assessment/feedback where free-form judgment cannot be automatically verified. No AI grading, universal form builder, mandatory user account or external system, real credentials/data, actual server sandbox, paid tool, project management clone, arbitrary API/SQL/code or new database schema. Practice optional for lesson/module completion. Persist artifacts/progress only through authorized existing Guest/Account contracts with exact supported schema; avoid promising unsupported artifact types (e.g. Test Run or Summary as persisted independent types); if existing NOTE/TEST_CASE/BUG_REPORT or local export cannot preserve required learner output, identify gap with actual contract and ask for separate approval. Proposed reusable component scope, reset semantics/retained artifacts, versioned config, initial state and deterministic simulation, keyboard/mobile/accessibility, assessment method, authorized registration/tests/preview fixture, persistence and validation need explicit design review. Real network/hosted mutation not part of lab.

Important open decision: integrated workspace may need one isolated reviewable component capability task, or a supported no-new-engine alternative using existing practice plus traceable offline/inline artifacts. Compare pedagogical equivalence, implementation effort and actual learning outcomes, not arbitrary practice count. Separate authority if new capability is necessary; no work on it from this draft.

## 8. Quiz, Summary and assessment direction

QP consumes verified CP knowledge, original independent scenarios not merely recalling teaching sample or vendor labels. Cover six applied outcomes with reasoning, artifact interpretation, provenance, status, arithmetic and appropriate next tasks, not only definitions. No fixed question quota. Preserve existing Quiz/completion/Practice contracts. Summary/PDF should be independently understandable, include compact model requirements, concrete artifact examples/evidence/value mapping, numerical/status assumptions and limitations; no JS required, not a literal copy of interactive page. No answer leakage before relevant independent attempt; practice feedback may be self-assessed explicitly and not misrepresented as scored or real testing.

## 9. Boundaries, acceptance and open review decisions

F07 owns the introductory integrated workflow, not deeper Test Analysis & Design, Execution & Defect Management, Functional Testing, Web/API/Mobile/DB, Test Automation, professional management, QE/AI or Tool Catalog. Review whether six lessons sufficient, overall density and missing role/team handoff; exact safe mock rules/status/case snapshot; real vs simulated tool familiarity; accessibility, no-account usable alternative; lab meaningful independent work vs copying worked answers; scoped actual capability and artifact contracts (risk/persistence/assessment); cross-module overlap and final Foundation readiness. Verify all six applied outcomes and model facts, original transfer tasks, actual educational and technical render/feedback/print/Quiz/Practice evidence on candidate, no synthetic evidence presented as real. Standard existing CP/QP/PP, QL/MP/ER and independent review/CI on future approved task; no new pilot hold or waiver implied. No F06 reopen or publication action.

**Next:** Claude and PO review this draft. Revise according to decisions, then explicitly approve the blueprint/version and any special capability scope. No Mít task/admission, no implementation or auto-merge at this stage.
