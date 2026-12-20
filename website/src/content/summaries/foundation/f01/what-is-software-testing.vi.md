---
lessonId: "foundation-f01-what-is-software-testing"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "what-is-software-testing"
title: "Kiểm thử phần mềm là gì?"
locale: "vi"
version: 1
---

**Kiểm thử (testing)** đánh giá chất lượng và tìm khiếm khuyết. **Đối tượng (test object)** có thể là yêu cầu, thiết kế hoặc một build. **Mục tiêu (test objective)** là điều cần biết để chọn cách đánh giá. Review điều khoản và dùng công cụ phân tích tĩnh để đọc mã đều là kiểm thử tĩnh: không chạy chính đối tượng được kiểm. Kiểm thử động thì chạy đối tượng để quan sát hành vi.

Tùy bối cảnh, đội đánh giá sản phẩm công việc, tìm khiếm khuyết hoặc làm lộ hành vi sai, đạt mức bao phủ cần thiết, đối chiếu yêu cầu/nghĩa vụ hoặc nhu cầu sử dụng, giảm rủi ro và hỗ trợ quyết định. Có tên chức năng trong phạm vi chưa thay cho bằng chứng đủ.

## Hai căn cứ trên cùng luồng hủy đơn

- **Verification, đối chiếu yêu cầu:** `CAN-v1` cho hủy đơn chưa bàn giao trong 30 phút. Hai đơn tạo lúc 10:00 đều chưa bàn giao khi kiểm. Lúc 10:10 hủy được, lúc 10:35 không hủy được. Hai mẫu phù hợp quy tắc; chưa biết ở đúng phút 30 hoặc khi đơn đã bàn giao.
- **Validation, đối chiếu nhu cầu đã xác nhận:** Quầy phải thấy trạng thái hủy trước khi in. Sau lượt hủy lúc 10:10, quầy mô phỏng vẫn in phiếu cũ mà chưa thấy trạng thái hủy. Nhu cầu vận hành chưa đạt trong mô phỏng; không suy ra quy tắc 30 phút sai.

Chạy để đối chiếu yêu cầu là verification động. Cùng người vận hành đọc yêu cầu để đối chiếu nhu cầu có thể góp vào validation trước khi có bản chạy. **Căn cứ**, không phải cách kiểm, quyết định tên gọi.

Sửa yêu cầu mâu thuẫn sớm có thể tránh làm lại thiết kế và phần mềm. Bằng chứng cho đội biết rủi ro nào còn mở để cân nhắc sửa, giảm thiểu hoặc hoãn; nó không tự sửa lỗi hay bảo đảm phát hành.

## Tài liệu tham khảo

- [ISTQB CTFL Syllabus v4.0.1, §1.1–1.2.1 và §3.1.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=15).
- [IREB CPRE Glossary, mục Verification và Validation](https://cpre.ireb.org/en/downloads-and-resources/glossary).
