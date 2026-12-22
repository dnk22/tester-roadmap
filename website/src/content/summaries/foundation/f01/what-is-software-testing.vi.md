---
lessonId: "foundation-f01-what-is-software-testing"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "what-is-software-testing"
title: "Kiểm thử phần mềm là gì?"
locale: "vi"
version: 1
---

## Từ câu hỏi đến bằng chứng

**Kiểm thử (testing)** là các hoạt động tìm khiếm khuyết và đánh giá chất lượng yêu cầu, thiết kế, mã hoặc bản phần mềm. Thứ đang được đánh giá là **đối tượng kiểm thử (test object)**. **Mục tiêu kiểm thử (test objective)** nêu điều cần biết và vì sao. Với luồng hủy đơn trên một bản chạy, mục tiêu có thể là xem đơn chưa bàn giao có bị chặn hủy khi quá hạn để tránh thay đổi đơn ngoài thời gian cho phép không.

Từ mục tiêu, tìm căn cứ cho kết quả đáng lẽ phải có, chọn cách kiểm, ghi điều quan sát và chỉ kết luận trong phạm vi có bằng chứng. Mục tiêu có thể là kiểm chất lượng tài liệu, làm lộ hành vi sai, bao phủ các tình huống cần xét, kiểm yêu cầu hay nghĩa vụ thực sự áp dụng, hoặc đánh giá nhu cầu sử dụng. Không cần mọi mục tiêu trong một lượt. Căn cứ rõ giúp người đọc biết nên tin điều gì và kiểm gì tiếp.

| Cách kiểm                                                                       | Ví dụ và bằng chứng                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Kiểm thử tĩnh (static testing)**: không chạy đối tượng.                       | Hai điều khoản có hiệu lực cho cùng lịch đã xác nhận: một cho đổi giờ, một cấm. Qua **xem xét (review)**, ghi cả hai điều khoản và điều kiện trùng nhau để nghiệp vụ thống nhất trước khi xây. Chưa có kết quả từ phần mềm khi chạy. |
| **Kiểm thử động (dynamic testing)**: chạy phần mềm trong điều kiện đã chuẩn bị. | Trên một **build** (bản phần mềm cụ thể), thử đổi giờ và ghi hệ thống chấp nhận hay từ chối. So với quy tắc đã rõ để thấy phù hợp hay sai lệch trong lượt đó, chưa biết chỗ gây sai.                                                 |

Một dạng kiểm thử tĩnh khác là **phân tích tĩnh (static analysis)**. Ví dụ, công cụ đọc mã thấy hàm luôn kết thúc ở bước 2 nên lệnh ghi nhận ở bước 3 không thể chạy tới. Cảnh báo chỉ chỗ cần đọc và đối chiếu với mục đích của đoạn mã, không cho biết người dùng đã gặp hành vi nào.

## Cùng luồng hủy, hai kết luận

**Verification** là xác minh theo **yêu cầu đã quy định**. **Validation** là đánh giá mức phù hợp với **nhu cầu sử dụng dự kiến**. Trong ca giả lập, build BAN-12 có hai đơn tương đương cùng tạo lúc **10:00**, chưa bàn giao khi thử. `CAN-v1` cho phép hủy đơn chưa bàn giao trong vòng 30 phút **từ lúc tạo đơn**. Quầy đóng gói cần thấy trạng thái hủy **trước khi in phiếu**.

| Căn cứ           | Cách kiểm và điều đã thấy                                                                                                           | Kết luận                                                                                       |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| CAN-v1           | Hủy đơn thứ nhất lúc **10:10** (+10 phút): được. Hủy đơn thứ hai lúc **10:35** (+35 phút): bị từ chối.                              | Hai mẫu phù hợp quy tắc thời hạn đối với đơn chưa bàn giao.                                    |
| Nhu cầu của quầy | Sau lần hủy thành công 10:10, quan sát quầy chuẩn bị in: nhân viên không thấy trạng thái hủy trước bước in và vẫn in được phiếu cũ. | Nhu cầu của quầy chưa được đáp ứng trong lượt mô phỏng. Chưa biết vì sao phiếu cũ vẫn in được. |

Nếu chỉ thử 10:10, chưa có bằng chứng cho phía quá hạn. Đó là khác biệt giữa **phạm vi** (luồng hủy được đưa vào đợt kiểm) và **độ bao phủ** (đã kiểm đến đâu so với những tình huống cần xét). Hai mẫu không cho biết xử lý ra sao với đơn đã bàn giao hay đúng 30:00 kể từ lúc tạo. Hỏi người phụ trách quy tắc xem đúng mốc 30:00 có còn trong hạn không trước khi xác định kỳ vọng cho ca đó.

Hai tên gọi nói về căn cứ đem so, không phải cách kiểm. Chạy CAN-v1 trên BAN-12 là verification bằng kiểm thử động. Trước khi có build, cùng quầy đọc thiết kế để tìm trạng thái trước bước in có thể góp bằng chứng validation cho thiết kế, không thay cho quan sát phần mềm khi chạy. Một quan sát có thể phục vụ cả hai nếu đủ căn cứ cho từng kết luận.

## Bằng chứng giúp đội quyết định điều gì?

Kết quả ở quầy cho thấy rủi ro xử lý nhầm đơn đã hủy. Đội có thể làm rõ cách quầy cần nhận biết việc hủy, áp dụng biện pháp và kiểm lại từ lúc khách hủy tới trước lúc in. Nếu còn thiếu bằng chứng, người phụ trách cân nhắc giảm thiểu, thu hẹp hoặc lùi phần phát hành liên quan. Kiểm thử giúp phát hiện sớm và chọn việc cần làm, không tự sửa đối tượng. Vài lượt đạt không chứng minh hết khiếm khuyết, tuân thủ mọi nghĩa vụ hay sẵn sàng phát hành.

**Áp dụng ở hội chợ:** Danh sách gian hàng xếp đúng mã như đặc tả. Tình nguyện viên lại cần tìm theo tên khi khách không biết mã. Để biết nhu cầu thứ hai có được đáp ứng, cho họ thử chỉ đường khi chỉ có tên gian hàng. Thứ tự đúng không trả lời câu hỏi đó; thiếu bằng chứng tra tên cũng không có nghĩa phải đổi thứ tự danh sách.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.1 và §1.2.1: Mục tiêu và ích lợi của kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=15).
- [ISTQB CTFL v4.0.1, §3.1: Kiểm thử tĩnh](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=33).
- [IREB CPRE Glossary: Verification và Validation](https://cpre.ireb.org/en/downloads-and-resources/glossary).
