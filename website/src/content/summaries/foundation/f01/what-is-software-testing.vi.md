---
lessonId: "foundation-f01-what-is-software-testing"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "what-is-software-testing"
title: "Kiểm thử phần mềm là gì?"
locale: "vi"
version: 1
---

Ứng dụng báo đã hủy, nhưng quầy vẫn in phiếu. Hãy tách hai câu hỏi: ứng dụng có cho hủy đúng quy tắc và quầy có biết để dừng xử lý đúng lúc không?

## Từ câu hỏi đến bằng chứng

**Kiểm thử (testing)** là tập hợp các hoạt động để tìm khiếm khuyết và đánh giá chất lượng những thứ được tạo ra trong dự án, từ yêu cầu, thiết kế và mã nguồn đến bản phần mềm có thể chạy. Thứ đang được đánh giá là **đối tượng kiểm thử (test object)**. Điều cần biết về nó và lý do cần biết là **mục tiêu kiểm thử (test objective)**. “Chức năng hủy đơn” mới chỉ nêu đối tượng; “kiểm tra có từ chối hủy khi đã quá hạn không để tránh thay đổi đơn ngoài thời gian cho phép” mới chỉ rõ mục tiêu. Căn cứ đối chiếu cho biết điều gì đáng lẽ phải xảy ra. Từ đó mới chọn cách kiểm, ghi bằng chứng và viết kết luận tương ứng.

Ví dụ, trước khi có bản chạy, hai điều khoản đặt lịch đang có hiệu lực cùng nói về một lịch đã xác nhận: một điều khoản cho phép đổi giờ, điều khoản kia lại cấm. Trong một lượt **xem xét (review)**, người kiểm đặt hai đoạn cạnh nhau, chỉ ra chúng áp dụng cho cùng một trường hợp và dẫn lại đúng hai đoạn mâu thuẫn. Đối tượng ở đây là tài liệu; bằng chứng cho thấy quy tắc chưa nhất quán, không cho thấy phần mềm sẽ xử lý ra sao. Đội có thể thống nhất quy tắc trước khi xây màn hình, thông báo và các lượt kiểm dựa trên đó, tránh phải sửa nhiều thứ về sau.

Review và **phân tích tĩnh (static analysis)** đều là **kiểm thử tĩnh (static testing)**: không chạy chính đối tượng được kiểm. Công cụ phân tích tĩnh có thể đọc mã và chỉ đoạn không thể đi tới; cảnh báo chỉ hướng xem mã, không cho biết khách đã gặp gì. **Kiểm thử động (dynamic testing)** chạy một **build** (bản phần mềm cụ thể) để quan sát hành vi trong điều kiện đã chuẩn bị. Sai lệch khi chạy chưa nhất thiết chỉ ra chỗ khiếm khuyết. Hai cách tạo bằng chứng bổ sung nhau.

## Cùng luồng hủy đơn, hai kết luận

**Verification** hỏi đối tượng có phù hợp với yêu cầu đã quy định không. Tiêu chí chấp nhận `CAN-v1` cho phép hủy đơn chưa bàn giao trong vòng 30 phút. Để kiểm tra quy tắc, tạo hai đơn tương đương lúc 10:00 và giữ cả hai ở trạng thái chưa bàn giao khi kiểm. Đơn thứ nhất hủy được lúc 10:10; đơn thứ hai không hủy được lúc 10:35. Kết luận là bản chạy phù hợp quy tắc trong hai mẫu: một còn hạn, một đã quá hạn. Chỉ chạy mẫu 10:10 thì chưa có bằng chứng cho phía quá hạn, dù chức năng hủy đã nằm trong phạm vi kiểm. Hai mẫu cũng chưa nói được điều gì về đúng mốc 30 phút hay đơn đã bàn giao.

**Validation** hỏi đối tượng có đáp ứng nhu cầu trong cách sử dụng dự kiến không. Quầy đã xác nhận rằng nhân viên cần thấy trạng thái hủy trước khi in phiếu đóng gói. Trong mô phỏng công việc ở quầy, sau khi khách hủy thành công lúc 10:10, nhân viên không thấy trạng thái hủy và vẫn in được phiếu cũ. Nhu cầu vận hành chưa được đáp ứng trong mô phỏng này. Kết luận đó vẫn đúng dù hai mẫu trên phù hợp `CAN-v1`; nó không chứng minh quy tắc 30 phút sai hay cho biết vì sao phiếu cũ vẫn in được.

Tên gọi phụ thuộc vào **căn cứ đem so**, không phụ thuộc có chạy phần mềm, ai kiểm hay ai ký duyệt. Chạy luồng hủy để so với `CAN-v1` là verification bằng kiểm thử động. Nếu từ lúc đọc thiết kế, đại diện quầy chỉ ra rằng không có chỗ nào báo hủy trước bước in, lượt xem xét đã góp phần validation thiết kế. Khi đó vẫn chưa có bằng chứng về hành vi của bản chạy. Một lần quan sát có thể trả lời cả hai câu hỏi, miễn có căn cứ và bằng chứng thích hợp cho từng kết luận.

## Dùng kết quả để quyết định việc tiếp theo

Ngoài đánh giá yêu cầu hoặc mã, kiểm thử có thể đối chiếu nghĩa vụ hợp đồng áp dụng, bao phủ trường hợp quan trọng hoặc kiểm nhu cầu sử dụng. Với quầy đóng gói, nguy cơ đã thấy là tiếp tục xử lý nhầm đơn hủy. Thống nhất cách báo hủy, sửa rồi kiểm lại từ hủy tới in; người phụ trách cân nhắc giảm thiểu hoặc lùi phần liên quan nếu bằng chứng chưa đủ. Bằng chứng giảm điều chưa biết; sửa hoặc giảm thiểu mới xử lý rủi ro. Vài lượt đạt không chứng minh hết lỗi, đủ mọi nghĩa vụ hay sẵn sàng phát hành.

**Thử chuyển sang hội chợ.** Danh sách gian hàng sắp đúng mã như đặc tả. Tình nguyện viên lại cần tìm theo tên khi khách không biết mã. Thứ tự đúng chỉ trả lời yêu cầu sắp xếp. Cho tình nguyện viên thử một lượt hỏi đường chỉ có tên để biết họ có tìm được vị trí không. Thiếu bằng chứng tra cứu không có nghĩa là cần đổi thứ tự danh sách.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.1 và §1.2.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=15).
- [ISTQB CTFL Syllabus v4.0.1, §3.1: Kiểm thử tĩnh](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=33).
- [IREB CPRE Glossary: Verification và Validation](https://cpre.ireb.org/en/downloads-and-resources/glossary).
