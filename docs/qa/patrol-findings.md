# QA-PATROL — Unified Findings Register v2.0

Canonical operational register on qa/patrol. PO-approved 2026-12-17 ICT. Read current [finding management](./finding-management-standard.md) and [evidence](./finding-evidence-standard.md). BUG (QA-0001–) and CR (CR-0001–), one Mít writer. This is evidence and proposals, not task admission. Architecture register on dev remains separate. Historical Bug IDs and original text are preserved below; new metadata is initial triage only, not a fresh retest. Latest deployed behavior for legacy entries is unverified at migration. No CRs have been fabricated or seeded.

## Existing findings — migrated from legacy Bug Register

### QA-0001 — Nhãn bật hiển thị mật khẩu vẫn là tiếng Việt trên trang tiếng Anh
- Type: BUG. Status: CLOSED ([CD-0001](https://github.com/dnk22/tester-roadmap/blob/dev/docs/workflows/development/implementation-status.md#queue), `fix/cd-0001-auth-password-label`, [PR #49](https://github.com/dnk22/tester-roadmap/pull/49), candidate `22ff3c437125acc431e1b5cf20747afa65820582`). Confidence: fixed behavior observed on Hosted DEV; explicitly accepted for closure by PO, not independently verified.
- Verification (17/12/2026, 17:20 ICT): both EN routes returned HTTP 200 with `lang=en`; all three initial visibility toggle `aria-label` values were “Hiện mật khẩu” (HTML evidence; no form data entered).
- Category: LOCALIZATION / ACCESSIBILITY; Priority: P3 (limited labels; functionality works). Screen: FT-05-01, FT-05-02.
- Found: 15/12/2026, khoảng 00:16–00:18 ICT; Hosted DEV `af9509426bb1c428dfa1802a824f418ce7bf0fbe`, deployment `dpl_FBK6XimBF4kbwtU8sf4WgMJ5rvtz`.
- Area / URL: [Đăng nhập EN](https://tester-lab-dev.vercel.app/en/login/) và [Đăng ký EN](https://tester-lab-dev.vercel.app/en/register/).
- Environment: Chromium desktop 1363 × 936, locale EN (`lang=en`), giao diện tối, Guest; không cần nhập dữ liệu.
- Severity: Low.
- Steps to reproduce:
  1. Chuyển sang English từ menu tài khoản và mở Sign in.
  2. Dùng bàn phím hoặc trình đọc màn hình để đến công tắc hiển thị mật khẩu, đọc tên được công bố.
  3. Mở Sign up và kiểm tra công tắc ở Password lẫn Confirm password.
- Expected result: Tên được công bố bằng tiếng Anh, giống phần còn lại của form EN.
- Actual result: Công tắc trên Sign in và hai công tắc trên Sign up đều có tên tiếng Việt “Hiện mật khẩu”.
- Reproduction: 2/2 tuyến EN được thử.
- Evidence: Cây trợ năng của Chromium: `checkbox Description: Hiện mật khẩu, Value: 0`; các tiêu đề xung quanh là “Sign in to continue learning” và “Create your TesterLab account”.
- Retest (16/12/2026, 04:13–04:15 ICT): Hosted DEV `baed5084deff697858939bb7483d845d900caaf0`, deployment `dpl_G7UwGSFKgAey75gn67745yPCNce3`; Chrome desktop 1363 × 936, EN, sáng, Guest. Cả 3/3 công tắc trên hai tuyến bắt đầu với tên “Hiện mật khẩu” ngay cả sau khi form dùng được. Khi bật rồi tắt, đúng công tắc vừa thao tác lần lượt đổi thành “Hide password” và “Show password”; Confirm password vẫn tiếng Việt nếu chỉ thao tác ở Password. Tải lại 2/2 tuyến đưa tên về “Hiện mật khẩu” dù tài liệu vẫn `lang=en`. Chức năng hiện/ẩn mật khẩu hoạt động; không nhập thông tin.
- Source integration reconciliation (2026-12-17 ICT): [PR #49](https://github.com/dnk22/tester-roadmap/pull/49) merged by dnk22 at 17:49:23 ICT into dev, merge SHA `ea007714dad44ccfc011e350b08c0c62838a7dd8`, exact candidate `22ff3c437125acc431e1b5cf20747afa65820582`; premerge Website and Database CI PASS as recorded in CD-0001. Postmerge CI not fully verified PASS at reconciliation. No actual deployed fix retest yet. Retest FT-05-01/02 on compatible READY DEV containing fix: VI/EN login/register, initial and toggled accessible labels, hydration/reload, sibling isolation; preserve prior observation. Not VERIFIED/CLOSED.
- Retest (18/12/2026, 10:02 ICT): Hosted DEV READY `dpl_9biXbgScyuMQKRPXsJkoC22cPzch` at `685d5589553732e151f03c3fba905ce2ae039700`, containing PR #49 merge `ea007714dad44ccfc011e350b08c0c62838a7dd8`. Four VI/EN login/register routes: server HTML 6/6 initial localized names and disabled controls; actual Chrome 1363 × 936 Guest 6/6 hydrated labels, 12/12 keyboard transitions and 6/6 reset after reload, no sibling changes on register. No original repro. No credentials or submits; JS-off browser context and independent non-author closure not verified in this run. Keep AWAITING_RETEST; do not mark VERIFIED/CLOSED yet.
- Closure (2026-12-19, 18:02 ICT): PO explicitly directed to close QA-0001 after [the 18:00 Hosted DEV retest](https://github.com/dnk22/tester-roadmap/blob/d60ddba528ca91fd7cd6a8ef6987a24c33b9de8a/docs/qa/patrol-coverage.md#coverage-updates). Hosted DEV `7616115de1d22a9314855b394b59186469661b11`, Chrome desktop Guest VI/EN: 6/6 localized initial and post-reload labels, first toggle on each of four routes switched both ways via Space, and register siblings stayed unchanged. Original symptom not reproduced. Closed by explicit PO acceptance for this finding only; no independent non-author retest, mobile, screen-reader or auth-submit claim. Do not carry this closure exception to other findings.

### QA-0002 — Hộp tìm kiếm tiếng Việt thông báo kết quả bằng tiếng Anh
- Type: BUG. Status: CLOSED (independent deployed retest verified). Confidence: deployed desktop Guest VI/EN acceptance passed.
- Category: LOCALIZATION / UX; Priority: P3 (search works; language consistency). Screen: FT-01-03.
- Found: 15/12/2026, khoảng 00:19 ICT; Hosted DEV `af9509426bb1c428dfa1802a824f418ce7bf0fbe`, deployment `dpl_FBK6XimBF4kbwtU8sf4WgMJ5rvtz`.
- Area / URL: [Trang chủ VI](https://tester-lab-dev.vercel.app/) và [bài CPU, RAM và bộ nhớ lưu trữ](https://tester-lab-dev.vercel.app/learn/newbie/computer-os/cpu-ram-storage/).
- Environment: Chromium desktop 1363 × 936, locale VI (`lang=vi`), giao diện tối, Guest.
- Severity: Low.
- Steps to reproduce:
  1. Từ trang chủ tiếng Việt, mở Tìm kiếm và nhập `CPU`.
  2. Chờ kết quả, kiểm tra thông báo số kết quả và nhãn điều khiển trong hộp tìm kiếm.
  3. Mở bài CPU từ kết quả và lặp lại truy vấn tại bài học.
- Expected result: Thông báo số kết quả và tên các điều khiển cùng ngôn ngữ với trang tiếng Việt.
- Actual result: Kết quả được trả về, nhưng cửa sổ công bố “Search this site”, nút “Clear” và dòng “5 results for CPU” bằng tiếng Anh.
- Reproduction: 2/2 trang VI được thử, cùng truy vấn.
- Evidence: Cây trợ năng của Chromium trên hai trang đều có các chuỗi nêu trên; ngôn ngữ tài liệu được kiểm tra là `vi`.

- Additional observation (2026-12-20 QA-PATROL 06:00 ICT): Hosted DEV READY `74ea73948ab497c43218e6327618b95c69e903bd` (`dpl_3TJ8ZKSbdszXvRp8qo36oGMsNFWx`), Chrome desktop 1363 × 936, Guest, page `lang=vi`. On VI Home, Ctrl+K and `máy tính` yielded “Search this site”, “Clear” and “20 results for máy tính” in the accessibility tree; `HTTP` yielded “No results for HTTP”. The scope here is language only, not whether Draft items should appear. The published lesson opened via Tab + Enter. Existing localization issue reproduced on this deployment; stays OPEN. No screen-reader speech or mobile test.

- Corrective backlink: [CD-0002](https://github.com/dnk22/tester-roadmap/blob/9042ebe8ce16b14b444f29b36fc199aa03b836fe/docs/workflows/development/tasks/active/CD-0002.md) claimed under CD-L1 for Vietnamese search messages only; source branch `fix/cd-0002-search-localization`. Remains OPEN: no fix, integration or deployed retest asserted.
- Integration (2026-12-20, 10:42 ICT): [PR #72](https://github.com/dnk22/tester-roadmap/pull/72) merged by repository owner; [CD-0002 verified source record](https://github.com/dnk22/tester-roadmap/blob/8e970a812ab43de26ae82f9c1328a260cb0ee6a7/docs/workflows/development/tasks/active/CD-0002.md), merge `57aa0b87f3ba0dbbca5a355b2f55bda8fa47037d`, both exact post-merge CI passed. Hosted DEV alias READY on `dpl_2qLgTp9grnBbGJY8ynem3J7zmE9R` at that SHA during intake; no behavioral retest in this intake. Independent non-author Guest VI/EN search retest on a compatible deployment is required: check dialog accessible name, Clear, results and empty state, Tab/Enter selection and Escape focus restoration. Check representative mobile/dark when available. Do not close from source merge or CI alone.

- Independent verification and closure (2026-12-20 QA-PATROL 18:00 ICT): Hosted DEV READY `dpl_nj5YiRwQKCNndQSU2QuM856BA6uW` at `763862eb6cd89273dbba05b0c45e2a44eb4d9e67`, carrying [PR #72](https://github.com/dnk22/tester-roadmap/pull/72); alias reconfirmed after the test. Independent non-author Guest Chrome 1363 × 936, light. On VI, AX group “Tìm trên trang web”, “Xóa tìm kiếm”, “20 kết quả cho máy tính” and “Không có kết quả cho qxzvjkwptn”; Tab twice reached “Máy tính, phần cứng và phần mềm”, Enter opened the expected lesson. On EN, AX group “Search this site”, “Clear”, “2 results for Lessons” and “No results for qxzvjkwptn”. Escape restored Search button focus after button-opened search in both locales. Mobile, dark and actual screen-reader speech NOT_RUN. No original repro in tested scope; close under QA-R34/CD standing policy. See [coverage](patrol-coverage.md#coverage-updates).

### QA-0003 — Quiz và Thực hành báo chưa sẵn sàng trong lúc đang tải
- Type: BUG. Status: OPEN (historical observation; latest deployment retest required). Confidence: confirmed on recorded historical deployment, current state unknown.
- Category: RELIABILITY / UX / UI; Priority: P2 (misleading initial state across learning, quiz and practice). Screen: FT-03-01, FT-03-02, FT-03-03, FT-04-01.
- Found: 15/12/2026, khoảng 02:14–02:17 ICT; Hosted DEV `af9509426bb1c428dfa1802a824f418ce7bf0fbe`, deployment `dpl_FBK6XimBF4kbwtU8sf4WgMJ5rvtz`.
- Area / URL: [Quiz chương N01](https://tester-lab-dev.vercel.app/learn/newbie/computer-os/quiz/), [Ôn tập lọc theo N01](https://tester-lab-dev.vercel.app/quizzes/?domain=newbie&module=newbie-n01) và [Quan sát hệ thống trước khi kết luận](https://tester-lab-dev.vercel.app/practice/n01-system-observation/).
- Environment: Chromium desktop (chiều rộng nội dung 1348 px × chiều cao 936 px), giao diện tiếng Việt, Guest, kết nối mạng bình thường.
- Severity: Low.
- Steps to reproduce:
  1. Mở lần lượt từng đường dẫn trong một lượt điều hướng mới.
  2. Quan sát thông báo ngay khi nội dung chính xuất hiện, trước khi các nút thao tác dùng được.
  3. Chờ trang tải xong mà không tải lại hoặc thay đổi bộ lọc.
- Expected result: Trong lúc chờ, giao diện không báo câu hỏi hay bài thực hành chưa sẵn sàng khi chưa xác định được trạng thái.
- Actual result: Hai trang Quiz thoáng báo “Câu hỏi cho phần này chưa có sẵn.”; trang Thực hành báo “Không gian thực hành chưa sẵn sàng.”. Không cần can thiệp, thông báo tự biến mất; Quiz có thể bắt đầu, bộ lọc N01 báo 72 câu và bài thực hành hiển thị các ô quan sát.
- Reproduction: 2/2 lượt điều hướng kiểm tra lại trên mỗi tuyến.
- Evidence: Hai bản chụp cây trợ năng trước và sau khi tải của từng tuyến xác nhận nội dung thông báo và trạng thái nút; đã nộp Quiz chương và lưu được ghi chú mẫu trên cùng deployment.

- Retest (15/12/2026, phiên QA 20:08 ICT): Hosted DEV `5866be22b4d3359eecc00aba8d83999a0642dffa`, deployment `dpl_Fp8icnaZvGXacAvGdhDPWwVkcFjm`. Cùng hiện tượng nay được xác nhận trong Quiz nhúng cuối [Bài 1: Máy tính, phần cứng và phần mềm](https://tester-lab-dev.vercel.app/learn/newbie/computer-os/computers-hardware-software/), Chrome desktop 1363 × 936, VI, Guest.
- Tái hiện 2/2: dùng mục lục đến mục “4. Data (Dữ liệu)” rồi tải lại. Dưới “Kiểm tra kiến thức” thoáng hiện “Câu hỏi cho phần này chưa có sẵn.” trong DOM; sau đó thông báo tự mất và nút “Bắt đầu kiểm tra” xuất hiện, khả dụng mà không cần tải lại lần nữa. Quan sát DOM trước/sau, không đo thời lượng hiển thị chính xác và không nộp Quiz.

- Retest (2026-12-20 QA-PATROL 21:54 ICT (manual)): Hosted DEV `d57906bf008d6f7743eb68820a2a8bef2fe3fd7c`, Chrome desktop 1363 × 936, Guest. Không thấy các thông báo ‘chưa sẵn sàng’ cũ qua 4 tuyến gốc (ít nhất hai lượt lấy trạng thái mỗi tuyến): Quiz nhúng Bài 1, Quiz chương N01, Ôn tập lọc N01 (78 câu), Practice. Bắt được trạng thái tải đúng ở Bài 1/Quiz chương, gồm reload tại neo Data. Snapshot có thể bỏ sót flash rất ngắn; chưa đủ để đóng cả bốn luồng. QA-0005 là wording khác, vẫn tái hiện.

- Retest (2026-12-23 QA-PATROL 00:00 ICT): Hosted DEV READY `dpl_7y9JWTTehF7GhRDeMsew1dsVbCP8`, exact `7fdc389416757d833d327199005339f987c22cae`; independent AR-07 Cloud Chrome desktop 1363×936, light VI Guest. Four original routes sampled pending→ready: N01 embedded (reload at Data TOC anchor), N01 chapter, N01 scoped Quiz setup (78 available, Start enabled), N01 Practice. No historic unavailable copy observed. Snapshot sampling cannot exclude a shorter flash; forced slow network NOT_RUN. Retain OPEN, no new ID. [Execution evidence](patrol-coverage.md#execution-report--qap-20261223-0000-r0).

### QA-0004 — Guest không thể bắt đầu Quiz khi nội dung báo chưa đồng bộ
- Type: BUG. Status: OPEN (historical observation; latest deployment retest required). Confidence: confirmed on recorded historical deployment, current state unknown.
- Category: FUNCTIONAL / RELIABILITY; Priority: P1 (historically blocked all tested quiz start flows). Screen: FT-03-01, FT-03-02, FT-03-03.
- Found: 16/12/2026, 02:08–02:10 ICT; Hosted DEV `baed5084deff697858939bb7483d845d900caaf0`, deployment `dpl_G7UwGSFKgAey75gn67745yPCNce3`.
- Area / URL: [Quiz nhúng Bài 1](https://tester-lab-dev.vercel.app/learn/newbie/computer-os/computers-hardware-software/), [Quiz chương N01](https://tester-lab-dev.vercel.app/learn/newbie/computer-os/quiz/) và [Ôn tập](https://tester-lab-dev.vercel.app/quizzes/).
- Environment: Chrome desktop 1363 × 936, Guest, VI, giao diện sáng/tối.
- Severity: High (chặn bắt đầu cả ba luồng đã thử trên DEV).
- Steps to reproduce:
  1. Mở Bài 1, cuộn đến “Kiểm tra kiến thức” và chọn “Bắt đầu kiểm tra”.
  2. Mở Quiz chương N01, chọn “Bắt đầu kiểm tra”.
  3. Mở Ôn tập, để phạm vi “Tất cả” và chế độ “Ngẫu nhiên”, rồi chờ trang kiểm tra số câu. Khi nút bắt đầu không khả dụng, chọn “Đọc lại”.
- Expected result: Với nội dung đã phát hành, Guest có thể bắt đầu và thấy câu hỏi đầu tiên.
- Actual result: Cả ba luồng báo “Nội dung chưa đồng bộ. Chưa thể bắt đầu.”; không vào được câu đầu. Ôn tập hiển thị số câu “—” và vô hiệu hóa “Bắt đầu ôn tập”. Khác QA-0003, trạng thái này không tự hết trong các lượt thử.
- Reproduction: 2/2 trên mỗi luồng, kể cả sau tải lại hoặc chọn “Đọc lại”.
- Evidence: Thông báo và trạng thái nút quan sát trực tiếp trong Chrome; không kiểm thử tài khoản đăng nhập hoặc thiết bị di động.

- Retest (2026-12-20 QA-PATROL 21:54 ICT (manual)): Hosted DEV `d57906bf008d6f7743eb68820a2a8bef2fe3fd7c`, Chrome desktop 1363 × 936, Guest. Không tái hiện 3/3: Guest bắt đầu thành công Quiz nhúng Bài 1 (1/5), Quiz chương N01 (1/10) và Ôn tập mọi phạm vi + Ngẫu nhiên (1/10; 378 câu khả dụng). Không cần Đọc lại, không trả lời/nộp bài, không có kiểm thử Account/mobile. Có thể đề xuất đóng theo phạm vi gốc; giữ trạng thái hiện tại trong lượt retest này.

- Retest (2026-12-23 QA-PATROL 00:00 ICT): Hosted DEV READY `dpl_7y9JWTTehF7GhRDeMsew1dsVbCP8`, exact `7fdc389416757d833d327199005339f987c22cae`, independent AR-07 Cloud Chrome 1363×936 light VI Guest. Original failure not reproduced 3/3: N01 embedded 1/5 (00:08:28), chapter 1/10 (00:08:36), all scope Random 457 available then workspace 1/10 (00:08:57, 00:09:10). No historic sync error, retry unnecessary, no answer or quiz submission. Retain historical OPEN; no linked integrated corrective acceptance or explicit closure. Account/mobile NOT_RUN. [Execution evidence](patrol-coverage.md#execution-report--qap-20261223-0000-r0).

### QA-0005 — Bài thực hành báo đang xác minh số câu hỏi khi tải
- Type: BUG. Status: AWAITING_RETEST. Confidence: exact source merge verified; fixed Hosted DEV behavior NOT_RUN.
- Category: UX / LOCALIZATION; Priority: P3 (misleading transient wording; exercise remains usable). Screen: FT-04-01, FT-04-02.
- Found: 16/12/2026, 08:12–08:14 ICT; Hosted DEV `baed5084deff697858939bb7483d845d900caaf0`, deployment `dpl_G7UwGSFKgAey75gn67745yPCNce3`.
- Area / URL: [Quan sát hệ thống trước khi kết luận](https://tester-lab-dev.vercel.app/practice/n01-system-observation/).
- Environment: Chrome desktop 1363 × 936, VI, sáng, Guest.
- Severity: Low.
- Steps to reproduce: Mở bài thực hành và tải lại, quan sát trạng thái trong “Không gian thực hành” trước khi phiếu hiện ra. Nếu đã lưu một lượt, có thể thử thêm “Lịch sử thực hành” → “Xem kết quả”.
- Expected result: Nếu cần hiển thị trạng thái chờ, thông báo mô tả việc tải bài hoặc kết quả thực hành, không đề cập đến đếm câu hỏi.
- Actual result: Cây trợ năng thoáng hiển thị “Đang xác minh số câu hỏi…”. Thông báo tự mất, sau đó hiện phiếu quan sát hoặc kết quả 9/9 mục hợp lệ. Bài thực hành không có câu hỏi trắc nghiệm và việc hoàn thành vẫn dùng được.
- Reproduction: 4/4 lần tải lại, 1/2 lần quan sát khi mở kết quả từ lịch sử.
- Evidence: Chuỗi trên được quan sát với vai trò `status` trong cây trợ năng Chrome. Không đo thời lượng hiển thị.

- Retest (2026-12-20 QA-PATROL 21:54 ICT (manual)): Hosted DEV `d57906bf008d6f7743eb68820a2a8bef2fe3fd7c`, Chrome desktop 1363 × 936, Guest. Tái hiện 2 lần mở Practice VI (sáng và tối): role=status ‘Đang xác minh số câu hỏi…’ trước khi Phiếu quan sát 0/9 dùng được. Ba snapshot reload đã ở trạng thái dùng được. Lịch sử Guest trống; ca mở kết quả lịch sử NOT_RUN, không tạo dữ liệu Hosted DEV.

- Corrective backlink: [CD-0004](https://github.com/dnk22/tester-roadmap/blob/dcd4b748ecf81dd352439125b8f18b911a9c9685/docs/workflows/development/tasks/active/CD-0004.md), scope Practice loading copy only. Keep OPEN until deployed retest.

- [PR #82](https://github.com/dnk22/tester-roadmap/pull/82) merged into dev at `05a1796ff3e273ad12dad73f051332067e241600` by Mít with PO's explicit approval on 2026-12-20 ICT. The Practice workspace/records use localized Practice-specific copy. Hosted DEV alias remained on #81 `4ea28752ceac32ba182ab1b822bf3d9e04c0cbdd`; final `05a1796ff3e273ad12dad73f051332067e241600` GitHub Vercel check is failure with build-rate-limit target, and Vercel has no corresponding deployment. On #81, the old VI count message was still observed before the form reached 0/9; #81 does not contain the QA-0005 fix, so this is not a regression or a retest of #82. Do not retry deployment automatically. Retest cold VI/EN loading and synthetic Guest History detail when the exact fix is READY.


- Retest (2026-12-21, 06:00 ICT): Hosted DEV READY `dpl_8GbEankAPbwottx9mWd3KEdb2D9A` at `ad16b5e522a71422f1c262a7143b794c83178c1d`; all four changed files match the #82 merge. Actual desktop Guest Chrome sampled VI pending “Đang tải dữ liệu thực hành…” on two opens and EN pending “Loading practice data…” on reload, with the workspace then usable. No question-count copy observed. EN Practice History had no confirmed records, so detail pending behavior NOT_RUN; no record created and independent non-author closure not established. Workspace-only sample passed, not full finding acceptance. Keep AWAITING_RETEST.

- Independent deployed retest (2026-12-23 QA-PATROL 00:00 ICT): Hosted DEV READY `dpl_7y9JWTTehF7GhRDeMsew1dsVbCP8`, exact `7fdc389416757d833d327199005339f987c22cae`, checked before/after; #82 merge ancestor, 3 runtime blobs identical. Cloud Chrome 1363×936 light Guest. EN “Loading practice data…” and VI “Đang tải dữ liệu thực hành…” sampled role=status then usable workspace. Exclusive synthetic QA Guest verified empty progress and both histories; exactly one nonpersonal practice via Complete without saving. Same History result opened EN/VI, localized unassessed 9/9. Old quiz count not seen in samples. Detail ready behavior observed, transient History loading status NOT_VERIFIED (bounded waits reached ready; read-only observer unsupported). Remains AWAITING_RETEST, not complete; next gap capture localized pending result status in supported isolated browser. No Account, mobile, direct DB or PROD. [Execution evidence](patrol-coverage.md#execution-report--qap-20261223-0000-r0).

- Independent retest (2026-12-24 QA-PATROL 06:00 ICT): Hosted DEV READY `dpl_BqTkjnD7JV1r2iV48HBGdSWSw6Y2` at `0637ca6d3a52f284ae5e3c75c5ca7a64313bdd55`, #82 ancestor and three runtime blobs identical. AR-07 Cloud Chrome desktop 1363×936, Guest VI/EN light: localized workspace pending→ready, reused one positively identified prior synthetic History record with 9/9 unassessed result and focused heading in both locales, no submission. History detail transient pending still NOT_VERIFIED in both locales; bounded waits reached ready, no supported observer/throttle/runnable local Chromium, and EN negative locator was not exact. Keep AWAITING_RETEST; next retest only with genuinely supported isolated timing/IndexedDB state witness. [Execution evidence](patrol-coverage.md#execution-report--qap-20261224-0600-r1).

### QA-0006 — Escape làm mất tiêu điểm bàn phím khi đóng menu con tài khoản
- Type: BUG. Status: CLOSED (independent deployed regression retest passed). Confidence: original dark desktop Guest keyboard repro verified on Hosted DEV.
- Category: ACCESSIBILITY / UI; Priority: P2 (keyboard focus loss after submenu closes). Screen: FT-01-04.
- Found: 16/12/2026, 10:14–10:16 ICT; Hosted DEV `baed5084deff697858939bb7483d845d900caaf0`, deployment `dpl_G7UwGSFKgAey75gn67745yPCNce3`.
- Area / URL: [Quan sát hệ thống VI](https://tester-lab-dev.vercel.app/practice/n01-system-observation/) và [EN](https://tester-lab-dev.vercel.app/en/practice/n01-system-observation/).
- Environment: Chrome desktop 1363 × 936, Guest, giao diện tối, EN và VI.
- Severity: Low.
- Steps to reproduce: Dùng Enter mở menu Tài khoản. Tab hai lần tới Ngôn ngữ và nhấn Enter. Tab vào lựa chọn đầu tiên và nhấn Escape. Trên tuyến EN có thể thử lại với Theme (Tab ba lần từ nút Tài khoản).
- Expected result: Menu con đóng; tiêu điểm trở lại nút vừa mở menu con.
- Actual result: Menu con đóng, Tài khoản vẫn mở, nhưng tiêu điểm rơi về `BODY` (`AXWebArea`). Không còn viền focus và Enter không mở lại menu; Tab vẫn tiếp tục được.
- Reproduction: Ngôn ngữ EN 2/2 và VI 1/1; Theme EN 1/1.
- Evidence: Tiêu điểm được quan sát trong Chrome; không thử trình đọc màn hình thật hoặc mobile.

- Retest (2026-12-20 QA-PATROL 21:54 ICT (manual)): Hosted DEV `d57906bf008d6f7743eb68820a2a8bef2fe3fd7c`, Chrome desktop 1363 × 936, Guest. Tái hiện 3/3 trên desktop Guest giao diện tối (Ngôn ngữ VI, EN và Theme EN): Escape đóng menu con, Account còn mở, `activeElement` là BODY. [CD-0003](https://github.com/dnk22/tester-roadmap/blob/a134414b057d0f573f00baacf4a36371a0f9d5e8/docs/workflows/development/tasks/active/CD-0003.md) xử lý riêng việc khôi phục focus.

- Independent deployed retest (2026-12-20 QA-PATROL 22:29 ICT (manual)): [PR #81](https://github.com/dnk22/tester-roadmap/pull/81) PO-authorized merge `4ea28752ceac32ba182ab1b822bf3d9e04c0cbdd`; stable DEV was READY on exact `dpl_1NjjjhEmJUozx5M88BfEE9ChGyHN` before and after. Independent non-author tester GPT-6.2 Sol Ultra, Chrome 1363 × 936 desktop, Guest, dark. On VI Ngôn ngữ and EN Language/Theme, opened Account with Enter, reached submenu triggers by keyboard, entered the submenu and confirmed focus on its first option; Escape #1 closed only the submenu and restored its exact trigger; Escape #2 closed Account and restored its exact trigger (3/3, original repro 0/3). EN Theme pointer dismissal by clicking the heading also closed both layers. Mobile, actual screen-reader speech and Account-auth NOT_RUN; no hosted writes. [Exact-candidate Website CI](https://github.com/dnk22/tester-roadmap/actions/runs/50640985832) and [Database CI](https://github.com/dnk22/tester-roadmap/actions/runs/50640985927) PASS. The follow-up #82 changes Practice copy plus its SSR test, not Account.


## New findings

Append only actual verified observations or explicitly qualified NEEDS_VERIFICATION leads using the v2.0 format; preserve earlier entries and link retests. No new observation recorded by this migration.


### QA-0007 — Chữ nội dung bài học thiếu tương phản khi in Dark Mode có nền
- Type: BUG. Status: NEEDS_VERIFICATION (local preview observation from N03 R2; Hosted DEV retest not run). Recorded 2026-12-28 ICT per explicit PO request in N03 review; this metadata-only intake does not admit corrective work or alter the standing single-writer policy.
- Category: ACCESSIBILITY / UI / PRINT. Priority: P3 (optional print configuration, ordinary default/background=false print and standalone Summary PDFs remain usable in the reported checks; wider reach/frequency unknown). Severity: Low, initial.
- Area: Learn / article shared print styling; N03 VI reference route family [N03](https://tester-lab-dev.vercel.app/learn/newbie/software-application-fundamentals/). Exact affected route, viewport, identity class and local preview URL not specified in the cited observation; hosted URL here is a retest target, not tested evidence.
- Evidence: [N03 R2 execution record](https://github.com/dnk22/tester-roadmap/blob/a6bbf8a1bfe2bdea6edfc2062484746625aef8bb/execution/tasks/active/N03-LEARNING-EXPERIENCE-REFINEMENT.md), product candidate `ec04a5d47eb1d5b4fb12af0f770fbb8501bd80e4`, merged by [PR #127](https://github.com/dnk22/tester-roadmap/pull/127) at `a6bbf8a1bfe2bdea6edfc2062484746625aef8bb`. Reported local Chromium Dark Mode, no-JS, printBackground=true body text contrast ~1.57:1; R1 print-media comparison ~1.59:1 with same shared CSS, historical exact opt-in PDF not generated independently. Ordinary background=false and 4 standalone A4 Summary PDFs verified separately. Deployed SHA/ID at observation: unknown/not applicable (local); exact observation time and reproduction count not reported. Confidence: scoped reported evidence; not a new hosted reproduction.
- Expected: Printable lesson body remains readable in light/dark theme with printing backgrounds on/off; no reliance on optional dark screen palette to make printed text legible.
- Retest: On an exact READY DEV build, choose a published lesson, Dark Mode, print preview/Chromium print to PDF with backgrounds enabled; compare default/background=false and Light Mode. Include no-JS and normal JS, desktop and narrow viewport as supported; record route, deployment, settings, contrast samples and actual PDF. Sample a representative second lesson before inferring shared reach.
- Acceptance: No low-contrast body text on printed output in tested combinations; normal screen light/dark and downloadable Summary PDF unchanged. Keep scope separate from QA-0008 (shell overlap). No implementation authorization.


- Independent targeted current-source local retest (2026-12-30 ICT, PO 09:53 corrective intake, not scheduled patrol): exact immutable DEV product at `821f2debd0501935ac828154d73e04abd0d1601f` (same product as merged #141 `1a7f1bf3`), local Chromium, N03 software-applications and N09 source-version-control. Actual 60 PDF comparison contexts incl 20 dark-background-ON outputs: 1,339 reliable body-length samples min7.37:1, N03 introductory paragraph10.61:1. Original dark-background-ON body issue NOT_REPRODUCED in tested settings; no further claim about original Hosted behavior, retain NEEDS_VERIFICATION. Related **different** dark-background-OFF normal text link issue confirmed as QA-0009; no duplicate or closure of QA-0007 from local-only retest.

### QA-0008 — Thanh điều hướng cố định có thể che Takeaways khi in bài học từ mobile đã cuộn
- Type: BUG. Status: IN_PROGRESS (CD-0005 scoped R1; independently reproduced exact current-source local print, Hosted DEV retest not run). Recorded 2026-12-28 ICT per explicit PO request in N03 review; updated 2026-12-30 under PO direct corrective intake; pending authorized corrective link.
- Category: UI / ACCESSIBILITY / PRINT. Priority: P3 (limited print-from-scrolled-mobile condition; ordinary print and Summary PDF remain usable in reported checks; frequency and wider impact unverified). Severity: Low, initial.
- Area: Learn / article print layout and sticky shell; N03 VI reference route family [N03](https://tester-lab-dev.vercel.app/learn/newbie/software-application-fundamentals/). Exact route, viewport, identity and local URL not specified for this specific observation; hosted URL is retest target only.
- Evidence: [N03 R2 execution record](https://github.com/dnk22/tester-roadmap/blob/a6bbf8a1bfe2bdea6edfc2062484746625aef8bb/execution/tasks/active/N03-LEARNING-EXPERIENCE-REFINEMENT.md), product candidate `ec04a5d47eb1d5b4fb12af0f770fbb8501bd80e4`, [PR #127](https://github.com/dnk22/tester-roadmap/pull/127), merge `a6bbf8a1bfe2bdea6edfc2062484746625aef8bb`. Reported local scrolled-mobile print may overlay unchanged Takeaways with sticky shell; assessed as legacy styling, not R2 regression. Exact reproduction count, theme, JS mode and browser for this specific observation not separately specified; deployed SHA/ID unknown/not applicable. Confidence: scoped reported observation, needs independent deployed verification.
- Expected: Printed article includes all Takeaways and authored content unobscured, regardless of scroll position before starting print. Screen sticky navigation remains functional.
- Retest: On exact READY DEV, open representative N03 VI lesson in emulated Chromium mobile 320 and 390 px, scroll near Takeaways, invoke actual print/PDF and inspect output; compare starting at top, light/dark and normal/no-JS where supported. Capture the affected page and viewport, route, deployment and print settings; record actual recurrence and sample another lesson before claiming shared scope. No physical device or Safari claim.
- Acceptance: No sticky header/navigation overlay or clipped Takeaways in print from top or scrolled state at tested widths; ordinary print and downloadable Summary PDF remain readable, no regression to mobile screen navigation. Link QA-0007 as related print scope, not duplicate. No implementation authorization.

- Independent actual local retest 2026-12-30 ICT: exact DEV source `821f2debd0501935ac828154d73e04abd0d1601f` (actual merged product), Chromium emulated 320/390, VI, light/dark, JS/no-JS and printBackground on/off; no Hosted retest or physical device claim. N03 software-applications at390 actual feasible scrollY4129: page4 header+breadcrumb cover Takeaways heading and first bullet, actual heading bbox raster changed 99.64% dark bg-ON /35.43% light bg-OFF vs top; text extraction also differs. N09 source-version-control at390 scroll5337 and 320 noJS scroll5700 reproduced. 18 actual targeted PDFs across9 contexts; 3 target setup assertions NOT_RUN due hydration scroll adjustment, not claimed PASS. Representative top/scrolled actual before evidence observed by independent AR07; no real data or hosted mutation. Acceptance print-only page content including Takeaways and links unobscured, shell navigation does not relocate across print pages, screen sticky navigation and Summary unaffected. Cross-linked related QA-0009; scope correction under existing CD-0005 once admitted; no merge or deployment approval.

- Corrective backlink: [CD-0005 scoped amendment R1](https://github.com/dnk22/tester-roadmap/blob/e069857164a349a1257ebc2be09bcb061c0652d9/execution/tasks/active/CD-0005.md), [Draft PR #144](https://github.com/dnk22/tester-roadmap/pull/144), user direct 09:53 ICT. AR07 final actual local retest 84 PDFs including 24/24 targeted overlay reproductions, earlier three setup failures resolved in bounded retry. Independent actual receipt 12,628 B SHA256 fa5a9e1176fb9b7af2333a238b1baadc28b9944f3b9c0b68810322410cc3c8f1, durable selected proof archive 2,929,817 B SHA256 74815903af9f6a66ecb1d4ab723726d2977527720ac1fd65f07bbbefa843d1a7. Verify actual corrected candidate and later compatible Hosted retest; no closure, Hosted test or publication claimed.

### QA-0009 — Link tài liệu tham khảo và bài tiếp theo thiếu tương phản khi in Dark Mode tắt nền
- Type: BUG. Status: IN_PROGRESS (CD-0005 scoped R1). Confidence: independently confirmed exact local current-source runtime print, Hosted not run. Category: ACCESSIBILITY / UI / PRINT. Priority: P3; Severity: Low (optional print flow, normal text links visibly pale, body readable). Found 2026-12-30 ICT during PO explicit additional finding audit, exact dev `821f2debd0501935ac828154d73e04abd0d1601f` (same prior #141 product). Chromium emulated 320/390 and desktop1440, VI, dark theme, JS/no-JS, printBackground=false. Routes N03 software-applications and N09 source-version-control published lesson family, local isolated static preview only; no exact Hosted deployment/physical-device claim.
- Observed: 10.5pt normal text link ink approximately RGB147/148/151 (#939497) on actual white #fff, measured ratio3.033:1 in all20 dark-background-OFF outputs; e.g. N03 Federal Acquisition Regulation reference p5; N09 Pro Git/GitHub PR reference and next-lesson title p6. Actual printed raster evidence sampled, not only computed style; dark-background-ON body min7.37:1 and not reproduction of original QA-0007. Visual contrast of link is distinct manifestation, not duplicate QA7 original.
- Expected: printed references/title/prev-next normal text legible/readable with contrast at least4.5:1 as a defensible normal-text benchmark (current project legibility/CA-08; [WCAG 2.2 SC1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum) normal text benchmark, not formal PDF conformance assertion). Both themes and backgrounds on/off, preserve link semantics and visible screen UI, core article and downloadable Summary unchanged. Scope shared print-only palette, preserve user background preference; no global screen recoloring or design overhaul. Retest actual PDF pixels/text/link annotations at desktop and mobile, JS/noJS, contrast samples, prior QA8 overlay check independent; no Hosted closure from local. Related QA-0007 and QA-0008 but distinct failure signatures.

- Corrective backlink: [CD-0005 scoped amendment R1](https://github.com/dnk22/tester-roadmap/blob/e069857164a349a1257ebc2be09bcb061c0652d9/execution/tasks/active/CD-0005.md), [Draft PR #144](https://github.com/dnk22/tester-roadmap/pull/144), user direct 09:53 ICT. AR07 final actual local retest 84 PDFs including 24/24 targeted overlay reproductions, earlier three setup failures resolved in bounded retry. Independent actual receipt 12,628 B SHA256 fa5a9e1176fb9b7af2333a238b1baadc28b9944f3b9c0b68810322410cc3c8f1, durable selected proof archive 2,929,817 B SHA256 74815903af9f6a66ecb1d4ab723726d2977527720ac1fd65f07bbbefa843d1a7. Verify actual corrected candidate and later compatible Hosted retest; no closure, Hosted test or publication claimed.
