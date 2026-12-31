# CA-01A — Foundational Knowledge v0.8

Newbie and Foundation module trees agreed by PO; first product scope. This roadmap defines product scope, not execution status or permission. Module codes are discussion labels, not immutable content IDs.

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

[Detailed F01 Module Blueprint v1.0](foundation/f01-fundamentals-of-testing.md) **APPROVED DESIGN / NOT ADMITTED — 2026-12-20 ICT**. Seven ordered lessons; all 14 CTFL v4.0.1 Chapter 1 objectives mapped (3 K1, 11 K2), with explicit TesterLab depth extensions, boundaries, per-lesson evidence targets and QL-01–06 acceptance. This settles the F01 lesson tree only, not subsequent module lesson details or further execution. The PO expressly withheld task assignment/admission; the blueprint is not a claim or execution authorization. Await separate explicit PO direction.

- Introduction, objectives and value of testing; software quality; QA, QC and testing; verification vs validation; testing vs debugging.
- Error, defect, failure, root cause; seven testing principles.
- Test process (planning, monitoring/control, analysis, design, implementation, execution, completion); testware; traceability; context-dependent activities.
- Testing mindset, essential skills, independence, roles, whole-team collaboration.
Outcome: explain why testing matters, distinguish failure from cause without unsupported diagnosis, recognize the activities and artifacts in a test workflow.

### F02 — Testing in SDLC

[Detailed F02 Module Blueprint v1.0](foundation/f02-testing-in-sdlc.md) — **APPROVED DESIGN — 2026-12-23 ICT**. Seven ordered lessons, all 10 CTFL v4.0.1 Chapter 2 objectives (2 K1, 8 K2), explicit TesterLab extensions and module boundaries. Execution authority and state are separate in the task index.
- Testing across Waterfall, V-model, Agile and DevOps; good testing practices; shift-left; TDD, ATDD, BDD at introductory depth; retrospectives.
- Five CTFL test levels: component, component integration, system, system integration, acceptance. Distinguish level, type and technique; not a mandatory sequence.
- Functional, nonfunctional, black-box and white-box testing; confirmation, regression and maintenance testing (including triggers/impact).
- TesterLab applied vocabulary: smoke, sanity, E2E, happy path, negative testing. Explain context-dependent terminology rather than asserting universal definitions.
Outcome: choose relevant testing activities and scope for a feature/change in its lifecycle.

### F03 — Static Testing

[Detailed F03 Module Blueprint v1.0](foundation/f03-static-testing.md) — **APPROVED DESIGN — 2026-12-25 ICT**. Six ordered lessons, eight CTFL v4.0.1 Chapter 3 objectives, Project A, two knowledge-depth levels, required visual/interaction intent and reserved transfer checks. Conditional F03 component scope and integrated Practice direction approved; actual admission and execution state belong to the task index.

- Static vs dynamic testing; reviewable work products, value and limitations of static testing; static analysis awareness.
- Requirement review; early stakeholder feedback; review process, roles/responsibilities, informal review, walkthrough, technical review, inspection; review success factors.
Outcome: identify ambiguities, omissions and contradictions in requirements before execution; provide actionable review feedback.

### F04 — Test Analysis & Design Fundamentals

[Detailed F04 Module Blueprint v1.0](foundation/f04-test-analysis-design.md) — **APPROVED DESIGN / NOT ADMITTED — 2026-12-26 ICT**. Ten ordered lessons, all 14 CTFL v4.0.1 Chapter 4 objectives (9 K2, 5 K3), clarified Project A authentication handoff and synthetic Project B e-commerce, two knowledge-depth levels, required semantic representations/actions, four conditional capability families and an integrated Test Design Workshop direction. PO explicitly withheld task admission and assignment; no implementation or publication authority.

- Test basis/object/condition/scenario/case/data; expected/actual results; procedure/suite; coverage and oracle. Distinguish analysis from design and implementation.
- Black-box: equivalence partitioning, boundary value analysis (including CTFL 2-value/3-value), decision tables, state transitions. Calculate basic coverage and design test cases, not only memorize names.
- White-box: statement and branch coverage, value and limitations; pseudocode/flowchart sufficient at this level.
- Experience-based: error guessing, exploratory and checklist-based testing.
- Collaboration-based: collaborative user story writing, acceptance criteria, ATDD.
Outcome: derive test conditions and cases, select an appropriate technique, justify expected results and coverage. Interactive demonstrations and basic exercises for EP/BVA/decision tables/state transitions/structural coverage; approved lesson tree and detailed representation intent in the blueprint, exact engines and implementation scope pending later admission. No mandatory programming.

### F05 — Managing Test Activities

[Detailed F05 Module Blueprint v1.0](foundation/f05-managing-test-activities.md) — **APPROVED DESIGN / NOT ADMITTED — 2026-12-30 ICT**. Nine ordered lessons covering all 16 CTFL v4.0.1 Chapter 5 objectives (4 K1, 9 K2, 3 K3); shared F04 Project B checkout release exercise, explicit independent transfer checks, a single conditional Prioritization Workshop capability priority, and a mandatory F05.01 rendered-lesson/Harness pilot checkpoint before extending production to F05.02–F05.09. No task admission or implementation/publication authority.

- Planning: scope, objectives, test plan, entry/exit criteria, estimation, prioritization, test pyramid, testing quadrants.
- Risk: product vs project risk, likelihood/impact, analysis, prioritization, mitigation/control, residual risk.
- Monitoring, control, completion; metrics, progress and completion reporting; configuration management.
- Defect management: severity vs priority, lifecycle, reproducibility, report/evidence, triage, resolution and confirmation.
Outcome: prioritize tests by risk, produce a basic plan/report, document a reproducible issue, explain residual risk and limits of coverage. Advanced strategy/organizational management deferred.

### F06 — Test Tools & Automation Fundamentals

[Detailed F06 Module Blueprint v1.0](foundation/f06-test-tools-automation-fundamentals.md) — **APPROVED DESIGN — 2026-12-31 ICT**. Three lessons, both CTFL v4.0.1 Chapter 6 objectives (one K2, one K1), applied automation decision/interpretation, shared Project B, conditional Assertion Simulator gap priority and explicit F07/Automation boundaries. Execution authority and state are recorded separately in the task index.
- Categories of testing tools, purposes and selection criteria; benefits and risks of automation; awareness of static, design, execution, coverage, nonfunctional, DevOps and collaboration tools.
- Distinguish reusable testing skill from a specific vendor/product; no requirement to master all tools, buy a license or write automated tests.
Outcome: choose a suitable type of tool and explain when automation is helpful or inappropriate.

### F07 — Practical Testing Workflow & Tools (TesterLab extension)

[Draft F07 Module Blueprint v0.1](foundation/f07-practical-testing-workflow-tools.md) — **DRAFT FOR PO / CLAUDE REVIEW — 2026-12-31 ICT**. Six proposed lessons, Project C registration workflow, evidence and artifact handoff, and an independent Project Lab candidate with conditional capability decision. Not approved final design, no admission or implementation authority.

- Project workspace, requirement documentation, issue tracking, test case/suite/run management, spreadsheets/templates, evidence collection, defect communication, summary reporting and technical tools overview.
- Representative tools for hands-on workflow: Jira (issue/story/bug), TestRail or equivalent (case/run/results), Excel/Google Sheets (cases/checklists/data/traceability/reports), Confluence or equivalent (read requirements/AC), screenshots/screen recording and basic logs. Basic DevTools Console/Network inspection for evidence and basic Postman request familiarization; not full Web/API testing.
- Awareness only: database clients (DBeaver/pgAdmin), mobile diagnostics (ADB/Logcat), Git/GitHub, Playwright/Selenium/Cypress, JMeter/k6, ZAP/Burp, CI/CD; AI-assisted testing introductory awareness with verification and data privacy. Product names are representative, not mandatory subscriptions or final tool integrations. Use simulations/free alternatives where appropriate.
- Practical workflow: read story and AC -> clarify -> identify conditions/data/cases -> execute -> record Pass/Fail/Blocked/Not Run -> gather sanitized evidence -> report/link defect -> confirm fix -> report results and residual risks.
Outcome: execute a coherent small testing workflow with basic work artifacts. No real credentials, sensitive evidence or unauthorized systems; no mandatory external paid account. Tools Catalog is a possible later discovery mechanism, exact schema not approved.

## 3. Foundation boundaries and outcomes (AGREED)

Foundation introduces canonical concepts and basic application; future domains reference them instead of repeating full introductory lessons. Test Analysis & Design deepens techniques and coverage; Test Execution & Defect Management deepens evidence/investigation/workflows; Functional Testing deepens business behavior; Web/API/DB/Mobile teach relevant technical testing; Automation deepens code/frameworks; Test Management and QE deepen strategy/process. Difficulty, learning objective, career stage and prerequisites are distinct; exact schema pending. No hard domain gates or professional-seniority claims.

Proposed integrated practice context: registration requirements (email validity/uniqueness, age bounds, password, terms), requirement review, test conditions, EP/BVA, cases, execution, defect report, confirmation and residual risk. This illustrates agreed outcome, not final scenario/rubric or mandatory lab for every lesson. No prior API/SQL/automation skill required. Existing BE-02 full lesson quiz >=50% completion rule unchanged.

Learning outcomes across Foundation: explain principles/terminology and test lifecycle; identify requirement issues; select and apply basic techniques; design and execute test cases; record evidence and defects; prioritize by risk; use basic workflow tools; report results honestly. Exact lesson granularity, actual bank content, practice specifications, asset delivery, versioning, physical schemas and acceptance remain open. Logical assessment/media policy is agreed in CA-03/05. Approximate topic counts discussed earlier are not fixed requirements.

## Delivery and learning boundaries

Newbie (9 modules) and Foundation (7 modules) are the first product scope. Detailed design of other domains is deferred. Newbie is tester-first: choose knowledge that helps learners understand the system under test, observe testing phenomena and prepare for later domains, not full-stack development or infrastructure administration. Module blueprints define objectives, ordered lessons, core knowledge, depth and optional practice direction. CP/QP/PP develop detailed deliverables within approved scope. F07 remains the integrated Foundation extension, not a replacement for individual module consolidation.

The current [learning design standards](../docs/content-production/learning-design-standards.md), [content hierarchy](../docs/engineering/modules/content/content-hierarchy.md) and [Module Delivery](../docs/delivery/module-delivery.md) own general learning and delivery contracts. Consult the [task index](../execution/task-index.md) separately for execution state and exact approvals; no blueprint grants execution or publication permission.

## Module blueprints

- [N01 — Computer & Operating Systems](newbie/n01/n01-computer-operating-systems.md)
- [N02 — Internet & Networking — Module Blueprint v1.1](newbie/n02-internet-networking.md)
- [N03 — Software & Application Fundamentals — Module Blueprint v1.0](newbie/n03-software-application-fundamentals.md)
- [N04 — Web & API Fundamentals — Module Blueprint v1.0](newbie/n04-web-api-fundamentals.md)
- [N05 — Data Fundamentals — Module Blueprint v1.0](newbie/n05-data-fundamentals.md)
- [N06 — Identity & Access Fundamentals — Module Blueprint v1.0](newbie/n06-identity-access-fundamentals.md)
- [N07 — Software Development Lifecycle — Module Blueprint v1.0](newbie/n07-software-development-lifecycle.md)
- [N08 — Software Development Organization — Module Blueprint v1.0](newbie/n08-software-development-organization.md)
- [N09 — Software Environments & Delivery — Module Blueprint v1.0](newbie/n09-software-environments-delivery.md)
- [F01 — Fundamentals of Testing](foundation/f01-fundamentals-of-testing.md)
- [F02 — Testing in SDLC](foundation/f02-testing-in-sdlc.md)
- [F03 — Static Testing](foundation/f03-static-testing.md)
- [F04 — Test Analysis & Design Fundamentals](foundation/f04-test-analysis-design.md)
- [F05 — Managing Test Activities](foundation/f05-managing-test-activities.md)
- [F06 — Test Tools & Automation Fundamentals](foundation/f06-test-tools-automation-fundamentals.md)
- [F07 — Practical Testing Workflow & Tools — draft](foundation/f07-practical-testing-workflow-tools.md)

The [original roadmap and PO decision history](https://github.com/dnk22/tester-roadmap/blob/3be6a96cc3d2a3b91ce109d0474addf151e4233a/docs/curriculum/foundational-knowledge.md) preserve the exact historical approval, revision identities and delivery decisions. F03–F06 have approved detailed designs; F07 has a draft detailed design pending Claude/PO review and separate approval. Actual module execution and publication state belongs to the task index, not historical design approvals.
