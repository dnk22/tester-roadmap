# CA-01 — Knowledge Domains v0.4

**Date:** 2026-12-12. **Status:** 15-domain list provisionally agreed by PO; group labels and coverage descriptions clarify the agreed direction. Newbie and Foundation module trees agreed; remaining domain modules are deferred candidates, not approved lesson specifications. First product scope is Newbie + Foundation, delivered incrementally. IDs below are display/order labels only, not immutable database IDs or route segments.

## 1. Curriculum baseline

| Order | Group | Knowledge Domain | Intended coverage |
|---|---|---|---|
| 01 | Foundational Knowledge | Newbie | IT and software foundations: computer/OS, Internet/network, client-server, data formats, SDLC, roles and environments |
| 02 | Foundational Knowledge | Foundation | ISTQB CTFL: fundamentals, testing in SDLC, static testing, analysis/design, managing test activities, tools |
| 03 | Core Testing Skills | Test Analysis & Design | Requirements, conditions, test scenarios/cases/data, black-box/white-box/experience-based techniques, traceability and coverage |
| 04 | Core Testing Skills | Test Execution & Defect Management | Test preparation/execution, reproduce/isolate, evidence, defect lifecycle, confirmation/regression, reporting and work tools |
| 05 | Core Testing Skills | Functional Testing | Business logic, workflows, validation, functional access rules, integration/E2E, consistency, edge cases and acceptance |
| 06 | Technical Testing | Web Testing | Web concepts, HTML/CSS/JS at tester depth, browser, DevTools, web functional/responsive/compatibility testing |
| 07 | Technical Testing | Mobile Testing | Android/iOS concepts, lifecycle, installation, devices, permissions, interruptions, logs, mobile-specific scenarios |
| 08 | Technical Testing | API & Backend Testing | HTTP, API contracts, services, identity/access, API tools, integration, state, retry/idempotency, asynchronous systems |
| 09 | Technical Testing | Database & Data Testing | Data model, SQL for testers, data preparation, validation/integrity, transactions, concurrency/migration testing |
| 10 | Technical Testing | Test Automation | Programming/scripting for testers, automated test design, web/API/mobile automation, fixtures, framework maintenance, continuous testing |
| 11 | Specialist Testing | Performance Testing | Workload, performance metrics, load/stress/spike/soak, tools, analysis and reporting |
| 12 | Specialist Testing | Security Testing | Risk, authentication/authorization, OWASP awareness, security test techniques in authorized environments |
| 13 | Specialist Testing | Usability & Accessibility Testing | UX/usability evaluation, keyboard/screen reader, accessibility standards and techniques |
| 14 | Professional Testing | Test Management | Strategy, planning, risk, estimation, monitoring/control, metrics, release readiness, team/stakeholders |
| 15 | Professional Testing | Quality Engineering | Agile, shift-left/right, defect prevention, RCA, Git/CI/CD, environments, observability, testability, process improvement, AI-assisted testing |

Groups are navigation aids, not seniority bands or required sequences. No fixed limit of 15 domains forever. AI system testing, Game, IoT, embedded and other specialties may become future domains, not part of approved baseline list. Programming for Testers initially belongs in Test Automation with cross-references from relevant domains; exact shared-module ownership still to discuss. Project Labs, Learning Paths, exam prep and Tools Catalog are proposed ways to use content, not additional domains.

## 2. Candidate module boundaries for next discussion

| Domain | Candidate modules (illustrative, not final) |
|---|---|
| Newbie | AGREED: nine modules in [Foundational Knowledge](foundational-knowledge.md), including Web/API, Identity/Access and delivery basics. |
| Foundation | AGREED: seven modules (six CTFL-aligned + practical workflow/tools) in [Foundational Knowledge](foundational-knowledge.md). |
| Test Analysis & Design | Requirement Analysis; Test Conditions; Scenario/Case Design; Black-box; White-box; Experience-based; Advanced Techniques; Test Data; Traceability & Coverage. [Domain 03 roadmap proposal v0.1 (draft, not approved)](core-testing-skills/test-analysis-and-design.md). |
| Test Execution & Defect Management | Preparation; Execution; Investigation; Reporting; Defect Lifecycle; Confirmation/Regression; Test Summary; Jira/test-management tools |
| Functional Testing | Business Logic; Workflow; Input Validation; Functional Auth/Access; State/Lifecycle; Integration; E2E; Data Consistency; Exceptions; Acceptance |
| Web Testing | Web Fundamentals; HTML/CSS; JS for Testers; Browser; DevTools; Web Functional Testing; Compatibility/Responsive; Advanced Web Testing |
| Mobile Testing | Mobile Fundamentals; OS Basics; Lifecycle; Installation/Updates; Device Compatibility; Permissions; Network/Interruptions; Debugging; Mobile Test Techniques |
| API & Backend Testing | Backend Fundamentals; HTTP; REST/Contracts; OpenAPI; Auth; API Techniques; API Tools; State/Consistency; Async Integration; Other Protocols |
| Database & Data Testing | Data Fundamentals; Relationships; SQL Basics; SQL Analysis; Test Data Preparation; Data Validation; Transactions; Integrity; Advanced Data Testing |
| Test Automation | Automation Fundamentals; Programming/Scripting; Automated Test Design; Web/API/Mobile Automation; Frameworks; Mocking/Data; Maintenance; CI |
| Performance Testing | Fundamentals/Metrics; Workload; Test Types; Tool Execution; Bottleneck Analysis; Reporting |
| Security Testing | Fundamentals/Risk; Identity & Access; OWASP; Authorized Test Techniques; Evidence/Reporting |
| Usability & Accessibility Testing | Usability; UX Evaluation; Accessibility Standards; Keyboard; Screen Readers; Audit Techniques |
| Test Management | Strategy; Planning; Risk; Estimation; Monitoring/Control; Metrics; Release Readiness; Stakeholders/Team |
| Quality Engineering | Agile; Shift-left/right; Defect Prevention; RCA; Git; CI/CD; Environments; Observability; Testability; Process Improvement; AI-assisted Testing |

Boundary rule proposed for review: Foundation introduces concepts once; deeper domains teach distinct application/outcomes, reference the canonical foundational item. Functional Testing targets system/business behavior while Analysis & Design covers transferable methods; execution targets evidence and operational workflow. Web/Mobile/API/DB teach technical contexts, Automation teaches reusable automation engineering. Management owns planning/strategy; Quality Engineering owns process/testability/quality across SDLC. Security focuses security properties; functional authorization checks reference shared concepts. No duplicate full lessons for overlapping topics. Confirm ownership/prerequisites when reviewing module trees.

## 3. Technical depth policy

| Depth | Goal | Web example |
|---|---|---|
| Understand | Explain relevant behavior and test risks | HTML form, JS event/async, browser storage/cache |
| Inspect & Diagnose | Gather evidence, isolate likely layer | DOM/Console/Network/Application in DevTools |
| Apply | Perform targeted testing or write useful test script | Selectors, assertions, test data, network/validation scenarios |

Full application development is not core tester scope. Examples: HTML/CSS to inspect layout/forms, not build a complete UI; JavaScript to read logic/events/async and write tests, not advanced frontend architecture; framework awareness if needed, not a React/Vue course. Backend concepts to test contracts and failures, not build a NestJS/Spring app. SQL to prepare/check authorized test data, not DBA specialization. Mobile fundamentals and logs, not full native app development. Specialist/automation tracks may require deeper programming when tied to learning objectives; do not require every learner to study every language/tool.

## 4. Classification and paths

Target hierarchy Domain -> Module -> Lesson. Difficulty and optional career-stage tags independent of hierarchy; allow multiple or none, not a certification or access gate. Suggested difficulty beginner/intermediate/advanced, career labels fresher/junior/middle/senior/lead only when helpful; exact controlled values and sorting not yet approved. Prerequisites guide learning, do not lock lessons. Stable IDs independent of title/slug/order/taxonomy/locale. Learning paths (Manual QA, Automation QA, API, Mobile, Test Lead, etc.) are illustrative and reuse canonical content; no duplication or separate progress records. Exact path schema pending CA-01/CA-02.

## 5. Reference register and synthesis

Expanded source hierarchy, professional certifications, standards and domain mapping: [Reference Frameworks v0.1](reference-frameworks.md). PO agreed to the expanded research direction; domain list unchanged. Detailed syllabus audit is required before each module group is finalized.

Primary: [ISTQB certification portfolio](https://istqb.org/certifications/), [CTFL](https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/), [Advanced Test Analyst](https://istqb.org/certifications/certified-tester-advanced-level-test-analyst/). CTFL for common foundations; Test Analyst/Technical Test Analyst for analysis and technical testing; Test Management for management; Test Automation Engineering/Strategy for automation; Agile and specialist Mobile, Performance, Security, Usability/Accessibility for relevant domains. Refer to current official syllabi when authoring. Mapping is curricular synthesis, not a claim of ISTQB accreditation or direct one-to-one certifications for Web/API/DB.

English-language general course references from prior discussion:
- [The Complete Software Testing Bootcamp](https://www.udemy.com/course/testerbootcamp/) — broad testing foundations, applied manual and technical topics.
- [Manual Software Testing + Agile with Jira](https://www.udemy.com/course/learn-manual-software-testing-with-live-project-jira-tool/) — manual workflows, requirements, execution and defect tooling.
- [Software Testing Masterclass — From Novice to Expert](https://www.udemy.com/course/software-testing-masterclass-from-novice-to-expert/) — general testing coverage.
- [Practical Software Testing](https://www.udemy.com/course/selenium-cucumber-integration/) — manual/technical/automation practice candidate.
- [Software Tester Course — Become an Effective Tester](https://www.udemy.com/course/software-tester-course-become-an-effective-tester/) — applied test workflow candidate.

Developer roadmaps/official technical docs supplementary only: e.g. [MDN Learn](https://developer.mozilla.org/en-US/docs/Learn_web_development), [Chrome DevTools](https://developer.chrome.com/docs/devtools/), [Postman Learning](https://www.postman.com/learn/). These are reference candidates recorded from discussion, not a fresh URL/paid-course audit in this docs revision. Exact titles, links, enrollment, ratings, syllabus editions and lesson-level mapping must be verified before formal resource publication; volatile popularity statistics deliberately not frozen. No reproduction of paid course content or proprietary exam questions.

## 6. Open decisions

PO priority: design and deliver Newbie/Foundation end-to-end first. Defer detailed module trees of domains 03–15 until their turn. See [incremental delivery policy](https://github.com/dnk22/tester-roadmap/blob/0c96df1e2c5962c2c6beb5984ba5bfc682bc7359/docs/architecture/content-architecture.md#4a-incremental-product-delivery--po-decision-2026-12-12).

Review overlap and depth for each domain; finalize canonical module tree and prerequisites; decide group/navigation labels, stable IDs, difficulty/tag vocabulary and sorting; choose initial publication order and scope. No official lesson authoring or software implementation authorized. Update this document and CONTENT-ARCH index after each PO decision.
