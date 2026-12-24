# F02 — Testing in SDLC — Module Blueprint v1.0

**Design approved by PO, 2026-12-23 ICT.** Scope: the seven ordered lessons and boundaries below. Execution status and authority remain separate in the [task index](../../execution/task-index.md).

## 1. Position and purpose

Foundation module 2 of 7. Build on Newbie (especially N07–N09) and F01; equivalent knowledge is recommended, not an access gate. F02 moves from the purpose and activities of testing to choosing when, where, why and how extensively to test a feature/change throughout its lifecycle. Relevant to manual, automation and specialist testers. Do not repeat whole Newbie/F01 lessons; no programming, paid accounts, external service credentials, CI configuration or infrastructure administration required.

Reference: [ISTQB CTFL v4.0.1 syllabus](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf), 2024-09-15, Chapter 2 (pp. 24–31), all 10 explicit objectives (2 K1, 8 K2); accredited-course 130-minute reference is not a TesterLab duration quota. Include keyword coverage and original applied reasoning, not accreditation or copied questions. Validate exact terminology against primary sources in CP research. 

Outcomes: explain how lifecycle choices affect testing; select useful early/testing activities and distinguish test-first approaches; explain DevOps feedback and improvement; distinguish five levels and four CTFL types; select change-related testing by objective and impact; explain maintenance triggers and appropriate scope.

## 2. Ordered lesson tree

Module Overview and Module Review are existing constructs, not lessons. Module intended identity: foundation-f02 / testing-in-sdlc; Vietnamese title: Kiểm thử trong vòng đời phát triển phần mềm. IDs below are proposed conventions, reconcile against actual registry and stable identity contracts; do not duplicate or alter existing modules.

| Lesson | English title | Vietnamese title | Intended slug | Primary LO |
| --- | --- | --- | --- | --- |
| F02.01 | Testing in the SDLC | Kiểm thử trong vòng đời phát triển phần mềm | testing-in-the-sdlc | FL-2.1.1, FL-2.1.2 |
| F02.02 | Shift-left & Test-first Approaches | Kiểm thử sớm và phát triển định hướng kiểm thử | shift-left-test-first-approaches | FL-2.1.3, FL-2.1.5 |
| F02.03 | Testing in DevOps & Continuous Delivery | Kiểm thử trong DevOps và phát hành liên tục | testing-in-devops-continuous-delivery | FL-2.1.4, FL-2.1.6 |
| F02.04 | Test Levels | Các cấp độ kiểm thử | test-levels | FL-2.2.1 |
| F02.05 | Test Types & Testing Scope | Các loại và phạm vi kiểm thử | test-types-testing-scope | FL-2.2.2 |
| F02.06 | Confirmation, Regression, Smoke & Sanity | Kiểm thử khi phần mềm thay đổi | confirmation-regression-smoke-sanity | FL-2.2.3 |
| F02.07 | Maintenance Testing | Kiểm thử trong giai đoạn bảo trì | maintenance-testing | FL-2.3.1 |

## 3. Objective coverage and evidence targets

| LO | Level | Observable learner evidence |
| --- | --- | --- |
| FL-2.1.1 | K2 | Explains how a lifecycle changes timing/scope, documentation, approach, automation and responsibilities in a concrete feature. |
| FL-2.1.2 | K1 | Recognizes good practices applicable across lifecycles, including corresponding QA/test activities, distinct objectives by level, early analysis/design and feedback on work products. |
| FL-2.1.3 | K1 | Recognizes TDD, ATDD and BDD from representative situations. |
| FL-2.1.4 | K2 | Explains DevOps effects, fast feedback, automation and its trade-offs including maintenance/cost, with a realistic pipeline example. |
| FL-2.1.5 | K2 | Explains early testing opportunities and limits without implying later testing becomes unnecessary. |
| FL-2.1.6 | K2 | Uses a retrospective observation to propose an actionable improvement and a way to inspect its effect. |
| FL-2.2.1 | K2 | Distinguishes all five levels by test object, objective, basis, likely defects and context-appropriate responsibilities. |
| FL-2.2.2 | K2 | Distinguishes functional, non-functional, black-box and white-box testing and their possible overlap with different levels. |
| FL-2.2.3 | K2 | Separates confirmation from regression by objective and selects plausible affected scope for a change. |
| FL-2.3.1 | K2 | Explains maintenance testing triggers and how risk, size and change influence scope, including impact analysis. |

Keyword coverage: test object, test level, test type; component, component integration, system, system integration, acceptance and integration testing; functional, non-functional, black-box, white-box; shift left; confirmation, regression and maintenance testing. CP-02 verifies complete Chapter 2 keyword and section coverage; contextual vocabulary is not another curriculum. Mapping is a target, not an achieved PASS.

## 4. Lesson specifications

Core knowledge and observable outcomes are binding; illustrative scenarios are replaceable with equivalent original, pedagogically useful examples. Use existing components and learning architecture. Do not paste this outline as learner prose; CP produces reviewed explanations, examples, applicable visuals, learner actions with feedback and summaries under current standards.

### F02.01 — Testing in the SDLC
- Explain relationships between development/test activities in Waterfall, V-model, iterative/incremental development and Agile; how test timing, scope, artifact detail, techniques, automation and roles adapt.
- Good testing practices across models: corresponding test/quality activities, level-specific objectives, early analysis/design, testers reviewing work products as available. Distinguish early static work from dynamic execution requiring executable items.
- Compare one feature in sequential and incremental delivery, showing reviews/analysis before code and feedback across iterations. V-model associations illustrate planning, not a rigid organizational law. Agile does not mean no documentation or no planning.
- Outcome: justify different testing activities for the same feature in different lifecycles. No full SDLC/Scrum repeat.
- **Learner and starting point:** Foundation learner moving from naming SDLC models (N07) to planning testing; already recognizes stories/acceptance criteria (N08), test analysis, design and execution (F01.05).
- **Likely misconceptions and mental model:** Testing waits for code; Agile skips planning/evidence; the V-model prescribes job ownership. Reconstruct which work product becomes available when, which quality activity it enables, and when executable evidence becomes possible.
- **Explain lifecycle impact (FL-2.1.1).** Check: a library adds holds either in one scheduled release or in increments (place, cancel, notify). Expected: compare timing/scope of checks and justify context-specific evidence detail, test approach, repeatable automation and responsibilities; distinguish early review/design from execution on a build.
- **Recognize practices that carry across models (FL-2.1.2).** Check: with a draft hold rule, interface design and complete service, identify practices worth retaining in either plan. Expected: corresponding quality activities, prompt feedback on drafts, analysis/design before execution, and distinct objectives for lower- and higher-level checks.
- **Outside this lesson:** Re-teaching SDLC/Scrum, detailed review procedures and prescribing a staffing or automation process.

### F02.02 — Shift-left & Test-first Approaches
- Early Testing and Shift-left: testing perspective throughout the lifecycle, examples, trade-offs and later verification still needed.
- TDD (red/green/refactor), ATDD (collaborative acceptance examples before implementation), BDD (shared behavioral examples, illustrative Given/When/Then). Compare purposes, participation and feedback; not simply three test-automation tools.
- Contrast a late ambiguity discovery with early acceptance discussion using an original feature. Recognize how test-first approaches guide implementation; no coding/Cucumber setup. Detailed ATDD case design belongs in F04.
- Outcome: recognize the approaches and explain which early activity helps a concrete problem.
- **Learner and starting point:** Foundation learner who can read a story/acceptance criterion (N08) and distinguish review or design before code from running software (F01.05, F02.01).
- **Likely misconceptions and mental model:** Shift-left means doing every test earlier; a script or Given/When/Then syntax alone identifies a test-first approach. Reconstruct how early examples influence decisions before code and what later integration evidence still needs.
- **Recognize TDD, ATDD and BDD (FL-2.1.3).** Check: compare a failing check driving renewal-rule code, a team deriving pre-code acceptance examples from agreed criteria, and stakeholders describing desired renewal behavior in shared concrete examples before implementation. Expected: identify the dominant emphasis of each, including TDD's make-it-pass/refactor loop; acknowledge possible overlap.
- **Explain a useful shift-left choice and its limit (FL-2.1.5).** Check: the requirement says “renewals close Friday” without a time. Expected: explain how a pre-code review with boundary examples exposes the ambiguity, its upfront coordination cost, and why later verification of the running service is still needed.
- **Outside this lesson:** Writing test code, framework setup and F04's detailed ATDD case design.

### F02.03 — Testing in DevOps & Continuous Delivery
- DevOps collaboration, CI, continuous delivery vs continuous deployment, continuous testing and feedback. Testing can happen at multiple pipeline points, not one universal Test stage.
- Illustrative automated quality gate and useful human verification, fast feedback, regression support, trade-offs (automation effort, maintenance, false confidence, environment constraints).
- Retrospectives: identify what happened, agree actionable process improvements, assign/follow up and inspect effect without blame; useful beyond Agile.
- Outcome: explain purpose of a pipeline result and propose evidence-based process improvement. No CI YAML, Docker or infrastructure setup.
- **Learner and starting point:** Foundation learner who knows how to distinguish a merged change, a running build and a release (N09), and can recognize roles (N08) and early feedback (F02.02).
- **Likely misconceptions and mental model:** A green pipeline proves readiness; deployment opens the feature; a retrospective ends at discussion. Reconstruct where a change generates evidence, who responds, and how an agreed change to the process is checked in a later cycle.
- **Explain DevOps feedback and trade-offs (FL-2.1.4).** Check: an automated check for a delivery-slot change passes when a full slot rejects one further booking, but no person has tried the slot-selection journey; the build is deployable but production deployment waits for a decision. Expected: explain what that particular result establishes without inferring other coverage from a green gate, identify a useful human check, explain a speed/repetition benefit and maintenance/environment cost, and distinguish this delivery policy from automatic deployment and from feature activation.
- **Use a retrospective to explain improvement (FL-2.1.6).** Check: two delivery-slot changes had late feedback because the test environment was not ready. Expected: propose a process action with an owner and follow-up, and compare time to first usable feedback across comparable subsequent changes, without attributing blame.
- **Outside this lesson:** CI YAML, Docker, provisioning, tool administration and full retrospective facilitation.

### F02.04 — Test Levels
- All five CTFL levels: component (unit), component integration, system, system integration, acceptance. Compare object, purpose, basis, likely defects and roles without rigid job boundaries or mandatory sequence.
- One coherent commerce example: price calculation, cart/pricing component interaction, complete shopping system, external payment integration, business acceptance. Explicitly identify the system boundary; distinguish component integration and system integration.
- Acceptance testing includes UAT, operational, contractual/regulatory, alpha and beta at awareness depth; distinguish evaluation purpose and context.
- Outcome: select/justify level in an unfamiliar case. Do not equate E2E with acceptance or require all levels in strict order.
- **Learner and starting point:** Foundation learner familiar with components and external services (N03–N04), test object/objective/basis (F01.01/.06) and development/testing relationships (F02.01).
- **Likely misconceptions and mental model:** Every interface is system integration; seeing a complete flow or knowing who runs it settles the level; levels always run in order. Reconstruct components inside one stated boundary, neighboring systems outside it, and the distinct aim of checking business or operational readiness.
- **Distinguish the five levels (FL-2.2.1).** Check: in a bike-rental service, compare an isolated fee rule, a rental-to-billing handoff inside the product, whole-service return behavior against its system spec, a handoff to an external locker system, and station staff checking operational fitness against release criteria. Expected: label all five and cite the object/boundary, goal and basis; connect representative defects and plausible contributors to those checks without assigning exclusive roles.
- **Explain why the same path can serve different levels (FL-2.2.1).** Check: a technician and a station lead both return a bike through the same screens. The first compares the resulting rental status with the system specification; the second assesses whether staff can complete returns under representative station conditions without manual workarounds, an explicit acceptance criterion. Expected: distinguish system behavior against the spec from readiness in actual station work against acceptance criteria; decide from the goal and evidence, not the screen or the job title alone.
- **Outside this lesson:** Detailed integration strategies, harness implementation and contractual, regulatory or operational acceptance procedures.

### F02.05 — Test Types & Testing Scope
- CTFL functional, non-functional, black-box and white-box testing. Distinguish level, type, technique, scope/purpose and manual/automated execution; these dimensions can coexist, not mutually exclusive. Black/white-box also classify families of techniques in F04; do not conflate type and specific technique.
- Non-functional examples: performance, security, usability, compatibility, reliability, accessibility; awareness of relevant quality attributes and trade-offs, not specialist procedures.
- TesterLab extensions E2E, happy path, negative testing: explain goal/context and limitations; E2E is not inherently UI-only or a single CTFL level; negative test can pass.
- Outcome: classify and justify several simultaneously applicable testing dimensions for a given scenario. Defer techniques and specialist domains.
- **Learner and starting point:** Foundation learner who recognizes specified behavior and quality constraints in requirements (N08), knows what a test basis supplies (F01.06) and can identify levels (F02.04).
- **Likely misconceptions and mental model:** Functional means black-box; one label excludes other labels; negative means expected failure. Reconstruct separate decisions about the quality goal, the basis used to derive the check, the object level, flow scope and execution method.
- **Distinguish and combine all four CTFL types (FL-2.2.2).** Check: a booking cancellation is checked against the refund rule, against a response-time target, and through branches deliberately selected from implementation logic. Expected: distinguish functional from non-functional and specification-based black-box from structure-based white-box; support overlapping labels when the same check meets both descriptions.
- **Explain which other testing dimensions describe the same check (FL-2.2.2; TesterLab scope extensions).** Check: manually cancel an eligible booking through the full service journey, then try an ineligible booking that the system should reject. Expected: distinguish level and manual execution from type, describe when the journey is E2E, and distinguish a happy path from a passing negative check; do not infer a specific technique.
- **Outside this lesson:** F04 technique selection/coverage calculations and specialist performance, security or accessibility methods.

### F02.06 — Confirmation, Regression, Smoke & Sanity
- Confirmation (retest) verifies the original defect correction, using appropriate evidence; regression checks unintended effects, possibly elsewhere or in connected systems. Both can be relevant for one change and any applicable level.
- Choose regression scope by impact, risk, dependencies and practical constraints; full test suite is not automatically required or automatically sufficient. Consider automation without making it mandatory.
- Typical smoke (quick critical capability/build readiness check) and sanity (focused quick check of changed/related scope) usage; distinguish from confirmation/regression by intent, explicitly acknowledge team-specific terminology and overlap.
- Example: discount bug fix, confirm original failure and inspect potentially affected totals, shipping, payments. Outcome: choose and explain distinct checks and limitations after a change.
- **Learner and starting point:** Foundation learner who can compare expected and observed behavior, trace an affected dependency (F01.03/.06), identify the running build (N09) and distinguish level from type (F02.04/.05).
- **Likely misconceptions and mental model:** Every check after a fix is confirmation; regression always means running the whole suite; smoke/sanity names determine test intent. Reconstruct the original failure separately from the paths a shared change could affect, with quick checks answering only bounded questions.
- **Separate confirmation from impact-based regression (FL-2.2.3).** Check: one new booking previously generated two identical appointment reminders at the configured reminder time. A fix targets that failure; the changed sending service also handles rescheduling and cancellation. Expected: repeat the original booking scenario on the fixed build and observe a single reminder in the corresponding test window, not two; select checks for the connected unchanged flows, explain the impact/risk, and state what the chosen scope does not establish.
- **Distinguish quick readiness and focused checks from change-related objectives (FL-2.2.3; TesterLab terminology extension).** Check: the same team first checks sign-in and booking on a newly delivered build, then samples the changed reminder flow. Expected: explain broad build readiness for deeper testing versus a focused changed-area signal, and why a smoke/sanity label alone neither demonstrates the original fix nor covers regression risk; usage is team-specific.
- **Outside this lesson:** Full regression strategy, risk-scoring models and writing automated suites.

### F02.07 — Maintenance Testing
- Post-release testing for corrections/hotfixes, enhancements, environment/software changes, migration, integration changes and retirement including appropriate archival/data retention checks.
- Impact analysis, risk and change/system size guide scope; consider changed and unchanged areas and operational evidence. No production write or deployment authorization, no live customer data.
- Example: payment provider upgrade with unchanged UI but changed transaction behavior, order status, refund and data integrity risks.
- Outcome: identify triggers and justify appropriate scope/evidence for maintenance. Distinguish maintenance context from regression/confirmation objectives.
- **Learner and starting point:** Foundation learner who distinguishes deployment from release and knows safe test environments (N09), change traceability (F01.06), and confirmation/regression objectives (F02.06).
- **Likely misconceptions and mental model:** Maintenance means only hotfixes; no visible UI change means no impact; successful migration means retire immediately. Reconstruct a live service before and after change, with dependencies and retained information that may cross the transition.
- **Recognize maintenance triggers and explain why tests are needed (FL-2.3.1).** Check: an active equipment-loan service receives a correction, an extension to the return window, a supplier connector/host upgrade, and a move to an archive followed by retirement of an old reader. Expected: classify corrections, enhancements, environmental/integration changes, migration and retirement; identify what could break or become unrecoverable in each context.
- **Justify a maintenance scope from impact and evidence (FL-2.3.1).** Check: only the loan-record store changes, but returns and monthly reports share it; some records must remain retrievable before the old reader is withdrawn. Expected: prioritize representative preservation and retrieval/recovery evidence plus checks on shared existing flows, explain how risk and system/change size affect breadth, and separate maintenance context from confirmation/regression objectives.
- **Outside this lesson:** Production changes, real learner/customer records, migration scripts, deployment/retirement procedures and retention-policy design.

## 5. Practice and assessment direction

Illustrative coherent commerce project can connect lifecycle planning, level/type classification, selection of tests after a change and regression impact. PP-01 must independently assess actual reviewed CP knowledge and learning needs; none/one/multiple standalone activities or inline/external activities as appropriate under existing PP contracts, not a fixed count or mandated scenario. Keep embedded learner action/feedback distinct from standalone Practice. QP derives assessments from approved reviewed CP knowledge; test understanding/transfer with original cases, not only vocabulary recall. Existing completion, question identity/version and engine rules unchanged. No new shared engine, dependencies, schema, business or hosted authority; escalate genuine gaps.

## 6. Depth boundaries and acceptance

F03 owns detailed static testing/reviews; F04 owns technique application/coverage and detailed ATDD; F05 owns planning, test pyramid/quadrants and risk-management depth; F06 owns tool/automation fundamentals; F07 owns integrated practical tooling/workflow. Specialist Web/API/Data/Mobile/Security/Performance domains own deeper testing. F02 introduces only necessary context; respect existing module identities and scope.

Apply current Module Delivery, CP/QP/PP, QL-01–06, CP-QG01–10, Module Preview & Handoff, exact-candidate independent education/technical QA, independent product review and separate Execution Report audit, applicable CI, PO acceptance/merge, and distinct DEV publication standard. Evidence must demonstrate actual coverage of objectives, truthful examples, coherent progression, and applicable learner journey/feedback and rendered quality; no PASS from blueprint mapping. No additional governance, release authority or automatic publication replay.
