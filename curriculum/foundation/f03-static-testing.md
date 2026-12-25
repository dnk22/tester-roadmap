# F03 — Static Testing — Module Blueprint v1.0

**APPROVED DESIGN — 2026-12-25 ICT.** PO approved this final six-lesson design, scoped capabilities and F03 assignment to Mít in the final curriculum discussion. Execution authority and actual lifecycle state are established separately in the [task index](../../execution/task-index.md); this blueprint does not itself claim work or authorize publication.

## 1. Position, purpose and boundaries

Foundation module 3 of 7. Intended learner: beginning Manual Tester, also useful for other testing paths, with Newbie-equivalent IT and project fundamentals, F01 (testing purpose, error/defect/failure, test process) and F02 (lifecycle, shift-left, test levels/types) knowledge. Equivalent knowledge is recommended, not a hard access gate. No programming, static-analysis installation, live network, paid account, real credentials or production data required.

Module outcome: recognize what can be examined without executing the object under test; explain how early examination and feedback improve work products; identify ambiguities, omissions, contradictory or untestable requirements; give neutral actionable review feedback; participate in and choose an appropriate review; verify corrected work products and hand off clarified requirements to F04.

Reference: [ISTQB CTFL v4.0.1 syllabus](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf), 2024-09-15, Chapter 3, pp. 32–37 (checked for this revision). All eight objectives (four K1, four K2) are mapped below. Requirement review and follow-up extend CTFL for beginners; no accreditation claim or copied exam questions.

Do not repeat full F01/F02 explanations or pre-teach F04 test analysis/design techniques (test conditions/cases/data, EP/BVA, decision tables/state transitions, coverage), F05 management/defect workflow or F06 advanced tool usage. A review observation is not a runtime test result; acceptance of a work product is not software release authorization.

## 2. Ordered lesson tree

Module Overview and Module Review are existing constructs, not lessons. Proposed identity: foundation-f03 / static-testing; Vietnamese title: Kiểm thử tĩnh. Lesson IDs/slugs are intended stable conventions subject to actual registry/identity checks before implementation, not permission to change existing routes.

| Lesson | English title | Vietnamese title | Intended slug | Primary LO |
| --- | --- | --- | --- | --- |
| F03.01 | Static Testing Fundamentals | Bản chất kiểm thử tĩnh | static-testing-fundamentals | FL-3.1.1, FL-3.1.3 |
| F03.02 | Value of Static Testing & Early Feedback | Giá trị của kiểm thử tĩnh và phản hồi sớm | static-testing-value-early-feedback | FL-3.1.2, FL-3.2.1 |
| F03.03 | Requirements Review | Rà soát yêu cầu phần mềm | requirements-review | TesterLab applied extension (supports 3.1/3.2) |
| F03.04 | Review Process & Roles | Quy trình và vai trò trong Review | review-process-roles | FL-3.2.2, FL-3.2.3 |
| F03.05 | Review Types | Các loại Review | review-types | FL-3.2.4 |
| F03.06 | Effective Reviews & Follow-up | Review hiệu quả và theo dõi kết quả | effective-reviews-follow-up | FL-3.2.5, applied consolidation |

## 3. Objective coverage

| LO | Level | Lesson | Expected evidence |
| --- | --- | --- | --- |
| FL-3.1.1 | K1 | 01 | Recognizes readable work products and structured artifacts suitable for review or static analysis. |
| FL-3.1.2 | K2 | 02 | Explains value, including non-executable products, early defect detection, shared understanding and potential avoided rework, with limitations. |
| FL-3.1.3 | K2 | 01 | Compares static/dynamic by execution of the object, kinds of evidence, detectable defects and complementarity. |
| FL-3.2.1 | K1 | 02 | Identifies benefits of early, frequent stakeholder feedback. |
| FL-3.2.2 | K2 | 04 | Explains purpose, input/output and flow of the five generic review activities. |
| FL-3.2.3 | K1 | 04 | Distinguishes responsibility of the six principal review roles. |
| FL-3.2.4 | K2 | 05 | Compares informal review, walkthrough, technical review and inspection and justifies a contextual choice. |
| FL-3.2.5 | K1 | 06 | Recognizes review success factors and applies them to realistic follow-up. |

Teach appropriate meanings of anomaly, review, formal/informal review, inspection, walkthrough, technical review, static analysis, static testing and dynamic testing. Preserve standard terminology, explain it in ordinary Vietnamese at first use, and distinguish observation, suspected issue, confirmed defect and decision. Mapping is a design target, not achieved acceptance.

## 4. Common teaching case — Project A: Authentication

Project A is a synthetic web authentication document, not an executable application. R01–R06 identify requirements; R0/R1 are document revisions. R0 intentionally contains gaps; R1 follows simulated stakeholder decisions, not observed implementation. Use these values consistently and separate teaching examples from Checks (§5).

### R0 — initial draft

| ID | Requirement (Vietnamese learner-facing source) |
| --- | --- |
| R01 | Người dùng có tài khoản đang hoạt động được đăng nhập bằng email và mật khẩu hợp lệ. |
| R02 | Khi đăng ký, mật khẩu phải đủ mạnh. |
| R03 | Khi thông tin không hợp lệ, hệ thống hiển thị thông báo phù hợp. |
| R04 | Khi yêu cầu khôi phục mật khẩu, người dùng nhận được email nhanh chóng. |
| R05 | Tài khoản bị khóa không được truy cập hệ thống. |
| R06 | Người dùng nhập đúng thông tin đăng nhập luôn được chuyển đến trang Tổng quan. |

Shared worked evidence: R02 lacks a password-policy criterion; R03 leaves message/conditions unclear; R04 lacks start/end/limit; R05 and R06 conflict in the concrete case of a locked account with correct credentials. R01 gives the active-account premise, not an exception allowing locked access. In F03.01 a hypothetical dynamic observation of email after 45 seconds is only an observation; no pass/fail on time under R0. In F03.02 two people interpret “nhanh chóng” as 30 and 5 seconds respectively only as hypothetical interpretations, not requirements or measurements. Never invent a cost multiplier, actual failure, root cause or runtime result.

### Review decisions and R1 — proposed clarified revision used in F03.06

The simulated group records these decisions, not learner-invented policies. R01 is unchanged.

| ID | R1 / decision | Expected review disposition |
| --- | --- | --- |
| R02 | Chính sách mật khẩu cụ thể vẫn chờ BA/PO xác nhận. | Open; cannot assert a password rule. |
| R03 | Nếu thiếu email khi đăng nhập, giữ người dùng ở biểu mẫu và hiện “Nhập email” dưới ô email. | The specified missing-email finding can be verified against R1; other invalid-input cases remain unaddressed, not automatically closed. |
| R04 | Trong tình huống mô phỏng, thư đến hộp thư mô phỏng không quá 60 giây kể từ lúc bấm gửi đến lúc thư xuất hiện (tính cả 60 giây). | Verify the stated timing ambiguity is resolved in the document; no claim of runtime success. |
| R05 | Tài khoản bị khóa không được truy cập hệ thống, kể cả khi thông tin đăng nhập đúng. | Verify the locked-account conflict is resolved together with R06. |
| R06 | Chỉ tài khoản đang hoạt động, nhập đúng thông tin đăng nhập, mới được chuyển đến Tổng quan. | Same linked finding; no double-count or proof of runtime behavior. |

For the R05/R06 review trace: tester detects conflict; scribe records; discussion with BA/PO yields the stated simulated decision; author corrects; reviewer compares R1 to the decision. The actor names are illustrative, not a universal organization/role mapping. R1 is not necessarily complete or ready for development; explicitly identify unresolved scope, including R02 and unclarified R03 cases. Transfer only sufficiently clarified requirements or explicitly open questions to F04.

### Shared progression

01 identifies evidence; 02 explains early feedback; 03 finds R0 issues; 04 follows a finding through review; 05 selects review type; 06 verifies R1 and hands off scope. Keep the given facts, not invented business rules. Reuse only the Project A context needed at each point; avoid retelling the full case or prose duplicating a visual.

For representation and delivery, follow the linked policies in §6.

## 5. Lesson specifications — six required fields

This is a curriculum brief, not a lesson outline or learner-facing copy. The required visuals/actions in Mental model and representation intent are scoped F03 design decisions, not a universal lesson template or a component quota. CP-03 fixes placement, short labels, state, feedback and responsive arrangement using these semantic requirements. Preserve geometry that carries meaning (parallel lanes, directed flow, aligned comparison); do not substitute generic tables/cards/prose or a reveal-only prompt for a required visual/action. Any materially different form requires PO review before dependent production; a supported local Figure asset is suitable for precise static diagrams. It defines what must be learned and demonstrated; authors must design teaching around the learner, not paste the brief into the lesson or Summary. Each lesson has at most three **Must understand (bắt buộc hiểu)** concepts, mapped to observable outcomes. **Recognize (chỉ cần nhận biết)** material remains mandatory coverage, not optional or omitted; learners must identify or classify it at the appropriate level. CTFL K2 objectives retain explanation/comparison; K1 recognition is sufficient where appropriate. Applied outcomes may exceed K1.

**Reserved Checks:** All situations, concrete data and expected evidence under Checks are for assessment of transfer only. Do not use them, lightly renamed versions, or their solutions in any F03 lesson, Summary/PDF, worked example, illustration, teaching interaction or teaching feedback. Use Project A and separate teaching examples instead. Check prompts map to outcomes; reviewers may derive new equivalent probes under the applicable [CP](../../docs/content-production/lesson/README.md). Keep answer evidence out of learner input. These checks are reserved by design, not secret (the blueprint is public); do not infer blind-context guarantees. Review the rendered lessons and summaries against the reserved checks for leakage.

### F03.01 — Bản chất kiểm thử tĩnh

- **Learner:** Knows SDLC, testing purpose, defect/failure and basic requirements; has not learned static examination or distinction from static analysis.
- **Outcomes and knowledge depth:**
  - **Must understand (3):** (O1) Classify human review, tool-based static analysis and dynamic testing by whether the object is executed, and explain how static examination identifies defects directly whereas dynamic testing observes failures that need diagnosis. Running a checker is not executing its subject. (O2) Select suitable work products: readable/understandable artifacts for review, artifacts with checkable structure for static analysis; recognize that dynamic testing requires an executable object. (O3) Explain complementarity: static testing can expose faults in non-executable products or hard-to-reach paths; assess properties independent of execution (e.g. maintainability), whereas execution-dependent characteristics (e.g. performance efficiency/actual response time) require dynamic evidence. Neither establishes overall correctness.
  - **Recognize:** Requirement/backlog items, design and architecture, source code, models, test plans/cases/charters, project documents/contracts. Products difficult for people to interpret and not permissible to analyze with tools (e.g. a third-party executable where authorization is absent) are unsuitable; avoid a blanket prohibition on third-party software. Typical defects: requirement gaps, conflicts, ambiguity, errors or repetition; poor design structure; undefined/undeclared variables, unreachable/duplicate/overly complex code; departures from conventions; mismatched interface parameter count/type/order; certain security flaws; gaps or inaccuracies in coverage of the test basis (e.g. untested acceptance criterion). Recognize review/static analysis uses for verification and validation, readability, completeness, correctness, testability, consistency and security; static analysis may be automated in CI.
  - **Teaching evidence:** Use R04 reading, a duplicate requirement ID warning and hypothetical 45-second dynamic observation (no timing verdict under R0). Add a separate synthetic design artifact: registration UI calls a service with email and password; service contract requires email, password and preferred language. All three are required; compare the two interface declarations and identify the missing argument without executing anything. This is a design example, not a new Project A requirement or runtime result.
- **Misconceptions:** Static = only code or only before implementation; any running tool = dynamic; review = all static testing; a warning always proves a defect; no finding = product correct.
- **Mental model and representation intent:** Examining an artifact and executing software yield different evidence; suitability depends on what can be understood or checked and the property evaluated.
  - **Required visual:** Two aligned parallel lanes: R04 text → missing timing criterion (review), runnable reset interaction → observed 45 s (dynamic). Label the evidence and absence of timing verdict. Separately draw the two registration-interface declarations as two connected blocks: align matching parameters, make the unmatched required preferred language visibly distinct. A short comparison table for maintainability vs measured runtime performance complements, not replaces, these diagrams.
  - **Required action — Scenario Choice:** Give the learner separate teaching items (read a requirement, inspect structured warning, execute hypothetical software) one at a time; choose review/static analysis/dynamic or appropriate evidence, then explain why after the selection. Use §4 teaching evidence, not reserved Checks.
- **Out of scope:** Tool configuration, analysis algorithms, programming (F06/later technical domains), complete test design (F04).
- **Checks / expected evidence (reserved):** (O1) A catalog spreadsheet has inconsistent product identifiers spotted by a person; a schema checker flags a duplicate key; a running catalog crashes while displaying an item. Classify and explain the evidence. Expected: review, static analysis, dynamic; diagnose the runtime failure before attributing a defect. (O2) Assess a readable train timetable model, structured test script and an opaque vendor binary whose analysis is prohibited. Expected: first two reviewable, structured inputs may be tool-checked under suitable rules, last unsuitable under stated constraints. (O3) A photo editor's source is hard to maintain; its actual export duration has never been measured. Explain which evidence is appropriate for each and why a clean static result cannot replace execution. Expected: static evaluation of maintainability; dynamic timing evidence for performance.

### F03.02 — Giá trị của kiểm thử tĩnh và phản hồi sớm

- **Learner:** Knows F03.01 and F02 shift-left; has not connected feedback to downstream work and rework.
- **Outcomes and knowledge depth:**
  - **Must understand (3):** (O1) Explain how early defect detection, including defects not discoverable by execution, improves work products and confidence, and can reduce later rework across dependent design, implementation and tests (without guaranteed savings). (O2) Explain why early and repeated stakeholder feedback creates shared understanding, catches changing requirements, targets value and risks, and supports verification/validation of intended needs. (O3) Distinguish clarified intent and improved specifications from proven runtime behavior.
  - **Recognize:** Review takes effort; later discovery can cause delays, wasted effort, blame or project failure; static analysis can be efficient for certain code problems. Representatives from business, development and testing contribute different perspectives.
  - **Teaching evidence:** R04 found before vs after dependent work; contrast hypothetical 5/30-second interpretations without treating either as approved policy.
- **Misconceptions:** Early means only before code; review always saves a fixed multiplier; tester owns all business decisions; agreement guarantees implementation quality.
- **Mental model and representation intent:** Timing of feedback changes which dependent work may need correction; repeated communication keeps intent aligned as it changes.
  - **Required visual:** Two parallel aligned timelines for the same R04 ambiguity found early vs late; use a common elapsed-progress axis with requirement, design, implementation and test preparation as labeled work bands or affected artifacts. Test preparation may start alongside requirements/design and overlap implementation; never imply testing work waits for completed code. Mark affected dependent artifacts, feedback paths to the responsible stakeholder, and possible rework; do not imply measured duration, cost or inevitable rework. Preserve aligned lanes on wide layouts; use a readable aligned alternative on narrow displays.
  - **Required action — Scenario Choice:** Present the 5/30-second disagreement before explaining its resolution; learner chooses whom to ask and when, then predicts which dependent work may need revisiting if clarified late. Split these decisions; explain why neither threshold is authorized.
- **Out of scope:** Full shift-left/DevOps (F02), ROI calculations and management metrics (F05).
- **Checks / expected evidence (reserved):** (O1) A library reservation requirement omits whether collection is allowed on holidays; ambiguity discovered after implementation and test preparation. Explain what might need revision. Expected: affected requirements/design/code/tests conditional on assumptions. (O2) A museum adds wheelchair-access requirements after initial planning; identify who should receive feedback, when and why. Expected: responsible stakeholders and team discuss early and revisit as scope changes, prioritize value/risk. (O3) Hotel room-allocation rules have been clarified and reviewed. Can the team claim the running allocation works? Expected: no; specification/intent evidence is not execution evidence.

### F03.03 — Rà soát yêu cầu phần mềm (applied focus)

- **Learner:** Understands requirements, acceptance criteria, review and early feedback; has not systematically examined requirements or written actionable findings.
- **Outcomes and knowledge depth:**
  - **Must understand (3):** (O1) Identify material issues by clarity, completeness, consistency and testability; categories may overlap. (O2) Explain consequences for implementation or test expectations, distinguishing an observation, possible issue and confirmed defect; no invented root cause. (O3) Write neutral actionable feedback tied to exact requirement/version, observation, plausible impact, clarification/question and appropriate owner without choosing business policy.
  - **Recognize:** Ambiguity, omission, contradiction, untestable criteria, inaccuracy and duplication. The four worked R0 findings in §4 are illustrative, not exhaustive; another evidence-based finding with a valid reason is acceptable even if not on that list.
  - **Teaching evidence:** R02/R03/R04 and R05/R06. Bad finding: “R04 sai, email phải đến trong 5 giây.” Good finding: “R0/R04: ‘nhanh chóng’ chưa xác định mốc bắt đầu, kết thúc và thời gian tối đa; chưa thể kết luận đạt hay không. Đề nghị BA/PO xác nhận các mốc và giới hạn.” Explain why precise wording, impact and question improve the feedback without inventing a threshold.
- **Misconceptions:** Unclear = confirmed defect; issues must have exactly one category; long = complete; tester chooses policy; vague complaint = actionable.
- **Mental model and representation intent:** Exact wording or incompatible conditions lead to alternative interpretations or missing expectations, then a potential consequence and a specific question.
  - **Required visual:** Annotated R0 document with highlights on specific problematic phrases and paired R05/R06 clauses in the same locked-account condition. Show phrase → problem → impact/question with short annotations; compare the bad/good R04 finding side by side. Do not expose the complete solution/annotations before the learner's inspection action; worked annotations appear after a meaningful choice.
  - **Required action — Artifact Inspector:** Show the intact R0 excerpts first; learner selects the suspect phrase or paired conflicting clauses, then sees a reasoned annotation and actionable clarification. Offer a neutral prompt to draft a finding before revealing a worked example; no automatic free-text grading or assumption that four findings exhaust valid answers. Keep the document visible and distinguish selection from verified issue.
- **Out of scope:** Detailed test design and techniques (F04); severity/priority and formal defect workflow (F05).
- **Checks / expected evidence (reserved):** (O1) “Khách hàng thân thiết được giảm giá phù hợp khi đặt hàng.” Identify missing criteria. Expected: justified gaps such as eligibility, amount/rate and applicable orders; allow other defensible findings; no invented values. (O2) Warehouse rule A says expired stock cannot be dispatched; rule B allows all reserved stock to ship. Explain a conflicting case and implication. Expected: expired reserved stock, inconsistent expectations; not proven runtime failure. (O3) “Đơn hàng ngoại tỉnh được giao trong thời gian hợp lý.” Write a finding. Expected: exact wording, missing measurable timing/conditions, impact on acceptance and neutral question to responsible stakeholder; accept defensible alternative wording.

### F03.04 — Quy trình và vai trò trong Review

- **Learner:** Can identify and communicate issues (03), knows general project roles; has not organized review activities or learned principal responsibilities.
- **Outcomes and knowledge depth:**
  - **Must understand (3):** (O1) Reconstruct the five generic activities and their purpose/input/output: plan (objective, scope, quality focus, criteria, standards, effort/time), initiate (access, context, responsibilities), examine individually (record anomalies, suggestions and questions), communicate/analyze (decide status, ownership/actions and quality/follow-up), fix/report (track defects and corrective actions, check exit criteria and report). Tailor formality and repeat for larger products as appropriate. (O2) Assign responsibility for resource provision, overall organization, meeting facilitation, examination, recording and correction; distinguish those from business decision authority. (O3) Choose the next action for an unclarified, unresolved or unverified finding rather than close it because a meeting ended.
  - **Recognize:** Six principal roles: manager selects work and supplies resources; author creates/corrects; review leader owns coordination; moderator/facilitator runs a safe, effective meeting; reviewer examines; scribe/recorder consolidates observations and decisions. One person may hold permitted roles; review techniques can include checklist or scenario examination. Report confirmed defects and track actions; anomalies need analysis, not automatic defect classification.
  - **Teaching evidence:** R05/R06 trace in §4.
- **Misconceptions:** Author/reviewer, moderator/review leader, scribe/decision owner; all roles require separate people; every review follows identical meetings; reviewer owns business policy.
- **Mental model and representation intent:** A finding changes state as responsibility and evidence pass between participants; unresolved decisions can send work back for clarification.
  - **Required visual:** Five connected review activities in an actual directional flow (planning → initiation → individual review → communication/analysis → fixing/reporting), with short output labels and a meaningful unresolved/clarification return path. Show R05/R06 handoffs on the flow; six-role responsibility table distinguishes leader, moderator, scribe, author, manager and reviewer. Do not replace the flow with definition cards or a next/previous text carousel. Tailoring remains explicit.
  - **Required action — Scenario Choice:** Learner chooses the role responsible for an R05/R06 handoff, then chooses the next action when a decision or correction remains open; feedback explains authority and why a meeting is not closure.
- **Out of scope:** Full ISO/IEC procedure, review tools, project management and defect lifecycle (F05).
- **Checks / expected evidence (reserved):** (O1) An appointment form requirement is ready for review. Reconstruct activities and evidence until acceptance. Expected: plan, prepared materials, independent observations, decisions/actions, correction/criteria/result report; tailor as needed. (O2) A newsletter review needs staff/time, scheduling, meeting mediation, examination, recording and correction. Assign roles. Expected: manager, leader, moderator, reviewer, scribe, author respectively; business decision authority separate. (O3) An invoice rounding rule is discussed but no authorized decision or correction exists. Determine next action. Expected: keep open, assign clarification/owner, correct and verify as applicable.

### F03.05 — Các loại Review

- **Learner:** Knows generic process and roles (04); has not compared review types or chosen approach by context.
- **Outcomes and knowledge depth:**
  - **Must understand (2):** (O1) Compare the four types by objectives, leadership/participants, preparation, process, evidence and formality; distinguish their defining characteristics rather than memorize a ranking. (O2) Choose and justify a type from objectives, complexity, criticality/risk, resources, SDLC/process maturity, legal/audit requirements, business domain and culture. Multiple types may fit or be used sequentially.
  - **Recognize:** Informal review: anomaly discovery without defined process or required formal output. Walkthrough: led by author; learning, consensus, quality improvement, ideas and anomaly discovery; individual preparation optional. Technical review: qualified technical reviewers and moderator; technical decisions/consensus as well as anomalies, quality and improvement. Inspection: most formal, full generic process, maximize anomaly discovery, collect metrics to improve process/SDLC, author cannot be review leader or scribe. Formality adapts to context; no universal requirement for a particular document.
  - **Teaching evidence:** Use the small R03 wording change, author-led R0 explanation, technical reset-design decision and audit-sensitive document review.
- **Misconceptions:** Walkthrough = technical review; inspection always better; title or document alone determines type; inspection restrictions apply universally.
- **Mental model and representation intent:** Different objectives and constraints change the appropriate review approach; the four approaches differ in participation and required evidence.
  - **Required visual:** One comparison matrix with all four review types aligned on objective, leadership/qualification, preparation, defined process/output and formality. Use short labels and readable cells; retain direct comparison on mobile via semantic table or accessible aligned equivalent. Do not rank the types by quality or invent a numeric formality scale.
  - **Required action — Scenario Choice:** Use the four Project A teaching situations; learner selects a defensible review type given the stated constraints and receives option-specific explanation, including plausible alternatives when justified. Change one constraint (e.g. documentary audit need) and ask whether the choice changes. Do not reduce contextual choice to a single unconditional label.
- **Out of scope:** Detailed ISO/IEC implementation, certification or compliance advice and management policy (F05).
- **Checks / expected evidence (reserved):** (O1) Four vignettes: a colleague checks a cafeteria menu typo informally; map author guides others through a route; qualified engineers discuss a sensor data format under a facilitator; regulated calculation specification uses all review activities and metrics. Compare defining differences, including inspection author restriction. Expected: identify and explain each type, not labels alone. (O2) A transit team must decide between two data models under modest time constraints, later faces an explicit documented audit requirement. Choose and justify review approach(es). Expected: technical review may support decision, inspection may suit demanding formal evidence; accept alternatives with contextual reasons.

### F03.06 — Review hiệu quả và theo dõi kết quả

- **Learner:** Knows issue detection, review process, roles and types; has not assessed effectiveness or verified corrections before handoff.
- **Outcomes and knowledge depth:**
  - **Must understand (3):** (O1) Explain how clear measurable criteria, suitable review conditions and constructive feedback improve work products and team activity, not evaluate individuals. (O2) Distinguish open, addressed-but-unverified and verified document findings by checking the recorded decision against actual revised wording. (O3) Produce evidence-based scope handoff: clarified requirements, unresolved questions, owner/action and limits for F04.
  - **Recognize:** All CTFL success factors: clear objectives and measurable exit criteria (not judging participants); appropriate type for objective, product, participants and context; manageable chunks; communicating review results and feedback to stakeholders **and authors** so they can improve the product and their work; sufficient preparation time; management support; learning/improvement culture; participant training for roles; effective meeting facilitation.
  - **Teaching evidence:** Compare R0, simulated decisions and R1 (§4); R05/R06 linked; R02 open and R03 other invalid-input cases still unresolved. Corrections to documentation do not prove software behavior or authorize release.
- **Misconceptions:** Author says fixed = verified; finding count proves quality; measuring people measures review success; unresolved issue = failed executed test; partial acceptance = full release approval.
- **Mental model and representation intent:** A recorded decision and matching revision evidence determine which finding is resolved; remaining gaps delimit the handoff, and communicating results enables improvement.
  - **Required visual:** Aligned before/after document comparison (R0 wording → recorded decision → R1 wording), mark actual changes, linked R05/R06 and unresolved R02/other R03 cases. Show a staged author report of correction (addressed awaiting verification), then reveal the actual R1 wording against the decision and allow the learner to verify; distinguish open, awaiting verification and verified through visible evidence/status labels, not color alone. Distinguish document acceptance from runtime result/release.
  - **Required action — Artifact Inspector:** Present selected R0/decision/R1 evidence side by side before revealing disposition. Learner inspects matching or insufficient wording and chooses a status; feedback cites the exact evidence and next action. Include R02 open and the limited R03 change; handoff does not assume all requirements complete.
- **Out of scope:** Full defect management, test-cycle/release exit policy and organizational metrics (F05); complete test design/execution (F04/later).
- **Checks / expected evidence (reserved):** (O1) A train-ticket documentation review lacks preparation, criteria and result communication; authors and stakeholders are never told decisions. Identify problems and improvements. Expected: clear measurable objectives, prep/chunks/facilitation/support as applicable, communicate results and feedback to both groups, no personal evaluation. (O2) A clinic cancellation rule originally says “trước lịch hẹn”; agreed change is at least 24 hours before appointment, including exactly 24 hours; author says fixed but revision reads “hơn 24 giờ”. Determine status. Expected: mismatch at boundary, not verified, request correction, no runtime result. (O3) A parcel pickup document defines collection hours and accepted ID, but minimum age remains undecided. Prepare handoff. Expected: cite clarified scope, keep age open with owner/question/action, no full readiness/release or complete test case claim.

## 6. Delivery and admission

Follow [Module Delivery](../../docs/delivery/module-delivery.md), [CP](../../docs/content-production/lesson/README.md), [QP](../../docs/content-production/question/README.md), [PP](../../docs/content-production/practice/README.md), and [QL/ER](../../docs/governance/harness/verification-loop.md) at the exact revision pinned at admission.

**Dependency:** F03 is the first pilot of [#110](https://github.com/dnk22/tester-roadmap/pull/110) capability-first CP with [#111](https://github.com/dnk22/tester-roadmap/pull/111) expert independence and [#113](https://github.com/dnk22/tester-roadmap/pull/113) curriculum representation policy. Verify these are integrated and pin exact applicable policy before admission; no silent waiver or mixed workflow.

### Required representation capabilities and conditional creation scope

DEV source checked: [Figure](https://github.com/dnk22/tester-roadmap/blob/dev/website/src/features/learning/content/Figure.astro) can render local semantic assets; native Markdown tables and existing comparison composition cover static comparisons. [InteractiveBlock](https://github.com/dnk22/tester-roadmap/blob/dev/website/src/features/learning/interactive/InteractiveBlock.astro) and [registry](https://github.com/dnk22/tester-roadmap/blob/dev/website/src/features/learning/interactive/interactiveRegistry.ts) currently dispatch only `step-flow` (title/description navigation with no choice feedback) and `range-simulator` (memory GiB model). Neither satisfies the specified F03 actions; do not force reuse.

PO authorizes evaluation and, only when a verified material gap warrants it, bounded implementation of the two named reusable capabilities within the F03 parent/module PR. No separate component task is required. Follow [CP-R08](../../docs/content-production/lesson/presentation.md) and the [interaction architecture](../../docs/engineering/modules/learning/interactive-content-architecture.md):

| Capability (working name) | Required behavior and consumers |
| --- | --- |
| Scenario Choice | F03.01/.02/.04/.05: display a concrete teaching situation; one small decision at a time; selectable labeled options, option-specific teaching feedback after selection, allow multiple defensible options and retry/reset. No runtime grading, persisted score or quiz import. |
| Artifact Inspector | F03.03/.06: readable document excerpts or aligned revisions with accessible selectable text/clauses (including paired clauses), reveal annotation or evidence-specific review feedback only after inspection/decision, allow status selection for follow-up and reset. An optional free-text finding prompt is self-check only; no automated grading. |

Creation conditions: CP-01 verifies current source/gallery; CP-03A demonstrates the learning need, consumers and why reuse/local asset or a narrow extension is insufficient, proposes the typed configuration, input/state/feedback, responsive and accessible fallback, and independent educational/technical review of the bounded implementation before dependence. Use an existing effective contract if available. Prefer narrowly reusable implementations in the existing registry/runtime, with Gallery examples, unit/config and rendered interaction evidence. CP-03B pins the storyboard; CP-06 confirms actual feasibility before CP-07 integration. Work names are not prescribed APIs. No separate task, no universal simulator, new dependency, DB/schema, storage, grading, platform/engine architecture change, or unrelated shared refactor. Use isolated local state, keyboard and touch selection, retry/reset, visible context, meaningful feedback, fallback, both themes, and responsive layout. New/material shared work beyond the two authorized capabilities requires PO approval; no component quota. If required intent cannot be met, block affected work and seek PO-approved equivalent, not weaker prose or generic reveal. Agents may add useful in-scope teaching representations/actions beyond the floor; document learning-fit and proposals in existing evidence. Record observed agent initiative, actual created/reused components, and late gaps/rework in Module Execution Report; no separate report.

### Practice and pilot acceptance

PP-01 should plan one integrated Requirements Review Workshop on a new synthetic project (distinct from Project A and every reserved Check): inspect requirements, find issues, draft actionable findings/questions, compare revised wording against decisions, and hand off clarified/open scope toward F04. Select the feasible existing Practice contract; free-text feedback is self-check or independently justified assessment, not fabricated automatic grading. If unsupported, return a documented scope/format decision under PP; do not create a new Practice engine. QP follows current policy and reserved-check isolation.

In the existing Module Execution Report, compare F03 learning fit with F02 descriptively: visualize relationships accurately, cut duplicate prose, demonstrate meaningful actions, desktop/mobile legibility, agent-initiated useful additions, and late representation gaps/rework. Do not infer causality or optimize by count. Apply CP-08 actual Fresh-context Learner and independent expert review under pinned policy; contamination is recorded under current rules. No separate report or gate.

Current disposition: **APPROVED DESIGN**. Task admission and actual claim are separate ES operations; no publication or F02 change authorized by this design.

