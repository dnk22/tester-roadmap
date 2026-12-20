---
lessonId: "foundation-f01-what-is-software-testing"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "what-is-software-testing"
title: "Kiểm thử phần mềm là gì?"
locale: "vi"
version: 1
---

## Kiểm thử trả lời câu hỏi nào?

**Kiểm thử (testing)** đánh giá chất lượng và tìm khiếm khuyết trong những thứ đội dự án tạo ra. Thứ được đánh giá là **đối tượng kiểm thử (test object)**, chẳng hạn một yêu cầu, thiết kế hoặc build (bản phần mềm cụ thể). Điều cần biết để chọn cách đánh giá là **mục tiêu kiểm thử (test objective)**. Review hai điều khoản mâu thuẫn là kiểm thử tĩnh, không chạy phần mềm. Kiểm thử động chạy phần mềm để quan sát hành vi trong điều kiện đã chọn.

Mục tiêu tùy bối cảnh: đánh giá sản phẩm công việc, tìm khiếm khuyết hoặc làm lộ hành vi sai, đạt mức bao phủ cần thiết, đối chiếu yêu cầu hay nghĩa vụ áp dụng, đánh giá nhu cầu sử dụng, giảm rủi ro và tạo căn cứ ra quyết định. Ghi tên chức năng vào phạm vi không thay cho việc thu đủ bằng chứng mà mục tiêu đòi hỏi.

## Hai căn cứ trên cùng luồng hủy đơn

| Căn cứ                                                                                            | Bằng chứng trong ví dụ                                                                        | Kết luận có giới hạn                                                                   |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| **Verification:** yêu cầu đã quy định. `CAN-v1` cho hủy đơn chưa bàn giao trong 30 phút.          | Hai đơn cùng tạo lúc 10:00, đều chưa bàn giao khi kiểm: 10:10 hủy được; 10:35 không hủy được. | Phù hợp quy tắc ở hai mẫu. Chưa nói gì về đúng mốc 30 phút hay trạng thái đã bàn giao. |
| **Validation:** nhu cầu đã xác nhận khi sử dụng. Quầy phải thấy thông tin hủy trước khi in phiếu. | Sau lượt hủy lúc 10:10, trong mô phỏng quầy vẫn in phiếu cũ mà chưa thấy trạng thái hủy.      | Nhu cầu vận hành chưa đạt trong mô phỏng; không suy ra cửa sổ 30 phút sai.             |

Chạy phần mềm để so với yêu cầu là verification động. Đọc yêu cầu với người vận hành để so với nhu cầu có thể góp vào validation trước khi có bản chạy. Cách kiểm không quyết định tên gọi; **căn cứ đối chiếu** mới quyết định.

Phát hiện và sửa một yêu cầu mâu thuẫn sớm có thể tránh làm lại thiết kế và phần mềm. Bằng chứng chỉ ra điều gì đã biết và rủi ro nào còn mở để đội cân nhắc sửa, giảm thiểu hoặc hoãn phần liên quan; nó không tự sửa lỗi hay bảo đảm phát hành.

## Tài liệu tham khảo

- [ISTQB CTFL Syllabus v4.0.1, §1.1–1.2.1 và §3.1.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=15).
- [IREB CPRE Glossary, mục Verification và Validation](https://cpre.ireb.org/en/downloads-and-resources/glossary).
