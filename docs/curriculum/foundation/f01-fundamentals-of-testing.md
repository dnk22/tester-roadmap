# F01 — Fundamentals of Testing — Module Blueprint v1.0

**Design decision: APPROVED by PO, 2026-12-20 ICT. Execution: NOT ADMITTED.** PO accepted the seven-lesson F01 proposal and requested a detailed Git record, explicitly without assigning Mít yet. This document fixes the curriculum scope, order, depth, learning outcomes, reference mapping and future acceptance boundary. It is not a task record, claim, authoring order, implementation permission, PR instruction, publication approval, or queue entry. No F01-DEVELOPMENT task is authorized by this change. Do not select, research, author, implement, delegate or publish F01 merely because this design is present on dev. Await a separate explicit PO admission with the immutable approved revision; continue existing authorized Newbie publication without interference.

## 1. Position and purpose

Foundation — Software Testing Fundamentals, module order 1 of the seven agreed modules. [Foundational Knowledge](../foundational-knowledge.md) is the domain roadmap. F01 transitions from understanding the software under test (Newbie) to understanding what it means to evaluate software quality. It is for aspiring testers and learners with equivalent Newbie knowledge, across manual, automation and specialist paths. Familiarity with system components, software lifecycle, project organization, requirements/AC and environments from N01–N09 is recommended, not an access gate. No programming, automation framework, API client, SQL, Git CLI, paid account or production-system access is prerequisite.

Primary source: ISTQB Certified Tester Foundation Level, **CTFL syllabus v4.0.1, 2024-09-15**, Chapter 1, pp. 14–23 (sections 1.1–1.5). The approved mapping covers all 14 explicitly listed Chapter 1 learning objectives and its applicable keywords. TesterLab adds original practical explanations, scenarios and vocabulary, not a competing certification. CTFL alignment is a curriculum boundary, not proof that an unbuilt lesson meets an objective, a claim of accreditation or a guarantee of passing the exam. The official Chapter 1 recommended minimum accredited instruction time is 180 minutes; it is a depth reference, not a TesterLab lesson duration or page quota. All Chapter 1 content is potentially recognizable at K1; mapped K-levels guide minimum cognitive depth, not ceilings for original, in-scope applied examples.

### Module-level outcomes

A learner who finishes F01 can:
- Explain testing as an evidence-producing set of activities; name and justify suitable objectives, the benefits and the limitations of testing, including support for informed decisions.
- Distinguish software quality, QA, QC, testing, verification and validation; explain shared responsibility rather than equating an employer's job title with a formal discipline.
- Distinguish human error, defect, failure and root cause; separate observed behavior, plausible explanations, proven causes and subsequent confirmation; distinguish testing/debugging.
- Explain all seven principles and demonstrate their implications in unfamiliar, appropriate contexts.
- Explain the main groups of test activities, how they interact and recur, which questions they answer, how context changes them and what they produce.
- Recognize and distinguish material testware, relate it to the test basis, trace requirement–condition–case–result–defect links and interpret the limits of coverage and test evidence.
- Explain testing and test management responsibilities, generic tester skills, constructive communication, whole-team quality and levels, advantages and drawbacks of independence.

## 2. Approved ordered lesson tree

Seven lessons. Module Overview and Module Review are existing product constructs, not additional lessons. Stable content identities and localized slugs/titles must be reconciled against actual registry/CA-06 contracts at future admission; the IDs and slugs below are intended identity conventions, not evidence of implemented resources. Do not alter Newbie or create duplicate identities. Vietnamese titles are localized display proposals consistent with the approved English lesson names; preserve meaning and standard technical terms.

| Lesson | English title | Vietnamese title | Intended canonical ID / slug | Primary LO |
| --- | --- | --- | --- | --- |
| F01.01 | What Is Software Testing? | Kiểm thử phần mềm là gì? | foundation-f01-what-is-software-testing / what-is-software-testing | FL-1.1.1, FL-1.2.1 |
| F01.02 | Software Quality, QA & QC | Chất lượng phần mềm, QA và QC | foundation-f01-software-quality-qa-qc / software-quality-qa-qc | FL-1.2.2 |
| F01.03 | Errors, Defects, Failures & Debugging | Sai sót, khiếm khuyết, sự cố và gỡ lỗi | foundation-f01-errors-defects-failures-debugging / errors-defects-failures-debugging | FL-1.1.2, FL-1.2.3 |
| F01.04 | Seven Principles of Testing | Bảy nguyên lý kiểm thử | foundation-f01-seven-principles-of-testing / seven-principles-of-testing | FL-1.3.1 |
| F01.05 | Test Process & Activities | Quy trình và hoạt động kiểm thử | foundation-f01-test-process-activities / test-process-activities | FL-1.4.1, FL-1.4.2 |
| F01.06 | Testware & Traceability | Sản phẩm công việc kiểm thử và khả năng truy vết | foundation-f01-testware-traceability / testware-traceability | FL-1.4.3, FL-1.4.4 |
| F01.07 | Test Roles, Skills & Independence | Vai trò, kỹ năng và tính độc lập trong kiểm thử | foundation-f01-test-roles-skills-independence / test-roles-skills-independence | FL-1.4.5, FL-1.5.1–3 |

Intended module ID/slug: foundation-f01 / fundamentals-of-testing. Vietnamese title: **Nền tảng kiểm thử phần mềm**. F01.01–03 establish what testing and quality mean and how problems arise; F01.04 establishes reasoning principles; F01.05–06 explain how work and evidence are organized; F01.07 establishes human responsibilities and independent collaboration. Reuse just enough concepts at transitions; do not repeat entire lessons. Keep F02–F07 as agreed in the domain roadmap; their lesson trees are not admitted or finalized by F01.

## 3. CTFL objective and keyword coverage

This is the PO-approved mapping and a pre-authoring acceptance target, not a coverage PASS. The English descriptions below are original concise paraphrases of the official objectives. K1 = recognition/recall, K2 = understanding demonstrated by explanation, distinction, example or contextual reasoning; F01 has 3 K1 and 11 K2 objectives, no explicitly designated K3 objective. Original applied learner probes are allowed; do not mislabel them as ISTQB K3 requirements or reproduce official exam questions.

| LO | Level | Primary owner | Observable evidence target |
| --- | --- | --- | --- |
| FL-1.1.1 | K1 | F01.01 | Recognizes suitable testing objectives and rejects impossible claims such as proving a defect-free product. |
| FL-1.1.2 | K2 | F01.03 | Distinguishes discovery/evaluation from investigating and removing defects, including subsequent confirmation. |
| FL-1.2.1 | K2 | F01.01 | Explains concrete benefits of testing for users, project/business and decisions, with a meaningful example. |
| FL-1.2.2 | K1 | F01.02 | Recognizes QA as process-oriented and testing as an important product-oriented QC activity. |
| FL-1.2.3 | K2 | F01.03 | Distinguishes root cause, human mistake, defect and observed failure using conditional causal reasoning. |
| FL-1.3.1 | K2 | F01.04 | Explains each of all seven principles and why it matters; recognizes limitations and relevant situations. |
| FL-1.4.1 | K2 | F01.05 | Identifies and explains the purpose/tasks of each of the seven groups and their iterative/parallel relationships. |
| FL-1.4.2 | K2 | F01.05 | Explains how realistic context factors change test approach, effort, artifact detail, coverage or scheduling. |
| FL-1.4.3 | K2 | F01.06 | Distinguishes representative artifacts supporting the respective test activities and their uses. |
| FL-1.4.4 | K2 | F01.06 | Explains traceability for coverage evaluation, change impact, evidence, reporting and decision support. |
| FL-1.4.5 | K2 | F01.07 | Compares test management and testing roles without inventing rigid job boundaries. |
| FL-1.5.1 | K2 | F01.07 | Gives relevant examples of generic testing skills and their purpose in a team. |
| FL-1.5.2 | K1 | F01.07 | Recognizes collaboration and shared responsibility advantages of the whole-team approach. |
| FL-1.5.3 | K2 | F01.07 | Distinguishes degrees of testing independence, benefits, trade-offs and context-appropriate combinations. |

Keyword map (recognized terms, explained naturally, no mandatory glossary-only lesson; primary teaching owner below, legitimate cross-reference elsewhere):
- F01.01: testing, test object, test objective, verification, validation.
- F01.02: quality, quality assurance; supporting quality control (QC).
- F01.03: debugging, defect, error, failure, root cause; supporting expected result, actual result, anomaly, confirmation and regression at recognition depth.
- F01.04: seven principles; introduce the idea and limitations of exhaustive coverage, not full technique/coverage calculations.
- F01.05: test process, test planning, test monitoring, test control, test analysis, test design, test implementation, test execution, test completion.
- F01.06: coverage, test basis, test condition, test case, test data, test procedure, test result, testware, traceability; supporting test suite, test charter, coverage item, test environment requirement, test log and test report.
- F01.07: testing role, test management role, whole-team approach, independence; relevant generic skills and confirmation bias.

During future CP-02, check official Chapter 1 keyword list against coverage, including words not explicitly in a learning objective. Use the official glossary for terminology when useful. Do not silently add new scope for other chapters. Record genuine unresolved terms as knowledge gaps; resolve material gaps through Mít and PO/Architect if needed. No quiz or page count is a substitute for this mapping.

## 4. Lesson specifications

The required knowledge and outcome boundaries below are binding. Examples are original synthetic worked-example specifications or candidate contexts; preserve the intellectual relationship and required learner capability, but choose a better equivalent example if it serves the objective. They are not a mandated section template, fixed number of graphics, scored exercises, final learner prose or prewritten answers for independent QA. The Content Author is expected to produce rich explanatory prose after independent Research and Instructional Design gates, not paste or abbreviate this outline. Use existing components and plain Markdown judiciously; don't turn all content into lists of definitions or cards.

### F01.01 — What Is Software Testing?

**Core knowledge and depth**
- Explain testing as a collection of activities to find defects and evaluate quality of work products, contributing evidence to reduce risk and increase justified confidence. Distinguish a test object (e.g., a requirement, design, feature or executable) and objective (why this check is done). A tester can evaluate non-executable work products, not only run software. Preview review/static analysis vs execution-based testing without pre-teaching F03.
- Discuss typical objectives through their practical meaning: evaluate requirements/design/code or other work products; expose failures or identify defects; achieve the required scope/coverage; check specified requirements, applicable contractual or regulatory criteria; evaluate whether the product meets user/stakeholder needs in operational context; lower quality-related risk; inform decisions and build confidence. Objectives vary with context/risk/work product. Do not imply that all objectives are required for every test, or that tests remove defects automatically.
- Verification: evaluate conformity to specified requirements. Validation: evaluate suitability for stakeholder needs and intended use in operational context. Use paired examples where the specified requirement can be satisfied yet actual needs unmet. These classify objectives/purposes, not necessarily static/dynamic methods, particular roles or fixed lifecycle stages. Avoid the misleading equation verification = static and validation = dynamic.
- Explain why testing matters: earlier discovery enables correction, quality evaluation informs progress/release decisions, provides representation of users' needs, and can support applicable obligations. Testing provides decision evidence; it does not guarantee release readiness, zero defects or full safety/compliance. Quality may improve through actions following findings, not simply because an activity was labeled testing. Do not confuse user acceptance with sole validation or signoff with absence of risk.

**Supporting concepts and boundary**
- Quality/risk/confidence introduced without a taxonomy or risk scoring; L02 develops quality, L04 explains inherent limits, F05 develops risk. Define test objective/object in context; L06 teaches the Test Basis/Testware relationships. Referential use of N03/N07/N08 only.
- No complete test cycle, defect lifecycle, test levels/techniques, security tests, compliance audit or automation walkthrough.

**Illustration and application**
- Synthetic order cancellation: requirement allows cancellation within 30 minutes, but users/business need a viable cancellation experience given fulfillment constraints. Verification can check the specified time rule; validation considers the actual operational need and other stakeholder expectations. Make clear these are different questions and that the underlying requirement may need clarification, not that 30 minutes is always wrong.
- Transfer: an appointment system conforms to its screen specification but fails to meet users' scheduling needs; a review finds a contradictory appointment rule before any software runs. Compare what evidence each example supports. Neither test success nor requirement review proves all quality attributes.
- Show a purpose-to-evidence comparison or concise diagram only when it makes the distinction clearer; no forced component template.

**Outcome evidence and Summary/PDF**
- Learner explains what testing is beyond execution, identifies a relevant test objective for a scenario, distinguishes V&V and gives a practical benefit plus a limitation.
- Standalone Summary preserves the actual purpose, terms, meaningful objectives, V&V comparison with paired example, contributions/limitations. A compact definition list alone cannot meet these outcomes.

### F01.02 — Software Quality, QA & QC

**Core knowledge and depth**
- Explain quality in terms of fulfilling relevant requirements and stakeholder needs. It is multidimensional; a feature may work functionally yet be slow, hard to use, unreliable or fail an access expectation. Use those examples as supporting vocabulary, not a formal ISO quality-characteristic taxonomy, quality score or compliance claim. Distinguish the product's measured behavior from assessment of the process that produced it.
- Explain Quality Assurance (QA) as process-oriented and preventive/improvement-oriented, Quality Control (QC) as product/work-product-oriented assessment/control, and software testing as a major QC activity. Other QC approaches may exist. Do not assert QA guarantees a correct product, that QC only occurs after coding, that testing is exclusively after development, or that quality belongs to just one team. Process and product feedback interact: results can lead to defect fixes as well as improvements to the processes.
- Connect quality, QA, QC and Testing with a semantic comparison or relationship diagram. Examples of process work: defining/revising a review process, quality-oriented development practices. Examples of product work: reviewing a specific requirement for defects, checking a shopping cart against its test objective. A particular review can be static testing/QC while establishing or improving the review process can be QA; classify by purpose, not just activity name or timing.
- Distinguish job titles from activity/responsibility. A person titled QA Engineer may perform testing and process improvement; titles vary. Shared quality is not equivalent to removing specialist testing responsibility. Testers provide evidence and recommendations; scope/acceptance/release accountability follows actual team policy, not a universal tester signoff rule.

**Supporting concepts and boundary**
- Basic Quality Management as framing only; not a management-system course, auditing, maturity model, detailed quality attributes or quality engineering. F02/other domains develop lifecycle-specific quality practices and nonfunctional/specialist testing; QA/QE deepening comes later.
- No duplicate N08 job-title lesson or formal ISO 25010 quality model without separate approval.

**Illustration and application**
- Synthetic cart discount project: define a requirement-review practice (QA), perform review of the actual rule (static testing/QC), test calculated total (dynamic testing/QC), fix defect (development/debugging as applicable), use recurring ambiguity findings to improve review practice (QA). Explain the information flow and possible overlaps.
- Transfer: appointment system passes its functional booking checks but is difficult to use or fails performance expectations; learner explains why functional success is not full quality rather than claiming that one observation establishes systemic quality.
- Contrast process improvement vs assessment of a concrete artifact; avoid a superficial diagram implying QA and QC departments own all quality.

**Outcome evidence and Summary/PDF**
- Learner distinguishes quality, QA, QC, Testing, classifies realistic examples by purpose and corrects the statement "only the QA team owns quality".
- Summary retains relationship, prevention-versus-assessment distinction and paired examples, plus limits of job-title interpretations and shared responsibility.

### F01.03 — Errors, Defects, Failures & Debugging

**Core knowledge and depth**
- Error (human mistake), defect/fault/bug (problem in a work product), failure (inability of the running system/component to behave as required in a relevant condition), root cause (fundamental reason contributing to occurrence of a problem). Explain the differences, not four interchangeable words. Use recognized English terms with natural Vietnamese gloss at first use. Distinguish failure/anomaly evidence from confirmed defect; an apparent anomaly may require clarification.
- Explain a conditional causal model: contributing circumstances may lead to a human error; error can introduce defect; defect may lead to failure under activation conditions. One defect can be latent or produce multiple failures; defects can be in requirement, design, source, configuration/build/testware or other work product, not code alone; failure can arise from environmental conditions as well, and a mismatch may be a test data/expectation issue. Avoid presenting a deterministic linear chain or asserting every failure means a product code defect.
- Explain root cause analysis at recognition depth: distinguish symptom, suspected source, verified defect and fundamental contributing condition; do not assign individual blame or assume root cause from screenshot/log/HTTP status alone. Fixing an immediate defect may not remove its underlying contributing cause.
- Expected vs actual: expected comes from a reliable test basis or agreed oracle at introductory depth; current behavior is not automatically correct; if expected behavior is ambiguous, clarify it. Capture action, context, evidence and uncertainty using prior Newbie concepts. Do not invent evidence or infer hidden implementation.
- Testing and Debugging differ: static testing can reveal a defect directly; dynamic testing can expose failure; debugging investigates cause and corrects the defect, typically including reproduction, diagnosis and repair. Analyzing anomalies as part of testing is not synonymous with fully eliminating their causes. Individuals can do both. Following a correction, confirmation testing verifies that the original issue is resolved; regression testing looks for unintended impacts elsewhere. F02 covers these in depth; passing confirmation alone doesn't prove no regression.

**Supporting concepts and boundary**
- Reference N09 observation/environment/build evidence; no full defect report workflow, severity/priority, code-level debugging, advanced RCA (5 Whys/fishbone), remediation or production access. F05/F07 cover defect reporting/workflow; later domains investigate more deeply.

**Illustration and application**
- Worked synthetic shopping discount: agreed valid 10% discount on subtotal 200,000 VND yields 180,000 VND (exclude other charges unless stated). Actual 190,000 VND is a mismatch. Only once simulated investigation explicitly verifies that a 5% value was implemented due to a mistaken interpretation of conflicting material and an unaddressed review/process problem, identify error, defect and possible verified root cause. Initially label the actual result as observed and the cause as unknown. The scenario must clearly distinguish initial test evidence and later established investigative facts.
- Contrast hidden defect that only surfaces with an unusual condition, a requirement contradiction found before execution, and an environment/setup discrepancy (e.g., stale test build or unavailable service) that calls for additional evidence rather than automatic product-bug diagnosis. Do not label every network issue benign: assess what the specified behavior requires.
- Show causal model with conditional arrows and counterexample; pair expected/actual evidence and differentiate roles/actions before and after fix.

**Outcome evidence and Summary/PDF**
- Learner distinguishes each term using verified facts, explains why defect need not fail on every run, describes an unknown as unknown, and distinguishes testing/debugging and subsequent confirmation/regression recognition.
- Summary retains causal model, conditionality, worked example with actual vs expected, observation/hypothesis/evidence boundary, testing/debugging and brief follow-up distinction.

### F01.04 — Seven Principles of Testing

**Core knowledge and depth**
Teach all seven CTFL v4.0.1 principles with their purpose, reasoning, meaningful applicable example and a misconception; not rote lists. Preserve current terminology; older "Pesticide Paradox" can be a clearly identified predecessor term.

| Principle (paraphrased focus) | Essential reasoning and limits | Illustrative scenario |
| --- | --- | --- |
| 1 — Testing reveals defects, does not establish their absence | Observed pass/fail covers assessed behavior under selected conditions. Tests can lower the probability that problems remain undiscovered, not prove general correctness/zero defects. | All 15 selected order tests pass but untested currency combinations remain. |
| 2 — Exhaustive testing is generally infeasible | Combinations, input domains, states, sequences and contexts grow; exhaustive checking can be feasible in trivial bounded cases. Choose focused techniques, priorities and risk; no fixed shortcut proves enough coverage. | 4 browsers × 5 device categories × 3 locales × 4 account types = 240 candidate combinations if independent and feasible, before input/state/history variations. Not all Cartesian combinations need be feasible/relevant. |
| 3 — Find problems early | A requirement defect may propagate to downstream work products, making detection/correction later more costly. Start appropriate static/dynamic activities early; no universal cost multiplier or guarantee all defects are cheaper to fix early. | An inconsistent refund rule found before coding prevents avoidable design, test and implementation rework. |
| 4 — Defects tend to cluster | Some components may account for disproportionate discovered defects/failures; use evidence to inform focus. Not a fixed 80/20 requirement; many finds can also reflect uneven test effort, and neglected regions remain uncertain. | Repeated shipping-rule failures justify more focused testing while keeping meaningful checks elsewhere. |
| 5 — Tests wear out | Unchanging test cases/data may become less effective at detecting new defects; improve/extend them as the product and risks change. Repeating stable regression checks still has value; do not discard valuable existing tests automatically. | A fixed login check never exercises changed account-locking behavior; retain it and add relevant new conditions. |
| 6 — Testing depends on context | Objectives/rigor, risk, methods, independence and evidence depend on product/domain, criticality, constraints and stakeholders; one template does not suit every project. | A small internal schedule app and a high-criticality system need context-specific controls and evidence. |
| 7 — Absence-of-defects fallacy | Conformity to specified requirements is insufficient if requirements omit real stakeholder needs or the product fails business goals. Different from principle 1; validation remains necessary. | Booking conforms to specified steps, but actual user needs require an omitted scheduling capability. |

**Supporting concepts and boundary**
- Principle 1 concerns proof of defect absence under finite testing; principle 7 concerns suitability/value despite fulfilling specification. Contrast explicitly; do not conflate them.
- Introduce coverage, priority, risk and meaningful test variation qualitatively; F04 teaches techniques/coverage calculations and F05 risk-based prioritization. No complex combinatorics, formal proof or statistical prediction requirement.

**Illustration and application**
- Show combination growth with concrete independent values and explicitly state assumptions; use a compact table/diagram or simple supported interaction only if meaningful. A static equivalent must carry the concept in Summary/PDF. Cart, appointment, login, delivery and other plausible contexts should demonstrate transfer; avoid artificially forcing one repeated scenario into all seven.
- Present a scenario where reporting no bugs warrants a careful next question rather than overconfidence. Distinguish appropriate repeatable regression checks from adding checks for novel conditions. Favor reasoning, not memorizing principle numbers or slogans.

**Outcome evidence and Summary/PDF**
- Learner explains all seven in their own words, identifies a relevant principle in unfamiliar examples and justifies why it applies, compares principles 1 vs 7 and recognizes the benefit of repeating regression tests.
- Summary includes all seven meanings, reason and selected examples/contrast; do not compress them to seven empty headings. Preserve limitations (no fixed clustering ratio, tests can wear out yet regression is valuable).

### F01.05 — Test Process & Activities

**Core knowledge and depth**
- A test process is an adaptable set of related activities integrated into the wider SDLC. Explain why planning, technical testing and evaluation/feedback are needed. CTFL groups monitoring and control together: seven groups (planning, monitoring/control, analysis, design, implementation, execution, completion). They can overlap, iterate, be revisited, and depend on actual risk, SDLC and resources; not a compulsory linear STLC or separate waterfall regardless of context.
- Explain each group's purpose, inputs, typical tasks and outputs; present enough example continuity to distinguish analysis (“what?”), design (“how?”) and implementation (“ready to run”) before actual execution. L06 deepens the products themselves. Monitoring/control spans relevant stages, not one step after execution.

| Activity group | Essential mental model and representative example |
| --- | --- |
| Planning | Decide objective/scope, approach and constraints; e.g., focus a small release's new cart-discount rules and agree which evidence matters. Plan evolves with context. Outputs may include plan, schedule, criteria and risk information. |
| Monitoring & control | Monitoring tracks real progress/results vs plan and risks; control takes actions to achieve objectives (e.g., reprioritize untested high-risk conditions when environment is unavailable). Distinguish observing a deviation from changing the plan/work. Not synonymous with a dashboard or managing only test execution. |
| Analysis | Examine the test basis and test object's testability; identify/prioritize testable features, conditions, ambiguities and coverage criteria. E.g., identify eligible discount, expired code, minimum order amount and contradictory refund rule; not yet fully specified test cases. |
| Design | Elaborate conditions into cases/charters/coverage items, define expected behavior and data/environment/infrastructure needs. E.g., select a concrete order and code with known requirements and define expected total. Do not confuse specifying needed data with provisioning it. |
| Implementation | Create/acquire the required test data, procedures/scripts, organized suites/schedules and verified environment readiness. E.g., prepare synthetic account/cart/coupon state and runnable sequence. Not writing application features or executing the actual test. |
| Execution | Run the appropriate tests, compare expected/actual, record results; analyze and describe anomalies based on evidence. Can include manual, automated and collaborative execution. E.g., observed 190,000 vs expected 180,000; identify what is known and what needs investigation. |
| Completion | At meaningful milestone, communicate conclusions and limits, record unresolved work/risks, preserve or hand over useful testware, restore environment as applicable, identify lessons/improvements. Not merely clicking "Done" or guaranteeing zero remaining defects. |

- Context factors: stakeholders and user expectations; team skills/availability; business domain and criticality; technical architecture/technology; project constraints (scope/time/budget/resources); organizational practices/policies; SDLC/engineering practices and tool availability. Explain how these affect approach, types/techniques, automation, test coverage, artifact detail, progress evidence and communication. Do not prescribe one method, a document for every activity or identical process at every company.
- Distinguish test process from development lifecycle taught at N07: it is integrated into the lifecycle, not necessarily a separate phase after implementation. F02 develops lifecycle, test levels/types/test-first/shift-left. Testing activity labels are conceptual responsibilities, not job assignments or fixed signoff order.

**Illustration and application**
- Original compact shopping feature worked example follows the same requirement through objective, condition, concrete expected result, data setup, execution, evidence, monitoring/replanning and completion. Include a change in requirement or a blocked test environment showing why earlier activities are revisited; monitoring/control has arrows to affected activities rather than a rigid post-execution box. Contrast another context (e.g., internal app with limited scope vs high-criticality product); do not assume all organizations use the same workflow or tools.
- Preserve visual semantics in both light/dark and accessible prose/table; a diagram can show a typical dependency without implying mandatory sequencing. No new diagram framework if existing representation suffices.

**Outcome evidence and Summary/PDF**
- Learner classifies concrete tasks into the seven groups, differentiates monitoring from control and analysis/design/implementation, explains one real adaptation to context and recognizes iteration/parallel work.
- Summary retains self-contained activity model with relationship/feedback, each group's purpose and representative output, context adaptation example and warning against rigid sequence. No mere list of stage names.

### F01.06 — Testware & Traceability

**Core knowledge and depth**
- Define Test Object (what is examined), Test Basis (information used to establish test objectives/conditions and expected behavior as applicable), Test Condition (testable aspect), Test Case (defined conditions/inputs and expected outcome, including appropriate pre/postconditions), Test Data, Test Procedure (ordered test execution plus related setup/cleanup when needed), Test Suite (grouping of cases/procedures), Test Result and Testware (testing work products throughout the process). Do not equate requirement with test basis exclusively; requirements, stories, design, code, models and other suitable sources can provide a basis according to purpose. Teach differences using concrete examples rather than dictionary paragraphs.
- Testware by activity: planning may yield plan/schedule/risk register/entry-exit criteria; monitoring/control progress evidence/control decisions/risk updates; analysis prioritized conditions and test-basis findings; design cases/charters/coverage items/data and environment requirements; implementation scripts/procedures/suites/test data/schedule/environment items; execution logs/results/defect reports; completion report, preserved artifacts, outstanding work, lessons and improvement actions. Not every activity or project requires separate physical documents. One artifact can be built/updated through multiple activities; test basis and test object are not automatically testware simply by being inputs. Explain representative environment items and manual/automated scripts at recognition depth only.
- Traceability links source elements/risks to related conditions, cases, results and defects. It can help evaluate intended/executed coverage, assess change impact, understand residual risk and support reporting, audit/obligation evidence where applicable. Links may be many-to-many and must be kept current; not only a one-way chain or a specific spreadsheet/tool. Accurate links help direct testing; they do not prove execution, outcome or full quality.
- Coverage requires a defined criterion and denominator. Differentiate designed/linked items from actually exercised items and passed results. A test execution pass rate is not all requirement coverage, and a requirement-to-case mapping is not proof of comprehensive testing. Introductory examples only; avoid claiming 100% coverage means defect-free, complete acceptance or every input/condition was checked.

**Illustration and application**
- Use an original coherent trace through an agreed synthetic shop requirement: discount 10% for an eligible 200,000 VND cart and valid code; a concrete case expects 180,000 VND; actual 190,000 VND; log the mismatch, linked anomaly/defect evidence according to verified facts. Add an explicit expired-code behavior (no discount) with associated case not yet run. Show AC-01/AC-02, COND-01/02, TC-01/02, result references and BUG-01 if confirmed; all IDs synthetic and non-runtime. Requirement and constraints are stipulated for this example, totals exclude tax/delivery unless stated.
- A minimal matrix can show both requirements linked to at least one designed case, one case executed and failed, the other not run. Explain denominators: 2/2 listed requirements mapped to a case is mapping completeness for this small set, not full condition or execution coverage; 1/2 cases executed, 0/1 executed cases passed in this illustrative snapshot. Do not mix denominators or claim fixed real-world pass-rate formula independent of blocked/not-run policy. If a rule changes, trace to affected cases and result applicability; review relevant descendants rather than automatically rerun/rewrite all artifacts.
- Include contrast with a many-to-many relationship or a missing link (e.g., a requested account behavior has no mapped test case); learner can explain what evidence is missing without falsely concluding the feature failed. Use a compact example table and/or relationship model; keep it readable in PDF, not a tiny screenshot.

**Supporting concepts and boundary**
- Testware is conceptual evidence structure, not a mandated runtime schema. No final test case template/mandatory fields beyond actual approved product contracts, formal coverage criteria calculations, technique selection, controls or specific Jira/TestRail/Excel instructions. F04 develops condition/case design, test oracle and technique coverage; F05 metrics/defect management/configuration; F07 hands-on artifacts/tools. Later Test Analysis & Design and Execution domains deepen each.
- No copied proprietary test cases or exam items; no production identifiers or sensitive data.

**Outcome evidence and Summary/PDF**
- Learner identifies each material artifact with its purpose, links an example from agreed source through condition/case/results/defect, interprets mapping vs execution vs pass and explains one change impact. Review the actual readable matrix and explanatory narrative, not just labels.
- Summary retains distinct terms, activity-to-artifact relationship and traceable worked example with missing/failed evidence and coverage limitations. Actual PDF must preserve meaningful IDs and expected/actual values; no incomplete or detached visual.

### F01.07 — Test Roles, Skills & Independence

**Core knowledge and depth**
- Compare the two CTFL role groups: test management role primarily coordinates the process/team, planning, monitoring/control and completion; testing role primarily owns technical testing aspects of analysis/design/implementation/execution. Responsibilities can overlap, shift across people, and be carried by the team depending on context. These are responsibility groups, not exclusive job titles, mandatory staffing, or permission to approve releases. Reference N08 for broader PO/BA/Dev roles rather than repeat those lessons.
- Essential skills with example of contribution: testing knowledge/techniques; thoroughness, curiosity, attention to detail and method; active listening, clear communication and teamwork; analytical/critical thinking and creativity; technical knowledge (understand meaningful evidence and tools); business/domain knowledge (understand needs and useful outcomes). Explain how skills work together; no personality stereotypes, mandatory programming skill or blame for missing a defect.
- Testing mindset: seek disconfirming information, ask what assumption is being tested, record limitations and uncertainty, communicate observations constructively. Confirmation bias can affect the author, tester and stakeholders; independent perspective can help but does not guarantee correctness. Avoid adversarial “tester versus developer”, personal fault attribution, incentives solely on bug counts, or portraying dev self-check as worthless.
- Whole-team approach: shared quality responsibility, use relevant skills across roles, collaborate in a shared physical/virtual workspace, communicate and learn; collaborate with business on acceptance and developers on test approach and automation as appropriate. Context matters; high-criticality or other independently governed work may require stronger independence. Shared ownership does not eliminate specialized testing or independent evidence.
- Four degrees of independence: author checking own work (none); competent peer within same team (some); separate testers outside author's team but within the organization (high); outside organization (very high). These are qualitative levels, not numeric percentages, guarantee of more defects found, ranking of staff quality or universal staffing requirement. Prefer appropriate combinations tailored to the situation; the author's familiarity remains valuable. Independent testers can challenge assumptions and detect different problems; drawbacks may include isolation, communication or collaboration difficulty, perceived bottlenecks/delays, adversarial incentives or developers delegating all quality responsibility. Address trade-offs constructively and separate actual author/reviewer responsibilities.
- Connect independent testing to the intellectual value of a different viewpoint. TesterLab's own QL is an internal governance example; learner-facing lesson should teach generic principles rather than project-specific agent rules or assume every organization uses blinded QA, rubric scoring or three retries.

**Illustration and application**
- Concrete synthetic team: developer checks a change, peer reviews agreed behavior, tester checks combinations/assumptions from stakeholder needs, business representative validates usefulness. Compare distinct evidence and decide who is independent of what; not a required assignment of test levels to job titles. Include another situation where separate review may be appropriate; describe collaboration and time/access trade-offs rather than a claim all external review is optimal.
- Show realistic constructive communication of the cart mismatch: "Expected 180,000 based on AC-01; observed 190,000 on specified build with this synthetic data. Can we verify the applied rule?" Contrast a blaming, unverified cause statement.
- Use a responsibility comparison and qualitative independence comparison (no percentage bars masquerading as magnitude). Include benefits and limitations on both sides.

**Outcome evidence and Summary/PDF**
- Learner compares roles in a concrete team, connects skills to work, recognizes benefits of whole-team collaboration, distinguishes all four independence levels and explains both benefits and drawbacks in a contextual example.
- Summary retains role comparison, skills connected to purpose, whole-team vs independence relationship and qualitative levels/trade-offs, with a brief constructive communication example.

## 5. Cross-lesson coherence, scope and depth boundaries

| Knowledge | F01 owner / depth | Later owner |
| --- | --- | --- |
| Generic testing purpose, quality, QA/QC, V&V, principles | F01.01–04 canonical fundamentals | Refer back; QE deepens process/quality |
| Static/dynamic distinction | F01.01 recognition; F01.03 relevant examples | F03 review/static analysis and technique |
| Test levels/types and SDLC-specific practice | Context vocabulary only, not a second N07 | F02 |
| Confirmation/regression | F01.03 recognition and relationship to debugging | F02 and Execution/Defect domain |
| Test process/activities | F01.05 canonical conceptual process | F02 lifecycle; F04 design; F05 management; F07 applied flow |
| Testware, traceability and coverage interpretation | F01.06 canonical basic relationships and limits | F04 techniques/design/coverage, F05 reporting/metrics, later analysis/design |
| Planning, risk/prioritization, defect report and management | F01.01/04/05/06 meaning and artifacts, not detailed methods | F05; F07 hands-on |
| Tester skills, role groups, shared quality and independence | F01.07 canonical | F02/F05/F07 and later QE/management |
| Tools/automation | Examples/awareness only | F06/F07 and Automation |
| Technical/system mechanisms from N01–N09 | Recall in relevant examples, not reteaching entire lessons | Existing Newbie references and specialist domains |

Use varied original, plausible contexts (shopping, booking, login, internal tool, other appropriate domains). A recurring cart example can connect L03, L05, L06 and L07 where it helps retain relationships, but no single narrow context should replace the full concept or become a mandatory formula. Explicitly state data/setup assumptions and source of expected results. Keep language natural Vietnamese with correct English technical vocabulary introduced at first meaningful use, consistent gloss and usage across lesson, Summary and assessment. Avoid repetitive warning boxes and filler; retain caveats necessary to avoid misconceptions. Scope labels: all CTFL objectives and relevant core knowledge above are Core; practical extensions needed for understanding (e.g., simple data artifacts, V&V contrast, QC examples) are Supporting or explicit TesterLab extensions; later owners in the table are Advanced/deferred, and uncertainty/missing evidence is a Gap under CP-02. Do not silently skip Core or promote deferred capability to prerequisite.

## 6. Module overview, lesson content and Summary/PDF

- Overview articulates audience, purpose, seven ordered lessons, concept map and module outcome, references and useful links per existing Overview standards. It is not a separate ordinary lesson or a copy of every lesson; preserve the existing shell, navigation and public content contracts.
- Every final lesson: actual detailed learner-facing MDX and canonical concise Markdown Summary, approved envelope and language, measurable learning objectives, topic-appropriate prose, worked examples at points of need, takeaway and verified references plus existing Knowledge Check/Practice relationship as applicable. Explanation precedes or integrates application. Author and independent QA must demonstrate that the actual learner can reason through the example with no hidden instructions, not that a plan lists the topic.
- Select semantic representations for the learning need: V&V comparison, QA/QC relationship, conditional causal model with counterexample, combination reasoning, process map, traceability example, role and independence comparisons. Favor accessible, readable native/shared components and tables/figures; no mandatory new UI, diagram component, external dependency, card count or generic repeated heading sequence. A diagram must not change the meaning, imply a universal workflow or conceal qualifiers. Use meaningful captions and equivalents. Render actual desktop/mobile/theme cases and PDFs using current CP-09/MP standards at future admission.
- Each Summary/PDF must be independently intelligible for review even without website interactions, and consistent with actual lesson. Include core model, essential distinctions, representative evidence/examples, appropriate source and qualifications. L01: objective/V&V and limitation; L02: actual QA/QC relationship and paired process/product examples; L03: conditional causal model, observed vs verified evidence and debugging; L04: every principle with reasoning/examples/limits; L05: activity relationships, purpose and context; L06: meaningful traceability and coverage example; L07: roles/skills/team/independence with qualitative trade-offs. No one-page target, page minimum, word count, fixed number of graphics or arbitrary section quota. Keep the existing PDF pipeline rather than duplicate content or author a separate learner PDF unrelated to Summary. A generated technically valid PDF does not demonstrate educational adequacy.
- Content quality gate compares the actual lesson, Summary and generated PDF to expected outcomes/knowledge, not length, file existence, CI alone or researcher report.

## 7. Assessment and Practice direction (design only; no final bank or exercise approval)

QP inherits pinned verified CP research/plan/lesson handoff and shared scope; do not copy ISTQB sample questions or proprietary exam material. Use original items with clear correct answers and explanations, meaningful distractors reflecting identified misconceptions, suitable scenario information and reliable references. All 14 objectives must be covered in the mapping, each at its relevant cognitive demand; QP blueprint decides distribution and item count under current bank/assessment/depth standards, not one question per objective or per paragraph. K1 may use recognition; K2 needs explanations/distinctions/contextual reasoning, not mainly rote questions. Supplement recognition with interpretation where lesson content supports it. Never test a hidden future-domain prerequisite, infer correctness from question author answer or reduce explanation to a link. The independent AR-06 answer-hidden review is mandatory under QL scope.

Potential assessment targets (not authored quiz or answer key): identify suitable purpose and V&V; distinguish model of QA/QC and testing; separate failure observation and confirmed cause; explain a principle in a novel situation; classify activity vs artifact; interpret a traceability example and scope limit; compare testing roles and independence with reason. Actual source and schema/version rules remain unchanged. Current existing lesson and designated cumulative module quiz contracts govern assessment and user completion, separately from the 90% production QA floor; no change to runtime scoring/thresholds.

PP-01/02 must evaluate which skill/outcome benefits from activity and decide none, inline interaction or one or more activities with rationale, independent review and feasible guidance/feedback. Candidate original practice directions:
- Classify supplied observations, errors, defects and verified causes without guessing an unknown cause.
- Match realistic scenarios to principles with justification, including distinction of similar principles.
- Categorize actual work and artifacts, interpret a simple traceability matrix with a gap, failed result or changed requirement.
A reasoning/comparison exercise can be valuable without a custom engine or score. Do not force practice per lesson or module, add speculative components/engines, external account, code or database prerequisite. Use client-safe synthetic examples, actual available contracts and authorized environments. Where no internal activity is appropriate, follow applicable learning framework/resource guidance; verify suitable links rather than claim completed practice. F07 owns integrated hands-on workflow/tools. No exact exercise count, scenario contract, rubric, quiz bank, user feature or implementation is approved here.

## 8. Future authoring and independent quality gates

This section records F01-specific evidence expectations on **future explicit admission** only; never use it to admit F01. [Module Delivery](../../workflows/module-delivery/content-module-delivery-workflow-v2.0.md), [CP v3.0](../../content-production/lesson/README.md), [QP v1.1](../../content-production/question/README.md), [PP v1.1](../../content-production/practice/README.md), [QL-01–06](../../governance/harness/verification-loop.md) and [MA-03](../../governance/agent-orchestration.md#ma-03--model-selection-and-resource-budget) govern execution. Use the exact approved blueprint revision and applicable current governance, not floating summaries. Future parent, branch and PR only after separately authorized admission; one module parent/PR, separate publication. Prefer GPT-6.2 Sol highest actually supported reasoning (XHigh if offered) across applicable author and verifier assignments, with existing authorized fallback, report actual model/effort or UNKNOWN; no claim this config selects a runtime.

- CP-01: confirm applicable sources/versions, actual supported component contracts, approved scope and current rules. Pin the official CTFL syllabus and reference mapping, not exam-bank answers.
- CP-02 Research: distinguish Core/Supporting/Advanced/Gap, independently verify material concepts, mechanisms, conditions, contradictions, examples, misconceptions and terminology. Map all 14 LOs and keyword coverage per actual evidence; present concrete high-quality verified research, not a syllabus outline. An independent AR-06 establishes expected facts/source coverage/probes from blueprint and references before viewing research; no self-review. Resolve missing or disputed Core knowledge before Instructional Design.
- CP-03: transform accepted research to a substantive per-lesson instructional plan: learner starting point, prerequisites, reasoning progression, why examples/visuals help, misconceptions and outcome probes. Independent reviewer establishes baseline before candidate; verify coherent sequence and adequate conceptual depth. No uniform lesson template.
- CP-04: AR-03 prepares reviewable detailed teaching narrative and canonical concise Summary, with actual worked comparisons and artifacts. Independently review content/summary before UI and implementation. A high score on an outline does not validate prose. No second permanent source of truth.
- CP-05/06: select existing semantic representations for actual content; verify learning fit/accessibility and technical feasibility. Review independently and raise genuine gaps instead of inventing props, new components or a custom engine. F01 has no preauthorized new shared feature.
- CP-07: AR-05 realizes reviewed content faithfully in actual lesson/summary contracts. Do not silently simplify or replace reviewed explanations. Route genuine knowledge/content changes back to responsible producer and reverify affected CP/QP/PP downstream.
- CP-08: independent QA reviews actual lesson, Summary and generated PDF content per outcome, factual precision, reasoning, continuity, term consistency, source traceability and adequacy for learner. Cross-lesson check for superficial topics, cut examples, repeated formula, conflicting terminology or misleading diagrams. Actual rendered quality separate CP-09. 
- CP-09 & Module Preview/Handoff: independently verify actual exact candidate applicable browser/theme/mobile/desktop/accessibility/PDF checks, existing Website/Database CI as applicable, real preview evidence; no fake screenshot or inference from successful build. QP and PP run reviewed eligible handoffs, each with independent immediate stage gates, existing technical validation and integrated final review.
- QL applies R0 + at most R1–R3 corrective refinements, frozen independent baseline, evidence criteria/weights and 90+ with every required core outcome and no unresolved material finding, plus all applicable hard gates. Only PASS unlocks dependent work; missing independence/evidence or exhausted safe path = NOT_RUN/BLOCKED with escalation, no self-approval or aggregate masking. Use existing ledgers/reports, no per-agent file requirement. AR-08 actual exact-candidate non-author final review is retained (prefer distinct from stage QA); Mít integrates and verifies, PO accepts separately. Do not treat this blueprint's illustrative outcomes as QA's only expected answers; independently derive reference baseline and challenge assumptions before opening producer artifacts.

### F01-specific future acceptance checklist

- All seven ordered lessons with meaningful, differentiated content and approved boundaries; no additional mandatory lesson or omitted core concept.
- All 14 explicit Chapter 1 objectives accurately mapped to concrete actual teaching evidence and appropriate level; check applicable Chapter 1 keywords/current terminology, distinguish TesterLab extension from CTFL. Validate sources at use; no copied proprietary material or coverage fabricated from titles.
- Verification/validation not conflated with static/dynamic; QA/QC/testing related without rigid job labels; quality shared, no absolute defect-free or release guarantee.
- Causal/failure examples conditional and evidence-based; no unsupported diagnosis, conflation of fault/error/failure, or statement that environmental problems can never be defects. Testing/debugging and confirmation/regression awareness accurate.
- All seven principles explained with real reasoning, no universal 80/20 rule, mandatory exhaustive combination count, "regression is useless", or conflation of principle 1 vs principle 7.
- Seven process groups and context adaptation correct, with monitoring/control distinction and iteration/parallelism. Analysis/design/implementation differentiated with tangible artifacts.
- Testware names, outputs and traceability/coverage denominators correct. Example shows actual evidence and missing evidence; no conflation of planned/design coverage, execution and pass.
- Role groups and independence degrees qualitative, context-dependent, benefits/drawbacks and whole-team approach explained without false dichotomy or universal independent-team mandate.
- Actual learner-facing content, concise standalone Summary/PDF, coherent examples/representations, terminology and references meet CP standards; per-lesson evidence not simply a batch PASS. Where component/visual aid is used, it conveys the mechanism, is legible/accessible and survives Summary/PDF in meaningful form.
- QP tested knowledge and depth aligns with actual taught scope; independent answer-hidden solving and explanations, balanced coverage, exact identity/technical checks when admitted. PP selection or justified none is reviewed, selected activities safely validated; no mandatory external paid tool or artificial practice.
- All applicable gate evidence, integrated learner journeys, exact candidate checks, Module Preview/Handoff and PO acceptance remain required at delivery. No publication from source/design approval; DEV/PROD remain separately authorized under current safeguards.

## 9. Reference register and revision identity

Primary reference mapping verified during PO/Architect curriculum discussion on 2026-12-20; supplemental glossary entry-level validation remains for CP-02:
- [ISTQB CTFL v4.0 official certification page](https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/) — official download entry and business outcomes; no certification/credential claim.
- [ISTQB CTFL Syllabus v4.0.1 (2024-09-15), official PDF](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) — section 0.5 (K-levels), 0.11 (relative duration), Chapter 1 p.14 (LOs/keywords), pp.15–17 (testing objectives, debugging, necessity, QA and causality), pp.17–18 (principles), pp.18–21 (activities, context, testware, traceability), pp.21–23 (roles, skills, whole-team and independence). During actual research recheck version and source availability; material changes require reviewed mapping before adoption, not silent revision.
- [ISTQB Glossary](https://glossary.istqb.org/) — supplemental authoritative terminology reference; verify actual relevant entries and version/context during CP-02 (no claim of a full entry-by-entry audit yet).
- Original TesterLab examples and depth extensions specified here; [Reference Frameworks](../reference-frameworks.md) permits supplementary official standards and relevant research, but these cannot silently expand F01 or override the pinned CTFL mapping. No full paid-course reproduction or proprietary exam material.

v1.0 records PO's design-only acceptance. A future task admission should pin this exact approved blob/commit and actual governing policy, not assume approval from presence of the document, from a Draft PR, or from continuation of Newbie. No Git runtime artifacts, publication, status rows, agent assignment or scheduler changes are included.
