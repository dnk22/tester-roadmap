---
lessonId: "foundation-f04-test-analysis"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "test-analysis"
title: "Phân tích kiểm thử"
locale: "vi"
version: 1
---

Trong Project A, nhóm dùng bản yêu cầu R1 của tính năng đăng nhập và khôi phục mật khẩu để chuẩn bị kiểm thử. Các ví dụ trình bày **điều cần kiểm tra và cách dự định kiểm tra**. Chưa có lượt chạy phần mềm.

## Đi từ căn cứ đến điều cần kiểm tra

- **Test Basis** (căn cứ để quyết định cần kiểm thử gì): chẳng hạn yêu cầu, tiêu chí chấp nhận, mô hình hay bản thiết kế có liên quan. Trong ví dụ là tài liệu R1.
- **Test Object** (đối tượng bạn đang kiểm thử): tính năng đăng nhập hoặc luồng khôi phục mật khẩu trong phạm vi mô phỏng. Bản tài liệu từng được rà soát, nhưng ở đây là căn cứ để kiểm thử tính năng.
- **Test Condition** (điều hoặc tình huống cụ thể cần kiểm tra): nêu bối cảnh và điều cần quan sát, chưa phải danh sách thao tác. Ví dụ: tài khoản bị khóa nhập đúng email và mật khẩu nhưng không được truy cập.

### Ví dụ đã giải: đọc các nhánh của R1

| Căn cứ                                                                                | Điều cần kiểm tra                                                                                                                                                   |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R01: Tài khoản đang hoạt động dùng email và mật khẩu hợp lệ được đăng nhập.           | C-A01: Đăng nhập được trong tình huống này.                                                                                                                         |
| R01 cùng R06: Chỉ tài khoản đang hoạt động, nhập đúng, mới được chuyển đến Tổng quan. | C-A02: Trong tình huống thành công đã thống nhất của Project A, tài khoản hoạt động nhập đúng được chuyển đến Tổng quan. Không suy ra chỉ từ chữ “chỉ … mới” ở R06. |
| R05 cùng R06: Tài khoản bị khóa không được truy cập ngay cả khi thông tin đúng.       | C-A03: Tài khoản bị khóa nhập đúng thông tin nhưng không được truy cập. Không đoán thông báo hay trang đích.                                                        |
| R03: Nếu thiếu email, ở lại biểu mẫu và hiện “Nhập email” dưới ô email.               | Hai nhánh từ cùng một điều khoản: C-A04 (biểu mẫu vẫn mở) và C-A05 (đúng dòng “Nhập email” dưới ô email).                                                           |

**Traceability** (khả năng lần từ điều cần kiểm tra về căn cứ) giúp bạn biết vì sao C-A04 và C-A05 cùng nối với R03. Một **Test Scenario** (tình huống hoặc hành trình đang xét) có thể bao gồm nhiều điều kiện.

Một **Test Case** (mô tả cách kiểm thử một tình huống, gồm dữ liệu và kết quả mong đợi) cũng có thể kiểm nhiều điều kiện: TC-A3 dự định kiểm cả C-A04 và C-A05. Ngược lại, một điều kiện có thể cần nhiều Test Case. Số lượng Test Case không cho biết mức đầy đủ nếu thiếu các liên kết này.

## Phân biệt bốn hoạt động qua kết quả của từng hoạt động

1. **Test Analysis** (xác định điều cần kiểm thử): ghi C-A04 và C-A05 từ R03.
2. **Test Design** (mô tả cách kiểm thử): viết TC-A3, bắt đầu từ biểu mẫu khi chưa đăng nhập, để trống email, nhập mật khẩu giả thông thường rồi gửi. Mong đợi biểu mẫu vẫn mở và hiện đúng “Nhập email” ở dưới ô email.
3. **Test Implementation** (chuẩn bị dữ liệu, cách chạy và môi trường kiểm thử): chuẩn bị dữ liệu giả, sắp xếp Test Case vào bộ test và trình tự chạy, rồi kiểm tra môi trường đã sẵn sàng chưa.
4. **Test Execution** (chạy kiểm thử và đối chiếu kết quả): thực hiện thao tác, quan sát, đối chiếu R03 và ghi điều thực sự xảy ra. Bài này không có kết quả thực thi; chạy trên mô hình chỉ cho bằng chứng về mô hình ấy.

Bạn có thể phân tích trước khi có phần mềm chạy được. Các việc có thể chồng nhau hoặc lặp lại. Nếu khi viết Test Case mới thấy thiếu căn cứ, hãy quay lại phân tích và hỏi thêm.

## Đủ căn cứ và còn mở: ví dụ đã giải

**Testability** (mức độ có thể kiểm tra được một yêu cầu hay đối tượng) phụ thuộc vào hai điều: bạn biết kết quả nào được chấp nhận và có cách tạo tình huống để quan sát kết quả đó. Biết kết quả mong đợi chưa có nghĩa bạn đã có cách quan sát.

Người làm rõ yêu cầu nghiệp vụ là **Business Analyst** (BA); người phụ trách quyết định yêu cầu sản phẩm là **Product Owner** (PO).

| Căn cứ                        | Có thể ghi gì? Cần hỏi thêm gì?                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R02, mật khẩu khi đăng ký     | Chưa có quy tắc cụ thể để biết mật khẩu nào được nhận. Hỏi BA hoặc PO về tiêu chí chấp nhận hay từ chối; không tự đặt yêu cầu về độ dài hay ký tự.                                                                                                                                                                                                                                             |
| R03, lỗi khác với thiếu email | R03 đủ cho hai điều quan sát khi thiếu email. Với mật khẩu sai hoặc email sai định dạng, hỏi BA/PO hệ thống phải phản hồi thế nào. Không áp “Nhập email” cho mọi lỗi.                                                                                                                                                                                                                          |
| R04, thư khôi phục            | C-A06: từ lúc bấm gửi yêu cầu khôi phục đến khi đúng thư xuất hiện trong hộp thư mô phỏng, không quá 60 giây, gồm đúng 60. Hỏi người phụ trách yêu cầu (BA hoặc PO) và người phụ trách môi trường về cách ghi hai mốc, khoảng thời gian nhỏ nhất công cụ đo phân biệt được và cách nhận ra đúng thư. Đây là ngưỡng cần kiểm tra trong mô phỏng, không phải số đo hay cam kết của dịch vụ thật. |

Khi bàn giao, ghi mã điều khoản cạnh điều cần kiểm tra đã có căn cứ và câu hỏi chưa có lời giải. Có thể ghi lý do cần kiểm: chẳng hạn nếu thông báo thiếu email không rõ, người dùng có thể không biết phải bổ sung gì. Đây là rủi ro dự kiến, không phải lỗi đã quan sát.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §1.4: hoạt động kiểm thử, sản phẩm công việc và liên kết về căn cứ](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=18)
- [TesterLab F03.06: điều khoản đã làm rõ và câu hỏi còn mở của Project A](https://github.com/dnk22/tester-roadmap/blob/bb0e358a769c64ac9fe28187600569b88ae69cf0/website/src/content/docs/learn/foundation/static-testing/_effective-reviews-follow-up.mdx#L569-L587)
