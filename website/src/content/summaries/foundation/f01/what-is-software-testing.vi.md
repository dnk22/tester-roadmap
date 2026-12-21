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

**Verification** hỏi đối tượng có phù hợp với yêu cầu đã quy định không. Tiêu chí chấp nhận `CAN-v1` cho phép hủy đơn chưa bàn giao trong vòng 30 phút kể từ lúc tạo đơn. Tạo hai đơn tương đương lúc 10:00, giữ cả hai chưa bàn giao khi kiểm. Đơn thứ nhất hủy được lúc 10:10 (còn hạn); đơn thứ hai không hủy được lúc 10:35 (quá hạn).

Bản chạy phù hợp quy tắc ở hai mẫu này; chỉ thử 10:10 thì không có bằng chứng về phía quá hạn. Chưa kiểm đơn đã bàn giao hay đúng 30 phút kể từ lúc tạo. Trước khi thử đúng 30:00, cần hỏi mốc đó còn trong hạn hay không.

**Validation** hỏi đối tượng có đáp ứng nhu cầu trong cách sử dụng dự kiến không. Quầy cần thấy trạng thái hủy trước khi in phiếu đóng gói. Trong mô phỏng, khách hủy thành công lúc 10:10, nhưng nhân viên không thấy trạng thái hủy và vẫn in được phiếu cũ. Nhu cầu vận hành chưa được đáp ứng trong lượt này dù hai mẫu hợp `CAN-v1`. Kết quả không cho biết vì sao phiếu cũ vẫn in được.

Tên gọi phụ thuộc vào **căn cứ đem so**, không phải cách kiểm hay người kiểm. Chạy luồng hủy để so với `CAN-v1` là verification bằng kiểm thử động. Khi review thiết kế, quầy có thể chỉ ra chưa có chỗ báo hủy trước bước in; đó là bằng chứng để validation thiết kế, chưa phải hành vi của bản chạy. Một quan sát có thể phục vụ cả hai mục đích nếu có căn cứ thích hợp cho từng kết luận.

## Dùng kết quả để quyết định việc tiếp theo

Kiểm thử giúp giảm rủi ro bằng cách phát hiện vấn đề sớm và cho đội căn cứ quyết định. Ở quầy, rủi ro là xử lý nhầm đơn đã hủy. Phát hiện này không tự sửa hành vi in phiếu: đội thống nhất cách báo hủy, thực hiện biện pháp rồi kiểm lại cả luồng từ hủy tới in. Nếu thiếu bằng chứng, người phụ trách cân nhắc giảm thiểu hoặc lùi phần liên quan. Vài lượt đạt không chứng minh đã bao phủ mọi trường hợp quan trọng, đáp ứng mọi nghĩa vụ áp dụng hay sẵn sàng phát hành.

**Thử chuyển sang hội chợ.** Danh sách gian hàng sắp đúng mã như đặc tả. Tình nguyện viên lại cần tìm theo tên khi khách không biết mã. Thứ tự đúng chỉ trả lời yêu cầu sắp xếp. Cho tình nguyện viên thử một lượt hỏi đường chỉ có tên để biết họ có tìm được vị trí không. Thiếu bằng chứng tra cứu không có nghĩa là cần đổi thứ tự danh sách.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.1 và §1.2.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=15).
- [ISTQB CTFL Syllabus v4.0.1, §3.1: Kiểm thử tĩnh](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=33).
- [IREB CPRE Glossary: Verification và Validation](https://cpre.ireb.org/en/downloads-and-resources/glossary).
