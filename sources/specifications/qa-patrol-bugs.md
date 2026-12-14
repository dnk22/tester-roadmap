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
