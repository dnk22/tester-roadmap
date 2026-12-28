# N03 — Learning Experience Refinement v1.0

**PO-approved design — 2026-12-28 ICT.** PO reviewed the Architect's detailed source-based proposal and instructed: “Ok. Khá tốt đấy. Update chi tiết task n03 lên git và giao cho Mít đi. n02 mít đang xác minh rồi.” Approval covers this bounded design and subsequent separate task admission; this brief alone is not a claim, worker launch, implementation PASS or merge authorization for product changes. [Original N03 blueprint](n03-software-application-fundamentals.md) retains scope and outcomes.

## 1. Reviewed baseline and boundaries

Exact [dev 99d61b65](https://github.com/dnk22/tester-roadmap/commit/99d61b65dc45cc7f56b439b4b99fb9bd0fcfa2be), after [N02 PR #125](https://github.com/dnk22/tester-roadmap/pull/125) merged. Reviewed five actual MDX pages, four summaries, original blueprint and current component registry. Source review only: rendered baseline, actual PDF, learner and browser verification remain to be performed. N03 original development and DEV publication are INTEGRATED per [index](../../execution/task-index.md). N02 post-merge verification continues independently; before claiming N03 reconcile N02 closure and actual exclusive worker/branch state. Do not interrupt, reimplement or fabricate closure. N03 source authoring and tests must use the latest verified dev and preserve any changes since the reviewed baseline.

MDX: `website/src/content/docs/learn/newbie/software-application-fundamentals/`; summaries: `website/src/content/summaries/newbie/n03/`.

| Reviewed file | Exact blob | Version |
| --- | --- | --- |
| `_index.mdx` | `b30fdca0c1fe114da1adea61a6d970e3dbc01ec7` | Overview |
| `_software-applications.mdx` | `155f4a54abd7c94409e27b04ae09a243b3bd3142` | v2 |
| `_application-components.mdx` | `9b52308c7a92ce7d4761da7ce0823879e929258d` | v2 |
| `_application-flow.mdx` | `f695f1679b9e4cab1127fbeb9bcfbf494ca7025d` | v1 |
| `_system-integration.mdx` | `8d6bb8544ff0e76cc42a8cecd412e3e132beb089` | v1 |
| `software-applications.vi.md` | `9583e038cbecd594e70d0624ef2326bcf5ba6754` | v2 |
| `application-components.vi.md` | `7d18946a0c3ab3034b7f3022525ac6b30dbf74bf` | v2 |
| `application-flow.vi.md` | `5323c8d55b52d3c96ee7dbb5092e9930f0a579e5` | v1 |
| `system-integration.vi.md` | `5c9bd6fb8a0fc0c6b9e1aa104faee1428dce6058` | v1 |

Module newbie-n03, slug software-application-fundamentals, order 3, Published; four stable lesson IDs newbie-n03-{software-applications,application-components,application-flow,system-integration}, existing title/order/slug/status, locale/fallback, research/references, and versions 2/2/1/1 retained for equivalent editorial changes per [version policy](../../docs/engineering/modules/content/versioning-i18n.md). Baseline estimatedMinutes 7/8/8/8 = 31 minutes; measure comparable before/after words and revised estimates, not real learner duration.

Scope: overview, four lessons, four Summary/PDF editorial alignment, scoped existing central Vocabulary, seven static visual groups and up to three bounded inline interaction proposals below. Preserve accepted knowledge/examples/conditions, QP/PP content/config/contract byte-identical; only read-only alignment/regression. No new research, full CP/QP/PP pipeline, new Lesson or standalone Practice, Question Bank rewrite, semantic outcome changes, grade/progress changes, actual orders/payment/reservation/network, Hosted/DB/schema/importer/publication mutation, broad component refactoring, unrelated dependencies, main/PROD, F05 or other module work. No implementation of SQL, React, Node, API/HTTP protocols, auth, Microservices, Message Queue, Webhook or deployment; N04/N05/N06/N09 own later detail. Any factual gap/material drift or new shared engine requires scoped PO decision rather than silent scope expansion.

## 2. Shared instructional and editorial design

Use the integrated [CP clarification #123](https://github.com/dnk22/tester-roadmap/pull/123), current [shared standards](../../docs/content-production/shared-authoring-standards.md), [Vocabulary](../../docs/content-production/vocabulary/README.md), [presentation](../../docs/content-production/lesson/presentation.md), CP-QG/EDU/QL/OPT/MP/ER. Follow N01/N02 accepted lessons and actual evidence where applicable; not a new standing rule. Natural Vietnamese addressing “bạn”; connect cause, contrast and result using natural sentences; concision not telegraphic chopping. Professional English with short explanatory Vietnamese gloss at first relevant use, single coherent parentheses where necessary, no forced Vietnamese-first ordering or full translation; reconcile existing term/capitalization, avoid everyday gratuitous English and repeated glossary lines. Replace awkward repeated “nơi xử lý”, “nơi tiếp nhận”, “nơi xem lại”, “phép kiểm” with the actual actor or observation where known; do not infer actor if unknown. Takeaways mix memorable insight and practical guidance, not repetitive imperative/checklist voice. Explain general observation vs root cause once early, retain precise local conditions (platform requirements, equivalent initial state, evidence boundaries, same order/time, deadline). Avoid duplicating caution across intro/body/takeaways. Use visuals instead of overlapping prose. Keep one main store scenario M07 through N03, with inventory and P02 reservation as transfer examples, local-only converter as contrast.

Desktop and mobile layouts must genuinely differ where needed; 320/390 px readable label sizes, vertical stacking, no cropped captions/overflow, table headings and cells readable (not just no body overflow), contrast light/dark, keyboard/focus/controls and text feedback, no color-only meaning; static equivalent in no-JS and print, actual PDF readability. SVG/HTML/registered components following existing visual contracts; arrows must encode direction and actual relationships, not decorative art. Static worked example precedes interactive. All interactions synthetic, deterministic, bounded typed configs, reset, isolated state, no network/save/score/real mutation; use current registry first, use finite equivalent scenarios when appropriate, independently assess semantic reuse gap and technical feasibility before any proposed new engine; new engine requires scoped PO approval. Count is inventory not quota.

## 3. Per-page design

### N03.00 — Overview

Preserve existing opening: ordered two boxes of pens, confirmation shows two and history one. Keep four original objectives and actual lesson navigation. **N03-REF-01 — Module Learning Map (static):** after scenario, before detailed outline; “Bạn đặt hàng” → four linked cards: .01 Ứng dụng đang sử dụng (Desktop/Web/Mobile); .02 Các thành phần (Frontend/Backend/Database); .03 Luồng xử lý (đầu vào → quy tắc → kết quả); .04 Tích hợp (kho, thanh toán, vận chuyển, thông báo). Label learning map, not mandated architecture/process order. Replace duplicate list copy; preserve transition from N01/N02 to N04. No interactive.

### N03.01 — Phần mềm và ứng dụng (software-applications, v2, 7 min)

Retain full distinction between system/application software, actual stocktake camera permission example, same product desktop/web/mobile, possible shared data but different platform requirements, local vs remote processing independent of installed/web, hybrid PWA and conditional offline ability. Compare M07 by camera/manual/file. Keep important controlled test: two distinct equivalent unsent slips, same M07/quantity/account/environment, record device/version/permission; first send may lock or mark Sent; do not reuse the same already-sent slip or assume difference is defect. Opening cached slip vs sending new slip are separate observations. Preserve references and table details about version, old tab, permissions, network.

**N03-REF-02 — System vs Application Software (static):** user → application software (inventory, shopping, document) → system software (OS, permissions/device management) → hardware (camera, CPU, storage); diagram shows abstraction/responsibility in example, not every software interaction. Caption: allowing camera does not create inventory slip. Leverage N01, no repeat hardware explanation.

**N03-REF-03 — One Product, Multiple Platforms (static):** desktop (import code from local file), web (manual code input), mobile (camera with permission) all point to possible shared list M07. Responsive cards, arrows to shared data; show local actions separately from actions that may need network (shared list/send). Small comparison table includes opening, version/update behavior (old browser tab/install version), permission and compatibility; don't imply every implementation has centralized data or supports identical features. Keep PWA short gloss; make explicit installed ≠ offline and web ≠ always online. No interactive. Natural wording: “Phân biệt những thao tác được xử lý ngay trên thiết bị với những thao tác cần trao đổi dữ liệu từ xa.” Avoid network-only assumption for all systems.

### N03.02 — Các thành phần của ứng dụng (application-components, v2, 8 min)

Main store example M07, P02 booking as transfer after model. Teach roles Frontend, Backend, Database; Business Logic is rule/responsibility not physical fourth component; client-side/server-side placement separate from responsibility/host count. Keep local-only converter as counterexample, and early “Thiếu giờ bắt đầu” may arise locally or from remote result on leaving field; timing alone cannot identify execution location. Use confirmed test documentation or evidence from same exchange. Keep P02 9:00 two accounts, expected reject and no new booking after recheck; duplicate schedule despite rejection observation not Database root cause; disabled button alone doesn't prove enforcement at every legitimate input path.

**N03-REF-04 — Application Responsibility Map (static, refine existing order-responsibility.svg):** Frontend receives M07 quantity 2 and shows result; Backend reads price 40,000 VND and stock 3, checks shared rules and calculates 80,000; Database provides stock/price and stores order; directional arrows request/response/read/write separately. In independent stock 1 case reject without new order. Show Business Logic as rule annotations that may also be applied elsewhere; frontend may check empty field itself but shared decision requires sufficient current information. Keep distinction read vs write, no required remote server/database/machine count. Reduce duplicated order prose; N03.02 explains who does what; .03 explains order of stages and evidence.

**N03-REF-05 — Application Component Explorer (conditional, lowest priority):** after static map; reuse artifact-inspector only if meaningful interaction. Select Frontend / Backend / Database; show role, concrete artifact/observation (form M07 qty 2; processing stock/rule/total; stored data/record), and what evidence can/cannot tell tester (confirmation ≠ saved; message alone ≠ Backend cause; incorrect display ≠ wrong stored data). Prefer active selection of relevant evidence in the given synthetic scenario first, then contextual feedback; don't just hide dictionary definitions behind clicks. Static equivalent full facts; choose static-only if no distinct learning value. No new engine for mere tabs.

### N03.03 — Luồng xử lý trong ứng dụng (application-flow, v1, 8 min)

Keep original M07 input qty 2, unit price 40,000; total qty × price, no fee/discount; integer-positive validation distinct from adequate stock Business Logic. Independent accepted case no DH-031 initially, stock 3, create exactly one DH-031 total 80,000 and consistent reopen; rejected case stock 1, no new order. Products may split reservation and creation/change status/order of steps; use actual requirement, never generalize.

**N03-REF-06 — Application Flow (static):** annotated Input → Validation → Business Logic → State Change → Output; under separate tester lane, Verification → view same order after refresh. Show rejection branches at invalid input and insufficient stock with no new order, not falsely executed downstream steps; no claim all systems require this sequence. Explicitly distinguish Verification as learner/testing activity, not internal application step.

**N03-REF-07 — Order Processing Simulator (priority conditional interactive):** after static worked example, before discrepancy case. Use step-flow or registered scenario-choice/range pattern where semantic equivalence proven; no generic engine proliferation. Controls synthetic quantity (finite choices including 0, 1, 2, decimal 1.5 or localized 1,5; optional other bounded values only if safe/approved), stock 0–5 (default 3), default qty 2. Action Đặt hàng computes isolated result from fresh fixture, not persistent real order. Display stages actual evaluated: invalid quantity stops before stock check; valid positive integer and insufficient stock stops before state change; accepted creates one simulated DH-031 qty × 40,000. Rejected output explanation explicitly “Không tạo đơn mới”, downstream skipped not passed; input changes clear stale result, reset defaults, finite config validation, no negative/decimal accepted or unsafe amount. Illustrative cases:

| Quantity | Stock | Validation | Business rule | State/output |
| --- | --- | --- | --- | --- |
| 2 | 3 | valid | sufficient | one DH-031, 80,000 VND |
| 2 | 1 | valid | insufficient | no new order; insufficient stock |
| 0 | 3 | invalid | not evaluated | no new order; invalid quantity |
| 1.5 | 3 | invalid | not evaluated | no new order; invalid quantity |

All admitted combinations derived from same rule; test critical boundaries equal stock, zero stock, invalid config, reset/repeated runs, keyboard, fallback static table and print. Do not teach new test-design techniques. If existing engine only supports fixed scenario choice, use independently reviewed equivalent cases and same distinct stages; disclose deviation if material.

**N03-REF-08 — Same order, two screens (static worked example):** actual source values confirmation 10:15 DH-031 qty2 80,000 vs refreshed history 10:16 same ID qty1 40,000. Two realistic annotated UI cards/views, matched ID and times, highlight mismatching values with text not just color. Clearly distinct from REF-07 successful expected model; discrepancy is observation of synthetic case, not predicted result or proof DB defect. Same object/environment, expected vs actual; keep original exercise write two sentences before seeing model, use existing disclosure pattern with answer behind learner action where appropriate; no score/save. Example answer includes same ID and discrepancy, next open detail existing order rather than pressing create again. Retain original risk repeated create may create extra object; no new QP/PP changes.

### N03.04 — Tích hợp và phụ thuộc giữa các hệ thống (system-integration, v1, 8 min)

Preserve difference integration/ dependency; internal vs external roles; received vs completed vs user read; status/time independent; product rules may differ. Keep order/stock internal, payment/delivery partners, notification receiver as original example. Payment successful without delivery code doesn't establish refund or cancellation; missing email doesn't prove payment failed. Use permitted status UI, no direct payment access.

**N03-REF-09 — System Integration Map (static, refine existing order-dependencies.svg):** order receives request → sends ID/quantity to internal inventory → only if stock held request payment partner → only on successful payment order system confirms → delivery request and notification independently branch. Explicit return/condition labels; distinguish boundary between internal system and partner; display status for each and independent completion timing. Notification external/internal as example, not universal. No invented universal ordering, compensation/refund rules or architecture.

**N03-REF-10 — Integration Timeline (priority conditional interactive):** existing DH-047 requirement confirm within 2 min after successful payment; 10:00 processing/no countdown, 10:01 payment success/start, 10:02 still within window (illustrative intermediate), 10:03 deadline boundary (label “Hạn xác nhận”; evaluate exact deadline by rule/observed granularity, never claim definite late merely at equality), 10:04 still waiting = observed past 10:03. Default 10:00, finite minute step 0–4, simulated timeline independent of clock; payment processing at 0, success from 1; order stays pending in representative trace. Show separate status, start and deadline, remaining/elapsed or overdue contextual feedback, reset, no inference about root cause. If no timing requirement, elapsed observation alone does not establish overdue; cover in static text. Keep existing static 10:00/01/04 table plus deadline annotation before interactive and readable no-JS/print. Reuse step-flow/range-simulator/finite scenarios; any new engine requires documented feasibility gap and scoped approval. Test all five points, reset, invalid config, keyboard/fallback.

## 4. Vocabulary and Summary/PDF

Reconcile canonical existing Vocabulary; proposed glosses below, not new standalone glossary or forced English everywhere. Use natural context; retain idiomatic Vietnamese and consistent existing case/acronym rules.

| Term | Proposed learner-friendly gloss |
| --- | --- |
| System Software | Phần mềm hỗ trợ vận hành thiết bị và ứng dụng |
| Application Software | Phần mềm phục vụ công việc người dùng |
| Desktop Application | Ứng dụng chạy trên máy tính |
| Web Application | Ứng dụng sử dụng qua trình duyệt |
| Mobile Application | Ứng dụng trên thiết bị di động |
| Progressive Web App (PWA) | Ứng dụng web có thể mang một số đặc điểm của ứng dụng cài đặt |
| Frontend | Phần tương tác và trình bày cho người dùng |
| Backend | Phần xử lý yêu cầu phía sau giao diện |
| Database | Cơ sở dữ liệu, lưu và cung cấp lại dữ liệu |
| Business Logic | Quy tắc quyết định cách hệ thống xử lý nghiệp vụ |
| Client-side | Xử lý trên phía thiết bị người dùng |
| Server-side | Xử lý phía máy chủ/dịch vụ |
| Input Validation | Kiểm tra dữ liệu đầu vào có hợp lệ không |
| Application Flow | Luồng xử lý trong ứng dụng |
| Integration | Sự phối hợp giữa các thành phần hoặc hệ thống |
| Dependency | Sự phụ thuộc vào dữ liệu hoặc kết quả của phần khác |

Illustrative revisions (not forced literal strings): “Hệ điều hành và ứng dụng lo những việc gì?” → “Hệ điều hành và ứng dụng có vai trò gì?”; “Nơi xử lý đọc từ dữ liệu chung” → “Backend lấy thông tin sản phẩm từ dữ liệu dùng chung” where known; “Các vai trò dùng để hiểu trách nhiệm, không để đếm máy chủ” → “Frontend, Backend và Database được phân biệt theo trách nhiệm, không phải số lượng máy chủ”; “Số 2 đúng dạng nhưng không đủ hàng” → “Số lượng đặt hàng hợp lệ, nhưng kho không còn đủ sản phẩm”; “Ca đối chiếu: hai màn hình cho cùng mã đơn” → “Đối chiếu cùng một đơn hàng trên hai màn hình”; “Ghi trạng thái thực thấy theo cùng mã đối tượng” → “Dùng cùng mã đơn để đối chiếu trạng thái giữa các hệ thống.” Preserve precise qualifications where needed, not mechanical word replacement.

Four standalone summaries must retain all existing source-accepted core facts, example conditions, dates/values and references, consistent glossary and static equivalents where relevant; no references to an inaccessible interactive. Independent review and four actual downloaded PDFs, Vietnamese glyphs, selectable text, tables, diagrams, margins/page breaks; no arbitrary page quota.

## 5. Scoped delivery and acceptance

Inventory seven static visual groups REF01/02/03/04/06/08/09; up to three proposed interactions REF05/07/10. Priority 07 then 10 then 05; conditional reuse/alternative by reviewed pedagogical equivalence; no mandatory number of engines or assets. N03 original figures are improved, not erased without equivalent content.

Use existing scoped refinement routes from N02:
- RF-01 actual exact source/research/handoff, independent baseline render/PDF, protected QP/PP identities, current registry/contracts, accepted N01/N02 reuse/lessons, no research redo.
- RF-02 storyboard/placement, content cuts, risk-tiered grouped design review and independent technical feasibility as applicable before implementation.
- RF-03 author natural prose/summary, static and interactive payload; independent scoped CP04/05/06 and exact review; use existing independent gates, no added gate or duplicate pipeline.
- RF-04 visual/component implementation, isolated writers/tests; review responsive labels, actual layout, contrast, captions. Reconcile scoped central Vocabulary.
- RF-05 independent CP08 expert with answer-hidden probes; actual sanitized learner bundle via OPT-03; disclose contamination/runtime limitations, actual NOT_RUN/NOT_VERIFIED if unsupported; no inferred score; preserve locked probes and exact source binding.
- RF-06 independent CP09 exact candidate browser/unit/CI/fallback/print/PDF, read-only QP/PP compatibility and source identity. Follow actual CP-QG07/08 receipt discovery & binding; ensure active task record is discoverable in exact PR diff, not identical to base when mandatory receipt discovery requires a changed record. No modifying guard/CI or fabricated review binding. Preserve exact candidate evidence and revalidate affected gates only.
- RF-07 final single scoped PR to dev, exact Preview Pack, execution report, independent AR08/ER/audit and PO acceptance; no auto merge/publish.

Core answer-hidden probes (reserve answer keys separately from learner bundle): classify installed vs web and offline based on feature; design fair comparison for same platform action without reused sent state; distinguish responsibility from placement and early form validation evidence; separate invalid quantity from insufficient stock; compare DH-031 same ID and choose a non-creating next action; explain independent integration status and DH-047 deadline with/without defined requirement. Also transfer to P02 and local-only application; use existing source evidence, no new learning outcome. Do not reveal keys to learners before response.

Evidence for every page: baseline & candidate source SHA; comparable Vietnamese visible words with method excluding metadata/code; old/new estimatedMinutes separately, no quota or assumed duration; location of prose replaced/preserved outcomes; exact full before/after screenshots plus focus uncropped figure + caption at 320/390, 768 and 1440, light/dark, all applicable visual/interactive states, keyboard/focus/reset/error, no-JS and print. Verify actual figures, meaningful scale/readable tables and page overflow separately; route/locale/fallback contract; four actual PDFs; source compatibility and exact CI. Preview pack follows MP-02/03 access rules; no public private URLs. LANG/EDU-02/06/10 actual connected prose, semantic precision, gloss/case/Takeaways/captions and local caveats; preserve clear stylistic alternatives, no new sentence count/hard gate. Follow QL hard gates and bounded rounds, no fabricated PASS. Mít orchestrates actual independent children; no substantive solo work.

## 6. Admission and sequencing

Separate active execution record and canonical queue row must pin this exact brief and review revision, current CP policy, dependency evidence and exclusive owner. N02 is already merged but post-merge verification is ongoing; N03 is approved for the existing intake queue, not simultaneous new implementation. Wait for actual N02 terminal reconciliation, applicable exact CI and current worker/claim availability before N03 claim. No schedule change, duplicate dot, synthetic dispatch, new tasks or ATC opt-in. Final product PR remains for PO review/merge.
