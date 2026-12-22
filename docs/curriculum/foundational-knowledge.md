# CA-01A — Foundational Knowledge v0.8

Date: 2026-12-12. CONTENT-ARCH remains DRAFT. Newbie and Foundation module trees AGREED by PO; first product scope. No lesson authoring or implementation authorization. Module codes are discussion labels, not immutable content IDs.

## 1. Newbie — IT & Software Fundamentals (AGREED)

Audience: learners with no IT background. No prerequisites. Goal: understand the software being tested, basic system components, roles and delivery process; explain an elementary request/data flow and recognize possible layers of failure. Not a programming course.

| Module | Coverage |
|---|---|
| N01 Computer & Operating Systems | Hardware/software; CPU, RAM, storage; OS; files, folders, processes, permissions |
| N02 Internet & Networking | Internet/network; IP, domain, DNS; port/protocol; client-server communication |
| N03 Software & Application Fundamentals | Application/system software; desktop/web/mobile apps; frontend/backend/database; system components |
| N04 Web & API Fundamentals | How websites work; HTTP/HTTPS; request/response; APIs and system communication |
| N05 Data Fundamentals | Basic data types/structures; JSON/XML/CSV; database/storage; application data flow |
| N06 Identity & Access Fundamentals | User/account; authentication/authorization; session/cookie/token; role/permission |
| N07 Software Development Lifecycle | Requirements/design/development/testing/deployment/maintenance; Waterfall/V-model; Agile/Scrum/Kanban |
| N08 Software Development Organization | BA/PO/PM/developer/tester/DevOps; epic/feature/story/task; requirement/acceptance criteria; collaboration |
| N09 Software Environments & Delivery | Local/DEV/TEST/UAT/Staging/PROD; source/version control; build/deployment/release; version/configuration/log |

Depth: understand, recognize and explain; no mandatory JS, SQL, Postman, Git CLI or developer environment setup. HTTP and APIs deepen in API & Backend Testing; browser in Web Testing; data in Database & Data Testing; identity in Functional/API/Security; Agile in Foundation/QE; Git and delivery in QE. Example outcome: explain frontend -> backend -> database -> response in a simple login flow (illustrative, not universal architecture). Newbie knowledge may be skipped by learners already familiar; no hard prerequisite gate.

## 2. Foundation — Software Testing Fundamentals (AGREED)

PO approved 2026-12-12: seven modules (six CTFL v4.0.1 chapter-aligned modules plus one practical workflow/tools extension). Knowledge equivalent to Newbie is recommended, not a hard access gate. Covers all testing directions, not only manual testing. Teach concepts AND basic application; no claim of ISTQB accreditation. Topic lists define agreed coverage, not one lesson per topic, fixed lesson count or final lesson titles. Use the [official CTFL syllabus](https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/) to check learning objectives during lesson design.

### F01 — Fundamentals of Testing

[Detailed F01 Module Blueprint v1.0](foundation/f01-fundamentals-of-testing.md) **APPROVED DESIGN / NOT ADMITTED — 2026-12-20 ICT**. Seven ordered lessons; all 14 CTFL v4.0.1 Chapter 1 objectives mapped (3 K1, 11 K2), with explicit TesterLab depth extensions, boundaries, per-lesson evidence targets and QL-01–06 acceptance. This settles the F01 lesson tree only, not F02–F07 lesson details or further execution. The PO expressly withheld task assignment/admission; the blueprint is not a claim or execution authorization. Await separate explicit PO direction.

- Introduction, objectives and value of testing; software quality; QA, QC and testing; verification vs validation; testing vs debugging.
- Error, defect, failure, root cause; seven testing principles.
- Test process (planning, monitoring/control, analysis, design, implementation, execution, completion); testware; traceability; context-dependent activities.
- Testing mindset, essential skills, independence, roles, whole-team collaboration.
Outcome: explain why testing matters, distinguish failure from cause without unsupported diagnosis, recognize the activities and artifacts in a test workflow.

### F02 — Testing in SDLC
- Testing across Waterfall, V-model, Agile and DevOps; good testing practices; shift-left; TDD, ATDD, BDD at introductory depth; retrospectives.
- Five CTFL test levels: component, component integration, system, system integration, acceptance. Distinguish level, type and technique; not a mandatory sequence.
- Functional, nonfunctional, black-box and white-box testing; confirmation, regression and maintenance testing (including triggers/impact).
- TesterLab applied vocabulary: smoke, sanity, E2E, happy path, negative testing. Explain context-dependent terminology rather than asserting universal definitions.
Outcome: choose relevant testing activities and scope for a feature/change in its lifecycle.

### F03 — Static Testing
- Static vs dynamic testing; reviewable work products, value and limitations of static testing; static analysis awareness.
- Requirement review; early stakeholder feedback; review process, roles/responsibilities, informal review, walkthrough, technical review, inspection; review success factors.
Outcome: identify ambiguities, omissions and contradictions in requirements before execution; provide actionable review feedback.

### F04 — Test Analysis & Design Fundamentals
- Test basis/object/condition/scenario/case/data; expected/actual results; procedure/suite; coverage and oracle. Distinguish analysis from design and implementation.
- Black-box: equivalence partitioning, boundary value analysis (including CTFL 2-value/3-value), decision tables, state transitions. Calculate basic coverage and design test cases, not only memorize names.
- White-box: statement and branch coverage, value and limitations; pseudocode/flowchart sufficient at this level.
- Experience-based: error guessing, exploratory and checklist-based testing.
- Collaboration-based: collaborative user story writing, acceptance criteria, ATDD.
Outcome: derive test conditions and cases, select an appropriate technique, justify expected results and coverage. Interactive demonstrations and basic exercises for EP/BVA/decision tables/state transitions; exact engines/lesson tree pending. No mandatory programming.

### F05 — Managing Test Activities
- Planning: scope, objectives, test plan, entry/exit criteria, estimation, prioritization, test pyramid, testing quadrants.
- Risk: product vs project risk, likelihood/impact, analysis, prioritization, mitigation/control, residual risk.
- Monitoring, control, completion; metrics, progress and completion reporting; configuration management.
- Defect management: severity vs priority, lifecycle, reproducibility, report/evidence, triage, resolution and confirmation.
Outcome: prioritize tests by risk, produce a basic plan/report, document a reproducible issue, explain residual risk and limits of coverage. Advanced strategy/organizational management deferred.

### F06 — Test Tools & Automation Fundamentals
- Categories of testing tools, purposes and selection criteria; benefits and risks of automation; awareness of static, design, execution, coverage, nonfunctional, DevOps and collaboration tools.
- Distinguish reusable testing skill from a specific vendor/product; no requirement to master all tools, buy a license or write automated tests.
Outcome: choose a suitable type of tool and explain when automation is helpful or inappropriate.

### F07 — Practical Testing Workflow & Tools (TesterLab extension)
- Project workspace, requirement documentation, issue tracking, test case/suite/run management, spreadsheets/templates, evidence collection, defect communication, summary reporting and technical tools overview.
- Representative tools for hands-on workflow: Jira (issue/story/bug), TestRail or equivalent (case/run/results), Excel/Google Sheets (cases/checklists/data/traceability/reports), Confluence or equivalent (read requirements/AC), screenshots/screen recording and basic logs. Basic DevTools Console/Network inspection for evidence and basic Postman request familiarization; not full Web/API testing.
- Awareness only: database clients (DBeaver/pgAdmin), mobile diagnostics (ADB/Logcat), Git/GitHub, Playwright/Selenium/Cypress, JMeter/k6, ZAP/Burp, CI/CD; AI-assisted testing introductory awareness with verification and data privacy. Product names are representative, not mandatory subscriptions or final tool integrations. Use simulations/free alternatives where appropriate.
- Practical workflow: read story and AC -> clarify -> identify conditions/data/cases -> execute -> record Pass/Fail/Blocked/Not Run -> gather sanitized evidence -> report/link defect -> confirm fix -> report results and residual risks.
Outcome: execute a coherent small testing workflow with basic work artifacts. No real credentials, sensitive evidence or unauthorized systems; no mandatory external paid account. Tools Catalog is a possible later discovery mechanism, exact schema not approved.

## 3. Foundation boundaries and outcomes (AGREED)

Foundation introduces canonical concepts and basic application; future domains reference them instead of repeating full introductory lessons. Test Analysis & Design deepens techniques and coverage; Test Execution & Defect Management deepens evidence/investigation/workflows; Functional Testing deepens business behavior; Web/API/DB/Mobile teach relevant technical testing; Automation deepens code/frameworks; Test Management and QE deepen strategy/process. Difficulty, learning objective, career stage and prerequisites are distinct; exact schema pending. No hard domain gates or professional-seniority claims.

Proposed integrated practice context: registration requirements (email validity/uniqueness, age bounds, password, terms), requirement review, test conditions, EP/BVA, cases, execution, defect report, confirmation and residual risk. This illustrates agreed outcome, not final scenario/rubric or mandatory lab for every lesson. No prior API/SQL/automation skill required. Existing BE-02 full lesson quiz >=50% completion rule unchanged.

Learning outcomes across Foundation: explain principles/terminology and test lifecycle; identify requirement issues; select and apply basic techniques; design and execute test cases; record evidence and defects; prioritize by risk; use basic workflow tools; report results honestly. Exact lesson granularity, actual bank content, practice specifications, asset delivery, versioning, physical schemas and acceptance remain open. Logical assessment/media policy is agreed in CA-03/05. Approximate topic counts discussed earlier are not fixed requirements.

## 4. Delivery priority (PO decision 2026-12-12)

Newbie (9 modules) and Foundation (7 modules) are the first product scope. Defer detailed design of the other 13 domains. Use an incremental vertical-slice approach: settle the minimal reusable content architecture, lesson authoring/rendering, review/assessment and practice contracts needed for the current slice; approve a bounded implementation and content scope; deliver a coherent module end-to-end; validate and review it for a production release. Do not wait for all 15 domain trees or all future engine capabilities to finish. Future domains repeat the same workflow. Module-level release is a target cadence, not automatic deploy approval; required shared dependencies and end-to-end checks must pass. No official content or code authorization granted by this design decision alone. See [CONTENT-ARCH index](../engineering/modules/content/content-architecture.md) for delivery gates.

## 5. Module learning framework (AGREED)

All nine Newbie modules and seven Foundation modules follow [Learning Content Framework v0.4](../content-production/learning-design-standards.md). No change to approved module names/order or scope. Each module begins with a combined Module Overview/knowledge summary and references/links to its lessons, followed by ordered lessons, and ends with a cumulative Module Quiz (Module Review); no separate trailing Module Summary. Every lesson ends with a small random completion quiz from the centralized Question Bank filtered by domain/module/lesson (default 5, configurable per CA-03). Module Quiz samples the same bank by domain/module across its lessons and evaluates module completion. Overview and module quiz are not ordinary lessons. Optional internal practice and references/external practice remain unchanged. Target bank storage is DB with CMS admin authoring; implementation timing and contracts pending. Internal practice optional; provide relevant external practice/reference links when internal practice is absent. Include further-reading references in lessons and quiz explanations where available. F07 retains its integrated Foundation workflow and does not replace the individual module consolidations. Lesson quiz >=50%; module completion requires all published lessons completed and designated module quiz >=50%, with no quiz access gate or practice gate. CA-03 agrees configurable lesson/module defaults 5/10, all published lessons covered by Module Quiz, fixed assigned sets and durable Module Quiz pass. CA-05 agrees shared references, Git media and optional PDF summaries. Exact lesson tree, physical persistence/version changes, practice and implementation remain open.

## Revision log

| Revision | Decision |
|---|---|
| v0.1 | PO approved Newbie nine-module tree and depth. Foundation candidate recorded. |
| v0.2 | PO approved Foundation seven-module coverage, including practical workflow/tools; Newbie + Foundation first, incremental module delivery through production. Remaining domains deferred. |
| v0.3 | PO agreed common module/lesson learning framework: required Learn and Quiz, optional internal Practice with external resources where absent, references and module consolidation/assessment. |
| v0.4 | PO approved Module Summary + Module Review; random lesson quizzes from centralized DB-backed, CMS-administered Question Bank target. |
| v0.5 | PO merged Module Summary into initial Overview; final module quiz, scope filters and respective completion purpose agreed. |
| v0.6 | Revised hierarchy and lesson/module completion rules accepted; see Content Hierarchy v0.1. |
| v0.8 | PO approved F01 detailed seven-lesson blueprint and CTFL Chapter 1 LO mapping, design only. No F01 task/admission or further module scope changed. |

## PO amendment — Tester-first Newbie and N02 blueprint (2026-12-17 ICT)

Newbie is for aspiring software testers, not full-stack developers or infrastructure engineers. Select knowledge that helps learners understand the system under test, observe testing phenomena and prepare for later testing modules. Teach only the depth needed for those outcomes; omit specialist implementation/administration detail. Module discussion approves the skeleton (goal, ordered lessons, core knowledge, boundaries, and optional practice direction); CP/QP/PP develop the detailed objectives, instruction, questions and practice design within it. Do not require PO to predesign these routine deliverables. Keep actual verified CP knowledge shared across workflows. No automatic admission of other modules.

[N02 — Internet & Networking Blueprint v1.1](newbie/n02-internet-networking.md) APPROVED, immutable blob `4cb4987651e74dcd42424f4ea21a2410d5a96cab`. Four lessons; connection observation is a suggested practice, PP decides actual need/count. N02 source has its separate publication operation. See Implementation Status for current lifecycle/priority. At the N02 approval, N04–N09 retained agreed module-level scope only; later explicit blueprint approvals below supersede that limitation for the named module only.

## PO-approved Module Delivery v2.0 — 2026-12-17 ICT

[One module, one PR](../workflows/module-delivery/content-module-delivery-workflow-v2.0.md), approved immutable blob `1082239a8c950e6969c184d23ebbd7b70126af2c`, governs N02 and future explicitly admitted modules. It supersedes previous separate Lesson/Quiz/Practice parent/branch/PR and mandatory prior Practice specification wording for new module delivery only. One module parent, one branch, one content PR by default; CP/QP/PP internal workstreams, verified shared knowledge, independent non-author QA/review, exact candidate CI and explicit PO merge. PP-01 independently decides Practice need/count/form (none, one, several, inline, external); Mít reviews rationale internally, no routine per-exercise PO approval; explicit PO requirements and material scope/architecture/dependency/component approval gates remain. No mandatory Practice, separate workstream merge or child PR. Broad-impact shared change only via separately approved exception. DEV publication retains separate operational gates and minimal reviewed source activation PR only if actually required. No automatic hosted authority, pipeline activation, PROD, new scheduler or N01 retrofit. Historical approvals and existing active claims preserved.

[N03 — Software & Application Fundamentals Blueprint v1.0](newbie/n03-software-application-fundamentals.md) APPROVED 2026-12-18 ICT, immutable blob `c7cad4330ce3b9cae9560e8596e42ef48369b93d`. Four lessons; practice idea nonbinding, PP-01 decides actual need/count. N03-DEVELOPMENT is the next module source admission; N02 publication remains separate and the existing schedule/priority gates apply. See Implementation Status for current lifecycle; no N03 publication authorization granted here.

[N04 — Web & API Fundamentals Blueprint v1.0](newbie/n04-web-api-fundamentals.md) APPROVED 2026-12-18 ICT, immutable blob `db383754ba2269c754377d0f69769310e50cbfaf`. Four lessons; website operation, HTTP/HTTPS, API communication and introductory Network observation. Practice idea nonbinding; PP-01 decides actual need/count. N04-DEVELOPMENT queued after N03 source integration and subject to existing publication-priority/safe-handoff gates, including the [MP Preview Pack amendment](../workflows/module-delivery/content-module-delivery-workflow-v2.0.md#31-module-preview--handoff-mp--po-amendment-2026-12-18-ict). No N04 publication or further module authoring authorization was granted by that admission.

[N05 — Data Fundamentals Blueprint v1.0](newbie/n05-data-fundamentals.md) APPROVED 2026-12-18 ICT, immutable blob `beb7ded05cc2e6bb0fd1e1c312aa5e854bdf2319`. Four lessons: data types/structures, JSON/XML/CSV, database/storage and application data flow; no mandatory SQL or live database access. Practice idea nonbinding; PP-01 decides actual need/count. N05-DEVELOPMENT queued after N04 source integration, subject to existing publication-priority/safe-handoff gates and [MP Preview Pack](../workflows/module-delivery/content-module-delivery-workflow-v2.0.md#31-module-preview--handoff-mp--po-amendment-2026-12-18-ict). No N05 publication or detailed N06–N09 authoring authorization.

[N06 — Identity & Access Fundamentals Blueprint v1.0](newbie/n06-identity-access-fundamentals.md) APPROVED 2026-12-19 ICT, immutable blob `23b681fd4c7456b7c6604d0a590c81771d9c2649`. Four lessons: identity/accounts, authentication, session/cookie/token and authorization/access control. Practice idea nonbinding; PP-01 decides actual need/count. N06-DEVELOPMENT queued after N05 source integration, subject to existing publication-priority/safe-handoff gates and MP Preview Pack. No N06 publication or detailed N07–N09 authoring authorization.

[N07 — Software Development Lifecycle Blueprint v1.0](newbie/n07-software-development-lifecycle.md) APPROVED 2026-12-19 ICT, immutable blob `9307e26547bb2c949e445c1ad6454d5d8286a999`. Four lessons: SDLC activities, Waterfall/V-Model, Agile and iterative/incremental development, Scrum/Kanban. Practice idea nonbinding; PP-01 decides actual need/count. N07-DEVELOPMENT queued after N06 source integration, subject to existing publication-priority/safe-handoff gates and MP Preview Pack. No N07 publication or detailed N08–N09 authoring authorization.

[N08 — Software Development Organization Blueprint v1.0](newbie/n08-software-development-organization.md) APPROVED 2026-12-19 ICT, immutable blob `55544775fbf777522de642a32381a2377079c8ed`. Four lessons: project roles, requirements/acceptance criteria, work organization, and team collaboration. PO requested detailed learner-facing content; N08-specific knowledge depth, concrete application outcomes and independent educational QA evidence are binding within existing CP/QP/PP gates (no length/media quotas). Practice idea nonbinding; PP-01 decides actual need/count. N08-DEVELOPMENT queued after N07 source integration, subject to existing publication-priority/safe-handoff gates and MP Preview Pack. Earlier Newbie module content will be reviewed separately; this does not authorize reopening or changing N01–N07, N08 publication or N09 detailed authoring.

[N09 — Software Environments & Delivery Blueprint v1.0](newbie/n09-software-environments-delivery.md) APPROVED 2026-12-19 ICT, immutable blob `cf5e0b4cf98da51cd35d71f3e15225eba495d5a2`. Four lessons: software environments, source/version control, build/deployment/release, and system-state observation (version/build/configuration/log). Tester-first depth, concrete application outcomes and independent educational QA evidence are binding within existing CP/QP/PP gates (no length/media quotas). Practice idea nonbinding; PP-01 decides actual need/count. N09-DEVELOPMENT queued after N08 source integration, subject to existing publication-priority/safe-handoff gates and MP Preview Pack. All nine Newbie module blueprints are now agreed; this is curriculum design completion only, not source integration, hosted publication, domain acceptance, authorization to reopen earlier modules, or detailed Foundation admission. Domain-wide quality review remains a separate decision.

## PO decision — F01 Foundation detailed design (2026-12-20 ICT)

[F01 — Fundamentals of Testing Blueprint v1.0](foundation/f01-fundamentals-of-testing.md) **APPROVED DESIGN / NOT ADMITTED**, immutable blob `593c08ec5571af91cb33772c51f0bfab8d96960b`. The existing seven-module Foundation roadmap and six CTFL chapter alignments plus practical F07 extension remain intact; CTFL v4.0.1 remains primary, not a claim of accreditation. F01 seven-lesson sequence, complete Chapter 1 objective map, contextual examples, knowledge depth and acceptance scope are approved; all applicable QL, CP/QP/PP, Module Delivery and scoped MA-03 rules govern if later admitted. No F01-DEVELOPMENT task is created, assigned or authorized: the PO explicitly requests no work by Mít yet. No F02–F07 detailed designs, implementations, publication or Newbie changes authorized. The module-level coverage summary above remains navigation; the pinned F01 blueprint governs detailed approved F01 design. A future separately approved admission must pin its exact revision and verify actual dependencies/authority.
