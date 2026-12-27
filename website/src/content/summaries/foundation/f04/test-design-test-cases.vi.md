---
lessonId: "foundation-f04-test-design-test-cases"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "test-design-test-cases"
title: "Thiết kế kiểm thử và Test Case"
locale: "vi"
version: 1
---

Một dòng “login works” chưa nói tài khoản ở trạng thái nào, dùng dữ liệu gì, thao tác ra sao hoặc nhận biết thành công bằng gì. **Test Case** (mô tả cách kiểm thử một tình huống, gồm dữ liệu và kết quả mong đợi) cần đủ thông tin để người khác chuẩn bị, chạy và đối chiếu cùng một điều.

## Ví dụ đã giải: ba Test Case theo Project A

Đây là thiết kế cho dự án đăng nhập giả lập. Mã R chỉ điều khoản của tài liệu R1; C-A chỉ điều cần kiểm tra; TC-A chỉ Test Case. Cả ba Test Case có cùng **Precondition** (điều kiện cần chuẩn bị trước khi chạy test): mở biểu mẫu khi chưa đăng nhập. ACT-A và LOCK-A là nhãn cho hai tài khoản giả cần chuẩn bị, không phải tài khoản đã tạo.

- **TC-A1 · Tài khoản hoạt động** (Từ R01 + R06: C-A01 và C-A02). Dùng email, mật khẩu giả hợp lệ của tài khoản ACT-A đang hoạt động; điền và gửi. **Mong đợi:** đăng nhập được và vào Tổng quan. Thiết kế dùng cùng một lần gửi để kiểm cả hai điều.
- **TC-A2 · Tài khoản bị khóa** (Từ R05 + R06: C-A03). Nhập đúng email và mật khẩu giả của tài khoản LOCK-A đã bị khóa, rồi bấm gửi. **Mong đợi:** tài khoản không được truy cập hệ thống qua lần đăng nhập này. Dùng đúng thông tin để không nhầm với trường hợp hệ thống từ chối do nhập sai. Trước khi chạy, xác định dấu hiệu cho biết tài khoản có được truy cập hay không trong môi trường kiểm thử. Không đoán thông báo lỗi, mã phản hồi hay trang đích.
- **TC-A3 · Kiểm tra phản hồi khi thiếu email.** R03 trong tài liệu R1 là căn cứ cho C-A04 và C-A05. Để trống email, điền mật khẩu giả thông thường rồi bấm gửi; không dùng Test Case này để kiểm tra độ mạnh mật khẩu. **Expected Result** (kết quả mong đợi theo căn cứ): người dùng vẫn ở biểu mẫu đăng nhập (C-A04); hệ thống hiện đúng dòng “Nhập email” dưới ô email (C-A05). Kiểm tra riêng từng dấu hiệu.

![R03 tách thành C-A04 và C-A05. TC-A3 kiểm tra cả hai: vẫn ở biểu mẫu và thấy đúng dòng “Nhập email” dưới ô email.](./assets/f04-02-tc-a3-trace.svg)

Mã và tên giúp tìm đúng Test Case. Liên kết với điều khoản cho biết vì sao cần kiểm tra. Precondition, dữ liệu và thao tác giúp người khác chạy đúng tình huống. Expected Result cho biết cần quan sát gì, kể cả trạng thái sau thao tác nếu có.

**Actual Result** (điều bạn thực sự quan sát được khi chạy) của cả ba Test Case trên đều chưa ghi; trạng thái là **Not Run** (chưa chạy). Chỉ ghi **Pass** (đạt) hay **Fail** (không đạt) khi có bằng chứng và căn cứ để đối chiếu. Nếu thiếu điều kiện để chạy hoặc đánh giá, có thể ghi **Blocked** (đang vướng điều kiện cần thiết) theo quy ước của nhóm. Điều đó không chứng minh phần mềm sai.

**Test Scenario** (tình huống hoặc hành trình đang xét) có thể bao gồm nhiều điều cần kiểm. **Test Procedure** (trình tự chuẩn bị, chạy và dọn dẹp khi cần) có thể sắp thứ tự các Test Case. **Test Suite** (nhóm Test Case được gom để chạy) không nhất thiết phải chứa một Test Procedure riêng. Nêu **cần** dữ liệu giả nào trong thiết kế khác với việc làm dữ liệu đó **sẵn dùng** khi chuẩn bị chạy.

## Tách căn cứ đối chiếu khỏi điều đã quan sát

**Test Oracle** (căn cứ để xác định kết quả mong đợi hoặc đánh giá kết quả thực tế) có thể là yêu cầu/tiêu chí chấp nhận đã thống nhất, phép tính tham chiếu kiểm chứng được, mô hình phù hợp hoặc quy tắc nghiệp vụ có căn cứ. R03 là Test Oracle cho TC-A3: bạn dựa vào yêu cầu để đối chiếu câu chữ và vị trí thông báo, không lấy điều giao diện tình cờ đang hiển thị làm chuẩn. Nếu căn cứ chưa nói phản hồi khi nhập sai mật khẩu, hỏi thêm thay vì tự đặt kết quả mong đợi.

## Tính Test Coverage trong phạm vi đã chọn

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) = số mục khác nhau được bao phủ ÷ tổng số mục đã xác định trong phạm vi × 100%. Với ví dụ **theo thiết kế**, “Có” nghĩa là Test Case được gắn để kiểm mục đó, chưa phải bằng chứng đã thực thi.

| Test Case                                   | C-A03: tài khoản khóa | C-A04: biểu mẫu | C-A05: thông báo |
| ------------------------------------------- | --------------------- | --------------- | ---------------- |
| TC-A3                                       | —                     | Có              | Có               |
| TC-A3b, bản nháp lặp lại việc kiểm biểu mẫu | —                     | Có              | —                |
| TC-A2, nếu bổ sung                          | Có                    | —               | —                |

Hai dòng đầu có ba dấu “Có” nhưng chỉ gồm hai mã khác nhau: C-A04 và C-A05. Kết quả **2/3 ≈ 66,7%**; còn thiếu C-A03. Bổ sung TC-A2 mới có đủ ba mã: **3/3 = 100% theo thiết kế trong phạm vi ba điều kiện này**. TC-A1 không thêm mục nào vào phép đếm này vì C-A01 và C-A02 nằm ngoài phạm vi.

Muốn báo Test Coverage thực tế, hãy dùng bằng chứng chạy test để xác định mục nào đã thực sự được kiểm thử. Một mục đã kiểm thử vẫn có thể cho kết quả khác mong đợi, nên Test Coverage không phải tỷ lệ Pass. Bao phủ đủ trong phạm vi đã chọn không có nghĩa bạn đã thử mọi dữ liệu hay phần mềm không còn lỗi. Bằng chứng chạy trên mô hình chỉ nói về mô hình đó.

## Ba kỹ thuật trên cùng tính năng đăng nhập

| Họ kỹ thuật                                                           | Nguồn chọn test và ví dụ                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Black-box** (chọn test dựa vào điều hệ thống phải làm theo yêu cầu) | R05 và R06 cho căn cứ chọn TC-A2. Nếu chỉ đổi cách xử lý bên trong mà giữ nguyên hành vi, bạn vẫn có thể kiểm thử quy tắc này. Nếu giao diện thay đổi, thao tác chạy hoặc dấu hiệu quan sát có thể cần sửa.                                                                                                                                                                               |
| **White-box** (chọn test từ cấu trúc và luồng xử lý bên trong)        | Nếu sơ đồ có một nhánh cho phép truy cập và một nhánh chặn, bạn có thể chọn dữ liệu để đi qua hai nhánh. Đây là ví dụ giả định, không phải cấu trúc đã xác nhận của Project A. Nếu cấu trúc đổi, có thể cần chọn lại test. Đi qua cả hai nhánh chưa chứng minh hành vi đúng yêu cầu. Nếu phần mềm bỏ sót một quy tắc, bộ test chỉ nhằm đi qua các nhánh có sẵn có thể không phát hiện ra. |
| **Experience-based** (chọn test từ kinh nghiệm và kiểu lỗi từng gặp)  | Nếu từng thấy thông báo lỗi vẫn hiện sau khi người dùng sửa dữ liệu, bạn có thể thử điền lại email rồi quan sát. Đây là tình huống đáng kiểm tra thêm, chưa phải lỗi đã thấy trong Project A. R1 chưa quy định khi nào cần xóa thông báo.                                                                                                                                                 |

Các kỹ thuật bổ sung cho nhau. Phân biệt bằng **nguồn thông tin dùng để chọn test**, không phải bằng công cụ, người chạy, cấp kiểm thử hay việc thực hiện bằng tay/tự động.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §1.4: hoạt động thiết kế kiểm thử và liên kết về căn cứ](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=18)
- [ISTQB CTFL v4.0.1, §4.1: ba họ kỹ thuật kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=39)
- [TesterLab F03.06: điều khoản đã làm rõ và câu hỏi còn mở của Project A](https://github.com/dnk22/tester-roadmap/blob/bb0e358a769c64ac9fe28187600569b88ae69cf0/website/src/content/docs/learn/foundation/static-testing/_effective-reviews-follow-up.mdx#L569-L587)
