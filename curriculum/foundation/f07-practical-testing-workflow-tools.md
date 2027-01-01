# F07 — Practical Testing Workflow & Tools — Module Blueprint v1.0-r1

**APPROVED DESIGN — 2027-01-01 ICT.** PO reviewed v0.2 (`de1f3632a2cdff387ede9743b7ba107283f68935`), confirmed Project C and explicitly instructed “Ok. Giao mít đi nhé.” v1.0 changes approval status only; the reviewed curriculum and delivery constraints remain unchanged. Task admission and actual execution state belong to the [task index](../../execution/task-index.md). This blueprint alone does not authorize a claim, merge or publication.

**v1.0-r1 — PO-requested CP-01 input clarification, 2027-01-01 ICT.** Supplements §5 only with observable child outcomes, mapped concrete transfer checks/expected evidence, prerequisites, representation intent and exclusions. All original v1.0 module outcomes, six lessons, Project C, Lab, tools and delivery boundaries remain unchanged. This amendment is not an independent CP-01 PASS or authority to bypass the gate.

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

## 5. Six lesson briefs (approved-input clarification v1.0-r1)

Shared intended learner: beginning manual tester with Newbie and F01–F06 knowledge (§1). Local prerequisites and exclusions below narrow the task, not new access gates. F07-O1–O6 in §3 remain the module outcomes; the 18 child outcomes below operationalize them, not additional curriculum objectives. Each lesson demonstrates, has the learner do the specified Project C operation and produce/use its workbook artifact, then presents a distinct answer-hidden transfer check with feedback. All transfer scenarios/values are synthetic, separate from Project C teaching and Lab fixtures; expected evidence here is author/reviewer guidance, not first-attempt learner copy or a prefilled template. CP can refine wording and equivalent inputs without weakening the mapped evidence, or return a material change for approval. 

Required learning actions and semantic relationships are identified below; flexible forms use existing native tables, local figures, supported interactive components or static equivalents. The scoped CP-01 R0 source capability map identifies native tables/Figure, ScenarioChoice/ArtifactInspector and native answer-hidden disclosure as candidate reuse; these are not selected implementations or verified renders. External demo actions/downloads alone do not satisfy CP-QG04; each substantive lesson retains meaningful embedded prediction/interpretation with feedback under existing contracts. No shared component, per-lesson custom CSS, engine or quota. Compare learner work before revealing concise expected evidence with clear correct/not yet correct or justified alternative feedback.

### F07.01 — Project Workspace & Requirements (F07-O1)

- Prior knowledge: N07/N08 collaboration and lifecycle; F03 review; F05 scope. Start with C-ST01 and the worked stakeholder clarification, not an assumed rule.
- Required hands-on: locate story, revision, linked AC; capture clarification and distinguish story/task/bug in Requirement & Clarification Log. Optional Jira/Confluence demonstrator or neutral register.
- Knowledge/visual intent: story → clarification → approved AC/revision → work item. Show concrete IDs/owner and how a changed revision affects evidence; flexible original workspace/doc view and linked table or Figure, with a learner selecting the authoritative record and explaining a missing decision before reveal.
- Misconceptions: story title proves scope; ambiguity is automatically a defect; a sibling task proves deployment. Out of scope: full requirements engineering, administering a project board, vendor certification.
- Transfer scenario (appointment booking, separate from Project C): story AP-ST12 says “allow cancellation before the appointment”; linked AC AP-AC01 at rev r1 gives no cutoff; a developer task AP-T18 says “UI ready” but has no deployment record. Product Owner/BA is the designated requirements authority. After the learner records a question, reveal the stakeholder reply: “AP-AC01 r2, approved: cancel at least 24 hours before appointment; exactly 24 hours is allowed.” Appointment time 10:00 on 12 Jan, same stated timezone; no other rules supplied.

| Child outcome | Concrete check/question | Expected observable evidence |
| --- | --- | --- |
| O1.1 Locate and distinguish relevant source, revision and work item | Given AP-ST12, AP-AC01 r1 and AP-T18, which establishes the current rule and what is missing? | Log links AP-ST12/AP-AC01 r1, identifies missing cutoff and revision confirmation, labels AP-T18 as implementation task rather than acceptance/deployment evidence; identifies PO/BA as clarification owner. |
| O1.2 Formulate an actionable question before execution | What precise question resolves the cutoff, including equality at the boundary? Write it before opening stakeholder response. | Clarification row asks minimum lead time and whether exactly the cutoff is allowed; status pending/unknown until reply, no invented threshold, bug or execution result. |
| O1.3 Record confirmed requirement and determine testable expected behavior | After the r2 reply, derive expected cancellation eligibility at 10:00 and 10:01 on 11 Jan for the stated appointment. | Log retains r1 reference/question, records r2, authority, confirmed AC and reply; 24h exactly allowed, 23h59m not allowed; no claim that tests were run. |

### F07.02 — Test Case & Test Data Management (F07-O2)

- Prior knowledge: F04 case design/EP/BVA/traceability; confirmed C01–C05 and .01 log. Consume that revision rather than rederive business rules from actual output.
- Required hands-on: create case rows in workbook with case/AC IDs, prerequisites, independent fixture/input, steps, expected before execution; identify missing condition and readiness. Optional TestRail suite/case/run demonstrator.
- Knowledge/visual intent: many-to-many AC → case → data/fixture, case definition vs actual run; use a readable register and visible links, with a learner identifying a missing link and writing a case before feedback (native table/Figure/reuse where fit).
- Misconceptions: one AC equals one case; links prove full coverage; copy expected from actual. Out of scope: exhaustive technique coverage, test management administration, production data or automation.
- Transfer scenario (document upload, synthetic): UP-AC01 r3 accepts PDF only; UP-AC02 r3 limits file size to at most 5 MB, inclusive (provided file sizes already in MB). Existing UP-TC01 uses a valid PDF 2 MB and expects acceptance; UP-TC02 uses PNG 2 MB and expects rejection, both intended to check format. Required dummy fixtures: valid PDF 5 MB (available) and valid PDF 6 MB (initially missing from the declared exercise workspace until provisioned). No other rule or combined-error priority.

| Child outcome | Concrete check/question | Expected observable evidence |
| --- | --- | --- |
| O2.1 Derive and trace a missing case from confirmed AC | Which rule lacks a distinguishing check despite existing cases? | Identifies UP-AC02; states UP-TC01 alone cannot show rejection above limit; records targeted AC/revision and avoids claiming full coverage from links. |
| O2.2 Write runnable positive/negative case definitions and data | Add two rows for 5 MB and 6 MB valid PDFs; keep format valid. | Distinct IDs linked to UP-AC02 r3, upload steps, correct PDF data and expected accept at 5 MB/reject at 6 MB; precondition ready/reset stated; result/status not prefilled as executed. |
| O2.3 Assess fixture readiness separately from case design | The specified 6 MB file is not present. What changes in the preparation artifact? | Marks 6 MB fixture unavailable/not ready, names file to provision and recheck before run; retains expected outcome from AC and case identity, no actual result or product Fail. |

### F07.03 — Test Execution (F07-O3)

- Prior knowledge: .02 cases/fixtures, F05 status/metrics, F06 tool limits. Check build, revision and fixture before operating.
- Required hands-on: run selected taught cases on actual Project C teaching Build A; record observations and statuses/reasons in Run sheet. Preserve each run/build/case version and evidence links; never force reference totals onto real learner runs.
- Knowledge/visual intent: case definition → run/context → observed result/evidence → status; visually distinguish four states using words not color alone, e.g. native run table and answer-hidden classification before feedback.
- Misconceptions: failed setup is product Fail; planned equals executed; new run overwrites old. Out of scope: automated execution, real systems, deeper debugging or metrics theory.
- Transfer scenario (export, supplied synthetic observations): EX-R01, build EX-A, case revision r2, required seeded dataset EX-D1. EX-T01 expects CSV with 3 rows and observes 3; EX-T02 expects CSV with 3 rows and observes 2; EX-T03 additionally needs a separate unavailable dataset before execution; EX-T04 is planned but not started due to time. EX-R02 on build EX-B is a separate later run; its actual outcome is not supplied.

| Child outcome | Concrete check/question | Expected observable evidence |
| --- | --- | --- |
| O3.1 Establish run context/readiness before judging | Fill run header from EX-R01 and identify what prevents EX-T03 execution. | Run ID/build/case revision/dataset stated; unavailable EX-T03 prerequisite and reason recorded, no invented execution. |
| O3.2 Record observed actuals and distinguish all four statuses | Complete four Run rows from supplied observations. | EX-T01 actual 3/Pass; EX-T02 actual 2/Fail; EX-T03 Blocked with setup reason and no actual; EX-T04 Not Run with time reason and no actual. Retain expected values and case links; mark these supplied observations, not own browser execution. |
| O3.3 Preserve provenance across rerun/build | How should EX-R02 be represented before evidence arrives? | A separate EX-R02/EX-B record, no result assumed, preserve EX-R01 unchanged; name required observation/evidence and distinguish planned vs executed. |

### F07.04 — Technical Evidence Collection (F07-O4)

- Prior knowledge: N04 request/response, N09 build/runtime, F05 evidence and .03 Run. Required hands-on: reproduce bounded Project C symptom, screenshot and open DevTools Network/Console, reload served example and inspect actual same-origin read-only fixture GET (method/path/status/response); log evidence tied to case/run/build and distinguish illustrative registration POST; optional Postman read-only equivalent. Readable fallback is interpretation, not actual operation.
- Knowledge/visual intent: UI symptom → matching evidence → bounded inference/next investigation; pair actual fixture GET and its actual meaning separately from a clearly simulated registration response; flexible annotated capture/table or appropriate ArtifactInspector, with evidence selection/redaction and feedback.
- Misconceptions: error status proves root cause; screenshot establishes all context; simulated request equals capture. Out of scope: advanced API/security/debugging, credential inspection, real or external calls; no real secrets.
- Transfer scenario (unfamiliar export; explicitly simulated supplied evidence, not a capture to recreate): EX-R03/build EX-C/case EX-T05, 12:01; user clicks Export, UI says “Export failed”, screenshot S-05 labels run/build/request ID ex-17. Sample network rows at 12:01: ex-17 GET /exports/sample.csv → 503, body {"code":"TEMP_UNAVAILABLE"} with fake sensitive header Authorization: DEMO_SECRET; ex-18 GET /icons/export.svg → 200 is unrelated. No backend log or root-cause evidence.

| Child outcome | Concrete check/question | Expected observable evidence |
| --- | --- | --- |
| O4.1 Select and correlate evidence with observed symptom | Which screenshot/request belongs with EX-T05, and which row is irrelevant? | Evidence row links S-05/ex-17, EX-R03/EX-C/EX-T05/time and actual stated UI symptom; method/path/status/body retained; ex-18 unrelated; both clearly marked supplied simulation. |
| O4.2 Sanitize while retaining diagnostic value | Prepare shareable excerpt from ex-17. | Removes or redacts the Authorization value (no raw fake secret in final artifact); retains correlation ID, method/path, 503 and error code; notes redaction. |
| O4.3 Separate observation from causal inference | State what evidence demonstrates and what remains to verify. | Correlated example shows the export request returned 503 alongside UI failure; does not establish backend root cause; suggests authorized reproduction and checking correlated service logs/scope, no invented success or external call. For actual Project C operation, evidence must identify genuine fixture GET rather than claiming real registration POST. |

### F07.05 — Defect Workflow & Retesting (F07-O5)

- Prior knowledge: F02 confirmation/regression; F05 defect reporting and prioritization; .03 run and .04 evidence. Required hands-on: write C-BUG01 linked to C-TC04; run Build B confirmation and neighboring regression (C-TC03/05), retain A/B records and justify disposition. Optional Jira issue link/transition.
- Knowledge/visual intent: actual mismatch → linked report → reported fix/new build → independent confirmation + targeted regression → close/reopen/uncertain. Use an original flow/decision Figure and separate before/after run table; learner writes report or selects a next action before feedback.
- Misconceptions: developer says Fixed equals PASS; every failed observation establishes a product bug; confirmation proves no regression. Out of scope: full defect management cadence, root-cause diagnosis, mandatory issue workflow/permissions, automated regression.
- Transfer scenario (seat reservation): SR-AC02 r4 permits booking a free seat; SR-AC03 rejects already booked seat. In SR-R01/build SR-A, SR-TC02 on seeded occupied seat S12 unexpectedly displays “Reserved”; evidence SR-E02 records steps (open S12, click Reserve) and result. Developer says “Fixed” but initially no deployed build is identified. After readiness question, supply SR-B, same requirement revision, independent reset fixtures S12 occupied/S13 free. Two hypothetical independent result branches supplied only after learner plans rerun: (i) S12 rejected, S13 accepted; (ii) S12 still accepted. No wider regression results.

| Child outcome | Concrete check/question | Expected observable evidence |
| --- | --- | --- |
| O5.1 Write a reproducible linked defect report | Produce a report from SR-R01/SR-E02. | Title describes occupied seat accepted; SR-AC03 r4, case/build/run/fixture and repeatable steps linked; expected rejected vs actual Reserved; evidence and limits, no asserted root cause or invented severity. |
| O5.2 Plan and execute/interpret distinct confirmation and regression | What is needed before retest, then what two checks on SR-B and why? | Initially no claim of fix until correct build/data ready; confirmation S12 occupied must reject, regression S13 free must accept, justified adjacent behavior; new run IDs/build and expected outcomes separate from prior record. For transfer, record only supplied branch results, not actual browser run. |
| O5.3 Recommend disposition from actual evidence | Interpret branches (i)/(ii), and what if no retest evidence is available? | (i) confirmation Pass and selected regression Pass, recommend close subject to team authority/remaining scope; (ii) confirmation Fail, recommend reopen; if absent evidence, pending/uncertain. Preserve SR-A observation; no broad release assertion. |

### F07.06 — Testing Handoff & Reporting (F07-O6)

- Prior knowledge: F05 planning/metrics/risk and .01–.05 linked artifacts. Required hands-on: summarize actual workbook by build, report scope, denominator, open/blocked/unrun, limits, recommendation and owner to next role; label sample predecessor when used.
- Knowledge/visual intent: artifact → scoped counts/denominator → evidence-backed interpretation → handoff; show distinct build views and readable data table/chart, with a learner deriving a ratio and bounded decision before feedback. Do not repeat F05 metric theory.
- Misconceptions: high pass rate equals release-ready; combine different builds; tester owns authorization. Out of scope: advanced dashboard/management metrics, release governance redesign and product certification.
- Transfer scenario: document download module, DL-R01/build DL-A, revision r2, ten planned IDs: six Pass, DL-T07 Fail (download incorrect; open DL-BUG1/evidence DL-E07), DL-T08 Blocked by missing permission fixture, DL-T09/T10 Not Run due to time. Later DL-R02/build DL-B contains only one separately supplied confirmation Pass for DL-T07; no remaining regression, blocked or unrun rerun evidence. Team lead owns release decision, developer owns fix evidence, fixture owner supplies permission data, tester owns remaining tests/report.

| Child outcome | Concrete check/question | Expected observable evidence |
| --- | --- | --- |
| O6.1 Calculate scoped totals and ratios without mixing builds | Calculate DL-A executed/planned and passed/executed; show DL-B separately. | DL-A 10 planned, 7 executed, 6 Pass, 1 Fail, 1 Blocked, 2 Not Run; 7/10=70% executed, 6/7≈85.7% pass among executed; labels denominator; DL-B one observed confirmation Pass only, no merged numerator or implied full coverage. |
| O6.2 Interpret evidence and remaining uncertainty | What remains open/untested after the supplied confirmation? | Links original DL-BUG1/DL-E07 and later confirmation evidence, reports no regression proof; DL-T08 missing fixture and DL-T09/10 unrun remain explicit, release risk not resolved; no automatic closure or coverage claim. |
| O6.3 Produce actionable handoff with ownership | Write concise scope/build-specific handoff and recommend next actions. | Names revision, runs/builds, counts, defect and risks/limitations; requests fixture owner provision data, tester run blocked/unrun and selected regression, developer/team verify defect disposition; team lead decides release, no unsupported release-ready verdict. |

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
