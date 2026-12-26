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

Đây là thiết kế cho dự án đăng nhập giả lập. Mã R chỉ điều khoản của tài liệu R1; C-A chỉ điều cần kiểm tra; TC-A chỉ Test Case. Mỗi mô tả bắt đầu ở biểu mẫu trong phiên chưa đăng nhập. ACT-A và LOCK-A là nhãn cho hai tài khoản giả cần chuẩn bị, không phải tài khoản đã tạo.

- **TC-A1 · Tài khoản hoạt động** (Từ R01 + R06: C-A01 và C-A02). Dùng email, mật khẩu giả hợp lệ của tài khoản ACT-A đang hoạt động; điền và gửi. **Mong đợi:** đăng nhập được và vào Tổng quan. Thiết kế dùng cùng một lần gửi để kiểm cả hai điều.
- **TC-A2 · Tài khoản bị khóa** (Từ R05 + R06: C-A03). Dùng đúng email, mật khẩu giả của tài khoản LOCK-A đã ở trạng thái khóa; điền và gửi. **Mong đợi:** không được truy cập hệ thống qua lần đăng nhập này. Phải dùng đúng thông tin để không nhầm với bị từ chối vì nhập sai. Trước khi chạy, xác định dấu hiệu truy cập quan sát được trong môi trường test; không đoán câu báo lỗi, mã hay trang chuyển đến.
- **TC-A3 · Thiếu email** (Từ R03: C-A04 và C-A05). Bỏ trống email, điền mật khẩu giả thông thường rồi gửi. **Mong đợi:** biểu mẫu vẫn mở và hiện đúng “Nhập email” dưới ô email. Không dùng Test Case này để kết luận về độ mạnh mật khẩu.

Ghi mục đích, liên kết về căn cứ, điều kiện có trước, dữ liệu, hành động và **Expected Result** (kết quả mong đợi theo căn cứ); nêu trạng thái sau thao tác nếu đó là điều cần quan sát. **Actual Result** (điều thật sự quan sát khi chạy) của cả ba Test Case ở trên đều **Chưa có**; trạng thái **Chưa chạy**. Chỉ kết luận **Pass** (đạt) hay **Fail** (không đạt) khi có bằng chứng quan sát và căn cứ đối chiếu. Nếu thiếu điều kiện cần để chạy hoặc đánh giá, có thể ghi **Blocked** (đang vướng điều kiện cần thiết) theo quy ước của đội; không vì thế mà kết luận phần mềm sai.

**Test Scenario** (tình huống hoặc hành trình đang xét) có thể bao gồm nhiều điều cần kiểm. **Test Procedure** (trình tự chuẩn bị, chạy và dọn dẹp khi cần) có thể sắp thứ tự các Test Case. **Test Suite** (nhóm Test Case được gom để chạy) không nhất thiết phải chứa một Test Procedure riêng. Nêu **cần** dữ liệu giả nào trong thiết kế khác với việc làm dữ liệu đó **sẵn dùng** khi chuẩn bị chạy.

## Tách căn cứ đối chiếu khỏi điều đã quan sát

**Test Oracle** (căn cứ để xác định kết quả mong đợi hoặc đánh giá kết quả thực tế) có thể là yêu cầu/tiêu chí chấp nhận đã thống nhất, phép tính tham chiếu kiểm chứng được, mô hình phù hợp hoặc quy tắc nghiệp vụ có căn cứ. R03 là oracle cho TC-A3: bạn dựa vào yêu cầu để đối chiếu câu chữ và vị trí thông báo, không lấy điều giao diện tình cờ đang hiển thị làm chuẩn. Nếu căn cứ chưa nói phản hồi khi nhập sai mật khẩu, hỏi thêm thay vì tự đặt kết quả mong đợi.

## Tính Test Coverage trong phạm vi đã chọn

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) = số mục khác nhau được bao phủ ÷ tổng số mục đã xác định trong phạm vi × 100%. Với ví dụ **theo thiết kế**, “Có” nghĩa là Test Case được gắn để kiểm mục đó, chưa phải bằng chứng đã thực thi.

| Test Case                                   | C-A03: tài khoản khóa | C-A04: biểu mẫu | C-A05: thông báo |
| ------------------------------------------- | --------------------- | --------------- | ---------------- |
| TC-A3                                       | —                     | Có              | Có               |
| TC-A3b, bản nháp lặp lại việc kiểm biểu mẫu | —                     | Có              | —                |
| TC-A2, nếu bổ sung                          | Có                    | —               | —                |

Hai dòng đầu có ba dấu “Có” nhưng chỉ gồm hai mã khác nhau: C-A04 và C-A05. Kết quả **2/3 ≈ 66,7%**; còn thiếu C-A03. Bổ sung TC-A2 mới có đủ ba mã: **3/3 = 100% theo thiết kế trong phạm vi ba điều kiện này**. TC-A1 không thêm mục nào vào phép đếm này vì C-A01 và C-A02 nằm ngoài phạm vi.

Bao phủ khi thực thi cần bằng chứng mục đó đã được kiểm. Một mục đã kiểm có thể không đạt, nên Test Coverage không phải tỷ lệ Pass. Đủ mục trong phạm vi không chứng minh đã thử mọi dữ liệu hay không còn lỗi; nếu chạy trên mô hình, bằng chứng chỉ thuộc mô hình đó.

## Ba kỹ thuật trên cùng tính năng đăng nhập

| Họ kỹ thuật                                                          | Nguồn chọn test và ví dụ                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Black-box** (chọn test từ hành vi được đặc tả)                     | R05 và R06 cho căn cứ chọn TC-A2. Nếu chỉ đổi cách xử lý bên trong mà hành vi giữ nguyên, ý tưởng kiểm vẫn có thể dùng; đổi giao diện để chạy hoặc quan sát thì có thể phải sửa cách chạy.                                                                                               |
| **White-box** (chọn test từ cấu trúc và luồng xử lý bên trong)       | Nếu sơ đồ nội bộ minh họa một đường cho phép và một đường chặn, chọn dữ liệu để đi qua các đường đó. Đây không phải sơ đồ đã xác nhận của Project A. Cấu trúc đổi có thể phải chọn lại test. Đi qua nhánh chưa chứng minh đúng nghiệp vụ hay phát hiện yêu cầu bị bỏ sót khỏi mọi nhánh. |
| **Experience-based** (chọn test từ kinh nghiệm và kiểu lỗi từng gặp) | Từng thấy thông báo cũ còn sau khi sửa dữ liệu, bạn đề xuất quan sát khi điền lại email. Đây là giả thuyết để kiểm thêm, không phải lỗi đã thấy hay quy tắc mới về lúc xóa thông báo.                                                                                                    |

Các kỹ thuật bổ sung cho nhau. Phân biệt bằng **nguồn thông tin dùng để chọn test**, không phải bằng công cụ, người chạy, cấp kiểm thử hay việc thực hiện bằng tay/tự động.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §1.4: hoạt động thiết kế kiểm thử và liên kết về căn cứ](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=18)
- [ISTQB CTFL v4.0.1, §4.1: ba họ kỹ thuật kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=39)
- [TesterLab F03.06: điều khoản đã làm rõ và câu hỏi còn mở của Project A](https://github.com/dnk22/tester-roadmap/blob/bb0e358a769c64ac9fe28187600569b88ae69cf0/website/src/content/docs/learn/foundation/static-testing/_effective-reviews-follow-up.mdx#L569-L587)
