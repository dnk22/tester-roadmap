# F07 — Practical Testing Workflow & Tools — Module Blueprint v1.0

**APPROVED DESIGN — 2027-01-01 ICT.** PO reviewed v0.2 (`de1f3632a2cdff387ede9743b7ba107283f68935`), confirmed Project C and explicitly instructed “Ok. Giao mít đi nhé.” v1.0 changes approval status only; the reviewed curriculum and delivery constraints remain unchanged. Task admission and actual execution state belong to the [task index](../../execution/task-index.md). This blueprint alone does not authorize a claim, merge or publication.

## 1. Position, approach and tools

Foundation 7 of 7, TesterLab's applied extension (not an additional ISTQB CTFL chapter). Learners with Newbie and F01–F06 knowledge carry out one coherent small testing assignment, from requirements to evidence-informed handoff. No hard access gate. The goal is **doing testing work and producing usable artifacts**, not learning another catalog of concepts or memorizing vendor interfaces.

Use the [Foundation roadmap](../foundational-knowledge.md), F01–F06 and CTFL v4.0.1 Chapters 1–6 as antecedent knowledge. Revisit EP/BVA, planning, status, metrics, defect lifecycle, confirmation/regression and automation only as needed to perform a task. Later Web/API/Mobile/DB/Automation/Management/QE domains own deeper technical skills. CP verifies current official tool instructions and rights/version before authoring; no copied proprietary training or UI clones.

| Tool | Learning requirement | Purpose / accessible alternative |
| --- | --- | --- |
| Spreadsheet | Required hands-on | One downloadable workbook; Excel, Google Sheets or no-account local LibreOffice Calc/equivalent. |
| Browser DevTools | Required hands-on | Open Network/Console, read actual local/same-origin fixture request, record evidence. Provide keyboard/desktop guidance and a readable fallback for constrained devices; distinguish fallback interpretation from actual operation. |
| Screenshot | Required hands-on | Capture the observed symptom and necessary context; OS-native capture or equivalent. |
| Jira / Confluence | Optional guided product operation | Locate story/AC, create/link issue, status; equivalent requirement/issue register in workbook. |
| TestRail or equivalent | Optional guided product operation | Organize suite, cases, run, results; workbook equivalent. |
| Postman | Optional guided product operation | One safe read-only request to the authorized public static fixture, read response; browser Network equivalent, no secret or account needed for core learning. |
| Screen recording / basic logs | Optional, when meaningful | Show how evidence helps; use short capture/notes rather than unsupported investigation. |

Optional vendor instructions must be actionable, with prerequisites, operation and expected observation, not merely a logo/name. No external accounts, paid license, personal/production data, real registration, external integration or mandatory install beyond access to a browser and a supported spreadsheet option. Hands-on requirements are learning activities, **not new progress/completion gates**. Mobile/no-DevTools users can learn from the equivalent supplied evidence; do not claim they operated DevTools. Clearly distinguish actual browser observation, deterministic simulated business outcomes and read-only examples. Do not promise a vendor product is currently free without verification.

## 2. Ordered lesson tree

Overview and Module Review use existing constructs. Proposed module identity foundation-f07 / practical-testing-workflow-tools; Vietnamese title: Quy trình và công cụ kiểm thử thực tế. Verify registry/identity convention before any implementation; provisional IDs below are not permission to change routes.

| Lesson | English | Vietnamese | Intended slug |
| --- | --- | --- | --- |
| F07.01 | Project Workspace & Requirements | Tiếp nhận công việc và yêu cầu kiểm thử | project-workspace-requirements |
| F07.02 | Test Case & Test Data Management | Chuẩn bị và quản lý bộ kiểm thử | test-case-test-data-management |
| F07.03 | Test Execution | Thực hiện kiểm thử và ghi nhận kết quả | test-execution |
| F07.04 | Technical Evidence Collection | Thu thập bằng chứng kỹ thuật | technical-evidence-collection |
| F07.05 | Defect Workflow & Retesting | Báo cáo lỗi và kiểm tra bản sửa | defect-workflow-retesting |
| F07.06 | Testing Handoff & Reporting | Tổng hợp và bàn giao kết quả kiểm thử | testing-handoff-reporting |

## 3. One artifact chain

Use one editable, downloadable workbook with stable sheet/row IDs and accessible readable equivalents. Worked examples illustrate the structure; learners fill their own rows before feedback. Do not prefill learner answers. A new learner can resume with a clearly labeled sample predecessor if needed; using it is not proof they completed the preceding operation. Do not require upload, server persistence, synchronization or a new grading engine.

| Outcome / owner | Actual learner output | Consumed next |
| --- | --- | --- |
| F07-O1 / .01 | Requirement & Clarification Log: story, revision, question, answer, confirmed AC IDs | .02 |
| F07-O2 / .02 | Test Cases & Data: case ID, AC links, prerequisites, inputs, steps, expected; fixture readiness | .03 |
| F07-O3 / .03 | Test Run: run/build/case/version, actual, status/reason, context | .04/.05/.06 |
| F07-O4 / .04 | Evidence Log: evidence ID, run/case/build/time, screenshot or network observation, limits, redaction | .05/.06 |
| F07-O5 / .05 | Bug Report and separate confirmation/regression Run: reproducible steps, expected/actual, evidence IDs, new build and disposition | .06 |
| F07-O6 / .06 | Test Summary/Handoff: scope, build-specific counts, open/blocked/unrun, risk, recommendation and owner | Project Lab |

Trace requirement → case/data → run/build → observation/evidence → defect/retest → handoff. Assess the chain and the actual artifacts, not just recognition questions. Preserve Summary/PDF as independently intelligible knowledge, examples and procedure. Provide separate answer-hidden transfer checks (not Lab answers).

## 4. Project C — Course Registration sample application

One original synthetic course-registration demo with two distinct training modes (worked teaching and independent Lab), each with Build A and Build B. Learners can actually interact with the form, observe the displayed result and repeat cases; not just read prewritten results. Use lightweight static HTML/CSS/JS (or existing equivalent static asset delivery), bounded deterministic toy behavior. No shared component/Practice Engine, database, account, login, real email delivery, external API, product registration, tracking, arbitrary code execution or hosted writes. Keep accessible labels and keyboard/touch operation; explicit mode/build, fixture ID and reset. Never present this as a real production application or evidence of backend correctness.

Story C-ST01: register for a course using valid dummy contact, age and consent. First show the original ambiguity, then a clearly recorded stakeholder clarification and revision.

| ID | Confirmed toy rule |
| --- | --- |
| C01 | Nonempty lowercase ASCII letter/digit local part and exactly @example.test (not universal email validation). |
| C02 | Reject email equal to an existing entry in the specified seeded fixture. |
| C03 | Integer age 18 through 60 inclusive. |
| C04 | Consent must be true. |
| C05 | Accept only if all C01–C04 hold; otherwise show relevant feedback. |

Independent fixture per case/reset; baseline `learner01@example.test`, age 30, consent true; existing seed `existing@example.test` in the worked fixture. Lab uses a distinct fixture identifier and email set. Do not accumulate registrations across independent runs. Single invalid condition in worked cases; no assumed multiple-error precedence. Teaching Build A incorrectly rejects otherwise-valid age 60, Build B corrects it. Lab has a different fault class (see instructor-only design in §7), not an age-boundary repeat. Learner-facing Lab setup must not reveal defect location, answer, expected report or hidden seed solution before attempt; seed availability and confirmed requirements must still be sufficient to derive expected behavior. Exhibit actual outcomes only when run.

### Worked snapshot (synthetic reference, not evidence of actual runtime)

| Case | Input change | Expected | Build A reference |
| --- | --- | --- | --- |
| C-TC01 | Baseline valid | Accept | Pass |
| C-TC02 | Age 17 | Reject | Pass |
| C-TC03 | Age 18 | Accept | Pass |
| C-TC04 | Age 60 | Accept | Fail: rejected |
| C-TC05 | Age 61 | Reject | Pass |
| C-TC06 | Invalid email format | Reject | Pass |
| C-TC07 | Duplicate fixture unavailable for this run | Reject if known duplicate | Blocked, no actual |
| C-TC08 | Consent false | Reject | Not Run (time limit) |

6/8 executed = 75%; 5/6 passed among executed ≈83.3%; 5/8 passed among planned = 62.5%. Show the rationale and distinct denominator briefly, not a second F05 metrics lesson. Actual learner runs may differ: report their evidence, not forced template totals. C-BUG01 connects C-TC04/C03 and build A, no root cause inferred. Build B confirmation C-TC04 and selected regression C-TC03/05; keep separate run IDs and original history. Unavailable/unrun scope remains visible.

### Actual DevTools operation

On a served demo, supply a sanitized local/same-origin static JSON fixture and make a genuine read-only GET to load it; display actual resource URL/path, method, status and response in Network. CP verifies actual HTTP/network behavior, cache/reload conditions and accessible reproducible instructions. Offline/local file mode can demonstrate the form but cannot claim a real HTTP request. A registration POST example, 201/422/409 or Console sample may illustrate a stated toy contract separately, expressly **simulated**, never claimed as actual registration traffic or proof of backend fault. Correlate the actual capture with its true operation and label its limits. No third-party endpoint, secret, token, actual registration API or unauthorized network call. Keep case/build/fixture IDs available to correlate UI observations independently of the fixture GET.

## 5. Six lesson briefs

Each lesson: concise prerequisite recap, demonstrated operation, learner performs a meaningful task on Project C, produces the named workbook artifact, compares against actionable feedback, and attempts a different transfer check. Explain in a sentence or two where appropriate; immediately distinguish correct, not yet correct or justified alternative, without revealing keys early. Use existing components/native tables/figures; verify actual contracts and readable print/mobile equivalents. No forced visual quota or custom engine.

### F07.01 — Project Workspace & Requirements

- Do: locate story, revision and linked AC; record clarification before execution; distinguish story/task/bug. Demonstrate Jira/Confluence workflow or neutral equivalent, then update Requirement & Clarification Log.
- Visualize: relationship between story, clarification, approved AC and work item; original workspace/doc view with accessible link relationships.
- Misconception: story title proves scope, ambiguity is automatically a defect, sibling task proves deployment.
- Transfer: appointment booking with unclear cutoff and missing revision; write precise question and identify source/owner before claiming execution.

### F07.02 — Test Case & Test Data Management

- Do: create case rows in spreadsheet, add expected outcome from clarified AC, link requirements, identify missing condition and data/fixture readiness. Demonstrate TestRail suite/case/run distinction as optional equivalent; reuse F04 techniques rather than reteach definitions.
- Visualize: many-to-many AC → cases → independent data/fixture, case definition vs per-run result. Readable example register.
- Misconception: one requirement equals one case, links prove complete coverage, expected result can be copied from actual.
- Transfer: document upload with two explicit rules but only one tested; write missing precondition, inputs, steps, expected and link.

### F07.03 — Test Execution

- Do: open worked Build A, verify fixture/build/case version, execute selected cases and enter actual results/status/reason into Run sheet; record absent actual for blocked/unrun. Preserve version and run IDs.
- Visualize: same case record linked to one actual run/build; distinguish observed mismatch, blocked before execution and not started. Show §4 reference table with accessible labels.
- Misconception: failed setup is product Fail, planned case equals executed, new run overwrites old.
- Transfer: separate export run with four actual/absent situations; record status and reason, name missing evidence. 

### F07.04 — Technical Evidence Collection

- Do: reproduce a bounded symptom, capture screenshot, open Network/Console, reload served fixture, inspect actual GET method/path/status/response and write Evidence Log with correlation and limits; redact synthetic sensitive fields if present. Optional Postman read-only equivalent; not a full API tutorial.
- Visualize: symptom → appropriate UI/technical evidence → bounded conclusion. Separate actual fixture GET from illustrative registration response.
- Misconception: HTTP error proves root cause, screenshot alone establishes all context, simulated request equals capture.
- Transfer: unfamiliar export symptom, correlated sanitized example and fake secret field; choose relevant evidence, redact, state observation and next investigation.

### F07.05 — Defect Workflow & Retesting

- Do: write linked Bug Report for observed C-TC04; distinguish reproduction, severity context and evidence from speculation. Switch to Build B, perform confirmation and relevant regression, preserve both runs; recommend close/reopen/uncertain. Optional guided Jira issue creation/linking/transition with workbook equivalent.
- Visualize: defect → reported fix → independent retest choice → close/reopen/remaining uncertainty, with distinct before/after run IDs.
- Misconception: developer “Fixed” is test PASS; all failures prove a bug; confirmation alone proves no regression.
- Transfer: seat reservation defect reported fixed with unknown build; specify prerequisite, confirmation case, justified regression and disposition criteria.

### F07.06 — Testing Handoff & Reporting

- Do: aggregate actual workbook Run records by build; produce concise Summary using evidence/defect links, denominator, open/blocked/unrun and residual risk, next action and responsible role. Use sample data if previous artifacts absent, label it.
- Visualize: traceable status counts/chart and readable data table, distinct Build A vs B; show which conclusions evidence supports.
- Misconception: high pass rate means release-ready, combine builds into one denominator, tester alone owns release.
- Transfer: unfamiliar 10 planned, 6 Pass, 1 Fail, 1 Blocked, 2 Not Run; construct handoff with 7/10 executed and 6/7 passed among executed, scope and next action.

## 6. Presentation and delivery constraints

Prioritize usable worksheet tables and artifact relationships over repeated ScenarioChoice questions. Reuse ArtifactInspector or existing structured displays only if suitable; native diagrams, accessible data tables and clear decision geometry for mapping, evidence and defect workflow. CP-R08 applies to genuine shared capability gaps; no component quota, custom lesson CSS or new shared implementation implied by this draft. Provide actual downloadable editable workbook template with sheet/column definitions, dummy data allowed only for worked reference, separate blank Lab template or copyable CSV/text fallback, and readable instructions and worked feedback/PDF. Verify file opens, links and cross-sheet IDs, browser/mobile, keyboard, theme and relevant no-JS equivalent; UI interactions cannot operate without JS, and alternative static evidence must be honestly labeled.

## 7. Foundation Project Lab — phase 1

One independent capstone, not six isolated quizzes: learner opens the distinct Lab fixture and completes an artifact chain using blank workbook/template and a separately revealed self-assessment guide. Use same Project C family and confirmed C01–C05, separate seed/data from teaching and transfer checks. **Instructor-only design:** Lab Build A accepts a duplicate existing email despite C02; Build B rejects it correctly. Other stated cases conform to rules. Both variants have meaningful independent valid and invalid cases. Do not publish defect as part of learner's first-attempt instructions, do not use age boundary as principal fault, and do not reuse F05 registration-defect answer. No need to conceal browser source from a determined inspector; no claim of enforced blind security.

Learner works from story and clarification, creates cases and fixtures, runs first build, records actuals/evidence, writes reproducible Bug Report, confirms and chooses regression on new build, writes handoff. Supply sufficient data, build controls and time/scope for a genuine attempt; feedback after attempt via separate answer material, with worked examples and alternative justified cases. Manual self-assessment (not automated scored result, not completion gate):

| Criterion | Points | Evidence |
| --- | ---: | --- |
| Clarified requirements | 10 | Precise question, confirmation and correct revision/AC |
| Cases and data | 20 | Derived expected outcomes, AC links, sufficient positive/negative data, reset/preconditions |
| Execution | 20 | Separate builds/runs, accurate actual/status/reasons |
| Evidence | 15 | Reproducible correlation, capture/redaction, bounded conclusion |
| Bug Report | 15 | Clear title, steps, actual/expected, build/data and evidence links |
| Confirmation/regression | 10 | Appropriate distinct reruns, preserved original, justified selection |
| Handoff | 10 | Accurate scoped totals, limitations, open issue/risk and next action |

Provide observable partial-credit criteria per row, exact fixture expectations and sample artifacts only in feedback. PP-01/02 verifies applied fit and supported representation; deliver this phase as downloadable/self-assessed Lab with ordinary existing linked learning/Practice representation where supported, not a promise of persisted artifacts. No new engine, schema, account, generic workspace, upload, AI grading or server session. Integrated reusable Testing Workspace is deferred; if later considered, scope and approve separately, no technical blueprint or gap investigation required to deliver phase 1.

## 8. Acceptance and next decision

QP maps all six outcomes with new independent scenarios, not vendor trivia or repeated Lab keys. Validate actual fixture behavior in both modes/builds: expected/actual for valid, format, duplicate, boundary and consent inputs; reset/isolation, distinct seed/build and genuinely observed read-only GET, no external writes. Inspect learner task flow and artifact chain from blank template through handoff, independent answer-hidden lab/quiz checks, rubric, accessible/static alternatives and intact standalone Summary/PDF. Confirm optional vendor operations and no-account core access; test actual mobile/desktop with honest limitations (desktop DevTools requirement, not claim all mobile browsers expose it). Retain applicable CP/QP/PP, QL, MP, ER, CI and independent review under current policy. No F06 reopen, no new progress gate, no publication or admission from this document.

Integration, admission, ownership and actual evidence are tracked separately in the task index. Publication requires its own authorized operational gate.
