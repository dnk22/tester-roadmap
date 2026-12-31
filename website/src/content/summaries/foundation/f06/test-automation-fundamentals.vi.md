---
lessonId: "foundation-f06-test-automation-fundamentals"
domainId: "foundation"
moduleId: "foundation-f06"
slug: "test-automation-fundamentals"
title: "Nền tảng kiểm thử tự động"
locale: "vi"
version: 1
---

## Công cụ làm theo điều đã được giao

Trước hết **chuẩn bị dữ liệu**, rồi **thực hiện thao tác**, **đọc kết quả**, **so sánh theo điều kiện đã đặt** và **ghi kết quả**. Công cụ có thể thực hiện các bước lặp lại hoặc giúp làm việc khác như tạo dữ liệu, ghi kết quả. Người kiểm thử vẫn chọn điều cần kiểm, xác định kỳ vọng rồi xem bằng chứng có đủ hay không.

**Assertion** (điều kiện mà phép kiểm tra được đặt để đánh giá) có thể hỏi hai số có bằng nhau không. Nếu công cụ chưa đọc được số, hãy ghi bước đã dừng; chưa có số để so không có nghĩa là đọc được số 0.

## Một số hiển thị, hai phép so

Project B là cửa hàng giả lập. Quy tắc B02 miễn phí giao hàng nếu khách là thành viên **hoặc** tiền hàng từ 500.000 đ trở lên; nếu không thỏa điều kiện nào, phí là 30.000 đ. Trong một ví dụ giả lập, công cụ dùng giỏ của khách không là thành viên với đúng 500.000 đ tiền hàng, mở trang xem lại đơn và đọc ô phí: **0 đ**.

| Câu hỏi                 | Hai số được so                | Kết luận trong ví dụ                                  |
| ----------------------- | ----------------------------- | ----------------------------------------------------- |
| Assertion báo gì?       | 0 đ hiển thị với 0 đ đã đặt   | Pass vì bằng nhau.                                    |
| Phí đúng quy tắc không? | 0 đ hiển thị với 0 đ theo B02 | Đúng với quy tắc ở ca này vì giỏ đạt ngưỡng miễn phí. |

**Test Oracle** (căn cứ để xác định kết quả mong đợi hoặc đánh giá kết quả thực tế) ở đây là B02. Hãy dùng quy tắc để tính số đáng lẽ phải có, không lấy chính số thấy trên màn hình làm kỳ vọng. Phép kiểm có thể dùng số rút ra từ quy tắc, nhưng nó không tự biết số đã đặt có đúng hay không.

Một assertion **có thể Pass khi kết quả sai yêu cầu** nếu nó được đặt để chờ chính giá trị sai. Nó cũng **có thể Fail khi kết quả đúng yêu cầu** nếu nó chờ một giá trị khác. Ví dụ, tệp xuất ra có cột “Tên” đúng như yêu cầu, nhưng phép kiểm cũ vẫn chờ “Họ tên”: phép kiểm báo Fail dù tiêu đề cột đã đúng. Trước khi nêu nguyên nhân, hãy kiểm lại yêu cầu áp dụng, giá trị đặt, dữ liệu và chỗ công cụ lấy kết quả. Kiểm phí trên màn hình không xác nhận số tiền thực thu.

## Lợi ích đi cùng điều kiện

- **Bớt chạy, nhập và đối chiếu bằng tay; lặp lại nhất quán hơn và ít nhầm lẫn đơn giản.** Việc này chỉ đáng tin khi dữ liệu, cách đọc kết quả và số đem so đều đúng.
- **Phản hồi sớm hơn; tester có thời gian tìm tình huống sâu hơn.** Cần dùng phần công đã bớt cho việc đó, không coi công cụ là người thay tester.
- **Đo và theo dõi kết quả dễ hơn.** **Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) cần có danh sách những mục cần kiểm. Ghi kết quả có cấu trúc để biết việc nào đã chạy, việc nào phải xem tiếp.

## Trước khi đưa công cụ vào dùng

- Kiểm khả năng và độ dễ dùng thực tế. Tính công đưa vào, học, bảo trì và thay đổi cách nhóm làm việc.
- Giữ cho người những phần cần phán đoán; không chọn công cụ thay cho một cách kiểm bằng tay phù hợp hơn và không tin Pass/Fail mà bỏ qua dữ liệu, môi trường hay cách viết phép kiểm.
- Xem mức hỗ trợ của nhà cung cấp hoặc khả năng duy trì và cập nhật của dự án mã nguồn mở. Kiểm sự tương thích với nền tảng và các yêu cầu về an toàn, quy định nếu có.

## Tài liệu đọc thêm

- [ISTQB CTFL v4.0.1, Chương 6: Công cụ kiểm thử và lợi ích, rủi ro của tự động hóa](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=59).
- [ISTQB CTAL-TA v4.0, §1.3.4: Test Oracle](https://istqb.org/?download_id=5745&sdm_process_download=1#page=19).
