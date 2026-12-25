# F03 — Static Testing — Module Blueprint v0.1

**DESIGN IN REVIEW / NOT ADMITTED — 2026-12-25 ICT.** PO approved recording the discussion for further review, not the final design, an execution task, publication, or a merge of lesson content. See the [task index](../../execution/task-index.md) for actual authority/state. This blueprint remains a discussion candidate until explicit final PO approval and separate admission.

## 1. Position, purpose and boundaries

Foundation module 3 of 7. Intended learner: beginning Manual Tester, also useful for other testing paths, with Newbie-equivalent IT and project fundamentals, F01 (testing purpose, error/defect/failure, test process) and F02 (lifecycle, shift-left, test levels/types) knowledge. Equivalent knowledge is recommended, not a hard access gate. No programming, static-analysis installation, live network, paid account, real credentials or production data required.

Module outcome: recognize what can be examined without executing the object under test; explain how early examination and feedback improve work products; identify ambiguities, omissions, contradictory or untestable requirements; give neutral actionable review feedback; participate in and choose an appropriate review; verify corrected work products and hand off clarified requirements to F04.

Reference: [ISTQB CTFL v4.0.1 syllabus](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf), 2024-09-15, Chapter 3, pp. 32–37. All eight explicit objectives (four K1, four K2) are mapped below. CTFL's duration is not a TesterLab lesson/time quota. TesterLab's applied requirement-review and follow-up scenarios extend the syllabus for the beginner tester; no claim of accreditation or copied exam questions. CP verifies terminology and facts against the actual primary sources.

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

The six lessons share a synthetic web application requirement document, not an executable application, real system or graded dataset. Use concrete values below consistently. R01–R06 are requirement IDs; R0/R1 are document revisions, not CP correction rounds, product versions or test results. R0 is a draft intentionally containing gaps; never treat its ambiguities as approved policy. R1 is a hypothetical document after specific simulated stakeholder decisions, not real requirements or observed implementation. Supplement with independent examples/transfer cases where helpful.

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

### Shared progression and representation intent

01 identifies examinable objects and static/dynamic evidence; 02 shows why early feedback matters; 03 produces findings/questions on R0; 04 follows one finding through roles and decisions; 05 selects an appropriate review method given goals/constraints; 06 compares R0 and R1 and hands off clarified scope. Use these actual data, mechanisms and examples; do not replace them with abstract prose, unrelated scenarios or unapproved business rules.

The learner must be able to visually or otherwise concretely reconstruct the material relationships below, not merely read definitions in boxes. CP-01 capability map and CP-03A/B (subject to policy approval before admission) choose representations by learning need, CP-06 confirms feasibility. Tables, diagrams, parallel timelines, annotated documents, interactive decisions and other supported forms are options, not mandated widgets or quotas. Reuse existing contracts; propose unresolved material gaps through the approved process, no unapproved shared component or weaker prose substitute. Short labels, ordinary Vietnamese, desktop and mobile readability; preserve accessible alternatives and essential explanation. No fixed heading template, layout, length, timing or independent practice count.

## 5. Lesson specifications — six required fields

The six fields below are the curriculum brief. Core knowledge, sequence and case evidence are binding design targets within those fields once approved; the details of teaching, visuals, bank and Practice remain CP/QP/PP work. Each outcome has one corresponding check with expected evidence (not a final quiz item, learner probe packet or grading system). CP-08 constructs and locks actual answer-hidden probes/key before learner dispatch; expert review follows pinned approved criteria and authoritative evidence. QP retains answer-hidden item verification; PP selects suitable skill coverage. No verbatim reuse of every check prompt as bank or live learner probe.

### F03.01 — Bản chất kiểm thử tĩnh

- **Learner:** Knows SDLC, testing purpose, defect/failure and basic requirements; has not learned the method of static examination or distinction from static analysis.
- **Outcomes (2–3 observable):** (O1) Classify static review, static analysis and dynamic execution by whether the object under test is executed, and explain evidence differences. (O2) Select reviewable work products and distinguish human-readable review from structured tool analysis (requirements, design, code, test cases, models/documents). (O3) Explain complementary strengths/limits: detects defects in non-executable products or some structures; dynamic testing exposes actual failures and behavior such as runtime response. Teach testing of a work product without executing that object; running the analysis tool is not running the object. Use R04 draft reading, a hypothetical duplicate ID warning from a document-structure checker and the hypothetical 45-second observation.
- **Misconceptions / difficult distinctions:** static = only code, only before programming, any running tool = dynamic, review = all static analysis, no finding = product correct. Warning from a checker may require investigation; reading a record of a run is not executing the system.
- **Mental model:** One side: read a draft R04 and detect a missing criterion without execution. Other side: submit a reset request in a hypothetical runnable build and observe 45 seconds. Show which artifact/evidence each side produces and why neither can replace the other; 45 seconds under R0 has no timing verdict. A table/paired scene or classified artifacts may make the contrast observable.
- **Out of scope:** Static-analysis configuration, code-level analysis algorithms, programming and advanced tool selection (F06/later automation or technical domains); designing complete tests (F04).
- **Checks / expected evidence:** (O1) Classify reading R04, a checker reporting duplicate requirement IDs, and actually sending a reset request. Expected: human review, static analysis, dynamic respectively, with object-execution rationale. (O2) Given an unexecuted design diagram and test case document, identify appropriate review and what a structured checker would require. Expected: both can be reviewed; static analysis requires relevant structure/rules. (O3) No issues were found in document review; can dynamic testing be omitted? Expected: no; runtime behavior remains unknown, e.g. 45-second observation and missing criterion are different evidence.

### F03.02 — Giá trị của kiểm thử tĩnh và phản hồi sớm

- **Learner:** Knows F03.01 distinction and F02 shift-left; has not connected static defects/feedback to downstream work products and rework.
- **Outcomes:** (O1) Explain static testing value through the early-versus-late R04 finding and identify affected requirements, design, implementation and prepared tests; include finding certain defects without execution, shared understanding, quality/confidence and verification/validation benefits, not an unsupported cost promise. (O2) Select a useful feedback point and recipient, explaining early and frequent stakeholder feedback and avoiding unilateral business decisions. (O3) Explain what review cannot establish about actual runtime behavior, even after an ambiguity is resolved. Teach using opposite hypothetical 5/30-second interpretations; the correct threshold is unknown until R1's simulated PO decision later.
- **Misconceptions / difficult distinctions:** early review guarantees no defects; all review must occur before code; tester alone owns feedback; time spent on review always saves a fixed multiplier; valid specification proves runtime or user need satisfaction.
- **Mental model:** Same ambiguity discovered at requirement stage versus after design/code/test preparation. Show downstream artifacts whose assumptions may need revisiting and feedback loops to stakeholders. Contrast early and frequent feedback with delayed discovery, including uncertainty rather than invented quantitative cost.
- **Out of scope:** Full Shift-left/DevOps repeat (F02), ROI or cost-estimation strategy, risk/management metrics (F05).
- **Checks / expected evidence:** (O1) R04 clarified after implementation: name affected artifacts and explain why. Expected: requirements, design/implementation and prepared expectations/tests where dependent, with conditional reasoning. (O2) Developer assumes 30 seconds, tester 5 seconds: who to ask/when? Expected: early BA/PO or responsible stakeholder clarification with developer/tester context, neither number self-approved. (O3) review clarifies what timing means: is the software verified? Expected: no, dynamic evidence is still needed for the runtime claim.

### F03.03 — Rà soát yêu cầu phần mềm (applied focus)

- **Learner:** Understands requirements, acceptance criteria, review purpose and early feedback; has not learned systematic review or how to write actionable findings.
- **Outcomes:** (O1) Identify material problems in a new requirement using clarity, completeness, consistency and testability, allowing overlapping categories. Teach ambiguity, omissions, contradictions and untestable criteria, including the four R0 findings in §4. (O2) Explain plausible consequences for implementation/test expectations, distinguishing observation, suspected problem and confirmed defect; no assumed root cause. (O3) Write a neutral specific question/findings note with requirement ID/version, observation, possible impact, question and responsible stakeholder; do not invent business policy. Use a worked example of R04 and the concrete locked-account condition for R05/R06.
- **Misconceptions / difficult distinctions:** unclear = confirmed defect; ambiguity versus conflict; one finding must have exactly one label; verbose = complete; tester chooses policy; vague “not clear” is actionable feedback.
- **Mental model:** Highlight the precise wording in R02/R03/R04, compare R05/R06 in the same account state, and connect marked wording -> two possible interpretations or missing condition -> impact -> question for responsible stakeholder. Learner actively classifies/explains a finding before seeing feedback; support a readable annotated document/alternative, not merely repackaged definitions. R04 5/30 seconds illustrate ambiguity, not an approved threshold.
- **Out of scope:** EP/BVA, decision tables, state transition testing, full test condition/data/case design (F04); formal defect workflow, triage and severity/priority governance (F05).
- **Checks / expected evidence:** (O1) Given R02 “đủ mạnh” and new requirement “Khách hàng thân thiết được giảm giá phù hợp khi đặt hàng”, identify what is missing. Expected: unknown password conditions, loyalty qualification, discount/eligible orders and possible combination conditions; no invented values. (O2) Locked account enters correct credentials under R05/R06: explain conflict and impact. Expected: one denies, other always allows; inconsistent expected behavior and implementation decisions are possible, not a proven runtime failure. (O3) Write a question on the unfamiliar discount requirement. Expected: neutral specific request to clarify eligibility/rate/scope with responsible stakeholder, tied to observable acceptance rather than assuming policy.

### F03.04 — Quy trình và vai trò trong Review

- **Learner:** Can identify and communicate review issues (03), knows general project roles; has not organized review activities or understood principal review responsibilities.
- **Outcomes:** (O1) Explain five generic activities and their purpose/evidence: planning (scope, objectives, resources, roles, criteria), review initiation (provide material/context), individual review (record anomalies), communication and analysis (discuss/classify/decide), fixing and reporting (track correction, check exit criteria, report). Generic process is tailored by review type, not a fixed sequence of mandatory meetings for every review. (O2) Distinguish six principal roles: manager (resources/scope), author (creates/fixes), review leader (organizes and is overall responsible), moderator/facilitator (effective and safe meeting), reviewer (examines), scribe/recorder (consolidates and records). Stakeholders can have multiple permitted roles; BA/PO business authority is not a seventh mandatory CTFL role. (O3) Choose a next action when review feedback has not been clarified, corrected or verified. Follow R05/R06 trace from §4.
- **Misconceptions / difficult distinctions:** author/reviewer, moderator/review leader, scribe/decision owner; all roles must be distinct people in every review; meeting done = finding fixed; reviewer unilaterally changes requirements.
- **Mental model:** Trace one finding between document, individual review, recorded question, discussion/decision, author update and reviewer verification. Show the responsibilities and artifact/result at each handoff, including feedback to an earlier step if unresolved; not just six definition cards.
- **Out of scope:** Deep project role/organizational management and formal defect lifecycle/risk strategy (F05); detailed ISO/IEC review procedure or tooling.
- **Checks / expected evidence:** (O1) Reconstruct the generic activities for R05/R06 and identify output at each. Expected: plan/material, recorded anomaly, decision/action, corrected work product and verified result/report; acknowledge tailoring. (O2) Assign who supplies resources, organizes, moderates, examines, records and fixes; explain who clarifies business intent. Expected: all six roles distinguished and responsible stakeholder decides, not reviewer by default. (O3) Meeting ended, PO has not clarified conflicting behavior and author has not corrected: can close? Expected: no; record open finding, owner/next action and verify after decision/fix.

### F03.05 — Các loại Review

- **Learner:** Knows generic process and roles (04); has not compared review types or chosen approach by context.
- **Outcomes:** (O1) Compare informal review (no defined process or required formal documented output, focus detecting anomalies), walkthrough (author-led understanding/feedback, prior individual preparation not required), technical review (technically qualified reviewers, moderator, technical consensus/decisions), inspection (most formal, complete generic process, metrics for improvement; author cannot be review leader or scribe). (O2) Select and justify a review type based on objective, product complexity/criticality, risk, resources, audit needs and context; multiple types may be suitable or sequential for one work product. Use small R03 change, author-led R0 explanation, architecture/technical decision on reset, and audit-sensitive document review scenarios.
- **Misconceptions / difficult distinctions:** walkthrough = technical review; inspection means every review should be maximally formal; review type determined solely by participant title or document; formal review always better; inspection rules universal.
- **Mental model:** Compare four approaches on common axes (goal, lead/participants, preparation, process/output, formality), then show how changing a scenario's objective or risk changes a defensible choice. Embedded learner choice before feedback with reason; alternatives acceptable when justified by stated conditions. No ordinal harm/quality ranking or invented mandatory universal document.
- **Out of scope:** Full ISO/IEC 20246 implementation; compliance/audit certification; project management policy (F05).
- **Checks / expected evidence:** (O1) Compare author-led walkthrough vs moderator-led qualified technical review vs formal inspection using goals/roles/process, including inspection author restriction; distinguish informal review. (O2) Choose types with rationale for quick low-risk R03 wording check, author-led shared understanding, architecture consensus and required formal audit trail. Expected: informal/walkthrough/technical/inspection are plausible respective choices; allow justified contextual alternatives, not labels alone.

### F03.06 — Review hiệu quả và theo dõi kết quả

- **Learner:** Knows issue detection, roles/process and review types; has not assessed effectiveness or verified document corrections before handoff.
- **Outcomes:** (O1) Recognize success factors: clear goals/measurable exit criteria (not evaluating people), appropriate type/context, small chunks, adequate preparation time, constructive feedback, management support, review culture/learning, training and facilitation. (O2) Compare R0 findings, simulated decisions and R1 wording, distinguishing open, addressed but not verified, and verified document finding; no premature closure. (O3) Produce a brief evidence-based review handoff identifying clarified requirements, unresolved decisions/owner/action and boundaries for F04. Use R1 dispositions from §4, R02 open and R03 other invalid-input conditions still unknown.
- **Misconceptions / difficult distinctions:** a meeting or author report proves resolution; corrected documentation proves runtime behavior; measuring people is review success; a count of findings proves quality; unresolved issue = failed executed test; approving some scope approves entire document/release.
- **Mental model:** Side-by-side R0 finding -> recorded clarification -> exact R1 change -> reviewer verification or open next step; show linked R05/R06 together and R02 unresolved. Exit criteria and actual evidence determine document readiness for a defined scope. Learner sees status distinctions, not only a summary conclusion.
- **Out of scope:** Full bug management, risk prioritization/exit criteria policy for a test cycle or release (F05); complete test design and execution (F04 and later); formal organizational metrics.
- **Checks / expected evidence:** (O1) Reviewers have no prep time, unclear objective, blame and a long document: identify problems and propose changes. Expected: clear goals/exit criteria, small chunks, time/training/facilitation/support and constructive feedback as appropriate. (O2) Author says R04 fixed; compare R1 to the recorded decision. Expected: start/end and inclusive limit are specified; verify document change, no email execution claim; R02 remains open and R03 other cases unresolved. (O3) Prepare handoff to F04. Expected: cite clarified R03 missing-email case, R04 timing and R05/R06 condition as appropriate; record R02 and any unresolved R03 scope, owner/question; do not promise release or design full test cases.

## 6. Delivery and review intent (subject to final design approval)

Apply [Module Delivery](../../docs/delivery/module-delivery.md), [CP](../../docs/content-production/lesson/README.md), [QP](../../docs/content-production/question/README.md), [PP](../../docs/content-production/practice/README.md), and [QL/ER](../../docs/governance/harness/verification-loop.md) pinned at admission. F03 is the intended first pilot of capability-first CP-01/03A/03B/06 (#110, must be integrated and applicable before admission); use expert-review independence refinement (#111, verify exact policy revision at admission). No requirement to reopen F02, invent a new gate or tool, or change existing platform/component/Quiz/Practice contracts.

At CP-03 check that all material knowledge and outcomes are covered, cases use the approved data and no unsupported assumptions, teaching choices reveal the specified relationships, and actual learner actions have meaningful feedback. Mandatory actual source/render/PDF, non-author expert, Fresh-context Learner, technical, QP/PP and Module Preview evidence remain as applicable under current policy. Check 2–3 outcomes each, plus full CTFL objective mapping; no score or component count replaces outcome evidence. Evaluate the pilot in the existing Module Execution Report through learning fit and transfer, late material representation gaps and rework, and actual desktop/mobile legibility. Comparison with F02 is descriptive and must account for different topic complexity; no fabricated causal improvement. No prescribed lesson length, quiz count, standalone Practice count, fixed visual type or paid infrastructure.

Current disposition: **IN REVIEW** design only. Final PO design approval, exact revision pin, approved F03 task admission and actual Mít claim are separate future decisions. No work on F03 content, registry, publication or task state is authorized by recording this candidate.
