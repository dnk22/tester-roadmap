# QA-PATROL — Bug Register

### QA-0001 — Nhãn bật hiển thị mật khẩu vẫn là tiếng Việt trên trang tiếng Anh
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

### QA-0002 — Hộp tìm kiếm tiếng Việt thông báo kết quả bằng tiếng Anh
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

### QA-0003 — Quiz và Thực hành báo chưa sẵn sàng trong lúc đang tải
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

### QA-0004 — Guest không thể bắt đầu Quiz khi nội dung báo chưa đồng bộ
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

### QA-0005 — Bài thực hành báo đang xác minh số câu hỏi khi tải
- Found: 16/12/2026, 08:12–08:14 ICT; Hosted DEV `baed5084deff697858939bb7483d845d900caaf0`, deployment `dpl_G7UwGSFKgAey75gn67745yPCNce3`.
- Area / URL: [Quan sát hệ thống trước khi kết luận](https://tester-lab-dev.vercel.app/practice/n01-system-observation/).
- Environment: Chrome desktop 1363 × 936, VI, sáng, Guest.
- Severity: Low.
- Steps to reproduce: Mở bài thực hành và tải lại, quan sát trạng thái trong “Không gian thực hành” trước khi phiếu hiện ra. Nếu đã lưu một lượt, có thể thử thêm “Lịch sử thực hành” → “Xem kết quả”.
- Expected result: Nếu cần hiển thị trạng thái chờ, thông báo mô tả việc tải bài hoặc kết quả thực hành, không đề cập đến đếm câu hỏi.
- Actual result: Cây trợ năng thoáng hiển thị “Đang xác minh số câu hỏi…”. Thông báo tự mất, sau đó hiện phiếu quan sát hoặc kết quả 9/9 mục hợp lệ. Bài thực hành không có câu hỏi trắc nghiệm và việc hoàn thành vẫn dùng được.
- Reproduction: 4/4 lần tải lại, 1/2 lần quan sát khi mở kết quả từ lịch sử.
- Evidence: Chuỗi trên được quan sát với vai trò `status` trong cây trợ năng Chrome. Không đo thời lượng hiển thị.

### QA-0006 — Escape làm mất tiêu điểm bàn phím khi đóng menu con tài khoản
- Found: 16/12/2026, 10:14–10:16 ICT; Hosted DEV `baed5084deff697858939bb7483d845d900caaf0`, deployment `dpl_G7UwGSFKgAey75gn67745yPCNce3`.
- Area / URL: [Quan sát hệ thống VI](https://tester-lab-dev.vercel.app/practice/n01-system-observation/) và [EN](https://tester-lab-dev.vercel.app/en/practice/n01-system-observation/).
- Environment: Chrome desktop 1363 × 936, Guest, giao diện tối, EN và VI.
- Severity: Low.
- Steps to reproduce: Dùng Enter mở menu Tài khoản. Tab hai lần tới Ngôn ngữ và nhấn Enter. Tab vào lựa chọn đầu tiên và nhấn Escape. Trên tuyến EN có thể thử lại với Theme (Tab ba lần từ nút Tài khoản).
- Expected result: Menu con đóng; tiêu điểm trở lại nút vừa mở menu con.
- Actual result: Menu con đóng, Tài khoản vẫn mở, nhưng tiêu điểm rơi về `BODY` (`AXWebArea`). Không còn viền focus và Enter không mở lại menu; Tab vẫn tiếp tục được.
- Reproduction: Ngôn ngữ EN 2/2 và VI 1/1; Theme EN 1/1.
- Evidence: Tiêu điểm được quan sát trong Chrome; không thử trình đọc màn hình thật hoặc mobile.
