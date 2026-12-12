# Roadmap Architecture

**Manual Tester — Newbie đến Middle | v1.0 | 11/12/2026**

> **Revision notice — 12/12/2026:** This v1.0 five-level/twelve-phase document is the historical implemented curriculum baseline. The PO has provisionally agreed a skill-oriented Software Testing target with 15 Knowledge Domains in [CONTENT-ARCH v0.1](specifications/content-architecture.md). Use that working specification for further curriculum design. Detailed module tree and implementation remain DRAFT; no automatic change to existing routes/content or approval to author official lessons.

## 1. Mục tiêu và phạm vi

Chương trình dành cho người bắt đầu từ số 0, phát triển từ hiểu hệ thống phần mềm đến khả năng kiểm thử độc lập và làm chủ chất lượng một module. Bốn trụ cột: Testing Foundation, Technical Foundation, Practical Testing và Professional Competency. Dùng ISTQB CTFL v4.0.1 làm chuẩn tham chiếu; tham khảo Advanced Test Analyst và SFIA cho năng lực nâng cao, không bắt buộc thi chứng chỉ.

| Level | Năng lực đầu ra | Thời lượng dự kiến |
|---|---|---|
| 1. Newbie | Giải thích hệ thống và quy trình phát triển | 4–6 tuần |
| 2. Foundation | Hiểu nguyên lý và áp dụng kỹ thuật kiểm thử | 4–6 tuần |
| 3. Fresher | Phân tích yêu cầu đơn giản, thực thi và báo lỗi | 6–8 tuần |
| 4. Junior | Kiểm thử feature độc lập, đối chiếu UI/API/DB | 8–12 tuần |
| 5. Middle | Chịu trách nhiệm chất lượng module, chiến lược và rủi ro | Kinh nghiệm dự án |

Ước tính 22–32 tuần cho Level 1–4 với 10–15 giờ/tuần; không phải cam kết tuyển dụng hay thăng cấp. Middle cần bằng chứng từ nhiều chu kỳ phát triển và release thực tế. Chất lượng là trách nhiệm chung của đội ngũ.

## 2. Kiến trúc chương trình — 12 phase

### Level 1 — Newbie

**Phase 01 — IT & Software Fundamentals.** Máy tính, hardware/software, hệ điều hành, Internet/network, Web/Mobile, frontend/backend/database, client–server, HTTP/HTTPS, request/response, API/JSON/XML, authentication/authorization/session/token, môi trường dev/test/staging/production. Chỉ yêu cầu hiểu nguyên lý, chưa yêu cầu lập trình.

**Phase 02 — Software Development Lifecycle.** SDLC, Waterfall, V-model, Agile, Scrum/Kanban, vai trò BA/PO/PM/Developer/Tester/DevOps, Epic/User Story/Task/Acceptance Criteria, build/deployment/release, vai trò Tester trong từng giai đoạn.

**Gate:** Vẽ và giải thích luồng đăng nhập client–server; phân biệt môi trường; mô tả vai trò Tester từ requirement đến release.

### Level 2 — Foundation

**Phase 03 — Software Testing Fundamentals.** Mục tiêu testing; QA/QC/testing; error/defect/failure/root cause; verification/validation; bảy nguyên lý; test process (STLC); test levels/types; static/dynamic testing; smoke/sanity/regression/confirmation; testing mindset. Bổ sung review, collaboration và test management ở mức nhận thức theo CTFL.

**Phase 04 — Test Analysis & Design.** Test basis/condition/scenario/case/data/suite; positive/negative; equivalence partitioning; boundary value analysis; decision table; state transition; use case; error guessing; exploratory; checklist-based; white-box awareness; coverage và traceability.

**Gate:** Từ requirement đăng nhập hoặc đăng ký, chọn kỹ thuật phù hợp, giải thích bộ dữ liệu biên và lập bộ test có expected result, xác định giả định còn thiếu.

### Level 3 — Fresher

**Phase 05 — Requirements & Test Documentation.** SRS/BRD/User Story, Acceptance Criteria, review requirement, test scenario/case/checklist, RTM, test data.

**Phase 06 — Test Execution & Defect Management.** Execution, bug lifecycle, severity/priority, reproducibility, evidence, defect report, retest/regression, Jira và công cụ quản lý test.

**Phase 07 — Web & Mobile Testing.** UI/UX, form validation, responsive, browser/device compatibility, cookie/local storage/cache, DevTools, permissions, lifecycle và interruptions.

**Gate:** Hoàn thành một vòng test feature với requirement review, test cases, kết quả execution, bug report có bằng chứng, retest và summary.

### Level 4 — Junior

**Phase 08 — API Testing.** REST, HTTP methods/status/header/body, authentication, Swagger/OpenAPI, Postman, chaining, validation, pagination, errors.

**Phase 09 — Database & SQL Testing.** Relational database, PK/FK, SELECT/WHERE/JOIN/GROUP BY/NULL, transaction, integrity, đối chiếu UI–API–DB. Truy vấn trên dữ liệu test được cấp quyền; ưu tiên read-only.

**Phase 10 — Advanced Functional Testing.** Integration/E2E, role/permission, business workflow, exploratory nâng cao, concurrency, timezone, retry, duplicate request, consistency.

**Gate:** Tự kiểm thử feature nhiều lớp, thu thập bằng chứng UI/API/DB, khoanh vùng vấn đề mà không khẳng định root cause khi chưa có chứng cứ; xây dựng regression phù hợp.

### Level 5 — Middle

**Phase 11 — Test Strategy & Risk Management.** Planning/strategy, estimation, risk-based testing, impact analysis, regression strategy, metrics, summary, release readiness.

**Phase 12 — Quality Engineering & Professional Skills.** Shift-left/shift-right awareness, CI/CD, testability, root cause analysis, defect prevention, security/performance/accessibility basics, automation awareness, AI-assisted testing, communication, mentoring.

**Gate:** Xây dựng chiến lược kiểm thử module phức tạp, ưu tiên rủi ro, báo cáo residual risk và đề xuất release có căn cứ. Mô phỏng không thay thế kinh nghiệm dự án thực tế.

## 3. Phương pháp đào tạo

Mỗi module gồm: mục tiêu, lý thuyết, ví dụ thực tế, lỗi thường gặp, thực hành, câu hỏi đánh giá, acceptance criteria. Học theo năng lực, không chuyển cấp chỉ vì hết thời gian.

| Level | Lý thuyết | Thực hành |
|---|---:|---:|
| Newbie | 70% | 30% |
| Foundation | 50% | 50% |
| Fresher | 30% | 70% |
| Junior | 20% | 80% |
| Middle | 15% | 85% |

Tỷ lệ là định hướng linh hoạt, không phải chuẩn ngành. Giảng dạy tiếng Việt, giữ thuật ngữ tiếng Anh. Không bắt buộc lập trình ở Foundation/Fresher; API/SQL bắt buộc ở Junior; automation ở mức nhận thức, không chuyển thành lộ trình Automation Tester. AI hỗ trợ nhưng người học phải tự kiểm chứng.

## 4. Công cụ và dự án thực hành

| Công cụ | Fresher | Junior | Middle |
|---|---|---|---|
| Sheets/Excel, Jira | Cơ bản–thành thạo | Thành thạo | Thành thạo |
| TestRail hoặc Zephyr | Cơ bản | Thành thạo | Thành thạo |
| DevTools, Swagger, Postman | Làm quen | Thành thạo | Theo nhu cầu nâng cao |
| SQL | Làm quen | Thành thạo | Nâng cao theo dự án |
| Git, Terminal | Chưa bắt buộc | Cơ bản | Cơ bản |
| Charles/Proxyman | Chưa bắt buộc | Cơ bản | Tùy dự án |
| JMeter/k6, Playwright/Selenium | Chưa bắt buộc | Nhận thức | Hiểu nguyên lý |

**Project A — Authentication:** đăng nhập, đăng ký, quên mật khẩu, validation (Foundation). **Project B — E-commerce:** sản phẩm, giỏ hàng, checkout, đơn hàng, quản trị (Fresher–Junior). **Project C — Personal Finance:** tài khoản, giao dịch, thống kê, đồng bộ, toàn vẹn dữ liệu (Junior–Middle).

Minh Sâm Bakery và MoneyKeeper là ứng viên thực hành, chưa phải môi trường test đã được cấp quyền. Chỉ dùng sandbox/staging và dữ liệu giả lập; không thử nghiệm phá hoại trên production.

## 5. Nguồn tham chiếu ban đầu

- [ISTQB CTFL](https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/) — Phase 03–04, khung kiến thức nền.
- [ISTQB Advanced Test Analyst](https://istqb.org/certifications/certified-tester-advanced-level-test-analyst/) và [SFIA](https://sfia-online.org/) — năng lực nâng cao.
- [Udemy: Software Testing Bootcamp](https://www.udemy.com/course/testerbootcamp/) và [Manual Software Testing + Jira](https://www.udemy.com/course/learn-manual-software-testing-with-live-project-jira-tool/) — ứng viên thực hành Phase 03–09.
- [Coursera: Software Testing and Automation](https://www.coursera.org/specializations/software-testing-automation) — tài liệu bổ trợ chọn lọc; có nội dung lập trình.
- [Postman Learning](https://www.postman.com/learn/), [SQLBolt](https://sqlbolt.com/), [Chrome DevTools](https://developer.chrome.com/docs/devtools/network), [Atlassian Agile](https://www.atlassian.com/agile), [Ministry of Testing](https://www.ministryoftesting.com/) — tài liệu chuyên đề.

Danh sách kế thừa từ thảo luận kiến trúc; chưa kiểm định toàn bộ nội dung trả phí, chưa chốt khóa mua hoặc mapping từng bài. Việc xác minh phiên bản, độ phù hợp và liên kết sẽ thực hiện ở Learning Resources.

## 6. Quản trị tài liệu và các bước tiếp theo

| Mục | Trạng thái |
|---|---|
| 01 Roadmap Architecture | Baseline v1.0 |
| 02 Competency Matrix | Tiếp theo |
| 03 Detailed Curriculum | Chưa triển khai |
| 04 Learning Resources | Chưa triển khai |
| 05 Practical Projects | Chưa triển khai |
| 06 Assessment Framework | Chưa triển khai |
| 07 Final Roadmap Specification | Chưa triển khai |

Mỗi mục sau khi thảo luận và chốt sẽ có Markdown làm nguồn, PDF tương ứng và Git commit riêng. Thay đổi baseline phải ghi rõ lý do, tác động và phiên bản. Không coi các gate sơ bộ ở đây là rubric đánh giá cuối cùng; rubric sẽ chốt tại mục 06.
